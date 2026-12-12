// Kayıtlı sesler: ElevenLabs ile gramer videolarının anlatımını (Türkçe + İngilizce),
// çizgi dersleri ve kelimeleri küçük MP3'lere çevirir, assets/voice klasörüne koyar, grup başına
// bir ses paketi (assets/voice-packs/*.vpk) ve src/data/voice.ts haritasını yazar. Uygulama bir metni okurken önce bu kayıtlara bakar,
// yoksa telefonun kendi sesini kullanır (gramer videoları kaydı yoksa sessiz oynar).
//
//   npm run voice              → yalnızca sayar: kaç metin, kaç karakter, tahmini kredi (kredi harcamaz)
//   npm run voice -- --go      → eksik kayıtları üretir (ElevenLabs kredisi harcar)
//   npm run voice -- --map     → yalnızca src/data/voice.ts haritasını yeniden yazar
//
// Seçenekler: --max-chars=9000  bu çalıştırmada gönderilecek en fazla karakter
//             --only=videos,cartoon,pictures,a1  yalnızca bu grupları üret
//
// Anahtar proje klasöründeki .env dosyasından okunur (ELEVENLABS_API_KEY). Anahtar hiçbir
// yere yazdırılmaz. Var olan dosyalar atlanır; yarıda kalırsa tekrar çalıştırmak kaldığı
// yerden sürdürür. Ücretsiz plan: ayda 10.000 kredi; Flash modeli karakter başına 0,5 kredi.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CARTOONS } from '../src/data/cartoons.ts';
import { narration, VIDEOS } from '../src/data/grammar-videos.ts';
import { PICTURES } from '../src/data/pictures.ts';
import { voiceKey } from '../src/lib/voice-key.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const VOICE_DIR = join(ROOT, 'assets', 'voice');
const MANIFEST = join(VOICE_DIR, 'manifest.json');
const PACK_DIR = join(ROOT, 'assets', 'voice-packs');
const MAP_FILE = join(ROOT, 'src', 'data', 'voice.ts');

const API = 'https://api.elevenlabs.io';
const MODEL = 'eleven_flash_v2_5';
/** en küçük MP3 biçimi: 22 kHz, 32 kbps */
const FORMAT = 'mp3_22050_32';
/** Flash/Turbo modelleri API'de karakter başına 0,5 kredi */
const CREDIT_PER_CHAR = 0.5;
/** eğitim tarzı kadın sesi bulunamazsa tercih edilen hazır kadın sesleri (sırayla) */
const PREFERRED = ['Alice', 'Sarah', 'Matilda', 'Jessica', 'Lily', 'Laura', 'Charlotte'];

type Group = 'videos' | 'cartoon' | 'pictures' | 'a1';
type Lang = 'en' | 'tr';
type Item = { key: string; text: string; file: string; group: Group; lang: Lang };
const GROUPS: Group[] = ['videos', 'cartoon', 'pictures', 'a1'];
type Manifest = {
  model: string;
  format: string;
  voice?: { id: string; name: string };
  files: Record<string, string>;
};

// ---------- seçenekler ----------
const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const option = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const GO = flag('go');
const MAP_ONLY = flag('map');
const MAX_CHARS = Number(option('max-chars') ?? 9000);
const ONLY = option('only')?.split(',') as Group[] | undefined;

// ---------- .env ----------
function readEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  const file = join(ROOT, '.env');
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

// ---------- metin listesi ----------
function fileFor(key: string, used: Set<string>): string {
  const simple = key.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  // kısa tek kelime/kalıp: okunur ad; cümle: özet (hash). Android kaynak adları yalnızca a-z, 0-9, _ olabilir.
  let name = /^[a-z0-9' -]{1,24}$/.test(key) && simple ? `w_${simple}` : '';
  if (!name || used.has(name)) name = `s_${createHash('sha1').update(key).digest('hex').slice(0, 12)}`;
  used.add(name);
  return `${name}.mp3`;
}

function collect(manifest: Manifest): Item[] {
  const vocab = JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'vocab.json'), 'utf8')) as Record<string, string[][]>;
  const en = (texts: string[]) => texts.map((text) => ({ text, lang: 'en' as Lang }));
  const groups: [Group, { text: string; lang: Lang }[]][] = [
    // önce gramer videolarının anlatımı, sonra çizgi dersler, resimli kelimeler, en son A1 listesi
    ['videos', VIDEOS.flatMap((v) => v.scenes.flatMap(narration))],
    ['cartoon', en(CARTOONS.flatMap((c) => [c.hello[0], ...c.scenes.flatMap((s) => [s.w, s.say[0]]), c.bye[0]]))],
    ['pictures', en(Object.keys(PICTURES))],
    ['a1', en(vocab.A1.map((r) => r[0]))],
  ];
  const used = new Set(Object.values(manifest.files).map((f) => f.replace(/\.mp3$/, '')));
  const seen = new Set<string>();
  const items: Item[] = [];
  for (const [group, texts] of groups) {
    for (const { text, lang } of texts) {
      const key = voiceKey(text);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const file = manifest.files[key] ?? fileFor(key, used);
      items.push({ key, text: text.replace(/’/g, "'"), file, group, lang });
    }
  }
  return items;
}

