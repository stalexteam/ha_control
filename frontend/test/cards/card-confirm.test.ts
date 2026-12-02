// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { html, render } from 'lit';
import { ConfirmDialog, switchAsk } from '../../src/cards/card-confirm';

/** A host that renders the dialog into a plain container. */
function setup() {
  const box = document.createElement('div');
  document.body.appendChild(box);
  const host = { requestUpdate: () => render(html`${d.render()}`, box) };
  const d = new ConfirmDialog(host);
  const dialog = () => box.querySelector<HTMLDialogElement>('dialog.confirm');
  const btn = (act: string) => box.querySelector<HTMLButtonElement>(`button[data-act="${act}"]`)!;
  return { d, box, dialog, btn, redraw: host.requestUpdate };
}

describe('ConfirmDialog', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('closed renders no dialog; ask shows text, optional note, Cancel and the action', () => {
    const { d, dialog, btn, box } = setup();
    box.innerHTML = '';
    expect(d.open).toBe(false);
    d.ask({ text: 'Switch off PC?', action: 'Switch off', run: () => {} });
    expect(d.open).toBe(true);
    expect(dialog()!.querySelector('.text')!.textContent).toBe('Switch off PC?');
    expect(dialog()!.querySelector('.note')).toBeNull();
    expect(btn('cancel').textContent!.trim()).toBe('Cancel');
    expect(btn('cancel').hasAttribute('autofocus')).toBe(true);
    expect(btn('confirm').textContent!.trim()).toBe('Switch off');
    d.ask({ text: 'q', note: 'careful', action: 'Go', run: () => {} });
    expect(dialog()!.querySelector('.note')!.textContent).toBe('careful');
  });

  it('confirm runs once and closes', () => {
    const { d, dialog, btn } = setup();
    const run = vi.fn();
    d.ask({ text: 'q', action: 'Go', run });
    btn('confirm').click();
    btn('confirm')?.click();
    expect(run).toHaveBeenCalledTimes(1);
    expect(d.open).toBe(false);
    expect(dialog()).toBeNull();
  });

  it('Cancel, a cancel event and a click on the dialog itself close without running', () => {
    const { d, dialog, btn } = setup();
    const run = vi.fn();
    d.ask({ text: 'q', action: 'Go', run });
    btn('cancel').click();
    expect(d.open).toBe(false);
    d.ask({ text: 'q', action: 'Go', run });
    dialog()!.dispatchEvent(new Event('cancel'));
    expect(d.open).toBe(false);
    d.ask({ text: 'q', action: 'Go', run });
    dialog()!.click();
    expect(d.open).toBe(false);
    d.ask({ text: 'q', action: 'Go', run });
    dialog()!.querySelector<HTMLElement>('.text')!.click(); // inside the box: stays open
    expect(d.open).toBe(true);
    expect(run).not.toHaveBeenCalled();
  });

  it('clear closes without running', () => {
    const { d } = setup();
    const run = vi.fn();
    d.ask({ text: 'q', action: 'Go', run });
    d.clear();
    expect(d.open).toBe(false);
    expect(run).not.toHaveBeenCalled();
  });

  it('the dialog is opened once it is in the document: showModal where it exists, else the open attribute', async () => {
    const { d, dialog } = setup();
    d.ask({ text: 'q', action: 'Go', run: () => {} });
    await Promise.resolve();
    expect(dialog()!.hasAttribute('open')).toBe(true);
  });
});

describe('switchAsk', () => {
  it('asks for the opposite of the state and runs it', () => {
    const run = vi.fn();
    const a = switchAsk('PC', 'on', run);
    expect([a.text, a.action]).toEqual(['Switch off PC?', 'Switch off']);
    a.run();
    expect(run).toHaveBeenCalledWith('off');
    const b = switchAsk('PC', 'off', run, 'note');
    expect([b.text, b.action, b.note]).toEqual(['Switch on PC?', 'Switch on', 'note']);
    b.run();
    expect(run).toHaveBeenLastCalledWith('on');
  });

  it('keeps the name verbatim', () => {
    expect(switchAsk('A$&B', 'off', () => {}).text).toBe('Switch on A$&B?');
  });
});
