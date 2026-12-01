'use strict';
/* The app's own small settings file (orbweave-settings.json): recent files, the last file, and which tutorials were seen.
   Kept free of Electron so it can be tested on its own.
   Tutorials are tracked per mode. Older versions wrote a single `tutorialDone` flag; that one counts as the Classic tutorial,
   so someone who already used Orbweave is not shown the Classic tutorial again. */
function normalizeSettings(s) {
  s = s && typeof s === 'object' ? s : {};
  const t = s.tutorials && typeof s.tutorials === 'object' ? s.tutorials : {};
  return {
    recent: Array.isArray(s.recent) ? s.recent.filter(x => typeof x === 'string').slice(0, 12) : [],
    last: typeof s.last === 'string' ? s.last : null,
    tutorialDone: s.tutorialDone === true,
    tutorials: { classic: s.tutorialDone === true || t.classic === true, enterprise: t.enterprise === true }
  };
}
function markTutorialDone(settings, mode) {
  const m = mode === 'enterprise' ? 'enterprise' : 'classic';
  settings.tutorials[m] = true;
  if (m === 'classic') settings.tutorialDone = true;
  return settings;
}
module.exports = { normalizeSettings, markTutorialDone };
