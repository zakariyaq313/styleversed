/**
 * The phone's own share menu (the Web Share API): WhatsApp, Messages and whatever else is installed.
 */

/** A PNG data URL as a file. Done at once: the browser only opens the menu straight after a press. */
export function pngFile(dataUrl: string, name: string): File {
  const bytes = Uint8Array.from(atob(dataUrl.slice(dataUrl.indexOf(',') + 1)), (c) =>
    c.charCodeAt(0),
  );
  return new File([bytes], name, { type: 'image/png' });
}

/** Whether this browser can hand a picture to other apps. Not every one with a share menu can. */
export function canShareFiles(): boolean {
  // Older browsers have neither, whatever the types say.
  const { canShare } = navigator as Partial<Pick<Navigator, 'canShare'>>;
  return !!canShare?.call(navigator, { files: [new File([], 'card.png', { type: 'image/png' })] });
}

/** Opens the menu with the picture and the link. False when it wouldn't open; closing it is fine. */
export async function shareFile(
  dataUrl: string,
  name: string,
  words: { title: string; url: string },
): Promise<boolean> {
  try {
    await navigator.share({ files: [pngFile(dataUrl, name)], ...words });
    return true;
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError';
  }
}
