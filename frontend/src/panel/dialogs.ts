import { html, nothing, type TemplateResult } from 'lit';
import { t } from '../i18n';
import type { Draft } from '../editor/draft';
import type { Pt } from '../model/types';

/**
 * The one modal dialog that is open, or null. 'again' = a conflict overwrite failed too (e.g. the plan was
 * deleted): only "Save as new" and "Cancel" remain.
 */
export type Dialog =
  | { kind: 'restore' | 'new' | 'delete' | 'conflict' | 'conflict-again' }
  | { kind: 'switch'; to: string }
  | { kind: 'delete-rule'; id: string }
  /** A device delete that takes something with it (not on the plan, Power blocks / wires, rules using it). */
  | { kind: 'delete-device'; id: string }
  /** A wall delete (Delete / Backspace; a Ctrl+click trim of the piece at `at`) that takes devices rules or the Power step use. */
  | { kind: 'delete-wall'; id: string; at?: Pt }
  /** The rule dialog; its content lives in the panel's `ruleDraft`. */
  | { kind: 'rule' };

export interface RestoreOpts {
  savedAt: number;
  /** The name of the draft's plan when it is not the open one (a plan the server does not have). */
  orphanName?: string;
  /** A save, a delete or a plan fetch is running: Restore and Discard wait. */
  busy?: boolean;
  onRestore(): void;
  onDiscard(): void;
}

function formatTime(savedAt: number): string {
  try { return new Date(savedAt).toLocaleString(); } catch { return new Date(savedAt).toISOString(); }
}

/** Non-modal reminder of an undecided draft (the restore prompt was dismissed with Escape). */
export function renderDraftBanner(o: RestoreOpts): TemplateResult {
  return html`
    <div class="draft-banner" role="status">
      <span>${o.orphanName === undefined ? t('draft.banner').replace('{time}', formatTime(o.savedAt))
        : t('draft.orphanBanner').replace('{time}', formatTime(o.savedAt)).replace('{name}', () => o.orphanName!)}</span>
      <button class="btn primary" data-action="banner-restore" ?disabled=${o.busy ?? false} @click=${o.onRestore}>${t('draft.restore')}</button>
      <button class="btn" data-action="banner-discard" ?disabled=${o.busy ?? false} @click=${o.onDiscard}>${t('draft.discard')}</button>
    </div>`;
}

interface DialogButton { action: string; label: string; onClick(): void; primary?: boolean; disabled?: boolean }

/** Modal with a title, a text, optional muted message lines and a row of buttons. */
function renderDialog(title: string, text: string, buttons: DialogButton[], message?: string | string[] | null): TemplateResult {
  const lines = (Array.isArray(message) ? message : [message]).filter((m): m is string => !!m);
  return html`
    <div class="backdrop">
      <div class="dialog" role="dialog" aria-modal="true">
        <h3>${title}</h3>
        <p>${text}</p>
        ${lines.map(m => html`<p class="muted">${m}</p>`)}
        <div class="actions">
          ${buttons.map(b => html`<button class="btn${b.primary ? ' primary' : ''}" data-action=${b.action}
            ?disabled=${b.disabled ?? false} @click=${b.onClick}>${b.label}</button>`)}
        </div>
      </div>
    </div>`;
}

/** What deleting a device takes with it (the 'delete-device' dialog names it). */
export interface DeviceDelete {
  name: string;
  /** Not on the plan: nothing on the canvas shows it. */
  unplaced: boolean;
  /** Power blocks and wires the delete removes. */
  blocksGone: number;
  wiresGone: number;
  /** Power blocks of a placed device that stay, marked "Device missing". */
  blocksKept: number;
  /** Names of the rules that use the device. */
  users: string[];
}

/**
 * What deleting a wall takes with it: `piece` = a Ctrl+click trim that removes only a piece of it; `devices` = the
 * devices on what goes that a rule or the Power step uses (deviceDeleteAsks; none: nothing to ask).
 */
export interface WallDelete { piece: boolean; devices: DeviceDelete[] }

/** True when a delete of the device must be confirmed: it is not on the plan, has Power blocks / wires, or a rule uses it. */
export const deviceDeleteAsks = (d: DeviceDelete): boolean =>
  d.unplaced || d.blocksGone + d.wiresGone + d.blocksKept > 0 || d.users.length > 0;

const count = (n: number, one: string, many: string): string => t(n === 1 ? one : many).replace('{n}', String(n));

/** The muted lines of the 'delete-device' dialog. */
function deviceDeleteLines(d: DeviceDelete): string[] {
  const gone = [
    ...(d.blocksGone > 0 ? [count(d.blocksGone, 'delete.device.block', 'delete.device.blocks')] : []),
    ...(d.wiresGone > 0 ? [count(d.wiresGone, 'delete.device.wire', 'delete.device.wires')] : []),
  ];
  return [
    ...(d.unplaced ? [t('delete.device.unplaced')] : []),
    ...(gone.length > 0 ? [t('delete.device.powerGone').replace('{items}', () => gone.join(', '))] : []),
    ...(d.blocksKept > 0 ? [t('delete.device.powerKept').replace('{items}', () => count(d.blocksKept, 'delete.device.block', 'delete.device.blocks'))] : []),
    ...(d.users.length > 0 ? [t('delete.device.usedBy').replace('{names}', () => d.users.join(', '))] : []),
  ];
}

