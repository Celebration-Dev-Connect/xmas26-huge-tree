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
});
afterEach(() => dom.window.close());

function boot(){
  dom.window.eval(['theme.js','snow.js','scribe.js','app.js'].map(asset).join('\n'));
}

describe('Journey navigation', () => {
  beforeEach(boot);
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

it('keeps a typed Scribe note on device, lets the member override the suggestion and escapes model text', async()=>{
  const user={me:{first:'Mary'},earned:[],requests:[],responses:{},solved:[],quest:{joined:false}};
  const api=vi.fn(async (path:string,_init?:RequestInit)=>({
    ok:true,json:async()=>path==='/api/me'?user:{
      title:'Belonging',next:0,scripture:'Romans 12:9–13',source:'openrouter',
      reflection:'<b>plain text</b>',question:'Who?',prayer:'Amen.',quest:'Listen.'
    }
  }));
  dom.window.fetch=api as unknown as typeof fetch;
  dom.window.scrollTo=vi.fn();
  boot();
  await vi.waitFor(()=>expect(button('page-7')).toBeTruthy());
  button('page-8').click();
  await vi.waitFor(()=>expect(doc.querySelector('#scribe-thought')).toBeTruthy());
  const field=doc.querySelector<HTMLTextAreaElement>('#scribe-thought')!;
  field.value='I am so tired and overwhelmed';
  field.dispatchEvent(new dom.window.Event('input',{bubbles:true}));
  expect(button('themechoice-2').getAttribute('aria-pressed')).toBe('true');
  button('themechoice-1').click();
  button('unseal').click();
  await vi.waitFor(()=>expect(doc.querySelector('.letter')).toBeTruthy());
  expect(doc.querySelector('.letter b')).toBeNull();
  expect(doc.querySelector('.letter')?.textContent).toContain('<b>plain text</b>');
  const calls=api.mock.calls.filter(([url])=>url==='/api/scribe');
  expect(calls).toHaveLength(1);
  expect(JSON.parse(String(calls[0][1]?.body))).toEqual({topic:1});
  expect(dom.window.sessionStorage.getItem('pilgrim-drafts')).not.toContain(field.value);
  button('rewrite').click();
  await vi.waitFor(()=>expect(button('reopen')).toBeTruthy());
  button('reopen').click();
  await vi.waitFor(()=>expect(doc.querySelector('.letter')?.textContent).toContain('<b>plain text</b>'));
  expect(api.mock.calls.filter(([url])=>url==='/api/scribe')).toHaveLength(1);
});

it('starts in system mode, respects an override, then follows the device again',()=>{
  let onChange=()=>{};
  const media={matches:true,addEventListener:(_event:string,listener:()=>void)=>{onChange=listener}};
  dom.window.matchMedia=vi.fn().mockReturnValue(media);
  // An old header toggle used to pin light mode across reloads.
  dom.window.localStorage.setItem('pilgrim-theme','light');
  boot();
  const choice=doc.querySelector<HTMLSelectElement>('#theme-choice')!;
  expect(choice.value).toBe('system');
  expect(doc.documentElement.dataset.theme).toBe('dark');
  media.matches=false;onChange();
  expect(doc.documentElement.dataset.theme).toBe('light');
  button('theme').click();
  expect(choice.value).toBe('preview');
  expect(doc.documentElement.dataset.theme).toBe('dark');
  expect(dom.window.localStorage.getItem('pilgrim-appearance')).toBeNull();
  dom.window.dispatchEvent(new dom.window.Event('focus'));
  expect(choice.value).toBe('preview');
  media.matches=true;
  dom.window.dispatchEvent(new dom.window.Event('focus'));
  expect(choice.value).toBe('system');
  media.matches=false;onChange();
  expect(doc.documentElement.dataset.theme).toBe('light');
  expect(choice.options[0].textContent).toBe('System (light)');
  choice.value='dark';
  choice.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
  expect(dom.window.localStorage.getItem('pilgrim-appearance')).toBe('dark');
  onChange();
  expect(doc.documentElement.dataset.theme).toBe('dark');
  choice.value='system';
  choice.dispatchEvent(new dom.window.Event('change',{bubbles:true}));
  expect(dom.window.localStorage.getItem('pilgrim-appearance')).toBeNull();
  expect(doc.documentElement.dataset.theme).toBe('light');
  media.matches=true;onChange();
  expect(button('theme').getAttribute('aria-pressed')).toBe('true');
});

it('toggles just one decorative snow layer and keeps it through navigation',()=>{
  boot();
  const toggle=()=>doc.querySelector<HTMLButtonElement>('[data-snow]')!;
  expect(toggle().getAttribute('aria-pressed')).toBe('false');
  toggle().click();
  const layer=doc.querySelector('.snowfall')!;
  expect(layer.getAttribute('aria-hidden')).toBe('true');
  expect(layer.childElementCount).toBeGreaterThan(0);
  button('route-next').click();
  expect(doc.querySelector('.snowfall')).toBe(layer);
  expect(toggle().getAttribute('aria-pressed')).toBe('true');
  toggle().click();
  expect(doc.querySelector('.snowfall')).toBeNull();
  expect(dom.window.localStorage.getItem('pilgrim-snow')).toBe('off');
});

it('restores unfinished choices for this profile and week, then clears them on sign-out',async()=>{
  const user={me:{id:'1002',first:'Mary',groups:[],teams:[],registrations:[]},team:'Hospitality',
    earned:[],requests:[],responses:{},solved:[],quest:{name:'Group',count:0,joined:false,period:'week'}};
  dom.window.fetch=vi.fn().mockResolvedValue({ok:true,json:async()=>user});
  dom.window.scrollTo=vi.fn();
  const storage=dom.window.sessionStorage;
  storage.setItem('pilgrim-drafts',JSON.stringify({person:'1002',thought:'A draft',topic:2,
    team:'Production',period:'week',welcome:1}));
  boot();
  await vi.waitFor(()=>expect(button('page-7')).toBeTruthy());
  button('page-8').click();
  await vi.waitFor(()=>expect(doc.querySelector<HTMLTextAreaElement>('#scribe-thought')?.value).toBe('A draft'));
  expect(button('themechoice-2').getAttribute('aria-pressed')).toBe('true');
  button('page-1').click();
  await vi.waitFor(()=>expect(button('badge-8')).toBeTruthy());
  button('badge-8').click();
  await vi.waitFor(()=>expect(doc.querySelector<HTMLSelectElement>('[data-team]')?.value).toBe('Production'));
  button('page-2').click();
  await vi.waitFor(()=>expect(doc.querySelector<HTMLInputElement>('[name=welcome]:checked')?.value).toBe('1'));
  user.quest.period='next week';
  button('page-2').click();
  await vi.waitFor(()=>expect(button('join').disabled).toBe(true));
  expect(doc.querySelector('[name=welcome]:checked')).toBeNull();
  button('page-7').click();
  await vi.waitFor(()=>expect(button('logout')).toBeTruthy());
  button('logout').click();
  await vi.waitFor(()=>expect(storage.getItem('pilgrim-drafts')).toBeNull());
});
