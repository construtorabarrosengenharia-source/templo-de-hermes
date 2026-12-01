const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const androidRes = path.join(root, 'android', 'app', 'src', 'main', 'res');
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.error('[patch-android] AndroidManifest.xml not found. Run npx cap add android first.');
  process.exit(1);
}

// 1. Patch AndroidManifest.xml permissions for Android 13/14/15/16 notifications & alarms
let manifest = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.WAKE_LOCK',
  'android.permission.VIBRATE'
];

for (const perm of permissions) {
  if (!manifest.includes(perm)) {
    manifest = manifest.replace(
      '<application',
      `    <uses-permission android:name="${perm}" />\n\n    <application`
    );
  }
}
fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('[patch-android] Updated AndroidManifest.xml with notification permissions.');

// 2. Copy notification monochrome icon & adaptive icon assets
const drawableDir = path.join(androidRes, 'drawable');
const drawableNodpiDir = path.join(androidRes, 'drawable-nodpi');
const mipmapAnydpiDir = path.join(androidRes, 'mipmap-anydpi-v26');
fs.mkdirSync(drawableDir, { recursive: true });
fs.mkdirSync(drawableNodpiDir, { recursive: true });
fs.mkdirSync(mipmapAnydpiDir, { recursive: true });

const notifSrc = path.join(root, 'assets', 'notification-icon.png');
if (fs.existsSync(notifSrc)) {
  fs.copyFileSync(notifSrc, path.join(drawableDir, 'ic_stat_hermes.png'));
  console.log('[patch-android] Installed ic_stat_hermes.png');
}

const fgSrc = path.join(root, 'assets', 'ic_launcher_fg.png');
if (fs.existsSync(fgSrc)) {
  fs.copyFileSync(fgSrc, path.join(drawableNodpiDir, 'ic_launcher_fg.png'));
}

const bgXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#06131C" />
</shape>
`;
fs.writeFileSync(path.join(drawableDir, 'ic_launcher_bg.xml'), bgXml, 'utf8');

const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_bg" />
    <foreground android:drawable="@drawable/ic_launcher_fg" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(mipmapAnydpiDir, 'ic_launcher.xml'), adaptiveXml, 'utf8');
fs.writeFileSync(path.join(mipmapAnydpiDir, 'ic_launcher_round.xml'), adaptiveXml, 'utf8');

// Also overwrite legacy mipmap PNGs with the full icon so older launchers show it cleanly
const fullIconSrc = path.join(root, 'assets', 'icon.png');
if (fs.existsSync(fullIconSrc)) {
  const mipmapDirs = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];
  for (const dir of mipmapDirs) {
    const targetDir = path.join(androidRes, dir);
    if (fs.existsSync(targetDir)) {
      fs.copyFileSync(fullIconSrc, path.join(targetDir, 'ic_launcher.png'));
      fs.copyFileSync(fullIconSrc, path.join(targetDir, 'ic_launcher_round.png'));
    }
  }
  console.log('[patch-android] Installed adaptive and legacy launcher icons.');
}

// 3. Patch styles.xml for dark petroleum status & navigation bars
const stylesPath = path.join(androidRes, 'values', 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:statusBarColor')) {
    styles = styles.replace(
      '</style>',
      '        <item name="android:statusBarColor">#06131C</item>\n' +
      '        <item name="android:navigationBarColor">#06131C</item>\n' +
      '        <item name="android:windowBackground">#06131C</item>\n' +
      '    </style>'
    );
    fs.writeFileSync(stylesPath, styles, 'utf8');
    console.log('[patch-android] Patched styles.xml with dark petroleum bars.');
  }
}
