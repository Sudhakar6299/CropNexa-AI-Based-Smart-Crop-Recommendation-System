"""
Generates clean, authentic botanical SVG illustrations for each supported crop
in backend/app/static/crops/ so every crop recommendation card has crisp,
offline-capable agricultural imagery without generic stock placeholders.
"""

from pathlib import Path
import re

OUT_DIR = Path(__file__).resolve().parents[1] / "app" / "static" / "crops"

CROP_THEMES = {
    "Rice": ("#E8F4EC", "#237A4B", "#D9A441", "rice"),
    "Wheat": ("#FBF5E6", "#A8794F", "#DDA73B", "wheat"),
    "Maize": ("#FAF6E4", "#2E7D4F", "#E6B422", "maize"),
    "Jowar (Sorghum)": ("#F7F0EA", "#7A5230", "#C97A40", "sorghum"),
    "Bajra (Pearl Millet)": ("#F4F3EB", "#5E7B4C", "#B8A567", "millet"),
    "Ragi (Finger Millet)": ("#F6ECEA", "#6F4E37", "#A3483B", "ragi"),
    "Chickpea (Gram)": ("#F4F6EA", "#4B7A47", "#C69C4E", "pulse"),
    "Arhar/Tur (Pigeonpea)": ("#F5F4E8", "#3E7B4E", "#D69A2D", "pulse"),
    "Moong (Green Gram)": ("#EAF5ED", "#237A4B", "#68A96B", "pulse"),
    "Urad (Black Gram)": ("#EEF3EF", "#2F5E45", "#434A42", "pulse"),
    "Soybean": ("#F2F6E9", "#4A7C44", "#B8A94A", "soybean"),
    "Groundnut": ("#F7F1E7", "#8B6239", "#CFA263", "groundnut"),
    "Rapeseed & Mustard": ("#FCF7DF", "#3C7A47", "#E6B800", "mustard"),
    "Cotton": ("#EFF5F1", "#237A4B", "#FFFFFF", "cotton"),
    "Sugarcane": ("#EAF4EE", "#164B35", "#76B041", "sugarcane"),
    "Jute": ("#EEF5EA", "#2D6A4F", "#87A330", "jute"),
    "Potato": ("#F5EFE8", "#6B4F35", "#C49A6C", "potato"),
    "Banana": ("#F1F7E8", "#237A4B", "#E5C135", "banana"),
}


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")


