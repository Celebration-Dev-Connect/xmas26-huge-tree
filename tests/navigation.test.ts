import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const asset = (name: string) => readFileSync(new URL('../src/public/' + name, import.meta.url), 'utf8');
let dom: JSDOM;
let doc: Document;
const button = (action: string) => doc.querySelector<HTMLButtonElement>(`[data-act="${action}"]`)!;
const active = () => doc.querySelector('.wide .ancient-stop[aria-pressed="true"]')?.getAttribute('data-act');

beforeEach(() => {
  dom = new JSDOM(asset('index.html'), { url: 'https://example.test/', runScripts: 'outside-only' });
  doc = dom.window.document;
  dom.window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener() {} });
  dom.window.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => null });
  dom.window.HTMLElement.prototype.scrollIntoView = vi.fn();
  // Run the same scripts as the page, without network access or a signed-in profile.
  dom.window.eval(asset('theme.js') + '\n' + asset('app.js'));
});
afterEach(() => dom.window.close());

describe('Journey navigation', () => {
  it('moves between landmarks without marking a course complete', async () => {
    expect(active()).toBe('pick-0');
    for (const map of ['wide','short']) {
      const tops = Array.from(doc.querySelectorAll<HTMLElement>('.'+map+' .ancient-stop'), stop => parseFloat(stop.style.top));
      expect(tops).toHaveLength(6);
      expect(tops.every((y,i) => !i || y > tops[i-1])).toBe(true);
    }
    button('route-next').click();
    await vi.waitFor(() => expect(active()).toBe('pick-1'));
    expect(button('route-next'), 'Next stop button').toBeTruthy();
    button('route-next').click();
    await vi.waitFor(() => expect(active()).toBe('pick-2'));
    expect(doc.querySelector('.journey .topic')?.textContent).toContain('Jericho');
    button('route-prev').click();
    await vi.waitFor(() => expect(active()).toBe('pick-1'));
    expect(dom.window.fetch).toHaveBeenCalledTimes(1);
  });

  it('opens an Alpha draft without an address, an automatic send or a badge write', () => {
    button('route-next').click();
    const link = doc.querySelector<HTMLAnchorElement>('.invite a')!;
    const draft = new URL(link.href);
    expect(draft.protocol).toBe('mailto:');
    expect(draft.pathname).toBe('');
    expect(draft.searchParams.get('subject')).toContain('Alpha');
    expect(draft.searchParams.get('body')?.replaceAll('\r\n', '\n')).toBe(doc.querySelector('textarea')!.value);
    const writeText = vi.fn();
    Object.defineProperty(dom.window.navigator, 'clipboard', {value:{writeText}});
    button('invitecopy').click();
    expect(writeText).toHaveBeenCalledWith(doc.querySelector('textarea')!.value);
    expect(dom.window.fetch).toHaveBeenCalledTimes(1);
  });

  it('supports arrow keys, Home and End from the map and stops at both ends', async () => {
    for (const [key, index] of [['End',5], ['ArrowRight',5], ['ArrowLeft',4], ['Home',0], ['ArrowLeft',0], ['ArrowRight',1]] as const) {
      doc.querySelector('.wide .current')!.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true }));
      await vi.waitFor(() => expect(active()).toBe('pick-' + index), { timeout: 300 });
      expect(button('route-prev').disabled).toBe(index === 0);
      expect(button('route-next').disabled).toBe(index === 5);
    }
  });
});
