// @vitest-environment happy-dom
import { describe, it, expect, vi } from 'vitest';

interface CardEntry { type: string; name: string; description: string; preview?: boolean }
const entries = (): CardEntry[] => (window as unknown as { customCards?: CardEntry[] }).customCards ?? [];

describe('cards entry', () => {
  it('defines the card element and adds one customCards entry, never twice; other entries stay; the panel is not loaded', async () => {
    const other = { type: 'other-card', name: 'Other', description: 'x' };
    (window as unknown as { customCards: CardEntry[] }).customCards = [other];
    await import('../../src/cards/index');
    expect(customElements.get('plan-studio-plan-card')).toBeDefined();
    expect(customElements.get('plan-studio-plan-card-editor')).toBeDefined();
    const ours = () => entries().filter(e => e.type === 'plan-studio-plan-card');
    expect(ours()).toEqual([{ type: 'plan-studio-plan-card', name: 'Plan Studio: plan', description: expect.any(String), preview: false }]);
    expect(ours()[0].description.length).toBeGreaterThan(10);
    expect(entries()[0]).toBe(other);

    // the bundle evaluated again (a second copy on the page): no second definition, no second entry
    vi.resetModules();
    await expect(import('../../src/cards/index')).resolves.toBeDefined();
    expect(ours()).toHaveLength(1);
    expect(entries()).toHaveLength(2);

    // the cards bundle does not bring the editor's elements
    expect(customElements.get('plan-studio-panel')).toBeUndefined();
    expect(customElements.get('ps-entity-combo')).toBeUndefined();
  });
});
