const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
function load(mocks = {}) {
  const exported = {};
  const code = ts.transpileModule(fs.readFileSync('src/components/article-table-of-contents.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  new Function('require', 'exports', code)(name => mocks[name] ?? require(name), exported);
  return exported;
}
const { activeArticleHeading } = load();

test('the current section persists through long sections, scrolls backward, and includes the final section at page end', () => {
  assert.equal(activeArticleHeading([{ id: 'one', top: 500 }], 144), null);
  assert.equal(activeArticleHeading([{ id: 'one', top: -2000 }, { id: 'two', top: 600 }], 144), 'one');
  assert.equal(activeArticleHeading([{ id: 'one', top: -500 }, { id: 'two', top: 120 }], 144), 'two');
  assert.equal(activeArticleHeading([{ id: 'one', top: 120 }, { id: 'two', top: 900 }], 144), 'one');
  assert.equal(activeArticleHeading([{ id: 'one', top: -100 }, { id: 'two', top: 500 }], 144, true), 'two');
  assert.equal(activeArticleHeading([], 144, true), null);
});

function fixture() {
  const previous = { window: global.window, document: global.document, ResizeObserver: global.ResizeObserver };
  const effects = [], frames = new Map(), listeners = new Map(), scrolls = [], focuses = [], history = [], observed = [];
  const positions = { one: 500, two: 1200 };
  const targets = Object.fromEntries(Object.keys(positions).map(id => [id, { getBoundingClientRect: () => ({ top: positions[id] }), focus: options => focuses.push({ id, options }), scrollIntoView: options => scrolls.push({ id, options }) }]));
  let active = null, frameId = 0, mounted = false, reduced = false, disconnected = false, titleTop = 220, headerHeight = 88, narrow = false;
  global.window = {
    scrollY: 0, innerHeight: 800, location: { hash: '' },
    requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; }, cancelAnimationFrame(id) { frames.delete(id); },
    addEventListener(name, fn) { listeners.set(name, fn); }, removeEventListener(name) { listeners.delete(name); },
    history: { state: { next: 'preserved' }, pushState(...args) { history.push(args); } }, matchMedia: query => ({ matches: query.includes('max-width') ? narrow : reduced }),
  };
  const header = { getBoundingClientRect: () => ({ height: headerHeight }) };
  const headerStyles = new Map([['--article-header-height', '91px']]);
  global.document = { documentElement: { scrollHeight: 4000, style: { getPropertyValue: key => headerStyles.get(key), setProperty: (key, value) => headerStyles.set(key, value), removeProperty: key => headerStyles.delete(key) } }, querySelector: () => header, getElementById: id => targets[id] };
  global.ResizeObserver = class { constructor(fn) { this.update = fn; } observe(value) { observed.push(value); } disconnect() { disconnected = true; } };
  const alignment = new Map();
  const article = { getBoundingClientRect: () => ({ top: 100 }), querySelector: () => ({ getBoundingClientRect: () => ({ top: titleTop }) }) };
  const column = { parentElement: { querySelector: () => article }, style: { getPropertyValue: key => alignment.get(key), setProperty: (key, value) => alignment.set(key, value) } };
  const panel = { parentElement: column, querySelector: () => null };
  const { ArticleTableOfContents } = load({ react: {
    useState: () => [active, value => { active = value; }], useRef: () => ({ current: panel }), useEffect: fn => { if (!mounted) effects.push(fn); },
  } });
  const headings = ['one', 'two'].map(id => ({ id, text: id, level: 2, index: 0 }));
  const render = () => { const result = ArticleTableOfContents({ headings }); mounted = true; return result; };
  render(); const cleanups = effects.map(effect => effect());
  const anchors = node => {
    if (!node || typeof node !== 'object') return [];
    return node.type === 'a' ? [node] : React.Children.toArray(node.props?.children).flatMap(anchors);
  };
  return { positions, frames, listeners, scrolls, focuses, history, observed, alignment, headerStyles,
    headerHeight: value => { headerHeight = value; }, narrow: value => { narrow = value; },
    titleTop: value => { titleTop = value; },
    links: () => anchors(render()),
    reduced: value => { reduced = value; },
    flush() { const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(fn => fn()); },
    dispose() { cleanups.forEach(cleanup => cleanup?.()); Object.assign(global, previous); },
    get disconnected() { return disconnected; },
  };
}

test('scroll tracking highlights one current link, coalesces events, observes layout changes and cleans up', () => {
  const f = fixture();
  try {
    f.flush(); assert.ok(f.links().every(link => !link.props['aria-current']));
    assert.equal(f.alignment.get('--article-title-offset'), '120px');
    f.positions.one = 100;
    for (let i = 0; i < 3; i++) f.listeners.get('scroll')();
    assert.equal(f.frames.size, 1); f.flush();
    assert.equal(f.links()[0].props['aria-current'], 'location');
    f.positions.one = -500; f.positions.two = 100; f.listeners.get('scroll')(); f.flush();
    assert.equal(f.links()[1].props['aria-current'], 'location');
    assert.equal(f.links()[0].props['aria-current'], undefined);
    assert.equal(f.observed.length, 2);
    f.listeners.get('resize')(); assert.equal(f.frames.size, 1);
    f.titleTop(280); f.flush();
    assert.equal(f.alignment.get('--article-title-offset'), '180px');
    assert.equal(f.headerStyles.get('--article-header-height'), '88px');
    f.headerHeight(76); f.narrow(true); f.positions.two = 98;
    f.listeners.get('resize')(); f.flush();
    assert.equal(f.headerStyles.get('--article-header-height'), '76px');
    assert.equal(f.links()[0].props['aria-current'], 'location');
    f.headerHeight(96); f.listeners.get('resize')(); f.flush();
    assert.equal(f.links()[1].props['aria-current'], 'location');
  } finally { f.dispose(); }
  assert.equal(f.frames.size, 0); assert.equal(f.listeners.size, 0); assert.equal(f.disconnected, true);
  assert.equal(f.headerStyles.get('--article-header-height'), '91px');
});

test('heading navigation scrolls smoothly, preserves browser history state and respects reduced motion and modified clicks', () => {
  const f = fixture();
  const click = extra => ({ button: 0, preventDefault() { this.prevented = true; }, ...extra });
  try {
    const event = click(); f.links()[1].props.onClick(event);
    assert.equal(event.prevented, true);
    assert.deepEqual(f.history[0], [{ next: 'preserved' }, '', '#two']);
    assert.deepEqual(f.focuses[0], { id: 'two', options: { preventScroll: true } });
    assert.deepEqual(f.scrolls[0], { id: 'two', options: { behavior: 'smooth', block: 'start' } });
    f.reduced(true); f.links()[0].props.onClick(click());
    assert.equal(f.scrolls[1].options.behavior, 'instant');
    for (const extra of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }, { defaultPrevented: true }]) {
      const modified = click(extra); f.links()[0].props.onClick(modified); assert.ok(!modified.prevented);
    }
    assert.equal(f.scrolls.length, 2);
  } finally { f.dispose(); }
});
