import json
import os
import re
import sys
import time
from collections import Counter
from urllib.parse import urljoin

import requests

ROOT = "https://portalold.ipb.pt"
GUIDE = ROOT + "/index.php/pt/guiaects/cursos/"
OUT = "Knowledge_Base/Programmes"

# the portal has moved these slugs around before, so try the ones it has used
# and take whichever answers with programme links
LEVELS = [
    {
        "prefix": "lic",
        "label": "Licenciatura (bachelor's degree)",
        "paths": ["licenciaturas"],
    },
    {
        "prefix": "msc",
        "label": "Mestrado (master's degree)",
        "paths": ["mestrados"],
    },
    {
        "prefix": "ctesp",
        "label": "CTeSP (short-cycle professional degree)",
        "paths": ["ctesp", "cursos-tecnicos-superiores-profissionais", "ctesps"],
    },
]

SCHOOLS = {
    "3041": "Escola Superior Agraria (ESA)",
    "3042": "Escola Superior de Educacao (ESE)",
    "3043": "Escola Superior de Tecnologia e Gestao (ESTiG)",
    "3044": "Escola Superior de Saude (ESSa)",
    "3045": "Escola Superior de Comunicacao, Administracao e Turismo (EsACT, Mirandela)",
    "7015": "Escola Superior de Saude (ESSa)",
}


def clean(html):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", " ", html, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    t = t.replace("&nbsp;", " ").replace("&amp;", "&")
    t = re.sub(r"\s+", " ", t).strip()
    return t


def content_of(html):
    t = clean(html)
    i = t.find("Site IPB Google")
    if i >= 0:
        t = t[i + len("Site IPB Google"):].strip()
    for foot in ["Campus de Santa Apol", "Powered by", "Joomla"]:
        j = t.find(foot, 1000)
        if j > 1000:
            t = t[:j].strip()
            break
    return t


def slug(s):
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")[:60]


def list_programmes(session, level):
    for path in level["paths"]:
        url = GUIDE + path
        try:
            page = session.get(url, timeout=40)
        except Exception as e:
            print(f"  {path}: {type(e).__name__}")
            continue
        links = re.findall(
            r'href="([^"]+cod_escola=\d+[^"]*cod_curso=\d+[^"]*)"[^>]*>\s*([^<]+?)\s*<',
            page.text)
        seen, items = set(), []
        for href, name in links:
            href = href.replace("&amp;", "&")
            m = re.search(r"cod_escola=(\d+).*cod_curso=(\d+)", href)
            if not m or (m.group(1), m.group(2)) in seen:
                continue
            seen.add((m.group(1), m.group(2)))
            items.append((urljoin(ROOT, href), m.group(1), re.sub(r"\s+", " ", name).strip()))
        if items:
            return path, items
    return None, []


def main():
    os.makedirs(OUT, exist_ok=True)
    session = requests.Session()
    session.headers["User-Agent"] = "Mozilla/5.0"

    index = os.path.join(OUT, "_sources.json")
    try:
        with open(index, encoding="utf-8") as f:
            sources = json.load(f)
    except FileNotFoundError:
        sources = {}

    total, failed = 0, 0
    for level in LEVELS:
        path, items = list_programmes(session, level)
        if not items:
            print(f"{level['prefix']}: no listing found, skipping")
            continue
        print(f"\n{level['prefix']} ({path}): {len(items)} programmes")
        print("  by school:", dict(Counter(code for _, code, _ in items)))

        for url, code, name in items:
            try:
                body = content_of(session.get(url, timeout=40).text)
            except Exception as e:
                print("  error", name, e)
                failed += 1
                continue
            if len(body) < 200:
                print("  thin", name)
                failed += 1
                continue

            school = SCHOOLS.get(code, "")
            head = f"{level['label']} em {name} - IPB."
            if school:
                head += f" Taught at: {school}."
            head += f"\nProgramme page: {url}\n\n"

            fn = slug(level["prefix"] + "_" + name) + ".txt"
            with open(os.path.join(OUT, fn), "w", encoding="utf-8") as f:
                f.write(head + body[:6500] + "\n")
            sources[fn] = url
            total += 1
            time.sleep(0.25)

    with open(index, "w", encoding="utf-8") as f:
        json.dump(sources, f, ensure_ascii=False, indent=0)
    print(f"\nwrote {total} programme files to {OUT}")
    print("re-index with: python run_pipeline.py")

    if failed:
        sys.exit(f"{failed} programmes did not come through")


if __name__ == "__main__":
    main()