def build_svg(crop_name: str, bg: str, primary: str, accent: str, motif: str) -> str:
    if motif in ("rice", "wheat", "sorghum", "millet"):
        art = f"""
        <path d="M56 104 C56 70, 58 46, 66 24" stroke="{primary}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <path d="M48 104 C44 76, 38 56, 30 38" stroke="{primary}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M64 104 C72 78, 82 58, 90 42" stroke="{primary}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="66" cy="24" rx="5" ry="9" transform="rotate(14 66 24)" fill="{accent}"/>
        <ellipse cx="58" cy="34" rx="5" ry="9" transform="rotate(-24 58 34)" fill="{accent}"/>
        <ellipse cx="70" cy="40" rx="5" ry="9" transform="rotate(26 70 40)" fill="{accent}"/>
        <ellipse cx="56" cy="49" rx="5" ry="9" transform="rotate(-22 56 49)" fill="{accent}"/>
        <ellipse cx="67" cy="56" rx="5" ry="8" transform="rotate(24 67 56)" fill="{accent}"/>
        <ellipse cx="32" cy="42" rx="4" ry="8" transform="rotate(-28 32 42)" fill="{accent}"/>
        <ellipse cx="87" cy="45" rx="4" ry="8" transform="rotate(28 87 45)" fill="{accent}"/>
        """
    elif motif in ("maize", "sugarcane", "jute"):
        art = f"""
        <rect x="54" y="34" width="12" height="58" rx="6" fill="{accent}"/>
        <path d="M54 44 h12 M54 56 h12 M54 68 h12 M54 80 h12" stroke="{primary}" stroke-width="1.6" opacity="0.5"/>
        <path d="M54 90 C36 82, 30 56, 44 36 C48 56, 52 74, 54 90Z" fill="{primary}"/>
        <path d="M66 90 C84 82, 90 56, 76 36 C72 56, 68 74, 66 90Z" fill="{primary}" opacity="0.88"/>
        <path d="M60 34 C56 22, 50 18, 45 16 M60 34 C64 20, 72 18, 76 15" stroke="#A8794F" stroke-width="2" stroke-linecap="round" fill="none"/>
        """
    elif motif == "cotton":
        art = f"""
        <path d="M60 104 V62" stroke="{primary}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M40 72 L60 82 L80 72 L72 60 L60 66 L48 60 Z" fill="{primary}"/>
        <circle cx="48" cy="52" r="13" fill="#FFFFFF" stroke="#DCE5DE" stroke-width="1.5"/>
        <circle cx="72" cy="52" r="13" fill="#FFFFFF" stroke="#DCE5DE" stroke-width="1.5"/>
        <circle cx="60" cy="40" r="14" fill="#FFFFFF" stroke="#DCE5DE" stroke-width="1.5"/>
        <circle cx="60" cy="56" r="12" fill="#F9FBF9"/>
        """
    elif motif == "mustard":
        art = f"""
        <path d="M60 104 V34" stroke="{primary}" stroke-width="3" stroke-linecap="round"/>
        <path d="M60 72 L40 50 M60 64 L82 44 M60 84 L44 74" stroke="{primary}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="60" cy="30" r="9" fill="{accent}"/>
        <circle cx="40" cy="48" r="8" fill="{accent}"/>
        <circle cx="82" cy="42" r="8" fill="{accent}"/>
        <circle cx="51" cy="38" r="6" fill="{accent}" opacity="0.9"/>
        <circle cx="71" cy="34" r="6" fill="{accent}" opacity="0.9"/>
        """
    elif motif == "banana":
        art = f"""
        <path d="M60 104 C58 76, 58 50, 62 28" stroke="{primary}" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M60 44 C36 28, 22 38, 26 52 C40 50, 52 48, 60 44Z" fill="{primary}"/>
        <path d="M62 42 C86 24, 98 34, 94 48 C80 46, 70 46, 62 42Z" fill="#68A96B"/>
        <path d="M56 58 C46 66, 44 82, 54 88 C58 78, 60 68, 56 58Z" fill="{accent}"/>
        <path d="M64 58 C74 66, 76 82, 66 88 C62 78, 60 68, 64 58Z" fill="{accent}"/>
        """
    elif motif in ("groundnut", "potato"):
        art = f"""
        <ellipse cx="60" cy="96" rx="34" ry="8" fill="#A8794F" opacity="0.22"/>
        <ellipse cx="48" cy="70" rx="16" ry="11" transform="rotate(-15 48 70)" fill="{accent}"/>
        <ellipse cx="72" cy="74" rx="15" ry="10" transform="rotate(18 72 74)" fill="{accent}" opacity="0.92"/>
        <ellipse cx="58" cy="56" rx="13" ry="9" fill="{accent}" opacity="0.85"/>
        <path d="M58 46 C54 32, 46 26, 38 28 C44 38, 52 44, 58 46Z" fill="#237A4B"/>
        <path d="M60 46 C64 30, 74 24, 82 28 C76 38, 68 44, 60 46Z" fill="#68A96B"/>
        """
    else:  # pulse / soybean / ragi
        art = f"""
        <path d="M52 96 C46 72, 48 48, 66 28" stroke="{primary}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <path d="M52 54 C68 42, 86 48, 84 64 C72 68, 58 64, 52 54Z" fill="{primary}"/>
        <path d="M50 72 C32 62, 26 44, 38 34 C46 44, 50 58, 50 72Z" fill="#68A96B"/>
        <circle cx="62" cy="55" r="5" fill="{accent}"/>
        <circle cx="72" cy="57" r="5" fill="{accent}"/>
        <circle cx="40" cy="48" r="4.5" fill="{accent}"/>
        """

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="{crop_name}">
  <rect width="120" height="120" rx="20" fill="{bg}"/>
  <circle cx="60" cy="60" r="46" fill="#FFFFFF" opacity="0.6"/>
  {art}
</svg>"""


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for crop_name, (bg, primary, accent, motif) in CROP_THEMES.items():
        svg = build_svg(crop_name, bg, primary, accent, motif)
        (OUT_DIR / f"{slugify(crop_name)}.svg").write_text(svg, encoding="utf-8")
    print(f"[OK] Generated {len(CROP_THEMES)} botanical crop SVGs in {OUT_DIR}")


if __name__ == "__main__":
    main()
