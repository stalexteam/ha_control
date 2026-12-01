// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';
import { render } from 'lit';
import { renderBindingProps, type BindingPropsOpts } from '../../src/panel/binding-props';
import { renderProps, type PropsOpts } from '../../src/panel/props-panel';
import { initialNext } from '../../src/panel/next-object';
import { metaFromStates } from '../../src/binding/ha-meta';
import { bindingStatus } from '../../src/model/bindings';
import { emptyLevel, type Device, type WallType } from '../../src/model/types';

/**
 * A select driven only by `?selected` on its options shows a stale option once the user has picked: a picked option is
 * "dirty", and adding or removing its `selected` attribute no longer changes the selection (happy-dom models this too).
 */
const pick = (sel: HTMLSelectElement, v: string) => {
  sel.value = v;
  sel.dispatchEvent(new Event('change'));
};

describe('selects follow the model after a pick (P5)', () => {
  it("the phone's notify select shows the model's service after an undo", () => {
    const host = document.createElement('div');
    const phone = (notify?: string): Device => ({
      id: 'ph', name: 'Phone', invalid: false, placement: { mode: 'none' }, props: { kind: 'phone', ...(notify ? { notify } : {}) },
    });
    const show = (notify?: string) => {
      const d = phone(notify);
      const o: BindingPropsOpts = {
        level: { ...emptyLevel('l0'), devices: [d] }, device: d, meta: metaFromStates({}), states: {}, status: x => bindingStatus(x, () => 'present'),
        showAll: {}, onShowAll: vi.fn(), commit: vi.fn(), onNextUnbound: vi.fn(), notice: null, fieldNotice: null, setFieldNotice: vi.fn(),
        registryError: null, registryLoading: false, onRetry: vi.fn(), feed: { ready: false, error: null, stateOf: () => undefined },
        notifyServices: ['mobile_app_a', 'mobile_app_b'],
      };
      render(renderBindingProps(o), host);
      return host.querySelector<HTMLSelectElement>('select[data-field="notify"]')!;
    };
    let sel = show();
    expect(sel.value).toBe('');
    pick(sel, 'mobile_app_a');
    sel = show('mobile_app_a');
    pick(sel, 'mobile_app_b');
    sel = show('mobile_app_b');
    sel = show('mobile_app_a'); // Ctrl+Z
    expect(sel.value).toBe('mobile_app_a');
    sel = show(); // Ctrl+Z again
    expect(sel.value).toBe('');
  });

  it('the new wall type select shows the type the Box tool set', () => {
    const host = document.createElement('div');
    const show = (wallType: WallType) => {
      const o: PropsOpts = {
        level: emptyLevel('l0'), selection: null, tool: 'wall', boxMeasure: 'inner', wallType, thickness: 400, notice: null,
        commit: vi.fn(), setBoxMeasure: vi.fn(), setWallType: vi.fn(), setThickness: vi.fn(), next: initialNext(), setNext: vi.fn(),
        setNotice: vi.fn(), zoneQuery: '', onZoneQuery: vi.fn(), onPickZone: vi.fn(), onZoneMethod: vi.fn(), deleteWall: vi.fn(),
      };
      render(renderProps(o), host);
      return host.querySelector<HTMLSelectElement>('select[data-field="new-wall-type"]')!;
    };
    let sel = show('bearing');
    pick(sel, 'partition');
    sel = show('partition');
    pick(sel, 'bearing');
    sel = show('bearing');
    pick(sel, 'partition');
    sel = show('partition');
    sel = show('bearing'); // the Box tool sets bearing
    expect(sel.value).toBe('bearing');
  });
});
