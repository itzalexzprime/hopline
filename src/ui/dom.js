/** Builds an element. Text children are added as text, never as HTML. */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  Object.entries(props).forEach(([key, value]) => {
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else if (value !== false && value !== undefined) el.setAttribute(key, value === true ? '' : value);
  });
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export const button = (label, onClick, props = {}) => h(
  'button',
  {
    type: 'button',
    ...props,
    onclick: (e) => {
      // So that the space bar goes to the game afterwards, not to this button.
      e.currentTarget.blur();
      onClick(e);
    },
  },
  label,
);

export function openDialog(title, body, actions) {
  const dialog = h('dialog', { 'aria-label': title });
  const close = () => {
    dialog.close();
    dialog.remove();
  };
  const row = actions.map(({ label, run, primary }) => button(
    label,
    async () => {
      if (!run || (await run()) !== false) close();
    },
    { class: primary ? 'primary' : '' },
  ));
  dialog.append(h('h2', {}, title), ...body, h('div', { class: 'row' }, row));
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  document.body.append(dialog);
  dialog.showModal();
  return close;
}

export function toast(message) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const el = h('div', { class: 'toast', role: 'status' }, message);
  (document.querySelector('dialog[open]') ?? document.body).append(el);
  setTimeout(() => el.remove(), 4000);
}
