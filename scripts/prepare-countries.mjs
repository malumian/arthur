// Run with node scripts/prepare-countries.mjs <path-to-geojson> to update the outlines.
// Public domain, Natural Earth 1:50m, Admin 0 – Countries:
// https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_50m_admin_0_countries.geojson
import {readFileSync, writeFileSync} from 'node:fs';

const {features} = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const countries = {};

// Equirectangular projection in texture pixels. Drop duplicate points after rounding.
function outline(ring) {
  const points = [];
  for (const [longitude, latitude] of ring) {
    const x = Math.round(((longitude + 180) * 2048) / 360);
    const y = Math.round(((90 - latitude) * 1024) / 180);
    const point = x + ',' + y;
    if (point !== points.at(-1)) points.push(point);
  }
  return points.length > 3 ? 'M' + points.slice(0, -1).join(' ') + 'Z' : '';
}

for (const {geometry, properties} of features) {
  const code = properties.ISO_A2_EH;
  const polygons =
    geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  countries[code] =
    (countries[code] ?? '') + polygons.flat().map(outline).join('');
}

writeFileSync(
  'src/assets/countries.json',
  JSON.stringify(countries, null, 2) + '\n',
);
