import pytest

# the scrapers are not needed to run the app, only to refresh the corpus
pytest.importorskip("pdfplumber", reason="install requirements-tools.txt")

from tools.refresh_schedules import (ROOM, academic_year, parse_exam_row,
                                     parse_legend, prog_year, row_time, slug)


def test_prog_year():
    assert prog_year("Engenharia Informatica - 2 ano Horarios 2025/2026") == (
        "Engenharia Informatica", "2", "Engenharia Informatica - 2 ano")


def test_row_time():
    assert row_time("09:00 - 10:00") == "09:00"
    assert row_time("") is None
    assert row_time(None) is None


def test_slug_is_filename_safe():
    assert slug("Lic Engenharia Informática - 1º ano") == "lic_engenharia_inform_tica_1_ano"


def test_parse_legend():
    assert parse_legend("PROG - Programacao I BD - Bases de Dados") == {
        "PROG": "Programacao I", "BD": "Bases de Dados"}


def test_parse_exam_row():
    row = parse_exam_row(["Programacao I", "2", "2026-01-15", "09:00", "B103"])
    assert row["date"] == "2026-01-15" and row["room"] == "B103"
    assert parse_exam_row(["Subject", "", ""]) is None
    assert parse_exam_row([]) is None


@pytest.mark.parametrize("cell, is_room", [
    ("207", True), ("B103", True), ("0.19", True), ("LAB2, LAB3", True),
    # a subject name wrapped onto the next grid row is not a room, and used to
    # be read as one, which silently swallowed the class below it
    ("Estruturas de Dados", False), ("ED", False), ("", False),
])
def test_room_pattern(cell, is_room):
    assert bool(ROOM.fullmatch(cell)) is is_room


def test_academic_year_prefers_the_pdf():
    assert academic_year("Horarios 2026/2027 ESTiG") == "2026/2027"
    assert "/" in academic_year("no year here")
