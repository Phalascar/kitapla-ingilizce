// Telefona kurulabilen APK'yı bu bilgisayarda derler; Expo hesabı gerekmez.
//
// Android araçları olarak Unity'nin Android modülüyle gelen JDK, SDK ve NDK kullanılır
// (ya da ANDROID_HOME / JAVA_HOME ortam değişkenleri verilmişse onlar).
// Unity'nin klasörü yazılamaz olduğu için geçici klasörde bağlantılarla (junction) bir SDK klasörü kurulur.
//
// Çalıştır: npm run apk        → dist/KitaplaIngilizce.apk
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const win = process.platform === 'win32';

function findUnityAndroid() {
  const bases = ['C:/Program Files', 'C:/Program Files/Unity/Hub/Editor'];
  for (const base of bases) {
    if (!existsSync(base)) continue;
    for (const name of readdirSync(base).filter((n) => /^(Unity )?\d{4}\./.test(n)).sort().reverse()) {
      const dir = join(base, name, 'Editor/Data/PlaybackEngines/AndroidPlayer');
      if (existsSync(join(dir, 'SDK')) && existsSync(join(dir, 'OpenJDK'))) return dir;
    }
  }
  return null;
}

const unity = findUnityAndroid();
const javaHome = process.env.JAVA_HOME || (unity && join(unity, 'OpenJDK'));
if (!javaHome) throw new Error('JDK 17 bulunamadı: JAVA_HOME ver ya da Unity Android modülünü kur.');

