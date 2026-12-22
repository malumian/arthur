/* global WebGL2RenderingContext, HTMLImageElement, CSSStyleDeclaration, HTMLCanvasElement */
/* global Image, getComputedStyle, window, PointerEvent */

// One triangle covers the canvas. The fragment shader projects each point
// on the visible hemisphere back to longitude and latitude on the map.
const vertex = `#version 300 es
out vec2 point;

void main() {
  point = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(point, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 point;
out vec4 color;
uniform sampler2D world;
uniform vec2 center;
uniform vec3 ocean, land, border, home, visited;
const float PI = 3.14159265;

vec4 sampleMap(vec2 p) {
  float z = sqrt(max(0.0, 1.0 - dot(p, p)));
  float s = sin(center.y), c = cos(center.y);
  float lat = asin(clamp(p.y * c + z * s, -1.0, 1.0));
  float lon = atan(p.x, z * c - p.y * s) + center.x;
  vec2 uv = vec2(0.5 + lon / (2.0 * PI), 0.5 - lat / PI);
  return texture(world, uv);
}

void main() {
  // Longitudes converge at the poles. Filter in screen space so this
  // compression doesn't blur the coastline along the latitude axis.
  vec2 offset = fwidth(point) * 0.25;
  vec2 other = vec2(offset.x, -offset.y);
  vec4 mask = 0.25 * (sampleMap(point + offset) + sampleMap(point - offset)
                   + sampleMap(point + other) + sampleMap(point - other));
  float z = sqrt(max(0.0, 1.0 - dot(point, point)));
  vec3 surface = ocean * (1.0 - mask.a) + border * (mask.a - mask.r - mask.g - mask.b)
    + land * mask.r + home * mask.g + visited * mask.b;
  float light = 0.91 + 0.09 * z + 0.05 * (point.y - point.x);
  color = vec4(surface * light, 1.0);
}`;

function createRenderer(gl: WebGL2RenderingContext, map: HTMLImageElement) {
  const program = gl.createProgram()!;
  function attach(type: number, source: string) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || 'Globe shader failed');
  }
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  const center = gl.getUniformLocation(program, 'center');
  return {
    palette(style: CSSStyleDeclaration) {
      for (const name of ['ocean', 'land', 'border', 'home', 'visited']) {
        const hex = style.getPropertyValue('--globe-' + name).trim();
        // CSS minification can shorten #ffffff to #fff.
        const digits = hex.slice(1);
        const rgb = parseInt(
          digits.length === 3 ? digits.replace(/./g, '$&$&') : digits,
          16,
        );
        gl.uniform3f(
          gl.getUniformLocation(program, name),
          (rgb >> 16) / 255,
          ((rgb >> 8) & 255) / 255,
          (rgb & 255) / 255,
        );
      }
    },
    draw(lon: number, lat: number) {
      gl.uniform2f(center, lon, lat);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

export async function initGlobe(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {alpha: false, antialias: false});
  if (!gl) return;

  const map = new Image();
  map.src = '/globe.png';
  await map.decode();

  const degree = Math.PI / 180;
  const startLon = 102 * degree;
  const startLat = 40 * degree;
  let lon = startLon;
  let lat = startLat;
  let renderer = createRenderer(gl, map);
  function paint() {
    renderer.palette(getComputedStyle(canvas));
    renderer.draw(lon, lat);
  }
  paint();
  canvas.hidden = false;
  window
    .matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', paint);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    canvas.hidden = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer = createRenderer(gl, map);
    paint();
    canvas.hidden = false;
  });

  function rotate(dx: number, dy: number) {
    lon = (lon + dx) % (2 * Math.PI);
    lat = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, lat + dy));
    renderer.draw(lon, lat);
  }

  let previous: PointerEvent | undefined;
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    previous = event;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!previous || previous.pointerId !== event.pointerId) return;
    const scale = Math.PI / canvas.clientWidth;
    rotate(
      (previous.clientX - event.clientX) * scale,
      (event.clientY - previous.clientY) * scale,
    );
    previous = event;
  });
  canvas.addEventListener('lostpointercapture', () => {
    previous = undefined;
  });

  canvas.addEventListener('keydown', (event) => {
    const step = 10 * degree;
    switch (event.key) {
      case 'ArrowLeft':
        rotate(-step, 0);
        break;
      case 'ArrowRight':
        rotate(step, 0);
        break;
      case 'ArrowUp':
        rotate(0, step);
        break;
      case 'ArrowDown':
        rotate(0, -step);
        break;
      case 'Home':
        rotate(startLon - lon, startLat - lat);
        break;
      default:
        return;
    }
    event.preventDefault();
  });
}
