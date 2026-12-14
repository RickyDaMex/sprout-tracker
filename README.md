# Sprout: macros and lifts

A phone app (installable web app) for tracking calories, protein, carbs, fat and workouts, built for gaining muscle while staying lean.

- Live barcode scanning with the phone camera (native BarcodeDetector where available, bundled ZXing otherwise)
- Food data from [Open Food Facts](https://world.openfoodfacts.org) (barcodes and branded foods) and [USDA FoodData Central](https://fdc.nal.usda.gov) (basics and brands)
- Workout logger with last-session targets, rest timer and personal bests
- Progress: weight trend, weekly averages, calorie and protein chart, streaks
- Works offline once installed; data stays on the device, with backup and restore

## Install on a phone
Open the site, then:
- **iPhone (Safari):** Share → Add to Home Screen
- **Android (Chrome):** menu ⋮ → Install app / Add to Home screen

## Develop
Plain HTML, CSS and JS, no build step. Serve the folder (e.g. `python3 -m http.server`) and open it on localhost or https (the camera needs a secure origin).
