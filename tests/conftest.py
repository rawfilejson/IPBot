import pathlib
import sys

# so `import src...` resolves when pytest is run from anywhere
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
