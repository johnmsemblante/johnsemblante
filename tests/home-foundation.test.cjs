const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(file, mocks) {
  const exported = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  new Function('require', 'exports', code)(name => {
    if (name in mocks) return mocks[name];
    return require(name);
  }, exported);
  return exported;
}

const { SiteShell } = load('src/components/site-shell.tsx', {
  'next/link': { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) },
  './site-navigation': { SiteNavigation: () => React.createElement('nav', { 'aria-label': 'Site' }, React.createElement('a', { href: '/work/' }, 'Work')) },
  '@/content/profile': { profile: { title: 'WordPress/Full Stack Developer' } },
  '@/lib/build-navigation': { buildNavigation: () => ({ ventureLinks: [], breadcrumbRoutes: [] }) },
  './portfolio-breadcrumbs': { PortfolioBreadcrumbs: () => null },
  './visitor-chat': { VisitorChat: () => React.createElement('button', { type: 'button' }, 'Chat') },
});
const { HomeShell } = load('src/components/home/home-shell.tsx', {
  'next/link': { __esModule: true, default: ({ children, ...props }) => React.createElement('a', props, children) },
  './home-header': { HomeHeader: () => React.createElement('header', null, React.createElement('a', { href: '/work/' }, 'Work')) },
  './home-navigation': { HomeDock: () => React.createElement('nav', { 'aria-label': 'Quick navigation' }) },
  '@/components/visitor-chat': { VisitorChat: () => React.createElement('button', { type: 'button' }, 'Chat') },
  './homepage.module.css': { __esModule: true, default: { homepage: 'scoped-homepage' } },
});
const HomeLayout = load('src/app/(home)/layout.tsx', { '@/components/home/home-shell': { HomeShell } }).default;
const PortfolioLayout = load('src/app/(portfolio)/layout.tsx', { '@/components/site-shell': { SiteShell } }).default;

test('home layout scopes its dashboard while preserving one main landmark, skip link and chat', () => {
  const html = renderToStaticMarkup(React.createElement(HomeLayout, null, React.createElement('h1', null, 'Home content')));
  assert.ok(html.includes('class="portfolio-shell scoped-homepage"'));
  assert.equal((html.match(/<main\b/g) ?? []).length, 1);
  assert.ok(html.includes('href="#main"') && html.includes('id="main"'));
  assert.ok(html.includes('<h1>Home content</h1>'));
  assert.ok(html.includes('href="/work/"') && html.includes('Chat'));
  assert.equal((html.match(/<header\b/g) ?? []).length, 1);
  assert.equal((html.match(/<footer\b/g) ?? []).length, 0);
});

test('interior portfolio layout retains the original shell without the homepage scope', () => {
  const html = renderToStaticMarkup(React.createElement(PortfolioLayout, null, React.createElement('h1', null, 'Interior content')));
  assert.ok(html.includes('class="portfolio-shell"'));
  assert.ok(!html.includes('scoped-homepage'));
  assert.ok(html.includes('<h1>Interior content</h1>') && html.includes('Chat'));
});
