# bask

find sunny spots near you.

this project is sponsored by cursor. watch it come together [here](https://www.tiktok.com/@eggintech/video/7658018202269568287).

## how it works

1. gets your location and calculates where the sun is
2. pulls parks, grass, benches, and outdoor seating from openstreetmap (about 1.2 km out)
3. works out which spots are shaded by comparing the sun's direction and angle with the height and position of nearby buildings
4. ranks spots by sun, distance, and how good they are to sit in, and estimates how long each one stays sunny

bonus: plans walking routes between any two places, picking the one that keeps you in the sun the most

## run locally

```bash
git clone https://github.com/eggoutside/bask-app.git
cd bask-app
npm install
npm run dev
```

open http://localhost:5173 and allow location access.
