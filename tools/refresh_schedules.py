import re
import sys
import tempfile
import urllib.request
from datetime import date
from pathlib import Path

import pdfplumber

HORARIOS = "https://estig.ipb.pt/documents/3/Horarios.pdf"
EXAMS = "https://estig.ipb.pt/documents/2/program_schedules.pdf"

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "Knowledge_Base" / "Schedules"

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

YEAR = re.compile(r"(20\d{2})\s*/\s*(20\d{2})")

# a room is short and always has a digit in it: 207, B103, 0.19. that digit is
# what separates it from a subject name wrapped onto the next grid row.
ROOM = re.compile(r"[A-Za-z]{0,3}\d[\w.\-]{0,6}([,/]\s*[A-Za-z]{0,3}\d[\w.\-]{0,6})*$")


def fetch(url, path):
    print("downloading", url)
    urllib.request.urlretrieve(url, path)


def academic_year(text=""):
    found = YEAR.search(text)
    if found:
        return f"{found.group(1)}/{found.group(2)}"
    today = date.today()
    start = today.year if today.month >= 8 else today.year - 1
    return f"{start}/{start + 1}"


def row_time(label):
    found = re.match(r"(\d{1,2}:\d{2})", label or "")
    return found.group(1) if found else None


def prog_year(line):
    text = re.sub(r"\s*Horarios.*$", "", line).strip()
    found = re.search(r"-\s*(\d)\s*[ºn]?\s*ano", text)
    name = re.sub(r"\s*-\s*\d.*$", "", text).strip()
    return name, (found.group(1) if found else ""), text


def slug(s):
    return re.sub(r"[^A-Za-z0-9]+", "_", s).strip("_").lower()[:60]


def parse_legend(legend):
    pattern = r"([A-Za-z][A-Za-z0-9_]*)\s*-\s*(.+?)(?=\s+[A-Za-z][A-Za-z0-9_]*\s*-\s|$)"
    return {m.group(1): m.group(2).strip() for m in re.finditer(pattern, legend)}


def named(cell, codes):
    found = re.match(r"(\S+)\s*(\[.*)", cell)
    if found and found.group(1) in codes:
        return codes[found.group(1)] + " " + found.group(2)
    return cell


def parse_timetable(page):
    text = page.extract_text() or ""
    name, year, full = prog_year(text.split("\n", 1)[0])
    grid = page.extract_table()
    if not grid:
        return name, year, full, {}

    legend = " ".join(
        line.strip() for line in text.split("\n")
        if " - " in line and "Horarios" not in line and not re.match(r"\s*\d{1,2}:\d{2}", line)
    )
    codes = parse_legend(legend)

    days = {}
    for column in range(1, min(7, len(grid[0]))):
        entries = []
        for row in range(1, len(grid)):
            cell = (grid[row][column] or "").replace("\n", " ").strip()
            if not cell or "[" not in cell:
                continue

            # look just below for a room, but never skip past the rows in
            # between: a wrapped subject line used to swallow the next class
            room = ""
            for below in range(row + 1, min(row + 5, len(grid))):
                nearby = (grid[below][column] or "").replace("\n", " ").strip()
                if not nearby:
                    continue
                if "[" in nearby:
                    break
                if ROOM.fullmatch(nearby):
                    room = nearby
                break

            content = named(cell, codes)
            if room:
                content += f" (room {room})"
            entries.append((row_time(grid[row][0]), content))

        if entries:
            days[DAYS[column - 1]] = entries

    return name, year, full, days


def parse_exam_row(cells):
    cells = [c for c in cells if c]
    if not cells:
        return None
    day = next((c for c in cells if re.match(r"\d{4}-\d{2}-\d{2}$", c)), "")
    if not day:
        return None
    at = next((c for c in cells if re.match(r"\d{1,2}:\d{2}$", c)), "")
    year = next((c for c in cells if re.match(r"\d$", c)), "")
    room = cells[-1] if cells[-1] not in (day, at, year) else ""
    return {"subject": cells[0], "year": year, "date": day, "time": at, "room": room}


def collect_exams(path):
    exams = {}
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if not text:
                continue
            name = prog_year(text.split("\n", 1)[0])[0]
            for raw in page.extract_table() or []:
                row = parse_exam_row([(c or "").replace("\n", " ").strip() for c in raw])
                if row and row["subject"].lower() != "subject":
                    exams.setdefault(name, []).append(row)
    return exams


def main():
    OUT.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        horarios = Path(tmp) / "horarios.pdf"
        progsched = Path(tmp) / "progsched.pdf"
        fetch(HORARIOS, horarios)
        fetch(EXAMS, progsched)

        exams = collect_exams(progsched)
        written, incomplete = 0, []

        with pdfplumber.open(horarios) as pdf:
            year_label = academic_year(pdf.pages[0].extract_text() or "")

            for page in pdf.pages:
                name, year, full, days = parse_timetable(page)
                if not days:
                    continue

                lines = [
                    f"ESTiG class schedule for {full} (academic year {year_label}).",
                    "",
                    "Weekly timetable - each entry is start time, subject [class type], and room:",
                ]
                for day in DAYS:
                    if day in days:
                        lines.append(f"{day}: " + "; ".join(f"{t} {c}" for t, c in days[day]))

                sat = [r for r in exams.get(name, []) if not year or r["year"] == year]
                if sat:
                    lines += ["", "Exam dates (resit season / epoca de recurso):"]
                    for row in sat:
                        lines.append(
                            f"- {row['subject']}: {row['date']} at {row['time']}, room {row['room']}".rstrip()
                        )

                # a subject with an exam but no class slot means the grid parse
                # dropped rows. better to say so than to overwrite a good file.
                timetable = " ".join(lines).lower()
                missing = [r["subject"] for r in sat if r["subject"].lower() not in timetable]
                if missing:
                    incomplete.append(f"{full}: {', '.join(missing)}")

                (OUT / f"{slug(full)}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
                written += 1

    print(f"wrote {written} schedule files to {OUT.relative_to(ROOT)}")
    if incomplete:
        print(f"\n{len(incomplete)} timetables are missing subjects that have exams:")
        for line in incomplete:
            print(" ", line)
        sys.exit(1)


if __name__ == "__main__":
    main()
