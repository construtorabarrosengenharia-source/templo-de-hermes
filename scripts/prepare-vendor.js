const fs = require('fs');
const path = require('path');

const destDir = path.join(__dirname, '..', 'www', 'vendor');
fs.mkdirSync(destDir, { recursive: true });

const candidates = [
  path.join(__dirname, '..', 'node_modules', 'astronomy-engine', 'astronomy.browser.min.js'),
  path.join(__dirname, '..', 'node_modules', 'astronomy-engine', 'astronomy.browser.js'),
  path.join(__dirname, '..', 'node_modules', 'astronomy-engine', 'astronomy.min.js')
];

const found = candidates.find((p) => fs.existsSync(p));
if (!found) {
  console.warn('[prepare-vendor] astronomy-engine browser bundle not found. App will use offline math fallback.');
  fs.writeFileSync(
    path.join(destDir, 'astronomy.browser.min.js'),
    '/* astronomy-engine fallback placeholder */\n',
    'utf8'
  );
  process.exit(0);
}

fs.copyFileSync(found, path.join(destDir, 'astronomy.browser.min.js'));
console.log('[prepare-vendor] Copied astronomy-engine from:', found);
