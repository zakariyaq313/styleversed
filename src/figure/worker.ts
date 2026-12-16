/**
 * The figure's worker: composing a figure takes up to about 55 ms, and a results screen draws seven
 * (See all twenty), so it happens here and the page only paints the finished picture.
 */
import { assetUrls, decodeGarment, FIGURE_H, FIGURE_W } from './assets';
import type { FigureMessage, FigureReply } from './client';
import { createFigureService } from './service';

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<FigureMessage>) => void) | null;
  postMessage(reply: FigureReply, transfer?: Transferable[]): void;
};

/** A PNG's exact pixel values: no colour management and no premultiplying, which would change them. */
async function pixels(url: string): Promise<Uint8ClampedArray> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Couldn't load ${url} (${String(response.status)}).`);
  const bitmap = await createImageBitmap(await response.blob(), {
    colorSpaceConversion: 'none',
    premultiplyAlpha: 'none',
  });
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('No 2D canvas in this worker.');
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  return context.getImageData(0, 0, canvas.width, canvas.height).data;
}

let base = '/';
const service = createFigureService(async (id) => {
  const urls = assetUrls(id, base);
  const [tone, mask] = await Promise.all([pixels(urls.tone), pixels(urls.mask)]);
  return decodeGarment(id, tone, mask);
});

scope.onmessage = ({ data }) => {
  base = data.base;
  service
    .draw(data.ask)
    .then((rgba) => createImageBitmap(new ImageData(rgba as ImageDataArray, FIGURE_W, FIGURE_H)))
    .then((bitmap) => {
      scope.postMessage({ id: data.id, bitmap }, [bitmap]);
    })
    .catch((error: unknown) => {
      scope.postMessage({
        id: data.id,
        error: error instanceof Error ? error.message : 'The figure could not be drawn.',
      });
    });
};
