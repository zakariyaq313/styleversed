import { PHONE, useMedia } from './useMedia.ts';

/** True below 768 px, kept in step with the window: sheets instead of popovers below it. */
export const useIsPhone = (): boolean => useMedia(PHONE);
