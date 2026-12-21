# Sprout: macros and lifts

A phone app (installable web app) for tracking calories, protein, carbs, fat and workouts, plus water, steps and morning weight, built for a high-protein cut.

- Live barcode scanning with the phone camera (native BarcodeDetector where available, bundled ZXing otherwise)
- Food data from [Open Food Facts](https://world.openfoodfacts.org) (barcodes and branded foods) and [USDA FoodData Central](https://fdc.nal.usda.gov) (basics and brands)
- Daily summary: calories, protein, water, steps, today's workout and morning weight with its 7-day average
- Four illustrated workout sheets with the worked muscles in red
- 4-day upper/lower split with rep ranges, automatic weight increases and a flag on lifts that drop two weeks in a row
- 2-week calorie check based on weekly average weight
- Water log by ounces or by bottle, with an editable goal
- Workout logger with last-session targets, rest timer and personal bests
- Progress: weight trend, weekly averages, calorie and protein chart, streaks
- Works offline once installed; data stays on the device, with backup and restore

## Credits
Exercise data by [RepDB](https://repdb.co). Pictures in `img/ex` are recolored from RepDB's free tier for use in this app, and stay under [RepDB's license](img/ex/LICENSE.md).

## Install on a phone
Open the site, then:
- **iPhone (Safari):** Share → Add to Home Screen
- **Android (Chrome):** menu ⋮ → Install app / Add to Home screen

## Develop
Plain HTML, CSS and JS, no build step. Serve the folder (e.g. `python3 -m http.server`) and open it on localhost or https (the camera needs a secure origin).
