Local Noto Arabic UI subsets, sourced from fonts-src/ (Google / Noto, SIL OFL 1.1; see ofl.txt).
Regular and Bold; Arabic, Arabic Supplement/Extended-A/B, presentation forms, basic Latin/Latin-1 and punctuation.
Generated with fontTools subset, WOFF2/Brotli; all shaping features and name/licence records retained.
These font files are subsets, not full upstream distributions. No Quran font is replaced.
Rebuild: python -m fontTools.subset fonts-src/NAME.ttf --output-file=web/islam-app/ui/fonts/NAME.woff2 --flavor=woff2 --unicodes=U+0020-00FF,U+0600-06FF,U+0750-077F,U+0870-08FF,U+2000-206F,U+FB50-FDFF,U+FE70-FEFF --layout-features="*" --name-IDs="*" --name-legacy --name-languages="*"
