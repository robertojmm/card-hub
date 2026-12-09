import { createStoredSetting } from './stored-setting';

const isBoolean = (stored: string) => stored === 'true' || stored === 'false';

/** Shows how fast the game runs, over it. For finding out why it is slow. */
export const debugOverlaySetting = createStoredSetting<boolean>('debugOverlay', false, isBoolean);

/** Shows a button to record how fast the game runs, to share the recording. */
export const performanceRecorderSetting = createStoredSetting<boolean>(
  'performanceRecorder',
  false,
  isBoolean,
);

/** Sounds of the cards and of winning. */
export const soundSetting = createStoredSetting<boolean>('sound', true, isBoolean);
