const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const result = {};
  cache.set(file, result);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  new Function('require','exports',code)(name => {
    if (name === 'next/link') return {__esModule:true,default:({children,...props})=>React.createElement('a',props,children)};
    if (name.endsWith('.css')) return {__esModule:true,default:new Proxy({}, {get:(_,key)=>String(key)})};
    if (name === '@/components/theme-toggle') return {ThemeToggle:()=>React.createElement('button',{'aria-label':'Dark mode',role:'switch','aria-checked':false})};
    if (name.startsWith('@/') || name.startsWith('.')) {
      const base = name.startsWith('@/') ? path.resolve('src',name.slice(2)) : path.resolve(path.dirname(file),name);
      if (base.endsWith('.json')) return JSON.parse(fs.readFileSync(base,'utf8'));
      return load(['.ts','.tsx'].map(ext=>base+ext).find(fs.existsSync));
    }
    return require(name);
  },result);
  return result;
}
const { HomeLauncher, HomeDock } = load('src/components/home/home-navigation.tsx');
const { HomeDashboard } = load('src/components/home/home-dashboard.tsx');
const { HomeHeader } = load('src/components/home/home-header.tsx');
const render = component => renderToStaticMarkup(React.createElement(component));

test('six launcher apps have real public links and individually addressable visual launch origins',()=>{
  const html=render(HomeLauncher);
  const names=['work','about','ventures','blog','tools','contact'];
  assert.equal((html.match(/<a\b/g)||[]).length,6);
  for(const name of names){assert.ok(html.includes(`href="/${name}/"`));assert.ok(html.includes(`id="home-launcher-${name}"`));assert.ok(html.includes(`data-home-app="${name}"`));}
  assert.equal((html.match(/data-launch-origin/g)||[]).length,6);
  assert.equal(new Set([...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1])).size,6);
  assert.ok(!html.includes('role="button"') && !html.includes('role="dialog"'));
});

test('dock has one active Home link and preserves all public destinations',()=>{
  const html=render(HomeDock);
  assert.equal((html.match(/<a\b/g)||[]).length,7);
  assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
  assert.match(html,/<a[^>]*href="\/"[^>]*id="home-dock-home"[^>]*aria-current="page"/);
  for(const name of ['work','about','ventures','blog','tools','contact']) assert.ok(html.includes(`href="/${name}/"`));
});

test('dashboard renders the existing graphite image, single name heading and factual linked status cards',()=>{
  const html=render(HomeDashboard);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.ok(html.includes('John Clark Semblante') && html.includes('Cebu Web Developer'));
  assert.ok(html.includes('john-doodle-sketch-640.avif') && html.includes('Graphite portrait'));
  assert.ok(html.includes('id="home-hero-work"') && html.includes('id="home-hero-contact"'));
  assert.ok(html.includes('id="home-card-tools"') && html.includes('id="home-card-contact"'));
  assert.ok(!html.includes('role="progressbar"') && !html.includes('70%') && !html.includes('Open for Opportunities'));
  const header=render(HomeHeader);
  assert.ok(header.includes('john-doodle-sketch-400.avif') && header.includes('Dark mode'));
  assert.ok(!header.includes('<h1') && !header.includes('notification'));
});
