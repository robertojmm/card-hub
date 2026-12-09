// Vercel bundles the API as ESM because of the .mts extension: as CommonJS, it can't load ESM packages.
import { started } from './main.js';

// Vercel gives up on the function if it isn't listening once this module has loaded.
await started;
