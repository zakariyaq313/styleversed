import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

// The sidebar says whose design system this is.
addons.setConfig({
  theme: create({ base: 'light', brandTitle: 'StyleVersed', brandTarget: '_self' }),
});
