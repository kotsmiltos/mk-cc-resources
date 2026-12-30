'use strict';
/*
 * Check 3: caveman is off. It makes Claude write in clipped fragments and explain fully only
 * when asked, which works against the plain style's short, plain answers.
 */

const { readJson } = require('../env');
const { userSettings, enabledIn, projectEnabled } = require('../settings');

const CAVEMAN_KEY = 'caveman@caveman';

module.exports = {
  id: 'caveman-off',
  title: 'caveman is off',
  CAVEMAN_KEY,

  run(env) {
    const user = enabledIn(userSettings(env), CAVEMAN_KEY);
    const onHere = projectEnabled(env, CAVEMAN_KEY).filter((e) => e.value === true);
    const ok = user !== true && onHere.length === 0;
    const found = [
      user === true ? 'on for you' : 'off for you',
      onHere.length ? `switched on in this project (${onHere.map((e) => e.file).join(', ')})` : null,
    ].filter(Boolean).join('; ');
    return {
      ok,
      found,
      canFix: !ok,
      fix: ok ? null : `switch ${CAVEMAN_KEY} off${onHere.length ? ' for you and in this project' : ' in your user settings'}`,
      guidance: ok ? null : 'Type /plugin, open "caveman", and disable it — then start a new session.',
    };
  },

  apply(env, editor) {
    const settings = userSettings(env);
    if (enabledIn(settings, CAVEMAN_KEY) === true) {
      editor.writeJson(env.paths.userSettings, { ...settings, enabledPlugins: { ...settings.enabledPlugins, [CAVEMAN_KEY]: false } });
    }
    for (const { file, value } of projectEnabled(env, CAVEMAN_KEY)) {
      if (value !== true) continue;
      const project = readJson(file).value;
      editor.writeJson(file, { ...project, enabledPlugins: { ...project.enabledPlugins, [CAVEMAN_KEY]: false } });
    }
  },
};
