# Builds dist/vibesim.html: a single self-contained file (model inlined) for sharing or publishing.
from pathlib import Path
root = Path(__file__).parent
page = (root / 'index.html').read_text()
model = (root / 'src' / 'model.js').read_text()
out = page.replace('<script src="src/model.js"></script>', '<script>\n' + model + '\n</script>')
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'vibesim.html').write_text(out)
print('Built dist/vibesim.html')
