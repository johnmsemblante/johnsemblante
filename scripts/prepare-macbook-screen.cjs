// Original vector UI artwork, rasterized once to an optimized HD local texture.
// Run after editing this artwork; this is not a runtime or build-time dependency.
const sharp = require('sharp');
const fs = require('node:fs');
const output = 'public/images/digital-hq/materials/macbook-screen.webp';
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const code = [
  ['#bfa6eb', 'export default function Portfolio() {'],
  ['#e0c18a', '  const developer = {'],
  ['#a4cfbe', '    name: "John Semblante",'],
  ['#a4cfbe', '    location: "Cebu, Philippines",'],
  ['#a4cfbe', '    focus: ["Design", "Development"]'],
  ['#e0c18a', '  };'],
  ['#bfa6eb', ''],
  ['#bfa6eb', '  return ('],
  ['#89bacf', '    <Workspace>'],
  ['#d8dce7', '      <Ideas />'],
  ['#d8dce7', '      <Experiments />'],
  ['#d8dce7', '      <ThingsWorthMaking />'],
  ['#89bacf', '    </Workspace>'],
  ['#bfa6eb', '  );'],
  ['#bfa6eb', '}'],
];
const svg = `<svg width="1920" height="1200" viewBox="0 0 1920 1200" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="sky" x2=".9" y2="1"><stop stop-color="#182d62"/><stop offset=".45" stop-color="#729ca3"/><stop offset="1" stop-color="#e5b6a2"/></linearGradient>
 <linearGradient id="ridge" y2="1" x2=".3"><stop stop-color="#263950"/><stop offset="1" stop-color="#0b152b"/></linearGradient>
 <linearGradient id="coast"><stop stop-color="#153f64"/><stop offset=".6" stop-color="#507b88"/><stop offset="1" stop-color="#afceca"/></linearGradient>
 <linearGradient id="glass" x2="1" y2="1"><stop stop-color="#ffffff" stop-opacity=".16"/><stop offset="1" stop-color="#ffffff" stop-opacity=".03"/></linearGradient>
 <filter id="shadow" x="-10%" y="-10%" width="125%" height="135%"><feDropShadow dx="0" dy="15" stdDeviation="18" flood-opacity=".35"/></filter>
</defs>
<rect width="1920" height="1200" fill="url(#sky)"/>
<path d="M0 665 Q400 530 690 703T1400 659L1920 570V1200H0Z" fill="url(#coast)"/>
<path d="M0 420L240 278 407 419 595 340 880 719 1075 762 1425 1200H0Z" fill="url(#ridge)"/>
<path d="M0 507L241 296 393 446 543 411 675 602 870 745 1020 819 1110 1200H0Z" fill="#1b2938" opacity=".65"/>
<path d="M1920 830Q1600 720 1490 807T1215 1010L1075 1200H1920Z" fill="#183038"/>
<rect width="1920" height="38" fill="#142238" fill-opacity=".8"/>
<g fill="#f5f7fb" font-family="Arial, sans-serif" font-size="19"><text x="27" y="26" font-size="23">●</text><text x="66" y="26" font-weight="700">Finder</text><text x="153" y="26">File</text><text x="205" y="26">Edit</text><text x="260" y="26">View</text><text x="325" y="26">Go</text><text x="375" y="26">Window</text><text x="472" y="26">Help</text><text x="1610" y="26">⌕   ▰   ◉   Sat 9:41 AM</text></g>
<g filter="url(#shadow)">
 <rect x="120" y="141" width="1090" height="860" rx="16" fill="#181d29"/>
 <path d="M136 141H1194Q1210 141 1210 157V191H120V157Q120 141 136 141Z" fill="#303643"/>
 <circle cx="146" cy="167" r="9" fill="#fc625b"/><circle cx="176" cy="167" r="9" fill="#fdbc40"/><circle cx="206" cy="167" r="9" fill="#35cd4b"/>
 <text x="665" y="174" fill="#d9dce4" text-anchor="middle" font-family="Arial" font-size="19">portfolio.tsx — Digital HQ</text>
 <rect x="120" y="191" width="184" height="780" fill="#202632"/>
 <g font-family="Arial" fill="#9ca7ba" font-size="18"><text x="144" y="230">EXPLORER</text><text x="147" y="278">⌄ portfolio</text><text x="165" y="316">⌄ src</text><text x="183" y="355" fill="#90c4dc">portfolio.tsx</text><text x="183" y="392">styles.css</text><text x="165" y="430">package.json</text><text x="165" y="468">README.md</text></g>
 ${code.map(([color, line], i) => `<text x="328" y="${250 + i * 38}" fill="#59667d" font-family="Consolas, monospace" font-size="19">${i + 1}</text><text x="374" y="${250 + i * 38}" fill="${color}" xml:space="preserve" font-family="Consolas, monospace" font-size="22">${esc(line)}</text>`).join('')}
 <path d="M120 968H1210V985Q1210 1001 1194 1001H136Q120 1001 120 985Z" fill="#264c69"/><text x="143" y="990" fill="#ddebf3" font-family="Arial" font-size="17">⑂ main       ✓ All changes saved</text><text x="968" y="990" fill="#ddebf3" font-family="Arial" font-size="17">TypeScript JSX</text>
</g>
<g filter="url(#shadow)">
 <rect x="1190" y="309" width="620" height="583" rx="17" fill="#f4f2ee"/>
 <path d="M1207 309H1793Q1810 309 1810 326V369H1190V326Q1190 309 1207 309Z" fill="#e0dfdf"/>
 <circle cx="1218" cy="338" r="7" fill="#fb625b"/><circle cx="1240" cy="338" r="7" fill="#fbbc41"/><circle cx="1262" cy="338" r="7" fill="#35c94a"/>
 <rect x="1331" y="324" width="384" height="28" rx="7" fill="#f5f5f5"/><text x="1523" y="344" text-anchor="middle" fill="#57606e" font-family="Arial" font-size="15">⌑  johnsemblante.com</text>
 <text x="1235" y="433" fill="#142323" font-family="Arial" font-size="46" font-weight="700">js.</text><text x="1535" y="424" fill="#435452" font-family="Arial" font-size="15">WORK     ABOUT     CONTACT</text>
 <rect x="1237" y="471" width="53" height="3" fill="#708e81"/><text x="1237" y="514" fill="#71857c" font-family="Arial" font-size="14" letter-spacing="3">DESIGN + DEVELOPMENT</text>
 <text x="1232" y="587" fill="#223d35" font-family="Arial" font-size="55" font-weight="700">Crafted with</text><text x="1232" y="651" fill="#223d35" font-family="Arial" font-size="55" font-weight="700">care.</text>
 <text x="1237" y="707" fill="#626d66" font-family="Arial" font-size="20">Thoughtful websites. Useful experiences.</text>
 <rect x="1237" y="749" width="182" height="48" rx="24" fill="#274c40"/><text x="1328" y="780" text-anchor="middle" fill="#f5f8f5" font-family="Arial" font-size="17">Explore my work ↗</text>
 <text x="1237" y="852" fill="#84918a" font-family="Arial" font-size="15">Based in Cebu, Philippines</text>
</g>
<rect x="588" y="1084" width="744" height="100" rx="26" fill="#e8eef7" fill-opacity=".22" stroke="#ffffff" stroke-opacity=".23"/>
${['#72c9fa','#2789d3','#232a37','#f6d273','#52c780','#fc5877','#8795a4','#e2e8ef'].map((color, i) => `<g transform="translate(${610+i*89} 1098)"><rect width="71" height="71" rx="16" fill="${color}"/><text x="35" y="48" text-anchor="middle" fill="${i===3||i===7?'#4a5360':'white'}" font-family="Arial" font-size="${i===2?29:38}">${['☻','◈','&gt;_','▤','●','♫','⚙','▥'][i]}</text></g>`).join('')}
<rect width="1920" height="1200" fill="url(#glass)" opacity=".22"/>
</svg>`;
fs.mkdirSync('public/images/digital-hq/materials', { recursive: true });
sharp(Buffer.from(svg)).webp({ quality: 90, effort: 6 }).toFile(output).then(info => console.log(`${output}: ${info.width}×${info.height}, ${info.size} bytes`)).catch(error => { console.error(error); process.exitCode = 1; });
