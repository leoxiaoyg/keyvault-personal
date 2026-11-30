"""Build the Android launcher from the existing Windows icon.

resources/icon.ico stays as it is. This only scales that artwork into
the phone densities.
"""

import io
import struct
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
LAUNCHER = {
    "mdpi": 48,
    "hdpi": 72,
    "xhdpi": 96,
    "xxhdpi": 144,
    "xxxhdpi": 192,
}


def windows_icon():
    data = (ROOT / "icon.ico").read_bytes()
    count = struct.unpack_from("<H", data, 4)[0]
    best = None
    for index in range(count):
        width, height, _pal, _res, _planes, _bpp, size, offset = struct.unpack_from(
            "<BBBBHHII", data, 6 + index * 16
        )
        pixels = width or 256
        if best is None or pixels > best[0]:
            best = (pixels, data[offset : offset + size])
    return Image.open(io.BytesIO(best[1])).convert("RGBA")


def shrink(image, size):
    return image.resize((size, size), Image.Resampling.LANCZOS)


def write_android(master):
    res = ROOT / "android"
    if res.exists():
        for path in sorted(res.rglob("*"), reverse=True):
            if path.is_file():
                path.unlink()
            elif path.is_dir():
                path.rmdir()
    for density, size in LAUNCHER.items():
        folder = res / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)
        frame = shrink(master, size)
        frame.save(folder / "ic_launcher.png")
        frame.save(folder / "ic_launcher_round.png")
        foreground = shrink(master, int(size * 108 / 48))
        foreground.save(folder / "ic_launcher_foreground.png")

    (res / "values").mkdir(parents=True, exist_ok=True)
    (res / "values" / "ic_launcher_background.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#000000</color>
</resources>
""",
        encoding="utf-8",
    )
    (res / "drawable").mkdir(parents=True, exist_ok=True)
    (res / "drawable" / "ic_launcher_background.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#000000"
        android:pathData="M0,0h108v108h-108z" />
</vector>
""",
        encoding="utf-8",
    )
    adaptive = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
"""
    folder = res / "mipmap-anydpi-v26"
    folder.mkdir(parents=True, exist_ok=True)
    for name in ("ic_launcher.xml", "ic_launcher_round.xml"):
        (folder / name).write_text(adaptive, encoding="utf-8")


def main():
    master = windows_icon()
    master.save(ROOT / "icon.png")
    write_android(master)


if __name__ == "__main__":
    main()
