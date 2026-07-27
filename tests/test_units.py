import pathlib

import pytest

from src.config import KB_DIR
from src.engine import _read_route, _terms, expand_codes
from src.sources import (CATEGORY_LABELS, DEFAULT_URL, SCHEDULE_URL,
                         get_source_label, get_source_url)


def test_terms_folds_accents():
    assert _terms("Qual é o horário de Engenharia Informática?") == {"engenharia", "informatica"}


def test_terms_drops_english_filler():
    # these used to survive and skew the re-rank towards whatever chunk
    # happened to repeat them
    assert _terms("When are the EI exams?") == set()
    assert _terms("Where is the canteen") == {"canteen"}


def test_terms_keeps_the_words_that_identify_a_document():
    assert "propinas" in _terms("propinas para estudantes internacionais")
    assert "internacionais" in _terms("propinas para estudantes internacionais")


@pytest.mark.parametrize("routed, query, expected", [
    ("SEARCH: horario de engenharia informatica", "horario EI", ("horario de engenharia informatica", None)),
    ("REPLY: Hi! What would you like to know?", "hi", (None, "Hi! What would you like to know?")),
    ("**SEARCH:** propinas", "propinas", ("propinas", None)),
    # no marker: search rather than echo the rewrite back as if it were an answer
    ("horario de engenharia informatica", "horario EI", ("horario EI", None)),
    # a refusal that mentions the word SEARCH must stay a refusal
    ("REPLY: I can only SEARCH: IPB topics.", "2+2", (None, "I can only SEARCH: IPB topics.")),
])
def test_read_route(routed, query, expected):
    assert _read_route(routed, query) == expected


@pytest.mark.parametrize("query, expected", [
    ("horario EI 2 ano", "engenharia informatica"),
    ("horario GES 2 ano", "gestao"),
    ("mestrado EM", "engenharia mecanica"),
])
def test_codes_expand_so_the_embedding_has_something_to_match(query, expected):
    assert expected in expand_codes(query)


@pytest.mark.parametrize("query", [
    # "em" and "ec" are ordinary Portuguese words in lower case; expanding them
    # would drag Engenharia Mecânica into every question containing "em"
    "quando sao os exames em Braganca",
    "propinas para estudantes",
    "onde e a cantina",
])
def test_lowercase_words_are_never_mistaken_for_codes(query):
    assert expand_codes(query) == query


def test_source_label_reads_as_a_topic_not_a_hostname():
    url = get_source_url("propinas_2025-26_internacionais.pdf", "Admin_Financial")
    assert get_source_label("Admin_Financial", url) == "Tuition & fees"
    # unknown category still gets something clickable rather than nothing
    assert get_source_label("", "https://www.esa.ipb.pt/x/y") == "esa.ipb.pt"


def test_every_category_has_a_label():
    categories = {
        p.parent.name for p in pathlib.Path(KB_DIR).rglob("*")
        if p.is_file() and p.suffix.lower() in {".pdf", ".txt", ".md"}
    }
    missing = sorted(c for c in categories if c not in CATEGORY_LABELS)
    assert missing == [], f"these would fall back to a bare hostname: {missing}"


def test_source_url_by_category_and_name():
    assert get_source_url("lic_gest_o_1_ano.txt", "Schedules") == SCHEDULE_URL
    assert get_source_url("canteen.txt", "Reference").startswith("https://cantina-ipb")
    assert get_source_url("does_not_exist.txt", "") == DEFAULT_URL


def test_every_document_has_a_real_source():
    files = [
        p for p in pathlib.Path(KB_DIR).rglob("*")
        if p.is_file() and p.suffix.lower() in {".pdf", ".txt", ".md"}
    ]
    assert files, "knowledge base is empty"
    orphans = [
        p.name for p in files
        if p.parent.name != "Contacts" and get_source_url(p.name, p.parent.name) == DEFAULT_URL
    ]
    assert orphans == [], f"these would cite the homepage instead of their page: {orphans}"