let sdk = process.env.ANDROID_HOME;
let ndkVersion;
if (!sdk) {
  if (!unity) throw new Error('Android SDK bulunamadı: ANDROID_HOME ver ya da Unity Android modülünü kur.');
  sdk = join(tmpdir(), 'kitapla-android-sdk');
  mkdirSync(join(sdk, 'ndk'), { recursive: true });
  const link = (target, path) => {
    if (existsSync(path)) return;
    if (win) execFileSync('cmd', ['/c', 'mklink', '/J', path.replaceAll('/', '\\'), target.replaceAll('/', '\\')]);
    else execFileSync('ln', ['-s', target, path]);
  };
  for (const d of ['build-tools', 'platform-tools', 'cmake', 'cmdline-tools']) link(join(unity, 'SDK', d), join(sdk, d));
  ndkVersion = /Pkg\.Revision\s*=\s*(\S+)/.exec(readFileSync(join(unity, 'NDK/source.properties'), 'utf8'))[1];
  link(join(unity, 'NDK'), join(sdk, 'ndk', ndkVersion));

  // Platformlar tek tek bağlanır. "android-37.0" gibi ara sürümlülerin source.properties'inde
  // "ApiLevel=37.0" yazıyor; SDK araçları bunu eski biçimde okuyamayıp platformu yüklü saymıyor.
  // Onlar için gerçek bir klasör kurulup (büyük alt klasörler yine bağlantı) package.xml yazılır.
  const plat = join(sdk, 'platforms');
  if (existsSync(plat) && lstatSync(plat).isSymbolicLink()) {
    if (win) execFileSync('cmd', ['/c', 'rmdir', plat]); // yalnızca bağlantıyı siler
    else unlinkSync(plat);
  }
  mkdirSync(plat, { recursive: true });
  for (const name of readdirSync(join(unity, 'SDK/platforms'))) {
    const src = join(unity, 'SDK/platforms', name);
    const dst = join(plat, name);
    const props = readFileSync(join(src, 'source.properties'), 'utf8');
    const api = /AndroidVersion\.ApiLevel\s*=\s*(\S+)/.exec(props)?.[1] ?? '';
    if (/^\d+$/.test(api) || existsSync(join(src, 'package.xml'))) {
      link(src, dst);
      continue;
    }
    mkdirSync(dst, { recursive: true });
    for (const e of readdirSync(src, { withFileTypes: true })) {
      if (e.isDirectory()) link(join(src, e.name), join(dst, e.name));
      else if (!existsSync(join(dst, e.name))) copyFileSync(join(src, e.name), join(dst, e.name));
    }
    const major = api.split('.')[0];
    const ext = /ExtensionLevel\s*=\s*(\d+)/.exec(props)?.[1] ?? '1';
    const rev = /Pkg\.Revision\s*=\s*(\d+)/.exec(props)?.[1] ?? '1';
    writeFileSync(
      join(dst, 'package.xml'),
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<ns2:repository xmlns:ns2="http://schemas.android.com/repository/android/common/02" xmlns:ns3="http://schemas.android.com/sdk/android/repo/repository2/03" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><localPackage path="platforms;${name}" obsolete="false"><type-details xsi:type="ns3:platformDetailsType"><api-level>${major}</api-level><codename></codename><extension-level>${ext}</extension-level><base-extension>true</base-extension><layoutlib api="15"/></type-details><revision><major>${rev}</major></revision><display-name>Android SDK Platform ${api}</display-name></localPackage></ns2:repository>
`,
    );
  }
}
const buildTools = readdirSync(join(sdk, 'build-tools')).sort().at(-1);
const compileSdk = Math.max(
  ...readdirSync(join(sdk, 'platforms')).map((n) => Number(/^android-(\d+)(\.\d+)?$/.exec(n)?.[1] ?? 0)),
);
ndkVersion ??= readdirSync(join(sdk, 'ndk')).sort().at(-1);
console.log(`JDK: ${javaHome}\nSDK: ${sdk}\nbuild-tools ${buildTools}, NDK ${ndkVersion}, compileSdk ${compileSdk}`);

const env = { ...process.env, JAVA_HOME: javaHome, ANDROID_HOME: sdk, NODE_ENV: 'production', CI: '1' };
const run = (cmd, args, cwd) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: 'inherit', shell: win });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} başarısız oldu (çıkış kodu ${r.status})`);
};

// 1) android/ klasörü (app.json'dan üretilir, git'e girmez). Her derlemede yeniden uygulanır ki
// app.json'a ya da package.json'a sonradan eklenen eklentiler (izinler, yerel modüller) APK'ya girsin.
const android = join(root, 'android');
run('npx', ['expo', 'prebuild', '-p', 'android', '--no-install'], root);

// 2) eldeki araç sürümlerini ve SDK yerini yaz
const rootGradle = join(android, 'build.gradle');
let g = readFileSync(rootGradle, 'utf8').replace(/\n\/\/ build-apk[\s\S]*?\/\/ build-apk sonu\n/, '\n');
g = g.replace(
  'apply plugin: "expo-root-project"',
  `// build-apk\next {\n  buildToolsVersion = "${buildTools}"\n  ndkVersion = "${ndkVersion}"\n  compileSdkVersion = ${compileSdk}\n  targetSdkVersion = ${Math.min(compileSdk, 36)}\n}\n// build-apk sonu\n\napply plugin: "expo-root-project"`,
);
writeFileSync(rootGradle, g);

// İmza: minSdk 24 olduğu için Gradle varsayılan olarak yalnızca v2 imza atıyor. En geniş uyum için v1 (JAR)
// ve v2 birlikte atılır. Anahtar aynı kalır (şablonun debug.keystore'u), yeni APK eskisinin üzerine kurulur.
const appGradle = join(android, 'app/build.gradle');
let ag = readFileSync(appGradle, 'utf8').replace(/\n *\/\/ build-apk imza[\s\S]*?\/\/ build-apk imza sonu/, '');
ag = ag.replace(
  /(signingConfigs \{\s*debug \{[^}]*?keyPassword 'android')/,
  `$1\n            // build-apk imza\n            enableV1Signing true\n            enableV2Signing true\n            // build-apk imza sonu`,
);
if (!ag.includes('enableV1Signing true')) throw new Error('android/app/build.gradle içinde imza ayarı bulunamadı');
writeFileSync(appGradle, ag);

// İşlemci: varsayılan olarak yalnızca 64-bit (arm64-v8a); 32-bit kod APK'ya ~15 MB ekliyor.
// 2017'den beri satılan telefonların neredeyse hepsi 64-bit.
// 32-bit telefon için: KITAPLA_ABIS=armeabi-v7a,arm64-v8a npm run apk
const abis = process.env.KITAPLA_ABIS || 'arm64-v8a';
const props = join(android, 'gradle.properties');
writeFileSync(props, readFileSync(props, 'utf8').replace(/^reactNativeArchitectures=.*$/m, `reactNativeArchitectures=${abis}`));
writeFileSync(join(android, 'local.properties'), `sdk.dir=${sdk.replaceAll('\\', '/').replace(':', '\\:')}\n`);

// 3) derle. Windows'ta proje yolu uzunsa 260 karakter sınırı aşılıyor (C++ derlemesi tam yolu iç içe
// iki kez kullanıyor). O zaman proje sürücü kökünde kısa bir klasöre (C:\kb) kopyalanıp orada derlenir;
// sonraki derlemelerde yalnızca değişen dosyalar kopyalanır. Başka bir klasör için: KITAPLA_BUILD_DIR=D:\kb
// (subst ya da junction işe yaramıyor: Node gerçek uzun yolu çözüp Gradle'a veriyor.)
let work = root;
if (win && root.length > 40) {
  work = process.env.KITAPLA_BUILD_DIR || `${process.env.SystemDrive || 'C:'}\\kb`;
  console.log(`Kısa klasöre kopyalanıyor: ${work}`);
  // tam yol ver: yalnızca ad verilirse node_modules içindeki bütün dist klasörleri de atlanır
  const skip = ['.git', '.expo', 'dist'].map((d) => join(root, d)).concat([join(root, 'android/app/build'), join(root, 'android/build'), join(root, 'android/.gradle')]);
  const r = spawnSync('robocopy', [root, work, '/E', '/MT:16', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/XD', ...skip], { stdio: 'inherit' });
  if (r.status === null || r.status >= 8) throw new Error(`robocopy başarısız oldu (çıkış kodu ${r.status})`);
}
const workAndroid = join(work, 'android');
// React Native'in Gradle görevi JS paketinin varlıklarını (resimler, ses paketleri, kitaplar) bu klasörlere
// yazar ama önceki derlemeden kalanları silmez: artık kullanılmayan dosyalar (ör. 1.5.3'te pakete
// dönüştürülen 1.037 tek MP3) APK'ya girmeye devam ediyordu. Her derlemede temiz başlanır.
for (const d of ['app/build/generated/res/react', 'app/build/generated/assets/react']) {
  rmSync(join(workAndroid, d), { recursive: true, force: true });
}
// Expo, CMake'in nesne dosyası yol sınırını 1024'e çıkarıyor; Windows'ta Unity'deki CMake 3.22'nin
// Ninja'sı uzun yolları desteklemediği için 0 verilip CMake'in kendi kısaltması (250) kullanılır.
const gradleArgs = ['assembleRelease', '--console=plain'];
if (win) gradleArgs.push('-Pexpo.android.cmakeObjectPathMax=0');
run(join(workAndroid, win ? 'gradlew.bat' : 'gradlew'), gradleArgs, workAndroid);

// 4) çıktı
const apk = join(workAndroid, 'app/build/outputs/apk/release/app-release.apk');
mkdirSync(join(root, 'dist'), { recursive: true });
copyFileSync(apk, join(root, 'dist/KitaplaIngilizce.apk'));
console.log('Hazır: dist/KitaplaIngilizce.apk');