// ---------- manifest ve harita ----------
function loadManifest(): Manifest {
  if (existsSync(MANIFEST)) return JSON.parse(readFileSync(MANIFEST, 'utf8')) as Manifest;
  return { model: MODEL, format: FORMAT, files: {} };
}

function saveManifest(m: Manifest) {
  mkdirSync(VOICE_DIR, { recursive: true });
  const files = Object.fromEntries(Object.entries(m.files).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(MANIFEST, `${JSON.stringify({ ...m, files }, null, 2)}\n`);
}

const exists = (file: string) => existsSync(join(VOICE_DIR, file)) && statSync(join(VOICE_DIR, file)).size > 500;

/** MP3 süresi (ms): 32 kbps sabit hızda bayt / 4 */
const durationMs = (file: string) => Math.round(statSync(join(VOICE_DIR, file)).size / 4);

/**
 * Kayıtlar uygulamaya tek tek değil, grup başına bir paket dosyası olarak girer
 * (assets/voice-packs/<grup>.vpk: MP3'lerin art arda eklenmiş hâli). 1.037 ayrı MP3, APK'da
 * 1.037 ayrı Android kaynağı demekti ve 1.5.1'den sonra APK bir Huawei telefonda "sertifika
 * bulunamadı" hatasıyla kurulmadı. Uygulama bir klibi ilk kez çalarken paketten çıkarır
 * (src/lib/voice-source.ts). Tek tek MP3'ler assets/voice'ta kaynak olarak kalır, pakete girmez.
 */
function writeMap(m: Manifest): number {
  const items = collect(m).filter((i) => exists(i.file));
  mkdirSync(PACK_DIR, { recursive: true });
  const rows: string[] = [];
  const msRows: string[] = [];
  const packs: string[] = [];
  const digest = createHash('sha1');
  for (const group of GROUPS) {
    const list = items.filter((i) => i.group === group).sort((a, b) => a.key.localeCompare(b.key));
    const file = join(PACK_DIR, `${group}.vpk`);
    if (!list.length) {
      if (existsSync(file)) writeFileSync(file, Buffer.alloc(0));
      continue;
    }
    const index = packs.length;
    packs.push(group);
    const chunks: Buffer[] = [];
    let offset = 0;
    for (const item of list) {
      const data = readFileSync(join(VOICE_DIR, item.file));
      rows.push(`  ${JSON.stringify(item.key)}: [${index}, ${offset}, ${data.length}],`);
      msRows.push(`  ${JSON.stringify(item.key)}: ${durationMs(item.file)},`);
      chunks.push(data);
      offset += data.length;
    }
    const pack = Buffer.concat(chunks);
    digest.update(pack);
    writeFileSync(file, pack);
  }
  const head = [
    '// Bu dosya otomatik üretilir, elle değiştirme: npm run voice',
    '// Kayıtlı sesler (ElevenLabs ile üretildi). Anahtar: voiceKey(metin).',
    '// Kayıtlar grup paketlerindedir: VOICE[anahtar] = [paket, başlangıç baytı, uzunluk].',
  ];
  const body = [
    `/** paketlerin içeriği değişince önbellekteki eski klipler kullanılmasın */`,
    `export const VOICE_VERSION = ${JSON.stringify(rows.length ? digest.digest('hex').slice(0, 10) : '')};`,
    'export const VOICE_PACKS: number[] = [',
    '  /* eslint-disable @typescript-eslint/no-require-imports -- Metro varlıkları require ile bağlanır */',
    ...packs.map((g) => `  require('@/assets/voice-packs/${g}.vpk'),`),
    '  /* eslint-enable @typescript-eslint/no-require-imports */',
    '];',
    'export const VOICE: Record<string, readonly [number, number, number]> = {',
    ...rows,
    '};',
    '/** kayıtların yaklaşık süresi (ms) */',
    'export const VOICE_MS: Record<string, number> = {',
    ...msRows,
    '};',
  ];
  writeFileSync(MAP_FILE, `${[...head, ...body].join('\n')}\n`);
  return rows.length;
}

// ---------- ElevenLabs ----------
async function apiError(res: Response): Promise<string> {
  const raw = await res.text();
  try {
    const j = JSON.parse(raw) as { detail?: { status?: string; message?: string } | string };
    if (typeof j.detail === 'string') return j.detail;
    return [j.detail?.status, j.detail?.message].filter(Boolean).join(': ') || raw.slice(0, 200);
  } catch {
    return raw.slice(0, 200);
  }
}

async function remainingCredits(key: string): Promise<number | null> {
  try {
    const res = await fetch(`${API}/v1/user/subscription`, { headers: { 'xi-api-key': key } });
    if (!res.ok) {
      console.log(`  (Kalan kredi okunamadı: HTTP ${res.status} ${await apiError(res)})`);
      return null;
    }
    const j = (await res.json()) as { character_count?: number; character_limit?: number; tier?: string };
    if (typeof j.character_count !== 'number' || typeof j.character_limit !== 'number') return null;
    console.log(`  Plan: ${j.tier ?? '?'} · bu ay kullanılan ${j.character_count}/${j.character_limit} kredi`);
    return j.character_limit - j.character_count;
  } catch {
    return null;
  }
}

async function pickVoice(key: string, manifest: Manifest, env: Record<string, string>): Promise<{ id: string; name: string }> {
  if (manifest.voice) return manifest.voice;
  const wanted = env.ELEVENLABS_VOICE_ID || process.env.ELEVENLABS_VOICE_ID;
  if (wanted) return { id: wanted, name: 'ELEVENLABS_VOICE_ID' };
  const res = await fetch(`${API}/v2/voices?voice_type=default&page_size=100`, { headers: { 'xi-api-key': key } });
  if (!res.ok) throw new Error(`Ses listesi alınamadı: HTTP ${res.status} ${await apiError(res)}`);
  type V = { voice_id: string; name: string; labels?: Record<string, string> };
  const { voices } = (await res.json()) as { voices: V[] };
  if (!voices?.length) throw new Error('Hazır ses bulunamadı. .env dosyasına ELEVENLABS_VOICE_ID yazabilirsin.');
  const female = voices.filter((v) => v.labels?.gender === 'female');
  const label = (v: V) => Object.values(v.labels ?? {}).join(' ').toLowerCase();
  const byName = (n: string) => female.find((v) => v.name.toLowerCase().startsWith(n.toLowerCase()));
  // önce eğitim için önerilen bir kadın sesi, sonra anlatıcı, sonra bilinen hazır sesler
  const v =
    female.find((x) => /educat/.test(label(x))) ??
    female.find((x) => /narrat/.test(label(x))) ??
    PREFERRED.map(byName).find(Boolean) ??
    female[0] ??
    voices[0];
  console.log(`  Kadın sesleri: ${female.map((x) => x.name.split(' ')[0]).join(', ') || '(etiket yok)'}`);
  return { id: v.voice_id, name: v.name };
}

async function tts(key: string, voiceId: string, text: string, lang: Lang): Promise<Buffer> {
  const res = await fetch(`${API}/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=${FORMAT}`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({
      text,
      model_id: MODEL,
      language_code: lang,
      // öğrenenler için biraz yavaş ve sakin
      voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0, use_speaker_boost: true, speed: lang === 'en' ? 0.9 : 0.97 },
    }),
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${await apiError(res)}`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return Buffer.from(await res.arrayBuffer());
}

// ---------- ana akış ----------
async function main() {
  const manifest = loadManifest();
  if (MAP_ONLY) {
    console.log(`src/data/voice.ts yazıldı: ${writeMap(manifest)} kayıt.`);
    return;
  }

  const items = collect(manifest).filter((i) => !ONLY || ONLY.includes(i.group));
  const missing = items.filter((i) => !exists(i.file));
  const chars = (list: Item[]) => list.reduce((n, i) => n + i.text.length, 0);

  console.log('Kayıtlı ses durumu');
  for (const g of GROUPS) {
    const all = items.filter((i) => i.group === g);
    if (!all.length) continue;
    const miss = missing.filter((i) => i.group === g);
    console.log(`  ${g.padEnd(9)} ${all.length - miss.length}/${all.length} hazır · eksik ${miss.length} metin, ${chars(miss)} karakter`);
  }

  // bu çalıştırmanın üst sınırı: sırayla, sınırı aşmadan
  let batch: Item[] = [];
  let total = 0;
  for (const i of missing) {
    if (total + i.text.length > MAX_CHARS) break;
    batch.push(i);
    total += i.text.length;
  }
  const credits = (n: number) => Math.ceil(n * CREDIT_PER_CHAR);
  console.log(
    `\nBu çalıştırmada: ${batch.length} kayıt, ${total} karakter ≈ ${credits(total)} kredi (sınır --max-chars=${MAX_CHARS}).` +
      (batch.length < missing.length ? ` Kalan ${missing.length - batch.length} kayıt sonraki çalıştırmaya kalır.` : ''),
  );

  if (!GO) {
    console.log('\nBu yalnızca bir sayımdı, kredi harcanmadı. Üretmek için: npm run voice -- --go');
    writeMap(manifest);
    return;
  }
  if (!batch.length) {
    console.log(`Eksik kayıt yok. src/data/voice.ts: ${writeMap(manifest)} kayıt.`);
    return;
  }

  const env = readEnv();
  const key = env.ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY;
  if (!key) {
    console.error('\nELEVENLABS_API_KEY bulunamadı. Proje klasöründeki .env dosyasına şu satırı ekle:');
    console.error('  ELEVENLABS_API_KEY=anahtarın');
    console.error('(.env git’e eklenmez. Anahtarı sohbete ya da koda yazma.)');
    process.exit(1);
  }

  const left = await remainingCredits(key);
  if (left !== null && credits(total) > left - 100) {
    // kalan krediyi aşmasın
    let fit = 0;
    batch = batch.filter((i) => (fit += i.text.length) * CREDIT_PER_CHAR <= left - 100);
    total = chars(batch);
    console.log(`  Kalan krediye sığsın diye ${batch.length} kayda indirildi (${credits(total)} kredi).`);
    if (!batch.length) return;
  }

  const voice = await pickVoice(key, manifest, env);
  manifest.voice = voice;
  manifest.model = MODEL;
  manifest.format = FORMAT;
  console.log(`  Ses: ${voice.name} (${voice.id}) · model ${MODEL} · ${FORMAT}\n`);
  mkdirSync(VOICE_DIR, { recursive: true });

  let done = 0;
  let sent = 0;
  let errors = 0;
  for (const item of batch) {
    try {
      const audio = await tts(key, voice.id, item.text, item.lang);
      if (audio.length < 500) throw new Error(`çok küçük dosya (${audio.length} bayt)`);
      writeFileSync(join(VOICE_DIR, item.file), audio);
      manifest.files[item.key] = item.file;
      done++;
      sent += item.text.length;
      errors = 0;
      if (done % 20 === 0) {
        saveManifest(manifest);
        console.log(`  ${done}/${batch.length} · ${sent} karakter`);
      }
    } catch (e) {
      const err = e as Error & { status?: number };
      console.error(`  ✗ "${item.text.slice(0, 40)}": ${err.message}`);
      errors++;
      // anahtar, kota ya da hız sınırı sorunu: dur, harcamaya devam etme
      if (err.status === 401 || err.status === 402 || err.status === 403 || err.status === 429 || errors >= 3) {
        console.error('  Durduruldu. Üretilen dosyalar kaydedildi; tekrar çalıştırınca kaldığı yerden sürer.');
        break;
      }
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  saveManifest(manifest);
  const mapped = writeMap(manifest);
  console.log(`\nBitti: ${done} yeni kayıt, ${sent} karakter ≈ ${credits(sent)} kredi. src/data/voice.ts: ${mapped} kayıt.`);
}

main().catch((e: Error) => {
  console.error(e.message);
  process.exit(1);
});
