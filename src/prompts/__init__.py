from pathlib import Path

_DIR = Path(__file__).resolve().parent

# one list feeding both prompts. the router needs it to expand a code before
# searching, the answer prompt needs it to read a code the student typed. these
# used to be two hand-kept copies and they had already drifted apart.
PROGRAMME_CODES = (
    "EI/LEI = Engenharia Informática, CD = Ciência de Dados, "
    "EEC = Engenharia Eletrotécnica e de Computadores, "
    "EGI = Engenharia e Gestão Industrial, EM = Engenharia Mecânica, "
    "EC = Engenharia Civil, EQ = Engenharia Química, "
    "EER/ER = Engenharia de Energias Renováveis, TB = Tecnologia Biomédica, "
    "TDG = Tecnologias Digitais e Gestão, "
    "GNI = Gestão de Negócios Internacionais, GES = Gestão, CONT = Contabilidade"
)

ROUTER = (_DIR / "router.txt").read_text(encoding="utf-8")
ANSWER = (_DIR / "answer.txt").read_text(encoding="utf-8")
