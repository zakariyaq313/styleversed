import { describe, expect, it } from 'vitest';
import { pngFile } from './nativeShare';

describe('pngFile', () => {
  it('holds the picture’s own bytes, under the card’s name', async () => {
    const file = pngFile(`data:image/png;base64,${btoa('\u0089PNG\u00ff')}`, 'soft-contrast.png');
    expect([file.name, file.type]).toEqual(['soft-contrast.png', 'image/png']);
    expect([...new Uint8Array(await file.arrayBuffer())]).toEqual([0x89, 80, 78, 71, 0xff]);
  });
});
