/* What the demo adds around the app: a welcome screen to pick a role, and a strip to switch role or reset. */
import { demoSignInAs, resetDemo, demoSession, demoProfiles, onDemoAuth } from './supabase-mock.js';
import { DEMO_ACCOUNTS } from './seed.js';
import './demo.css';

const ABOUT = {
  trainee: 'Take a course, sit a quiz and earn badges.',
  trainer: 'Build courses, mark answers and follow your class.',
  supervisor: 'See how far each team has got.',
  admin: 'Manage people, roles and the course list.',
};

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

async function enterAs(email) {
  await demoSignInAs(email);
  location.hash = '#/';
  focusPressed = true;
  render();
}

/* ---------------------------------------------------------------- welcome -- */

const welcome = el('div', { id: 'demo-welcome', hidden: true, tabIndex: -1 });
welcome.setAttribute('role', 'dialog');
welcome.setAttribute('aria-modal', 'true');
welcome.setAttribute('aria-labelledby', 'demo-welcome-title');

let dismissed = false;
// Set when a role is picked: that button is about to be replaced, so its twin takes the focus.
let focusPressed = false;

const signInLink = el('button', { type: 'button', className: 'demo-link', textContent: 'Show me the sign-in page instead' });
signInLink.onclick = () => { dismissed = true; render(); document.getElementById('demo-bar').querySelector('button')?.focus(); };

welcome.append(el('div', { className: 'demo-welcome-inner' },
  el('p', { className: 'demo-brand' }, el('span', { className: 'demo-mark', textContent: 'S', ariaHidden: 'true' }), 'Spark'),
  el('h1', { id: 'demo-welcome-title', textContent: 'Compliance training that can prove who did what.' }),
  el('p', { className: 'demo-lead', textContent: 'Choose a role to look around. Everything is made up and stays in your browser, so change whatever you like.' }),
  el('div', { className: 'demo-roles' }, ...DEMO_ACCOUNTS.map((acc) => {
    const b = el('button', { type: 'button' }, el('strong', { textContent: acc.label }), el('span', { textContent: ABOUT[acc.role] }));
    b.onclick = () => enterAs(acc.email);
    return b;
  })),
  signInLink));

/* -------------------------------------------------------------------- bar -- */

const bar = el('div', { id: 'demo-bar' });
bar.setAttribute('role', 'region');
bar.setAttribute('aria-label', 'Demo controls');

function render() {
  const me = demoSession()?.user?.email;
  const name = me ? demoProfiles().find((p) => p.email === me)?.name : null;

  const wasHidden = welcome.hidden;
  welcome.hidden = Boolean(me) || dismissed;
  bar.hidden = !welcome.hidden;
  document.getElementById('root').inert = !welcome.hidden;
  if (wasHidden && !welcome.hidden) welcome.focus({ preventScroll: true });

  const hadFocus = focusPressed || bar.contains(document.activeElement);
  const reset = el('button', { type: 'button', textContent: 'Reset' });
  reset.onclick = () => { resetDemo(); location.hash = '#/login'; location.reload(); };

  bar.replaceChildren(
    el('span', { className: 'demo-note' }, el('b', { textContent: 'Demo' }), ` · made-up data${name ? ` · you are ${name}` : ''}`),
    el('span', { className: 'demo-switch' }, ...DEMO_ACCOUNTS.map((acc) => {
      const b = el('button', { type: 'button', textContent: acc.label });
      b.setAttribute('aria-pressed', String(me === acc.email));
      b.onclick = () => enterAs(acc.email);
      return b;
    }), reset),
  );
  if (hadFocus && !bar.hidden) bar.querySelector('[aria-pressed="true"]')?.focus();
  focusPressed = false;
}

document.body.append(welcome, bar);
render();
// Not hashchange: the router uses pushState, which never fires it.
onDemoAuth((event) => {
  if (event === 'SIGNED_OUT') dismissed = false;
  render();
});
