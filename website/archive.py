"""Build a portable classroom copy of a freshly exported presentation."""

import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile

folder = Path(sys.argv[1])
archive = folder / f"space-labs-{folder.name}.zip"
compressed = {".jpg", ".jpeg", ".png", ".gif", ".mp3", ".mp4", ".woff2"}

with ZipFile(archive, "x") as output:
    for path in sorted(folder.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Lien symbolique interdit dans l’export : {path}")
        if path == archive or path == folder / ".presentation-export" or not path.is_file():
            continue
        method = ZIP_STORED if path.suffix.lower() in compressed else ZIP_DEFLATED
        output.write(path, path.relative_to(folder).as_posix(), compress_type=method)
