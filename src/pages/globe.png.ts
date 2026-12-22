import {Buffer} from 'node:buffer';

import sharp from 'sharp';

import countries from '@/assets/countries.json';
import {HOME_COUNTRY, VISITED_COUNTRIES} from '@/consts';

export async function GET() {
  // Each channel is a coverage mask. Transparent ocean and black borders leave
  // red, green and blue for land, home and visited countries respectively.
  const paths = Object.entries(countries).map(([code, path]) => {
    const color =
      code === HOME_COUNTRY
        ? '#0f0'
        : VISITED_COUNTRIES.includes(code)
          ? '#00f'
          : '#f00';
    return `<path d="${path}" fill="${color}"/>`;
  });
  const map = `<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="1024"
    fill-rule="evenodd" stroke="black" stroke-width="1.6" stroke-linejoin="round">
    ${paths.join('')}
  </svg>`;
  const png = await sharp(Buffer.from(map))
    .png({palette: true, dither: 0})
    .toBuffer();
  return new globalThis.Response(new Uint8Array(png), {
    headers: {'Content-Type': 'image/png'},
  });
}
