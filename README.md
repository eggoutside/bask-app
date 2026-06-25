# bask

find parks, benches, and patios in the sun near you.

## how it works

1. gets your location and calculates where the sun is
2. pulls parks, grass, benches, and outdoor seating from openstreetmap (about 1.2 km out)
3. ranks spots by sun, distance, and how good they are to sit in

## run locally

```bash
npm install
npm run dev
```

open http://localhost:5173 and allow location access.

## stack

- react, typescript, vite
- [suncalc](https://github.com/mourner/suncalc)
- [openstreetmap overpass api](https://wiki.openstreetmap.org/wiki/Overpass_API)
- [leaflet](https://leafletjs.com/)
- [turf.js](https://turfjs.org/)

## notes

- no backend. location only goes to map tiles and overpass.
- works best where openstreetmap has good coverage.

## license

mit
