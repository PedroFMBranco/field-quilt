# Reproduces the four chosen squares (6 km range reads around each centre; measure.py cuts the 5 km square). Run from field-quilt/.
P() { .venv/bin/python -I scripts/fetch.py "$@"; }
P ks6 37.75 -100.80 6 2025 14 &
P nl2 52.85 4.95 6 2025 31 &
P pt7 41.40 -8.65 6 2025 29 &
P in12 22.45 88.75 6 2025 45 &
wait
.venv/bin/python -I scripts/measure.py && cp out/measure.json docs/data/measure.json