/** State and handlers of the panel's modal dialogs; renderActiveDialog renders the open one. */
export interface ActiveDialogOpts {
  dialog: Dialog | null;
  draft: Draft | null;
  /** The open plan: a draft of another plan is offered by its name. */
  planId: string;
  planName: string;
  /** The rule a 'delete-rule' dialog asks about. */
  ruleName: string;
  /** Names of the rules that take it as an input (they lose that input). */
  ruleUsers: string[];
  /** What a 'delete-device' dialog's device takes with it (null when the device is gone). */
  device: DeviceDelete | null;
  /** What a 'delete-wall' dialog's wall delete takes with it (null when the wall is gone). */
  wall: WallDelete | null;
  saving: boolean;
  message: string | null;
  restore(d: Draft): void;
  discard(d: Draft): void;
  startNew(): void;
  confirmDelete(): void;
  confirmDeleteRule(): void;
  confirmDeleteDevice(): void;
  confirmDeleteWall(): void;
  confirmSwitch(): void;
  overwrite(): void;
  saveAsNew(): void;
  /** Closes the dialog without a decision (every Cancel button and Escape). */
  close(): void;
}

export function renderActiveDialog(o: ActiveDialogOpts): TemplateResult | typeof nothing {
  const cancel = { action: 'cancel', label: t('action.cancel'), onClick: o.close };
  switch (o.dialog?.kind) {
    case 'restore': {
      const d = o.draft;
      if (!d) return nothing;
      const text = d.planId === o.planId ? t('draft.text').replace('{time}', formatTime(d.savedAt))
        : t('draft.orphanText').replace('{time}', formatTime(d.savedAt)).replace('{name}', () => d.plan.name);
      return renderDialog(t('draft.title'), text, [
        { action: 'restore', label: t('draft.restore'), primary: true, onClick: () => o.restore(d) },
        { action: 'discard', label: t('draft.discard'), onClick: () => o.discard(d) },
      ]);
    }
    case 'new':
      return renderDialog(t('new.title'), t('new.text'), [
        { action: 'new-discard', label: t('new.discard'), primary: true, onClick: o.startNew },
        { ...cancel, action: 'new-cancel' },
      ]);
    case 'delete':
      return renderDialog(t('delete.title'), t('delete.text').replace('{name}', () => o.planName), [
        { action: 'delete-confirm', label: t('delete.confirm'), primary: true, onClick: o.confirmDelete },
        { ...cancel, action: 'delete-cancel' },
      ]);
    case 'delete-rule':
      return renderDialog(t('delete.rule.title'), t('delete.rule.text').replace('{name}', () => o.ruleName), [
        { action: 'delete-rule-confirm', label: t('delete.confirm'), primary: true, onClick: o.confirmDeleteRule },
        { ...cancel, action: 'delete-rule-cancel' },
      ], o.ruleUsers.length > 0 ? t('delete.rule.usedBy').replace('{names}', () => o.ruleUsers.join(', ')) : null);
    case 'delete-device': {
      const d = o.device;
      if (!d) return nothing;
      return renderDialog(t('delete.device.title'), t('delete.device.text').replace('{name}', () => d.name), [
        { action: 'delete-device-confirm', label: t('delete.confirm'), primary: true, onClick: o.confirmDeleteDevice },
        { ...cancel, action: 'delete-device-cancel' },
      ], deviceDeleteLines(d));
    }
    case 'delete-wall': {
      const w = o.wall;
      if (!w || w.devices.length === 0) return nothing;
      return renderDialog(t(w.piece ? 'delete.wall.pieceTitle' : 'delete.wall.title'), t(w.piece ? 'delete.wall.pieceText' : 'delete.wall.text'), [
        { action: 'delete-wall-confirm', label: t('delete.confirm'), primary: true, onClick: o.confirmDeleteWall },
        { ...cancel, action: 'delete-wall-cancel' },
      ], w.devices.map(d => t('delete.wall.device')
        .replace(/\{(name|lines)\}/g, (_m, k: string) => (k === 'name' ? d.name : deviceDeleteLines(d).join(' ')))));
    }
    case 'switch':
      return renderDialog(t('switch.title'), t('switch.text'), [
        { action: 'switch-discard', label: t('switch.discard'), primary: true, onClick: o.confirmSwitch },
        { ...cancel, action: 'switch-cancel' },
      ]);
    case 'conflict':
    case 'conflict-again': {
      const again = o.dialog.kind === 'conflict-again';
      return renderDialog(t('conflict.title'), t(again ? 'conflict.again' : 'conflict.text'), [
        ...again ? [] : [{ action: 'overwrite', label: t('conflict.overwrite'), disabled: o.saving, onClick: o.overwrite }],
        { action: 'save-as-new', label: t('conflict.saveAsNew'), primary: true, disabled: o.saving, onClick: o.saveAsNew },
        cancel,
      ], o.message);
    }
    default:
      return nothing;
  }
}
