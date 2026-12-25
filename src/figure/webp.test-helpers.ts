/** Reads the baked photos (lossless WebP) in the tests, where there is no browser to decode them. */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import createDecoder from '@jsquash/webp/codec/dec/webp_dec.js';

interface Picture {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
/** The package's own types lean on a global it doesn't declare, so what's used of it is spelled out. */
type StartDecoder = (options: {
  noInitialRun: boolean;
  wasmBinary: Buffer;
}) => Promise<{ decode(file: Buffer): Picture | null }>;

/** The decoder hands its pixels over in an ImageData, which only browsers have. */
class NodeImageData implements Picture {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  constructor(data: Uint8ClampedArray, width: number, height: number) {
    this.data = data;
    this.width = width;
    this.height = height;
  }
}
Object.assign(globalThis, { ImageData: NodeImageData });

const wasm = createRequire(import.meta.url).resolve('@jsquash/webp/codec/dec/webp_dec.wasm');
const decoder = await (createDecoder as unknown as StartDecoder)({
  noInitialRun: true,
  wasmBinary: readFileSync(wasm),
});

export function readWebp(path: string): { width: number; height: number; rgba: Uint8ClampedArray } {
  const picture = decoder.decode(readFileSync(path));
  if (!picture) throw new Error(`Couldn't read ${path}.`);
  return { width: picture.width, height: picture.height, rgba: picture.data };
}
