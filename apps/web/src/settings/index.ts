import { createStoredSetting } from './stored-setting';

/** Shows how fast the game runs, over it. For finding out why it is slow. */
export const debugOverlaySetting = createStoredSetting<boolean>(
  'debugOverlay',
  false,
  stored => stored === 'true' || stored === 'false',
);
