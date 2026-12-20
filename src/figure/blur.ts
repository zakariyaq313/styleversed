/**
 * Two image helpers for the figure's soft shadows, on single-channel planes (row by row).
 * The blur matches scipy's gaussian_filter, which the reference compositor uses: a sampled gaussian
 * cut at four sigma, edges mirrored.
 */

function kernel(sigma: number): Float32Array {
  const radius = Math.floor(4 * sigma + 0.5);
  const k = new Float32Array(2 * radius + 1);
  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const v = Math.exp((-0.5 * i * i) / (sigma * sigma));
    k[i + radius] = v;
    sum += v;
  }
  for (let i = 0; i < k.length; i++) k[i] = (k[i] ?? 0) / sum;
  return k;
}

/** scipy's 'reflect' edge: the row continues as its mirror image, edge pixel repeated. */
function reflect(i: number, n: number): number {
  let j = i;
  while (j < 0 || j >= n) j = j < 0 ? -j - 1 : 2 * n - j - 1;
  return j;
}

/** A separable gaussian blur of a width × (length / width) plane. */
export function gaussianBlur(
  plane: Float32Array,
  width: number,
  sigma: number,
  /** Up and down, when it differs: a shadow on the floor is wider than it is deep. */
  sigmaY = sigma,
): Float32Array {
  const height = plane.length / width;
  let k = kernel(sigma);
  let r = (k.length - 1) / 2;
  const across = new Float32Array(plane.length);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      let s = 0;
      for (let t = -r; t <= r; t++)
        s += (k[t + r] ?? 0) * (plane[row + reflect(x + t, width)] ?? 0);
      across[row + x] = s;
    }
  }
  k = kernel(sigmaY);
  r = (k.length - 1) / 2;
  const out = new Float32Array(plane.length);
  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let s = 0;
      for (let t = -r; t <= r; t++)
        s += (k[t + r] ?? 0) * (across[reflect(y + t, height) * width + x] ?? 0);
      out[y * width + x] = s;
    }
  }
  return out;
}

/** Move a plane down by a fraction of a row or more, blending neighbouring rows; empty above. */
export function shiftDown(plane: Float32Array, width: number, dy: number): Float32Array {
  const height = plane.length / width;
  const whole = Math.floor(dy);
  const f = dy - whole;
  const out = new Float32Array(plane.length);
  for (let y = 0; y < height; y++) {
    const a = y - whole;
    const b = a - 1;
    for (let x = 0; x < width; x++) {
      const va = a >= 0 && a < height ? (plane[a * width + x] ?? 0) : 0;
      const vb = b >= 0 && b < height ? (plane[b * width + x] ?? 0) : 0;
      out[y * width + x] = va * (1 - f) + vb * f;
    }
  }
  return out;
}
