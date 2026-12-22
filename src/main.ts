import * as E from './core/index.js';
import { bindActions } from './app/actions.js';
import { run } from './app/state.js';
import { loadClips } from './app/clips.js';
import { viewWelcome } from './app/views/welcome.js';

declare global { interface Window { __test: { cur: () => unknown; sess: () => unknown; lesson: () => unknown }; Engine: typeof E } }

/** Small read-only window used by the automated browser tests. */
window.__test = { cur: () => run.cur, sess: () => run.sess, lesson: () => run.lesson };

window.Engine = E;
bindActions();
loadClips();
viewWelcome();
