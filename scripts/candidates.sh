# Every square that was fetched while choosing the four places (6 km range reads, a few MB each, into data-raw/).
# The chosen ones are ks6, nl2, pt7 and in12; see fetch_chosen.sh. Run from anywhere. Needs the venv in .venv (scripts/requirements.txt).
cd "$(dirname "$0")/.."
P() { .venv/bin/python -I scripts/fetch.py "$@"; }
# name lat lon km year zone
(P ks1 37.95 -100.75 6 2025 14 & P ks2 38.20 -100.95 6 2025 14 & P ks3 37.60 -100.45 6 2025 14 & P ks4 37.90 -101.10 6 2025 14 & P ks5 38.05 -101.25 6 2025 14 & P ks6 37.75 -100.80 6 2025 14 & wait)
(P nl1 52.70 5.75 6 2025 31 & P nl2 52.85 4.95 6 2025 31 & P nl3 52.45 5.55 6 2025 31 & wait)
(P pt1 41.75 -8.35 6 2025 29 & P pt2 41.80 -8.60 6 2025 29 & P pt3 41.55 -8.45 6 2025 29 & P pt4 41.62 -8.60 6 2025 29 & P pt5 41.85 -8.45 6 2025 29 & P pt6 41.45 -8.30 6 2025 29 & P pt7 41.40 -8.65 6 2025 29 & wait)
(P in1 25.55 85.90 6 2025 45 & P in2 25.90 85.40 6 2025 45 & P in3 23.60 88.00 6 2025 45 & P in9 21.0 85.5 6 2025 45 & P in12 22.45 88.75 6 2025 45 & P in13 22.55 88.95 6 2025 45 & P in16 22.38 88.72 6 2025 45 & wait)
(P in4 26.80 81.00 6 2025 44 & P in5 16.30 80.80 6 2025 44 & P in8 10.80 79.20 6 2025 44 & P in10 26.5 80.0 6 2025 44 & P in11 18.0 79.0 6 2025 44 & P in15 15.95 81.05 6 2025 44 & wait)
(P in6 30.90 75.80 6 2025 43 & P in7 20.00 74.00 6 2025 43 & P in14 31.25 75.35 6 2025 43 & wait)
# Outline maps of a few at once: .venv/bin/python -I scripts/preview_map.py 5 ks4 ks5 ks6
