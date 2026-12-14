const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function initialBlog(configured, hasStaticPosts, initialPosts = []) {
  const code = ts.transpileModule(fs.readFileSync('src/components/managed-blog.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const exported = {};
  new Function('require', 'exports', code)(name => {
    if (name === '@/components/page-content') return require('./page-content-mocks.cjs').content;
    if (name === 'react' || name === 'react/jsx-runtime') return require(name);
    if (name === '@/lib/firebase-client') return { firebaseConfigured: configured, getFirebase() { throw new Error('Server rendering must not fetch Firestore'); } };
    if (name === '@/lib/blog-model') return { articleReadingMinutes: () => 1 };
    if (name === './ui') return { PageIntro: ({ title, children }) => React.createElement('header', null, React.createElement('h1', null, title), children) };
    if (name === './blog-card') return { BlogCard: ({ title, href }) => React.createElement('article', null, React.createElement('a', { href }, title)) };
    if (name === './blog-listing') return { BlogListing: ({ children }) => React.createElement('div', null, children) };
    return {};
  }, exported);
  return renderToStaticMarkup(React.createElement(exported.ManagedBlog, { hasStaticPosts, initialPosts }, React.createElement('p', null, 'STATIC FALLBACK CONTENT')));
}

test('configured blog initially renders a heading and loading, never a draft fallback or false empty state', () => {
  for (const hasStaticPosts of [false]) {
    const html = initialBlog(true, hasStaticPosts);
    assert.ok(html.includes('role="status"'));
    assert.ok(html.includes('aria-busy="true"'));
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.ok(!html.includes('STATIC FALLBACK CONTENT'));
    assert.ok(!html.includes('No articles published yet'));
  }
});

test('explicitly published source articles remain crawlable in the initial HTML', () => {
  assert.ok(initialBlog(true, true).includes('STATIC FALLBACK CONTENT'));
});
test('a site without Firebase configuration keeps its source-based blog fallback', () => {
  const html = initialBlog(false, false);
  assert.ok(html.includes('STATIC FALLBACK CONTENT'));
  assert.ok(!html.includes('role="status"'));
});

test('public snapshots render clean article links before JavaScript, including without browser Firebase configuration', () => {
  const posts = [{ slug: 'published-article', title: 'Published article', excerpt: 'Intro', publishedAt: '2026-11-05T00:00:00Z', categories: ['Notes'], tags: [], featuredImage: '', featuredImageAlt: '' }];
  for (const configured of [true, false]) {
    const html = initialBlog(configured, false, posts);
    assert.ok(html.includes('href="/blog/published-article/"'));
    assert.ok(html.includes('Published article'));
    assert.ok(!html.includes('STATIC FALLBACK CONTENT'));
    assert.equal((html.match(/<h1>/g) || []).length, 1);
  }
});

function liveBlog(initialPosts, read) {
  const states = [], refs = [], effects = [], queries = [];
  let stateIndex = 0, refIndex = 0, mounted = false, refresh;
  const code = ts.transpileModule(fs.readFileSync('src/components/managed-blog.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const exported = {};
  const clause = (kind, ...args) => ({ kind, args });
  new Function('require', 'exports', code)(name => {
    if (name === '@/components/page-content') return require('./page-content-mocks.cjs').content;
    if (name === 'react') return {
      useState(initial) { const index = stateIndex++; if (!mounted) states[index] = typeof initial === 'function' ? initial() : initial; return [states[index], value => { states[index] = typeof value === 'function' ? value(states[index]) : value; }]; },
      useRef(initial) { const index = refIndex++; return refs[index] ??= { current: initial }; },
      useEffect(effect) { if (!mounted) effects.push(effect); },
    };
    if (name === 'react/jsx-runtime') return require(name);
    if (name === 'firebase/firestore') return {
      collection: () => ({}), query: (_, ...clauses) => clauses,
      where: (...args) => clause('where', ...args), orderBy: (...args) => clause('orderBy', ...args),
      startAfter: (...args) => clause('startAfter', ...args), limit: (...args) => clause('limit', ...args),
      getDocsFromServer: async clauses => { queries.push(clauses); return read(clauses.find(item => item.kind === 'where' && item.args[0] === 'status').args[2]); },
    };
    if (name === '@/lib/firebase-client') return { firebaseConfigured: true, getFirebase: () => ({ db: {} }) };
    if (name === '@/lib/blog-model') return { postFromData: (_, value) => value, effectiveStatus: () => 'published', articleReadingMinutes: () => 1 };
    if (name === '@/lib/blog-refresh') return { articleRefresher: () => ({ dispose() {} }), subscribeBlogRefresh(fn) { refresh = fn; return () => {}; } };
    if (name === './ui') return { PageIntro: ({ title, children }) => React.createElement('header', null, React.createElement('h1', null, title), children) };
    if (name === './blog-card') return { BlogCard: ({ title }) => React.createElement('article', null, title) };
    if (name === './blog-listing') return { BlogListing: ({ children }) => React.createElement('div', null, children) };
    return {};
  }, exported);
  const render = () => { stateIndex = 0; refIndex = 0; const tree = exported.ManagedBlog({ hasStaticPosts: false, initialPosts, children: null }); mounted = true; return tree; };
  const previousWindow = global.window, previousDocument = global.document;
  global.window = { location: { search: '' }, setInterval: () => 1, clearInterval() {}, addEventListener() {}, removeEventListener() {} };
  global.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };
  render();
  const cleanups = effects.map(effect => effect());
  return {
    queries,
    async html() { await new Promise(resolve => setImmediate(resolve)); return renderToStaticMarkup(render()); },
    refresh: () => refresh(),
    more() { const find = node => { if (!node || typeof node !== 'object') return; if (node.type === 'button') return node; for (const child of React.Children.toArray(node.props?.children)) { const button = find(child); if (button) return button; } }; find(render()).props.onClick(); },
    dispose() { cleanups.forEach(cleanup => cleanup?.()); global.window = previousWindow; global.document = previousDocument; },
  };
}
const livePost = (slug, status = 'published') => ({ slug, title: slug, status, publishedAt: '2026-11-05T00:00:00Z', categories: ['Notes'], tags: [] });
const snapshot = posts => ({ size: posts.length, docs: posts.map(post => ({ id: post.slug, data: () => post })) });

test('a slightly fast clock stays behind the server release boundary and a successful refresh clears stale posts', async () => {
  const serverNow = Date.now() - 7000;
  const blog = liveBlog([livePost('removed-post')], async status => snapshot(status === 'published' ? [livePost('fresh-post')] : [livePost('released-schedule', 'scheduled')]));
  try {
    const html = await blog.html();
    const upper = blog.queries[1].find(item => item.kind === 'where' && item.args[1] === '<=').args[2];
    assert.ok(upper < serverNow, 'Scheduled queries must tolerate a clock seven seconds ahead');
    assert.ok(upper >= serverNow - 60000, 'Schedules should be discovered within the clock margin');
    assert.ok(html.includes('fresh-post') && html.includes('released-schedule'));
    assert.ok(!html.includes('removed-post') && !html.includes('could not be loaded'));
  } finally { blog.dispose(); }
});

test('a denied schedule query preserves its snapshot while applying published updates, and recovers on refresh', async () => {
  let denied = true;
  const blog = liveBlog([livePost('old-published'), livePost('saved-schedule', 'scheduled')], async status => {
    if (status === 'scheduled' && denied) throw Error('permission-denied');
    return snapshot(status === 'published' ? [livePost('fresh-published')] : []);
  });
  try {
    let html = await blog.html();
    assert.ok(html.includes('fresh-published') && html.includes('saved-schedule'));
    assert.ok(!html.includes('old-published'));
    assert.ok(html.includes('Some article updates could not be loaded. Showing available articles.'));
    denied = false; blog.refresh(); html = await blog.html();
    assert.ok(!html.includes('could not be loaded') && !html.includes('saved-schedule'));
  } finally { blog.dispose(); }
});

test('a failed published query still applies released schedules', async () => {
  const blog = liveBlog([livePost('saved-published')], async status => {
    if (status === 'published') throw Error('unavailable');
    return snapshot([livePost('fresh-schedule', 'scheduled')]);
  });
  try { const html = await blog.html(); assert.ok(html.includes('saved-published') && html.includes('fresh-schedule')); }
  finally { blog.dispose(); }
});

test('complete outages preserve visible snapshots and distinguish an empty list from available articles', async () => {
  for (const posts of [[], [livePost('saved-published')]]) {
    const blog = liveBlog(posts, async () => { throw Error('offline'); });
    try {
      const html = await blog.html();
      assert.ok(html.includes(posts.length ? 'Showing available articles' : 'Articles could not be loaded.'));
      assert.ok(!html.includes('No articles published yet'));
      if (posts.length) assert.ok(html.includes('saved-published'));
    } finally { blog.dispose(); }
  }
});

test('load more retries a failed query without repeating an exhausted successful query', async () => {
  let denied = true; const reads = [];
  const blog = liveBlog([], async status => {
    reads.push(status);
    if (status === 'scheduled' && denied) throw Error('permission-denied');
    return snapshot([livePost(status === 'published' ? 'fresh-published' : 'fresh-schedule', status)]);
  });
  try {
    await blog.html(); denied = false; blog.more(); const html = await blog.html();
    assert.deepEqual(reads, ['published', 'scheduled', 'scheduled']);
    assert.ok(html.includes('fresh-published') && html.includes('fresh-schedule'));
    assert.ok(!html.includes('could not be loaded'));
  } finally { blog.dispose(); }
});
