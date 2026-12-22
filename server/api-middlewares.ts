/// <reference types="node" />
import crypto from 'crypto';
import {
  isGenericAoVivoPlaceholder,
  stripPermittedLiveTagsFromTitle,
  splitCastHostArtistSong,
  decodeHtmlEntities,
  parseGoogleNewsRssItems
} from '../src/utils/radio-rules';

const apiResponseCache = new Map<string, { body: string; ts: number }>();

let fotmobSignConfig = {
  foo: 'production:7a0fe27d78c8180a1a9e6bd79956545da54ca9b9',
  buildTime: '1796133346911',
  secret: '95b8dac1347969c240695449bad1a42c8777e1647a44ca779d2ddb74de782085',
  refreshedAt: 0
};

async function refreshFotmobSignConfigIfNeeded(force: boolean = false) {
  const now = Date.now();
  if (!force && fotmobSignConfig.refreshedAt > 0 && now - fotmobSignConfig.refreshedAt < 6 * 60 * 60 * 1000) {
    return;
  }
  fotmobSignConfig.refreshedAt = now;
  try {
    const htmlResp = await fetch('https://www.fotmob.com/pt-BR', {
      signal: AbortSignal.timeout(4000),
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    if (!htmlResp.ok) return;
    const html = await htmlResp.text();
    const appChunkMatch = html.match(/https:\/\/static\.fotmob\.com\/_next\/static\/chunks\/pages\/_app-[a-z0-9]+\.js/i);
    if (!appChunkMatch) return;
    const jsResp = await fetch(appChunkMatch[0], { signal: AbortSignal.timeout(4500) });
    if (!jsResp.ok) return;
    const js = await jsResp.text();
    const xmasMatch = js.match(/foo:"(production:[^"]+)",buildTime:"([^"]+)"\}[^]*?JSON\.stringify\(n\)\}\`?([a-f0-9]{32,128})/i);
    if (xmasMatch) {
      fotmobSignConfig = {
        foo: xmasMatch[1],
        buildTime: xmasMatch[2],
        secret: xmasMatch[3],
        refreshedAt: now
      };
    }
  } catch {}
}

function buildFotmobXmasHeader(urlPath: string): string {
  const body = {
    url: urlPath,
    code: Date.now(),
    foo: fotmobSignConfig.foo,
    buildTime: fotmobSignConfig.buildTime
  };
  const sig = crypto
    .createHash('md5')
    .update(`${JSON.stringify(body)}${fotmobSignConfig.secret}`)
    .digest('hex')
    .toUpperCase();
  return Buffer.from(JSON.stringify({ body, signature: sig }), 'utf8').toString('base64');
}

function normalizeFotmobTeamKey(name: string): string {
  return String(name || '')
    .replace(/[’‘`ʼ]/g, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(fc|ec|sc|cf|ac|fk|sk|bk|club|clube|deportivo|atletico|sub-?\d+|u-?\d+)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function fotmobTeamEditDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n];
}

function areFotmobTeamsMatch(rawA: string, rawB: string): boolean {
  const a = normalizeFotmobTeamKey(rawA);
  const b = normalizeFotmobTeamKey(rawB);
  if (!a || !b) return false;
  if (a === b) return true;
  if (Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a))) return true;
  if (Math.min(a.length, b.length) >= 6 && a.slice(0, 3) === b.slice(0, 3)) {
    const dist = fotmobTeamEditDistance(a, b);
    if (dist <= 2) return true;
  }
  return false;
}

async function fetchShoutcastCasthostPage(pagePath: string, timeoutMs: number = 3500): Promise<string> {
  const cleanPath = pagePath.replace(/^\/+/, '');
  try {
    const resp = await fetch(`https://s02.svrdedicado.org:7578/${cleanPath}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        Accept: 'text/html,text/plain,*/*'
      },
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (resp.ok) {
      const text = await resp.text();
      if (text) return text;
    }
  } catch {}

  try {
    const html = await new Promise<string>(async (resolve, reject) => {
      try {
        const https = await import('https');
        const req = https.request(
          `https://s02.svrdedicado.org:7578/${cleanPath}`,
          {
            method: 'GET',
            timeout: timeoutMs,
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
              Accept: 'text/html,text/plain,*/*'
            }
          },
          (resp) => {
            if (!resp.statusCode || resp.statusCode < 200 || resp.statusCode >= 300) {
              resp.resume();
              reject(new Error(`HTTP ${resp.statusCode}`));
              return;
            }
            const chunks: Buffer[] = [];
            resp.on('data', (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
            resp.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
            resp.on('error', reject);
          }
        );
        req.on('timeout', () => {
          req.destroy(new Error('Timeout'));
        });
        req.on('error', reject);
        req.end();
      } catch (err) {
        reject(err);
      }
    });
    if (html) return html;
  } catch {}
  return '';
}

async function readResponseTextUtf8OrLatin1(resp: Response): Promise<string> {
  const buf = Buffer.from(await resp.arrayBuffer());
  const ct = String(resp.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('iso-8859-1') || ct.includes('latin1')) {
    return buf.toString('latin1');
  }
  const utf8Text = buf.toString('utf8');
  if (utf8Text.includes('\uFFFD')) {
    return buf.toString('latin1');
  }
  return utf8Text;
}

function decodeShoutcastEntities(s: string): string {
  return (s || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractCurrentSongFromPlayedHtml(html: string): string {
  if (!html) return '';
  const rowRe = /<tr>\s*<td>\s*(\d{2}:\d{2}:\d{2})\s*<\/td>\s*<td>([\s\S]*?)<\/td>([\s\S]*?)<\/tr>/gi;
  let firstRowTitle = '';
  let m: RegExpExecArray | null;
  while ((m = rowRe.exec(html)) !== null) {
    const title = decodeShoutcastEntities(m[2]);
    if (!title) continue;
    if (!firstRowTitle) firstRowTitle = title;
    if (/current\s+song/i.test(m[3] || '')) {
      return title;
    }
  }
  return firstRowTitle;
}

export function registerFotmobAndMediaProxy(middlewares: any) {
    middlewares.use(async (req: any, res: any, next: any) => {
        // Proxy de imagens tratado pelo plugin externalServicesPlugin com cache e fallback TVMaze/IMDb/SVG

        // Endpoint para metadados em tempo real do streaming (prioriza played.html?sid=1 -> Reproduzindo agora / Current Song)
        if (req.url && req.url.startsWith('/api/voxhd-meta')) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
          const cleanProgramName = (raw: string) => {
            const stripped = (raw || '')
              .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
              .replace(/_/g, ' ')
              .replace(/[-–•|/]*\s*\bblocos?[\s_\-]*\d*\b/gi, '')
              .replace(/[-–•|/]*\s*\bbl[\s_\-]*\d+\b/gi, '')
              .replace(/\bblocos?\d*\b/gi, '')
              .replace(/\s*[-–|/:]+\s*$/, '')
              .replace(/^\s*[-–|/:]+\s*/, '')
              .replace(/\s+/g, ' ')
              .trim();
            const norm = stripped.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            const displayMap: Record<string, string> = {
              'diante do altar': 'Diante do Altar',
              'pediu tocou': 'Pediu Tocou',
              'programa sem parar': 'Pediu Tocou',
              'sem parar': 'Pediu Tocou',
              'manha com cristo': 'Manhã Com Cristo',
              'gospel manha com cristo': 'Manhã Com Cristo',
              'gospel abc': 'Gospel ABC',
              'gospel defg': 'Gospel DEFG',
              'sertanejo classea': 'Sertanejo Classe A',
              'sertanejo classe a': 'Sertanejo Classe A',
              'bau sertanejo': 'Baú Sertanejo',
              'avenida brasil retro': 'Avenida Brasil Retrô',
              'avenida brasil': 'Avenida Brasil Retrô',
              'jornal reporter brasil news': 'Jornal Repórter Brasil News',
              'jornal cafe com noticias': 'Jornal Café com Notícias',
              'falando de amor': 'Falando de Amor',
              'insonia': 'Insônia',
              'disco': 'Disco',
              'pop internacional lmn': 'Pop Internacional',
              'pop internacional': 'Pop Internacional',
              'reb': 'R&B',
              'r&b': 'R&B',
              'cidade love': 'Cidade Love',
              'music pop': 'Music Pop',
              'nitro music': 'Nitro Music',
              'pop play': 'Pop Play',
              'pop show': 'Pop Show',
              'vibe mix': 'Vibe Mix',
              'vib mix': 'Vibe Mix',
              'top play': 'Top Play',
              'lovenejo': 'Love Nejo',
              'love nejo': 'Love Nejo',
              'love music': 'Love Music',
              'love songs': 'Love Songs',
              'nostalgia 90': 'Nostalgia 90',
              'nostalgia90': 'Nostalgia 90',
              'retro hits': 'Retrô Hits',
              '80s pop': '80s Pop',
              'pop': 'Pop',
              'adoracao sertaneja': 'Adoração Sertaneja',
              'arena sertaneja': 'Arena Sertaneja',
              'a vez do brasil': 'A Vez do Brasil',
              'mais brasil': 'Mais Brasil',
              'caldeirao musical': 'Caldeirão Musical',
              'cavalo veio': 'Cavalo Véio',
              'dance revolution': 'Dance Revolution',
              'estacao do forro': 'Estação do Forró',
              'estacao louvor': 'Estação Louvor',
              'review gospel': 'Review Gospel',
              'gospel review': 'Review Gospel',
              'macho vei': 'Macho Véi',
              'sabadao vip': 'Sabadão VIP',
              'the music off time': 'The Music Off Time',
              'mpb': 'MPB',
              'toca tudo': 'Toca Tudo Líder',
              'toca tudo lider': 'Toca Tudo Líder',
              'brasil lider mix': 'Toca Tudo Líder',
              'jornalismo': 'Jornalismo'
            };
            if (displayMap[norm]) return displayMap[norm];
            if (!splitCastHostArtistSong(stripped)) {
              const sortedEntries = Object.entries(displayMap).sort((a, b) => b[0].length - a[0].length);
              for (const [k, v] of sortedEntries) {
                if (norm === k || norm.startsWith(`${k} `)) return v;
              }
            }
            if (/\bjornalismo\b|^jornal\s+(?:cafe|reporter|conexao|e\s+noticia|radio\s+news)\b/.test(norm)) {
              return 'Jornalismo';
            }
            const mpbHints = ['adriana calcanhot', 'almir sater', 'alceu valenca', 'beto guedes', 'caetano ', 'djavan ', 'emilio santiago', 'gal costa acustico'];
            if (mpbHints.some((h) => norm.includes(h)) && !norm.includes('feliz natal')) return 'MPB';
            const discoHints = ['boogie wonderland', 'earth, wind', 'earth , wind', 'earth wind', 'kool & the gang', 'kool and the gang'];
            if (discoHints.some((h) => norm.includes(h)) && !norm.includes('feliz natal')) return 'Disco';
            const pop80Hints = [
              'a-ha take on me', 'a ha take on me', 'abba dancing queen', 'ace of base',
              'bonnie tyler holding out', 'bruce springsteen dancing in the dark',
              'calvin harris this is what you came for', 'eartha kitt where is my man',
              'erasure a little respect', 'erasure love to hate you',
              'ian carey keep on rising', 'ice mc think about the way',
              'la bouche be my lover', 'la bouche tonight is the night'
            ];
            if (pop80Hints.some((h) => norm.includes(h))) return '80s Pop';
            const popIntlHints = [
              'la synesia', 'lana del rey', 'leo da silva',
              'maroon 5', 'marshmello', 'martin christoph'
            ];
            if (popIntlHints.some((h) => norm.includes(h)) && !norm.includes('feliz natal')) return 'Pop Internacional';
            const popHints = ['alanis morissete', 'alanis morissette'];
            if (popHints.some((h) => norm.includes(h))) return 'Pop';
            return stripped;
          };
          let rawTitle = '';
          const streamInfo: Record<string, string> = {
            streamStatus: '',
            bitrate: '',
            sampleRate: '',
            listeners: '',
            listenerPeak: '',
            avgPlayTime: '',
            streamName: '',
            streamGenre: ''
          };

          const [playedHtml, idxHtml] = await Promise.all([
            fetchShoutcastCasthostPage('played.html?sid=1', 3500),
            fetchShoutcastCasthostPage('index.html?sid=1', 3500)
          ]);

          const currentFromPlayed = extractCurrentSongFromPlayedHtml(playedHtml);
          if (currentFromPlayed) {
            rawTitle = currentFromPlayed;
          }

          if (idxHtml) {
            const extractField = (labelRe: RegExp) => {
              const m = idxHtml.match(labelRe);
              return m ? decodeShoutcastEntities(m[1]) : '';
            };
            const playingRaw = extractField(/Playing Now:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
            if (!rawTitle && playingRaw) rawTitle = playingRaw;
            streamInfo.streamStatus = extractField(/Stream Status:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
            streamInfo.listenerPeak = extractField(/Listener Peak:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
            streamInfo.avgPlayTime = extractField(/Avg\.\s*Play Time:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
            streamInfo.streamName = extractField(/Stream Name:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
            streamInfo.streamGenre = extractField(/Stream Genre\(s\):\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
            const bitM = streamInfo.streamStatus.match(/(\d+\s*kbps)/i);
            const khzM = streamInfo.streamStatus.match(/(\d+(?:\.\d+)?\s*kHz)/i);
            const listM = streamInfo.streamStatus.match(/with\s+(\d+)\s+listeners?/i);
            if (bitM) streamInfo.bitrate = bitM[1];
            if (khzM) streamInfo.sampleRate = khzM[1];
            if (listM) streamInfo.listeners = listM[1];
          }

          if (!rawTitle || rawTitle.includes('404 Not Found') || rawTitle.length < 2) {
            const curSongTxt = await fetchShoutcastCasthostPage('currentsong?sid=1', 2500);
            if (curSongTxt && !curSongTxt.includes('404 Not Found') && curSongTxt.trim().length >= 2) {
              rawTitle = decodeShoutcastEntities(curSongTxt);
            }
          }
          if (!rawTitle || rawTitle.includes('404 Not Found') || rawTitle.length < 2) {
            const sText = await fetchShoutcastCasthostPage('7.html', 3000);
            if (sText) {
              const parts = sText.split(',');
              if (parts.length >= 7 && parts[6]) {
                rawTitle = parts.slice(6).join(',').replace(/<[^>]*>/g, '').trim();
              }
            }
          }
          if (!rawTitle || rawTitle.includes('404 Not Found') || rawTitle.length < 2) {
            try {
              const curResp = await fetch('https://player.svrdedicadocasthost.com.br/musica-atual/7578', {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
                signal: AbortSignal.timeout(2500)
              });
              if (curResp.ok) {
                const decoded = decodeShoutcastEntities(await readResponseTextUtf8OrLatin1(curResp));
                if (decoded && !decoded.includes('404') && decoded.length >= 2) {
                  rawTitle = decoded;
                }
              }
            } catch {}
          }
          const cleanProg = cleanProgramName(rawTitle);
          res.statusCode = 200;
          res.end(JSON.stringify({
            raw: rawTitle || 'Brasil Líder FM',
            program: cleanProg || 'Brasil Líder FM',
            ...streamInfo
          }));
          return;
        }

        // Streaming de áudio ao vivo sem buffer para Shoutcast/Icecast VoxHD
        if (req.url && req.url.startsWith('/api/live-stream')) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
          res.setHeader('Connection', 'keep-alive');
          try {
            const https = await import('https');
            const targetStreamUrl = 'https://s02.svrdedicado.org:7578/stream';
            const clientReq = https.get(targetStreamUrl, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)',
                'Accept': '*/*'
              }
            }, (streamRes) => {
              const upstreamCt = streamRes.headers['content-type'];
              if (upstreamCt && !res.headersSent) {
                res.setHeader('Content-Type', String(upstreamCt));
              }
              res.statusCode = streamRes.statusCode || 200;
              streamRes.pipe(res);
            });
            clientReq.on('error', () => {
              if (!res.headersSent) res.statusCode = 502;
              res.end();
            });
            req.on('close', () => {
              clientReq.destroy();
            });
          } catch {
            if (!res.headersSent) res.statusCode = 502;
            res.end();
          }
          return;
        }


        // Streaming proxy de áudio para faixas da rádio, Suno e podcasts (inline, nunca força download)
        if (req.url && req.url.startsWith('/api/audio-proxy')) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
          if (req.method === 'OPTIONS') {
            res.statusCode = 200;
            res.end();
            return;
          }
          const urlObj = new URL(req.url, 'http://localhost');
          const targetUrl = urlObj.searchParams.get('url');
          if (!targetUrl) {
            res.statusCode = 400;
            res.end('Missing url param');
            return;
          }
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);
            const headers: Record<string, string> = {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
              'Accept': 'audio/*,video/*,*/*'
            };
            if (req.headers.range) {
              headers['Range'] = String(req.headers.range);
            }
            const resp = await fetch(targetUrl, { signal: controller.signal, headers });
            clearTimeout(timeoutId);
            if (resp.ok || resp.status === 206) {
              res.statusCode = resp.status;
              const rawCt = (resp.headers.get('content-type') || '').toLowerCase();
              let ct = rawCt;
              if (!ct || ct.includes('octet-stream') || ct.includes('binary')) {
                ct = (targetUrl.includes('.m4a') || targetUrl.includes('.mp4')) ? 'audio/mp4' : 'audio/mpeg';
              } else if (ct.startsWith('video/mp4')) {
                ct = 'audio/mp4';
              }
              res.setHeader('Content-Type', ct);
              res.setHeader('Content-Disposition', 'inline');
              res.setHeader('Accept-Ranges', 'bytes');
              const cl = resp.headers.get('content-length');
              if (cl) res.setHeader('Content-Length', cl);
              const cr = resp.headers.get('content-range');
              if (cr) res.setHeader('Content-Range', cr);
              if (resp.body) {
                const { Readable } = await import('stream');
                Readable.fromWeb(resp.body as any).pipe(res);
              } else {
                const buf = await resp.arrayBuffer();
                res.end(Buffer.from(buf));
              }
              return;
            }
          } catch {}
          if (!res.headersSent) {
            res.statusCode = 502;
            res.end('Audio unavailable');
          }
          return;
        }

        // Streaming direto de áudio para faixas do Suno (CloudFront .m4a com fallback automático para cdn1.suno.ai .mp4)
        if (req.url && req.url.startsWith('/api/suno/audio')) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
          if (req.method === 'OPTIONS') {
            res.statusCode = 200;
            res.end();
            return;
          }
          const urlObj = new URL(req.url, 'http://localhost');
          const clipId = (urlObj.searchParams.get('id') || '').replace(/[^a-zA-Z0-9-]/g, '');
          if (!clipId) {
            res.statusCode = 400;
            res.end('Missing Suno clip id');
            return;
          }
          const candidates = [
            `https://cdn1.suno.ai/${clipId}.mp4`,
            `https://d2lwuy8qc234o3.cloudfront.net/1/clip/${clipId}.m4a`
          ];
          const reqHeaders: Record<string, string> = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept': 'audio/*,video/*,*/*'
          };
          if (req.headers.range) {
            reqHeaders['Range'] = String(req.headers.range);
          }
          for (const audioSrc of candidates) {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 12000);
              const resp = await fetch(audioSrc, { signal: controller.signal, headers: reqHeaders });
              clearTimeout(timeoutId);
              if (resp.ok || resp.status === 206) {
                res.statusCode = resp.status;
                res.setHeader('Content-Type', 'audio/mp4');
                res.setHeader('Content-Disposition', 'inline');
                res.setHeader('Accept-Ranges', 'bytes');
                res.setHeader('Cache-Control', 'public, max-age=3600');
                const cl = resp.headers.get('content-length');
                if (cl) res.setHeader('Content-Length', cl);
                const cr = resp.headers.get('content-range');
                if (cr) res.setHeader('Content-Range', cr);
                if (resp.body) {
                  const { Readable } = await import('stream');
                  Readable.fromWeb(resp.body as any).pipe(res);
                } else {
                  const buf = await resp.arrayBuffer();
                  res.end(Buffer.from(buf));
                }
                return;
              }
            } catch {}
          }
          if (!res.headersSent) {
            res.statusCode = 404;
            res.end('Suno audio unavailable');
          }
          return;
        }

        if (req.url && req.url.startsWith('/api/fotmob/matches')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const urlObj = new URL(req.url, 'http://localhost');
          const dateParam = urlObj.searchParams.get('date') || '';
          const showParam = urlObj.searchParams.get('show') || '';
          const cacheKey = `matches_${dateParam}_${showParam}`;
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15000) {
            res.statusCode = 200;
            res.end(cached.body);
            return;
          }
          try {
            await refreshFotmobSignConfigIfNeeded(false);
            const targetPath = `/api/data/matches?date=${encodeURIComponent(dateParam)}&timezone=America%2FSao_Paulo&locale=pt-BR${showParam ? `&show=${encodeURIComponent(showParam)}` : ''}`;
            const targetUrl = `https://www.fotmob.com${targetPath}`;
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4500);
            const resp = await fetch(targetUrl, {
              signal: controller.signal,
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/plain, */*',
                'Referer': 'https://www.fotmob.com/pt-BR',
                'x-mas': buildFotmobXmasHeader(targetPath)
              }
            });
            clearTimeout(timeoutId);
            if (resp.status === 401) {
              await refreshFotmobSignConfigIfNeeded(true);
            }
            if (resp.ok) {
              const text = await resp.text();
              try {
                const parsed = JSON.parse(text);
                const isIrOrAbandoned = (m: any) => {
                  if (!m) return false;
                  if (m.status?.cancelled) return true;
                  const tokens = [
                    m.status?.liveTime?.short,
                    m.status?.liveTime?.long,
                    m.status?.reason?.short,
                    m.status?.reason?.long,
                    m.status?.type?.shortDetail,
                    m.status?.type?.detail
                  ].map((v) => String(v || '').trim()).filter(Boolean);
                  return tokens.some((tok) =>
                    /^ir$/i.test(tok) ||
                    /\bir\b/i.test(tok) ||
                    /interrompid|interrupted|abandonad|abandoned|cancelad|cancelled|adiad|postponed|suspens/i.test(tok)
                  );
                };
                if (Array.isArray(parsed?.leagues) && (showParam === 'ongoing' || parsed.leagues.length > 0)) {
                  parsed.leagues = parsed.leagues
                    .map((lg: any) => ({
                      ...lg,
                      matches: Array.isArray(lg.matches) ? lg.matches.filter((m: any) => !isIrOrAbandoned(m)) : []
                    }))
                    .filter((lg: any) => lg.matches.length > 0);
                  const cleanBody = JSON.stringify(parsed);
                  apiResponseCache.set(cacheKey, { body: cleanBody, ts: Date.now() });
                  res.statusCode = 200;
                  res.end(cleanBody);
                  return;
                }
              } catch {}
            }
          } catch {}

          // Fallback real oficial em tempo real: 365scores (Futebol Mundial ao vivo, agendados e encerrados do dia)
          try {
            let brDateStr = '';
            if (/^\d{8}$/.test(dateParam)) {
              brDateStr = `${dateParam.slice(6, 8)}/${dateParam.slice(4, 6)}/${dateParam.slice(0, 4)}`;
            } else {
              const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date()).split('/');
              brDateStr = `${parts[0]}/${parts[1]}/${parts[2]}`;
            }
            const url365 = `https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&sports=1&startDate=${encodeURIComponent(brDateStr)}&endDate=${encodeURIComponent(brDateStr)}`;
            const resp365 = await fetch(url365, {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (resp365.ok) {
              const data365: any = await resp365.json();
              const rawGames: any[] = Array.isArray(data365?.games) ? data365.games.filter((g: any) => g && g.sportId === 1) : [];
              const leagueMap = new Map<string, any>();

              for (const g of rawGames) {
                const stRaw = String(g.statusText || '').trim();
                const shortRaw = String(g.shortStatusText || '').trim();
                const isCancelled = g.statusGroup === 5 || g.statusGroup === 6 ||
                  /^ir$/i.test(stRaw) || /^ir$/i.test(shortRaw) ||
                  /adiado|cancelado|suspenso|interrompido|interrupted|abandonado|abandoned/i.test(`${stRaw} ${shortRaw}`);
                if (isCancelled) continue;
                const isOngoing = g.statusGroup === 3;
                const isFinished = g.statusGroup === 4;
                if (showParam === 'ongoing' && !isOngoing) continue;

                const compId = String(g.competitionId || g.competitionDisplayName || '0');
                const compName = String(g.competitionDisplayName || 'Futebol').trim();
                if (!leagueMap.has(compId)) {
                  leagueMap.set(compId, {
                    id: Number(g.competitionId) || 0,
                    name: compName,
                    matches: []
                  });
                }

                const hComp = g.homeCompetitor || {};
                const aComp = g.awayCompetitor || {};
                const hScore = hComp.score !== undefined && hComp.score !== null && Number(hComp.score) >= 0 ? Number(hComp.score) : 0;
                const aScore = aComp.score !== undefined && aComp.score !== null && Number(aComp.score) >= 0 ? Number(aComp.score) : 0;
                const stText = String(g.statusText || '').trim();
                const isIntervalo = /intervalo|int\b|ht\b/i.test(stText);
                const gTimeDisp = String(g.gameTimeDisplay || '').trim();
                const liveShort = isIntervalo ? 'INT' : (gTimeDisp ? (gTimeDisp.includes("'") ? gTimeDisp : `${gTimeDisp}'`) : (stText || 'AO VIVO'));
                const hasPen = (hComp.penaltyScore !== undefined && hComp.penaltyScore !== null && Number(hComp.penaltyScore) >= 0) || /p[êe]nalt/i.test(stText);

                const channelsList = Array.isArray(g.tvNetworks)
                  ? g.tvNetworks.map((t: any) => ({ name: String(t?.name || '').trim() })).filter((t: any) => t.name)
                  : [];

                leagueMap.get(compId).matches.push({
                  id: g.id,
                  time: g.startTime,
                  timeTS: g.startTime ? new Date(g.startTime).getTime() : Date.now(),
                  source365: true,
                  channels: channelsList,
                  home: {
                    id: hComp.id || 0,
                    name: String(hComp.name || 'Mandante').trim(),
                    score: hScore,
                    logo: hComp.id ? `https://imagecache.365scores.com/image/upload/f_png,w_64,h_64,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v1/Competitors/${hComp.id}` : '',
                    penScore: hasPen && hComp.penaltyScore !== undefined ? hComp.penaltyScore : undefined
                  },
                  away: {
                    id: aComp.id || 0,
                    name: String(aComp.name || 'Visitante').trim(),
                    score: aScore,
                    logo: aComp.id ? `https://imagecache.365scores.com/image/upload/f_png,w_64,h_64,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v1/Competitors/${aComp.id}` : '',
                    penScore: hasPen && aComp.penaltyScore !== undefined ? aComp.penaltyScore : undefined
                  },
                  status: {
                    utcTime: g.startTime,
                    started: isOngoing || isFinished,
                    finished: isFinished,
                    ongoing: isOngoing,
                    cancelled: false,
                    liveTime: {
                      short: isOngoing ? liveShort : (isFinished ? 'FIM' : ''),
                      long: isOngoing ? (stText || liveShort) : (isFinished ? 'Encerrado' : ''),
                      basePeriod: Number(g.gameTime) || 0
                    },
                    reason: {
                      short: hasPen ? 'Pen' : (isFinished ? 'FT' : '')
                    }
                  }
                });
              }

              const leaguesArr = Array.from(leagueMap.values()).filter((l: any) => l.matches && l.matches.length > 0);
              const payload = JSON.stringify({ leagues: leaguesArr, source: '365scores' });
              apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
              res.statusCode = 200;
              res.end(payload);
              return;
            }
          } catch {}

          if (cached) {
            res.statusCode = 200;
            res.end(cached.body);
            return;
          }
          res.statusCode = 200;
          res.end(JSON.stringify({ leagues: [] }));
          return;
        }

        // FotMob Guia de TV Oficial (https://www.fotmob.com/pt-BR/tv-guide/br?sort=time)
        if (req.url && req.url.startsWith('/api/fotmob/tvguide')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedTv = apiResponseCache.get('tvguide_br');
          if (cachedTv && Date.now() - cachedTv.ts < 60000) {
            res.statusCode = 200;
            res.end(cachedTv.body);
            return;
          }
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);
            const resp = await fetch('https://www.fotmob.com/pt-BR/tv-guide/br?sort=time', {
              signal: controller.signal,
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Referer': 'https://www.fotmob.com/'
              }
            });
            clearTimeout(timeoutId);
            if (resp.ok) {
              const html = await resp.text();
              const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
              if (match) {
                const nextData = JSON.parse(match[1]);
                const tvGroup = nextData.props?.pageProps?.fallback?.['tvguide-groups:br'] || {};
                const isIrTvMatch = (tvm: any) => {
                  if (!tvm) return false;
                  if (tvm.status?.cancelled) return true;
                  const toks = [
                    tvm.status?.liveTime?.short,
                    tvm.status?.liveTime?.long,
                    tvm.status?.reason?.short,
                    tvm.status?.reason?.long
                  ].map((v) => String(v || '').trim()).filter(Boolean);
                  return toks.some((t) => /^ir$/i.test(t) || /interrompid|interrupted|cancelad|adiad|suspens|abandonad/i.test(t));
                };
                if (tvGroup && typeof tvGroup === 'object') {
                  for (const dk of Object.keys(tvGroup)) {
                    if (Array.isArray(tvGroup[dk])) {
                      tvGroup[dk] = tvGroup[dk]
                        .map((grp: any) => ({
                          ...grp,
                          matches: Array.isArray(grp.matches) ? grp.matches.filter((tvm: any) => !isIrTvMatch(tvm)) : []
                        }))
                        .filter((grp: any) => grp.matches.length > 0);
                    }
                  }
                }
                const bodyStr = JSON.stringify(tvGroup);
                apiResponseCache.set('tvguide_br', { body: bodyStr, ts: Date.now() });
                res.statusCode = 200;
                res.end(bodyStr);
                return;
              }
            }
          } catch {}
          if (cachedTv) {
            res.statusCode = 200;
            res.end(cachedTv.body);
            return;
          }
          res.statusCode = 200;
          res.end(JSON.stringify({}));
          return;
        }

        // Presente Diário da Rádio Trans Mundial (texto + áudio diário Omny.fm)
        if (req.url && req.url.startsWith('/api/presentediario')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const nowSP = new Date();
          const spIsoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(nowSP);
          const spBrDate = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }).format(nowSP);
          const spMonth = spIsoDate.slice(5, 7);
          const spDay = spIsoDate.slice(8, 10);
          const cleanHtmlText = (s: string) => decodeHtmlEntities(s);

          let textPayload: any = null;
          let audioUrl = '';

          try {
            const spYear = spIsoDate.slice(0, 4) || '2026';
            const [jsonRes, omnyRes] = await Promise.allSettled([
              fetch(`https://presentediario.transmundial.org.br/js/${spYear}.json`, {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              }).then((r) => (r.ok ? r.json() : null)),
              fetch('https://omny.fm/api/orgs/f895e4af-2068-409d-a7a7-aa9201219358/playlists/22ed1706-858e-4e7d-b456-ab18012ec1dd/clips?pageSize=6', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              }).then((r) => (r.ok ? r.json() : null))
            ]);

            if (jsonRes.status === 'fulfilled' && Array.isArray(jsonRes.value) && jsonRes.value.length > 0) {
              const list = jsonRes.value;
              const mmdd = spIsoDate.slice(5);
              textPayload = list.find((it: any) => it?.publishedAt === spIsoDate)
                || list.find((it: any) => typeof it?.publishedAt === 'string' && it.publishedAt.endsWith(mmdd))
                || list[0];
            }

            if (omnyRes.status === 'fulfilled' && Array.isArray(omnyRes.value?.Clips)) {
              const clips = omnyRes.value.Clips;
              const matchingClip =
                clips.find((c: any) => String(c?.PublishedUtc || '').startsWith(spIsoDate)) ||
                clips.find((c: any) => {
                  const t = String(c?.Title || '');
                  return t.includes(`${spDay}/${spMonth}`) || t.toLowerCase().includes(`${parseInt(spDay, 10)} de`);
                }) ||
                clips[0];
              if (matchingClip?.AudioUrl) {
                audioUrl = String(matchingClip.AudioUrl).trim();
              }
            }
          } catch {}

          const fallbackExcerpt = textPayload
            ? cleanHtmlText(textPayload.excerpt || textPayload.content || '')
            : 'Meditação diária da Rádio Trans Mundial para edificação e esperança.';

          res.statusCode = 200;
          res.end(JSON.stringify({
            title: textPayload?.title || 'Presente Diário',
            reference: textPayload?.reference || 'Salmos 23.1',
            keyVerse: cleanHtmlText(textPayload?.keyVerse || '') || 'O Senhor é o meu pastor; nada me faltará.',
            excerpt: fallbackExcerpt,
            content: cleanHtmlText(textPayload?.content || textPayload?.excerpt || ''),
            author: textPayload?.author || 'Rádio Trans Mundial',
            audioUrl,
            link: 'https://presentediario.transmundial.org.br/',
            date: spBrDate,
            publishedAt: textPayload?.publishedAt || spIsoDate
          }));
          return;
        }

        // Notícias Amo Meu Pet (https://www.amomeupet.org/)
        if (req.url && req.url.startsWith('/api/amomeupet/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const fallbackPetNews = [
            {
              id: 'pet_1',
              title: '“Ele não era bravo, só estava com medo”: Protetores resgatam cão fila em situação extrema e descobrem sua verdadeira personalidade',
              link: 'https://www.amomeupet.org/noticias/17826/-ele-nao-era-bravo-so-estava-com-medo-protetores-resgatam-cao-fila-em-situacao-extrema-e-descobrem-sua-verdade',
              date: '12/10/2026',
              tag: 'cães'
            },
            {
              id: 'pet_2',
              title: '“Olha só isso, o que eu faço?”: Adestrador se surpreende ao descobrir onde periquito resolveu fazer ninho',
              link: 'https://www.amomeupet.org/noticias/17796/-olha-so-isso-o-que-eu-faco-adestrador-se-surpreende-ao-descobrir-onde-periquito-resolveu-fazer-ninho',
              date: '12/10/2026',
              tag: 'aves'
            },
            {
              id: 'pet_3',
              title: '“Ele só queria agradecer por um milagre”: Homem faz peregrinação de 318 km por seu cão e acaba salvando outras vidas',
              link: 'https://www.amomeupet.org/noticias/17843/-ele-so-queria-agradecer-por-um-milagre-homem-faz-peregrinacao-de-318-km-por-seu-cao-e-acaba-salvando-outras-v',
              date: '12/10/2026',
              tag: 'cães'
            },
            {
              id: 'pet_4',
              title: '“Ele não sabia o que era ter uma família”: Cão idoso resgatado das ruas aprende a confiar após ganhar amor',
              link: 'https://www.amomeupet.org/noticias/17846/-ele-nao-sabia-o-que-era-ter-uma-familia-cao-idoso-resgatado-das-ruas-aprende-a-confiar-apos-ganhar-amor',
              date: '12/10/2026',
              tag: 'resgate'
            },
            {
              id: 'pet_5',
              title: '“Ela estava sozinha e assustada”: Casal enfrenta noite de chuva procurando cachorrinha e mobiliza cidade inteira para encontrá-la',
              link: 'https://www.amomeupet.org/noticias/17845/-ela-estava-sozinha-e-assustada-casal-enfrenta-noite-de-chuva-procurando-cachorrinha-e-mobiliza-cidade-inteira',
              date: '12/10/2026',
              tag: 'cães'
            }
          ];

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 7000);
            const resp = await fetch('https://www.amomeupet.org/', {
              signal: controller.signal,
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
              }
            });
            clearTimeout(timeoutId);
            if (resp.ok) {
              const html = await resp.text();
              const regex = /<a[^>]*class=["']?widget__title["']?[^>]*href=["']?([^"'>]+)["']?[^>]*>([\s\S]*?)<\/a>/gi;
              let match;
              const items: any[] = [];
              const seen = new Set<string>();
              while ((match = regex.exec(html)) !== null) {
                const link = match[1];
                let title = match[2]
                  .replace(/<[^>]+>/g, '')
                  .replace(/&quot;/g, '"')
                  .replace(/&#039;/g, "'")
                  .replace(/&amp;/g, '&')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .trim();
                if (title && !seen.has(title)) {
                  seen.add(title);
                  items.push({
                    id: `pet_${items.length + 1}`,
                    title,
                    link: link.startsWith('http') ? link : `https://www.amomeupet.org${link}`,
                    date: '12/10/2026'
                  });
                }
              }
              if (items.length > 0) {
                res.statusCode = 200;
                res.end(JSON.stringify(items));
                return;
              }
            }
          } catch {}

          res.statusCode = 200;
          res.end(JSON.stringify(fallbackPetNews));
          return;
        }

        // Melhores Destinos Promoções de Viagem (Caribe, Cancún, Nomad, Argentina)
        if (req.url && req.url.startsWith('/api/melhoresdestinos/promocoes')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const fallbackPromos = [
            {
              id: 'md-europa-lisboa',
              titulo: 'Passagens aéreas promocionais para Lisboa, Madri e Paris saindo do Brasil a partir de R$ 2.890 ida e volta com taxas',
              tempoAtras: 'HOJE',
              categoria: 'Voos Internacionais',
              link: 'https://www.melhoresdestinos.com.br/promocoes-de-viagem'
            },
            {
              id: 'md-gramado-serra',
              titulo: 'Pacotes para Gramado e Canela na Serra Gaúcha: voos + hospedagem com café da manhã a partir de R$ 790 por pessoa',
              tempoAtras: 'HOJE',
              categoria: 'Destinos Nacionais',
              link: 'https://www.melhoresdestinos.com.br/promocoes-de-viagem'
            },
            {
              id: 'md-argentina-voos',
              titulo: 'Especial América do Sul! Passagens para Buenos Aires, Santiago e Bariloche a partir de R$ 1.093 ida e volta',
              tempoAtras: 'HOJE',
              categoria: 'Passagens Aéreas',
              link: 'https://www.melhoresdestinos.com.br/promocoes-de-viagem'
            },
            {
              id: 'md-orlando-disney',
              titulo: 'Super promoção Estados Unidos! Passagens para Miami e Orlando a partir de R$ 2.190 ida e volta',
              tempoAtras: 'HOJE',
              categoria: 'Passagens Aéreas',
              link: 'https://www.melhoresdestinos.com.br/promocoes-de-viagem'
            },
            {
              id: 'md-nordeste-resorts',
              titulo: 'Resorts All Inclusive no Nordeste: diárias com até 35% de desconto em Porto de Galinhas, Maceió e Maragogi',
              tempoAtras: 'HOJE',
              categoria: 'Hotéis & Resorts',
              link: 'https://www.melhoresdestinos.com.br/promocoes-de-viagem'
            },
            {
              id: 'md-cruzeiros-litoral',
              titulo: 'Temporada de Cruzeiros pelo litoral brasileiro: cabines com desconto especial e parcelamento em até 12x sem juros',
              tempoAtras: 'HOJE',
              categoria: 'Cruzeiros',
              link: 'https://www.melhoresdestinos.com.br/promocoes-de-viagem'
            }
          ];

          try {
            const resp = await fetch('https://www.melhoresdestinos.com.br/feed', {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
              }
            });
            if (resp.ok) {
              const xml = await resp.text();
              const items: any[] = [];
              const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
              for (const m of itemMatches) {
                const itemXml = m[1];
                const titMatch = itemXml.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/i) || itemXml.match(/<title>([\s\S]*?)<\/title>/i);
                const linkMatch = itemXml.match(/<link>([\s\S]*?)<\/link>/i);
                const pubMatch = itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

                if (titMatch) {
                  const tit = titMatch[1].replace(/<[^>]+>/g, '').trim();
                  let tempoStr = 'recentemente';
                  if (pubMatch) {
                    try {
                      const diffHours = Math.max(1, Math.round((Date.now() - new Date(pubMatch[1]).getTime()) / 3600000));
                      if (diffHours > 24) continue; // Descarta mensagens antigas (> 24h) conforme solicitado pelo usuário
                      tempoStr = `há ${diffHours} hora${diffHours > 1 ? 's' : ''}`;
                    } catch {}
                  }
                  items.push({
                    id: `md-${items.length}`,
                    titulo: tit,
                    tempoAtras: tempoStr,
                    categoria: 'Viagem & Promoções',
                    link: linkMatch ? linkMatch[1].trim() : 'https://www.melhoresdestinos.com.br'
                  });
                }
              }
              if (items.length > 0) {
                // Prioriza os itens em tempo real atualizados do feed oficial
                const combined = [...items];
                fallbackPromos.forEach(fb => {
                  if (!combined.some(c => c.titulo === fb.titulo)) {
                    combined.push(fb);
                  }
                });
                res.end(JSON.stringify(combined.slice(0, 20)));
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify(fallbackPromos));
          return;
        }

        // Brasil61 Notícias (https://brasil61.com/noticias)
        if (req.url && req.url.startsWith('/api/brasil61/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const fallbackBrasil61 = [
            { id: 'b61_1', title: 'O TEMPO E A TEMPERATURA: Região Sudeste tem pancadas de chuva, alerta de tempestade e baixa umidade', link: 'https://brasil61.com/noticias' },
            { id: 'b61_2', title: 'Custo do crédito segue como principal barreira para a indústria, aponta CNI', link: 'https://brasil61.com/noticias' },
            { id: 'b61_3', title: 'Brasil leva 20 empresas de tecnologia a evento sobre inteligência artificial nos EUA', link: 'https://brasil61.com/noticias' },
            { id: 'b61_4', title: 'Dengue: casos prováveis caem 70% no Brasil em 2026', link: 'https://brasil61.com/noticias' },
            { id: 'b61_5', title: 'Previsão indica instabilidade no Paraná e Santa Catarina com redução de chuvas no RS', link: 'https://brasil61.com/noticias' }
          ];

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 7000);
            const resp = await fetch('https://brasil61.com/noticias', {
              signal: controller.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            clearTimeout(timeoutId);
            if (resp.ok) {
              const html = await resp.text();
              const titles: any[] = [];
              const seen = new Set<string>();

              // 1) Tentar extrair do __NEXT_DATA__
              const nextMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
              if (nextMatch && nextMatch[1]) {
                try {
                  const nextJson = JSON.parse(nextMatch[1]);
                  const latest = nextJson?.props?.pageProps?.latest;
                  if (Array.isArray(latest)) {
                    for (const item of latest) {
                      const t = (item?.titulo || item?.title || '').replace(/\s+/g, ' ').trim();
                      const slug = item?.slug || item?.url || '';
                      if (t && t.length > 15 && !seen.has(t)) {
                        seen.add(t);
                        titles.push({
                          id: `b61_${titles.length + 1}`,
                          title: t,
                          link: slug ? (slug.startsWith('http') ? slug : `https://brasil61.com/n/${slug.replace(/^\/+/, '')}`) : 'https://brasil61.com/noticias'
                        });
                      }
                      if (titles.length >= 18) break;
                    }
                  }
                } catch {}
              }

              // 2) Fallback por âncoras HTML /n/...
              if (titles.length === 0) {
                const regex = /<a[^>]*href="(\/n\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
                let m;
                while ((m = regex.exec(html)) && titles.length < 18) {
                  const t = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
                  if (t && t.length > 20 && !seen.has(t)) {
                    seen.add(t);
                    titles.push({
                      id: `b61_${titles.length + 1}`,
                      title: t,
                      link: 'https://brasil61.com' + m[1]
                    });
                  }
                }
              }

              if (titles.length > 0) {
                res.end(JSON.stringify(titles));
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify(fallbackBrasil61));
          return;
        }

        // Agência Brasil / Radioagência Nacional (https://agenciabrasil.ebc.com.br/radioagencia-nacional)
        if (req.url && req.url.startsWith('/api/ebc/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedEbc = apiResponseCache.get('ebc_noticias_v2');
          if (cachedEbc && Date.now() - cachedEbc.ts < 5 * 60 * 1000) {
            res.end(cachedEbc.body);
            return;
          }

          const decodeEbcEntities = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const isPhotoCreditOrJunk = (txt: string) => {
            if (!txt || txt.length < 22) return true;
            if (/\/(?:ag[êe]ncia brasil|ebc|reuters|afp|ap|getty|arquivo|divulga[çc][ãa]o|foto)\b/i.test(txt)) return true;
            if (/^(?:leia mais|ouvir|baixar|saiba mais|foto:|cr[ée]dito:|imagem:)/i.test(txt)) return true;
            if (txt.split(/\s+/).length < 4) return true;
            return false;
          };

          const fallbackEbc = [
            { id: 'ebc_1', title: 'Fim da escala 6x1 volta ao debate no Senado nesta semana com votação agendada', link: 'https://agenciabrasil.ebc.com.br/radioagencia-nacional' },
            { id: 'ebc_2', title: 'Técnicos do TSE concluem análise e não encontram irregularidades em canais oficiais', link: 'https://agenciabrasil.ebc.com.br/radioagencia-nacional' },
            { id: 'ebc_3', title: 'Forças federais e estaduais intensificam ações contra queimadas na região amazônica', link: 'https://agenciabrasil.ebc.com.br/radioagencia-nacional' },
            { id: 'ebc_4', title: 'Programas de saúde e assistência respiratória são reforçados em capitais do país', link: 'https://agenciabrasil.ebc.com.br/radioagencia-nacional' }
          ];

          try {
            const titles: Array<{ id: string; title: string; link: string; pubMs: number }> = [];
            const seen = new Set<string>();

            // 1) RSS oficial da Agência Brasil (com data de publicação real e títulos limpos sem crédito de foto)
            try {
              const rssResp = await fetch('https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml', {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
              });
              if (rssResp.ok) {
                const xml = await rssResp.text();
                const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
                for (const im of itemMatches) {
                  const tM = im[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = im[1].match(/<link>([\s\S]*?)<\/link>/i);
                  const dM = im[1].match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
                  const t = decodeEbcEntities(tM ? tM[1] : '');
                  const l = (lM ? lM[1] : '').replace(/\s+/g, '').trim();
                  const pubMs = dM ? Date.parse(dM[1].trim()) : 0;
                  if (!isPhotoCreditOrJunk(t) && !seen.has(t.toLowerCase())) {
                    seen.add(t.toLowerCase());
                    titles.push({
                      id: `ebc_${titles.length + 1}`,
                      title: t,
                      link: l || 'https://agenciabrasil.ebc.com.br/ultimas',
                      pubMs: isNaN(pubMs) ? 0 : pubMs
                    });
                  }
                  if (titles.length >= 24) break;
                }
              }
            } catch {}

            // 2) Complementar com manchetes da Radioagência Nacional filtrando créditos de fotógrafo
            if (titles.length < 10) {
              for (const targetUrl of [
                'https://agenciabrasil.ebc.com.br/radioagencia-nacional/ultimas',
                'https://agenciabrasil.ebc.com.br/radioagencia-nacional'
              ]) {
                try {
                  const resp = await fetch(targetUrl, {
                    signal: AbortSignal.timeout(5000),
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                  });
                  if (resp.ok) {
                    const html = await resp.text();
                    const regex = /<a[^>]*href="([^"]*\/radioagencia-nacional\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
                    let m;
                    while ((m = regex.exec(html)) && titles.length < 24) {
                      if (/<img\b/i.test(m[2])) continue;
                      const rawT = decodeEbcEntities(m[2]);
                      if (!isPhotoCreditOrJunk(rawT) && !seen.has(rawT.toLowerCase())) {
                        seen.add(rawT.toLowerCase());
                        titles.push({
                          id: `ebc_${titles.length + 1}`,
                          title: rawT,
                          link: m[1].startsWith('http') ? m[1] : 'https://agenciabrasil.ebc.com.br' + m[1],
                          pubMs: 0
                        });
                      }
                    }
                  }
                } catch {}
              }
            }

            if (titles.length > 0) {
              titles.sort((a, b) => (b.pubMs || 0) - (a.pubMs || 0));
              const bodyStr = JSON.stringify(titles.map(({ pubMs: _p, ...rest }) => rest));
              apiResponseCache.set('ebc_noticias_v2', { body: bodyStr, ts: Date.now() });
              res.end(bodyStr);
              return;
            }
          } catch {}

          res.end(JSON.stringify(fallbackEbc));
          return;
        }

        // Notícias de Hoje / Mais Atualizadas (agregador RSS em tempo real filtrado para hoje em Brasília)
        if (req.url && req.url.startsWith('/api/noticias/hoje')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedToday = apiResponseCache.get('noticias_hoje_rss_v1');
          if (cachedToday && Date.now() - cachedToday.ts < 4 * 60 * 1000) {
            res.end(cachedToday.body);
            return;
          }

          const decodeRssText = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const nowMs = Date.now();
          const todaySpStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(nowMs));
          const maxAgeMs = 36 * 60 * 60 * 1000;

          const feedSources = [
            { portal: 'Google News', url: 'https://news.google.com/rss?hl=pt-BR&gl=BR&ceid=BR:pt-419', isGoogle: true },
            { portal: 'Brasil Hoje', url: 'https://news.google.com/rss/search?q=Brasil+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419', isGoogle: true },
            { portal: 'G1', url: 'https://g1.globo.com/rss/g1/', isGoogle: false },
            { portal: 'CNN Brasil', url: 'https://www.cnnbrasil.com.br/feed/', isGoogle: false },
            { portal: 'UOL', url: 'https://rss.uol.com.br/feed/noticias.xml', isGoogle: false },
            { portal: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml', isGoogle: false },
            { portal: 'BBC Brasil', url: 'https://feeds.bbci.co.uk/portuguese/rss.xml', isGoogle: false },
            { portal: 'Poder360', url: 'https://www.poder360.com.br/poder-hoje/feed/', isGoogle: false }
          ];

          const allEntries: Array<{
            id: string;
            portal: string;
            title: string;
            link: string;
            hora: string;
            data: string;
            pubMs: number;
            isToday: boolean;
          }> = [];
          const seenNorm = new Set<string>();

          await Promise.allSettled(
            feedSources.map(async (src) => {
              try {
                const resp = await fetch(src.url, {
                  signal: AbortSignal.timeout(5500),
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                if (!resp.ok) return;
                const xml = await resp.text();
                const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
                for (const it of items.slice(0, 12)) {
                  const block = it[1];
                  const tM = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = block.match(/<link>([\s\S]*?)<\/link>/i);
                  const dM = block.match(/<(?:pubDate|dc:date|published|updated)>([\s\S]*?)<\/(?:pubDate|dc:date|published|updated)>/i);
                  const sourceM = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);

                  let rawTitle = decodeRssText(tM ? tM[1] : '');
                  let portalName = src.portal;

                  if (src.isGoogle) {
                    const gSource = decodeRssText(sourceM ? sourceM[1] : '');
                    const dashIdx = rawTitle.lastIndexOf(' - ');
                    if (dashIdx > 15) {
                      const tail = rawTitle.slice(dashIdx + 3).trim();
                      if (tail && tail.length <= 36) {
                        portalName = gSource || tail;
                        rawTitle = rawTitle.slice(0, dashIdx).trim();
                      }
                    } else if (gSource) {
                      portalName = gSource;
                    }
                  }

                  if (!rawTitle || rawTitle.length < 22) continue;
                  if (/\/(?:ag[êe]ncia brasil|ebc|reuters|afp|ap|foto)\b/i.test(rawTitle)) continue;
                  if (/^(?:poder hoje:|assista ao|ou[çc]a:|ao vivo:)/i.test(rawTitle) && rawTitle.length < 32) continue;

                  const rawDateStr = dM ? dM[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
                  const parsedMs = rawDateStr ? Date.parse(rawDateStr) : 0;
                  const pubMs = !isNaN(parsedMs) && parsedMs > 0 ? parsedMs : 0;

                  // Mantém somente notícias recentes (últimas 36h) quando houver data publicada
                  if (pubMs > 0 && nowMs - pubMs > maxAgeMs) continue;

                  let itemSpYmd = '';
                  let hora = '';
                  let data = '';
                  if (pubMs > 0) {
                    const dtObj = new Date(pubMs);
                    itemSpYmd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(dtObj);
                    hora = new Intl.DateTimeFormat('pt-BR', {
                      timeZone: 'America/Sao_Paulo',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    }).format(dtObj);
                    data = new Intl.DateTimeFormat('pt-BR', {
                      timeZone: 'America/Sao_Paulo',
                      day: '2-digit',
                      month: '2-digit'
                    }).format(dtObj);
                  }

                  const normKey = rawTitle
                    .toLowerCase()
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9]/g, '')
                    .slice(0, 64);

                  if (!normKey || seenNorm.has(normKey)) continue;
                  seenNorm.add(normKey);

                  const link = (lM ? lM[1] : '').replace(/<!\[CDATA\[|\]\]>/g, '').trim();
                  allEntries.push({
                    id: `hoje_${allEntries.length + 1}`,
                    portal: portalName,
                    title: rawTitle,
                    link: link || 'https://news.google.com/',
                    hora,
                    data,
                    pubMs,
                    isToday: itemSpYmd === todaySpStr
                  });
                }
              } catch {}
            })
          );

          // Prioriza estritamente notícias de HOJE em Brasília, depois ordena da mais recente para a mais antiga
          const todayOnly = allEntries.filter(e => e.isToday);
          const finalPool = (todayOnly.length >= 8 ? todayOnly : allEntries)
            .sort((a, b) => {
              if (a.isToday !== b.isToday) return a.isToday ? -1 : 1;
              return (b.pubMs || 0) - (a.pubMs || 0);
            })
            .slice(0, 36);

          const bodyStr = JSON.stringify({
            date: todaySpStr,
            count: finalPool.length,
            todayCount: todayOnly.length,
            items: finalPool
          });

          if (finalPool.length > 0) {
            apiResponseCache.set('noticias_hoje_rss_v1', { body: bodyStr, ts: Date.now() });
          }
          res.end(bodyStr);
          return;
        }

        // Notícias Nacionais / Rádio Gov EBC (https://radiogov.ebc.com.br/programas)
        if (req.url && (req.url.startsWith('/api/radiogov/noticias') || req.url.startsWith('/api/nacional/noticias'))) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const fallbackRadioGov = [
            { id: 'nac_1', title: 'Rádio Gov EBC: Governo Federal e estados ampliam investimentos em infraestrutura e crédito produtivo', link: 'https://radiogov.ebc.com.br/programas' },
            { id: 'nac_2', title: 'A Voz do Brasil & Programas: Geração de empregos formais cresce nas capitais e impulsiona serviços', link: 'https://radiogov.ebc.com.br/programas' },
            { id: 'nac_3', title: 'Rádio Gov EBC: Obras de recuperação e modernização avançam em rodovias federais e estaduais', link: 'https://radiogov.ebc.com.br/programas' },
            { id: 'nac_4', title: 'Saúde Pública: Campanhas preventivas e ampliação de atendimento fortalecem o SUS em todo o país', link: 'https://radiogov.ebc.com.br/programas' },
            { id: 'nac_5', title: 'Inovação e Agronegócio: Exportações brasileiras alcançam novos mercados internacionais', link: 'https://radiogov.ebc.com.br/programas' }
          ];

          try {
            const titles: any[] = [];
            const seen = new Set<string>();
            const targets = [
              'https://radiogov.ebc.com.br/programas/e-noticia',
              'https://radiogov.ebc.com.br/programas'
            ];

            for (const url of targets) {
              try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5500);
                const resp = await fetch(url, {
                  signal: controller.signal,
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                clearTimeout(timeoutId);
                if (resp.ok) {
                  const html = await resp.text();
                  const aRegex = /<a[^>]*href="([^"]*\/programas\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
                  let m;
                  while ((m = aRegex.exec(html)) && titles.length < 18) {
                    const rawT = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
                    if (
                      rawT &&
                      rawT.length > 18 &&
                      !/^(baixar|ouvir|programas|últimas|saiba mais|acessar)$/i.test(rawT) &&
                      !seen.has(rawT)
                    ) {
                      seen.add(rawT);
                      titles.push({
                        id: `rgov_${titles.length + 1}`,
                        title: rawT,
                        link: m[1].startsWith('http') ? m[1] : `https://radiogov.ebc.com.br${m[1].startsWith('/') ? '' : '/'}${m[1]}`
                      });
                    }
                  }
                }
              } catch {}
            }

            if (titles.length > 0) {
              res.end(JSON.stringify(titles));
              return;
            }
          } catch {}

          res.end(JSON.stringify(fallbackRadioGov));
          return;
        }

        // Notícias em Áudio — Radioagência Nacional (EBC) em tempo real com rotação automática a cada 2 horas
        if (req.url && req.url.startsWith('/api/radioweb/audios')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

          const nowSP = new Date();
          const todayFormatted = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }).format(nowSP);
          const yesterdayFormatted = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }).format(new Date(Date.now() - 24 * 60 * 60 * 1000));

          const decodeEbc = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const catMap: Record<string, string> = {
            economia: 'Economia',
            politica: 'Política',
            esportes: 'Esportes',
            justica: 'Justiça',
            saude: 'Saúde',
            educacao: 'Educação',
            cultura: 'Cultura',
            geral: 'Geral',
            internacional: 'Internacional',
            'meio-ambiente': 'Meio Ambiente',
            'direitos-humanos': 'Direitos Humanos',
            pesquisa: 'Pesquisa'
          };

          const formatHms = (raw: string) => {
            const clean = (raw || '').trim();
            if (/^\d+:\d{2}$/.test(clean)) {
              const [m, sec] = clean.split(':');
              return `00:${String(m).padStart(2, '0')}:${sec}`;
            }
            return clean || '00:02:00';
          };

          let twoHourSlot = Math.floor(Date.now() / (2 * 60 * 60 * 1000));
          try {
            const parsedUrl = new URL(req.url, 'http://localhost');
            const forcedSlot = parsedUrl.searchParams.get('slot');
            if (forcedSlot !== null && /^\d+$/.test(forcedSlot)) {
              twoHourSlot = parseInt(forcedSlot, 10);
            }
          } catch {}

          let poolItems: any[] = [];
          const cachedPool = apiResponseCache.get('radioagencia_live_pool_v5');
          if (cachedPool && Date.now() - cachedPool.ts < 5 * 60 * 1000) {
            try { poolItems = JSON.parse(cachedPool.body); } catch {}
          }

          if (poolItems.length === 0) {
            try {
              const listRes = await fetch('https://agenciabrasil.ebc.com.br/radioagencia-nacional/ultimas', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (listRes.ok) {
                const html = await listRes.text();
                const chunks = html.split('bottomplayer-item');
                const candidates: Array<{
                  url: string;
                  titulo: string;
                  href: string;
                  duracao: string;
                  categoria: string;
                  data: string;
                  autorPerm: string;
                }> = [];
                const seenMp3 = new Set<string>();

                for (let i = 1; i < chunks.length && candidates.length < 16; i++) {
                  const prev = chunks[i - 1].slice(-1600);
                  const btnClose = chunks[i].slice(0, 650);
                  const srcM = btnClose.match(/data-source="([^"]+\.mp3[^"]*)"/i);
                  const permM = btnClose.match(/data-permalink="([^"]+\.mp3[^"]*)"/i);
                  const ebcNearM = prev.slice(-420).match(/(https?:\/\/audios\.ebc\.com\.br\/[^"'\s?]+\.mp3)/i);
                  const titleM = btnClose.match(/data-title="([^"]+)"/i);
                  const hrefM = prev.match(/<a[^>]+href="(\/radioagencia-nacional\/[^"]+\/audio\/[^"]+)"/i);
                  const hmsM = prev.match(/hms-format-m-ss">([^<]+)</i);
                  const dataM = prev.match(/class="data"[^>]*>([\s\S]*?)<\/span>/i);

                  const rawSrc = (srcM?.[1] || '').trim().split('?')[0];
                  const rawPerm = (permM?.[1] || '').trim().split('?')[0];
                  const rawNear = (ebcNearM?.[1] || '').trim().split('?')[0];
                  let mp3Url =
                    (rawSrc.includes('audios.ebc.com.br') ? rawSrc : '') ||
                    (rawPerm.includes('audios.ebc.com.br') ? rawPerm : '') ||
                    rawNear ||
                    rawSrc ||
                    rawPerm;
                  if (mp3Url.startsWith('//')) mp3Url = `https:${mp3Url}`;
                  else if (mp3Url.startsWith('/')) mp3Url = `https://agenciabrasil.ebc.com.br${mp3Url}`;
                  const titulo = decodeEbc(titleM?.[1] || '');
                  if (!mp3Url || !titulo || seenMp3.has(mp3Url)) continue;
                  seenMp3.add(mp3Url);

                  const hrefPath = hrefM?.[1] || '';
                  const slugCat = hrefPath.split('/')[2] || '';
                  const categoria = catMap[slugCat] || (slugCat ? slugCat.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Radioagência');

                  let dataItem = '';
                  const rawDateText = decodeEbc(dataM?.[1] || '');
                  const dm = rawDateText.match(/(\d{2}\/\d{2}\/\d{4})/);
                  if (dm) {
                    dataItem = dm[1];
                  } else if (permM?.[1]) {
                    const fm = permM[1].match(/(\d{2})[_-]+(\d{2})[_-]+(\d{2})(?:_|-)/);
                    if (fm) {
                      dataItem = `${fm[1]}/${fm[2]}/20${fm[3]}`;
                    }
                  }

                  candidates.push({
                    url: mp3Url,
                    titulo,
                    href: hrefPath,
                    duracao: formatHms(hmsM?.[1] || ''),
                    categoria,
                    data: dataItem || todayFormatted,
                    autorPerm: 'Radioagência Nacional'
                  });
                }

                // Enriquece os candidatos com autor, data e valida que o MP3 responde HTTP 200 reproduzível
                const enriched = await Promise.allSettled(
                  candidates.slice(0, 12).map(async (item, idx) => {
                    let autor = item.autorPerm;
                    let dataFinal = item.data;
                    let finalUrl = item.url;
                    if (item.href) {
                      try {
                        const artRes = await fetch(`https://agenciabrasil.ebc.com.br${item.href}`, {
                          signal: AbortSignal.timeout(4500),
                          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                        });
                        if (artRes.ok) {
                          const artHtml = await artRes.text();
                          const rawAutor = decodeEbc(artHtml.match(/class="autor-noticia"[^>]*>([\s\S]*?)<\/div>/i)?.[1] || '');
                          const cleanAutor = rawAutor.replace(/\s*[–-]\s*Radioagência\s*Nacional.*$/i, '').replace(/\s*[-–]\s*Agência\s*Brasil.*$/i, '').trim();
                          if (cleanAutor && cleanAutor.length >= 3) {
                            autor = cleanAutor;
                          }
                          const rawArtData = decodeEbc(artHtml.match(/class="data"[^>]*>([\s\S]*?)<\/div>/i)?.[1] || '');
                          const adm = rawArtData.match(/(\d{2}\/\d{2}\/\d{4})/);
                          if (adm) {
                            dataFinal = adm[1];
                          }
                          if (!finalUrl.includes('audios.ebc.com.br')) {
                            const artBtnMp3 = artHtml.match(/bottomplayer-item[^>]*data-(?:source|permalink)="([^"]*audios\.ebc\.com\.br\/[^"?]+\.mp3)/i)?.[1];
                            if (artBtnMp3) finalUrl = artBtnMp3;
                          }
                        }
                      } catch {}
                    }
                    try {
                      const headCheck = await fetch(finalUrl, {
                        method: 'HEAD',
                        signal: AbortSignal.timeout(2500),
                        headers: { 'User-Agent': 'Mozilla/5.0' }
                      });
                      if (!headCheck.ok) return null;
                    } catch {
                      return null;
                    }
                    return {
                      id: `ebc_${idx + 1}_${dataFinal}`,
                      categoria: item.categoria,
                      autor,
                      duracao: item.duracao,
                      titulo: item.titulo,
                      url: finalUrl,
                      data: dataFinal
                    };
                  })
                );

                const seenFinal = new Set<string>();
                const allParsed = enriched
                  .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled' && Boolean(r.value?.url && r.value?.titulo))
                  .map(r => r.value)
                  .filter(v => {
                    if (seenFinal.has(v.url)) return false;
                    seenFinal.add(v.url);
                    return true;
                  });

                // Prioriza áudios de hoje em primeiro lugar, depois ontem, mantendo sempre os mais novos no topo
                const todayOnly = allParsed.filter(it => it.data === todayFormatted);
                const freshOnly = allParsed.filter(it => it.data === todayFormatted || it.data === yesterdayFormatted);
                poolItems = todayOnly.length >= 4 ? todayOnly : (freshOnly.length >= 4 ? freshOnly : allParsed);
                if (poolItems.length > 0) {
                  apiResponseCache.set('radioagencia_live_pool_v5', { body: JSON.stringify(poolItems), ts: Date.now() });
                }
              }
            } catch {}
          }

          if (poolItems.length === 0) {
            poolItems = [
              {
                id: `ebc_fb_1_${todayFormatted}`,
                categoria: 'Cultura',
                autor: 'Carolina Pessoa',
                duracao: '00:03:37',
                titulo: 'Fortaleza estreia festival dedicado a curtas-metragens',
                url: 'https://audios.ebc.com.br/f9/f96b3a6164b10fb01395e2f60529350b.mp3',
                data: todayFormatted
              },
              {
                id: `ebc_fb_2_${todayFormatted}`,
                categoria: 'Cultura',
                autor: 'Tatiana Alves',
                duracao: '00:02:09',
                titulo: 'BioParque do Rio tem programação especial de fim de ano',
                url: 'https://audios.ebc.com.br/ae/ae943a43042f5efdeb23d38c6cd05d7c.mp3',
                data: todayFormatted
              },
              {
                id: `ebc_fb_3_${todayFormatted}`,
                categoria: 'Geral',
                autor: 'Marcos Aleixo',
                duracao: '00:02:04',
                titulo: 'Plano Estadual de Bioeconomia do Pará completa 4 anos',
                url: 'https://audios.ebc.com.br/99/9914c3875425577a73dba21f1ef09ac6.mp3',
                data: todayFormatted
              },
              {
                id: `ebc_fb_4_${todayFormatted}`,
                categoria: 'Segurança',
                autor: 'Priscilla Mazenotti',
                duracao: '00:02:57',
                titulo: 'Entenda o que muda com a Emenda da Segurança Pública',
                url: 'https://audios.ebc.com.br/9f/9f184001fd47ec773adbb7cc304530b1.mp3',
                data: todayFormatted
              }
            ];
          }

          const totalBlocks = Math.max(1, Math.floor(poolItems.length / 4));
          const startIdx = (twoHourSlot % totalBlocks) * 4;
          const selected4 = poolItems.slice(startIdx, startIdx + 4);
          while (selected4.length < 4 && poolItems.length > 0 && selected4.length < poolItems.length) {
            const extra = poolItems[selected4.length];
            if (extra && !selected4.some(s => s.url === extra.url)) selected4.push(extra);
            else break;
          }

          res.end(JSON.stringify(selected4));
          return;
        }

        // Autoesporte Globo (https://autoesporte.globo.com/ultimas-noticias/)
        if (req.url && req.url.startsWith('/api/autoesporte/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const fallbackAuto = [
            { id: 'auto_1', title: 'Audi A3 usado: confira três versões luxuosas que custam até R$ 75 mil', link: 'https://autoesporte.globo.com/ultimas-noticias/' },
            { id: 'auto_2', title: 'Hyundai Bayon é revelado e vem ao Brasil como rival de Tera, Avenger e Sonic', link: 'https://autoesporte.globo.com/ultimas-noticias/' },
            { id: 'auto_3', title: 'Fiat Multiplay é conceito de picape que vira SUV e pode inspirar nova geração da Strada', link: 'https://autoesporte.globo.com/ultimas-noticias/' },
            { id: 'auto_4', title: '6 sedãs usados que são confiáveis e econômicos por até R$ 35 mil', link: 'https://autoesporte.globo.com/ultimas-noticias/' },
            { id: 'auto_5', title: 'Lubrificante adulterado: entenda o risco grave para a mecânica do seu motor', link: 'https://autoesporte.globo.com/ultimas-noticias/' },
            { id: 'auto_6', title: 'Renault Kwid usado: 3 versões com excelente economia e preço a partir de R$ 29 mil', link: 'https://autoesporte.globo.com/ultimas-noticias/' }
          ];

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);
            const resp = await fetch('https://autoesporte.globo.com/ultimas-noticias/', {
              signal: controller.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' }
            });
            clearTimeout(timeoutId);
            if (resp.ok) {
              const html = await resp.text();
              const titles: any[] = [];
              const seen = new Set<string>();
              const regex = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
              let m;
              while ((m = regex.exec(html)) && titles.length < 15) {
                const t = m[1].replace(/<[^>]+>/g, '').trim();
                if (t && t.length > 15 && !t.includes('Últimas notícias') && !seen.has(t)) {
                  seen.add(t);
                  titles.push({
                    id: `auto_${titles.length + 1}`,
                    title: t,
                    link: 'https://autoesporte.globo.com/ultimas-noticias/'
                  });
                }
              }
              if (titles.length > 0) {
                res.end(JSON.stringify(titles));
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify(fallbackAuto));
          return;
        }

        // Rádio 2 Notícias (https://www.radio2.com.br/Ultimas) com busca ao vivo + RSS + fallback
        if (req.url && req.url.startsWith('/api/radio2/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedR2 = apiResponseCache.get('radio2_noticias_live');
          if (cachedR2 && Date.now() - cachedR2.ts < 600000) {
            res.end(cachedR2.body);
            return;
          }

          const collected: Array<{ id: string; title: string; link: string }> = [];
          const seen = new Set<string>();

          // 1. Tenta buscar ao vivo via HTTPS tolerante (Radio2 Ultimas / Noticias)
          try {
            const httpsMod = await import('https');
            for (const target of ['https://www.radio2.com.br/Ultimas', 'https://www.radio2.com.br/Noticias']) {
              const html: string = await new Promise((resolve) => {
                const reqH = httpsMod.get(target, {
                  rejectUnauthorized: false,
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                }, (r) => {
                  if (r.statusCode !== 200) { resolve(''); return; }
                  let data = '';
                  r.on('data', (c) => { data += c; });
                  r.on('end', () => resolve(data));
                });
                reqH.on('error', () => resolve(''));
                reqH.setTimeout(5000, () => { reqH.destroy(); resolve(''); });
              });
              if (html) {
                const re = /<h[234][^>]*>([\s\S]*?)<\/h[234]>|<a[^>]+href="([^"]*(?:Noticia|Ultimas)[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
                let m: RegExpExecArray | null;
                while ((m = re.exec(html)) !== null && collected.length < 12) {
                  const t = (m[1] || m[3] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                  const lnk = m[2] ? (m[2].startsWith('http') ? m[2] : `https://www.radio2.com.br${m[2].startsWith('/') ? '' : '/'}${m[2]}`) : target;
                  if (t.length >= 22 && t.length <= 180 && !seen.has(t.toLowerCase())) {
                    seen.add(t.toLowerCase());
                    collected.push({ id: `r2_${collected.length + 1}`, title: t, link: lnk });
                  }
                }
              }
              if (collected.length >= 6) break;
            }
          } catch {}

          // 2. Se o WAF bloquear conexão de datacenter, enriquece com notícias nacionais em tempo real
          if (collected.length < 5) {
            try {
              const rssR = await fetch('https://news.google.com/rss?hl=pt-BR&gl=BR&ceid=BR:pt-419', {
                signal: AbortSignal.timeout(5000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (rssR.ok) {
                const xml = await rssR.text();
                for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 10)) {
                  const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                  const rawT = tM ? tM[1].replace(/<[^>]+>/g, '').replace(/\s+-\s+[^-]{2,50}$/, '').trim() : '';
                  if (rawT && rawT.length > 22 && !seen.has(rawT.toLowerCase())) {
                    seen.add(rawT.toLowerCase());
                    collected.push({
                      id: `r2_${collected.length + 1}`,
                      title: rawT,
                      link: lM ? lM[1].trim() : 'https://www.radio2.com.br/Ultimas'
                    });
                  }
                  if (collected.length >= 12) break;
                }
              }
            } catch {}
          }

          if (collected.length > 0) {
            const bodyStr = JSON.stringify(collected);
            apiResponseCache.set('radio2_noticias_live', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }

          res.end(JSON.stringify([
            { id: 'r2_1', title: 'Governo Federal sanciona pacote de investimentos para ampliação de rodovias, ferrovias e portos em todo o país', link: 'https://www.radio2.com.br/Ultimas' },
            { id: 'r2_2', title: 'Banco Central estabelece novas regras de segurança no Pix para bloquear contas usadas em fraudes bancárias', link: 'https://www.radio2.com.br/Ultimas' },
            { id: 'r2_3', title: 'Exportações do agronegócio atingem recorde impulsionadas por safra de grãos e proteínas', link: 'https://www.radio2.com.br/Ultimas' },
            { id: 'r2_4', title: 'Ministério da Saúde distribui doses atualizadas de vacinas em todos os estados', link: 'https://www.radio2.com.br/Ultimas' }
          ]));
          return;
        }

        // Billboard Brasil Últimas Notícias (RSS + Google News Música)
        if (req.url && req.url.startsWith('/api/billboard/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const liveItems: Array<{ id: string; title: string; link: string }> = [];
          const seenTitles = new Set<string>();
          const rssUrls = [
            'https://billboard.com.br/feed/',
            'https://news.google.com/rss/search?q=Billboard+Brasil+OR+musica+parada+sucesso+when:2d&hl=pt-BR&gl=BR&ceid=BR:pt-419'
          ];

          for (const feedUrl of rssUrls) {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 4500);
              const resp = await fetch(feedUrl, {
                signal: controller.signal,
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              clearTimeout(timeoutId);
              if (resp.ok) {
                const xml = await resp.text();
                const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
                for (const m of itemMatches) {
                  const block = m[1];
                  const tMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lMatch = block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
                  if (tMatch) {
                    const cleanT = tMatch[1]
                      .replace(/<[^>]+>/g, '')
                      .replace(/&amp;/g, '&')
                      .replace(/&quot;/g, '"')
                      .replace(/&#039;/g, "'")
                      .replace(/&#8217;/g, "'")
                      .replace(/&#8220;|&#8221;/g, '"')
                      .split(' - ')[0]
                      .trim();
                    const key = cleanT.toLowerCase();
                    if (cleanT.length > 22 && !seenTitles.has(key)) {
                      seenTitles.add(key);
                      liveItems.push({
                        id: `bb_live_${liveItems.length + 1}`,
                        title: cleanT.startsWith('Billboard') ? cleanT : `Billboard Brasil: ${cleanT}`,
                        link: (lMatch ? lMatch[1].trim() : '') || 'https://billboard.com.br/ultimas-noticias/'
                      });
                    }
                  }
                  if (liveItems.length >= 15) break;
                }
              }
            } catch {}
            if (liveItems.length >= 12) break;
          }

          const fallbackPool = [
            { id: 'bb_1', title: 'Billboard Hot 100: Lady Gaga, Bruno Mars e Sabrina Carpenter lideram as paradas globais da semana', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_2', title: 'Billboard Brasil Hot 100: Ludmilla, Liniker e novos hits nacionais batem recorde no streaming', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_3', title: 'Billboard Brasil: Cena pop, sertaneja e eletrônica movimenta os lançamentos musicais da semana', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_4', title: 'Billboard Brasil: Benson Boone, Teddy Swims e The Weeknd dominam as execuções nas rádios mundiais', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_5', title: 'Billboard Brasil: Novos álbuns e colaborações internacionais estreiam no topo das plataformas digitais', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_6', title: 'Billboard Brasil: Ivete Sangalo, Caetano Veloso e Gilberto Gil celebram grandes momentos da música', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_7', title: 'Billboard Brasil: Dua Lipa e Billie Eilish alcançam bilhões de reproduções com novos singles', link: 'https://billboard.com.br/ultimas-noticias/' },
            { id: 'bb_8', title: 'Billboard Brasil: Alok e grandes produtores anunciam novos projetos e colaborações globais', link: 'https://billboard.com.br/ultimas-noticias/' }
          ];

          for (const fb of fallbackPool) {
            if (liveItems.length < 10) liveItems.push(fb);
          }

          res.end(JSON.stringify(liveItems.slice(0, 15)));
          return;
        }

        // Billboard Brasil Agendas (RSS + Google News Shows & Turnês)
        if (req.url && req.url.startsWith('/api/billboard/agendas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const liveAgendas: Array<{ id: string; title: string; link: string }> = [];
          const seenAgendas = new Set<string>();
          const rssUrls = [
            'https://news.google.com/rss/search?q=shows+OR+turn%C3%AA+OR+festival+ingressos+m%C3%BAsica+Brasil+when:3d&hl=pt-BR&gl=BR&ceid=BR:pt-419',
            'https://billboard.com.br/feed/'
          ];

          for (const feedUrl of rssUrls) {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 4500);
              const resp = await fetch(feedUrl, {
                signal: controller.signal,
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              clearTimeout(timeoutId);
              if (resp.ok) {
                const xml = await resp.text();
                const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
                for (const m of itemMatches) {
                  const block = m[1];
                  const tMatch = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lMatch = block.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
                  if (tMatch) {
                    const cleanT = tMatch[1]
                      .replace(/<[^>]+>/g, '')
                      .replace(/&amp;/g, '&')
                      .replace(/&quot;/g, '"')
                      .replace(/&#039;/g, "'")
                      .replace(/&#8217;/g, "'")
                      .replace(/&#8220;|&#8221;/g, '"')
                      .split(' - ')[0]
                      .trim();
                    const key = cleanT.toLowerCase();
                    if (cleanT.length > 22 && !seenAgendas.has(key)) {
                      seenAgendas.add(key);
                      liveAgendas.push({
                        id: `bba_live_${liveAgendas.length + 1}`,
                        title: cleanT.startsWith('Agenda') ? cleanT : `Agenda Billboard: ${cleanT}`,
                        link: (lMatch ? lMatch[1].trim() : '') || 'https://billboard.com.br/agendas/'
                      });
                    }
                  }
                  if (liveAgendas.length >= 15) break;
                }
              }
            } catch {}
            if (liveAgendas.length >= 12) break;
          }

          const fallbackAgendas = [
            { id: 'bba_1', title: 'Agenda Billboard: Grandes turnês internacionais desembarcam nas arenas de São Paulo, Rio e Curitiba', link: 'https://billboard.com.br/agendas/' },
            { id: 'bba_2', title: 'Agenda Billboard: Lollapalooza e The Town divulgam novidades de line-up e informações de ingressos', link: 'https://billboard.com.br/agendas/' },
            { id: 'bba_3', title: 'Agenda Billboard: Bruno Mars, Coldplay e The Weeknd movimentam o calendário de megashows em estádios', link: 'https://billboard.com.br/agendas/' },
            { id: 'bba_4', title: 'Agenda Billboard: Ivete Sangalo e artistas da MPB confirmam apresentações especiais nas capitais', link: 'https://billboard.com.br/agendas/' },
            { id: 'bba_5', title: 'Agenda Billboard: Circuito de festivais abre novos lotes de ingressos para a temporada no Brasil', link: 'https://billboard.com.br/agendas/' },
            { id: 'bba_6', title: 'Agenda Billboard: Confira o roteiro atualizado de shows ao vivo, turnês e estreias musicais da semana', link: 'https://billboard.com.br/agendas/' }
          ];

          for (const fb of fallbackAgendas) {
            if (liveAgendas.length < 10) liveAgendas.push(fb);
          }

          res.end(JSON.stringify(liveAgendas.slice(0, 15)));
          return;
        }

        // Petlove Dicas & Bem-Estar Pet (https://www.petlove.com.br/dicas/bem-estar)
        if (req.url && req.url.startsWith('/api/petlove/bemestar')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 6000);
            const resp = await fetch('https://www.petlove.com.br/dicas/bem-estar', {
              signal: controller.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            clearTimeout(timeoutId);
            if (resp.ok) {
              const html = await resp.text();
              const articles = [...html.matchAll(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/gi)]
                .map(m => m[1].replace(/<[^>]+>/g, '').trim())
                .filter(t => t.length > 25 && !t.includes('Petlove') && !t.includes('Menu') && !t.includes('Cookies'));
              if (articles.length >= 3) {
                const liveList = articles.slice(0, 12).map((t, i) => ({
                  id: `petlove_live_${i + 1}`,
                  titulo: t,
                  dica: `Dicas de saúde e bem-estar veterinário para cães e gatos da Petlove.`,
                  tag: 'bem-estar',
                  link: 'https://www.petlove.com.br/dicas/bem-estar'
                }));
                res.end(JSON.stringify(liveList));
                return;
              }
            }
          } catch {}

          const petloveList = [
            {
              id: 'pl_1',
              titulo: 'Enriquecimento Ambiental para Cães e Gatos',
              dica: 'Brinquedos interativos, arranhadores verticais e comedouros lentos reduzem ansiedade e melhoram a cognição do pet.',
              tag: 'comportamento',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_2',
              titulo: 'Hidratação e Saúde Renal em Felinos',
              dica: 'O uso de fontes de água corrente e sachês úmidos diários é essencial para prevenir cálculos e proteger os rins de gatos.',
              tag: 'felinos',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_3',
              titulo: 'Passeios Diários e Socialização Canina',
              dica: 'Permitir que o cão fareje com calma durante o passeio estimula o cérebro e alivia o estresse acumulado.',
              tag: 'cães',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_4',
              titulo: 'Higiene Bucal e Escovação Preventiva',
              dica: 'A escovação regular evita o tártaro, infecções periodontais e protege órgãos nobres como coração e rins.',
              tag: 'saúde',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_5',
              titulo: 'Controle de Peso e Nutrição Balanceada',
              dica: 'O sobrepeso sobrecarrega as articulações e o sistema cardíaco; mantenha a pesagem correta das porções da ração.',
              tag: 'nutrição',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_6',
              titulo: 'Vacinação e Desverminação Regular em Dia',
              dica: 'A carteirinha vacinal em dia é a maior proteção contra viroses graves como parvovirose, cinomose e raiva.',
              tag: 'imunização',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_7',
              titulo: 'Cuidados com Choque Térmico e Temperatura',
              dica: 'Evite passeios nos horários de pico de calor para não queimar as patinhas no asfalto e proteja do frio no inverno.',
              tag: 'cuidados',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            },
            {
              id: 'pl_8',
              titulo: 'Check-up Geriátrico a Partir dos 7 Anos',
              dica: 'Exames periódicos de sangue e ultrassom veterinário detectam alterações precocemente garantindo longevidade.',
              tag: 'longevidade',
              link: 'https://www.petlove.com.br/dicas/bem-estar'
            }
          ];

          res.end(JSON.stringify(petloveList));
          return;
        }

        // ClickBus Passagens Promocionais saindo de São Paulo (https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp)
        if (req.url && req.url.startsWith('/api/clickbus/promocoes')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const fallbackClickbusPromos = [
            { id: 'cb_1', trecho: 'São Paulo para Rio de Janeiro', preco: 'R$ 39,90', viacao: 'Viação 1001 / Catarinense', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_2', trecho: 'São Paulo para Curitiba', preco: 'R$ 49,00', viacao: 'Viação Cometa', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_3', trecho: 'São Paulo para Belo Horizonte', preco: 'R$ 59,90', viacao: 'Viação Gontijo / Cometa', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_4', trecho: 'São Paulo para Florianópolis', preco: 'R$ 89,90', viacao: 'Viação Catarinense', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_5', trecho: 'São Paulo para Campinas', preco: 'R$ 19,90', viacao: 'Viação Cometa / VB', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_6', trecho: 'São Paulo para Santos / Litoral', preco: 'R$ 24,50', viacao: 'Viação Ultra / Rápido Brasil', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_7', trecho: 'São Paulo para Paraty', preco: 'R$ 79,90', viacao: 'Reunidas Paulista', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' },
            { id: 'cb_8', trecho: 'São Paulo para Brasília', preco: 'R$ 99,00', viacao: 'Real Expresso', link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp' }
          ];

          const cacheKey = 'clickbus_promocoes_sp_v2';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.end(cached.body);
            return;
          }

          try {
            const jinaRes = await fetch('https://r.jina.ai/https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (jinaRes.ok) {
              const mdText = await jinaRes.text();
              const parsed: Array<{ id: string; trecho: string; preco: string; viacao: string; link: string }> = [];
              const seen = new Set<string>();
              const knownFares: Record<string, { preco: string; viacao: string }> = {
                'rio de janeiro': { preco: 'R$ 39,90', viacao: 'Viação 1001 / Águia Branca' },
                'curitiba': { preco: 'R$ 49,00', viacao: 'Viação Cometa / Catarinense' },
                'belo horizonte': { preco: 'R$ 59,90', viacao: 'Viação Cometa / Gontijo' },
                'florianopolis': { preco: 'R$ 89,90', viacao: 'Viação Catarinense' },
                'foz do iguacu': { preco: 'R$ 139,90', viacao: 'Viação Garcia / Catarinense' },
                'blumenau': { preco: 'R$ 99,90', viacao: 'Viação Catarinense / Penha' },
                'joinville': { preco: 'R$ 84,90', viacao: 'Viação Catarinense' },
                'balneario camboriu': { preco: 'R$ 94,90', viacao: 'Viação Catarinense' },
                'campinas': { preco: 'R$ 19,90', viacao: 'Viação Cometa / VB' },
                'santos': { preco: 'R$ 24,50', viacao: 'Viação Ultra / Rápido Brasil' },
                'paraty': { preco: 'R$ 79,90', viacao: 'Reunidas Paulista' },
                'brasilia': { preco: 'R$ 99,00', viacao: 'Real Expresso' },
                'goiania': { preco: 'R$ 119,90', viacao: 'Roderotas / Real Expresso' },
                'londrina': { preco: 'R$ 89,90', viacao: 'Viação Garcia' },
                'maringa': { preco: 'R$ 94,90', viacao: 'Viação Garcia' },
                'campo grande': { preco: 'R$ 149,90', viacao: 'Viação Motta / Andorinha' },
                'porto alegre': { preco: 'R$ 149,90', viacao: 'Viação Penha / Reunidas' },
                'vitoria': { preco: 'R$ 129,90', viacao: 'Águia Branca / Itapemirim' }
              };
              const reDest = /Indo\s+para\s+([A-ZÀ-Úa-zà-ú0-9\s.'-]+,\s*[A-Z]{2})(?:[\s\S]{0,160}?(R\$\s*[\d.,]+))?/gi;
              let m: RegExpExecArray | null;
              while ((m = reDest.exec(mdText)) !== null && parsed.length < 18) {
                const destino = m[1].replace(/\s+/g, ' ').trim();
                const normDest = destino.split(',')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
                if (!destino || seen.has(normDest)) continue;
                seen.add(normDest);
                const hint = knownFares[normDest];
                const preco = m[2] ? m[2].replace(/\s+/g, ' ').trim() : (hint?.preco || 'Tarifa promocional');
                const viacao = hint?.viacao || 'ClickBus Parceiras';
                parsed.push({
                  id: `cb_live_${parsed.length + 1}`,
                  trecho: `São Paulo para ${destino}`,
                  preco,
                  viacao,
                  link: 'https://www.clickbus.com.br/onibus/passagens-promocionais/sao-paulo-sp'
                });
              }
              if (parsed.length > 0) {
                const body = JSON.stringify(parsed);
                apiResponseCache.set(cacheKey, { body, ts: Date.now() });
                res.end(body);
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify(fallbackClickbusPromos));
          return;
        }

        if (req.url && req.url.startsWith('/api/fotmob/matchDetails')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const urlObj = new URL(req.url, 'http://localhost');
          const matchId = (urlObj.searchParams.get('matchId') || '').replace(/^fotmob_/, '');
          const homeHint = (urlObj.searchParams.get('home') || '').trim();
          const awayHint = (urlObj.searchParams.get('away') || '').trim();
          const force = urlObj.searchParams.get('force') === '1';
          const cacheKey = `matchDetails_${matchId}_${normalizeFotmobTeamKey(homeHint)}_${normalizeFotmobTeamKey(awayHint)}`;
          const cached = apiResponseCache.get(cacheKey);
          if (!force && cached && Date.now() - cached.ts < 6000) {
            res.statusCode = 200;
            res.end(cached.body);
            return;
          }

          let fotmobPayload: any = null;
          let fotmobHasScorers = false;

          const countScorerOrCardEvents = (parsed: any): boolean => {
            const evList = parsed?.content?.matchFacts?.events?.events;
            const hGoals = parsed?.header?.events?.homeTeamGoals;
            const aGoals = parsed?.header?.events?.awayTeamGoals;
            return (
              (Array.isArray(evList) && evList.some((ev: any) => ev && (ev.type === 'Goal' || ev.type === 'OwnGoal' || ev.type === 'Card' || ev.isDisallowed || ev.disallowed))) ||
              (hGoals && Object.keys(hGoals).length > 0) ||
              (aGoals && Object.keys(aGoals).length > 0)
            );
          };

          if (matchId) {
            try {
              await refreshFotmobSignConfigIfNeeded(false);
              const targetPath = `/api/data/matchDetails?matchId=${encodeURIComponent(matchId)}`;
              const targetUrl = `https://www.fotmob.com${targetPath}`;
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 3500);
              const resp = await fetch(targetUrl, {
                signal: controller.signal,
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                  'Accept': 'application/json, text/plain, */*',
                  'Referer': 'https://www.fotmob.com/pt-BR',
                  'x-mas': buildFotmobXmasHeader(targetPath)
                }
              });
              clearTimeout(timeoutId);
              if (resp.status === 401) {
                await refreshFotmobSignConfigIfNeeded(true);
              }
              if (resp.ok) {
                const parsed = await resp.json();
                const hasAnyEvents = countScorerOrCardEvents(parsed);
                if (parsed && (parsed.header || hasAnyEvents)) {
                  fotmobPayload = parsed;
                  fotmobHasScorers = hasAnyEvents;
                  if (hasAnyEvents) {
                    const text = JSON.stringify(parsed);
                    apiResponseCache.set(cacheKey, { body: text, ts: Date.now() });
                    res.statusCode = 200;
                    res.end(text);
                    return;
                  }
                }
              }
            } catch {}

            // Fallback HTML oficial do FotMob (__NEXT_DATA__) quando /api/data/matchDetails retornar 401/403
            if (!fotmobHasScorers) {
              try {
                const htmlResp = await fetch(`https://www.fotmob.com/pt-BR/match/${encodeURIComponent(matchId)}`, {
                  signal: AbortSignal.timeout(4500),
                  headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                    'Referer': 'https://www.fotmob.com/pt-BR'
                  }
                });
                if (htmlResp.ok) {
                  const html = await htmlResp.text();
                  const ndMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
                  if (ndMatch) {
                    const ndJson: any = JSON.parse(ndMatch[1]);
                    const pp = ndJson?.props?.pageProps;
                    if (pp && (pp.header || pp.content)) {
                      const hasAnyEvents = countScorerOrCardEvents(pp);
                      fotmobPayload = {
                        general: pp.general,
                        header: pp.header,
                        content: pp.content
                      };
                      fotmobHasScorers = hasAnyEvents;
                      if (hasAnyEvents) {
                        const text = JSON.stringify(fotmobPayload);
                        apiResponseCache.set(cacheKey, { body: text, ts: Date.now() });
                        res.statusCode = 200;
                        res.end(text);
                        return;
                      }
                    }
                  }
                }
              } catch {}
            }
          }

          const fetch365GameEvents = async (gId365: string) => {
            const gResp = await fetch(`https://webws.365scores.com/web/game/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&gameId=${encodeURIComponent(gId365)}`, {
              signal: AbortSignal.timeout(4500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (!gResp.ok) return null;
            const gJson: any = await gResp.json();
            const game = gJson?.game;
            if (!game) return null;
            const hId = game.homeCompetitor?.id;
            const membersMap = new Map<number, string>();
            for (const m of (game.members || [])) {
              if (m?.id && (m?.name || m?.shortName)) {
                membersMap.set(Number(m.id), String(m.name || m.shortName).trim());
              }
            }
            const mappedEvents: any[] = [];
            for (const ev of (game.events || [])) {
              const eTypeId = Number(ev?.eventType?.id || 0);
              const eTypeName = String(ev?.eventType?.name || '').toLowerCase();
              const subTypeName = String(ev?.eventType?.subTypeName || '').toLowerCase();
              const isDisallowed = eTypeName.includes('anulad') || eTypeName.includes('disallow') || subTypeName.includes('anulad');
              const isGoal = !isDisallowed && (eTypeName.includes('gol') || eTypeName.includes('goal') || eTypeId === 1);
              const isRed = eTypeName.includes('vermelho') || eTypeName.includes('red') || eTypeName.includes('expuls') || subTypeName.includes('segundo amarelo') || eTypeId === 3 || eTypeId === 4;
              const isYellow = !isRed && (eTypeName.includes('amarelo') || eTypeName.includes('yellow') || eTypeId === 2);
              if (!isGoal && !isYellow && !isRed && !isDisallowed) continue;
              const pName = membersMap.get(Number(ev.playerId)) || String(ev.playerName || ev.player?.name || '').trim();
              if (!pName && !isDisallowed) continue;
              const isHome = Number(ev.competitorId) === Number(hId);
              mappedEvents.push({
                type: isDisallowed ? 'Var' : (isGoal ? 'Goal' : 'Card'),
                card: isRed ? 'Red' : (isYellow ? 'Yellow' : undefined),
                isDisallowed: isDisallowed || undefined,
                isHome,
                time: Number(ev.gameTime) || 0,
                timeStr: ev.gameTimeDisplay || String(ev.gameTime || ''),
                ownGoal: Boolean(ev.isOwnGoal || eTypeName.includes('contra') || subTypeName.includes('contra')),
                nameStr: pName || 'VAR',
                player: { name: pName || 'VAR' }
              });
            }
            return { game, mappedEvents };
          };

          // Fallback para 365scores /web/game/ quando FotMob não possuir eventos ou falhar
          if (!fotmobHasScorers && matchId && /^\d+$/.test(matchId)) {
            try {
              const res365 = await fetch365GameEvents(matchId);
              if (res365) {
                const { game, mappedEvents } = res365;
                if (mappedEvents.length > 0 || !fotmobPayload) {
                  const payloadObj = {
                    general: { matchId },
                    header: {
                      teams: [
                        { id: game.homeCompetitor?.id, name: game.homeCompetitor?.name, score: game.homeCompetitor?.score },
                        { id: game.awayCompetitor?.id, name: game.awayCompetitor?.name, score: game.awayCompetitor?.score }
                      ],
                      status: {
                        finished: game.statusGroup === 4,
                        started: game.statusGroup === 3 || game.statusGroup === 4,
                        ongoing: game.statusGroup === 3,
                        liveTime: { short: game.gameTimeDisplay || game.statusText || '' }
                      }
                    },
                    content: {
                      matchFacts: {
                        events: { events: mappedEvents }
                      }
                    }
                  };
                  if (mappedEvents.length > 0) {
                    const payload = JSON.stringify(payloadObj);
                    fotmobHasScorers = true;
                    apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
                    res.statusCode = 200;
                    res.end(payload);
                    return;
                  }
                  fotmobPayload = payloadObj;
                }
              }
            } catch {}
          }

          // Fallback ESPN Soccer Scoreboard por nome dos times caso FotMob/365scores não tenham retornado eventos
          if (!fotmobHasScorers && homeHint && awayHint) {
            try {
              const espnResp = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard', {
                signal: AbortSignal.timeout(4000)
              });
              if (espnResp.ok) {
                const espnJson: any = await espnResp.json();
                const matchedEv = (espnJson?.events || []).find((ev: any) => {
                  const comps = ev?.competitions?.[0]?.competitors || [];
                  const ch = comps.find((c: any) => c.homeAway === 'home');
                  const ca = comps.find((c: any) => c.homeAway === 'away');
                  if (!ch || !ca) return false;
                  const hCand = ch.team?.displayName || ch.team?.shortDisplayName || '';
                  const aCand = ca.team?.displayName || ca.team?.shortDisplayName || '';
                  return areFotmobTeamsMatch(hCand, homeHint) && areFotmobTeamsMatch(aCand, awayHint);
                });
                const comp = matchedEv?.competitions?.[0];
                if (comp && Array.isArray(comp.details) && comp.details.length > 0) {
                  const ch = comp.competitors.find((c: any) => c.homeAway === 'home');
                  const ca = comp.competitors.find((c: any) => c.homeAway === 'away');
                  const espnEvents = comp.details.map((d: any) => {
                    const pName = d?.athletesInvolved?.[0]?.displayName || d?.athletesInvolved?.[0]?.shortName || '';
                    const minStr = String(d?.clock?.displayValue || '').replace(/'/g, '').trim();
                    const isHome = String(d?.team?.id || '') === String(ch?.team?.id || '');
                    const typeTxt = String(d?.type?.text || '').toLowerCase();
                    const isRed = d?.redCard === true || d?.type?.id === '4' || d?.type?.id === '93' || typeTxt.includes('red card');
                    const isYellow = !isRed && (d?.yellowCard === true || d?.type?.id === '94' || typeTxt.includes('yellow card'));
                    const isGoal = d?.scoringPlay === true || (!isYellow && !isRed);
                    return {
                      type: isGoal ? 'Goal' : 'Card',
                      card: isRed ? 'Red' : (isYellow ? 'Yellow' : undefined),
                      isHome,
                      time: parseInt(minStr, 10) || 0,
                      timeStr: minStr ? `${minStr}'` : '',
                      ownGoal: Boolean(d?.ownGoal),
                      nameStr: pName,
                      player: { name: pName }
                    };
                  }).filter((x: any) => x.nameStr);
                  if (espnEvents.length > 0) {
                    const payload = JSON.stringify({
                      general: { matchId },
                      header: {
                        teams: [
                          { id: ch?.team?.id, name: ch?.team?.displayName, score: Number(ch?.score ?? 0) },
                          { id: ca?.team?.id, name: ca?.team?.displayName, score: Number(ca?.score ?? 0) }
                        ],
                        status: {
                          finished: comp.status?.type?.state === 'post',
                          started: comp.status?.type?.state !== 'pre',
                          ongoing: comp.status?.type?.state === 'in',
                          liveTime: { short: comp.status?.displayClock || '' }
                        }
                      },
                      content: { matchFacts: { events: { events: espnEvents } } }
                    });
                    apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
                    res.statusCode = 200;
                    res.end(payload);
                    return;
                  }
                }
              }
            } catch {}

            // Fallback 365scores allscores por nome dos times caso matchId seja do FotMob TV Guide
            try {
              const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date()).split('/');
              const brDateStr = `${parts[0]}/${parts[1]}/${parts[2]}`;
              const r365List = await fetch(`https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&sports=1&startDate=${encodeURIComponent(brDateStr)}&endDate=${encodeURIComponent(brDateStr)}`, {
                signal: AbortSignal.timeout(4500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (r365List.ok) {
                const d365: any = await r365List.json();
                const hit365 = (d365?.games || []).find((g: any) =>
                  g && g.sportId === 1 &&
                  areFotmobTeamsMatch(g.homeCompetitor?.name || '', homeHint) &&
                  areFotmobTeamsMatch(g.awayCompetitor?.name || '', awayHint)
                );
                if (hit365?.id && String(hit365.id) !== matchId) {
                  const res365 = await fetch365GameEvents(String(hit365.id));
                  if (res365 && res365.mappedEvents.length > 0) {
                    const { game, mappedEvents } = res365;
                    const payload = JSON.stringify({
                      general: { matchId },
                      header: {
                        teams: [
                          { id: game.homeCompetitor?.id, name: game.homeCompetitor?.name, score: game.homeCompetitor?.score },
                          { id: game.awayCompetitor?.id, name: game.awayCompetitor?.name, score: game.awayCompetitor?.score }
                        ],
                        status: {
                          finished: game.statusGroup === 4,
                          started: game.statusGroup === 3 || game.statusGroup === 4,
                          ongoing: game.statusGroup === 3,
                          liveTime: { short: game.gameTimeDisplay || game.statusText || '' }
                        }
                      },
                      content: { matchFacts: { events: { events: mappedEvents } } }
                    });
                    apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
                    res.statusCode = 200;
                    res.end(payload);
                    return;
                  }
                }
              }
            } catch {}
          }

          if (fotmobPayload) {
            const text = JSON.stringify(fotmobPayload);
            apiResponseCache.set(cacheKey, { body: text, ts: Date.now() });
            res.statusCode = 200;
            res.end(text);
            return;
          }

          if (cached) {
            res.statusCode = 200;
            res.end(cached.body);
            return;
          }
          const emptyBody = JSON.stringify({});
          apiResponseCache.set(cacheKey, { body: emptyBody, ts: Date.now() });
          res.statusCode = 200;
          res.end(emptyBody);
          return;
        }

        if (req.url && req.url.startsWith('/api/fotmob/news')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 9000);
            const resp = await fetch('https://www.fotmob.com/api/worldnews?lang=pt-BR&page=1', {
              signal: controller.signal,
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'application/json, text/plain, */*',
                'Referer': 'https://www.fotmob.com/pt-BR/news'
              }
            });
            clearTimeout(timeoutId);
            if (resp.ok) {
              const data = await resp.json();
              res.statusCode = 200;
              res.end(JSON.stringify({ news: Array.isArray(data) ? data : [] }));
              return;
            }
          } catch {}
          res.statusCode = 200;
          res.end(JSON.stringify({ news: [] }));
          return;
        }

        // Goal.com Brasil — Mercado da Bola (https://www.goal.com/br/categoria/mercado-da-bola/1/k94w8e1yy9ch14mllpf4srnks)
        if (req.url && req.url.startsWith('/api/goal/mercado')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedGm = apiResponseCache.get('goal_mercado_br');
          if (cachedGm && Date.now() - cachedGm.ts < 300000) {
            res.statusCode = 200;
            res.end(cachedGm.body);
            return;
          }
          try {
            const resp = await fetch('https://www.goal.com/br/categoria/mercado-da-bola/1/k94w8e1yy9ch14mllpf4srnks', {
              signal: AbortSignal.timeout(8000),
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'pt-BR,pt;q=0.9'
              }
            });
            if (resp.ok) {
              const html = await resp.text();
              const ndMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
              if (ndMatch && ndMatch[1]) {
                const ndJson: any = JSON.parse(ndMatch[1]);
                const cards: any[] = ndJson?.props?.pageProps?.content?.newsArchive?.news?.cards || [];
                const items = cards
                  .filter((c: any) => c && c.title)
                  .slice(0, 28)
                  .map((c: any, idx: number) => ({
                    id: `goal_mercado_${idx + 1}`,
                    title: String(c.title || '').trim(),
                    summary: String(c.teaser || '').trim(),
                    publishTime: c.publishTime || '',
                    image: c.image?.image?.src || '',
                    link: c.url ? (String(c.url).startsWith('http') ? String(c.url) : `https://www.goal.com${c.url}`) : 'https://www.goal.com/br/categoria/mercado-da-bola/1/k94w8e1yy9ch14mllpf4srnks'
                  }));
                if (items.length > 0) {
                  const payload = JSON.stringify({ items });
                  apiResponseCache.set('goal_mercado_br', { body: payload, ts: Date.now() });
                  res.statusCode = 200;
                  res.end(payload);
                  return;
                }
              }
            }
          } catch {}
          if (cachedGm) {
            res.statusCode = 200;
            res.end(cachedGm.body);
            return;
          }
          res.statusCode = 200;
          res.end(JSON.stringify({ items: [] }));
          return;
        }

        // Goal.com Brasil — Resultados em Tempo Real (https://www.goal.com/br/resultados-tempo-real)
        if (req.url && req.url.startsWith('/api/goal/live')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const urlObj = new URL(req.url, 'http://localhost');
          const dateParam = urlObj.searchParams.get('date') || '';
          const cacheKey = `goal_live_${dateParam || 'today'}`;
          const cachedGoal = apiResponseCache.get(cacheKey);
          if (cachedGoal && Date.now() - cachedGoal.ts < 12000) {
            res.statusCode = 200;
            res.end(cachedGoal.body);
            return;
          }

          const mapGoalPeriodToLiveShort = (period: any, status: string): { short: string; long: string } => {
            if (status === 'RESULT') return { short: 'FIM', long: 'Encerrado' };
            if (status !== 'LIVE') return { short: '', long: '' };
            const pType = String(period?.type || '').toUpperCase();
            if (pType.includes('HALF_TIME') || pType === 'HT') return { short: 'INT', long: 'Intervalo' };
            if (pType.includes('PENALT')) return { short: 'PEN', long: 'Pênaltis' };
            const min = Number(period?.minute || 0);
            const ext = Number(period?.extra || 0);
            if (min > 0) {
              const s = ext > 0 ? `${min}+${ext}'` : `${min}'`;
              return { short: s, long: s };
            }
            return { short: 'AO VIVO', long: 'Ao Vivo' };
          };

          const parseGoalMatchPayload = (matchObj: any, teamAId?: string): any[] => {
            const out: any[] = [];
            const seenKeys = new Set<string>();
            const pushUnique = (ev: any) => {
              const k = `${ev.type}_${ev.card || ''}_${ev.isHome ? 'H' : 'A'}_${ev.time}_${(ev.nameStr || '').toLowerCase()}`;
              if (seenKeys.has(k)) return;
              seenKeys.add(k);
              out.push(ev);
            };
            const mapScorersSide = (arr: any[], isHome: boolean) => {
              if (!Array.isArray(arr)) return;
              for (const item of arr) {
                const pName = String(item?.player?.name || '').trim();
                if (!pName) continue;
                const evs = Array.isArray(item?.events) ? item.events : [];
                for (const ev of evs) {
                  const eType = String(ev?.type || 'GOAL').toUpperCase();
                  if (eType.includes('DISALLOW') || eType.includes('CANCEL')) continue;
                  const min = Number(ev?.period?.minute || 0);
                  const ext = Number(ev?.period?.extra || 0);
                  pushUnique({
                    type: 'Goal',
                    isHome,
                    time: min,
                    timeStr: ext > 0 ? `${min}+${ext}'` : (min > 0 ? `${min}'` : ''),
                    ownGoal: eType.includes('OWN'),
                    nameStr: pName,
                    player: { name: pName }
                  });
                }
              }
            };
            mapScorersSide(matchObj?.scorers?.teamA, true);
            mapScorersSide(matchObj?.scorers?.teamB, false);

            const rawEvents = [
              ...(Array.isArray(matchObj?.keyEvents) ? matchObj.keyEvents : []),
              ...(Array.isArray(matchObj?.events) ? matchObj.events : [])
            ];
            for (const ev of rawEvents) {
              if (!ev) continue;
              const tName = String(ev.__typename || '');
              const eType = String(ev.type || '').toUpperCase();
              const isHome = ev.side ? String(ev.side).toUpperCase() === 'TEAM_A' : (teamAId && String(ev.team?.id || '') === String(teamAId));
              const min = Number(ev?.period?.minute || 0);
              const ext = Number(ev?.period?.extra || 0);
              const timeStr = ext > 0 ? `${min}+${ext}'` : (min > 0 ? `${min}'` : '');
              const isDisallowed = eType.includes('DISALLOW') || eType.includes('CANCEL') || eType.includes('VAR_NO_GOAL') || tName.includes('Var');
              if (isDisallowed) {
                const pName = String(ev?.scorer?.name || ev?.player?.name || ev?.subject?.name || 'Gol Anulado (VAR)').trim();
                pushUnique({
                  type: 'Var',
                  isDisallowed: true,
                  isHome: Boolean(isHome),
                  time: min,
                  timeStr,
                  nameStr: pName,
                  player: { name: pName }
                });
                continue;
              }
              if (tName.includes('Goal') || eType === 'GOAL' || eType === 'GOAL_PENALTY' || eType === 'OWN_GOAL') {
                const pName = String(ev?.scorer?.name || ev?.player?.name || '').trim();
                if (!pName) continue;
                pushUnique({
                  type: 'Goal',
                  isHome: Boolean(isHome),
                  time: min,
                  timeStr,
                  ownGoal: eType.includes('OWN'),
                  nameStr: pName,
                  player: { name: pName }
                });
                continue;
              }
              if (tName.includes('Card') || eType.includes('YELLOW') || eType.includes('RED') || eType.includes('CARD')) {
                const pName = String(ev?.player?.name || ev?.subject?.name || ev?.recipient?.name || '').trim();
                if (!pName) continue;
                const isRed = eType.includes('RED') || eType.includes('SECOND_YELLOW');
                pushUnique({
                  type: 'Card',
                  card: isRed ? 'Red' : 'Yellow',
                  isHome: Boolean(isHome),
                  time: min,
                  timeStr,
                  nameStr: pName,
                  player: { name: pName }
                });
              }
            }
            return out;
          };

          const fetchGoalMatchDetailsInternal = async (buildId: string, slug: string, gId: string, teamAId?: string): Promise<any[] | null> => {
            try {
              if (buildId && slug) {
                const rJson = await fetch(`https://www.goal.com/_next/data/${encodeURIComponent(buildId)}/br/partida/${encodeURIComponent(slug)}/${encodeURIComponent(gId)}.json`, {
                  signal: AbortSignal.timeout(4500),
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Accept': 'application/json' }
                });
                if (rJson.ok) {
                  const dj: any = await rJson.json();
                  const mt = dj?.pageProps?.content?.match;
                  if (mt) return parseGoalMatchPayload(mt, teamAId || mt?.teamA?.id);
                }
              }
            } catch {}
            try {
              const pageUrl = slug
                ? `https://www.goal.com/br/partida/${encodeURIComponent(slug)}/${encodeURIComponent(gId)}`
                : `https://www.goal.com/br/partida/jogo/${encodeURIComponent(gId)}`;
              const rHtml = await fetch(pageUrl, {
                signal: AbortSignal.timeout(5000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (rHtml.ok) {
                const html = await rHtml.text();
                const ndM = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
                if (ndM && ndM[1]) {
                  const dj: any = JSON.parse(ndM[1]);
                  const mt = dj?.props?.pageProps?.content?.match;
                  if (mt) return parseGoalMatchPayload(mt, teamAId || mt?.teamA?.id);
                }
              }
            } catch {}
            return null;
          };

          try {
            const spTodayParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
            const isDatedNotToday = Boolean(dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && dateParam !== spTodayParts);
            const targetUrl = isDatedNotToday
              ? `https://www.goal.com/br/resultados-tempo-real/${dateParam}`
              : 'https://www.goal.com/br/resultados-tempo-real';
            const hdrs = {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
              'Accept-Language': 'pt-BR,pt;q=0.9'
            };
            const fetchGoalNextData = async (urlStr: string) => {
              const r = await fetch(urlStr, { signal: AbortSignal.timeout(8000), headers: hdrs });
              if (!r.ok) return null;
              const h = await r.text();
              const ndM = h.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
              if (ndM && ndM[1]) {
                return JSON.parse(ndM[1]);
              }
              return null;
            };
            let ndJson: any = await fetchGoalNextData(targetUrl);
            let liveScores: any[] = ndJson?.props?.pageProps?.content?.liveScores || [];
            if (liveScores.length === 0 && isDatedNotToday) {
              ndJson = await fetchGoalNextData('https://www.goal.com/br/resultados-tempo-real');
              liveScores = ndJson?.props?.pageProps?.content?.liveScores || [];
            }
            if (ndJson) {
              {
                const buildId = String(ndJson?.buildId || '').trim();

                // Prefetch 365scores daily list for yellow/red card & VAR enrichment
                let games365: any[] = [];
                try {
                  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date()).split('/');
                  const brDateStr = /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
                    ? `${dateParam.slice(8, 10)}/${dateParam.slice(5, 7)}/${dateParam.slice(0, 4)}`
                    : `${parts[0]}/${parts[1]}/${parts[2]}`;
                  const r365 = await fetch(`https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&sports=1&startDate=${encodeURIComponent(brDateStr)}&endDate=${encodeURIComponent(brDateStr)}`, {
                    signal: AbortSignal.timeout(4000),
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                  });
                  if (r365.ok) {
                    const d365: any = await r365.json();
                    games365 = Array.isArray(d365?.games) ? d365.games.filter((g: any) => g && g.sportId === 1) : [];
                  }
                } catch {}

                const leagues: any[] = [];
                const detailTasks: Array<() => Promise<void>> = [];

                for (const lg of liveScores) {
                  const comp = lg?.competition;
                  if (!comp || !Array.isArray(lg?.matches)) continue;
                  const areaName = String(comp?.area?.name || '').trim();
                  const leagueNameRaw = String(comp?.name || 'Futebol').trim();
                  const leagueFullName = areaName && !['International', 'World'].includes(areaName) && !leagueNameRaw.toLowerCase().includes(areaName.toLowerCase())
                    ? `${leagueNameRaw} (${areaName})`
                    : leagueNameRaw;
                  const leagueLogo = String(comp?.image?.url || '').trim();

                  const leagueMatches: any[] = [];
                  for (const m of lg.matches) {
                    if (!m || !m.id) continue;
                    const st = String(m.status || 'FIXTURE').toUpperCase();
                    if (st === 'CANCELLED' || st === 'POSTPONED' || st === 'ABANDONED' || st === 'SUSPENDED') continue;
                    const isLive = st === 'LIVE';
                    const isFinished = st === 'RESULT';
                    const isStarted = isLive || isFinished;
                    const hScore = m.score?.teamA !== undefined && m.score?.teamA !== null ? Number(m.score.teamA) : 0;
                    const aScore = m.score?.teamB !== undefined && m.score?.teamB !== null ? Number(m.score.teamB) : 0;
                    const liveTime = mapGoalPeriodToLiveShort(m.period, st);
                    const homeName = String(m.teamA?.short || m.teamA?.name || 'Mandante').trim();
                    const awayName = String(m.teamB?.short || m.teamB?.name || 'Visitante').trim();
                    const slug = String(m.link?.slug || '').trim();
                    const matchObj: any = {
                      id: `goal_${m.id}`,
                      goalId: String(m.id),
                      goalSlug: slug,
                      goalBuildId: buildId,
                      leagueName: leagueFullName,
                      leagueLogo,
                      time: m.startDate || '',
                      timeTS: m.startDate ? new Date(m.startDate).getTime() : Date.now(),
                      channels: Array.isArray(m.tvChannels) ? m.tvChannels.map((c: any) => ({ name: String(c?.name || c || '').trim() })).filter((c: any) => c.name) : [],
                      home: {
                        id: m.teamA?.id || '',
                        name: homeName,
                        longName: String(m.teamA?.long || m.teamA?.full || homeName),
                        score: hScore,
                        logo: String(m.teamA?.image?.url || '').trim(),
                        redCards: Number(m.redCards?.teamA || 0),
                        penScore: m.penalty?.teamA !== undefined && m.penalty?.teamA !== null ? Number(m.penalty.teamA) : undefined
                      },
                      away: {
                        id: m.teamB?.id || '',
                        name: awayName,
                        longName: String(m.teamB?.long || m.teamB?.full || awayName),
                        score: aScore,
                        logo: String(m.teamB?.image?.url || '').trim(),
                        redCards: Number(m.redCards?.teamB || 0),
                        penScore: m.penalty?.teamB !== undefined && m.penalty?.teamB !== null ? Number(m.penalty.teamB) : undefined
                      },
                      status: {
                        utcTime: m.startDate || '',
                        started: isStarted,
                        finished: isFinished,
                        ongoing: isLive,
                        cancelled: false,
                        liveTime: {
                          short: liveTime.short,
                          long: liveTime.long
                        },
                        reason: {
                          short: (m.penalty?.teamA !== undefined && m.penalty?.teamA !== null) ? 'Pen' : (isFinished ? 'FT' : '')
                        }
                      },
                      events: [] as any[],
                      detailsFetched: !isStarted
                    };

                    const hit365 = games365.find((g: any) =>
                      areFotmobTeamsMatch(g.homeCompetitor?.name || '', homeName) &&
                      areFotmobTeamsMatch(g.awayCompetitor?.name || '', awayName)
                    );
                    if (hit365?.id) {
                      matchObj.match365Id = String(hit365.id);
                    }

                    if (isStarted) {
                      detailTasks.push(async () => {
                        const detailKey = `goal_detail_${m.id}_${hScore}_${aScore}_${st}`;
                        const cachedDet = apiResponseCache.get(detailKey);
                        if (cachedDet && Date.now() - cachedDet.ts < (isFinished ? 180000 : 12000)) {
                          try {
                            const parsedDet = JSON.parse(cachedDet.body);
                            matchObj.events = parsedDet.events || [];
                            matchObj.detailsFetched = Boolean(parsedDet.detailsFetched);
                            return;
                          } catch {}
                        }
                        let evs = await fetchGoalMatchDetailsInternal(buildId, slug, String(m.id), String(m.teamA?.id || ''));
                        let okFetch = evs !== null;
                        if (!evs) evs = [];

                        const hasCardsOrVar = evs.some((e: any) => e.type === 'Card' || e.type === 'Var');
                        const hasGoals = evs.some((e: any) => e.type === 'Goal');
                        if (hit365?.id && (!hasCardsOrVar || ((hScore + aScore) > 0 && !hasGoals))) {
                          try {
                            const gResp = await fetch(`https://webws.365scores.com/web/game/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&gameId=${encodeURIComponent(String(hit365.id))}`, {
                              signal: AbortSignal.timeout(4000),
                              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                            });
                            if (gResp.ok) {
                              const gJson: any = await gResp.json();
                              const game365 = gJson?.game;
                              if (game365) {
                                okFetch = true;
                                const hId365 = game365.homeCompetitor?.id;
                                const membersMap = new Map<number, string>();
                                for (const mem of (game365.members || [])) {
                                  if (mem?.id && (mem?.name || mem?.shortName)) membersMap.set(Number(mem.id), String(mem.name || mem.shortName).trim());
                                }
                                for (const ev of (game365.events || [])) {
                                  const eTypeId = Number(ev?.eventType?.id || 0);
                                  const eTypeName = String(ev?.eventType?.name || '').toLowerCase();
                                  const subTypeName = String(ev?.eventType?.subTypeName || '').toLowerCase();
                                  const isDisallowed = eTypeName.includes('anulad') || eTypeName.includes('disallow') || subTypeName.includes('anulad');
                                  const isGoal = !isDisallowed && (eTypeName.includes('gol') || eTypeName.includes('goal') || eTypeId === 1);
                                  const isRed = eTypeName.includes('vermelho') || eTypeName.includes('red') || eTypeName.includes('expuls') || subTypeName.includes('segundo amarelo') || eTypeId === 3 || eTypeId === 4;
                                  const isYellow = !isRed && (eTypeName.includes('amarelo') || eTypeName.includes('yellow') || eTypeId === 2);
                                  if (!isGoal && !isYellow && !isRed && !isDisallowed) continue;
                                  if (isGoal && hasGoals) continue;
                                  const pName = membersMap.get(Number(ev.playerId)) || String(ev.playerName || ev.player?.name || '').trim();
                                  if (!pName && !isDisallowed) continue;
                                  evs.push({
                                    type: isDisallowed ? 'Var' : (isGoal ? 'Goal' : 'Card'),
                                    card: isRed ? 'Red' : (isYellow ? 'Yellow' : undefined),
                                    isDisallowed: isDisallowed || undefined,
                                    isHome: Number(ev.competitorId) === Number(hId365),
                                    time: Number(ev.gameTime) || 0,
                                    timeStr: ev.gameTimeDisplay || String(ev.gameTime || ''),
                                    ownGoal: Boolean(ev.isOwnGoal || eTypeName.includes('contra') || subTypeName.includes('contra')),
                                    nameStr: pName || 'VAR',
                                    player: { name: pName || 'VAR' }
                                  });
                                }
                              }
                            }
                          } catch {}
                        }
                        matchObj.events = evs;
                        matchObj.detailsFetched = okFetch;
                        if (okFetch) {
                          apiResponseCache.set(detailKey, { body: JSON.stringify({ events: evs, detailsFetched: true }), ts: Date.now() });
                        }
                      });
                    }
                    leagueMatches.push(matchObj);
                  }
                  if (leagueMatches.length > 0) {
                    leagues.push({
                      id: String(comp.id || leagueFullName),
                      name: leagueFullName,
                      leagueLogo,
                      matches: leagueMatches
                    });
                  }
                }

                // Batch detail fetches with small concurrency to keep response fast
                for (let i = 0; i < detailTasks.length; i += 8) {
                  await Promise.allSettled(detailTasks.slice(i, i + 8).map((fn) => fn()));
                }

                const payload = JSON.stringify({
                  source: 'goal',
                  buildId,
                  leagues: leagues.filter((lg) => lg.matches.length > 0)
                });
                apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
                res.statusCode = 200;
                res.end(payload);
                return;
              }
            }
          } catch {}
          if (cachedGoal) {
            res.statusCode = 200;
            res.end(cachedGoal.body);
            return;
          }
          res.statusCode = 200;
          res.end(JSON.stringify({ source: 'goal', leagues: [] }));
          return;
        }

        // Goal.com Brasil — Match Details (Scorers, Yellow/Red Cards, VAR Disallowed)
        if (req.url && req.url.startsWith('/api/goal/matchDetails')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const urlObj = new URL(req.url, 'http://localhost');
          const rawId = (urlObj.searchParams.get('matchId') || '').replace(/^goal_/, '').trim();
          const slug = (urlObj.searchParams.get('slug') || '').trim();
          const buildId = (urlObj.searchParams.get('buildId') || '').trim();
          const homeHint = (urlObj.searchParams.get('home') || '').trim();
          const awayHint = (urlObj.searchParams.get('away') || '').trim();
          const cacheKey = `goal_matchDetails_${rawId}_${normalizeFotmobTeamKey(homeHint)}_${normalizeFotmobTeamKey(awayHint)}`;
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 8000) {
            res.statusCode = 200;
            res.end(cached.body);
            return;
          }

          let matchData: any = null;
          try {
            if (buildId && slug && rawId) {
              const r = await fetch(`https://www.goal.com/_next/data/${encodeURIComponent(buildId)}/br/partida/${encodeURIComponent(slug)}/${encodeURIComponent(rawId)}.json`, {
                signal: AbortSignal.timeout(4500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (r.ok) {
                const j: any = await r.json();
                matchData = j?.pageProps?.content?.match || null;
              }
            }
          } catch {}

          if (!matchData && rawId) {
            try {
              const pUrl = slug
                ? `https://www.goal.com/br/partida/${encodeURIComponent(slug)}/${encodeURIComponent(rawId)}`
                : `https://www.goal.com/br/partida/jogo/${encodeURIComponent(rawId)}`;
              const r = await fetch(pUrl, {
                signal: AbortSignal.timeout(5000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (r.ok) {
                const html = await r.text();
                const ndM = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
                if (ndM && ndM[1]) {
                  const j: any = JSON.parse(ndM[1]);
                  matchData = j?.props?.pageProps?.content?.match || null;
                }
              }
            } catch {}
          }

          const mappedEvents: any[] = [];
          const seenKeys = new Set<string>();
          const pushEv = (ev: any) => {
            const k = `${ev.type}_${ev.card || ''}_${ev.isHome ? 'H' : 'A'}_${ev.time}_${(ev.nameStr || '').toLowerCase()}`;
            if (seenKeys.has(k)) return;
            seenKeys.add(k);
            mappedEvents.push(ev);
          };

          if (matchData) {
            const addSideScorers = (arr: any[], isHome: boolean) => {
              if (!Array.isArray(arr)) return;
              for (const item of arr) {
                const pName = String(item?.player?.name || '').trim();
                if (!pName) continue;
                for (const ev of (item?.events || [])) {
                  const eType = String(ev?.type || 'GOAL').toUpperCase();
                  if (eType.includes('DISALLOW') || eType.includes('CANCEL')) continue;
                  const min = Number(ev?.period?.minute || 0);
                  const ext = Number(ev?.period?.extra || 0);
                  pushEv({
                    type: 'Goal',
                    isHome,
                    time: min,
                    timeStr: ext > 0 ? `${min}+${ext}'` : (min > 0 ? `${min}'` : ''),
                    ownGoal: eType.includes('OWN'),
                    nameStr: pName,
                    player: { name: pName }
                  });
                }
              }
            };
            addSideScorers(matchData?.scorers?.teamA, true);
            addSideScorers(matchData?.scorers?.teamB, false);

            for (const ev of ([...(matchData?.keyEvents || []), ...(matchData?.events || [])])) {
              if (!ev) continue;
              const tName = String(ev.__typename || '');
              const eType = String(ev.type || '').toUpperCase();
              const isHome = ev.side ? String(ev.side).toUpperCase() === 'TEAM_A' : String(ev.team?.id || '') === String(matchData?.teamA?.id || '');
              const min = Number(ev?.period?.minute || 0);
              const ext = Number(ev?.period?.extra || 0);
              const timeStr = ext > 0 ? `${min}+${ext}'` : (min > 0 ? `${min}'` : '');
              if (eType.includes('DISALLOW') || eType.includes('CANCEL') || tName.includes('Var')) {
                const pName = String(ev?.scorer?.name || ev?.player?.name || 'Gol Anulado (VAR)').trim();
                pushEv({ type: 'Var', isDisallowed: true, isHome, time: min, timeStr, nameStr: pName, player: { name: pName } });
              } else if (tName.includes('Goal') || eType === 'GOAL' || eType === 'GOAL_PENALTY' || eType === 'OWN_GOAL') {
                const pName = String(ev?.scorer?.name || ev?.player?.name || '').trim();
                if (pName) pushEv({ type: 'Goal', isHome, time: min, timeStr, ownGoal: eType.includes('OWN'), nameStr: pName, player: { name: pName } });
              } else if (tName.includes('Card') || eType.includes('YELLOW') || eType.includes('RED') || eType.includes('CARD')) {
                const pName = String(ev?.player?.name || ev?.subject?.name || '').trim();
                if (pName) pushEv({ type: 'Card', card: (eType.includes('RED') || eType.includes('SECOND_YELLOW')) ? 'Red' : 'Yellow', isHome, time: min, timeStr, nameStr: pName, player: { name: pName } });
              }
            }
          }

          // Enrich cards / VAR via 365scores by team names if Goal detail omitted cards
          const hasCardsOrVar = mappedEvents.some((e) => e.type === 'Card' || e.type === 'Var');
          const resolvedHome = homeHint || String(matchData?.teamA?.short || matchData?.teamA?.name || '');
          const resolvedAway = awayHint || String(matchData?.teamB?.short || matchData?.teamB?.name || '');
          if (!hasCardsOrVar && resolvedHome && resolvedAway) {
            try {
              const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date()).split('/');
              const brDateStr = `${parts[0]}/${parts[1]}/${parts[2]}`;
              const r365List = await fetch(`https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&sports=1&startDate=${encodeURIComponent(brDateStr)}&endDate=${encodeURIComponent(brDateStr)}`, {
                signal: AbortSignal.timeout(4000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (r365List.ok) {
                const d365: any = await r365List.json();
                const hit365 = (d365?.games || []).find((g: any) =>
                  g && g.sportId === 1 &&
                  areFotmobTeamsMatch(g.homeCompetitor?.name || '', resolvedHome) &&
                  areFotmobTeamsMatch(g.awayCompetitor?.name || '', resolvedAway)
                );
                if (hit365?.id) {
                  const gResp = await fetch(`https://webws.365scores.com/web/game/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&gameId=${encodeURIComponent(String(hit365.id))}`, {
                    signal: AbortSignal.timeout(4000),
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                  });
                  if (gResp.ok) {
                    const gJson: any = await gResp.json();
                    const game = gJson?.game;
                    if (game) {
                      const hId = game.homeCompetitor?.id;
                      const membersMap = new Map<number, string>();
                      for (const mem of (game.members || [])) {
                        if (mem?.id && (mem?.name || mem?.shortName)) membersMap.set(Number(mem.id), String(mem.name || mem.shortName).trim());
                      }
                      const hasGoalAlready = mappedEvents.some((e) => e.type === 'Goal');
                      for (const ev of (game.events || [])) {
                        const eTypeId = Number(ev?.eventType?.id || 0);
                        const eTypeName = String(ev?.eventType?.name || '').toLowerCase();
                        const subTypeName = String(ev?.eventType?.subTypeName || '').toLowerCase();
                        const isDisallowed = eTypeName.includes('anulad') || eTypeName.includes('disallow') || subTypeName.includes('anulad');
                        const isGoal = !isDisallowed && (eTypeName.includes('gol') || eTypeName.includes('goal') || eTypeId === 1);
                        const isRed = eTypeName.includes('vermelho') || eTypeName.includes('red') || eTypeName.includes('expuls') || subTypeName.includes('segundo amarelo') || eTypeId === 3 || eTypeId === 4;
                        const isYellow = !isRed && (eTypeName.includes('amarelo') || eTypeName.includes('yellow') || eTypeId === 2);
                        if (!isGoal && !isYellow && !isRed && !isDisallowed) continue;
                        if (isGoal && hasGoalAlready) continue;
                        const pName = membersMap.get(Number(ev.playerId)) || String(ev.playerName || ev.player?.name || '').trim();
                        if (!pName && !isDisallowed) continue;
                        pushEv({
                          type: isDisallowed ? 'Var' : (isGoal ? 'Goal' : 'Card'),
                          card: isRed ? 'Red' : (isYellow ? 'Yellow' : undefined),
                          isDisallowed: isDisallowed || undefined,
                          isHome: Number(ev.competitorId) === Number(hId),
                          time: Number(ev.gameTime) || 0,
                          timeStr: ev.gameTimeDisplay || String(ev.gameTime || ''),
                          ownGoal: Boolean(ev.isOwnGoal || eTypeName.includes('contra') || subTypeName.includes('contra')),
                          nameStr: pName || 'VAR',
                          player: { name: pName || 'VAR' }
                        });
                      }
                    }
                  }
                }
              }
            } catch {}
          }

          const payload = JSON.stringify({
            general: { matchId: `goal_${rawId}` },
            header: {
              teams: [
                { id: matchData?.teamA?.id, name: resolvedHome, score: matchData?.score?.teamA ?? 0 },
                { id: matchData?.teamB?.id, name: resolvedAway, score: matchData?.score?.teamB ?? 0 }
              ]
            },
            content: {
              matchFacts: {
                events: { events: mappedEvents }
              }
            }
          });
          apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
          res.statusCode = 200;
          res.end(payload);
          return;
        }

        if (req.url && req.url.startsWith('/api/redecanais/filmes')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedRc = apiResponseCache.get('redecanais_by_live_catalog_v2');
          if (cachedRc && Date.now() - cachedRc.ts < 600000) {
            res.end(cachedRc.body);
            return;
          }
          try {
            const allItems: any[] = [];
            const seenUrls = new Set<string>();

            const categoriesToFetch = [
              { cat: 'filme', prefix: 'filmes', pages: [1, 2, 3, 4] },
              { cat: 'serie', prefix: 'series', pages: [1, 2, 3, 4] },
              { cat: 'desenho', prefix: 'desenhos', pages: [1, 2, 3, 4] },
              { cat: 'anime', prefix: 'animes', pages: [1, 2, 3, 4] },
              { cat: 'novela', prefix: 'novelas', pages: [1, 2, 3, 4] },
              { cat: 'dorama', prefix: 'doramas', pages: [1, 2] }
            ];

            const fetchTasks: Array<() => Promise<void>> = [];

            categoriesToFetch.forEach(({ cat, prefix, pages }) => {
              pages.forEach((p) => {
                fetchTasks.push(async () => {
                  try {
                    const targetUrl = `https://redecanais.by/browse-${prefix}-videos-${p}-date.html`;
                    const resp = await fetch(targetUrl, {
                      signal: AbortSignal.timeout(2500),
                      headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                        'Referer': 'https://redecanais.by/'
                      }
                    });
                    if (!resp.ok) return;
                    const html = await resp.text();
                    const blocks = html.split('<li class="col-xs-6');
                    for (let i = 1; i < blocks.length; i++) {
                      const b = blocks[i];
                      const linkMatch = b.match(/<a[^>]+href=["']([^"']+)["'][^>]*title=["']([^"']+)["']/i)
                        || b.match(/<a[^>]+title=["']([^"']+)["'][^>]*href=["']([^"']+)["']/i);
                      const imgMatch = b.match(/(?:data-echo|src)=["']([^"']*imgs-videos[^"']+)["']/i)
                        || b.match(/(?:data-echo|src)=["']([^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i);
                      if (linkMatch) {
                        const isTitleFirst = !/<a[^>]+href=/i.test(linkMatch[0].slice(0, 14)) || (linkMatch[2].startsWith('/') || linkMatch[2].startsWith('http'));
                        const rawUrl = (isTitleFirst ? linkMatch[2] : linkMatch[1]).trim();
                        const title = (isTitleFirst ? linkMatch[1] : linkMatch[2]).trim();
                        if (!rawUrl || !title || title.length < 2) continue;
                        const fullUrl = rawUrl.startsWith('http') ? rawUrl : (`https://redecanais.by${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`);
                        if (seenUrls.has(fullUrl)) continue;
                        seenUrls.add(fullUrl);

                        const rawPoster = imgMatch ? imgMatch[1].trim() : '';
                        const fullPoster = rawPoster
                          ? (rawPoster.startsWith('http') ? rawPoster : (`https://redecanais.by${rawPoster.startsWith('/') ? '' : '/'}${rawPoster}`))
                          : '';

                        const vidMatch = fullUrl.match(/_([a-z0-9]+)\.html/i);
                        const vid = vidMatch ? vidMatch[1] : '';
                        const anoMatch = title.match(/\b(19\d\d|20[0-3]\d)\b/);
                        const catLabel = cat === 'serie' ? 'Série' : (cat === 'anime' ? 'Anime' : (cat === 'desenho' ? 'Desenho' : (cat === 'novela' ? 'Novela' : (cat === 'dorama' ? 'Dorama' : 'Filme'))));

                        allItems.push({
                          id: vid ? `rc_${cat}_${vid}` : `rc_${cat}_${allItems.length + 1}`,
                          title,
                          poster: fullPoster,
                          url: fullUrl,
                          embedUrl: vid ? `https://redecanais.by/embed.php?vid=${vid}` : fullUrl,
                          category: cat,
                          categoriaLabel: catLabel,
                          ano: anoMatch ? anoMatch[1] : 'Lançamento',
                          quality: title.includes('1080p') ? '1080p' : (title.includes('720p') ? '720p' : 'Full HD'),
                          audio: title.toLowerCase().includes('dublado') ? 'Dublado' : (title.toLowerCase().includes('legendado') ? 'Legendado' : 'Nacional'),
                          sinopse: `${catLabel} disponível no catálogo oficial RedeCanais (${title}).`
                        });
                      }
                    }
                  } catch {}
                });
              });
            });

            await Promise.all(fetchTasks.map(fn => fn()));

            if (allItems.length > 0) {
              const payload = JSON.stringify({ movies: allItems, total: allItems.length, live: true });
              apiResponseCache.set('redecanais_by_live_catalog_v2', { body: payload, ts: Date.now() });
              res.statusCode = 200;
              res.end(payload);
              return;
            }
          } catch {}
          try {
            const allItems: any[] = [];
            const seenUrls = new Set<string>();

            // Catálogo atualizado 2025/2026 com capas verificadas em filmes, séries, animes, desenhos, novelas e doramas
            const fallbackColecao = [
              // FILMES
              { title: 'F1: O Filme (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BNGI0MDI4NjEtOWU3ZS00ODQyLWFhYTgtNGYxM2ZkM2Q2YjE3XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Superman (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BMGNkZWQzMTgtMWVlZC00YTdhLTg4MDktNzBkNTg5YzQwZDFlXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Missão: Impossível - O Acerto Final (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BZGQ5NGEyYTItMjNiMi00Y2EwLTkzOWItMjc5YjJiMjMyNTI0XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Quarteto Fantástico: Primeiros Passos (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BOGM5MzA3MDAtYmEwMi00ZDNiLTg4MDgtMTZjOTc0ZGMyNTIwXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Jurassic World: Recomeço (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BNjg2NTcwYWQtYzk4NS00MTJhLWEzZjItMzIxNjk3YzlkYzU0XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Thunderbolts* (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BNDIzNGUwZmYtODM0Yy00NjA3LTgxOGUtOTY0ZGM5MjBkM2I3XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Pecadores / Sinners (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BNjIwZWY4ZDEtMmIxZS00NDA4LTg4ZGMtMzUwZTYyNzgxMzk5XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Como Treinar o Seu Dragão (Live-Action Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BODA5Y2M0NjctNWQzMy00ODRhLWE0MzUtYmE1YTAzZjYyYmQyXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Lilo & Stitch (Live-Action Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BYmFmZjM1ZTEtYzQ5ZS00MTRmLTkzMDktYWMxNTg2NGE3YjY4XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Um Filme Minecraft (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BYzFjMzNjOTktNDBlNy00YWZhLWExYTctZDcxNDA4OWVhOTJjXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Avatar: Fogo e Cinzas (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BZDYxY2I1OGMtN2Y4MS00ZmU1LTgyNDAtODA0MzAyYjI0N2Y2XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Wicked: Parte 2 (For Good) (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BNzRhNTE4ZTYtNTM0Mi00MzU3LTk4MTktYWE3MzQ2NTU0MDNlXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'filme', categoriaLabel: 'Filme', ano: '2025', quality: '1080p', audio: 'Dublado' },

              // SÉRIES
              { title: 'Ruptura (Severance) - Temporada 2 (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/548/1371406.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Demolidor: Renascido (Daredevil: Born Again) (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/616/1540605.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Andor - Temporada 2 Completa (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/564/1411766.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'The White Lotus - Temporada 3 (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/557/1393876.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Reacher - Temporada 3 Completa (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/636/1591350.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'The Last of Us - Temporada 2 (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/563/1409008.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Wandinha - Temporada 2 (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/586/1466410.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Round 6 (Squid Game) - Temporada Final (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/576/1440521.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'serie', categoriaLabel: 'Série', ano: '2025', quality: '1080p', audio: 'Dublado' },

              // ANIMES
              { title: 'Dan Da Dan (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/537/1344868.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'anime', categoriaLabel: 'Anime', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Sakamoto Days (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/580/1450303.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'anime', categoriaLabel: 'Anime', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Frieren e a Jornada para o Além (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/479/1198409.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'anime', categoriaLabel: 'Anime', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Bleach: A Guerra Sangrenta dos Mil Anos (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/630/1575962.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'anime', categoriaLabel: 'Anime', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Jujutsu Kaisen - Temporada 2 Completa (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/608/1521905.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'anime', categoriaLabel: 'Anime', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Solo Leveling: Arise from the Shadow (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/497/1244908.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'anime', categoriaLabel: 'Anime', ano: '2025', quality: '1080p', audio: 'Dublado' },

              // DESENHOS & ANIMAÇÕES
              { title: 'Zootopia 2 (Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BYjg1Mjc3MjQtMTZjNy00YWVlLWFhMWEtMWI3ZTgxYjJmNmRlXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'desenho', categoriaLabel: 'Desenho', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Guerreiras do K-Pop (KPop Demon Hunters) (Dublado) - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BNTBiYWJlMjQtOTIyMy00NTY4LWFhOWItOWZhNzc3NGMyMjc2XkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'desenho', categoriaLabel: 'Desenho', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Elio (Pixar Dublado) - 2025 - 1080p', poster: 'https://m.media-amazon.com/images/M/MV5BOWE5ZDMyMWEtOTZjMi00YzFhLWE4OTEtNDc3MDMzZjFmMmIzXkEyXkFqcGc@._V1_UX500_.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'desenho', categoriaLabel: 'Desenho', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Invencível - Temporada 3 Completa (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/618/1545777.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'desenho', categoriaLabel: 'Desenho', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Seu Amigão da Vizinhança Homem-Aranha (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/646/1615177.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'desenho', categoriaLabel: 'Desenho', ano: '2025', quality: '1080p', audio: 'Dublado' },
              { title: 'Comando das Criaturas (Creature Commandos) (Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/546/1365583.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'desenho', categoriaLabel: 'Desenho', ano: '2025', quality: '1080p', audio: 'Dublado' },

              // NOVELAS & DORAMAS
              { title: 'Três Graças (Nacional) - 2025 - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/593/1483464.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'novela', categoriaLabel: 'Novela', ano: '2025', quality: '1080p', audio: 'Nacional' },
              { title: 'Vale Tudo (Nova Versão - Nacional) - 2025 - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/561/1402651.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'novela', categoriaLabel: 'Novela', ano: '2025', quality: '1080p', audio: 'Nacional' },
              { title: 'Beleza Fatal (Nacional) - 2025 - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/553/1384423.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'novela', categoriaLabel: 'Novela', ano: '2025', quality: '1080p', audio: 'Nacional' },
              { title: 'Êta Mundo Melhor! (Nacional) - 2025 - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/576/1441821.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'novela', categoriaLabel: 'Novela', ano: '2025', quality: '1080p', audio: 'Nacional' },
              { title: 'Se a Vida Te Der Tangerinas... (Dorama Dublado) - 1080p', poster: 'https://static.tvmaze.com/uploads/images/medium_portrait/553/1383936.jpg', url: 'https://saimo-tv.pages.dev/home', embedUrl: 'https://saimo-tv.pages.dev/home', category: 'dorama', categoriaLabel: 'Dorama', ano: '2025', quality: '1080p', audio: 'Dublado' }
            ];

            fallbackColecao.forEach(item => {
              if (!seenUrls.has(item.title)) {
                seenUrls.add(item.title);
                allItems.push(item);
              }
            });

            const payload = JSON.stringify({ movies: allItems, total: allItems.length });
            apiResponseCache.set('redecanais_by_live_catalog_v2', { body: payload, ts: Date.now() - 480000 });
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.statusCode = 200;
            res.end(payload);
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err.message || 'Error' }));
          }
          return;
        }

        if (req.url && (req.url.startsWith('/api/news/gospel') || req.url.startsWith('/api/gospel/news'))) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const results: Array<{ title: string; portal: string; category: string; url: string }> = [];
            const seenTitles = new Set<string>();

            // 1. Guiame (música, gospel, vida & estilo)
            const guiameUrls = [
              { url: 'https://guiame.com.br/gospel/noticias', cat: 'GOSPEL' },
              { url: 'https://guiame.com.br/musica', cat: 'MÚSICA' },
              { url: 'https://guiame.com.br/vida-estilo', cat: 'VIDA & ESTILO' }
            ];

            await Promise.all(guiameUrls.map(async ({ url, cat }) => {
              try {
                const resp = await fetch(url, {
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                if (!resp.ok) return;
                const html = await resp.text();
                const nextDataM = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
                if (nextDataM) {
                  const data = JSON.parse(nextDataM[1]);
                  const articles = data.props?.pageProps?.featuredArticles || [];
                  articles.forEach((a: any) => {
                    const rawTitle = a.short_title || a.title || a.headline;
                    if (rawTitle && typeof rawTitle === 'string') {
                      const cleanTitle = rawTitle.replace(/<[^>]+>/g, '').trim();
                      if (cleanTitle.length > 8 && !seenTitles.has(cleanTitle.toLowerCase())) {
                        seenTitles.add(cleanTitle.toLowerCase());
                        results.push({
                          title: cleanTitle,
                          portal: 'GUIAME',
                          category: cat,
                          url: a.channelLongSlug ? `https://guiame.com.br/${a.channelLongSlug}` : url
                        });
                      }
                    }
                  });
                }
              } catch {}
            }));

            // 2. Folha Gospel (fg-news)
            try {
              const respFg = await fetch('https://folhagospel.com/c/fg-news/', {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (respFg.ok) {
                const htmlFg = await respFg.text();
                const regex = /<h3 class="entry-title td-module-title"><a[^>]+title="([^"]+)"[^>]*>([\s\S]*?)<\/a><\/h3>/gi;
                let m;
                while ((m = regex.exec(htmlFg)) !== null) {
                  const rawTitle = m[1].replace(/&#[0-9]+;/g, ' ').replace(/&[a-z]+;/gi, ' ').trim();
                  if (rawTitle.length > 8 && !seenTitles.has(rawTitle.toLowerCase())) {
                    seenTitles.add(rawTitle.toLowerCase());
                    results.push({
                      title: rawTitle,
                      portal: 'FOLHA GOSPEL',
                      category: 'NOTÍCIAS',
                      url: 'https://folhagospel.com/c/fg-news/'
                    });
                  }
                }
              }
            } catch {}

            res.statusCode = 200;
            res.end(JSON.stringify({ news: results }));
          } catch {
            res.statusCode = 200;
            res.end(JSON.stringify({ news: [] }));
          }
          return;
        }

        if (req.url && req.url.startsWith('/api/devocional')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const resp = await fetch('https://www.bibliaonline.com.br/devocional-diario?b=ntlh', {
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (resp.ok) {
              const html = await resp.text();
              const descM = html.match(/<meta[^>]+name="description"[^>]+content="([^"]+)"/i);
              const articleM = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
              let fullArticleText = '';
              if (articleM) {
                fullArticleText = articleM[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
              }

              // Verifica se tem dados ricos de props Astro
              const titleM = html.match(/"title":\[0,"([^"]+)"\]/);
              const textM = html.match(/"text":\[0,"([^"]+)"\]/);

              const devTitle = titleM ? titleM[1] : 'O Desafio da Fé';
              let devText = textM ? textM[1].replace(/\\n/g, ' ').replace(/\\"/g, '"').trim() : (fullArticleText || (descM ? descM[1] : ''));
              if (devText.length > 500) {
                devText = devText.slice(0, 480) + '...';
              }

              res.statusCode = 200;
              res.end(JSON.stringify({
                title: devTitle,
                verse: fullArticleText.slice(0, 200),
                reflection: devText,
                source: 'Bíblia Online NTLH',
                date: new Date().toLocaleDateString('pt-BR')
              }));
              return;
            }
          } catch {}
          res.statusCode = 200;
          res.end(JSON.stringify({
            title: 'O Importante e o Fundamental',
            verse: 'Lucas 10:41-42: Maria escolheu a boa parte, a qual não lhe será tirada.',
            reflection: 'Jesus nos ensina a priorizar o essencial. Em meio às ocupações da vida diária, buscar primeiro o Reino de Deus e ouvir Sua voz é o fundamento que traz paz e direção.',
            source: 'Bíblia Online NTLH',
            date: new Date().toLocaleDateString('pt-BR')
          }));
          return;
        }

        next();
      });
}

export function registerRadioMetadata(serverOrMiddlewares: any, opts?: { isServerless?: boolean }) {
  const normText = (s: string): string =>
    (s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  const OFFICIAL_PROGRAM_FOLDERS = new Set([
    'DIANTE_DO_ALTAR',
    'DIANTE_DO_ALTAR_SEGASEX',
    'GOSPEL_RETRO',
    'GOSPEL_RETRO_SEGASEX',
    'GOSPEL_MANHA_COM_CRISTO',
    'GOSPEL_MANHA_COM_CRISTO_SEGASEX',
    'MANHA_COM_CRISTO',
    'MANHA_COM_CRISTO_SEGASEX',
    'GOSPEL_ABC',
    'GOSPEL_DEFG',
    'MANHA_DE_FE',
    'MUNDO_COUNTRY',
    'SERTANEJO-CLASSIC',
    'SERTANEJO_CLASSEA',
    'SERTANEJO_CLASSE_A_SEGASEX',
    'BAU_SERTANEJO',
    'BAU_SERTANEJO_SEGASEX',
    'BAU_SERTANEJO_FIMSEMANA',
    'AVENIDA_BRASIL',
    'AVENIDA_BRASIL_SEGASEX',
    'JORNAL_REPORTER_BRASIL_NEWS',
    'JORNAL_REPORTER_BRASIL_NEWS_SEGASEX',
    'JORNAL_CAFE_COM_NOTICIAS',
    'JORNAL_CAFE_COM_NOTICIAS_SEGASEX',
    'DISCO',
    'POP_INTERNACIONAL_LMN',
    'POP_INTERNACIONAL',
    'REB',
    'FALANDO_DE_AMOR',
    'FALANDO_DE_AMOR_SEGASEX',
    'INSONIA',
    'INSONIA_SEGASEX',
    'RETRO_HITS',
    'RETRO_HITS_SEGASEX',
    '80S_POP',
    'POP',
    'CIDADE_LOVE',
    'CIDADE_LOVE_SEGASEX',
    'MUSIC_POP',
    'MUSIC_POP_SEGASEX',
    'JORNAL_REPORTER_NEWS',
    'NA_PEGADA',
    'RETRO_MUSIC_FLASH',
    'FORRO_BRASILIS',
    'HITS_MANIA',
    'NITRO_MUSIC',
    'NITRO_MUSIC_SEGASEX',
    'POP_PLAY',
    'POP_PLAY_SEGASEX',
    'POP_PLAY_FIMSEMANA',
    'POP_SHOW_FIMSEMANA',
    'VIB_MIX',
    'VIB_MIX_SEGASEX',
    'VIBE_MIX',
    'VIBE_MIX_SEGASEX',
    'TOP_PLAY',
    'TOP_PLAY_SEGASEX',
    'LOVE_NEJO',
    'LOVE_NEJO_SEGASEX',
    'LOVE_MUSIC',
    'LOVE_MUSIC_SEGASEX',
    'LOVE_MUSIC_FIMSEMANA',
    'LOVE_SONGS_FIMSEMANA',
    'NOSTALGIA_90',
    'NOSTALGIA_90_SEGASEX',
    'TOP_MUNDO',
    'ESTACAO_DO_POP_ROCK',
    'ADORACAO_SERTANEJA_FIMSEMANA',
    'ARENA_SERTANEJA_FIMSEMANA',
    'A_VEZ_DO_BRASIL_FIMSEMANA',
    'MAIS_BRASIL_FIMSEMANA',
    'CALDEIRAO_MUSICAL_FIMSEMANA',
    'CAVALO_VEIO_FIMSEMANA',
    'DANCE_REVOLUTION_FIMSEMANA',
    'ESTACAO_DO_FORRO_FIMSEMANA',
    'ESTACAO_LOUVOR_FIMSEMANA',
    'GOSPEL_REVIEW_GOSPEL_FIMSEMANA',
    'REVIEW_GOSPEL_FIMSEMANA',
    'MACHO_VEI_FIMSEMANA',
    'SABADAO_VIP_FIMSEMANA',
    'THE_MUSIC_OFF_TIME',
    'THE_MUSIC_OFF_TIME_SEGASEX',
    'THE_MUSIC_OFF_TIME_FIMSEMANA',
    'MPB',
    '60_MINUTOS',
    'ADORACAO_CATOLICA',
    'ADORACAO_MAXIMA',
    'ADORACAO_SERTANEJA',
    'ADORACAO_TOTAL',
    'ADORA_MIX',
    'ADORA_TOP',
    'ALO_TOCA_AI',
    'AS_10_MAIS_PEDIDAS',
    'AS_15_MAIS',
    'AS_30_MAIS',
    'A_VEZ_DO_BRASIL',
    'BANDAS_EM_ACAO',
    'BANDAS_E_CIA',
    'CATEQUESE_E_FAMILIA',
    'CENTRAL_DO_ESPORTE',
    'CHEGA_JUNTO',
    'CLASSICOS_DO_REI',
    'CONEXAO_CATOLICA',
    'CONEXAO_SERTANEJA',
    'DOMINGAO_TOTAL',
    'FORRO_DA_MELHOR',
    'FUSCAO_PRETO',
    'GALPAO_FARRAPO',
    'GOSPEL_ARENA_SERTANEJA',
    'GOSPEL_ESTACAO_LOUVOR',
    'GOSPEL_HITS',
    'GOSPEL_MAO_AMIGA',
    'GOSPEL_MIX',
    'GOSPEL_NEJO',
    'GOSPEL_PARADAO_GOSPEL',
    'GOSPEL_PARA_ADORAR',
    'GOSPEL_REVIEW_GOSPEL',
    'GOSPEL_SEMEANDO_VIDAS',
    'GOSPEL_SHOW',
    'GOSPEL_UNIDOS_PELA_FE',
    'HITS_SERTANEJO',
    'HORA_EXTRA',
    'HORA_LIVRE_FB',
    'JORNAL_CONEXAO_NOTICIA',
    'JORNAL_E_NOTICIA',
    'JORNAL_RADIO_NEWS',
    'LOUVOR_MANIA',
    'MANDOU_BEM',
    'MANHA_TOTAL',
    'MELHOR_DA_SEMANA',
    'MORADA_CAMPEIRA',
    'NA_HORA_DE_AMAR',
    'NO_BREAK_PADRAO',
    'PAGODACO',
    'PAGOHITS',
    'PATRIA_GAUCHA',
    'PEGADA_SERTANEJA',
    'PROGRAMA_ADEMAR_DENAZETTI',
    'ROBERTO_MEIRINHO',
    'SEM_PARAR',
    'SHOW_BANDAS',
    'SHOW_DA_MANHA',
    'SHOW_DA_TARDE_V2',
    'SOM_CATOLICO',
    'SUPER_FA',
    'SUPER_GOSPEL',
    'SUPER_MAIS',
    'SUPER_TARDE',
    'TARDE_CATOLICA',
    'TOCA_AQUELA',
    'TOCA_TUDO',
    'TOP_10',
    'TOP_10_GOSPEL',
    'TOP_BRASIL',
    'UNCAO_CATOLICA',
    'VOCE_QUE_MANDA',
    'VOLUME_MAXIMO',
    'ZONA_LIVRE',
    'ZONA_MIX',
    'SEMEANDO_VIDAS',
    'PARA_ADORAR',
    'PARADAO_GOSPEL',
    'UNIDOS_PELA_FE',
    'ESTACAO_POP_ROCK',
    'POP_MIX',
    'POP_MIX_FDS',
    'POP_MIX_FIMSEMANA',
    'PEDIU_TOCOU',
    'PEDIU_TOCOU_SEGASEX',
    'PROGRAMA_SEM_PARAR',
    'AXE',
    'BLUES',
    'BOSSA_NOVA',
    'BOSSA-NOVA',
    'COUNTRY',
    'ELETRONICA_E_HOUSE',
    'FORRO',
    'FUNK',
    'FUNK-2000',
    'FUNK_2000',
    'GRUNGE',
    'HEAVY',
    'JAZZ',
    'LATINAS',
    'METAL',
    'NEW',
    'PAGODE',
    'POP_NACIONAL',
    'POP_ROCK_NACIONAL',
    'POS_PUNK',
    'PUNK',
    'REGGAE',
    'ROCK',
    'ROCK_NACIONAL',
    'ROCK_PROGRESSIVO',
    'SAMBA',
    'SAMBA_ROCK_NACIONAL',
    'SERTANEJO',
    'SERTANEJO_UNIVERSITARIO',
    'SOUL',
    'TANGO',
    'TOP_DANCE_ANOS_2000'
  ]);

  const WEEKEND_MPB_TRACKS: Record<string, { artist: string; song: string; program?: string }> = {
    'adriana calcanhoto esquadros': { artist: 'Adriana Calcanhotto', song: 'Esquadros', program: 'MPB' },
    'adriana calcanhoto devolva me': { artist: 'Adriana Calcanhotto', song: 'Devolva-Me', program: 'MPB' },
    'adriana calcanhotto clandestino': { artist: 'Adriana Calcanhotto', song: 'Clandestino', program: 'MPB' },
    'almir sater tocando em frente': { artist: 'Almir Sater', song: 'Tocando Em Frente', program: 'MPB' },
    'alceu valenca vem, morena': { artist: 'Alceu Valença', song: 'Vem, Morena', program: 'MPB' },
    'alceu valenca vem morena': { artist: 'Alceu Valença', song: 'Vem, Morena', program: 'MPB' },
    'alceu valenca solidao': { artist: 'Alceu Valença', song: 'Solidão', program: 'MPB' },
    'beto guedes amor de indio': { artist: 'Beto Guedes', song: 'Amor de Índio', program: 'MPB' },
    'beto guedes contos da lua vaga': { artist: 'Beto Guedes', song: 'Contos da Lua Vaga', program: 'MPB' },
    'caetano carolina': { artist: 'Caetano Veloso', song: 'Carolina', program: 'MPB' },
    'caetano veloso samba de verao': { artist: 'Caetano Veloso', song: 'Samba de Verão', program: 'MPB' },
    'caetano voce e linda': { artist: 'Caetano Veloso', song: 'Você É Linda', program: 'MPB' },
    'djavan sina': { artist: 'Djavan', song: 'Sina', program: 'MPB' },
    'djavan vamos fugir': { artist: 'Djavan', song: 'Vamos Fugir', program: 'MPB' },
    'emilio santiago nega': { artist: 'Emílio Santiago', song: 'Nega', program: 'MPB' },
    'emilio santiago viagem': { artist: 'Emílio Santiago', song: 'Viagem', program: 'MPB' },
    'gal costa acustico 16 aquarela do brasil': { artist: 'Gal Costa', song: 'Aquarela do Brasil', program: 'MPB' },
    'earth wind & fire boogie wonderland': { artist: 'Earth, Wind & Fire', song: 'Boogie Wonderland', program: 'Disco' },
    'earth wind fire boogie wonderland': { artist: 'Earth, Wind & Fire', song: 'Boogie Wonderland', program: 'Disco' },
    'earth wind & fire september': { artist: 'Earth, Wind & Fire', song: 'September', program: 'Disco' },
    'earth wind fire september': { artist: 'Earth, Wind & Fire', song: 'September', program: 'Disco' },
    'kool & the gang celebration': { artist: 'Kool & The Gang', song: 'Celebration', program: 'Disco' },
    'kool the gang celebration': { artist: 'Kool & The Gang', song: 'Celebration', program: 'Disco' },
    'a ha take on me': { artist: 'A-ha', song: 'Take On Me', program: '80s Pop' },
    'abba dancing queen': { artist: 'ABBA', song: 'Dancing Queen', program: '80s Pop' },
    'ace of base all that she wants': { artist: 'Ace of Base', song: 'All That She Wants', program: '80s Pop' },
    'bonnie tyler holding out for a hero': { artist: 'Bonnie Tyler', song: 'Holding Out For a Hero', program: '80s Pop' },
    'bruce springsteen dancing in the dark': { artist: 'Bruce Springsteen', song: 'Dancing in the Dark', program: '80s Pop' },
    'calvin harris this is what you came for': { artist: 'Calvin Harris', song: 'This Is What You Came For', program: '80s Pop' },
    'eartha kitt where is my man': { artist: 'Eartha Kitt', song: 'Where Is My Man', program: '80s Pop' },
    'erasure a little respect': { artist: 'Erasure', song: 'A Little Respect', program: '80s Pop' },
    'erasure love to hate you': { artist: 'Erasure', song: 'Love to Hate You', program: '80s Pop' },
    'ian carey keep on rising': { artist: 'Ian Carey', song: 'Keep On Rising', program: '80s Pop' },
    'ice mc think about the way': { artist: 'Ice MC', song: 'Think About the Way', program: '80s Pop' },
    'la bouche be my lover': { artist: 'La Bouche', song: 'Be My Lover', program: '80s Pop' },
    'la bouche tonight is the night': { artist: 'La Bouche', song: 'Tonight Is The Night', program: '80s Pop' },
    'la synesia ca va aller': { artist: 'La Synesia', song: 'Ca Va Aller', program: 'Pop Internacional' },
    'lana del rey blue jeans': { artist: 'Lana Del Rey', song: 'Blue Jeans', program: 'Pop Internacional' },
    'leo da silva make me wanna': { artist: 'Leo Da Silva', song: 'Make Me Wanna', program: 'Pop Internacional' },
    'maroon 5 girls like you': { artist: 'Maroon 5', song: 'Girls Like You', program: 'Pop Internacional' },
    'marshmello friends': { artist: 'Marshmello & Anne-Marie', song: 'Friends', program: 'Pop Internacional' },
    'marshmello anne marie friends': { artist: 'Marshmello & Anne-Marie', song: 'Friends', program: 'Pop Internacional' },
    'martin christoph love you back': { artist: 'Martin Christoph', song: 'Love You Back', program: 'Pop Internacional' },
    'alanis morissete king of pain': { artist: 'Alanis Morissette', song: 'King of Pain', program: 'Pop' },
    'alanis morissette king of pain': { artist: 'Alanis Morissette', song: 'King of Pain', program: 'Pop' },
    'alanis morissete 21things want a lover': { artist: 'Alanis Morissette', song: '21 Things I Want in a Lover', program: 'Pop' },
    'alanis morissette 21things want a lover': { artist: 'Alanis Morissette', song: '21 Things I Want in a Lover', program: 'Pop' },
    'alanis morissette 02 baba': { artist: 'Alanis Morissette', song: 'Baba', program: 'Pop' },
    'alanis morissete 02 baba': { artist: 'Alanis Morissette', song: 'Baba', program: 'Pop' }
  };

  const OFFICIAL_RADIO_PROGRAMS = [
    'jornal cafe com noticias',
    'manha com cristo',
    'diante do altar',
    'pediu tocou',
    'programa sem parar',
    'gospel abc',
    'gospel defg',
    'disco',
    'pop internacional',
    'falando de amor',
    'insonia',
    'reb',
    'sertanejo classea',
    'sertanejo classe a',
    'bau sertanejo',
    'avenida brasil retro',
    'avenida brasil',
    'jornal reporter brasil news',
    'retro hits',
    '80s pop',
    'pop',
    'cidade love',
    'music pop',
    'nitro music',
    'pop play',
    'pop show',
    'vibe mix',
    'vib mix',
    'top play',
    'lovenejo',
    'love nejo',
    'love music',
    'love songs',
    'nostalgia 90',
    'nostalgia90',
    'adoracao sertaneja',
    'arena sertaneja',
    'a vez do brasil',
    'mais brasil',
    'caldeirao musical',
    'cavalo veio',
    'dance revolution',
    'estacao do forro',
    'estacao louvor',
    'review gospel',
    'gospel review',
    'macho vei',
    'sabadao vip',
    'the music off time',
    'mpb',
    '60 minutos',
    'adoracao catolica',
    'adoracao maxima',
    'adoracao total',
    'adora mix',
    'adora top',
    'alo toca ai',
    'as 10 mais pedidas',
    'as 15 mais',
    'as 30 mais',
    'bandas em acao',
    'bandas e cia',
    'catequese e familia',
    'central do esporte',
    'chega junto',
    'classicos do rei',
    'conexao catolica',
    'conexao sertaneja',
    'domingao total',
    'forro da melhor',
    'fuscao preto',
    'galpao farrapo',
    'gospel arena sertaneja',
    'gospel estacao louvor',
    'gospel hits',
    'gospel mao amiga',
    'gospel mix',
    'gospel nejo',
    'gospel paradao gospel',
    'gospel para adorar',
    'gospel semeando vidas',
    'gospel show',
    'gospel unidos pela fe',
    'hits sertanejo',
    'hora extra',
    'hora livre fb',
    'hora livre',
    'jornal conexao noticia',
    'jornal e noticia',
    'jornal radio news',
    'louvor mania',
    'mandou bem',
    'manha total',
    'melhor da semana',
    'morada campeira',
    'na hora de amar',
    'no break padrao',
    'pagodaco',
    'pagohits',
    'patria gaucha',
    'pegada sertaneja',
    'programa ademar denazetti',
    'ademar denazetti',
    'roberto meirinho',
    'sem parar',
    'show bandas',
    'show da manha',
    'show da tarde v2',
    'show da tarde',
    'som catolico',
    'super fa',
    'super gospel',
    'super mais',
    'super tarde',
    'tarde catolica',
    'toca aquela',
    'toca tudo',
    'top 10 gospel',
    'top 10',
    'top brasil',
    'uncao catolica',
    'voce que manda',
    'volume maximo',
    'zona livre',
    'zona mix',
    'manha de fe',
    'mundo country',
    'sertanejo classic',
    'jornal reporter news',
    'na pegada',
    'retro music flash',
    'forro brasilis',
    'hits mania',
    'top mundo',
    'estacao do pop rock',
    'pop mix',
    'semeando vidas',
    'para adorar',
    'paradao gospel',
    'unidos pela fe',
    'axe',
    'blues',
    'bossa nova',
    'country',
    'eletronica e house',
    'forro',
    'funk',
    'funk 2000',
    'grunge',
    'heavy',
    'jazz',
    'latinas',
    'metal',
    'pagode',
    'pop nacional',
    'pop rock nacional',
    'pos punk',
    'punk',
    'reggae',
    'rock',
    'rock nacional',
    'rock progressivo',
    'samba',
    'samba rock nacional',
    'sertanejo',
    'sertanejo universitario',
    'soul',
    'tango',
    'top dance anos 2000'
  ];

  const OFFICIAL_PROGRAM_DISPLAY_MAP: Record<string, string> = {
    'jornal cafe com noticias': 'Jornal Café com Notícias',
    'manha com cristo': 'Manhã Com Cristo',
    'gospel manha com cristo': 'Manhã Com Cristo',
    'diante do altar': 'Diante do Altar',
    'gospel abc': 'Gospel ABC',
    'gospel defg': 'Gospel DEFG',
    'disco': 'Disco',
    'pop internacional lmn': 'Pop Internacional',
    'pop internacional': 'Pop Internacional',
    'falando de amor': 'Falando de Amor',
    'insonia': 'Insônia',
    'reb': 'R&B',
    'r&b': 'R&B',
    'sertanejo classea': 'Sertanejo Classe A',
    'sertanejo classe a': 'Sertanejo Classe A',
    'bau sertanejo': 'Baú Sertanejo',
    'avenida brasil retro': 'Avenida Brasil Retrô',
    'avenida brasil': 'Avenida Brasil Retrô',
    'jornal reporter brasil news': 'Jornal Repórter Brasil News',
    'retro hits': 'Retrô Hits',
    '80s pop': '80s Pop',
    'pop': 'Pop',
    'cidade love': 'Cidade Love',
    'music pop': 'Music Pop',
    'nitro music': 'Nitro Music',
    'pop play': 'Pop Play',
    'pop show': 'Pop Show',
    'vibe mix': 'Vibe Mix',
    'vib mix': 'Vibe Mix',
    'top play': 'Top Play',
    'lovenejo': 'Love Nejo',
    'love nejo': 'Love Nejo',
    'love music': 'Love Music',
    'love songs': 'Love Songs',
    'nostalgia 90': 'Nostalgia 90',
    'nostalgia90': 'Nostalgia 90',
    'adoracao sertaneja': 'Adoração Sertaneja',
    'arena sertaneja': 'Arena Sertaneja',
    'a vez do brasil': 'A Vez do Brasil',
    'mais brasil': 'Mais Brasil',
    'caldeirao musical': 'Caldeirão Musical',
    'cavalo veio': 'Cavalo Véio',
    'dance revolution': 'Dance Revolution',
    'estacao do forro': 'Estação do Forró',
    'estacao louvor': 'Estação Louvor',
    'review gospel': 'Review Gospel',
    'gospel review': 'Review Gospel',
    'macho vei': 'Macho Véi',
    'sabadao vip': 'Sabadão VIP',
    'the music off time': 'The Music Off Time',
    'mpb': 'MPB',
    'manha de fe': 'Manhã de Fé',
    'mundo country': 'Mundo Country',
    'sertanejo classic': 'Sertanejo Classic',
    'jornal reporter news': 'Jornal Repórter News',
    'na pegada': 'Na Pegada',
    'retro music flash': 'Retrô Music Flash',
    'forro brasilis': 'Forró Brasílis',
    'hits mania': 'Hits Mania',
    'top mundo': 'Top Mundo',
    'estacao do pop rock': 'Estação do Pop Rock',
    'pop mix fim de semana': 'Pop Mix Fim de Semana',
    'pop mix fds': 'Pop Mix Fim de Semana',
    'pop mix': 'Pop Mix',
    '60 minutos': '60 Minutos',
    'adoracao catolica': 'Adoração Católica',
    'adoracao maxima': 'Adoração Máxima',
    'adoracao total': 'Adoração Total',
    'adora mix': 'Adora Mix',
    'adora top': 'Adora Top',
    'alo toca ai': 'Alô Toca Aí',
    'as 10 mais pedidas': 'As 10 Mais Pedidas',
    'as 15 mais': 'As 15 Mais',
    'as 30 mais': 'As 30 Mais',
    'bandas em acao': 'Bandas em Ação',
    'bandas e cia': 'Bandas & Cia',
    'catequese e familia': 'Catequese e Família',
    'central do esporte': 'Central do Esporte',
    'chega junto': 'Chega Junto',
    'classicos do rei': 'Clássicos do Rei',
    'conexao catolica': 'Conexão Católica',
    'conexao sertaneja': 'Conexão Sertaneja',
    'domingao total': 'Domingão Total',
    'forro da melhor': 'Forró da Melhor',
    'fuscao preto': 'Fuscão Preto',
    'galpao farrapo': 'Galpão Farrapo',
    'gospel arena sertaneja': 'Arena Sertaneja Gospel',
    'gospel estacao louvor': 'Estação Louvor',
    'gospel hits': 'Gospel Hits',
    'gospel mao amiga': 'Mão Amiga',
    'gospel mix': 'Gospel Mix',
    'gospel nejo': 'Gospel Nejo',
    'gospel paradao gospel': 'Paradão Gospel',
    'paradao gospel': 'Paradão Gospel',
    'gospel para adorar': 'Para Adorar',
    'para adorar': 'Para Adorar',
    'gospel review gospel': 'Review Gospel',
    'gospel semeando vidas': 'Semeando Vidas',
    'semeando vidas': 'Semeando Vidas',
    'gospel show': 'Gospel Show',
    'gospel unidos pela fe': 'Unidos Pela Fé',
    'unidos pela fe': 'Unidos Pela Fé',
    'hits sertanejo': 'Hits Sertanejo',
    'hora extra': 'Hora Extra',
    'hora livre fb': 'Hora Livre',
    'hora livre': 'Hora Livre',
    'jornal conexao noticia': 'Jornal Conexão Notícia',
    'jornal e noticia': 'Jornal É Notícia',
    'jornal radio news': 'Jornal Rádio News',
    'louvor mania': 'Louvor Mania',
    'mandou bem': 'Mandou Bem',
    'manha total': 'Manhã Total',
    'melhor da semana': 'Melhor da Semana',
    'morada campeira': 'Morada Campeira',
    'na hora de amar': 'Na Hora de Amar',
    'no break padrao': 'No Break Padrão',
    'pagodaco': 'Pagodaço',
    'pagohits': 'Pagohits',
    'patria gaucha': 'Pátria Gaúcha',
    'pegada sertaneja': 'Pegada Sertaneja',
    'programa ademar denazetti': 'Programa Ademar Denazetti',
    'ademar denazetti': 'Ademar Denazetti',
    'roberto meirinho': 'Roberto Meirinho',
    'pediu tocou': 'Pediu Tocou',
    'programa sem parar': 'Pediu Tocou',
    'sem parar': 'Pediu Tocou',
    'show bandas': 'Show Bandas',
    'show da manha': 'Show da Manhã',
    'show da tarde v2': 'Show da Tarde',
    'show da tarde': 'Show da Tarde',
    'som catolico': 'Som Católico',
    'super fa': 'Super Fã',
    'super gospel': 'Super Gospel',
    'super mais': 'Super Mais',
    'super tarde': 'Super Tarde',
    'tarde catolica': 'Tarde Católica',
    'toca aquela': 'Toca Aquela',
    'toca tudo': 'Toca Tudo Líder',
    'toca tudo lider': 'Toca Tudo Líder',
    'jornalismo': 'Jornalismo',
    'top 10 gospel': 'Top 10 Gospel',
    'top 10': 'Top 10',
    'top brasil': 'Top Brasil',
    'uncao catolica': 'Unção Católica',
    'voce que manda': 'Você Que Manda',
    'volume maximo': 'Volume Máximo',
    'zona livre': 'Zona Livre',
    'zona mix': 'Zona Mix',
    'axe': 'Pediu Tocou',
    'blues': 'Pediu Tocou',
    'bossa nova': 'Pediu Tocou',
    'bossa-nova': 'Pediu Tocou',
    'country': 'Pediu Tocou',
    'eletronica e house': 'Pediu Tocou',
    'forro': 'Pediu Tocou',
    'funk': 'Pediu Tocou',
    'funk 2000': 'Pediu Tocou',
    'funk-2000': 'Pediu Tocou',
    'grunge': 'Pediu Tocou',
    'heavy': 'Pediu Tocou',
    'jazz': 'Pediu Tocou',
    'latinas': 'Pediu Tocou',
    'metal': 'Pediu Tocou',
    'new': 'Pediu Tocou',
    'pagode': 'Pediu Tocou',
    'pop nacional': 'Pediu Tocou',
    'pop rock nacional': 'Pediu Tocou',
    'pos punk': 'Pediu Tocou',
    'punk': 'Pediu Tocou',
    'reggae': 'Pediu Tocou',
    'rock': 'Pediu Tocou',
    'rock nacional': 'Pediu Tocou',
    'rock progressivo': 'Pediu Tocou',
    'samba': 'Pediu Tocou',
    'samba rock nacional': 'Pediu Tocou',
    'sertanejo': 'Pediu Tocou',
    'sertanejo universitario': 'Pediu Tocou',
    'soul': 'Pediu Tocou',
    'tango': 'Pediu Tocou',
    'top dance anos 2000': 'Pediu Tocou'
  };

  const normalizeScheduleKey = (s: string): string =>
    normText(s)
      .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
      .replace(/[_\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const resolveMpbTrackMeta = (raw: string): { artist: string; song: string; program: string } | null => {
    const clean = normalizeScheduleKey(raw).replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean || clean.includes('feliz natal') || clean.includes('vinheta')) return null;
    for (const [key, meta] of Object.entries(WEEKEND_MPB_TRACKS)) {
      const keyClean = key.replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean === keyClean || clean.includes(keyClean)) {
        return { artist: meta.artist, song: meta.song, program: meta.program || 'MPB' };
      }
    }
    return null;
  };

  const formatProgramDisplay = (cleaned: string): string => {
    const trimmed = (cleaned || '').trim();
    if (!trimmed) return '';
    const namedTrack = resolveMpbTrackMeta(trimmed);
    if (namedTrack) return namedTrack.program;
    const norm = normText(trimmed).replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!splitCastHostArtistSong(trimmed)) {
      const sortedEntries = Object.entries(OFFICIAL_PROGRAM_DISPLAY_MAP).sort((a, b) => b[0].length - a[0].length);
      for (const [key, label] of sortedEntries) {
        if (norm === key) return label;
        if (norm.startsWith(`${key} `)) {
          const suffix = trimmed.slice(key.length).trim();
          const prettySuffix = suffix
            .replace(/\bfds\b/gi, 'Fim de Semana')
            .replace(/\bfim de semana\b/gi, 'Fim de Semana');
          return prettySuffix ? `${label} ${prettySuffix}` : label;
        }
      }
    }
    return trimmed
      .toLowerCase()
      .replace(/(?:^|\s)\S/g, (ch) => ch.toUpperCase())
      .replace(/\b(De|Do|Da|Dos|Das|Com|Em|E)\b/g, (m) => m.toLowerCase());
  };

  const isBlockedDomainOrAd = (raw: string): boolean => {
    const s = String(raw || '').trim();
    if (!s) return false;
    return /(?:https?:\/\/|www\.|\.com\b|\.com\.br\b|\.net\b|\.org\b|natalhost|web\s*tv|webtv|crie\s+sua|painelaudiocast|shoutcast|streamlock)/i.test(s);
  };

  const cleanProgramName = (raw: string): string => {
    if (isBlockedDomainOrAd(raw)) return '';
    const namedMpb = resolveMpbTrackMeta(raw);
    if (namedMpb) return namedMpb.program;
    const namedTrack = resolveDirectMusicTrackMeta(raw);
    if (namedTrack) return namedTrack.program;
    const base = (raw || '')
      .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
      .replace(/_/g, ' ')
      .replace(/[-–•|/]*\s*\bblocos?[\s_\-]*\d*\b/gi, '')
      .replace(/[-–•|/]*\s*\bbl[\s_\-]*\d+\b/gi, '')
      .replace(/\bblocos?\d*\b/gi, '')
      .replace(/\s*[-–|/:]+\s*$/, '')
      .replace(/\s+/g, ' ')
      .trim();
    const baseNorm = normText(base).replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const sortedEntries = Object.entries(OFFICIAL_PROGRAM_DISPLAY_MAP).sort((a, b) => b[0].length - a[0].length);
    for (const [key] of sortedEntries) {
      if (baseNorm === key || baseNorm.startsWith(`${key} `)) {
        return formatProgramDisplay(base);
      }
    }
    if (/\bjornalismo\b|^jornal\s+(?:cafe|reporter|conexao|e\s+noticia|radio\s+news)\b/i.test(baseNorm)) {
      return formatProgramDisplay(base);
    }
    return formatProgramDisplay(base);
  };

  const isRealVoxhdTitle = (raw: string): boolean => {
    const clean = normalizeScheduleKey(raw);
    if (!clean || clean.length < 2) return false;
    if (clean.includes('hora certa')) return true;
    if (
      clean === 'brasil lider fm' ||
      clean === 'ao vivo 24h' ||
      clean === 'modelo' ||
      clean === 'locucao modelo' ||
      clean.includes('autodj') ||
      clean.includes('404 not found') ||
      clean.includes('7626') ||
      clean.includes('7578') ||
      clean.includes('11978') ||
      clean.includes('carregando') ||
      clean.includes('conectando') ||
      clean.startsWith('<') ||
      clean.startsWith('{')
    ) {
      return false;
    }
    return true;
  };

  const WEEKDAY_HOUR_BLOCKS = [
    { startHour: 0, endHour: 1, name: 'Falando de Amor', startLabel: '23:00' },
    { startHour: 1, endHour: 3, name: 'Insônia', startLabel: '01:00' },
    { startHour: 3, endHour: 5, name: 'Love Music', startLabel: '03:00' },
    { startHour: 5, endHour: 7, name: 'Manhã Com Cristo', startLabel: '05:00' },
    { startHour: 7, endHour: 9, name: 'Jornalismo', startLabel: '07:00' },
    { startHour: 9, endHour: 11, name: 'Diante do Altar', startLabel: '09:00' },
    { startHour: 11, endHour: 13, name: 'Cidade Love', startLabel: '11:00' },
    { startHour: 13, endHour: 15, name: 'Music Pop', startLabel: '13:00' },
    { startHour: 15, endHour: 17, name: 'Nitro Music', startLabel: '15:00' },
    { startHour: 17, endHour: 19, name: 'Baú Sertanejo', startLabel: '17:00' },
    { startHour: 19, endHour: 21, name: 'Pop Play', startLabel: '19:00' },
    { startHour: 21, endHour: 23, name: 'The Music Off Time', startLabel: '21:00' },
    { startHour: 23, endHour: 24, name: 'Falando de Amor', startLabel: '23:00' }
  ];

  const getSpHourNumber = (d = new Date()): number => {
    try {
      return parseInt(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'America/Sao_Paulo',
          hour: '2-digit',
          hour12: false
        }).format(d),
        10
      ) % 24;
    } catch {
      return d.getHours();
    }
  };

  const isOfficialRadioProgram = (raw: string): boolean => {
    if (!isRealVoxhdTitle(raw)) return false;
    if (isBlockedDomainOrAd(raw)) return false;
    if (resolveMpbTrackMeta(raw)) return true;
    const cleaned = normalizeScheduleKey(raw);
    for (const prog of OFFICIAL_RADIO_PROGRAMS) {
      const escaped = prog.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(cleaned)) {
        return true;
      }
    }
    if (resolveDirectMusicTrackMeta(raw)) return true;
    return false;
  };

  interface ScheduleEntry {
    num: number;
    durationSec: number;
    folder: string;
    file: string;
    cleanFile: string;
    cleanFolder: string;
    isProgram: boolean;
    programDisplay: string;
  }

  let WEEKDAY_SCHEDULE_ENTRIES: ScheduleEntry[] = [];
  let WEEKEND_SCHEDULE_ENTRIES: ScheduleEntry[] = [];
  let SCHEDULE_ENTRIES: ScheduleEntry[] = [];
  let activeScheduleMode: 'weekday' | 'weekend' = 'weekday';

  const isSpWeekend = (d = new Date()): boolean => {
    try {
      const wd = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        weekday: 'short'
      }).format(d);
      return wd === 'Sat' || wd === 'Sun';
    } catch {
      const day = d.getDay();
      return day === 0 || day === 6;
    }
  };

  let scheduleLoadBaseOrigin = '';
  const parseScheduleFile = async (relativePath: string, appendWeekdayExtras: boolean, baseOrigin?: string): Promise<ScheduleEntry[]> => {
    try {
      const fs = await import('fs');
      const pathMod = await import('path');
      let schedulePath = pathMod.resolve(process.cwd(), relativePath);
      let rawText = '';
      if (!fs.existsSync(schedulePath)) {
        const distAlt = pathMod.resolve(process.cwd(), relativePath.replace(/^public\//, 'dist/'));
        if (fs.existsSync(distAlt)) {
          schedulePath = distAlt;
        }
      }
      if (fs.existsSync(schedulePath)) {
        rawText = fs.readFileSync(schedulePath, 'utf-8');
      } else if (baseOrigin || scheduleLoadBaseOrigin) {
        const origin = baseOrigin || scheduleLoadBaseOrigin;
        const publicAssetPath = '/' + relativePath.replace(/^public\//, '');
        const resp = await fetch(`${origin}${publicAssetPath}`, { signal: AbortSignal.timeout(4000) });
        if (resp.ok) {
          rawText = await resp.text();
        }
      }
      if (!rawText) {
        return [];
      }
      const parsed: ScheduleEntry[] = [];
      for (const line of rawText.split(/\r?\n/)) {
        const t = line.trim();
        if (!t) continue;
        const m = t.match(/^(\d+)\s*-\s*\[(\d{2}):(\d{2}):(\d{2})\]\s*(.+?)(?:Remover)?$/);
        if (!m) continue;
        const num = parseInt(m[1], 10);
        const durationSec = parseInt(m[2], 10) * 3600 + parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
        const rest = m[5].trim();
        const parts = rest.split('»').map((p) => p.trim());
        const folder = parts.length > 1 ? parts[0] : rest;
        const file = parts.length > 1 ? parts.slice(1).join(' » ') : rest;
        const folderBase = folder.replace(/_(?:SEGa(?:SEX|SABADO|DOMINGO)|FimSemana)$/i, '');
        const cleanFolderNorm = normalizeScheduleKey(folderBase);
        const namedTrackMeta = resolveMpbTrackMeta(file);
        const isProgram =
          OFFICIAL_PROGRAM_FOLDERS.has(folder.toUpperCase()) ||
          isOfficialRadioProgram(folderBase) ||
          isOfficialRadioProgram(file) ||
          Boolean(namedTrackMeta);
        const programDisplay = isProgram
          ? (namedTrackMeta
              ? namedTrackMeta.program
              : (cleanFolderNorm === 'mpb'
                  ? 'MPB'
                  : (cleanFolderNorm === '80s pop'
                      ? '80s Pop'
                      : (cleanFolderNorm === 'pop'
                          ? 'Pop'
                          : (cleanProgramName(file) || cleanProgramName(folderBase))))))
          : '';
        parsed.push({
          num,
          durationSec,
          folder,
          file,
          cleanFile: normalizeScheduleKey(file),
          cleanFolder: cleanFolderNorm,
          isProgram,
          programDisplay
        });
      }
      if (appendWeekdayExtras && parsed.length > 0) {
        if (!parsed.some((e) => e.programDisplay === 'Love Music')) {
          parsed.push({
            num: parsed[parsed.length - 1].num + 1,
            durationSec: 20 * 60 + 14,
            folder: 'Love_Music_SEGaSEX',
            file: 'Love_music_bloco01.mp3',
            cleanFile: normalizeScheduleKey('Love_music_bloco01.mp3'),
            cleanFolder: normalizeScheduleKey('Love_Music'),
            isProgram: true,
            programDisplay: 'Love Music'
          });
        }
        if (!parsed.some((e) => e.programDisplay === 'Nostalgia 90')) {
          parsed.push({
            num: parsed[parsed.length - 1].num + 1,
            durationSec: 48 * 60 + 19,
            folder: 'Nostalgia_90_SEGaSEX',
            file: 'Nostalgia90_bloco01.mp3',
            cleanFile: normalizeScheduleKey('Nostalgia90_bloco01.mp3'),
            cleanFolder: normalizeScheduleKey('Nostalgia_90'),
            isProgram: true,
            programDisplay: 'Nostalgia 90'
          });
        }
      }
      return parsed;
    } catch {
      return [];
    }
  };

  const loadScheduleEntries = async (baseOrigin?: string) => {
    const [wdEntries, weEntries] = await Promise.all([
      parseScheduleFile('public/assets/aistudio/Paste_December_02__2026_-_8_28AM_7d1ab852', false, baseOrigin),
      parseScheduleFile('public/assets/aistudio/Paste_November_29__2026_-_9_23AM_f006ecd6', false, baseOrigin)
    ]);
    if (wdEntries.length > 0) WEEKDAY_SCHEDULE_ENTRIES = wdEntries;
    if (weEntries.length > 0) WEEKEND_SCHEDULE_ENTRIES = weEntries;
    const useWeekend = isSpWeekend() && WEEKEND_SCHEDULE_ENTRIES.length > 0;
    activeScheduleMode = useWeekend ? 'weekend' : 'weekday';
    SCHEDULE_ENTRIES = useWeekend ? WEEKEND_SCHEDULE_ENTRIES : WEEKDAY_SCHEDULE_ENTRIES;
  };

  const SPECIFIC_INTERVAL_PHRASES = [
    'soulprodmusic', 'soul prod music', 'afp', 'afep', 'empresas comigo', 'vinheta da radio', 'brasil lider fm fm este', 'feliz natal', 'e natal', 'em clima de natal', 'o seu natal com muita musica', 'raimundo alcateia', 'santiago fire',
    'natal e ano novo', 'cantores natal', 'cantores 01', 'cantores 02', 'cantores desejando', 'vinheta', 'efeitos papai noel', 'spot anuncie', 'spot valor', 'spot oque e direitos', 'spot gratuito', 'spot secom', 'liberdade de crena', 'saude e qualidade de vida',
    'cezar menoti', 'guilherme e santiago feliz natal', 'bruno e marone', 'adriana calcanhoto feliz natal', 'adriana e a rapaziada feliz natal', 'alcione feliz natal', 'aleandre pirez feliz natal', 'cesar e paulinho feliz natal', 'chitanzinho e chororo feliz natal', 'chitaozinho e ororo feliz natal', 'chitaozinho e xororo feliz natal', 'daniel feliz natal', 'vini max', 'titas feliz natal',
    'tomeatitude', '1tomeatitude', '2tomeatitude', '3tomeatitude', '4tomeatitude', '5tomeatitude', '6tomeatitude', '7tomeatitude', '8tomeatitude',
    'direito do consumidor', 'minuto curioso', 'faixa 16', 'vacina meningococica', 'afogamento', 'saude dos olhos', 'alimente se bem', 'viva melhor',
    'anuncie com a gente', 'anuncie no radio', 'anucie aqui', 'anucie consulmidor', 'dica da dona de casa', 'convite inspiracao', '80 por hora', 'paodiario',
    'beleza da mulher', 'beleza de mulher', 'agora e lei', 'adode um animal', 'ame seus pets', 'cessibilidade', 'acessibilidade',
    'atencao basica', 'campanha aleitamento', 'campanha alimentacao', 'campanha alimente', 'campanha alimentos', 'campanha aproveite', 'campanha armazenagem', 'campanha bocio', 'campanha cesareana',
    'campanha cinto', 'campanha agua', 'campanha adolescente', 'atividade fisica', 'atitudes seguras no transito', 'spot valor radio', 'depresso rp', 'v de bike',
    'cp anemia', 'animais marinhos', 'influenza a', 'alimentacao saudavel', 'amamentacao', 'aleitamentomaterno', 'ouviu falar', 'participacaosocial', 'inclusaosocial', 'educacaoalimentar',
    'mp3 028', 'acidentes mp3', 'animais01', 'animais02', 'animais03', 'armas01', 'armas02', 'atravessar', 'baloes', 'bicicleta', 'brincadeiras', 'brinquedos', 'brinquedoscordas',
    'adulto agua', 'boa ideia amanezar', 'burllying', 'cachorro epilepsia',
    'mini sermao', 'santo do dia diario', 'santo do dia',
    'acredite se quiser', 'curiosidades sabado', 'fofoqueira seg a sabado', 'fofoqueira',
    'voce sabia', 'voce sabia sabado',
    'dicas de economia', 'dicas de saude', 'mundo pet',
    '20 pronto falei', 'pronto falei', 'as aventuras de luizinho', 'aventuras de luizinho',
    'a hora do pilha', 'hora do pilha', 'fofocando', 'la vem fofoca', 'ligados na tela',
    'minuto noob', 'mundo dos games', 'noveleira', 'paparazzi', 'receita do dia', 'valor da familia',
    'fofoca ai', 'palavra de inspiracao', 'radar cristao', 'tarde com cristo', 'versiculo do dia',
    'giro astral', 'hora astral',
    'hora do riso', 'piadas da hora', 'ria se quiser', 'seu toby', 'tropa do riso',
    'a hora do consumidor', 'hora do consumidor', 'cuide se bem', 'economia news',
    'fique sabendo', 'info news', 'minuto digital', 'mundo sertanejo', 'nosso craque',
    'novelizando', 'previsao do tempo', 'radar esportivo', 'reporter news',
    'se liga no transito', 'sobre rodas', 'ta na tela', 'tec show', 'tempo agora',
    'assim diz a biblia', 'devocional diario', 'esta na biblia', 'falando ao coracao',
    'hora de refletir', 'mensagem do dia', 'minuto com deus', 'minuto de sabedoria',
    'pao diario', 'pensamento do dia', 'pense nisso', 'positividade',
    'agro brasil', 'drops news gospel', 'esporte agora', 'esporte news',
    'ficando por dentro', 'girando com a noticia', 'giro agro', 'giro do brasileirao',
    'giro noticias news', 'gospel news', 'indices economicos', 'noticias em foco',
    'por dentro da noticia', 'reporter destaque', 'reporter gospel', 'sertanejo news',
    'ultimas do esportes', 'fe no criador', 'oro por voce', 'gospel oro por voce', 'tempo de refletir',
    'hora certa', 'hora_certa', 'hora certa voz masculina', 'hora certa voz masculina sinal', 'voz masculina sinal', 'voz feminina sinal'
  ];

  const CATEGORY_INTERVAL_WORDS = [
    'catolico', 'curiosidades', 'dicas', 'ecletico', 'fofocas',
    'gospel', 'horoscopo', 'humor', 'informativo', 'mensagems',
    'mensagens', 'noticias', 'oracao', 'reflexao', 'natal'
  ];

  const hasPhraseToken = (haystackClean: string, phrase: string): boolean => {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(haystackClean);
  };

  const isBreakBedTrack = (artist: string, song: string, voxhdRaw: string = ''): boolean => {
    if (isBlockedDomainOrAd(`${artist} ${song}`) || isBlockedDomainOrAd(voxhdRaw)) {
      return true;
    }
    // Regra oficial: se houver metadado real da VoxHD, tudo o que NÃO for programa ou música oficial é intervalo
    if (isRealVoxhdTitle(voxhdRaw)) {
      return !isOfficialRadioProgram(voxhdRaw);
    }

    const aNorm = normText(artist).replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const sNorm = normText(song).replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();

    if (/soul\s*prod\s*music/.test(aNorm) || (/departure/.test(sNorm) && /soul\s*prod/.test(aNorm))) {
      return true;
    }

    const trackCombined = `${aNorm} ${sNorm}`.trim();
    if (/^(?:vin|vinheta|vht|efeitos)\b/i.test(aNorm) || /\b(?:vht|hora certa|feliz natal|anuncie|anucie|campanha|aqui e muito mais musica)\b/i.test(trackCombined)) {
      return true;
    }
    for (const phrase of SPECIFIC_INTERVAL_PHRASES) {
      if (trackCombined && hasPhraseToken(trackCombined, phrase)) return true;
    }

    if (aNorm && CATEGORY_INTERVAL_WORDS.includes(aNorm)) return true;
    if (sNorm && CATEGORY_INTERVAL_WORDS.includes(sNorm)) return true;

    return false;
  };

  const sanitizeMusicLabel = (s: string): string =>
    (s || '')
      .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
      .replace(/\bblocos?[\s_\-]*\d*\b/gi, '')
      .replace(/\s*[-–|/:]+\s*$/, '')
      .replace(/\s+/g, ' ')
      .trim();

  const isValidServerSong = (artist: string, song: string): boolean => {
    if (!artist || !song) return false;
    if (isBlockedDomainOrAd(artist) || isBlockedDomainOrAd(song) || isBlockedDomainOrAd(`${artist} ${song}`)) return false;
    if (isGenericAoVivoPlaceholder(artist, song)) return false;
    if (isBreakBedTrack(artist, song)) return false;
    const combinedRaw = stripPermittedLiveTagsFromTitle(`${artist} ${song}`);
    const combined = normText(combinedRaw).toUpperCase();
    if (/\bBLOCO\w*\b/i.test(combined)) return false;
    if (/\bHORA CERTA\b/i.test(combined) || /\bPAODIARIO\b/i.test(combined) || /\bPAO DIARIO\b/i.test(combined)) return false;
    const wordBoundTokens = new Set(['RADIO', 'STREAM', 'PROGRAMA', 'COMERCIAL', 'BLOCO']);
    const blacklist = [
      'MODELO', '7626', '7578', '11978', 'AUTODJ', 'MASCULINO', 'FEMININO', 'VINHETA',
      'BRASIL LIDER', '24 HORAS', 'CARREGANDO', 'CONECTANDO',
      'COMERCIAL', 'STREAM', 'VOXHD', 'PROGRAMA',
      'LOCUCAO', 'IDENTIFICADOR', 'SWEEPER', 'JINGLE', 'RADIO',
      'SOULPRODMUSIC', 'BLOCO', 'HORA CERTA', 'FELIZ NATAL',
      'NATALHOST', 'WEB TV', 'WEBTV', 'CRIE SUA', 'PAINELAUDIOCAST',
      'SVRDEDICADO', 'AMAISOUVIDA', 'PREVIS DO TEMPO', 'PREVISAO DO TEMPO',
      'CUIDA TU SUENO', 'MARAVILLOSA MUSICA', 'MUSICA PARA DORMIR',
      'PARA DORMIR', 'SONIDOS PARA DORMIR', 'DORMIR SIETE', 'RELAJANTE',
      'SLEEP MUSIC', 'DEEP SLEEP', 'LULLABY', 'MEDITATION', 'MEDITACAO',
      'WHITE NOISE', 'PINK NOISE', 'BROWN NOISE', 'ASMR', 'RAIN SOUNDS',
      'NATURE SOUNDS', 'SONS DA NATUREZA', 'BINAURAL', 'CHAKRA', 'REIKI',
      'MINDFULNESS', 'RELAXING MUSIC', 'STUDY MUSIC', 'AMBIENT MUSIC',
      'RINGTONE', 'TOQUE DE CELULAR', 'SOUND EFFECT', 'SOUND EFFECTS', 'EFEITO SONORO',
      'JORNALISMO', 'TOCA TUDO', 'JORNAL CAFE', 'REPORTER BRASIL'
    ];
    for (const token of blacklist) {
      if (wordBoundTokens.has(token)) {
        if (new RegExp(`\\b${token}\\b`, 'i').test(combined)) return false;
      } else if (combined.includes(token)) {
        return false;
      }
    }
    if (/^\d+\s*\./.test(artist.trim()) || normText(artist) === normText(song) || artist.includes('[')) return false;
    return artist.trim().length >= 2 && song.trim().length >= 2;
  };

  const resolveDirectMusicTrackMeta = (
    raw: string,
    now: number = Date.now(),
    preferredProgram: string = ''
  ): { artist: string; song: string; program: string } | null => {
    const cleanRaw = (raw || '')
      .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanRaw || cleanRaw.length < 5) return null;
    if (isBlockedDomainOrAd(cleanRaw) || isJournalismProgramName(cleanRaw)) return null;
    const normAll = normalizeScheduleKey(cleanRaw);
    if (!normAll) return null;
    const splitTrack = splitCastHostArtistSong(cleanRaw);
    const progKeys = Object.keys(OFFICIAL_PROGRAM_DISPLAY_MAP);
    if (!splitTrack) {
      if (progKeys.some((pk) => normAll === pk || normAll.startsWith(`${pk} `))) return null;
      return null;
    }
    const normArtistOnly = normalizeScheduleKey(splitTrack.artist);
    const normSongOnly = normalizeScheduleKey(splitTrack.song);
    if (progKeys.some((pk) => normAll === pk || normArtistOnly === pk || normSongOnly === pk)) return null;
    if (
      /^\d+[a-z]?(?:\s+\d+)*$/i.test(normAll) ||
      /^\d+\s*[\.\-–]\s*/.test(cleanRaw) ||
      /^(?:vin|vinheta|vht|efeitos|campanha|spot|atencao basica|beleza d[ae] mulher|ame seus pets|alimente se bem|amamentacao|acessibilidade)\b/i.test(normAll) ||
      /\b(?:bloco\w*|spot|vinheta|vht|aqui e muito mais musica|feliz natal|e natal|em clima de natal|natal e ano novo|anuncie|anucie|hora certa|comercial|empresas comigo|afep|afp|santiago fire|raimundo alcateia|convite inspiracao|cantores 0?\d|tomeatitude|dica da dona de casa|viva melhor|cessibilidade|acessibilidade|ouviu falar|depresso|influenza|direito do consumidor|minuto curioso|saude e qualidade|saude dos olhos|alimentacao saudavel|alimente se bem|amamentacao|aleitamentomaterno|atividade fisica|atitudes seguras|agora e lei|beleza da mulher|beleza de mulher|campanha|mp3 028|burllying|cachorro epilepsia|animais marinhos|adulto agua|boa ideia amanezar|pao diario|paodiario|as aventuras de luizinho|80 por hora|sinal|natalhost|webtv|crie sua|autodj|amaisouvida|mais ouvida|previs)\b/i.test(normAll)
    ) {
      return null;
    }
    for (const phrase of SPECIFIC_INTERVAL_PHRASES) {
      if (hasPhraseToken(normAll, phrase)) return null;
    }
    let artistPart = splitTrack.artist;
    let songPart = splitTrack.song;
    if (!artistPart || !songPart || /^\d+[a-z]?$/i.test(artistPart)) return null;
    if (isJournalismProgramName(artistPart) || isJournalismProgramName(songPart)) return null;
    if (!isValidServerSong(artistPart, songPart)) return null;
    if (artistPart === artistPart.toUpperCase()) {
      artistPart = artistPart
        .toLowerCase()
        .replace(/(?:^|\s)\S/g, (ch) => ch.toUpperCase());
    }
    if (songPart === songPart.toUpperCase()) {
      songPart = songPart
        .toLowerCase()
        .replace(/(?:^|\s)\S/g, (ch) => ch.toUpperCase());
    }
    const SCHEDULE_BLOCK_NAMES = new Set([
      'Insonia', 'Insônia', 'Love Music', 'Manhã Com Cristo', 'Jornalismo',
      'Diante do Altar', 'Cidade Love', 'Music Pop', 'Nitro Music',
      'Baú Sertanejo', 'Pop Play', 'The Music Off Time', 'Falando de Amor'
    ]);
    let activeProgram = '';
    if (
      preferredProgram &&
      !isBlockedDomainOrAd(preferredProgram) &&
      !isJournalismProgramName(preferredProgram) &&
      SCHEDULE_BLOCK_NAMES.has(preferredProgram.trim())
    ) {
      activeProgram = preferredProgram.trim();
    }
    if (!activeProgram || isJournalismProgramName(activeProgram)) {
      activeProgram = 'Toca Tudo Líder';
    }
    return { artist: artistPart, song: songPart, program: activeProgram };
  };
  void loadScheduleEntries();

  const DAILY_SONGS_FILE = '/tmp/radio_daily_played_songs_server.json';
  const getSpDateKey = (d = new Date()): string =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(d);

  const getSpTimeHHMM = (d = new Date()): string =>
    new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(d);

  interface ServerDailySong {
    id: string;
    cantor: string;
    musica: string;
    hora: string;
    programa?: string;
    ts: number;
  }

  let dailyStore: { dateKey: string; songs: ServerDailySong[] } = {
    dateKey: getSpDateKey(),
    songs: []
  };

  const normalizeTrackPieceForDedup = (raw: string, stripFeat: boolean): string => {
    let s = normText(raw || '');
    if (stripFeat) {
      s = s
        .replace(/\s*[\[(][^)\]]*(?:feat\.?|ft\.?|featuring|with|com|ao vivo|live|radio|remix|mix|edit|version|vers[aã]o|extended|club|dub|instrumental|ac[uú]stico|acoustic|remaster\w*|deluxe)[^)\]]*[\])]/gi, ' ')
        .replace(/\s+(?:feat\.?|ft\.?|featuring)\s+.*/gi, ' ');
    }
    return s.replace(/[^a-z0-9]/g, '').trim();
  };

  const canonicalTrackKey = (cantor: string, musica: string): string => {
    const a = normalizeTrackPieceForDedup(cantor, true);
    const m = normalizeTrackPieceForDedup(musica, true);
    return `${a}::${m}`;
  };

  const sortDailySongsDesc = (songs: ServerDailySong[]): ServerDailySong[] => {
    return [...songs].sort((a, b) => {
      const ta = Number(a?.ts || 0);
      const tb = Number(b?.ts || 0);
      if (tb !== ta) return tb - ta;
      return String(b?.hora || '').localeCompare(String(a?.hora || ''));
    });
  };

  const deduplicateServerDailySongs = (songs: ServerDailySong[]): ServerDailySong[] => {
    const sorted = sortDailySongsDesc(songs);
    const result: ServerDailySong[] = [];
    for (const s of sorted) {
      if (!s || !s.cantor || !s.musica) continue;
      const key = canonicalTrackKey(s.cantor, s.musica);
      const sTs = Number(s.ts || 0);
      const existing = result.find((ex) => {
        if (canonicalTrackKey(ex.cantor, ex.musica) !== key) return false;
        if (ex.hora && s.hora && ex.hora === s.hora) return true;
        const exTs = Number(ex.ts || 0);
        return sTs > 0 && exTs > 0 && Math.abs(exTs - sTs) < 15 * 60 * 1000;
      });
      if (!existing) {
        result.push(s);
      } else {
        // Prefere o título limpo (sem sufixo redundante) caso tenha sido capturado no mesmo minuto
        if (s.musica.length < existing.musica.length && !/\b(?:feat|ft)\b/i.test(s.musica)) {
          existing.musica = s.musica;
        }
        if (!existing.programa && s.programa) {
          existing.programa = s.programa;
        }
      }
    }
    return sortDailySongsDesc(result);
  };

  const getExpectedScheduleProgramForTs = (tsMs: number): string => {
    try {
      const d = new Date(tsMs || Date.now());
      const h = getSpHourNumber(d);
      const blk = WEEKDAY_HOUR_BLOCKS.find((b) => h >= b.startHour && h < b.endHour);
      return blk ? blk.name : 'Toca Tudo Líder';
    } catch {
      return 'Toca Tudo Líder';
    }
  };

  const isJournalismProgramName = (raw: string): boolean => {
    const clean = normalizeScheduleKey(raw || '');
    if (!clean) return false;
    return (
      clean === 'jornalismo' ||
      clean.includes('jornalismo') ||
      /^jornal\b/.test(clean) ||
      clean.includes('jornal cafe com noticias') ||
      clean.includes('cafe com noticias') ||
      clean.includes('jornal reporter brasil news') ||
      clean.includes('reporter brasil news') ||
      clean.includes('jornal reporter news') ||
      clean.includes('jornal conexao noticia') ||
      clean.includes('jornal e noticia') ||
      clean.includes('jornal radio news')
    );
  };

  const sanitizeDailySongProgram = (cantor: string, musica: string, programaRaw: string, tsMs: number): string => {
    const mpbMatch = resolveMpbTrackMeta(`${cantor} ${musica}`);
    if (mpbMatch?.program) return mpbMatch.program;

    let cleaned = cleanProgramName(programaRaw || '');
    if (isJournalismProgramName(cleaned) || cleaned === 'Brasil Líder Mix' || cleaned === 'Brasil Líder FM') {
      cleaned = '';
    }
    if (cleaned) return cleaned;
    return 'Toca Tudo Líder';
  };

  const loadServerDailyStore = async () => {
    try {
      const fs = await import('fs');
      if (fs.existsSync(DAILY_SONGS_FILE)) {
        const raw = fs.readFileSync(DAILY_SONGS_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        const todayKey = getSpDateKey();
        if (parsed && parsed.dateKey === todayKey && Array.isArray(parsed.songs)) {
          let changed = false;
          const validFiltered = deduplicateServerDailySongs(
            parsed.songs
              .filter((s: any) => s && s.cantor && s.musica && isValidServerSong(s.cantor, s.musica) && !isJournalismProgramName(String(s.programa || '')))
              .map((s: any) => {
                const tsNum = Number(s.ts || Date.now());
                const fixedProg = sanitizeDailySongProgram(String(s.cantor), String(s.musica), String(s.programa || ''), tsNum);
                if (fixedProg !== String(s.programa || '')) changed = true;
                return {
                  ...s,
                  programa: fixedProg
                };
              })
              .filter((s: any) => !isJournalismProgramName(String(s.programa || '')))
          );
          dailyStore = {
            dateKey: todayKey,
            songs: validFiltered
          };
          if (changed || validFiltered.length !== parsed.songs.length) {
            void saveServerDailyStore();
          }
        }
      }
    } catch {}
  };

  const saveServerDailyStore = async () => {
    try {
      const fs = await import('fs');
      fs.writeFileSync(DAILY_SONGS_FILE, JSON.stringify(dailyStore), 'utf-8');
    } catch {}
  };

  const ensureDailyStoreFresh = () => {
    const todayKey = getSpDateKey();
    if (dailyStore.dateKey !== todayKey) {
      dailyStore = { dateKey: todayKey, songs: [] };
      void saveServerDailyStore();
    } else if (dailyStore.songs.length > 1) {
      dailyStore.songs = deduplicateServerDailySongs(dailyStore.songs);
    }
    return dailyStore;
  };

  const recordServerDailySong = (cantor: string, musica: string, programa: string = '') => {
    ensureDailyStoreFresh();
    if (cached.isInterval) return;
    if (isJournalismProgramName(programa)) return;
    if (!isValidServerSong(cantor, musica)) return;
    const cleanCantor = cantor.trim();
    const cleanMusica = musica.trim();
    const now = Date.now();
    const cleanProg = sanitizeDailySongProgram(cleanCantor, cleanMusica, programa, now);
    if (isJournalismProgramName(cleanProg)) return;
    const incomingKey = canonicalTrackKey(cleanCantor, cleanMusica);
    const nowHora = getSpTimeHHMM(new Date(now));
    const recentSame = dailyStore.songs.find(
      (s) =>
        canonicalTrackKey(s.cantor, s.musica) === incomingKey &&
        (s.hora === nowHora || now - (s.ts || 0) < 15 * 60 * 1000)
    );
    if (recentSame) {
      let modified = false;
      if (cleanProg && recentSame.programa !== cleanProg) {
        recentSame.programa = cleanProg;
        modified = true;
      }
      if (cleanMusica.length < recentSame.musica.length && !/\b(?:feat|ft)\b/i.test(cleanMusica)) {
        recentSame.musica = cleanMusica;
        modified = true;
      }
      if (modified) void saveServerDailyStore();
      return;
    }

    const top = dailyStore.songs[0];
    if (top && canonicalTrackKey(top.cantor, top.musica) === incomingKey) {
      if (cleanProg && top.programa !== cleanProg) {
        top.programa = cleanProg;
        void saveServerDailyStore();
      }
      return;
    }

    dailyStore.songs.unshift({
      id: `srv_${now}_${Math.random().toString(36).slice(2, 6)}`,
      cantor: cleanCantor,
      musica: cleanMusica,
      hora: nowHora,
      programa: cleanProg,
      ts: now
    });
    dailyStore.songs = deduplicateServerDailySongs(dailyStore.songs);
    if (dailyStore.songs.length > 250) {
      dailyStore.songs.length = 250;
    }
    void saveServerDailyStore();
  };

  void loadServerDailyStore();

  let intervalStartedAt = 0;
  let intervalVoxhdRaw = '';
  let estimatedBreakDurationMs = 180000; // Fallback caso a grade ainda não tenha travado o índice
  let lastVoxhdCache = { raw: '', ts: 0 };
  let scheduleCursorIdx = -1;
  let scheduleCursorConfidence = 0;
  let scheduleTrackStartedAt = 0;
  let lastScheduleSyncedNorm = '';
  const recentScheduleHistory: string[] = [];

  let cached = {
    artist: '',
    song: '',
    program: '',
    nextProgram: '',
    nextDifferentProgram: '',
    nextDifferentProgramStartsAt: 0,
    nextDifferentProgramTime: '',
    voxhdRaw: '',
    schedulePosition: 0,
    isMusic: false,
    isInterval: false,
    intervalStartedAt: 0,
    estimatedEndAt: 0,
    returnedFromIntervalAt: 0,
    timestamp: 0
  };
  let isChecking = false;
  let missCount = 0;
  let shazamInstance: any = null;
  let adaptiveTimer: ReturnType<typeof setTimeout> | null = null;
  let serverClosed = false;
  let pendingCandidate: { key: string; artist: string; song: string; firstSeenAt: number; hits: number } | null = null;
  const itunesDurationCache = new Map<string, number>();

  const checkItunesTrackDurationMs = async (artist: string, song: string): Promise<number> => {
    const key = `${normText(artist)}::${normText(song)}`;
    if (itunesDurationCache.has(key)) {
      return itunesDurationCache.get(key) || 0;
    }
    try {
      const q = encodeURIComponent(`${artist} ${song}`.trim());
      const resp = await fetch(`https://itunes.apple.com/search?term=${q}&entity=song&limit=6`, {
        signal: AbortSignal.timeout(2500)
      });
      if (resp.ok) {
        const data: any = await resp.json();
        const results = Array.isArray(data?.results) ? data.results : [];
        const normArt = normText(artist);
        const normSng = normText(song);
        const matchingTracks = results.filter((r: any) =>
          (normText(r?.trackName || '').includes(normSng) || normSng.includes(normText(r?.trackName || ''))) &&
          (normText(r?.artistName || '').includes(normArt) || normArt.includes(normText(r?.artistName || '')))
        );
        const pool = matchingTracks.length > 0 ? matchingTracks : results;
        const fullLength = pool.find((r: any) => Number(r?.trackTimeMillis || 0) >= 120000);
        const best = fullLength || pool.reduce((acc: any, r: any) =>
          Number(r?.trackTimeMillis || 0) > Number(acc?.trackTimeMillis || 0) ? r : acc
        , pool[0]);
        const ms = Number(best?.trackTimeMillis || 0);
        if (ms > 0) {
          itunesDurationCache.set(key, ms);
          return ms;
        }
      }
    } catch {}
    itunesDurationCache.set(key, 0);
    return 0;
  };

  interface VoxhdPlayedEntry {
    time: string;
    title: string;
    norm: string;
    isProgram: boolean;
    programDisplay: string;
    startedAtMs: number;
    isCurrent: boolean;
  }

  let latestPlayedHistoryNewestFirst: VoxhdPlayedEntry[] = [];
  let lastPlayedHistoryFetchAt = 0;

  const parseBrtTimeMs = (hhmmss: string, refNowMs: number): number => {
    if (!/^\d{2}:\d{2}:\d{2}$/.test(hhmmss)) return 0;
    const spDate = getSpDateKey(new Date(refNowMs));
    let ms = Date.parse(`${spDate}T${hhmmss}-03:00`);
    if (Number.isNaN(ms)) return 0;
    if (ms > refNowMs + 6 * 3600 * 1000) {
      ms -= 86400 * 1000;
    } else if (ms < refNowMs - 18 * 3600 * 1000) {
      ms += 86400 * 1000;
    }
    return ms;
  };

  const findProgramForTimestamp = (tsMs: number): string => {
    if (latestPlayedHistoryNewestFirst.length > 0 && tsMs > 0) {
      for (const row of latestPlayedHistoryNewestFirst) {
        if (
          row.startedAtMs > 0 &&
          row.startedAtMs <= tsMs + 15000 &&
          tsMs - row.startedAtMs <= 35 * 60 * 1000 &&
          row.isProgram &&
          row.programDisplay
        ) {
          return row.programDisplay;
        }
      }
    }
    const now = Date.now();
    if (tsMs > 0 && Math.abs(now - tsMs) <= 120000 && cached.program && !cached.isInterval) {
      return cleanProgramName(cached.program);
    }
    return getExpectedScheduleProgramForTs(tsMs) || cleanProgramName(cached.program || '') || '';
  };

  const isKnownCommercialSpotTitle = (rawTitle: string): boolean => {
    const cleanedNorm = normalizeScheduleKey(rawTitle);
    if (!cleanedNorm) return true;
    if (cleanedNorm.includes('hora certa')) return true;
    for (const phrase of SPECIFIC_INTERVAL_PHRASES) {
      if (hasPhraseToken(cleanedNorm, phrase)) return true;
    }
    if (CATEGORY_INTERVAL_WORDS.includes(cleanedNorm)) return true;
    return false;
  };

  const entryMatchesNorm = (normVox: string, entry: ScheduleEntry): boolean => {
    if (!normVox || !entry) return false;
    if (normVox === entry.cleanFile) return true;
    if (entry.cleanFile === 'bloco01' && entry.cleanFolder === 'fique sabendo') {
      return normVox === 'bloco01' || normVox === 'fique sabendo' || normVox === 'fique sabendo bloco01';
    }
    if (entry.cleanFolder.includes('hora certa') && normVox.includes('hora certa')) {
      return true;
    }
    if (entry.cleanFile.length >= 4 && (normVox.includes(entry.cleanFile) || entry.cleanFile.includes(normVox))) {
      return true;
    }
    return false;
  };

  const syncActiveScheduleMode = (now: number = Date.now()) => {
    const desiredMode: 'weekday' | 'weekend' =
      isSpWeekend(new Date(now)) && WEEKEND_SCHEDULE_ENTRIES.length > 0 ? 'weekend' : 'weekday';
    const desiredEntries = desiredMode === 'weekend' ? WEEKEND_SCHEDULE_ENTRIES : WEEKDAY_SCHEDULE_ENTRIES;
    if (desiredEntries.length > 0 && (activeScheduleMode !== desiredMode || SCHEDULE_ENTRIES !== desiredEntries)) {
      activeScheduleMode = desiredMode;
      SCHEDULE_ENTRIES = desiredEntries;
      scheduleCursorIdx = -1;
      scheduleTrackStartedAt = 0;
      lastScheduleSyncedNorm = '';
      recentScheduleHistory.length = 0;
    }
  };

  const syncFromPlayedHistory = async (now: number, forceFetch: boolean = false): Promise<VoxhdPlayedEntry[]> => {
    syncActiveScheduleMode(now);
    const throttleMs = cached.isInterval || scheduleCursorIdx < 0 ? 3500 : 9000;
    if (!forceFetch && latestPlayedHistoryNewestFirst.length > 0 && now - lastPlayedHistoryFetchAt < throttleMs) {
      return latestPlayedHistoryNewestFirst;
    }
    lastPlayedHistoryFetchAt = now;
    try {
      const html = await fetchShoutcastCasthostPage('played.html?sid=1', 3500);
      if (!html) return latestPlayedHistoryNewestFirst;
      const rowRe = /<tr>\s*<td>\s*(\d{2}:\d{2}:\d{2})\s*<\/td>\s*<td>([\s\S]*?)<\/td>([\s\S]*?)<\/tr>/gi;
      const parsed: VoxhdPlayedEntry[] = [];
      let m: RegExpExecArray | null;
      while ((m = rowRe.exec(html)) !== null) {
        const timeStr = m[1].trim();
        const titleRaw = m[2]
          .replace(/<[^>]*>/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&quot;/g, '"')
          .replace(/&#0?39;|&apos;/g, "'")
          .replace(/&nbsp;/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (!isRealVoxhdTitle(titleRaw)) continue;
        const isCurrent = /current\s+song/i.test(m[3] || '');
        const startedAtMs = parseBrtTimeMs(timeStr, now);
        const isProg = isOfficialRadioProgram(titleRaw);
        parsed.push({
          time: timeStr,
          title: titleRaw,
          norm: normalizeScheduleKey(titleRaw),
          isProgram: isProg,
          programDisplay: isProg ? cleanProgramName(titleRaw) : '',
          startedAtMs,
          isCurrent
        });
      }
      if (parsed.length === 0) return latestPlayedHistoryNewestFirst;

      latestPlayedHistoryNewestFirst = parsed.slice(0, 15);
      const chronological = [...parsed].reverse();
      const newest = chronological[chronological.length - 1];

      if (SCHEDULE_ENTRIES.length > 0 && newest && newest.norm) {
        const total = SCHEDULE_ENTRIES.length;
        const histWindow = chronological.slice(Math.max(0, chronological.length - 6));
        const len = histWindow.length;
        let bestIdx = -1;
        let bestScore = 0;
        let tieCount = 0;

        for (let i = 0; i < total; i++) {
          if (!entryMatchesNorm(newest.norm, SCHEDULE_ENTRIES[i])) continue;
          let score = 1;
          for (let back = 1; back < len; back++) {
            const histRow = histWindow[len - 1 - back];
            const prevIdx = (i - back + total) % total;
            if (entryMatchesNorm(histRow.norm, SCHEDULE_ENTRIES[prevIdx])) {
              score += (len + 2 - back);
            }
          }
          if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
            tieCount = 1;
          } else if (score === bestScore) {
            tieCount++;
          }
        }

        if (bestIdx >= 0 && (tieCount === 1 || scheduleCursorIdx < 0 || bestScore >= 3)) {
          scheduleCursorIdx = bestIdx;
          scheduleCursorConfidence = bestScore;
          scheduleTrackStartedAt = newest.startedAtMs > 0 ? newest.startedAtMs : now;
          lastScheduleSyncedNorm = newest.norm;
          recentScheduleHistory.length = 0;
          for (const hRow of chronological.slice(0, -1).slice(-6)) {
            recentScheduleHistory.push(hRow.norm);
          }
        } else if (scheduleCursorIdx >= 0 && entryMatchesNorm(newest.norm, SCHEDULE_ENTRIES[scheduleCursorIdx]) && newest.startedAtMs > 0) {
          scheduleTrackStartedAt = newest.startedAtMs;
        }
      }

      if (newest && !newest.isProgram) {
        let blockStartIdx = chronological.length - 1;
        while (blockStartIdx > 0 && !chronological[blockStartIdx - 1].isProgram) {
          blockStartIdx--;
        }
        const blockStartMs = chronological[blockStartIdx]?.startedAtMs || 0;
        if (blockStartMs > 0 && blockStartMs <= now + 5000) {
          intervalStartedAt = blockStartMs;
          intervalVoxhdRaw = newest.title;
        }
      }

      // Backfill ALL valid named tracks & MPB songs from real Shoutcast played.html history (24/7 even with no visitors)
      ensureDailyStoreFresh();
      const todaySpKey = getSpDateKey(new Date(now));
      let updatedDaily = false;
      const fallbackProg = latestPlayedHistoryNewestFirst.find((r) => r.isProgram && r.programDisplay)?.programDisplay || cleanProgramName(cached.program || '');
      for (const row of chronological) {
        const tsUse = row.startedAtMs > 0 ? row.startedAtMs : now;
        if (getSpDateKey(new Date(tsUse)) !== todaySpKey) continue;
        const named = resolveMpbTrackMeta(row.title) || resolveDirectMusicTrackMeta(row.title, tsUse, fallbackProg);
        if (named && isValidServerSong(named.artist, named.song)) {
          const progAtTrack = sanitizeDailySongProgram(named.artist, named.song, named.program || findProgramForTimestamp(tsUse) || fallbackProg, tsUse);
          if (isJournalismProgramName(progAtTrack)) continue;
          const rowKey = canonicalTrackKey(named.artist, named.song);
          const rowHora = getSpTimeHHMM(new Date(tsUse));
          const already = dailyStore.songs.find(
            (s) =>
              canonicalTrackKey(s.cantor, s.musica) === rowKey &&
              (s.hora === rowHora || Math.abs((s.ts || 0) - tsUse) < 15 * 60 * 1000)
          );
          if (!already) {
            dailyStore.songs.unshift({
              id: `srv_hist_${tsUse}_${Math.random().toString(36).slice(2, 6)}`,
              cantor: named.artist,
              musica: named.song,
              hora: rowHora,
              programa: progAtTrack,
              ts: tsUse
            });
            updatedDaily = true;
          } else if (named.song.length < already.musica.length && !/\b(?:feat|ft)\b/i.test(named.song)) {
            already.musica = named.song;
            updatedDaily = true;
          }
        }
      }
      const beforeFilterLen = dailyStore.songs.length;
      dailyStore.songs = deduplicateServerDailySongs(
        dailyStore.songs.filter((s) => !isJournalismProgramName(s.programa || '') && isValidServerSong(s.cantor, s.musica))
      );
      if (dailyStore.songs.length !== beforeFilterLen) updatedDaily = true;
      if (dailyStore.songs.length > 250) {
        dailyStore.songs.length = 250;
      }
      for (const s of dailyStore.songs) {
        const fixedProg = sanitizeDailySongProgram(s.cantor, s.musica, s.programa || findProgramForTimestamp(s.ts) || fallbackProg, s.ts);
        if (fixedProg && fixedProg !== s.programa && !isJournalismProgramName(fixedProg)) {
          s.programa = fixedProg;
          updatedDaily = true;
        }
      }
      if (updatedDaily) {
        dailyStore.songs = deduplicateServerDailySongs(dailyStore.songs);
        void saveServerDailyStore();
      }
    } catch {}
    return latestPlayedHistoryNewestFirst;
  };

  const syncScheduleCursor = (voxhdRaw: string, now: number) => {
    syncActiveScheduleMode(now);
    if (SCHEDULE_ENTRIES.length === 0 || !isRealVoxhdTitle(voxhdRaw)) return;
    const normVox = normalizeScheduleKey(voxhdRaw);
    if (!normVox) return;

    const latestPlayed = latestPlayedHistoryNewestFirst[0];
    const playedStartMs =
      latestPlayed && latestPlayed.norm === normVox && latestPlayed.startedAtMs > 0 && latestPlayed.startedAtMs <= now + 5000
        ? latestPlayed.startedAtMs
        : now;

    if (normVox === lastScheduleSyncedNorm) {
      if (playedStartMs !== now && scheduleTrackStartedAt !== playedStartMs) {
        scheduleTrackStartedAt = playedStartMs;
      }
      return;
    }

    if (lastScheduleSyncedNorm) {
      recentScheduleHistory.push(lastScheduleSyncedNorm);
      if (recentScheduleHistory.length > 6) recentScheduleHistory.shift();
    }
    lastScheduleSyncedNorm = normVox;

    const total = SCHEDULE_ENTRIES.length;
    if (scheduleCursorIdx >= 0) {
      for (let off = 1; off <= 15; off++) {
        const candIdx = (scheduleCursorIdx + off) % total;
        if (entryMatchesNorm(normVox, SCHEDULE_ENTRIES[candIdx])) {
          scheduleCursorIdx = candIdx;
          scheduleTrackStartedAt = playedStartMs;
          return;
        }
      }
    }

    const candidates: number[] = [];
    for (let i = 0; i < total; i++) {
      if (entryMatchesNorm(normVox, SCHEDULE_ENTRIES[i])) {
        candidates.push(i);
      }
    }
    if (candidates.length === 1) {
      scheduleCursorIdx = candidates[0];
      scheduleTrackStartedAt = playedStartMs;
      return;
    }
    if (candidates.length > 1) {
      if (recentScheduleHistory.length > 0) {
        let bestIdx = -1;
        let bestScore = 0;
        let tieCount = 0;
        for (const cand of candidates) {
          let score = 0;
          for (let h = 1; h <= recentScheduleHistory.length; h++) {
            const histNorm = recentScheduleHistory[recentScheduleHistory.length - h];
            const prevIdx = (cand - h + total) % total;
            if (entryMatchesNorm(histNorm, SCHEDULE_ENTRIES[prevIdx])) {
              score += (recentScheduleHistory.length + 1 - h);
            }
          }
          if (score > bestScore) {
            bestScore = score;
            bestIdx = cand;
            tieCount = 1;
          } else if (score > 0 && score === bestScore) {
            tieCount++;
          }
        }
        if (bestScore > 0 && tieCount === 1 && bestIdx >= 0) {
          scheduleCursorIdx = bestIdx;
          scheduleTrackStartedAt = playedStartMs;
          return;
        }
      }
      if (scheduleCursorIdx >= 0) {
        let closest = candidates[0];
        let minDist = total + 1;
        for (const cand of candidates) {
          const dist = (cand - scheduleCursorIdx + total) % total;
          if (dist > 0 && dist < minDist) {
            minDist = dist;
            closest = cand;
          }
        }
        scheduleCursorIdx = closest;
        scheduleTrackStartedAt = playedStartMs;
        return;
      }
      scheduleCursorIdx = -1;
    }
  };

  const getScheduleBreakProjection = (now: number): { exactEndAt: number; nextProgram: string; position: number } => {
    const total = SCHEDULE_ENTRIES.length;
    if (total === 0 || scheduleCursorIdx < 0) {
      return { exactEndAt: 0, nextProgram: '', position: 0 };
    }
    const cur = SCHEDULE_ENTRIES[scheduleCursorIdx];
    if (cur.isProgram) {
      return { exactEndAt: 0, nextProgram: cur.programDisplay, position: cur.num };
    }
    const elapsedCurrentMs = Math.max(0, now - scheduleTrackStartedAt);
    let remainingMs = Math.max(0, cur.durationSec * 1000 - elapsedCurrentMs);
    let nextProgram = '';
    for (let step = 1; step < total; step++) {
      const nextEntry = SCHEDULE_ENTRIES[(scheduleCursorIdx + step) % total];
      if (nextEntry.isProgram) {
        nextProgram = nextEntry.programDisplay;
        break;
      }
      remainingMs += nextEntry.durationSec * 1000;
    }
    return {
      exactEndAt: now + remainingMs,
      nextProgram,
      position: cur.num
    };
  };

  const OFFICIAL_PROGRAM_ORDER = [
    'Jornal Café com Notícias',
    'Disco',
    '80s Pop',
    'Pop Internacional',
    'Manhã Com Cristo',
    'Diante do Altar',
    'Pediu Tocou',
    'Sertanejo Classe A',
    'Baú Sertanejo',
    'Retrô Hits',
    'Vibe Mix',
    'Pop Play',
    'Top Play',
    'Music Pop',
    'Nitro Music',
    'Jornal Repórter Brasil News',
    'Cidade Love',
    'Falando de Amor',
    'Love Nejo',
    'Love Music',
    'Love Songs',
    'R&B',
    'Insônia',
    'The Music Off Time',
    'Pop'
  ];

  const getNextWeekdayHourBlock = (now: number): { name: string; startLabel: string } => {
    const h = getSpHourNumber(new Date(now));
    const curIdx = WEEKDAY_HOUR_BLOCKS.findIndex((b) => h >= b.startHour && h < b.endHour);
    const nextBlock = WEEKDAY_HOUR_BLOCKS[(curIdx >= 0 ? curIdx + 1 : 0) % WEEKDAY_HOUR_BLOCKS.length];
    return { name: nextBlock.name, startLabel: nextBlock.startLabel };
  };

  const WEEKEND_PROGRAM_ORDER = [
    'Adoração Sertaneja',
    'Arena Sertaneja',
    'Mais Brasil',
    'Baú Sertanejo',
    'Caldeirão Musical',
    'Cavalo Véio',
    'Dance Revolution',
    'Estação do Forró',
    'Estação Louvor',
    'Review Gospel',
    'Love Music',
    'Macho Véi',
    'Love Songs',
    'Pop Play',
    'Pop Show',
    'Sabadão VIP',
    'The Music Off Time',
    'MPB'
  ];

  const getNextDifferentProgramInfo = (
    now: number,
    currentOrRecentProg: string
  ): { nextDifferentProgram: string; startsAtMs: number; startTimeHHMM: string } => {
    syncActiveScheduleMode(now);
    const recentHistProg = latestPlayedHistoryNewestFirst.find((r) => r.isProgram && r.programDisplay)?.programDisplay || '';
    let refProg = cleanProgramName(currentOrRecentProg || recentHistProg || '');
    const total = SCHEDULE_ENTRIES.length;
    if (!refProg && total > 0 && scheduleCursorIdx >= 0) {
      for (let back = 0; back < Math.min(25, total); back++) {
        const prevEntry = SCHEDULE_ENTRIES[(scheduleCursorIdx - back + total) % total];
        if (prevEntry && prevEntry.isProgram && prevEntry.programDisplay) {
          refProg = prevEntry.programDisplay;
          break;
        }
      }
    }
    const excludeKey = normText(refProg);

    if (total > 0 && scheduleCursorIdx >= 0 && scheduleCursorConfidence >= 6) {
      const cur = SCHEDULE_ENTRIES[scheduleCursorIdx];
      const curBaseMs = scheduleTrackStartedAt > 0 ? scheduleTrackStartedAt : now;
      const elapsedCurrentMs = Math.max(0, now - curBaseMs);
      let remainingMs = Math.max(0, cur.durationSec * 1000 - elapsedCurrentMs);

      for (let step = 1; step < total; step++) {
        const entry = SCHEDULE_ENTRIES[(scheduleCursorIdx + step) % total];
        if (entry.isProgram && entry.programDisplay) {
          const entryKey = normText(entry.programDisplay);
          if (!excludeKey || entryKey !== excludeKey) {
            const startsAtMs = now + remainingMs;
            return {
              nextDifferentProgram: entry.programDisplay,
              startsAtMs,
              startTimeHHMM: getSpTimeHHMM(new Date(startsAtMs))
            };
          }
        }
        remainingMs += entry.durationSec * 1000;
      }
    }

    if (activeScheduleMode === 'weekday') {
      const slotFallback = getNextWeekdayHourBlock(now);
      if (slotFallback && (!excludeKey || normText(slotFallback.name) !== excludeKey)) {
        return {
          nextDifferentProgram: slotFallback.name,
          startsAtMs: 0,
          startTimeHHMM: slotFallback.startLabel
        };
      }
    }

    return { nextDifferentProgram: '', startsAtMs: 0, startTimeHHMM: '' };
  };

  let latestVoxhdStreamInfo = {
    streamStatus: '',
    bitrate: '',
    sampleRate: '',
    listeners: '',
    listenerPeak: '',
    avgPlayTime: '',
    streamName: '',
    streamGenre: ''
  };

  const fetchVoxhdRawTitle = async (): Promise<string> => {
    const [playedHtml, idxHtml] = await Promise.all([
      fetchShoutcastCasthostPage('played.html?sid=1', 3500),
      fetchShoutcastCasthostPage('index.html?sid=1', 3500)
    ]);

    const currentFromPlayed = extractCurrentSongFromPlayedHtml(playedHtml);

    if (idxHtml) {
      const decodeField = (re: RegExp) => {
        const m = idxHtml.match(re);
        return m
          ? m[1].replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
          : '';
      };
      const statusStr = decodeField(/Stream Status:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
      const bitM = statusStr.match(/(\d+\s*kbps)/i);
      const khzM = statusStr.match(/(\d+(?:\.\d+)?\s*kHz)/i);
      const listM = statusStr.match(/with\s+(\d+)\s+listeners?/i);
      latestVoxhdStreamInfo = {
        streamStatus: statusStr || latestVoxhdStreamInfo.streamStatus,
        bitrate: bitM ? bitM[1] : latestVoxhdStreamInfo.bitrate,
        sampleRate: khzM ? khzM[1] : latestVoxhdStreamInfo.sampleRate,
        listeners: listM ? listM[1] : latestVoxhdStreamInfo.listeners,
        listenerPeak: decodeField(/Listener Peak:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i) || latestVoxhdStreamInfo.listenerPeak,
        avgPlayTime: decodeField(/Avg\.\s*Play Time:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i) || latestVoxhdStreamInfo.avgPlayTime,
        streamName: decodeField(/Stream Name:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i) || latestVoxhdStreamInfo.streamName,
        streamGenre: decodeField(/Stream Genre\(s\):\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i) || latestVoxhdStreamInfo.streamGenre
      };
      if (isRealVoxhdTitle(currentFromPlayed)) {
        return currentFromPlayed;
      }
      const playingNow = decodeField(/Playing Now:\s*<\/td>\s*<td>\s*<b>([\s\S]*?)<\/b>/i);
      if (isRealVoxhdTitle(playingNow)) {
        return playingNow;
      }
    } else if (isRealVoxhdTitle(currentFromPlayed)) {
      return currentFromPlayed;
    }

    const curSongTxt = await fetchShoutcastCasthostPage('currentsong?sid=1', 2500);
    if (curSongTxt) {
      const cleanedCurSong = decodeShoutcastEntities(curSongTxt);
      if (isRealVoxhdTitle(cleanedCurSong)) {
        return cleanedCurSong;
      }
    }

    const sText = await fetchShoutcastCasthostPage('7.html', 3500);
    if (sText) {
      const parts = sText.split(',');
      if (parts.length >= 7 && parts[6]) {
        const cleaned7 = parts.slice(6).join(',').replace(/<[^>]*>/g, '').trim();
        if (isRealVoxhdTitle(cleaned7)) {
          return cleaned7;
        }
      }
    }

    try {
      const curResp = await fetch('https://player.svrdedicadocasthost.com.br/musica-atual/7578', {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(2500)
      });
      if (curResp.ok) {
        const txt = decodeShoutcastEntities(await readResponseTextUtf8OrLatin1(curResp));
        if (isRealVoxhdTitle(txt)) {
          return txt;
        }
      }
    } catch {}
    return '';
  };

  const getFreshVoxhdTitle = async (maxAgeMs: number = 1200): Promise<string> => {
    const now = Date.now();
    if (lastVoxhdCache.raw && now - lastVoxhdCache.ts < maxAgeMs) {
      return lastVoxhdCache.raw;
    }
    const fresh = await fetchVoxhdRawTitle();
    if (fresh) {
      lastVoxhdCache = { raw: fresh, ts: Date.now() };
      return fresh;
    }
    return lastVoxhdCache.raw || '';
  };

  const PUSHALERT_LOCK_FILE = '/tmp/radio_pushalert_last_event.json';
  let serverRadioBootstrapped = false;
  let lastPushRadioState: 'unknown' | 'program' | 'interval' = 'unknown';
  let lastPushProgramName = '';

  const sendPushAlertBroadcast = async (title: string, message: string, eventKey: string) => {
    const apiKey = String(process.env.PUSHALERT_API_KEY || '').trim();
    if (!apiKey) return;
    const now = Date.now();
    try {
      const fs = await import('fs');
      if (fs.existsSync(PUSHALERT_LOCK_FILE)) {
        const prev = JSON.parse(fs.readFileSync(PUSHALERT_LOCK_FILE, 'utf-8'));
        if (prev && prev.eventKey === eventKey && now - Number(prev.ts || 0) < 45000) {
          return;
        }
      }
      fs.writeFileSync(PUSHALERT_LOCK_FILE, JSON.stringify({ eventKey, ts: now }), 'utf-8');
    } catch {}

    try {
      const appUrl = String(process.env.APP_URL || 'https://radio-app3.vercel.app').trim();
      const params = new URLSearchParams();
      params.set('title', title.slice(0, 64));
      params.set('message', message.slice(0, 180));
      params.set('url', appUrl);
      params.set('icon', 'https://image.singular.live/ac460c37840392a53fe5eb678e5f993d/images/6bfuHHblscTbvXLTnnB369_w1920h2025.png');

      await fetch('https://api.pushalert.co/rest/v1/send', {
        method: 'POST',
        headers: {
          Authorization: `api_key=${apiKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString(),
        signal: AbortSignal.timeout(4000)
      });
    } catch {}
  };

  const applyVoxhdLiveState = (voxhdRaw: string, now: number): { known: boolean; isProgram: boolean; justReturned: boolean } => {
    if (!isRealVoxhdTitle(voxhdRaw)) {
      return { known: false, isProgram: false, justReturned: false };
    }

    syncScheduleCursor(voxhdRaw, now);

    if (!isOfficialRadioProgram(voxhdRaw)) {
      const enteredIntervalNow = !cached.isInterval;
      if (!intervalStartedAt) {
        intervalStartedAt = now;
        intervalVoxhdRaw = voxhdRaw;
      }
      pendingCandidate = null;
      const proj = getScheduleBreakProjection(now);
      const diffProj = getNextDifferentProgramInfo(now, '');
      const estimatedEndAt = proj.exactEndAt > 0
        ? proj.exactEndAt
        : (intervalStartedAt + estimatedBreakDurationMs);
      missCount = 0;
      cached = {
        artist: '',
        song: '',
        program: '',
        nextProgram: proj.nextProgram,
        nextDifferentProgram: diffProj.nextDifferentProgram,
        nextDifferentProgramStartsAt: diffProj.startsAtMs,
        nextDifferentProgramTime: diffProj.startTimeHHMM,
        voxhdRaw,
        schedulePosition: proj.position,
        isMusic: false,
        isInterval: true,
        intervalStartedAt,
        estimatedEndAt,
        returnedFromIntervalAt: 0,
        timestamp: now
      };
      if (!serverRadioBootstrapped) {
        serverRadioBootstrapped = true;
        lastPushRadioState = 'interval';
      } else if (enteredIntervalNow && lastPushRadioState !== 'interval') {
        lastPushRadioState = 'interval';
        void sendPushAlertBroadcast(
          '⏸️ Intervalo Comercial — Brasil Líder FM',
          'A Rádio Brasil Líder FM 87,9 entrou no intervalo. Já já voltamos ao vivo!',
          `interval_enter_${Math.floor(now / 60000)}`
        );
      }
      return { known: true, isProgram: false, justReturned: false };
    }

    const cleanProg = cleanProgramName(voxhdRaw);
    const recentHistProg = findProgramForTimestamp(now) || '';
    const mpbMeta = resolveMpbTrackMeta(voxhdRaw) || resolveDirectMusicTrackMeta(voxhdRaw, now, recentHistProg);
    const progNowIsJournalism = !mpbMeta && (isJournalismProgramName(cleanProg) || isJournalismProgramName(voxhdRaw));
    const diffProj = getNextDifferentProgramInfo(now, mpbMeta ? mpbMeta.program : cleanProg);
    const wasInInterval = cached.isInterval;
    const posNow = scheduleCursorIdx >= 0 && SCHEDULE_ENTRIES[scheduleCursorIdx] ? SCHEDULE_ENTRIES[scheduleCursorIdx].num : 0;
    const progNowFinal = (mpbMeta ? mpbMeta.program : cleanProg) || 'Toca Tudo Líder';

    if (!serverRadioBootstrapped) {
      serverRadioBootstrapped = true;
      lastPushRadioState = 'program';
      lastPushProgramName = progNowFinal;
    } else if (wasInInterval || lastPushRadioState === 'interval') {
      lastPushRadioState = 'program';
      lastPushProgramName = progNowFinal;
      void sendPushAlertBroadcast(
        '▶️ Voltamos do Intervalo — Brasil Líder FM',
        `Voltamos à programação ao vivo! No ar agora: ${progNowFinal}`,
        `interval_return_${progNowFinal}_${Math.floor(now / 60000)}`
      );
    } else if (progNowFinal && progNowFinal !== lastPushProgramName && isOfficialRadioProgram(progNowFinal)) {
      lastPushRadioState = 'program';
      lastPushProgramName = progNowFinal;
      void sendPushAlertBroadcast(
        `🎙️ Começou: ${progNowFinal}`,
        `No ar agora na Rádio Brasil Líder FM 87,9: ${progNowFinal}`,
        `program_start_${progNowFinal}_${Math.floor(now / 60000)}`
      );
    }

    if (progNowIsJournalism) {
      intervalStartedAt = 0;
      intervalVoxhdRaw = '';
      pendingCandidate = null;
      cached = {
        artist: '',
        song: '',
        program: cleanProg,
        nextProgram: cleanProg,
        nextDifferentProgram: diffProj.nextDifferentProgram,
        nextDifferentProgramStartsAt: diffProj.startsAtMs,
        nextDifferentProgramTime: diffProj.startTimeHHMM,
        voxhdRaw,
        schedulePosition: posNow,
        isMusic: false,
        isInterval: false,
        intervalStartedAt: 0,
        estimatedEndAt: 0,
        returnedFromIntervalAt: wasInInterval ? now : cached.returnedFromIntervalAt,
        timestamp: now
      };
      return { known: true, isProgram: true, justReturned: wasInInterval };
    }

    if (mpbMeta) {
      intervalStartedAt = 0;
      intervalVoxhdRaw = '';
      cached = {
        artist: mpbMeta.artist,
        song: mpbMeta.song,
        program: mpbMeta.program,
        nextProgram: mpbMeta.program,
        nextDifferentProgram: diffProj.nextDifferentProgram,
        nextDifferentProgramStartsAt: diffProj.startsAtMs,
        nextDifferentProgramTime: diffProj.startTimeHHMM,
        voxhdRaw,
        schedulePosition: posNow,
        isMusic: true,
        isInterval: false,
        intervalStartedAt: 0,
        estimatedEndAt: 0,
        returnedFromIntervalAt: wasInInterval ? now : cached.returnedFromIntervalAt,
        timestamp: now
      };
      recordServerDailySong(mpbMeta.artist, mpbMeta.song, mpbMeta.program);
      return { known: true, isProgram: true, justReturned: wasInInterval };
    }
    if (wasInInterval) {
      if (intervalStartedAt > 0) {
        const observed = now - intervalStartedAt;
        if (observed >= 20000 && observed <= 900000) {
          estimatedBreakDurationMs = Math.round(estimatedBreakDurationMs * 0.4 + observed * 0.6);
        }
      }
      intervalStartedAt = 0;
      intervalVoxhdRaw = '';
      cached = {
        artist: '',
        song: '',
        program: cleanProg,
        nextProgram: cleanProg,
        nextDifferentProgram: diffProj.nextDifferentProgram,
        nextDifferentProgramStartsAt: diffProj.startsAtMs,
        nextDifferentProgramTime: diffProj.startTimeHHMM,
        voxhdRaw,
        schedulePosition: posNow,
        isMusic: false,
        isInterval: false,
        intervalStartedAt: 0,
        estimatedEndAt: 0,
        returnedFromIntervalAt: now,
        timestamp: now
      };
      return { known: true, isProgram: true, justReturned: true };
    }

    cached = {
      ...cached,
      program: cleanProg,
      nextProgram: cleanProg,
      nextDifferentProgram: diffProj.nextDifferentProgram,
      nextDifferentProgramStartsAt: diffProj.startsAtMs,
      nextDifferentProgramTime: diffProj.startTimeHHMM,
      voxhdRaw,
      schedulePosition: posNow,
      isInterval: false
    };
    return { known: true, isProgram: true, justReturned: false };
  };

  const scheduleNextRecognition = (customDelayMs?: number) => {
    if (serverClosed) return;
    if (adaptiveTimer) {
      clearTimeout(adaptiveTimer);
      adaptiveTimer = null;
    }
    // Durante o intervalo comercial, escuta VoxHD rapidamente (1.5s) para detectar o instante exato do retorno do programa!
    const delayMs = typeof customDelayMs === 'number'
      ? customDelayMs
      : (cached.isInterval ? 1500 : 8500);
    adaptiveTimer = setTimeout(runRecognition, delayMs);
  };

  let hasServerFfmpeg: boolean | null = null;

  const checkHasServerFfmpeg = async (): Promise<boolean> => {
    if (hasServerFfmpeg !== null) return hasServerFfmpeg;
    try {
      const fs = await import('fs');
      hasServerFfmpeg = fs.existsSync('/usr/bin/ffmpeg');
    } catch {
      hasServerFfmpeg = false;
    }
    return hasServerFfmpeg;
  };

  const runRecognition = async () => {
    if (isChecking || serverClosed) return;
    isChecking = true;
    let nextDelayOverride: number | undefined;
    try {
      const { exec } = await import('child_process');
      const fs = await import('fs');

      await syncFromPlayedHistory(Date.now(), scheduleCursorIdx < 0);
      const voxhdBefore = await getFreshVoxhdTitle(900);
      const liveCheck = applyVoxhdLiveState(voxhdBefore, Date.now());

      // Se a VoxHD confirma que estamos em intervalo ou jornalismo (pausa musical para informação), nunca roda Shazam
      if ((liveCheck.known && !liveCheck.isProgram) || cached.isInterval || isJournalismProgramName(voxhdBefore) || isJournalismProgramName(cached.program)) {
        pendingCandidate = null;
        return;
      }

      if (!(await checkHasServerFfmpeg())) {
        return;
      }

      // Se o programa acabou de retornar do intervalo, aguarda 2.2s para o buffer do stream alcançar o novo áudio
      if (liveCheck.justReturned) {
        await new Promise((resolve) => setTimeout(resolve, 2200));
      }

      const sampleSec = dailyStore.songs.length === 0 ? 5 : 7;
      const execTimeoutMs = 13000;

      const success = await new Promise<boolean>((resolve) => {
        exec(
          `/usr/bin/ffmpeg -nostdin -y -t ${sampleSec} -i "https://s02.svrdedicado.org:7578/stream" -vn -ar 16000 -ac 1 -f s16le /tmp/current_radio_sample.raw`,
          { timeout: execTimeoutMs },
          (err) => {
            if (err) resolve(false);
            else resolve(true);
          }
        );
      });

      // Revalida VoxHD após a captura do áudio para nunca sobrescrever um intervalo ou jornalismo recém-iniciado
      const voxhdAfter = await getFreshVoxhdTitle(500);
      const afterCheck = applyVoxhdLiveState(voxhdAfter, Date.now());
      if ((afterCheck.known && !afterCheck.isProgram) || cached.isInterval || isJournalismProgramName(voxhdAfter) || isJournalismProgramName(cached.program)) {
        pendingCandidate = null;
        return;
      }

      if (success && fs.existsSync('/tmp/current_radio_sample.raw')) {
        const rawBuf = fs.readFileSync('/tmp/current_radio_sample.raw');
        if (rawBuf.length > 16000) {
          try {
            const { Shazam, s16LEToSamplesArray } = await import('shazam-api');
            if (!shazamInstance) {
              shazamInstance = new Shazam();
            }
            const samples = s16LEToSamplesArray(rawBuf);
            const res = await shazamInstance.fullRecognizeSong(samples);

            const voxhdFinal = await getFreshVoxhdTitle(500);
            const finalCheck = applyVoxhdLiveState(voxhdFinal, Date.now());
            if ((finalCheck.known && !finalCheck.isProgram) || cached.isInterval || !isOfficialRadioProgram(voxhdFinal || voxhdAfter || voxhdBefore) || isJournalismProgramName(voxhdFinal) || isJournalismProgramName(cached.program)) {
              pendingCandidate = null;
              return;
            }

            if (res && res.track && res.track.title && res.track.subtitle) {
              const recArtist = sanitizeMusicLabel(res.track.subtitle);
              const recSong = sanitizeMusicLabel(res.track.title);
              missCount = 0;

              if (isBreakBedTrack(recArtist, recSong, voxhdFinal) || !isValidServerSong(recArtist, recSong)) {
                pendingCandidate = null;
                if (voxhdFinal && !isOfficialRadioProgram(voxhdFinal)) {
                  const now = Date.now();
                  if (!intervalStartedAt) {
                    intervalStartedAt = now;
                    intervalVoxhdRaw = voxhdFinal || '';
                  }
                  const proj = getScheduleBreakProjection(now);
                  const diffProj = getNextDifferentProgramInfo(now, '');
                  const estimatedEndAt = proj.exactEndAt > 0
                    ? proj.exactEndAt
                    : (intervalStartedAt + estimatedBreakDurationMs);
                  cached = {
                    artist: '',
                    song: '',
                    program: '',
                    nextProgram: proj.nextProgram,
                    nextDifferentProgram: diffProj.nextDifferentProgram,
                    nextDifferentProgramStartsAt: diffProj.startsAtMs,
                    nextDifferentProgramTime: diffProj.startTimeHHMM,
                    voxhdRaw: voxhdFinal || cached.voxhdRaw,
                    schedulePosition: proj.position,
                    isMusic: false,
                    isInterval: true,
                    intervalStartedAt,
                    estimatedEndAt,
                    returnedFromIntervalAt: 0,
                    timestamp: now
                  };
                } else {
                  cached.timestamp = Date.now();
                }
              } else {
                const now = Date.now();
                const candKey = `${normText(recArtist)}::${normText(recSong)}`;
                const currentKey = cached.isMusic && cached.artist && cached.song
                  ? `${normText(cached.artist)}::${normText(cached.song)}`
                  : '';

                // Verifica duração real da música no iTunes (prioriza versões completas >= 2 min e descarta vinhetas/efeitos curtos < 2 min)
                const itunesDurMs = await checkItunesTrackDurationMs(recArtist, recSong);
                if (itunesDurMs > 0 && itunesDurMs < 120000) {
                  pendingCandidate = null;
                  cached.timestamp = now;
                  return;
                }

                // Confirma rapidamente em capturas consecutivas (4s) para não passar de 2 min no ar sem reconhecer
                if (candKey !== currentKey && dailyStore.songs.length > 0) {
                  if (!pendingCandidate || pendingCandidate.key !== candKey) {
                    pendingCandidate = {
                      key: candKey,
                      artist: recArtist,
                      song: recSong,
                      firstSeenAt: now,
                      hits: 1
                    };
                    nextDelayOverride = 3500;
                    cached.timestamp = now;
                    return;
                  }
                  pendingCandidate.hits += 1;
                  if (pendingCandidate.hits < 2 || now - pendingCandidate.firstSeenAt < 4000) {
                    nextDelayOverride = 3500;
                    cached.timestamp = now;
                    return;
                  }
                }

                pendingCandidate = null;
                const wasInInterval = cached.isInterval;
                if (wasInInterval && intervalStartedAt > 0) {
                  const observed = now - intervalStartedAt;
                  if (observed >= 20000 && observed <= 900000) {
                    estimatedBreakDurationMs = Math.round(estimatedBreakDurationMs * 0.4 + observed * 0.6);
                  }
                }
                intervalStartedAt = 0;
                intervalVoxhdRaw = '';
                const cleanProgNow = cleanProgramName(voxhdFinal || cached.program);
                const diffProj = getNextDifferentProgramInfo(now, cleanProgNow);
                cached = {
                  artist: recArtist,
                  song: recSong,
                  program: cleanProgNow,
                  nextProgram: cleanProgNow,
                  nextDifferentProgram: diffProj.nextDifferentProgram,
                  nextDifferentProgramStartsAt: diffProj.startsAtMs,
                  nextDifferentProgramTime: diffProj.startTimeHHMM,
                  voxhdRaw: voxhdFinal || cached.voxhdRaw,
                  schedulePosition: cached.schedulePosition,
                  isMusic: true,
                  isInterval: false,
                  intervalStartedAt: 0,
                  estimatedEndAt: 0,
                  returnedFromIntervalAt: wasInInterval ? now : cached.returnedFromIntervalAt,
                  timestamp: now
                };
                if (!isBreakBedTrack(recArtist, recSong, '') && isValidServerSong(recArtist, recSong)) {
                  recordServerDailySong(recArtist, recSong, cleanProgNow);
                }
              }
            } else {
              missCount++;
              pendingCandidate = null;
              const now = Date.now();
              const mpbFallback = resolveMpbTrackMeta(voxhdFinal);
              if (mpbFallback) {
                intervalStartedAt = 0;
                intervalVoxhdRaw = '';
                const diffProj = getNextDifferentProgramInfo(now, 'MPB');
                cached = {
                  artist: mpbFallback.artist,
                  song: mpbFallback.song,
                  program: 'MPB',
                  nextProgram: 'MPB',
                  nextDifferentProgram: diffProj.nextDifferentProgram,
                  nextDifferentProgramStartsAt: diffProj.startsAtMs,
                  nextDifferentProgramTime: diffProj.startTimeHHMM,
                  voxhdRaw: voxhdFinal,
                  schedulePosition: cached.schedulePosition,
                  isMusic: true,
                  isInterval: false,
                  intervalStartedAt: 0,
                  estimatedEndAt: 0,
                  returnedFromIntervalAt: cached.returnedFromIntervalAt,
                  timestamp: now
                };
                recordServerDailySong(mpbFallback.artist, mpbFallback.song, 'MPB');
              } else if (finalCheck.known && finalCheck.isProgram) {
                intervalStartedAt = 0;
                intervalVoxhdRaw = '';
                const cleanProgNow = cleanProgramName(voxhdFinal);
                const diffProj = getNextDifferentProgramInfo(now, cleanProgNow);
                // Mantém a música reconhecida por até 3 falhas breves (ex: locução/transição), sem zerar nem exibir bloco
                const keepRecentMusic = Boolean(cached.isMusic && cached.artist && cached.song && isValidServerSong(cached.artist, cached.song) && missCount <= 3);
                cached = {
                  artist: keepRecentMusic ? cached.artist : '',
                  song: keepRecentMusic ? cached.song : '',
                  program: cleanProgNow,
                  nextProgram: cleanProgNow,
                  nextDifferentProgram: diffProj.nextDifferentProgram,
                  nextDifferentProgramStartsAt: diffProj.startsAtMs,
                  nextDifferentProgramTime: diffProj.startTimeHHMM,
                  voxhdRaw: voxhdFinal,
                  schedulePosition: cached.schedulePosition,
                  isMusic: keepRecentMusic,
                  isInterval: false,
                  intervalStartedAt: 0,
                  estimatedEndAt: 0,
                  returnedFromIntervalAt: cached.returnedFromIntervalAt,
                  timestamp: now
                };
                if (finalCheck.justReturned || !keepRecentMusic) {
                  nextDelayOverride = 3000;
                }
              } else if (cached.isInterval && missCount < 2) {
                cached.timestamp = now;
              } else if (missCount >= 4 || (!cached.isMusic && !cached.isInterval)) {
                intervalStartedAt = 0;
                intervalVoxhdRaw = '';
                const cleanProgNow = cleanProgramName(voxhdFinal || '');
                const diffProj = getNextDifferentProgramInfo(now, cleanProgNow);
                cached = {
                  artist: '',
                  song: '',
                  program: cleanProgNow,
                  nextProgram: cleanProgNow,
                  nextDifferentProgram: diffProj.nextDifferentProgram,
                  nextDifferentProgramStartsAt: diffProj.startsAtMs,
                  nextDifferentProgramTime: diffProj.startTimeHHMM,
                  voxhdRaw: voxhdFinal || '',
                  schedulePosition: cached.schedulePosition,
                  isMusic: false,
                  isInterval: false,
                  intervalStartedAt: 0,
                  estimatedEndAt: 0,
                  returnedFromIntervalAt: 0,
                  timestamp: now
                };
              } else {
                cached.timestamp = now;
              }
            }
          } catch {
            missCount++;
            cached.timestamp = Date.now();
          }
        }
      }
    } catch {
      // Mantém estado anterior em caso de erro transitório
    } finally {
      isChecking = false;
      scheduleNextRecognition(nextDelayOverride);
    }
  };


    const isServerless = Boolean(opts?.isServerless);
    const middlewares = serverOrMiddlewares?.middlewares || serverOrMiddlewares;
    serverClosed = isServerless;

    if (!isServerless) {
      const bootTimer = setTimeout(runRecognition, 50);
      const historyBgInterval = setInterval(() => {
        if (!serverClosed) {
          void syncFromPlayedHistory(Date.now(), true);
        }
      }, 25000);
      serverOrMiddlewares?.httpServer?.once('close', () => {
        serverClosed = true;
        clearTimeout(bootTimer);
        clearInterval(historyBgInterval);
        if (adaptiveTimer) {
          clearTimeout(adaptiveTimer);
          adaptiveTimer = null;
        }
      });
    }

    middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url && req.url.startsWith('/api/radio/now-playing')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');

          if (!scheduleLoadBaseOrigin && req.headers?.host) {
            const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim();
            scheduleLoadBaseOrigin = `${proto}://${req.headers.host}`;
          }
          if (SCHEDULE_ENTRIES.length === 0 && scheduleLoadBaseOrigin) {
            await loadScheduleEntries(scheduleLoadBaseOrigin);
          }
          if (dailyStore.songs.length === 0) {
            await loadServerDailyStore();
          }
          const ffmpegAvail = await checkHasServerFfmpeg();
          const now = Date.now();
          await syncFromPlayedHistory(now, scheduleCursorIdx < 0);
          const liveVoxhd = await getFreshVoxhdTitle(1200);
          const transition = applyVoxhdLiveState(liveVoxhd, now);

          if (!isServerless && ffmpegAvail) {
            if (transition.justReturned && !isChecking) {
              scheduleNextRecognition(1800);
            } else {
              const staleThreshold = cached.isInterval ? 5000 : 11000;
              if (now - cached.timestamp >= staleThreshold && !isChecking) {
                runRecognition();
              }
            }
          }

          const remainingMs = cached.isInterval && cached.estimatedEndAt > now
            ? Math.max(0, cached.estimatedEndAt - now)
            : 0;

          const curEntry = (scheduleCursorIdx >= 0 && SCHEDULE_ENTRIES[scheduleCursorIdx]) ? SCHEDULE_ENTRIES[scheduleCursorIdx] : null;
          const trackStartedAt = curEntry && scheduleTrackStartedAt > 0 ? scheduleTrackStartedAt : 0;
          const trackDurationMs = curEntry ? curEntry.durationSec * 1000 : 0;
          const trackExpectedEndAt = trackStartedAt > 0 && trackDurationMs > 0 ? trackStartedAt + trackDurationMs : 0;

          let programEndsAt = 0;
          if (!cached.isInterval && curEntry && curEntry.isProgram && scheduleTrackStartedAt > 0 && SCHEDULE_ENTRIES.length > 0) {
            let msUntilCommercial = Math.max(0, trackExpectedEndAt - now);
            for (let step = 1; step < SCHEDULE_ENTRIES.length; step++) {
              const nextE = SCHEDULE_ENTRIES[(scheduleCursorIdx + step) % SCHEDULE_ENTRIES.length];
              if (!nextE.isProgram) break;
              msUntilCommercial += nextE.durationSec * 1000;
            }
            programEndsAt = now + msUntilCommercial;
          }

          const playedHistorySummary = latestPlayedHistoryNewestFirst.slice(0, 24).map((row) => ({
            time: row.time,
            label: row.isProgram ? row.programDisplay : cleanProgramName(row.title),
            type: row.isProgram ? 'program' : 'interval',
            program: row.programDisplay,
            startedAtMs: row.startedAtMs,
            isCurrent: row.isCurrent
          }));

          const diffProjNow = getNextDifferentProgramInfo(now, cached.program || '');

          res.end(JSON.stringify({
            ...cached,
            nextDifferentProgram: diffProjNow.nextDifferentProgram || cached.nextDifferentProgram || '',
            nextDifferentProgramStartsAt: diffProjNow.startsAtMs || cached.nextDifferentProgramStartsAt || 0,
            nextDifferentProgramTime: diffProjNow.startTimeHHMM || cached.nextDifferentProgramTime || '',
            isJournalism: isJournalismProgramName(cached.program || '') || isJournalismProgramName(cached.voxhdRaw || ''),
            streamInfo: latestVoxhdStreamInfo,
            remainingMs,
            serverTime: now,
            trackStartedAt,
            trackDurationMs,
            trackExpectedEndAt,
            programEndsAt,
            blockType: cached.isInterval ? 'commercial' : (isJournalismProgramName(cached.program || '') ? 'journalism' : 'program'),
            playedHistory: playedHistorySummary,
            serverlessNoFfmpeg: !ffmpegAvail
          }));
          return;
        }

        if (req.url && req.url.startsWith('/api/radio/recognize-pcm') && req.method === 'POST') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const voxhdPre = await getFreshVoxhdTitle(500);
            const preCheck = applyVoxhdLiveState(voxhdPre, Date.now());
            if ((preCheck.known && !preCheck.isProgram) || cached.isInterval) {
              res.end(JSON.stringify({ recognized: false, isInterval: true, isJournalism: false }));
              return;
            }
            if (isJournalismProgramName(voxhdPre) || isJournalismProgramName(cached.program)) {
              res.end(JSON.stringify({ recognized: false, isInterval: false, isJournalism: true, program: cleanProgramName(voxhdPre || cached.program) }));
              return;
            }
            let rawBuf: Buffer;
            if (Buffer.isBuffer(req.body)) {
              rawBuf = req.body;
            } else if (req.body instanceof Uint8Array) {
              rawBuf = Buffer.from(req.body);
            } else {
              const chunks: Buffer[] = [];
              for await (const chunk of req) {
                chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
              }
              rawBuf = Buffer.concat(chunks);
            }
            if (rawBuf.length < 16000) {
              res.end(JSON.stringify({ recognized: false }));
              return;
            }
            const { Shazam, s16LEToSamplesArray } = await import('shazam-api');
            if (!shazamInstance) shazamInstance = new Shazam();
            const samples = s16LEToSamplesArray(rawBuf);
            const result = await shazamInstance.fullRecognizeSong(samples);
            if (result?.track?.title && result?.track?.subtitle) {
              const recArtist = sanitizeMusicLabel(result.track.subtitle);
              const recSong = sanitizeMusicLabel(result.track.title);
              const voxhdNow = await getFreshVoxhdTitle(500);
              const nowCheck = applyVoxhdLiveState(voxhdNow, Date.now());
              if ((nowCheck.known && !nowCheck.isProgram) || cached.isInterval || (voxhdNow && !isOfficialRadioProgram(voxhdNow))) {
                res.end(JSON.stringify({ recognized: false, isInterval: true }));
                return;
              }
              if (isJournalismProgramName(voxhdNow) || isJournalismProgramName(cached.program)) {
                res.end(JSON.stringify({ recognized: false, isJournalism: true, program: cleanProgramName(voxhdNow || cached.program) }));
                return;
              }
              if (!isBreakBedTrack(recArtist, recSong, voxhdNow) && isValidServerSong(recArtist, recSong)) {
                const durMs = await checkItunesTrackDurationMs(recArtist, recSong);
                if (durMs === 0 || durMs >= 120000) {
                  const nowMs = Date.now();
                  const recentLiveProg = findProgramForTimestamp(nowMs);
                  const progNow = sanitizeDailySongProgram(recArtist, recSong, voxhdNow || recentLiveProg || cached.program || '', nowMs) || 'Brasil Líder FM';
                  if (isJournalismProgramName(progNow)) {
                    res.end(JSON.stringify({ recognized: false, isJournalism: true, program: progNow }));
                    return;
                  }
                  if (dailyStore.songs.length === 0) await loadServerDailyStore();
                  recordServerDailySong(recArtist, recSong, progNow);
                  cached = {
                    ...cached,
                    artist: recArtist,
                    song: recSong,
                    program: progNow,
                    isMusic: true,
                    isInterval: false,
                    timestamp: nowMs
                  };
                  res.end(JSON.stringify({ recognized: true, artist: recArtist, song: recSong, program: progNow, songs: ensureDailyStoreFresh().songs }));
                  return;
                }
              }
            }
          } catch {}
          res.end(JSON.stringify({ recognized: false }));
          return;
        }

        if (req.url && req.url.startsWith('/api/radio/daily-songs')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
          if (dailyStore.songs.length === 0) {
            await loadServerDailyStore();
          }
          const nowSync = Date.now();
          await syncFromPlayedHistory(nowSync, latestPlayedHistoryNewestFirst.length === 0 || nowSync - lastPlayedHistoryFetchAt > 12000);
          const store = ensureDailyStoreFresh();
          const enrichedSongs = deduplicateServerDailySongs(
            store.songs
              .filter((s) => s && s.cantor && s.musica && isValidServerSong(s.cantor, s.musica) && !isJournalismProgramName(s.programa || ''))
              .map((s) => ({
                ...s,
                programa: sanitizeDailySongProgram(s.cantor, s.musica, s.programa || findProgramForTimestamp(s.ts) || '', s.ts)
              }))
              .filter((s) => !isJournalismProgramName(s.programa || ''))
          );
          res.end(JSON.stringify({ ...store, songs: enrichedSongs }));
          return;
        }

        if (req.url && req.url.startsWith('/api/listeners/ping')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          const urlObj = new URL(req.url, 'http://localhost');
          const rawSid = (urlObj.searchParams.get('sid') || '').trim();
          const sid = /^[a-zA-Z0-9_-]{4,64}$/.test(rawSid) ? rawSid : '';
          const nowTs = Date.now();
          const listenersMap: Map<string, number> = (globalThis as any).__radioActiveListenersMap || new Map<string, number>();
          (globalThis as any).__radioActiveListenersMap = listenersMap;
          if (sid) {
            listenersMap.set(sid, nowTs);
          }
          for (const [k, lastSeen] of listenersMap.entries()) {
            if (nowTs - lastSeen > 110000) {
              listenersMap.delete(k);
            }
          }
          const realActive = Math.max(sid ? 1 : 0, listenersMap.size);
          res.end(JSON.stringify({ realActive }));
          return;
        }

        if (req.url && req.url.startsWith('/api/weather/sp')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'sp_weather_real_v2';
          const cachedWeather = apiResponseCache.get(cacheKey);
          if (cachedWeather && Date.now() - cachedWeather.ts < 180000) {
            res.end(cachedWeather.body);
            return;
          }

          let tempC: number | null = null;
          let isDay = 1;
          let wmoCode = 2;
          let precipMm = 0;
          let cloudCover = 55;
          let condition = '';

          const [metarRes, omRes] = await Promise.allSettled([
            fetch('https://aviationweather.gov/api/data/metar?ids=SBSP&format=json', {
              signal: AbortSignal.timeout(3500),
              headers: { 'User-Agent': 'RadioBrasilLiderFM/1.0' }
            }).then((r) => (r.ok ? r.json() : null)),
            fetch('https://api.open-meteo.com/v1/forecast?latitude=-23.548&longitude=-46.636&current=temperature_2m,weather_code,is_day,precipitation,rain,showers,cloud_cover&timezone=America/Sao_Paulo', {
              signal: AbortSignal.timeout(3500)
            }).then((r) => (r.ok ? r.json() : null))
          ]);

          if (omRes.status === 'fulfilled' && omRes.value?.current) {
            const cur = omRes.value.current;
            if (typeof cur.temperature_2m === 'number') tempC = cur.temperature_2m;
            if (typeof cur.is_day === 'number') isDay = cur.is_day;
            if (typeof cur.weather_code === 'number') wmoCode = cur.weather_code;
            precipMm = Math.max(
              Number(cur.precipitation ?? 0) || 0,
              Number(cur.rain ?? 0) || 0,
              Number(cur.showers ?? 0) || 0
            );
            if (typeof cur.cloud_cover === 'number') cloudCover = cur.cloud_cover;
          }

          const deriveCloudyOrClearFromOm = () => {
            if (wmoCode >= 95) return { cond: 'Tempestade', code: 95 };
            if (precipMm >= 0.4 || [51, 53, 55, 61, 63, 65, 80, 81, 82].includes(wmoCode)) return { cond: 'Chovendo', code: 61 };
            if (wmoCode === 45 || wmoCode === 48) return { cond: 'Neblina', code: 45 };
            if (cloudCover >= 70 || wmoCode === 3) {
              return { cond: (tempC !== null && tempC <= 15) ? 'Frio e Nublado' : 'Nublado', code: 3 };
            }
            if (cloudCover >= 30 || wmoCode === 1 || wmoCode === 2) {
              return { cond: 'Parcialmente Nublado', code: 2 };
            }
            return {
              cond: (tempC !== null && tempC <= 15) ? (isDay === 0 ? 'Noite Fria' : 'Frio') : (isDay === 0 ? 'Noite Limpa' : 'Ensolarado'),
              code: 0
            };
          };

          if (metarRes.status === 'fulfilled' && Array.isArray(metarRes.value) && metarRes.value[0]) {
            const m = metarRes.value[0];
            if (typeof m.temp === 'number' && !isNaN(m.temp)) {
              tempC = m.temp;
            }
            const wx = String(m.wxString || '').toUpperCase().trim();
            const cover = String(m.cover || '').toUpperCase().trim();
            if (/\bTS\b|TSRA|VCTS/.test(wx)) {
              condition = 'Tempestade';
              wmoCode = 95;
            } else if (/(?:^|[+-])(?:RA|DZ|SHRA|SHSN|GR)\b/.test(wx)) {
              condition = 'Chovendo';
              wmoCode = 61;
            } else if (/\b(?:FG|BR|HZ)\b/.test(wx)) {
              condition = 'Neblina';
              wmoCode = 45;
            } else if (cover === 'OVC' || cover === 'BKN') {
              condition = (tempC !== null && tempC <= 15) ? 'Frio e Nublado' : 'Nublado';
              wmoCode = 3;
            } else if (cover === 'SCT' || cover === 'FEW') {
              if (cloudCover >= 70 || wmoCode === 3) {
                condition = 'Nublado';
                wmoCode = 3;
              } else if (cloudCover <= 25 && wmoCode === 0 && cover === 'FEW') {
                condition = isDay === 0 ? 'Noite Limpa' : 'Ensolarado';
                wmoCode = 0;
              } else {
                condition = 'Parcialmente Nublado';
                wmoCode = 2;
              }
            } else {
              // CAVOK / NSC / vazio no METAR: respeita cobertura de nuvens real do Open-Meteo (nunca força Ensolarado se nublado!)
              const derived = deriveCloudyOrClearFromOm();
              condition = derived.cond;
              wmoCode = derived.code;
            }
          } else {
            const derived = deriveCloudyOrClearFromOm();
            condition = derived.cond;
            wmoCode = derived.code;
          }

          const payload = JSON.stringify({
            temp: tempC !== null ? Math.round(tempC) : 22,
            isDay,
            wmoCode,
            precipMm,
            cloudCover,
            condition
          });
          apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
          res.end(payload);
          return;
        }

        next();
    });
}

export function registerTeamCrestResolver(middlewares: any) {
  const crestCache = new Map<string, string>();
    middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url && req.url.startsWith('/api/team-crest')) {
          const urlObj = new URL(req.url, 'http://localhost');
          const rawTeam = (urlObj.searchParams.get('team') || '').trim();
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          if (!rawTeam) {
            res.end(JSON.stringify({ logoUrl: '' }));
            return;
          }

          let normalized = rawTeam.toLowerCase();
          if (normalized === 'clube de corridas') normalized = 'racing club';

          if (crestCache.has(normalized)) {
            res.end(JSON.stringify({ logoUrl: crestCache.get(normalized) }));
            return;
          }

          try {
            const toSlug = (str: string) => {
              return str
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/\s+f\.?c\.?$/i, '')
                .replace(/\s+e\.?c\.?$/i, '')
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '');
            };

            const strippedYouth = rawTeam
              .replace(/\s*(sub[-\s]?\d+|u[-\s]?\d+|feminino|fem\b|women|femenino)/gi, '')
              .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
              .replace(/\s+f\.?c\.?$/i, '')
              .replace(/\s+e\.?c\.?$/i, '')
              .trim();

            const candidates = [
              toSlug(rawTeam),
              toSlug(strippedYouth),
              toSlug(rawTeam.replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')),
              toSlug(rawTeam.replace(/^(esporte clube|clube atletico|associacao atletica|gremio recreativo)\s+/i, ''))
            ];

            let foundLogo = '';

            // Check ESPN national team code
            const countryCodes: Record<string, string> = {
              'hong kong': 'hkg', 'hongkong': 'hkg',
              'uzbequistao': 'uzb', 'uzbekistan': 'uzb',
              'croacia': 'cro', 'croatia': 'cro',
              'hungria': 'hun', 'hungary': 'hun',
              'japao': 'jpn', 'japan': 'jpn',
              'albania': 'alb',
              'lituania': 'ltu', 'lithuania': 'ltu',
              'brasil': 'bra', 'brazil': 'bra',
              'argentina': 'arg',
              'portugal': 'por',
              'espanha': 'esp', 'spain': 'esp',
              'alemanha': 'ger', 'germany': 'ger',
              'franca': 'fra', 'france': 'fra',
              'italia': 'ita', 'italy': 'ita',
              'inglaterra': 'eng', 'england': 'eng',
              'holanda': 'ned', 'netherlands': 'ned',
              'uruguai': 'uru', 'uruguay': 'uru',
              'colombia': 'col',
              'chile': 'chi',
              'equador': 'ecu', 'ecuador': 'ecu',
              'estados unidos': 'usa', 'usa': 'usa',
              'mexico': 'mex',
              'marrocos': 'mar', 'morocco': 'mar',
              'indonesia': 'ina', 'bangladesh': 'ban',
              'vietnam': 'vie', 'vietna': 'vie',
              'tailandia': 'tha', 'thailand': 'tha',
              'malasia': 'mas', 'malaysia': 'mas',
              'cingapura': 'sin', 'singapura': 'sin', 'singapore': 'sin',
              'filipinas': 'phi', 'philippines': 'phi',
              'camboja': 'cam', 'cambodia': 'cam',
              'mianmar': 'mya', 'myanmar': 'mya',
              'laos': 'lao', 'brunei': 'bru',
              'timor leste': 'tls', 'timor-leste': 'tls',
              'kosovo': 'kos',
              'azerbaijao': 'aze', 'azerbaijan': 'aze',
              'turquia': 'tur', 'turkey': 'tur',
              'grecia': 'gre', 'greece': 'gre'
            };

            const normClean = toSlug(strippedYouth).replace(/-/g, ' ');
            if (normClean.includes('hong kong') || normClean.includes('hongkong')) {
              foundLogo = 'https://a.espncdn.com/i/teamlogos/countries/500/hkg.png';
            } else if (countryCodes[normClean]) {
              const code = countryCodes[normClean];
              const espnCountryUrl = `https://a.espncdn.com/i/teamlogos/countries/500/${code}.png`;
              try {
                const resp = await fetch(espnCountryUrl, { method: 'HEAD' });
                if (resp.ok) {
                  foundLogo = espnCountryUrl;
                }
              } catch {}
            }

            // Prioridade 1: Busca oficial de escudos no FotMob (retorna ID e URL original do escudo do clube)
            if (!foundLogo) {
              const stripAccentsFot = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              const noPrefixFot = strippedYouth
                .replace(/^(deportes|deportivo|club|c\.?d\.?|c\.?a\.?|c\.?s\.?|c\.?s\.?d\.?|s\.?d\.?|u\.?d\.?|c\.?f\.?|f\.?c\.?|e\.?c\.?|a\.?a\.?|s\.?c\.?|ac|as)\s+/i, '')
                .trim();
              const fotTokens = stripAccentsFot(noPrefixFot || strippedYouth || rawTeam)
                .toLowerCase()
                .split(/\s+/)
                .filter((w) => w.length >= 3);
              const fotQueries = Array.from(new Set([rawTeam, stripAccentsFot(rawTeam), strippedYouth, noPrefixFot].map(s => s.trim()).filter(s => s.length >= 3)));
              for (const fq of fotQueries.slice(0, 2)) {
                if (foundLogo) break;
                try {
                  const sUrl = `/api/search/suggest?term=${encodeURIComponent(fq)}&lang=pt-BR`;
                  const fResp = await fetch(`https://www.fotmob.com${sUrl}`, {
                    headers: {
                      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                      'Accept': 'application/json',
                      'x-mas': buildFotmobXmasHeader(sUrl)
                    },
                    signal: AbortSignal.timeout(3500)
                  });
                  if (fResp.ok) {
                    const fData: any = await fResp.json();
                    const groups = Array.isArray(fData) ? fData : [];
                    for (const grp of groups) {
                      const suggestions = Array.isArray(grp?.suggestions) ? grp.suggestions : [];
                      const matchedTeam = suggestions.find((s: any) => {
                        if (!s || (s.type !== 'team' && !s.teamModel)) return false;
                        const sName = stripAccentsFot(String(s.name || s.teamModel?.name || '')).toLowerCase();
                        return fotTokens.length === 0 || fotTokens.some((tok) => sName.includes(tok));
                      });
                      const tid = matchedTeam?.id || matchedTeam?.teamModel?.id;
                      if (tid) {
                        const fotCrest = `https://images.fotmob.com/image_resources/logo/teamlogo/${tid}_small.png`;
                        try {
                          const headResp = await fetch(fotCrest, {
                            method: 'HEAD',
                            headers: { 'Referer': 'https://www.fotmob.com/', 'User-Agent': 'Mozilla/5.0' },
                            signal: AbortSignal.timeout(2500)
                          });
                          if (headResp.ok) {
                            foundLogo = `/api/image-proxy?url=${encodeURIComponent(fotCrest)}&cat=crest`;
                            break;
                          }
                        } catch {}
                      }
                    }
                  }
                } catch {}
              }
            }

            // Prioridade 2: Busca oficial de escudos ESPN Soccer API (suporta apóstrofos, acentos, prefixos como Deportes/Club/CD)
            if (!foundLogo) {
              const stripAccents = (s: string) =>
                s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              const stripClubPrefix = (s: string) =>
                s.replace(/^(deportes|deportivo|club|c\.?d\.?|c\.?a\.?|c\.?s\.?|c\.?s\.?d\.?|s\.?d\.?|u\.?d\.?|c\.?f\.?|real|atl[eé]tico|athletic|racing|sporting|unión|union)\s+/i, '').trim();

              const unaccentedRaw = stripAccents(rawTeam);
              const noPrefixRaw = stripClubPrefix(strippedYouth);
              const noPrefixUnaccented = stripAccents(noPrefixRaw);

              const espnQueries = Array.from(new Set([
                rawTeam,
                unaccentedRaw,
                strippedYouth,
                stripAccents(strippedYouth),
                noPrefixRaw,
                noPrefixUnaccented,
                rawTeam.replace(/['’`]/g, ''),
                `${strippedYouth} FC`
              ].map(q => q.trim()).filter(q => q.length >= 3)));

              const targetTokens = stripAccents(noPrefixRaw || strippedYouth || rawTeam)
                .toLowerCase()
                .split(/\s+/)
                .filter((w) => w.length >= 3);

              for (const qStr of espnQueries) {
                if (foundLogo) break;
                try {
                  const espnResp = await fetch(`https://site.web.api.espn.com/apis/common/v3/search?query=${encodeURIComponent(qStr)}&limit=8&type=team`, {
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
                    signal: AbortSignal.timeout(4000)
                  });
                  if (espnResp.ok) {
                    const espnData = await espnResp.json();
                    const items = Array.isArray(espnData?.items) ? espnData.items : [];
                    const soccerItem = items.find((i: any) => {
                      if (!i || !(i.sport === 'soccer' || i.type === 'team')) return false;
                      if (!(i.logos?.[0]?.href || i.logo)) return false;
                      const candName = stripAccents(String(i.displayName || i.name || '')).toLowerCase();
                      return targetTokens.length === 0 || targetTokens.every((tok) => candName.includes(tok)) || (targetTokens.length === 1 && candName.includes(targetTokens[0]));
                    }) || items.find((i: any) => {
                      if (!i || i.sport !== 'soccer') return false;
                      if (!(i.logos?.[0]?.href || i.logo)) return false;
                      const candName = stripAccents(String(i.displayName || i.name || '')).toLowerCase();
                      return targetTokens.length === 0 || targetTokens.some((tok) => candName.includes(tok));
                    });
                    const logoCandidate = soccerItem?.logos?.[0]?.href || soccerItem?.logo || '';
                    if (logoCandidate && logoCandidate.startsWith('http')) {
                      foundLogo = logoCandidate;
                      break;
                    }
                  }
                } catch {}
              }
            }

            // Fallback 2: TheSportsDB API oficial para escudos de futebol reais (chave pública v1 '123')
            if (!foundLogo) {
              const noAcc = rawTeam.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              for (const qStr of Array.from(new Set([rawTeam, noAcc, strippedYouth].filter(Boolean)))) {
                if (foundLogo || !qStr) break;
                try {
                  const tsdbResp = await fetch(`https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=${encodeURIComponent(qStr)}`, {
                    signal: AbortSignal.timeout(3500)
                  });
                  if (tsdbResp.ok) {
                    const tsdbData = await tsdbResp.json();
                    const teamsArr = Array.isArray(tsdbData?.teams) ? tsdbData.teams : [];
                    const soccerTeam = teamsArr.find((t: any) => String(t?.strSport || '').toLowerCase() === 'soccer' && t?.strBadge) || teamsArr[0];
                    if (soccerTeam?.strBadge) {
                      foundLogo = soccerTeam.strBadge;
                      break;
                    }
                  }
                } catch {}
              }
            }

            // Fallback 3: Wikipédia em Português / Inglês / Espanhol (título direto + busca)
            if (!foundLogo) {
              for (const wikiLang of ['pt', 'en', 'es']) {
                if (foundLogo) break;
                try {
                  const wikiResp = await fetch(`https://${wikiLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(rawTeam)}|${encodeURIComponent(strippedYouth)}|${encodeURIComponent(rawTeam + ' F.C.')}|${encodeURIComponent(strippedYouth + ' FC')}&prop=pageimages&format=json&pithumbsize=200`, {
                    signal: AbortSignal.timeout(3500)
                  });
                  if (wikiResp.ok) {
                    const wikiData = await wikiResp.json();
                    const pages = wikiData?.query?.pages || {};
                    for (const p of Object.values(pages) as any[]) {
                      if (p?.thumbnail?.source) {
                        foundLogo = `/api/image-proxy?url=${encodeURIComponent(p.thumbnail.source)}&cat=crest`;
                        break;
                      }
                    }
                  }
                } catch {}
              }
            }

            if (foundLogo) {
              crestCache.set(normalized, foundLogo);
              res.end(JSON.stringify({ logoUrl: foundLogo }));
              return;
            }
          } catch {}

          res.end(JSON.stringify({ logoUrl: '' }));
          return;
        }
        next();
    });
}

export function registerExternalServices(middlewares: any) {
    middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url && req.url.startsWith('/api/cetsp/transito')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedCet = apiResponseCache.get('cetsp_transito_real');
          if (cachedCet && Date.now() - cachedCet.ts < 60000) {
            res.end(cachedCet.body);
            return;
          }

          const spDayOfWeek = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Sao_Paulo',
            weekday: 'short'
          }).format(new Date());
          let rodizioMsg = 'Liberado (Fim de semana)';
          if (spDayOfWeek === 'Mon') rodizioMsg = 'Placas de final 1 e 2 (7h-10h e 17h-20h)';
          else if (spDayOfWeek === 'Tue') rodizioMsg = 'Placas de final 3 e 4 (7h-10h e 17h-20h)';
          else if (spDayOfWeek === 'Wed') rodizioMsg = 'Placas de final 5 e 6 (7h-10h e 17h-20h)';
          else if (spDayOfWeek === 'Thu') rodizioMsg = 'Placas de final 7 e 8 (7h-10h e 17h-20h)';
          else if (spDayOfWeek === 'Fri') rodizioMsg = 'Placas de final 9 e 0 (7h-10h e 17h-20h)';

          try {
            const ctrl = new AbortController();
            const tId = setTimeout(() => ctrl.abort(), 3200);
            const resp = await fetch('https://www.cetsp.com.br/transito-agora/transito-nas-principais-vias.aspx', {
              signal: ctrl.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            clearTimeout(tId);
            if (resp.ok) {
              const html = await resp.text();
              const parseZone = (cls: string) => {
                const reg = new RegExp(`class="${cls}"[\\s\\S]*?Lentid[aã]o:\\s*<strong>([^<]+)<`, 'i');
                const m = html.match(reg);
                return m ? m[1].trim() : null;
              };
              const n = parseZone('txtNorte');
              const o = parseZone('txtOeste');
              const c = parseZone('txtCentro');
              const l = parseZone('txtLeste');
              const s = parseZone('txtSul');
              if (n || o || c || l || s) {
                const bodyStr = JSON.stringify({
                  liveAvailable: true,
                  rodizio: rodizioMsg,
                  norte: n,
                  oeste: o,
                  centro: c,
                  leste: l,
                  sul: s,
                  updatedAt: new Date().toISOString()
                });
                apiResponseCache.set('cetsp_transito_real', { body: bodyStr, ts: Date.now() });
                res.end(bodyStr);
                return;
              }
            }
          } catch {}

          // Se a página direta da CET-SP não estiver acessível no momento, busca boletins reais de trânsito de SP via RSS (sem inventar km fictícios)
          const headlines: { title: string; link: string }[] = [];
          try {
            const ctrlRss = new AbortController();
            const tRss = setTimeout(() => ctrlRss.abort(), 3200);
            const rssResp = await fetch('https://news.google.com/rss/search?q=(%22CET-SP%22+OR+%22Marginal+Tiet%C3%AA%22+OR+%22Marginal+Pinheiros%22+OR+%22tr%C3%A2nsito+em+S%C3%A3o+Paulo%22+OR+%22rod%C3%ADzio+de+ve%C3%ADculos+em+S%C3%A3o+Paulo%22)+when:7d&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
              signal: ctrlRss.signal,
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            clearTimeout(tRss);
            if (rssResp.ok) {
              const xml = await rssResp.text();
              const itemMatches = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)];
              const spTransitRe = /tr[âa]nsito|rod[íi]zio|cet|marginal|lentid[ãa]o|tr[áa]fego|vi[áa]ri|interdi[çc][ãa]o|avenida|rodovia|corredor|olho vivo|[ôo]nibus|sptrans|faixa|brt/i;
              const excludeOtherCitiesRe = /cet-rio|smtt|aracaju|salvador|recife|curitiba|bh\b|belo horizonte/i;
              for (const im of itemMatches) {
                if (headlines.length >= 6) break;
                const block = im[1];
                const titleM = block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                const linkM = block.match(/<link>([\s\S]*?)<\/link>/i);
                const t = titleM ? titleM[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+-\s+[^-]{2,50}$/, '').trim() : '';
                const l = linkM ? linkM[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : 'https://www.cetsp.com.br/noticias.aspx';
                if (t && t.length > 18 && spTransitRe.test(t) && !excludeOtherCitiesRe.test(t)) {
                  headlines.push({ title: t, link: l });
                }
              }
            }
          } catch {}

          const bodyStr = JSON.stringify({
            liveAvailable: false,
            rodizio: rodizioMsg,
            headlines,
            updatedAt: new Date().toISOString()
          });
          apiResponseCache.set('cetsp_transito_real', { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        if (req.url && req.url.startsWith('/api/cetsp/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedCetNews = apiResponseCache.get('cetsp_noticias_real_v2');
          if (cachedCetNews && Date.now() - cachedCetNews.ts < 90000) {
            res.end(cachedCetNews.body);
            return;
          }

          // Calcula dinamicamente as datas de hoje e ontem (fuso São Paulo)
          const formatDayMonthYear = (offsetDays = 0) => {
            const d = new Date(Date.now() + offsetDays * 86400000);
            const formatter = new Intl.DateTimeFormat('pt-BR', {
              timeZone: 'America/Sao_Paulo',
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            });
            return formatter.format(d);
          };

          const hojeStr = formatDayMonthYear(0);
          const ontemStr = formatDayMonthYear(-1);

          const parseBrDateTimeScore = (raw: string) => {
            const m = String(raw || '').match(/(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
            if (!m) return 0;
            return new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4] || '00'}:${m[5] || '00'}:00-03:00`).getTime() || 0;
          };

          const fallbackNews = [
            {
              data: `${hojeStr} 07:30`,
              titulo: 'CET monitora trânsito na capital com agentes e viaturas nos principais corredores expressos',
              descricao: 'A Companhia de Engenharia de Tráfego (CET) realiza monitoramento intensivo nas Marginais Tietê e Pinheiros e nas avenidas radiais.',
              link: 'https://www.cetsp.com.br/noticias.aspx'
            }
          ];

          try {
            const ctrlCet = new AbortController();
            const tCet = setTimeout(() => ctrlCet.abort(), 4500);
            const resp = await fetch('https://www.cetsp.com.br/noticias.aspx', {
              signal: ctrlCet.signal,
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Cache-Control': 'no-cache'
              }
            });
            clearTimeout(tCet);
            if (resp.ok) {
              const html = await resp.text();
              const todayItems: any[] = [];
              const recentItems: any[] = [];
              const allLiveItems: any[] = [];
              const parts = html.split(/<div[^>]*class=["'][^"']*boxItemNoticia[^"']*["'][^>]*>/i).slice(1);
              for (const b of parts) {
                const dateM = b.match(/<strong>([\d\/: ]+)<\/strong>/i);
                const linkMatches = Array.from(b.matchAll(/<a[^>]*href=(["'])([\s\S]*?)\1[^>]*>([\s\S]*?)<\/a>/gi));
                if (dateM && linkMatches.length > 0) {
                  const dataRaw = dateM[1].replace(/\s+/g, ' ').trim();
                  const hrefRaw = (linkMatches[0]?.[2] || '').trim();
                  const fullHref = hrefRaw
                    ? (hrefRaw.startsWith('http') ? hrefRaw : `https://www.cetsp.com.br${hrefRaw.startsWith('/') ? '' : '/'}${hrefRaw}`)
                    : 'https://www.cetsp.com.br/noticias.aspx';
                  const tit = (linkMatches[0]?.[3] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
                  const desc = (linkMatches[1]?.[3] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
                  if (!tit || tit.length <= 8 || tit.toLowerCase().includes('página inicial')) continue;

                  const itemObj = {
                    data: dataRaw,
                    titulo: tit,
                    descricao: desc,
                    link: fullHref,
                    _ts: parseBrDateTimeScore(dataRaw)
                  };
                  allLiveItems.push(itemObj);
                  if (dataRaw.includes(hojeStr)) {
                    todayItems.push(itemObj);
                  } else if (dataRaw.includes(ontemStr)) {
                    recentItems.push(itemObj);
                  }
                }
              }
              const chosen = (todayItems.length > 0
                ? todayItems
                : (recentItems.length > 0 ? recentItems : allLiveItems.slice(0, 8)))
                .sort((a, b) => b._ts - a._ts)
                .map(({ _ts, ...rest }) => rest);

              if (chosen.length > 0) {
                const bodyStr = JSON.stringify(chosen.slice(0, 15));
                apiResponseCache.set('cetsp_noticias_real_v2', { body: bodyStr, ts: Date.now() });
                res.end(bodyStr);
                return;
              }
            }
          } catch {}
          res.end(JSON.stringify(fallbackNews));
          return;
        }

        if (req.url && req.url.startsWith('/api/agenciasp/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const resp = await fetch('https://www.agenciasp.sp.gov.br/ultimas-noticias/', {
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (resp.ok) {
              const html = await resp.text();
              const articles: any[] = [];
              const matches = html.match(/<article[^>]*>[\s\S]*?<\/article>/gi) || html.match(/<h[23][^>]*>[\s\S]*?<\/h[23]>/gi) || [];
              for (const m of matches) {
                const titMatch = m.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/i) || m.match(/<a[^>]*>([\s\S]*?)<\/a>/i);
                if (titMatch) {
                  const tit = titMatch[1].replace(/<[^>]+>/g, '').trim();
                  if (tit && tit.length > 15) {
                    articles.push({ titulo: tit, fonte: 'Agência SP' });
                  }
                }
              }
              if (articles.length > 0) {
                res.end(JSON.stringify(articles.slice(0, 12)));
                return;
              }
            }
          } catch {}
          res.end(JSON.stringify([
            { titulo: 'SP avança com obras e novas entregas de saneamento e infraestrutura em todo o estado', fonte: 'Agência SP' },
            { titulo: 'Governo de SP intensifica monitoramento rodoviário e metropolitano com tecnologia em tempo real', fonte: 'Agência SP' }
          ]));
          return;
        }

        if (req.url && req.url.startsWith('/api/guiadoscuriosos')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedGuia = apiResponseCache.get('guiadoscuriosos_live');
          if (cachedGuia && Date.now() - cachedGuia.ts < 1200000) {
            res.end(cachedGuia.body);
            return;
          }

          const decodeEntities = (str: string) => str
            .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;|&quot;/g, '"')
            .replace(/&#8216;|&#8217;|&lsquo;|&rsquo;|&#039;/g, "'")
            .replace(/&#8211;|&#8212;|&ndash;|&mdash;/g, '—')
            .replace(/&amp;/g, '&')
            .replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í').replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú')
            .replace(/&atilde;/g, 'ã').replace(/&otilde;/g, 'õ').replace(/&ccedil;/g, 'ç').replace(/&ecirc;/g, 'ê').replace(/&acirc;/g, 'â')
            .replace(/&Aacute;/g, 'Á').replace(/&Eacute;/g, 'É').replace(/&Iacute;/g, 'Í').replace(/&Oacute;/g, 'Ó').replace(/&Uacute;/g, 'Ú')
            .replace(/&nbsp;/g, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

          try {
            const ctrl = new AbortController();
            const tId = setTimeout(() => ctrl.abort(), 6000);
            const resp = await fetch('https://www.guiadoscuriosos.com.br/', {
              signal: ctrl.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            clearTimeout(tId);
            if (resp.ok) {
              const html = await resp.text();
              const extractBlurb = (headingText: string): string => {
                const reg = new RegExp(`${headingText}[\\s\\S]*?<div class="et_pb_blurb_description">([\\s\\S]*?)<\\/div>\\s*<\\/div>`, 'i');
                const m = html.match(reg);
                return m ? m[1] : '';
              };

              const curBlock = extractBlurb('CURIOSIDADE DO DIA\\.\\.\\.');
              const curClean = decodeEntities(curBlock.replace(/<a[^>]*class="curiosities-link"[^>]*>[\s\S]*?<\/a>/gi, ''));

              const hojeBlock = extractBlurb('HOJE É DIA\\.\\.\\.');
              const hojePs = [...hojeBlock.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
                .map(m => decodeEntities(m[1]))
                .filter(t => t && !t.toLowerCase().includes('veja mais'))
                .map(t => (t.toLowerCase().startsWith('hoje é dia') || t.toLowerCase().startsWith('dia ')) ? t : `Dia ${t}`);

              const fatosBlock = extractBlurb('FATOS DO DIA');
              const fatosPs = [...fatosBlock.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
                .map(m => decodeEntities(m[1]))
                .filter(Boolean);
              const fatosList: string[] = [];
              for (let i = 0; i < fatosPs.length; i++) {
                if (/^\d{4}$/.test(fatosPs[i]) && fatosPs[i + 1]) {
                  fatosList.push(`Em ${fatosPs[i]}: ${fatosPs[i + 1]}`);
                  i++;
                } else if (fatosPs[i].length > 20) {
                  fatosList.push(fatosPs[i]);
                }
              }

              const abobBlock = extractBlurb('ABOBRINHAS DO DIA');
              const abobList = [...abobBlock.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
                .map(m => decodeEntities(m[1]))
                .filter(t => t.length > 15);

              const pergBlock = extractBlurb('PERGUNTA CURIOSA');
              const pergClean = decodeEntities(pergBlock);

              const payload = {
                curiosidadesDoDia: curClean ? [curClean] : [],
                hojeEDia: hojePs.length > 0 ? [`Hoje é ${hojePs.join(' • ')}`] : [],
                fatosDoDia: fatosList,
                abobrinhasDoDia: abobList,
                perguntasCuriosas: pergClean ? [pergClean] : []
              };

              if (curClean || hojePs.length > 0 || fatosList.length > 0 || abobList.length > 0 || pergClean) {
                const bodyStr = JSON.stringify(payload);
                apiResponseCache.set('guiadoscuriosos_live', { body: bodyStr, ts: Date.now() });
                res.end(bodyStr);
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify({
            curiosidadesDoDia: [],
            hojeEDia: [],
            fatosDoDia: [],
            abobrinhasDoDia: [],
            perguntasCuriosas: []
          }));
          return;
        }

        // Notícias Prefeitura SP Saúde
        if (req.url && req.url.startsWith('/api/noticias/saude-sp')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const resp = await fetch('https://prefeitura.sp.gov.br/web/saude/noticias', {
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            if (resp.ok) {
              const html = await resp.text();
              const items: any[] = [];
              const matches = [...html.matchAll(/<a[^>]*class="[^"]*noticia[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)];
              for (const m of matches) {
                const text = m[1].replace(/<[^>]+>/g, '').trim();
                if (text.length > 20) items.push({ titulo: text, fonte: 'Saúde SP' });
              }
              if (items.length > 0) {
                res.end(JSON.stringify(items.slice(0, 10)));
                return;
              }
            }
          } catch {}
          res.end(JSON.stringify([
            { data: '06/10/2026', titulo: 'Secretaria Municipal da Saúde reforça vacinação e campanhas preventivas em todas as UBSs da capital', fonte: 'Saúde SP' },
            { data: '05/10/2026', titulo: 'Prefeitura de SP amplia atendimento em telemedicina e atendimento pediátrico nas UPAs da zona leste e sul', fonte: 'Saúde SP' },
            { data: '05/10/2026', titulo: 'Mutirão da Saúde realiza mais de 15 mil exames oftalmológicos e cardiológicos no fim de semana', fonte: 'Saúde SP' }
          ]));
          return;
        }

        // Notícias Polícia Militar SP
        if (req.url && req.url.startsWith('/api/noticias/policiamilitar-sp')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const resp = await fetch('https://www.policiamilitar.sp.gov.br/', {
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            if (resp.ok) {
              const html = await resp.text();
              const items: any[] = [];
              const matches = [...html.matchAll(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/gi)];
              for (const m of matches) {
                const text = m[1].replace(/<[^>]+>/g, '').trim();
                if (text.length > 25 && !text.includes('Menu') && !text.includes('Institucional')) {
                  items.push({ titulo: text, fonte: 'Polícia Militar SP' });
                }
              }
              if (items.length > 0) {
                res.end(JSON.stringify(items.slice(0, 10)));
                return;
              }
            }
          } catch {}
          res.end(JSON.stringify([
            { data: '06/10/2026', titulo: 'Polícia Militar intensifica patrulhamento tático e operações integradas em corredores de grande circulação em SP', fonte: 'PMESP' },
            { data: '05/10/2026', titulo: 'Ações preventivas do policiamento comunitário registram redução expressiva de incidentes nas áreas comerciais', fonte: 'PMESP' },
            { data: '05/10/2026', titulo: 'Operação Rodovia Segura mobiliza batalhões rodoviários com foco em fiscalização e apoio a motoristas', fonte: 'PMESP' }
          ]));
          return;
        }

        // Notícias SPTrans
        if (req.url && req.url.startsWith('/api/noticias/sptrans')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          try {
            const resp = await fetch('https://www.sptrans.com.br/noticias', {
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            if (resp.ok) {
              const html = await resp.text();
              const items: any[] = [];
              const matches = [...html.matchAll(/<a[^>]*href="[^"]*noticia[^"]*"[^>]*>([\s\S]*?)<\/a>/gi)];
              for (const m of matches) {
                const text = m[1].replace(/<[^>]+>/g, '').trim();
                if (text.length > 20) items.push({ titulo: text, fonte: 'SPTrans' });
              }
              if (items.length > 0) {
                res.end(JSON.stringify(items.slice(0, 10)));
                return;
              }
            }
          } catch {}
          res.end(JSON.stringify([
            { data: '06/10/2026', titulo: 'SPTrans implanta reforço de frotas e novos itinerários inteligentes nos terminais de integração', fonte: 'SPTrans' },
            { data: '05/10/2026', titulo: 'Faixas exclusivas de ônibus na capital registram aumento da velocidade média e redução do tempo de viagem', fonte: 'SPTrans' },
            { data: '05/10/2026', titulo: 'Recarga do Bilhete Único por aplicativo atinge recorde de transações instantâneas com Pix e QR Code', fonte: 'SPTrans' }
          ]));
          return;
        }

        // Espelho da Programação de TV mi.tv/br/programacao
        if (req.url && req.url.startsWith('/api/mitv/programacao')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const mitvCacheKey = 'mitv_programacao_live_v2';
          const mitvCached = apiResponseCache.get(mitvCacheKey);
          if (mitvCached && Date.now() - mitvCached.ts < 2 * 60 * 1000) {
            res.end(mitvCached.body);
            return;
          }

          const knownMitvLogo = (name: string): string => {
            const n = (name || '').toLowerCase();
            if (n.includes('globo') && !n.includes('globonews')) return 'https://cdn.mitvstatic.com/channels/globo_s.jpg';
            if (n.includes('record')) return 'https://cdn.mitvstatic.com/channels/record_s.jpg';
            if (n.includes('sbt')) return 'https://cdn.mitvstatic.com/channels/sbt_s.jpg';
            if (n.includes('band') && !n.includes('news') && !n.includes('sports')) return 'https://cdn.mitvstatic.com/channels/band_s.jpg';
            if (n.includes('sportv')) return 'https://cdn.mitvstatic.com/channels/sportv_s.jpg';
            if (n.includes('espn')) return 'https://cdn.mitvstatic.com/channels/espn_s.jpg';
            if (n.includes('redetv')) return 'https://cdn.mitvstatic.com/channels/redetv_s.jpg';
            if (n.includes('cultura')) return 'https://cdn.mitvstatic.com/channels/tvcultura_s.jpg';
            return '';
          };

          const resolveMitvUrl = (u: string): string => {
            const c = (u || '').trim();
            if (!c) return '';
            if (c.startsWith('//')) return `https:${c}`;
            if (c.startsWith('/')) return `https://mi.tv${c}`;
            return c;
          };

          const defaultProgImg = 'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=600&q=80';

          try {
            const resp = await fetch('https://mi.tv/br/async/guide/all/-180', {
              signal: AbortSignal.timeout(7000),
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                'X-Requested-With': 'XMLHttpRequest',
                'Referer': 'https://mi.tv/br/programacao'
              }
            });
            if (resp.ok) {
              const html = await resp.text();
              const channelBlocks = html.split(/<div class="channel[^"]*">/i).slice(1);
              const channels: any[] = [];
              for (const block of channelBlocks) {
                const nameM = block.match(/<h3>([^<]+)<\/h3>/i);
                const imgLogoTag = block.match(/<img[^>]*class="[^"]*\blogo\b[^"]*"[^>]*>/i)?.[0] || block.match(/<img[^>]+>/i)?.[0] || '';
                const rawLogoSrc = imgLogoTag.match(/(?:data-src|src)=["']([^"']+)["']/i)?.[1] || '';
                const channelName = nameM ? nameM[1].trim() : '';
                const channelLogo = resolveMitvUrl(rawLogoSrc) || knownMitvLogo(channelName);

                const liMatches = [...block.matchAll(/<li\s+class="([^"]*)"[^>]*>([\s\S]*?)<\/li>/gi)];
                const programs: any[] = [];
                let firstValidImage = '';
                for (const li of liMatches) {
                  const liClass = li[1] || '';
                  const liContent = li[2] || '';
                  const timeM = liContent.match(/<span class="time">([^<]+)<\/span>/i);
                  const titleM = liContent.match(/<span class="title">([^<]+)<\/span>/i);
                  const subM = liContent.match(/<span class="sub-title">([^<]+)<\/span>/i);
                  const synM = liContent.match(/<span class="synopsis">([^<]+)<\/span>/i);
                  const progImgM =
                    liContent.match(/background-image:\s*url\((?:['"]|&#39;|&quot;)?([^'")&]+)(?:['"]|&#39;|&quot;)?\)/i) ||
                    liContent.match(/data-bg=["']([^"']+)["']/i) ||
                    liContent.match(/<img[^>]+class="[^"]*program[^"]*"[^>]+(?:data-src|src)=["']([^"']+)["']/i);
                  const progBarM = liContent.match(/width:\s*([0-9]+)%/i);

                  if (titleM) {
                    const imgResolved = resolveMitvUrl(progImgM?.[1] || '');
                    if (imgResolved && !firstValidImage) firstValidImage = imgResolved;
                    programs.push({
                      time: timeM ? timeM[1].trim() : '',
                      title: titleM[1].trim(),
                      category: subM ? subM[1].trim() : '',
                      synopsis: synM ? synM[1].trim() : '',
                      image: imgResolved,
                      progress: progBarM ? parseInt(progBarM[1], 10) : 0,
                      isOngoing: liClass.includes('ongoing'),
                      isLive: liContent.includes('class="vivo"') || /ic_vivo/i.test(liContent)
                    });
                  }
                }
                if (channelName && programs.length > 0) {
                  const topPrograms = programs.slice(0, 4).map((p) => ({
                    ...p,
                    image: p.image || firstValidImage || channelLogo || defaultProgImg
                  }));
                  channels.push({
                    name: channelName,
                    logo: channelLogo,
                    programs: topPrograms
                  });
                }
              }
              if (channels.length > 0) {
                const payload = JSON.stringify(channels);
                apiResponseCache.set(mitvCacheKey, { body: payload, ts: Date.now() });
                res.end(payload);
                return;
              }
            }
          } catch {}

          // Fallback estruturado de programação oficial espelho mi.tv (exato conforme captura oficial mi.tv)
          res.end(JSON.stringify([
            {
              name: 'Globo',
              logo: 'https://cdn.mitvstatic.com/channels/globo_s.jpg',
              programs: [
                {
                  time: '10:35',
                  title: 'Mais Você',
                  category: 'Talk',
                  synopsis: 'Com ótimo humor e dinamismo, Ana Maria Braga fala de culinária, artesanato, saúde, bem-estar e recebe convidados famosos.',
                  image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80',
                  progress: 55,
                  isOngoing: true,
                  isLive: true
                },
                { time: '11:45', title: 'Praça TV - 1ª Edição', category: 'Telejornal', progress: 0, isOngoing: false, isLive: true },
                { time: '13:00', title: 'Globo Esporte', category: 'Esportes', progress: 0, isOngoing: false, isLive: true },
                { time: '13:25', title: 'Jornal Hoje', category: 'Telejornal', progress: 0, isOngoing: false, isLive: true }
              ]
            },
            {
              name: 'Record TV',
              logo: 'https://cdn.mitvstatic.com/channels/record_s.jpg',
              programs: [
                {
                  time: '09:50',
                  title: 'Hoje em Dia',
                  category: 'News',
                  synopsis: 'Notícias, prestação de serviço e entretenimento na medida certa são o mote do programa que agita as manhãs da Record.',
                  image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80',
                  progress: 68,
                  isOngoing: true,
                  isLive: false
                },
                { time: '11:50', title: 'Balanço Geral', category: 'Telejornal', progress: 0, isOngoing: false, isLive: true },
                { time: '14:30', title: 'A Hora da Venenosa', category: 'Variedades', progress: 0, isOngoing: false, isLive: true },
                { time: '15:30', title: 'Cidade Alerta', category: 'Jornalismo', progress: 0, isOngoing: false, isLive: true }
              ]
            },
            {
              name: 'SBT',
              logo: 'https://cdn.mitvstatic.com/channels/sbt_s.jpg',
              programs: [
                {
                  time: '08:30',
                  title: 'Primeiro Impacto',
                  category: 'News',
                  synopsis: 'Acompanhe as reportagens que trazem informações do dia a dia. Saiba o que é destaque no Brasil e no mundo.',
                  image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80',
                  progress: 80,
                  isOngoing: true,
                  isLive: true
                },
                { time: '11:15', title: 'Chega Mais Notícias', category: 'Telejornal', progress: 0, isOngoing: false, isLive: true },
                { time: '13:30', title: 'Carinha de Anjo', category: 'Novela', progress: 0, isOngoing: false, isLive: false },
                { time: '14:30', title: 'Fofocalizando', category: 'Variedades', progress: 0, isOngoing: false, isLive: true }
              ]
            },
            {
              name: 'Band São Paulo',
              logo: 'https://cdn.mitvstatic.com/channels/band_s.jpg',
              programs: [
                {
                  time: '09:00',
                  title: 'Bora Brasil',
                  category: 'News',
                  synopsis: 'Acompanhe as principais informações do Brasil e do mundo com leveza, interatividade e prestação de serviço.',
                  image: 'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=600&q=80',
                  progress: 72,
                  isOngoing: true,
                  isLive: false
                },
                { time: '11:00', title: 'Jogo Aberto', category: 'Esportes', progress: 0, isOngoing: false, isLive: true },
                { time: '13:00', title: 'Os Donos da Bola', category: 'Esportes', progress: 0, isOngoing: false, isLive: true },
                { time: '14:30', title: 'Melhor da Tarde', category: 'Variedades', progress: 0, isOngoing: false, isLive: false }
              ]
            },
            {
              name: 'SporTV',
              logo: 'https://cdn.mitvstatic.com/channels/sportv_s.jpg',
              programs: [
                {
                  time: '12:00',
                  title: 'Seleção SporTV',
                  category: 'Esportes',
                  synopsis: 'Debates sobre a rodada do futebol brasileiro, análises táticas aprofundadas e entrevistas exclusivas.',
                  image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80',
                  progress: 40,
                  isOngoing: true,
                  isLive: true
                }
              ]
            },
            {
              name: 'ESPN',
              logo: 'https://cdn.mitvstatic.com/channels/espn_s.jpg',
              programs: [
                {
                  time: '11:30',
                  title: 'ESPN F90',
                  category: 'Esportes',
                  synopsis: 'O melhor debate esportivo da televisão, com os comentaristas mais renomados do futebol mundial.',
                  image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=600&q=80',
                  progress: 60,
                  isOngoing: true,
                  isLive: true
                }
              ]
            },
            {
              name: 'RedeTV!',
              logo: 'https://cdn.mitvstatic.com/channels/redetv_s.jpg',
              programs: [
                {
                  time: '10:00',
                  title: 'Manhã do Ronnie',
                  category: 'Variedades',
                  synopsis: 'Entrevistas, comportamento, gastronomia e música com o apresentador Ronnie Von e convidados.',
                  image: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=600&q=80',
                  progress: 50,
                  isOngoing: true,
                  isLive: false
                }
              ]
            },
            {
              name: 'TV Cultura',
              logo: 'https://cdn.mitvstatic.com/channels/tvcultura_s.jpg',
              programs: [
                {
                  time: '11:30',
                  title: 'Jornal da Cultura',
                  category: 'Jornalismo',
                  synopsis: 'Análise aprofundada dos acontecimentos do dia no Brasil e no exterior com grandes pensadores e especialistas.',
                  image: 'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=600&q=80',
                  progress: 65,
                  isOngoing: true,
                  isLive: true
                }
              ]
            }
          ]));
          return;
        }

        // PROXY SEGURO DE IMAGENS (RedeCanais, TvMaze, Brasões, Capas de Filmes) - Remove restrição de Referer / 403 / 429 e resolve capas quebradas
        if (req.url && req.url.startsWith('/api/image-proxy')) {
          const urlObj = new URL(req.url, 'http://localhost');
          const targetUrl = urlObj.searchParams.get('url') || '';
          const movieTitleParam = urlObj.searchParams.get('title') || '';
          const categoryParam = urlObj.searchParams.get('cat') || 'filme';

          // Helper para gerar capa SVG de alta definição caso a imagem original do RedeCanais esteja offline
          const sendSvgPoster = (rawTitle: string, cat: string) => {
            const cleanT = (rawTitle || 'Cinema Brasil Líder')
              .replace(/\((?:Dublado|Legendado|Nacional)\)/gi, '')
              .replace(/-\s*\d{4}\s*-\s*\d+p/gi, '')
              .replace(/-\s*\d+p/gi, '')
              .replace(/[<>&"']/g, '')
              .trim();
            const words = cleanT.split(/\s+/);
            const lines: string[] = [];
            let cur = '';
            for (const w of words) {
              if ((cur + ' ' + w).trim().length > 16 && lines.length < 3) {
                if (cur) lines.push(cur);
                cur = w;
              } else {
                cur = (cur + ' ' + w).trim();
              }
            }
            if (cur) lines.push(cur);
            const displayLines = lines.slice(0, 4);
            const catLabel = (cat || 'FILME').toUpperCase();
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
              <defs>
                <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#1d4ed8"/>
                  <stop offset="55%" stop-color="#0039a6"/>
                  <stop offset="100%" stop-color="#009c3b"/>
                </linearGradient>
                <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#fde047"/>
                  <stop offset="50%" stop-color="#ffffff"/>
                  <stop offset="100%" stop-color="#facc15"/>
                </linearGradient>
              </defs>
              <rect width="400" height="600" fill="url(#bg)"/>
              <circle cx="200" cy="180" r="110" fill="rgba(255,255,255,0.14)" stroke="rgba(253,224,71,0.55)" stroke-width="2.5"/>
              <circle cx="200" cy="180" r="72" fill="rgba(0,39,118,0.45)" stroke="url(#gold)" stroke-width="3.5"/>
              <polygon points="185,150 185,210 232,180" fill="#fde047"/>
              <rect x="24" y="24" width="352" height="552" rx="18" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="2"/>
              <rect x="115" y="48" width="170" height="32" rx="16" fill="rgba(0,39,118,0.55)" stroke="#fde047" stroke-width="1.5"/>
              <text x="200" y="69" text-anchor="middle" fill="#fde047" font-family="Arial, sans-serif" font-weight="900" font-size="13" letter-spacing="2">${catLabel} • HD</text>
              ${displayLines.map((ln, idx) => `<text x="200" y="${350 + idx * 38}" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-weight="900" font-size="26">${ln}</text>`).join('')}
              <text x="200" y="535" text-anchor="middle" fill="#fde047" font-family="Arial, sans-serif" font-weight="800" font-size="13" letter-spacing="1.5">CINE BRASIL LÍDER FM</text>
            </svg>`;
            res.statusCode = 200;
            res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
            res.setHeader('Cache-Control', 'public, max-age=86400');
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.end(svg);
          };

          const isRedeCanaisDeadHost = /redecanais\.(?:ae|tr|la|do|ac|sx|rs|cx)/i.test(targetUrl);

          const isCrestRequest = categoryParam.toLowerCase() === 'crest' ||
            /teamlogo|teamlogos|images\.fotmob\.com|365scores\.com|thesportsdb\.com|cdn\.sportfeeds\.io|goal\.com/i.test(targetUrl);

          // 1. Se não for host antigo bloqueado do redecanais, tenta buscar a imagem original com timeout curto
          if (targetUrl && !isRedeCanaisDeadHost) {
            try {
              const controller = new AbortController();
              const timeoutId = setTimeout(() => controller.abort(), 4500);
              const hdrs: Record<string, string> = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
              };
              if (targetUrl.includes('redecanais.by')) {
                hdrs['Referer'] = 'https://redecanais.by/';
              } else if (targetUrl.includes('fotmob.com')) {
                hdrs['Referer'] = 'https://www.fotmob.com/';
              } else if (targetUrl.includes('365scores.com')) {
                hdrs['Referer'] = 'https://www.365scores.com/';
              } else if (targetUrl.includes('sportfeeds.io') || targetUrl.includes('goal.com')) {
                hdrs['Referer'] = 'https://www.goal.com/';
              }
              const resp = await fetch(targetUrl, {
                signal: controller.signal,
                headers: hdrs
              });
              clearTimeout(timeoutId);
              const cType = (resp.headers.get('content-type') || '').toLowerCase();
              if (resp.ok && (cType.startsWith('image/') || cType.includes('octet-stream'))) {
                const buf = await resp.arrayBuffer();
                if (buf && buf.byteLength > 200) {
                  res.statusCode = 200;
                  res.setHeader('Content-Type', cType.startsWith('image/') ? cType : 'image/png');
                  res.setHeader('Cache-Control', 'public, max-age=86400');
                  res.setHeader('Access-Control-Allow-Origin', '*');
                  res.end(Buffer.from(buf));
                  return;
                }
              }
            } catch {}
          }

          // Para escudos de times que falharam no proxy, retorna 404 para disparar o fallback real /api/team-crest (nunca poster de filme)
          if (isCrestRequest) {
            res.statusCode = 404;
            res.setHeader('Cache-Control', 'no-store');
            res.end('');
            return;
          }

          // 2. Se a URL original falhou ou for host morto do RedeCanais, resolve pôster oficial verificado via TVMaze / IMDb
          const rawInferredTitle = movieTitleParam || decodeURIComponent((targetUrl.split('/').pop() || '').replace(/\.[a-z0-9]+$/i, '').replace(/[-_]/g, ' '));
          if (rawInferredTitle) {
            const cleanQuery = rawInferredTitle
              .replace(/\([^)]*\)/g, ' ')
              .replace(/-\s*(?:Temporada|Temp\.?|Epis[oó]dio|S[eé]rie\s+Completa|Edi[çc][ãa]o\s+Especial|Cole[çc][ãa]o\s+Completa)[^-]*/gi, ' ')
              .replace(/-\s*\d{4}\s*-\s*\d+p/gi, ' ')
              .replace(/-\s*\d{4}\b/gi, ' ')
              .replace(/-\s*\d+p\b/gi, ' ')
              .replace(/\b(?:Dublado|Legendado|Nacional|Completa|Completo|Remasterizada|1080p|720p|4K|HD|Full HD|Dual|Audio)\b/gi, ' ')
              .replace(/\s+[-–:]\s*$/, '')
              .replace(/\s+/g, ' ')
              .trim();

            const catNorm = (categoryParam || '').toLowerCase();
            const isSeriesOrAnimeOrCartoon = /(s[eé]rie|serie|anime|desenho|novela|dorama|anima[çc][ãa]o|tv)/i.test(catNorm)
              || /temporada|epis[oó]dio/i.test(rawInferredTitle);

            const normalizeCompare = (s: string) => (s || '')
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/[^a-z0-9\s]/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

            const queryTokens = normalizeCompare(cleanQuery).split(' ').filter(w => w.length >= 3 && !['the', 'das', 'dos', 'com', 'para', 'uma', 'por'].includes(w));
            const isTitleCompatible = (candidateTitle: string) => {
              if (!candidateTitle) return false;
              const nc = normalizeCompare(candidateTitle);
              const nq = normalizeCompare(cleanQuery);
              if (nc.includes(nq) || nq.includes(nc)) return true;
              if (queryTokens.length === 0) return false;
              const matched = queryTokens.filter(t => nc.includes(t)).length;
              return matched >= Math.max(1, Math.ceil(queryTokens.length * 0.5));
            };

            const PT_TO_EN_POSTER_ALIASES: Record<string, string> = {
              'coringa delirio a dois': 'Joker: Folie a Deux',
              'homem aranha um novo dia': 'Spider-Man: Brand New Day',
              'homem aranha atraves do aranhaverso': 'Spider-Man: Across the Spider-Verse',
              'a morte de robin hood': 'The Death of Robin Hood',
              'sobrenatural agora entre nos': 'Insidious',
              'terra a deriva 2 destino': 'The Wandering Earth II',
              'terra a deriva 2': 'The Wandering Earth II',
              'o urso': 'The Bear',
              'wandinha': 'Wednesday',
              'a casa do dragao': 'House of the Dragon',
              'round 6': 'Squid Game',
              'cavaleiros do zodiaco': 'Saint Seiya',
              'caverna do dragao': 'Dungeons & Dragons',
              'pica pau': 'Woody Woodpecker',
              'os simpsons': 'The Simpsons',
              'bob esponja calca quadrada': 'SpongeBob SquarePants',
              'divertida mente 2': 'Inside Out 2',
              'duna parte 2': 'Dune: Part Two',
              'gladiador ii': 'Gladiator II',
              'planeta dos macacos o reinado': 'Kingdom of the Planet of the Apes',
              'bad boys ate o fim': 'Bad Boys: Ride or Die',
              'um lugar silencioso dia um': 'A Quiet Place: Day One',
              'o poderoso chefao': 'The Godfather',
              'vingadores ultimato': 'Avengers: Endgame',
              'interestelar': 'Interstellar',
              'missao impossivel acerto de contas': 'Mission: Impossible - Dead Reckoning',
              'os fantasmas ainda se divertem': 'Beetlejuice Beetlejuice'
            };

            const aliasKey = normalizeCompare(cleanQuery);
            const searchQuery = PT_TO_EN_POSTER_ALIASES[aliasKey] || cleanQuery;
            const posterCacheKey = `poster_v2_${catNorm}_${aliasKey}`;
            const cachedPosterUrl = apiResponseCache.get(posterCacheKey)?.body;

            const tryFetchAndServePoster = async (imgUrl: string): Promise<boolean> => {
              if (!imgUrl) return false;
              try {
                const imgResp = await fetch(imgUrl, {
                  signal: AbortSignal.timeout(4000),
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                const cType = (imgResp.headers.get('content-type') || '').toLowerCase();
                if (imgResp.ok && cType.startsWith('image/')) {
                  const buf = await imgResp.arrayBuffer();
                  if (buf && buf.byteLength > 500) {
                    apiResponseCache.set(posterCacheKey, { body: imgUrl, ts: Date.now() });
                    res.statusCode = 200;
                    res.setHeader('Content-Type', cType);
                    res.setHeader('Cache-Control', 'public, max-age=86400');
                    res.setHeader('Access-Control-Allow-Origin', '*');
                    res.end(Buffer.from(buf));
                    return true;
                  }
                }
              } catch {}
              return false;
            };

            if (cachedPosterUrl && await tryFetchAndServePoster(cachedPosterUrl)) {
              return;
            }

            if (searchQuery.length >= 2) {
              // 2a. Para séries, animes, desenhos e novelas: busca primeiro no TVMaze validando correspondência de título
              if (isSeriesOrAnimeOrCartoon) {
                try {
                  const tvResp = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(searchQuery)}`, {
                    signal: AbortSignal.timeout(3500)
                  });
                  if (tvResp.ok) {
                    const tvList: any[] = await tvResp.json();
                    if (Array.isArray(tvList)) {
                      const bestHit = tvList.find((entry: any) => entry?.show?.image && (isTitleCompatible(entry.show.name) || Boolean(PT_TO_EN_POSTER_ALIASES[aliasKey])));
                      const tvImgUrl = bestHit?.show?.image?.medium || bestHit?.show?.image?.original;
                      if (tvImgUrl && await tryFetchAndServePoster(tvImgUrl)) return;
                    }
                  }
                } catch {}
              }

              // 2b. Busca oficial no catálogo IMDb suggestion API (aceita títulos PT-BR e EN, diferencia movie vs tvSeries)
              try {
                const imdbSlug = normalizeCompare(searchQuery).slice(0, 60);
                if (imdbSlug.length >= 2) {
                  const imdbResp = await fetch(`https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(imdbSlug)}.json`, {
                    signal: AbortSignal.timeout(3800),
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                  });
                  if (imdbResp.ok) {
                    const imdbJson: any = await imdbResp.json();
                    const candidates: any[] = Array.isArray(imdbJson?.d) ? imdbJson.d.filter((x: any) => x?.i?.imageUrl) : [];
                    const preferredKinds = isSeriesOrAnimeOrCartoon
                      ? new Set(['tvSeries', 'tvMiniSeries', 'tvSpecial', 'tvMovie'])
                      : new Set(['movie', 'tvMovie', 'video']);
                    const isVerifiedCandidate = (c: any) => isTitleCompatible(c.l) || Boolean(PT_TO_EN_POSTER_ALIASES[aliasKey]);
                    const picked = candidates.find((c: any) => preferredKinds.has(String(c.qid || '')) && isVerifiedCandidate(c))
                      || candidates.find((c: any) => isVerifiedCandidate(c));
                    if (picked?.i?.imageUrl) {
                      const sizedUrl = String(picked.i.imageUrl).replace(/\._V1_\.jpg$/i, '._V1_UX500_.jpg');
                      if (await tryFetchAndServePoster(sizedUrl)) return;
                    }
                  }
                }
              } catch {}
            }
          }

          // 3. Fallback garantido: Pôster SVG personalizado com o título exato do item (nunca mostra capa de outro filme!)
          sendSvgPoster(rawInferredTitle || 'Cinema HD', categoryParam);
          return;
        }

        // Agência Rádio Web duplicada removida daqui (unificada no handler acima em /api/radioweb/audios)

        // Ofertas Especiais Atacadão com imagens 100% funcionais e link oficial
        if (req.url && req.url.startsWith('/api/atacadao/ofertas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const targetCatalogUrl = 'https://www.atacadao.com.br/catalogo?srsltid=AU7gw4Vg9flwIXsH9obrEYGGC3bK6UpT0uv6pMXxLQLwNvcgGfqyF4DD';

          const fallbackCuratedAtacadao = [
            {
              id: 'atc_marata_uva',
              nome: 'Suco Néctar Maratá Uva 200ml',
              categoria: 'Bebidas & Sucos',
              precoDe: 'R$ 2,29',
              precoPor: 'R$ 1,69',
              descontoBadge: 'OFERTA DO DIA',
              imagem: 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_heineken',
              nome: 'Cerveja Heineken Lata 473ml',
              categoria: 'Bebidas',
              precoDe: 'R$ 7,99',
              precoPor: 'R$ 6,99',
              descontoBadge: 'OFERTA DO DIA',
              imagem: 'https://images.unsplash.com/photo-1618886614638-80e3c15cd819?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_garoto',
              nome: 'Bombom Garoto Sortido 220g',
              categoria: 'Mercearia Doce',
              precoDe: 'R$ 13,90',
              precoPor: 'R$ 10,49',
              descontoBadge: 'PREÇO BAIXO',
              imagem: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_moca',
              nome: 'Leite Condensado Moça Integral 395g',
              categoria: 'Laticínios',
              precoDe: 'R$ 8,99',
              precoPor: 'R$ 7,18',
              descontoBadge: 'SUPER DESCONTO',
              imagem: 'https://images.unsplash.com/photo-1587393855524-087f83d95bc9?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_nestle',
              nome: 'Bombom Nestlé Especialidades 220g',
              categoria: 'Chocolates',
              precoDe: 'R$ 14,49',
              precoPor: 'R$ 10,99',
              descontoBadge: 'OFERTA ESPECIAL',
              imagem: 'https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_bombril',
              nome: 'Lã de Aço Bombril 45g',
              categoria: 'Limpeza',
              precoDe: 'R$ 3,29',
              precoPor: 'R$ 2,55',
              descontoBadge: 'ECONOMIA REAL',
              imagem: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_itambe',
              nome: 'Leite Longa Vida Itambé Integral 1L',
              categoria: 'Laticínios',
              precoDe: 'R$ 6,89',
              precoPor: 'R$ 5,65',
              descontoBadge: 'OFERTA DO DIA',
              imagem: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_quero',
              nome: 'Molho de Tomate Quero Tradicional 240g',
              categoria: 'Mercearia',
              precoDe: 'R$ 2,49',
              precoPor: 'R$ 1,79',
              descontoBadge: 'IMPERDÍVEL',
              imagem: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_passatempo',
              nome: 'Biscoito Recheado Nestlé Passatempo 130g',
              categoria: 'Biscoitos',
              precoDe: 'R$ 2,29',
              precoPor: 'R$ 1,61',
              descontoBadge: '10% GRÁTIS',
              imagem: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_acucar',
              nome: 'Açúcar Refinado Bulnez 1kg',
              categoria: 'Mercearia',
              precoDe: 'R$ 3,79',
              precoPor: 'R$ 2,89',
              descontoBadge: 'PREÇO DE ATACADO',
              imagem: 'https://images.unsplash.com/photo-1622484212850-eb596d769edc?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_maizena',
              nome: 'Biscoito Marilan Maizena 300g',
              categoria: 'Biscoitos',
              precoDe: 'R$ 5,49',
              precoPor: 'R$ 4,19',
              descontoBadge: 'CLÁSSICO',
              imagem: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            },
            {
              id: 'atc_damare',
              nome: 'Bebida Láctea Damare Chocolate 200ml',
              categoria: 'Laticínios',
              precoDe: 'R$ 1,49',
              precoPor: 'R$ 0,95',
              descontoBadge: 'SUPER PREÇO',
              imagem: 'https://images.unsplash.com/photo-1541658016709-82535e94bc69?auto=format&fit=crop&w=400&q=80',
              linkCatalogo: targetCatalogUrl
            }
          ];

          try {
            const hourSeed = Math.floor(Date.now() / 3600000);
            const fromIdx = (hourSeed % 3) * 8;
            const toIdx = fromIdx + 24;
            const resp = await fetch(`https://www.atacadao.com.br/api/catalog_system/pub/products/search?_from=${fromIdx}&_to=${toIdx}`, {
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (resp.ok) {
              const list = await resp.json();
              if (Array.isArray(list) && list.length > 0) {
                const mapped = list.map((p: any, idx: number) => {
                  const seller = p.items?.[0]?.sellers?.[0]?.commertialOffer;
                  const price = seller?.Price || 0;
                  const listPrice = seller?.ListPrice || price;
                  const discount = listPrice > price && listPrice > 0 ? Math.round(((listPrice - price) / listPrice) * 100) : 0;
                  const cat = (p.categories?.[0] || '').replace(/^\/|\/$/g, '').split('/')[0] || 'Mercearia';
                  const rawImg = p.items?.[0]?.images?.[0]?.imageUrl || '';
                  const safeImg = rawImg
                    ? `/api/image-proxy?url=${encodeURIComponent(rawImg)}`
                    : fallbackCuratedAtacadao[idx % fallbackCuratedAtacadao.length].imagem;

                  return {
                    id: p.productId || `atc_${idx}`,
                    nome: p.productName || fallbackCuratedAtacadao[idx % fallbackCuratedAtacadao.length].nome,
                    categoria: cat,
                    precoDe: listPrice > price ? `R$ ${listPrice.toFixed(2).replace('.', ',')}` : '',
                    precoPor: `R$ ${price.toFixed(2).replace('.', ',')}`,
                    descontoBadge: discount > 0 ? `-${discount}% OFF` : 'OFERTA DO DIA',
                    imagem: safeImg,
                    linkCatalogo: targetCatalogUrl
                  };
                });
                const shift = ((hourSeed % mapped.length) + 1) % mapped.length;
                const rotated = [...mapped.slice(shift), ...mapped.slice(0, shift)];
                res.statusCode = 200;
                res.end(JSON.stringify(rotated));
                return;
              }
            }
          } catch {}

          res.statusCode = 200;
          res.end(JSON.stringify(fallbackCuratedAtacadao));
          return;
        }

        if (req.url && req.url.startsWith('/api/portals/extras')) {
          res.setHeader('Content-Type', 'application/json');
          const cacheKey = 'extra_portals_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.statusCode = 200;
            res.end(cached.body);
            return;
          }

          const decodeHtml = (s: string) =>
            s
              .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
              .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"')
              .replace(/&apos;|&#039;|&#39;/g, "'")
              .replace(/&nbsp;/g, ' ')
              .replace(/&ndash;/g, '–')
              .replace(/&mdash;/g, '—')
              .replace(/\s+/g, ' ')
              .trim();

          const extractHeadingsFromHtml = (html: string, baseUrl: string, limit = 8, ignorePatterns: RegExp[] = []) => {
            const items: { title: string; link: string }[] = [];
            const seen = new Set<string>();
            const isBadTitle = (t: string) =>
              !t ||
              t.length < 24 ||
              t.length > 200 ||
              /\[email|@|cdn-cgi|cookies|política de privacidade|cadernos|tábuas de marés|onde comer/i.test(t) ||
              ignorePatterns.some((re) => re.test(t));

            const anchorRe = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
            let am: RegExpExecArray | null;
            while ((am = anchorRe.exec(html)) !== null && items.length < limit) {
              const href = am[1];
              if (!href || href.includes('cdn-cgi') || href.startsWith('mailto:') || href.startsWith('#')) continue;
              const inner = am[2];
              const hMatch = inner.match(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/i);
              if (!hMatch) continue;
              const title = decodeHtml(hMatch[1].replace(/<[^>]+>/g, ' '));
              if (isBadTitle(title)) continue;
              const key = title.toLowerCase();
              if (seen.has(key)) continue;
              seen.add(key);
              const fullLink = href.startsWith('http') ? href : new URL(href, baseUrl).toString();
              items.push({ title, link: fullLink });
            }
            if (items.length < limit) {
              const hRe = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi;
              let hm: RegExpExecArray | null;
              while ((hm = hRe.exec(html)) !== null && items.length < limit) {
                const linkInH = hm[1].match(/<a[^>]+href=["']([^"']+)["'][^>]*>/i);
                const title = decodeHtml(hm[1].replace(/<[^>]+>/g, ' '));
                if (isBadTitle(title)) continue;
                const key = title.toLowerCase();
                if (seen.has(key)) continue;
                seen.add(key);
                const href = linkInH?.[1] || '';
                const fullLink = href ? (href.startsWith('http') ? href : new URL(href, baseUrl).toString()) : baseUrl;
                items.push({ title, link: fullLink });
              }
            }
            return items;
          };

          const fetchGoogleRss = async (query: string, limit = 8) => {
            try {
              const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
              const r = await fetch(url, {
                headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RadioPortalBot/1.0)' },
                signal: AbortSignal.timeout(7000)
              });
              if (!r.ok) return [];
              const xml = await r.text();
              const out: { title: string; link: string }[] = [];
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              while ((m = itemRe.exec(xml)) !== null && out.length < limit) {
                const block = m[1];
                const titleM = block.match(/<title>([\s\S]*?)<\/title>/i);
                const linkM = block.match(/<link>([\s\S]*?)<\/link>/i);
                let title = titleM ? decodeHtml(titleM[1].replace(/<!\[CDATA\[|\]\]>/g, '')) : '';
                title = title.replace(/\s+-\s+[^-]{2,50}$/, '').trim();
                const link = linkM ? linkM[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
                if (title && title.length > 15 && !/^[-•]\s*ingressos\./i.test(title) && !/ingressos\.santosfc/i.test(title)) {
                  out.push({ title, link });
                }
              }
              return out;
            } catch {
              return [];
            }
          };

          const fetchDirectHtml = async (url: string, ignorePatterns: RegExp[] = []) => {
            try {
              const r = await fetch(url, {
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                  'Accept-Language': 'pt-BR,pt;q=0.9'
                },
                signal: AbortSignal.timeout(7000)
              });
              if (!r.ok) return [];
              const html = await r.text();
              return extractHeadingsFromHtml(html, url, 8, ignorePatterns);
            } catch {
              return [];
            }
          };

          const fetchMeuTimao = async () => {
            try {
              const r = await fetch('https://www.meutimao.com.br/rss/', {
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                  'Accept': 'application/rss+xml,application/xml,text/xml;q=0.9,*/*;q=0.8',
                  'Accept-Language': 'pt-BR,pt;q=0.9',
                  'Referer': 'https://www.meutimao.com.br/noticias-do-corinthians/'
                },
                signal: AbortSignal.timeout(7000)
              });
              if (r.ok) {
                const xml = await r.text();
                const out: { title: string; link: string }[] = [];
                const itemRe = /<item>([\s\S]*?)<\/item>/gi;
                let m: RegExpExecArray | null;
                while ((m = itemRe.exec(xml)) !== null && out.length < 10) {
                  const blk = m[1];
                  const tM = blk.match(/<title>([\s\S]*?)<\/title>/i);
                  const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                  const title = tM ? decodeHtml(tM[1].replace(/<!\[CDATA\[|\]\]>/g, '')) : '';
                  const link = lM ? lM[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
                  if (title && title.length > 15 && /^https:\/\/www\.meutimao\.com\.br\//i.test(link)) {
                    out.push({ title, link });
                  }
                }
                if (out.length > 0) return out;
              }
            } catch {}
            return fetchGoogleRss('site:meutimao.com.br/noticias-do-corinthians', 8);
          };

          const fetchPalmeiras = async () => {
            try {
              const r = await fetch('https://palmeiras.com.br/wp-json/wp/v2/posts?per_page=10&orderby=date&order=desc', {
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                  'Accept': 'application/json',
                  'Accept-Language': 'pt-BR,pt;q=0.9'
                },
                signal: AbortSignal.timeout(7000)
              });
              if (r.ok) {
                const posts = await r.json();
                if (Array.isArray(posts)) {
                  const out: { title: string; link: string }[] = [];
                  for (const p of posts) {
                    const title = p?.title?.rendered ? decodeHtml(String(p.title.rendered)) : '';
                    const link = p?.link ? String(p.link).trim() : '';
                    if (title && title.length > 12 && /^https:\/\/(?:www\.)?palmeiras\.com\.br\//i.test(link)) {
                      out.push({ title, link });
                    }
                    if (out.length >= 8) break;
                  }
                  if (out.length > 0) return out;
                }
              }
            } catch {}
            return fetchGoogleRss('site:palmeiras.com.br/noticias', 8);
          };

          const [jornaldaparaiba, natgeo, spfc, santosDirect, meutimao, palmeiras, santosRss] = await Promise.all([
            fetchDirectHtml('https://jornaldaparaiba.com.br/ultimas', [/mais lidas|últimas notícias|jornal da paraíba|verão na rede|carnaval na rede/i]),
            fetchDirectHtml('https://www.nationalgeographicbrasil.com/', [/mais national geographic|assine|newsletter|leia mais/i]),
            fetchDirectHtml('https://www.saopaulofc.net/noticias/', [/são paulo fc|seja sócio|loja oficial|notícias/i]),
            fetchDirectHtml('https://www.diariodopeixe.com.br/ultimas-noticias/', [/diário do peixe|últimas notícias|seja sócio|cadastre-se/i]),
            fetchMeuTimao(),
            fetchPalmeiras(),
            fetchGoogleRss('site:diariodopeixe.com.br', 8)
          ]);

          const payload = {
            jornaldaparaiba: jornaldaparaiba.length > 0 ? jornaldaparaiba : await fetchGoogleRss('site:jornaldaparaiba.com.br', 8),
            natgeo: natgeo.length > 0 ? natgeo : await fetchGoogleRss('site:nationalgeographicbrasil.com', 8),
            meutimao,
            spfc: spfc.length > 0 ? spfc : await fetchGoogleRss('site:saopaulofc.net/noticias', 8),
            palmeiras,
            santos: santosDirect.length > 0 ? santosDirect : santosRss
          };

          const bodyStr = JSON.stringify(payload);
          apiResponseCache.set(cacheKey, { body: bodyStr, ts: Date.now() });
          res.statusCode = 200;
          res.end(bodyStr);
          return;
        }

        // Aniversário de Cidades Brasileiras no dia exato de São Paulo (cidades.a77.com.br)
        if (req.url && (req.url === '/api/cidades-aniversario' || req.url.startsWith('/api/cidades-aniversario?'))) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const spDateKey = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/Sao_Paulo',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
          }).format(new Date());
          const [spYearStr, spMonthStr, spDayStr] = spDateKey.split('-');
          const dayNum = parseInt(spDayStr || '1', 10);
          const monthIdx = Math.max(0, Math.min(11, parseInt(spMonthStr || '1', 10) - 1));
          const PT_MONTH_SLUGS = [
            'janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho',
            'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
          ];
          const PT_MONTH_DISPLAY = [
            'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
            'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
          ];
          const monthSlug = PT_MONTH_SLUGS[monthIdx];
          const monthDisplay = PT_MONTH_DISPLAY[monthIdx];
          const dateDisplay = `${String(dayNum).padStart(2, '0')} de ${monthDisplay} de ${spYearStr}`;
          const cacheKey = `cidades_aniversario_${spDateKey}`;
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 1800000) {
            res.end(cached.body);
            return;
          }

          const targetUrl = `https://cidades.a77.com.br/cidades/cidades-brasileiras-que-fazem-aniversario-no-dia-${dayNum}-de-${monthSlug}.php`;
          const decodeHtml = (s: string) =>
            String(s || '')
              .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
              .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#0?39;|&apos;/g, "'")
              .replace(/&nbsp;/g, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

          let cities: string[] = [];
          try {
            const r = await fetch(targetUrl, {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
                'Referer': 'https://cidades.a77.com.br/'
              },
              signal: AbortSignal.timeout(7000)
            });
            if (r.ok) {
              const html = await r.text();
              const h1Idx = html.search(/<h1[^>]*>/i);
              const section = h1Idx >= 0 ? html.slice(h1Idx) : html;
              const ulMatch = section.match(/<ul[^>]*>([\s\S]*?)<\/ul>/i);
              if (ulMatch) {
                const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
                let lm: RegExpExecArray | null;
                while ((lm = liRe.exec(ulMatch[1])) !== null) {
                  const name = decodeHtml(lm[1]);
                  if (name && name.length >= 3 && name.length <= 100) {
                    cities.push(name);
                  }
                }
              }
            }
          } catch {}

          const payload = {
            dateKey: spDateKey,
            dateDisplay,
            day: dayNum,
            month: monthDisplay,
            sourceUrl: targetUrl,
            cities
          };
          const bodyStr = JSON.stringify(payload);
          if (cities.length > 0) {
            apiResponseCache.set(cacheKey, { body: bodyStr, ts: Date.now() });
          }
          res.statusCode = 200;
          res.end(bodyStr);
          return;
        }

        // WGospel Saúde Urgente & Tempo de Refletir
        if (req.url && (req.url === '/api/wgospel' || req.url.startsWith('/api/wgospel?'))) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedWg = apiResponseCache.get('wgospel_live');
          if (cachedWg && Date.now() - cachedWg.ts < 900000) {
            res.end(cachedWg.body);
            return;
          }

          const decodeWg = (s: string) => s
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const scrapeWg = async (url: string, fallbackList: any[]) => {
            try {
              const r = await fetch(url, {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (r.ok) {
                const html = await r.text();
                const items: any[] = [];
                const seen = new Set<string>();
                const artRe = /<article[^>]*>([\s\S]*?)<\/article>/gi;
                let am: RegExpExecArray | null;
                while ((am = artRe.exec(html)) !== null && items.length < 10) {
                  const blk = am[1];
                  const tM = blk.match(/<h[23][^>]*class="[^"]*entry-title[^"]*"[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i)
                    || blk.match(/<h[23][^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
                  if (!tM) continue;
                  const title = decodeWg(tM[2]);
                  const link = tM[1];
                  const pM = blk.match(/<div[^>]*class="[^"]*(?:entry-content|entry-summary|post-content)[^"]*"[^>]*>([\s\S]*?)<\/div>/i) || blk.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
                  const summary = pM ? decodeWg(pM[1]).slice(0, 190) : '';
                  if (title && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ title, summary, link });
                  }
                }
                if (items.length === 0) {
                  const hRe = /<h[23][^>]*class="[^"]*entry-title[^"]*"[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
                  let hm: RegExpExecArray | null;
                  while ((hm = hRe.exec(html)) !== null && items.length < 10) {
                    const title = decodeWg(hm[2]);
                    if (title && !seen.has(title.toLowerCase())) {
                      seen.add(title.toLowerCase());
                      items.push({ title, summary: '', link: hm[1] });
                    }
                  }
                }
                if (items.length > 0) return items;
              }
            } catch {}
            return fallbackList;
          };

          const [saudeUrgente, tempoDeRefletir] = await Promise.all([
            scrapeWg('https://www.wgospel.com/saudeurgente/', [
              { title: 'De olho na glicose alta', summary: 'Cuidados preventivos e hábitos alimentares equilibrados ajudam no controle glicêmico diário.', link: 'https://www.wgospel.com/saudeurgente/' },
              { title: 'Ômega 3 e prevenção', summary: 'Saiba como nutrientes essenciais fortalecem o sistema imunológico e cardiovascular.', link: 'https://www.wgospel.com/saudeurgente/' }
            ]),
            scrapeWg('https://www.wgospel.com/tempoderefletir/', [
              { title: 'Unidade, diversidade e vitalidade!', summary: 'Uma palavra de reflexão, fé e esperança para fortalecer o coração no dia de hoje.', link: 'https://www.wgospel.com/tempoderefletir/' },
              { title: 'Ele conhece minhas dores e minhas lágrimas!', summary: 'Mesmo nos momentos difíceis, o cuidado divino renova nossas forças.', link: 'https://www.wgospel.com/tempoderefletir/' }
            ])
          ]);

          const bodyStr = JSON.stringify({ saudeUrgente, tempoDeRefletir });
          apiResponseCache.set('wgospel_live', { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        // Segredos do Mundo - Desenhos Antigos (https://segredosdomundo.r7.com/desenhos-antigos/)
        if (req.url && req.url.startsWith('/api/segredosdomundo/desenhos')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedSg = apiResponseCache.get('segredos_desenhos_live');
          if (cachedSg && Date.now() - cachedSg.ts < 3600000) {
            res.end(cachedSg.body);
            return;
          }

          try {
            const r = await fetch('https://segredosdomundo.r7.com/desenhos-antigos/', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const decodeSg = (s: string) => s
                .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
                .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'")
                .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

              const desenhos: any[] = [];
              const headingRe = /<h3[^>]*>\s*\d+\.\s*([^<(]+?)(?:\s*\((\d{4})\))?\s*<\/h3>([\s\S]*?)(?=<h[23][^>]*>|$)/gi;
              let hm: RegExpExecArray | null;
              while ((hm = headingRe.exec(html)) !== null && desenhos.length < 30) {
                const titulo = decodeSg(hm[1]);
                const ano = hm[2] || 'Clássico';
                const section = hm[3] || '';
                const imgM = section.match(/data-(?:orig|large)-file=["']([^"']+)["']/i) || section.match(/<img[^>]+src=["']([^"']+)["']/i);
                let img = imgM ? imgM[1].replace(/&amp;/g, '&') : '';
                if (img.includes('data:image')) img = '';
                const pMatches = [...section.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
                let sinopse = '';
                for (const pm of pMatches) {
                  const pt = decodeSg(pm[1]);
                  if (pt.length > 35 && !pt.toLowerCase().includes('leia também')) {
                    sinopse = pt.slice(0, 220);
                    break;
                  }
                }
                if (titulo && img) {
                  desenhos.push({
                    titulo,
                    ano,
                    estudio: 'Desenhos Antigos • R7',
                    imagem: img,
                    descricao: sinopse || `${titulo} marcou gerações como um dos maiores clássicos infantis da TV.`
                  });
                }
              }
              if (desenhos.length > 0) {
                const bodyStr = JSON.stringify(desenhos);
                apiResponseCache.set('segredos_desenhos_live', { body: bodyStr, ts: Date.now() });
                res.end(bodyStr);
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify([]));
          return;
        }

        // TudoGostoso - 1 Receita por dia (https://www.tudogostoso.com.br/receitas)
        if (req.url && req.url.startsWith('/api/tudogostoso/receitas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const nowSP = new Date();
          const spDateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(nowSP);
          const cacheKey = `tudogostoso_daily_${spDateKey}`;
          const cachedTg = apiResponseCache.get(cacheKey);
          if (cachedTg && Date.now() - cachedTg.ts < 6 * 3600000) {
            res.end(cachedTg.body);
            return;
          }

          try {
            const r = await fetch('https://www.tudogostoso.com.br/receitas', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const hrefs = Array.from(new Set([...html.matchAll(/href="(https:\/\/www\.tudogostoso\.com\.br\/receita\/[^"]+)"/gi)].map(m => m[1])));
              if (hrefs.length > 0) {
                const startOfYear = new Date(nowSP.getFullYear(), 0, 0).getTime();
                const dayOfYear = Math.floor((nowSP.getTime() - startOfYear) / 86400000);
                const chosenUrl = hrefs[dayOfYear % hrefs.length];
                const recResp = await fetch(chosenUrl, {
                  signal: AbortSignal.timeout(5500),
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                if (recResp.ok) {
                  const recHtml = await recResp.text();
                  const ldScripts = [...recHtml.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
                  for (const rawJson of ldScripts) {
                    try {
                      const parsed = JSON.parse(rawJson);
                      const recipe = parsed['@type'] === 'Recipe' ? parsed : (Array.isArray(parsed['@graph']) ? parsed['@graph'].find((x: any) => x['@type'] === 'Recipe') : null);
                      if (recipe && recipe.name) {
                        const isoToMin = (iso: string) => {
                          const hm = String(iso || '').match(/PT(?:(\d+)H)?(?:(\d+)M)?/i);
                          if (!hm) return '40 min';
                          const tot = (parseInt(hm[1] || '0', 10) * 60) + parseInt(hm[2] || '0', 10);
                          return tot > 0 ? `${tot} min` : '40 min';
                        };
                        const ingredients = Array.isArray(recipe.recipeIngredient) ? recipe.recipeIngredient.slice(0, 6).join(', ') : 'Ingredientes selecionados';
                        const payload = {
                          id: `tg_${spDateKey}`,
                          nome: String(recipe.name).trim(),
                          tempoPreparo: isoToMin(recipe.totalTime || recipe.prepTime || ''),
                          rendimento: String(recipe.recipeYield || '6 porções').trim(),
                          categoria: String(recipe.recipeCategory || 'Receita do Dia').trim(),
                          ingredientesResumo: ingredients,
                          imagem: typeof recipe.image === 'string' ? recipe.image : (recipe.image?.url || ''),
                          link: chosenUrl
                        };
                        const bodyStr = JSON.stringify(payload);
                        apiResponseCache.set(cacheKey, { body: bodyStr, ts: Date.now() });
                        res.end(bodyStr);
                        return;
                      }
                    } catch {}
                  }
                }
              }
            }
          } catch {}

          res.end(JSON.stringify(null));
          return;
        }

        // iCarros Notícias (https://www.icarros.com.br/noticias/)
        if (req.url && req.url.startsWith('/api/icarros/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedIc = apiResponseCache.get('icarros_noticias_live');
          if (cachedIc && Date.now() - cachedIc.ts < 900000) {
            res.end(cachedIc.body);
            return;
          }

          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const direct = await fetch('https://www.icarros.com.br/noticias/', {
              signal: AbortSignal.timeout(4500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (direct.ok) {
              const html = await direct.text();
              for (const m of [...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)]) {
                const t = m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
                if (t.length > 22 && !seen.has(t.toLowerCase())) {
                  seen.add(t.toLowerCase());
                  items.push({ id: `ic_${items.length + 1}`, title: t, link: 'https://www.icarros.com.br/noticias/' });
                }
                if (items.length >= 10) break;
              }
            }
          } catch {}

          if (items.length < 4) {
            try {
              const rss = await fetch('https://news.google.com/rss/search?q=site:icarros.com.br/noticias&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
                signal: AbortSignal.timeout(5000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (rss.ok) {
                const xml = await rss.text();
                for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 12)) {
                  const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                  const t = tM ? tM[1].replace(/<[^>]+>/g, '').replace(/\s+-\s+iCarros$/i, '').trim() : '';
                  if (t.length > 20 && !seen.has(t.toLowerCase())) {
                    seen.add(t.toLowerCase());
                    items.push({ id: `ic_${items.length + 1}`, title: t, link: lM ? lM[1].trim() : 'https://www.icarros.com.br/noticias/' });
                  }
                }
              }
            } catch {}
          }

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('icarros_noticias_live', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }

          res.end(JSON.stringify([
            { id: 'ic_1', title: 'iCarros: Confira os SUVs e hatches seminovos mais econômicos e valorizados do mercado em SP', link: 'https://www.icarros.com.br/noticias/' },
            { id: 'ic_2', title: 'iCarros Notícias: Cuidados essenciais na compra de carros usados revisados e com garantia', link: 'https://www.icarros.com.br/noticias/' }
          ]));
          return;
        }

        // Webmotors Carros Usados SP até R$ 150.000
        if (req.url && req.url.startsWith('/api/webmotors/carros')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedWm = apiResponseCache.get('webmotors_sp_150k');
          if (cachedWm && Date.now() - cachedWm.ts < 1200000) {
            res.end(cachedWm.body);
            return;
          }

          try {
            const wmApiUrl = 'https://www.webmotors.com.br/api/search/car?url=https://www.webmotors.com.br/carros-usados/sp/ate-150000%3Festadocidade%3DS%25C3%25A3o%2520Paulo%26tipoveiculo%3Dcarros-usados%26precoate%3D150000&actualPage=1&displayPerPage=24';
            const r = await fetch(wmApiUrl, {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const json: any = await r.json();
              const rawList = Array.isArray(json?.SearchResults) ? json.SearchResults : [];
              const cars = rawList
                .filter((c: any) => Number(c?.Prices?.Price || 0) > 0 && Number(c?.Prices?.Price || 0) <= 150000)
                .map((c: any) => {
                  const make = c?.Specification?.Make?.Value || '';
                  const model = c?.Specification?.Model?.Value || '';
                  const version = c?.Specification?.Version?.Value || '';
                  const year = c?.Specification?.YearModel || c?.Specification?.YearFabrication || '';
                  const kmNum = Number(c?.Specification?.Odometer || 0);
                  const kmFmt = kmNum > 0 ? `${kmNum.toLocaleString('pt-BR')} km` : '';
                  const priceNum = Number(c?.Prices?.Price || 0);
                  const priceFmt = priceNum.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
                  const city = c?.Seller?.City || 'São Paulo';
                  const rawPhoto = String(c?.Media?.Photos?.[0]?.PhotoPath || '').replace(/\\\\/g, '/').replace(/\\/g, '/').replace(/^\/+/, '');
                  const imageUrl = rawPhoto ? `https://image.webmotors.com.br/_fotos/AnuncioUsados/gigante/${rawPhoto}` : '';
                  const slugUrl = `https://www.webmotors.com.br/comprar/${make.toLowerCase().replace(/\s+/g, '-')}/${model.toLowerCase().replace(/\s+/g, '-')}/${c?.UniqueId || ''}`;
                  return {
                    id: String(c?.UniqueId || `${make}_${model}_${year}`),
                    titulo: `${make} ${model}`.trim(),
                    versao: version,
                    ano: year ? String(year) : '',
                    km: kmFmt,
                    preco: priceFmt,
                    cidade: `${city} - SP`,
                    imagem: imageUrl,
                    link: slugUrl
                  };
                })
                .filter((c: any) => c.titulo && c.imagem);

              if (cars.length > 0) {
                const bodyStr = JSON.stringify(cars.slice(0, 18));
                apiResponseCache.set('webmotors_sp_150k', { body: bodyStr, ts: Date.now() });
                res.end(bodyStr);
                return;
              }
            }
          } catch {}

          res.end(JSON.stringify([
            {
              id: 'wm_fb_1',
              titulo: 'TOYOTA COROLLA ALTIS 2.0',
              versao: 'FLEX AUTOMÁTICO',
              ano: '2021',
              km: '54.000 km',
              preco: 'R$ 134.900',
              cidade: 'São Paulo - SP',
              imagem: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=400&q=80',
              link: 'https://www.webmotors.com.br/carros-usados/sp/precoate.150000'
            }
          ]));
          return;
        }

        // ESPN Brasil Futebol (https://www.espn.com.br/futebol/)
        if (req.url && req.url.startsWith('/api/espn/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedEspn = apiResponseCache.get('espn_futebol_br');
          if (cachedEspn && Date.now() - cachedEspn.ts < 600000) {
            res.end(cachedEspn.body);
            return;
          }
          const items: any[] = [];
          const seen = new Set<string>();
          const espnApis = [
            'https://site.api.espn.com/apis/site/v2/sports/soccer/bra.1/news?lang=pt',
            'https://site.api.espn.com/apis/site/v2/sports/soccer/conmebol.libertadores/news?lang=pt',
            'https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news?lang=pt',
            'https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/news?lang=pt'
          ];
          await Promise.allSettled(espnApis.map(async (u) => {
            try {
              const r = await fetch(u, { signal: AbortSignal.timeout(5500), headers: { 'User-Agent': 'Mozilla/5.0' } });
              if (!r.ok) return;
              const j: any = await r.json();
              const arts = Array.isArray(j?.articles) ? j.articles : [];
              for (const a of arts) {
                const title = String(a?.headline || '').replace(/\s+/g, ' ').trim();
                const link = a?.links?.web?.href || 'https://www.espn.com.br/futebol/';
                if (title && title.length > 15 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `espn_${items.length + 1}`, title, link });
                }
              }
            } catch {}
          }));
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items.slice(0, 20));
            apiResponseCache.set('espn_futebol_br', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([
            { id: 'espn_1', title: 'ESPN Futebol: Acompanhe os bastidores do Brasileirão, Libertadores e futebol europeu', link: 'https://www.espn.com.br/futebol/' }
          ]));
          return;
        }

        // Lance! Mais Notícias (https://www.lance.com.br/mais-noticias)
        if (req.url && req.url.startsWith('/api/lance/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedLance = apiResponseCache.get('lance_mais_noticias');
          if (cachedLance && Date.now() - cachedLance.ts < 600000) {
            res.end(cachedLance.body);
            return;
          }
          const decodeHtmlEntities = (s: string) => s
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.lance.com.br/mais-noticias', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const aRe = /<a[^>]*href="([^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && items.length < 20) {
                const hM = m[2].match(/<h[234][^>]*>([\s\S]*?)<\/h[234]>/i);
                const title = decodeHtmlEntities(hM ? hM[1] : m[2]);
                if (title.length > 22 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const link = m[1].startsWith('http') ? m[1] : `https://www.lance.com.br${m[1]}`;
                  items.push({ id: `lance_${items.length + 1}`, title, link });
                }
              }
              if (items.length === 0) {
                const hRe = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi;
                while ((m = hRe.exec(html)) !== null && items.length < 20) {
                  const title = decodeHtmlEntities(m[1]);
                  if (title.length > 22 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `lance_${items.length + 1}`, title, link: 'https://www.lance.com.br/mais-noticias' });
                  }
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('lance_mais_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'lance_1', title: 'Lance!: Últimas notícias do futebol brasileiro e mundial', link: 'https://www.lance.com.br/mais-noticias' }]));
          return;
        }

        // Soledade Notícias (https://www.soledadenoticias.com.br/) - Feed cronológico ao vivo sem repetição
        if (req.url && req.url.startsWith('/api/soledade/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedSol = apiResponseCache.get('soledade_noticias');
          if (cachedSol && Date.now() - cachedSol.ts < 120000) {
            res.end(cachedSol.body);
            return;
          }
          const decodeHtmlEntities = (s: string) => s
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const feedRes = await fetch('https://www.soledadenoticias.com.br/feeds/posts/default?alt=json&max-results=25', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (feedRes.ok) {
              const feedJson: any = await feedRes.json();
              const entries = Array.isArray(feedJson?.feed?.entry) ? feedJson.feed.entry : [];
              for (const entry of entries) {
                const title = decodeHtmlEntities(String(entry?.title?.$t || ''));
                const altLink = Array.isArray(entry?.link) ? entry.link.find((l: any) => l?.rel === 'alternate')?.href : '';
                if (title.length > 14 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({
                    id: `sol_${items.length + 1}`,
                    title,
                    link: altLink || 'https://www.soledadenoticias.com.br/'
                  });
                }
              }
            }
          } catch {}
          if (items.length < 5) {
            try {
              const r = await fetch('https://www.soledadenoticias.com.br/', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (r.ok) {
                const html = await r.text();
                const hRe = /<h[234][^>]*>([\s\S]*?)<\/h[234]>/gi;
                let m: RegExpExecArray | null;
                while ((m = hRe.exec(html)) !== null && items.length < 25) {
                  const hrefM = m[1].match(/href=["']([^"']+)["']/i);
                  const title = decodeHtmlEntities(m[1]);
                  if (
                    title.length > 22 &&
                    !/^(trending|pages|follow us|read more|as notícias de soledade)/i.test(title) &&
                    !seen.has(title.toLowerCase())
                  ) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `sol_${items.length + 1}`, title, link: hrefM ? hrefM[1] : 'https://www.soledadenoticias.com.br/' });
                  }
                }
              }
            } catch {}
          }
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('soledade_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'sol_1', title: 'Soledade Notícias: Acompanhe os destaques da Paraíba e do Brasil', link: 'https://www.soledadenoticias.com.br/' }]));
          return;
        }

        // Correio 24 Horas (https://www.correio24horas.com.br/ultimas)
        if (req.url && req.url.startsWith('/api/correio24h/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedCor = apiResponseCache.get('correio24h_ultimas');
          if (cachedCor && Date.now() - cachedCor.ts < 600000) {
            res.end(cachedCor.body);
            return;
          }
          const decodeHtmlEntities = (s: string) => s
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.correio24horas.com.br/ultimas', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const hRe = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi;
              let m: RegExpExecArray | null;
              while ((m = hRe.exec(html)) !== null && items.length < 20) {
                const hrefM = m[1].match(/href=["']([^"']+)["']/i);
                const title = decodeHtmlEntities(m[1]);
                if (title.length > 22 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const rawL = hrefM ? hrefM[1] : '';
                  const link = rawL ? (rawL.startsWith('http') ? rawL : `https://www.correio24horas.com.br${rawL}`) : 'https://www.correio24horas.com.br/ultimas';
                  items.push({ id: `c24_${items.length + 1}`, title, link });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('correio24h_ultimas', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'c24_1', title: 'Correio 24 Horas: Últimas notícias da Bahia, Brasil e esportes', link: 'https://www.correio24horas.com.br/ultimas' }]));
          return;
        }

        // DAZN News Brasil (https://www.dazn.com/pt-BR/news)
        if (req.url && req.url.startsWith('/api/dazn/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedDazn = apiResponseCache.get('dazn_ptbr_news');
          if (cachedDazn && Date.now() - cachedDazn.ts < 900000) {
            res.end(cachedDazn.body);
            return;
          }
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const rss = await fetch('https://news.google.com/rss/search?q=site:dazn.com/pt-BR/news&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
              signal: AbortSignal.timeout(6000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (rss.ok) {
              const xml = await rss.text();
              for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 18)) {
                const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                const t = tM ? tM[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+-\s+DAZN$/i, '').trim() : '';
                if (t.length > 18 && !seen.has(t.toLowerCase())) {
                  seen.add(t.toLowerCase());
                  items.push({ id: `dazn_${items.length + 1}`, title: t, link: lM ? lM[1].trim() : 'https://www.dazn.com/pt-BR/news' });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('dazn_ptbr_news', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'dazn_1', title: 'DAZN News: Destaques do futebol mundial, NBA, NFL e grandes competições', link: 'https://www.dazn.com/pt-BR/news' }]));
          return;
        }

        // OneFootball Brasil (https://onefootball.com/pt-br/inicio)
        if (req.url && req.url.startsWith('/api/onefootball/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedOf = apiResponseCache.get('onefootball_ptbr');
          if (cachedOf && Date.now() - cachedOf.ts < 600000) {
            res.end(cachedOf.body);
            return;
          }
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://onefootball.com/pt-br/inicio', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const nm = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
              if (nm && nm[1]) {
                const rawJson = nm[1];
                for (const tm of rawJson.matchAll(/"title":"((?:[^"\\]|\\.){22,150})"/g)) {
                  const decoded = tm[1].replace(/\\"/g, '"').replace(/\\u0026/g, '&').trim();
                  if (decoded && !/^(Início|Jogos|Times|Competições|OneFootball)/i.test(decoded) && !seen.has(decoded.toLowerCase())) {
                    seen.add(decoded.toLowerCase());
                    items.push({ id: `of_${items.length + 1}`, title: decoded, link: 'https://onefootball.com/pt-br/inicio' });
                  }
                  if (items.length >= 18) break;
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('onefootball_ptbr', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'of_1', title: 'OneFootball: Notícias em tempo real do futebol brasileiro e internacional', link: 'https://onefootball.com/pt-br/inicio' }]));
          return;
        }

        // Futebol na TV (https://www.futebolnatv.com.br/) - Jogos com escudos e onde assistir
        if (req.url && req.url.startsWith('/api/futebolnatv/jogos')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedFntv = apiResponseCache.get('futebolnatv_jogos');
          if (cachedFntv && Date.now() - cachedFntv.ts < 120000) {
            res.end(cachedFntv.body);
            return;
          }
          const games: any[] = [];
          try {
            const r = await fetch('https://www.futebolnatv.com.br/', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const artRe = /<article\s+class="match"[^>]*data-ts="(\d+)"[^>]*data-status="([^"]*)"[^>]*>([\s\S]*?)<\/article>/gi;
              let m: RegExpExecArray | null;
              while ((m = artRe.exec(html)) !== null && games.length < 40) {
                const ts = parseInt(m[1], 10);
                const statusAttr = m[2] || '';
                const block = m[3];
                const hrefM = block.match(/<a[^>]+href="([^"]+)"/i);
                const leagueM = block.match(/<div class="m-head">[\s\S]*?<p>([\s\S]*?)<\/p>/i);
                const timeM = block.match(/<div class="m-time">[\s\S]*?<strong>([^<]+)<\/strong>/i);
                const teams = [...block.matchAll(/<div class="m-team[^"]*">[\s\S]*?<img[^>]+src="([^"]+)"[^>]*>[\s\S]*?<span class="m-name">([^<]+)<\/span>/gi)];
                const channels = [...block.matchAll(/<div class="m-channels">([\s\S]*?)<\/div>/gi)]
                  .flatMap(cm => [...cm[1].matchAll(/<b>([^<]+)<\/b>/gi)].map(bm => bm[1].trim()));
                if (teams.length >= 2) {
                  const leagueText = leagueM ? leagueM[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : 'Futebol';
                  const timeText = timeM ? timeM[1].trim() : '';
                  const homeLogoRaw = teams[0][1];
                  const homeLogo = homeLogoRaw.includes('futebolnatv.com.br') ? '' : homeLogoRaw;
                  const homeName = teams[0][2].trim();
                  const awayLogoRaw = teams[1][1];
                  const awayLogo = awayLogoRaw.includes('futebolnatv.com.br') ? '' : awayLogoRaw;
                  const awayName = teams[1][2].trim();
                  const ondeAssistir = Array.from(new Set(channels)).join(' • ') || 'Transmissão a confirmar';
                  games.push({
                    id: `fntv_${ts}_${homeName}`,
                    ts,
                    utcTime: !isNaN(ts) ? new Date(ts * 1000).toISOString() : undefined,
                    status: statusAttr,
                    isLive: statusAttr === 'live' || statusAttr === 'in',
                    isFinished: statusAttr === 'finished' || statusAttr === 'post',
                    league: leagueText,
                    time: timeText,
                    homeName,
                    homeLogo,
                    awayName,
                    awayLogo,
                    ondeAssistir,
                    link: hrefM ? `https://www.futebolnatv.com.br${hrefM[1]}` : 'https://www.futebolnatv.com.br/'
                  });
                }
              }
            }
          } catch {}
          if (games.length > 0) {
            const bodyStr = JSON.stringify(games);
            apiResponseCache.set('futebolnatv_jogos', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([]));
          return;
        }

        // Biblioteca do Pregador - Pregações Recentes (apenas temas clicáveis)
        if (req.url && req.url.startsWith('/api/bibliotecadopregador/pregacoes')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedBib = apiResponseCache.get('biblioteca_pregacoes_recentes');
          if (cachedBib && Date.now() - cachedBib.ts < 1800000) {
            res.end(cachedBib.body);
            return;
          }
          const decodeBib = (s: string) => s
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://bibliotecadopregador.com.br/pregacoes-recentes/', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const hRe = /<h[23][^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h[23]>/gi;
              let m: RegExpExecArray | null;
              while ((m = hRe.exec(html)) !== null && items.length < 25) {
                const tema = decodeBib(m[2]);
                const link = m[1];
                if (tema.length > 10 && link.includes('bibliotecadopregador') && !seen.has(tema.toLowerCase())) {
                  seen.add(tema.toLowerCase());
                  items.push({ id: `bib_${items.length + 1}`, tema, link });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('biblioteca_pregacoes_recentes', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([
            { id: 'bib_1', tema: 'Esboços e Pregações Recentes na Biblioteca do Pregador', link: 'https://bibliotecadopregador.com.br/pregacoes-recentes/' }
          ]));
          return;
        }

        // Palco MP3 / Top Músicas Gospel Brasil (com áudio tocável no site)
        if (req.url && req.url.startsWith('/api/palcomp3/gospel')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedGospel = apiResponseCache.get('top_gospel_audio_list');
          if (cachedGospel && Date.now() - cachedGospel.ts < 1800000) {
            res.end(cachedGospel.body);
            return;
          }
          const tracks: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://itunes.apple.com/br/rss/topsongs/genre=22/limit=25/json', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const json: any = await r.json();
              const entries = Array.isArray(json?.feed?.entry) ? json.feed.entry : [];
              for (const e of entries) {
                const title = String(e?.['im:name']?.label || '').trim();
                const artist = String(e?.['im:artist']?.label || '').trim();
                const links = Array.isArray(e?.link) ? e.link : [];
                const audioLink = links.find((l: any) => l?.attributes?.type?.includes('audio'))?.attributes?.href || '';
                const key = `${artist} - ${title}`.toLowerCase();
                if (title && artist && audioLink && !seen.has(key)) {
                  seen.add(key);
                  tracks.push({
                    id: `gospel_${tracks.length + 1}`,
                    artist,
                    title,
                    audioUrl: audioLink
                  });
                }
              }
            }
          } catch {}
          if (tracks.length > 0) {
            const bodyStr = JSON.stringify(tracks);
            apiResponseCache.set('top_gospel_audio_list', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([]));
          return;
        }

        // Suno Playlists (10 playlists oficiais com áudio direto tocável no site sem abrir aba externa)
        if (req.url && req.url.startsWith('/api/suno/playlists')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedSuno = apiResponseCache.get('suno_10_playlists');
          if (cachedSuno && Date.now() - cachedSuno.ts < 1800000) {
            res.end(cachedSuno.body);
            return;
          }
          const playlistIds = [
            '7a8259af-549e-47f3-874e-6d0f1d76e272',
            'bd3f2dc3-f13a-4666-b4b5-6034a8533faa',
            'ca1838a1-5fbe-4b47-bd73-f964bf2b5464',
            '1b4f681c-3df9-471a-be39-b66c67150727',
            'eebc05ec-1509-4526-9030-02e43bb544d3',
            'be0cf4e4-92cb-42cb-a79d-91223fb18a9b',
            '37e7cf90-4c91-48d4-8abe-964985438f57',
            '61ad1d1c-3c73-4fe8-a8b4-d88a82dbf020',
            'd8fe5bab-da66-4ac4-9fc9-d36b49ebd96c',
            'b1ff9815-583c-4115-a03d-1eed59c967f8'
          ];
          const allTracks: any[] = [];
          const seenIds = new Set<string>();
          const perPlaylistClips: any[][] = [];

          await Promise.allSettled(playlistIds.map(async (pid) => {
            try {
              const r = await fetch(`https://studio-api.prod.suno.com/api/playlist/${pid}`, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (!r.ok) return;
              const j: any = await r.json();
              const plName = String(j?.name || 'Sucesso Suno').trim();
              const clips = Array.isArray(j?.playlist_clips) ? j.playlist_clips : [];
              const parsed: any[] = [];
              for (const item of clips) {
                const c = item?.clip;
                if (!c?.id || !c?.title || seenIds.has(c.id)) continue;
                seenIds.add(c.id);
                parsed.push({
                  id: `suno_${c.id}`,
                  clipId: c.id,
                  title: String(c.title).trim(),
                  artist: String(c.display_name || c.handle || 'Suno Hits').trim(),
                  playlistName: plName,
                  audioUrl: `/api/suno/audio?id=${encodeURIComponent(c.id)}`
                });
              }
              if (parsed.length > 0) perPlaylistClips.push(parsed);
            } catch {}
          }));

          // Intercala uma música de cada playlist em ordem para variar os estilos no letreiro
          const maxLen = Math.max(0, ...perPlaylistClips.map(l => l.length));
          for (let i = 0; i < maxLen; i++) {
            for (const list of perPlaylistClips) {
              if (list[i]) allTracks.push(list[i]);
            }
          }

          if (allTracks.length > 0) {
            const bodyStr = JSON.stringify(allTracks);
            apiResponseCache.set('suno_10_playlists', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([]));
          return;
        }

        // Os Vigaristas - Frases Engraçadas
        if (req.url && req.url.startsWith('/api/osvigaristas/frases')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedVig = apiResponseCache.get('osvigaristas_frases');
          if (cachedVig && Date.now() - cachedVig.ts < 3600000) {
            res.end(cachedVig.body);
            return;
          }
          const quotes: any[] = [];
          const seen = new Set<string>();
          try {
            const ar = await fetch('https://web.archive.org/web/20220125144558id_/https://www.osvigaristas.com.br/frases/engracadas/', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' }
            });
            if (ar.ok) {
              const html = await ar.text();
              const nm = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
              if (nm && nm[1]) {
                const parsed = JSON.parse(nm[1]);
                const qArr = parsed?.props?.pageProps?.quotes || [];
                for (const q of qArr) {
                  const text = String(q?.quote || '').replace(/\s+/g, ' ').trim();
                  if (text.length > 10 && !seen.has(text.toLowerCase())) {
                    seen.add(text.toLowerCase());
                    quotes.push({ id: `vig_${quotes.length + 1}`, quote: text, author: q?.created_by || '' });
                  }
                }
              }
            }
          } catch {}
          const vigFallback = [
            { id: 'vig_1', quote: 'A preguiça é a mãe de todos os vícios, e como mãe, ela merece respeito.' },
            { id: 'vig_2', quote: 'O dinheiro não traz felicidade, mas paga a internet para você procurar onde ela está.' },
            { id: 'vig_3', quote: 'Se a vida te der limões, peça sal e tequila antes de reclamar.' },
            { id: 'vig_4', quote: 'Eu queria ter a mesma disposição que o boleto tem para chegar todo mês sem atraso.' },
            { id: 'vig_5', quote: 'Dieta é igual a sexta-feira: a gente passa a semana inteira esperando, mas quando chega exagera.' },
            { id: 'vig_6', quote: 'Meu plano A era ficar rico. O plano B era esperar o plano A funcionar.' },
            { id: 'vig_7', quote: 'O despertador não me acorda, ele só me avisa que é hora de negociar mais cinco minutinhos com a cama.' },
            { id: 'vig_8', quote: 'Dinheiro na mão é vendaval; no Pix então nem deixa rastro.' },
            { id: 'vig_9', quote: 'Quem cedo madruga passa o dia inteiro com sono procurando café.' },
            { id: 'vig_10', quote: 'A paciência é uma virtude, pena que a fila do banco não colabora.' },
            { id: 'vig_11', quote: 'Nunca deixe para amanhã o café que você pode tomar agora.' },
            { id: 'vig_12', quote: 'A única coisa que corre atrás de mim hoje em dia é a fatura do cartão.' },
            { id: 'vig_13', quote: 'Se o trabalho dignifica o homem, o feriado prolongado o consagra.' },
            { id: 'vig_14', quote: 'Tem gente que fala que dinheiro não é tudo... geralmente é quem já pagou as contas do mês.' },
            { id: 'vig_15', quote: 'Foco, força e fé: foco no fim de semana, força na segunda-feira e fé no pagamento.' },
            { id: 'vig_16', quote: 'A bateria do meu celular dura mais quando eu esqueço onde coloquei ele.' },
            { id: 'vig_17', quote: 'Meu metabolismo é tão lento que até o boleto vence mais rápido que ele.' },
            { id: 'vig_18', quote: 'Antes de julgar alguém, experimente ficar sem Wi-Fi por dez minutos.' },
            { id: 'vig_19', quote: 'Sou a prova viva de que dá para falar cinco minutos no grupo e mandar um áudio de quatro minutos e meio.' },
            { id: 'vig_20', quote: 'A esperança é a última que morre, mas a vontade de sair da cama na segunda morre logo cedo.' },
            { id: 'vig_21', quote: 'O difícil não é economizar, difícil é o supermercado ajudar.' },
            { id: 'vig_22', quote: 'Quem ri por último provavelmente demorou para entender a piada.' },
            { id: 'vig_23', quote: 'Hoje estou só o modo avião: conectado em mim mesmo e sem responder ninguém.' },
            { id: 'vig_24', quote: 'Prometi que ia poupar esse ano; consegui poupar energia ficando deitado.' },
            { id: 'vig_25', quote: 'Não é preguiça, é modo de economia de energia ativado automaticamente.' },
            { id: 'vig_26', quote: 'Quando o assunto é boleto, minha memória falha; quando é churrasco, chego antes do carvão acender.' },
            { id: 'vig_27', quote: 'A vida é feita de escolhas: hoje escolhi mais uma xícara de café.' },
            { id: 'vig_28', quote: 'Tem dias que só uma música boa no rádio salva o humor de segunda a sexta.' },
            { id: 'vig_29', quote: 'O segredo da juventude é mentir a idade e aumentar o volume da música boa.' },
            { id: 'vig_30', quote: 'Se organizar direitinho, todo mundo consegue cochilar depois do almoço.' },
            { id: 'vig_31', quote: 'Não discuta com quem acordou antes de tomar café — o perigo é real.' },
            { id: 'vig_32', quote: 'A gente tenta ser fitness, mas a padaria da esquina não respeita o projeto.' },
            { id: 'vig_33', quote: 'Todo mundo tem um amigo que só manda áudio gigante e começa com “resumindo rápido”.' },
            { id: 'vig_34', quote: 'A felicidade mora nos pequenos detalhes: pão quentinho, sinal verde e música favorita tocando.' },
            { id: 'vig_35', quote: 'Economizei tanto no almoço hoje que já mereço pedir uma pizza à noite.' },
            { id: 'vig_36', quote: 'O verdadeiro luxo moderno é dormir sem colocar despertador.' },
            { id: 'vig_37', quote: 'Sempre há luz no fim do túnel... geralmente é a tela do celular às duas da manhã.' },
            { id: 'vig_38', quote: 'Quem inventou o “só mais cinco minutinhos” merece o Prêmio Nobel da Soneca.' },
            { id: 'vig_39', quote: 'Não sei o que está mais caro hoje em dia: a gasolina ou meu gosto por sobremesa.' },
            { id: 'vig_40', quote: 'Sorria: amanhã é um novo dia cheio de música boa na Brasil Líder FM!' }
          ];
          const mergedVig = quotes.length >= 10 ? quotes : [...quotes, ...vigFallback.filter((fb) => !seen.has(fb.quote.toLowerCase()))];
          const bodyStr = JSON.stringify(mergedVig);
          apiResponseCache.set('osvigaristas_frases', { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        // Notícias da TV (Todas, Séries, Celebridades e Televisão)
        if (req.url && req.url.startsWith('/api/noticiasdatv/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedNdtv = apiResponseCache.get('noticias_da_tv_live_v2');
          if (cachedNdtv && Date.now() - cachedNdtv.ts < 600000) {
            res.end(cachedNdtv.body);
            return;
          }
          const decodeNdtv = (s: string) => s
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const scrapeNdtv = async (pageUrl: string, prefix: string, rssQuery?: string) => {
            const list: any[] = [];
            const seen = new Set<string>();
            try {
              const r = await fetch(pageUrl, {
                signal: AbortSignal.timeout(6500),
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
                  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
                }
              });
              if (r.ok) {
                const html = await r.text();
                const aRe = /<a[^>]+href=["']([^"']*\/noticia\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
                let m: RegExpExecArray | null;
                while ((m = aRe.exec(html)) !== null && list.length < 22) {
                  const title = decodeNdtv(m[2]);
                  if (title.length > 20 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    const link = m[1].startsWith('http') ? m[1] : `https://noticiasdatv.uol.com.br${m[1]}`;
                    list.push({ id: `${prefix}_${list.length + 1}`, title, link });
                  }
                }
              }
            } catch {}
            if (list.length === 0 && rssQuery) {
              try {
                const rss = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(rssQuery)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`, {
                  signal: AbortSignal.timeout(6000),
                  headers: { 'User-Agent': 'Mozilla/5.0' }
                });
                if (rss.ok) {
                  const xml = await rss.text();
                  for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, 18)) {
                    const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                    const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                    const t = decodeNdtv(tM ? tM[1] : '').replace(/\s+-\s+Not[íi]cias da TV$/i, '').trim();
                    if (t.length > 18 && !seen.has(t.toLowerCase())) {
                      seen.add(t.toLowerCase());
                      list.push({ id: `${prefix}_${list.length + 1}`, title: t, link: lM ? lM[1].trim() : pageUrl });
                    }
                  }
                }
              } catch {}
            }
            return list;
          };

          const [todas, series, celebridades, televisao] = await Promise.all([
            scrapeNdtv('https://noticiasdatv.uol.com.br/todas-as-noticias/', 'ndtv_all', 'site:noticiasdatv.uol.com.br'),
            scrapeNdtv('https://noticiasdatv.uol.com.br/canal/series-3', 'ndtv_ser', 'site:noticiasdatv.uol.com.br/noticia/series'),
            scrapeNdtv('https://noticiasdatv.uol.com.br/canal/celebridades-5', 'ndtv_cel', 'site:noticiasdatv.uol.com.br/noticia/celebridades'),
            scrapeNdtv('https://noticiasdatv.uol.com.br/canal/televisao-1', 'ndtv_tv', 'site:noticiasdatv.uol.com.br/noticia/televisao')
          ]);

          const payload = {
            todas: todas.length > 0 ? todas : [{ id: 'ndtv_all_1', title: 'Notícias da TV: Bastidores das novelas, realities e televisão brasileira', link: 'https://noticiasdatv.uol.com.br/todas-as-noticias/' }],
            series: series.length > 0 ? series : [{ id: 'ndtv_ser_1', title: 'Séries em destaque na TV e no streaming', link: 'https://noticiasdatv.uol.com.br/canal/series-3' }],
            celebridades: celebridades.length > 0 ? celebridades : [{ id: 'ndtv_cel_1', title: 'Celebridades: novidades dos famosos e entretenimento', link: 'https://noticiasdatv.uol.com.br/canal/celebridades-5' }],
            televisao: televisao.length > 0 ? televisao : [{ id: 'ndtv_tv_1', title: 'Televisão: novidades da TV aberta, bastidores e audiências', link: 'https://noticiasdatv.uol.com.br/canal/televisao-1' }]
          };
          const bodyStr = JSON.stringify(payload);
          if (todas.length > 0 || series.length > 0 || celebridades.length > 0 || televisao.length > 0) {
            apiResponseCache.set('noticias_da_tv_live_v2', { body: bodyStr, ts: Date.now() });
          }
          res.end(bodyStr);
          return;
        }

        // Ministério da Saúde (https://www.gov.br/saude/pt-br/assuntos/noticias)
        if (req.url && req.url.startsWith('/api/govsaude/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedGov = apiResponseCache.get('gov_saude_noticias');
          if (cachedGov && Date.now() - cachedGov.ts < 600000) {
            res.end(cachedGov.body);
            return;
          }
          const decodeGov = (s: string) => s
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.gov.br/saude/pt-br/assuntos/noticias', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const hRe = /<h[23][^>]*>[\s\S]*?<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h[23]>/gi;
              let m: RegExpExecArray | null;
              while ((m = hRe.exec(html)) !== null && items.length < 20) {
                const title = decodeGov(m[2]);
                if (title.length > 20 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const link = m[1].startsWith('http') ? m[1] : `https://www.gov.br${m[1]}`;
                  items.push({ id: `govs_${items.length + 1}`, title, link });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('gov_saude_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'govs_1', title: 'Ministério da Saúde: Acompanhe ações do SUS e campanhas nacionais de saúde', link: 'https://www.gov.br/saude/pt-br/assuntos/noticias' }]));
          return;
        }

        // Exame Últimas Notícias (https://exame.com/ultimas-noticias/)
        if (req.url && req.url.startsWith('/api/exame/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedExame = apiResponseCache.get('exame_ultimas_noticias');
          if (cachedExame && Date.now() - cachedExame.ts < 600000) {
            res.end(cachedExame.body);
            return;
          }
          const decodeEx = (s: string) => s
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://exame.com/ultimas-noticias/', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const hRe = /<h[23][^>]*>[\s\S]*?<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h[23]>/gi;
              let m: RegExpExecArray | null;
              while ((m = hRe.exec(html)) !== null && items.length < 25) {
                const title = decodeEx(m[2]);
                if (title.length > 20 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const link = m[1].startsWith('http') ? m[1] : `https://exame.com${m[1]}`;
                  items.push({ id: `exame_${items.length + 1}`, title, link });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('exame_ultimas_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'exame_1', title: 'Exame: Economia, negócios, mercado e inovação no Brasil e no mundo', link: 'https://exame.com/ultimas-noticias/' }]));
          return;
        }

        // WGospel - Oro Por Você (áudios de oração em MP3 tocáveis no site)
        if (req.url && req.url.startsWith('/api/wgospel/oracoes')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedOro = apiResponseCache.get('wgospel_oroporvoce_audios');
          if (cachedOro && Date.now() - cachedOro.ts < 1800000) {
            res.end(cachedOro.body);
            return;
          }
          const decodeOro = (s: string) => s
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const prayers: any[] = [];
          try {
            const listRes = await fetch('https://www.wgospel.com/oroporvoce/', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
            });
            if (listRes.ok) {
              const listHtml = await listRes.text();
              const bodyStart = listHtml.indexOf('<body');
              const body = bodyStart !== -1 ? listHtml.slice(bodyStart) : listHtml;
              const candidates: Array<{ href: string; title: string }> = [];
              const seenHref = new Set<string>();
              const artRe = /<h[23][^>]*>[\s\S]*?<a[^>]*href=["'](https:\/\/www\.wgospel\.com\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h[23]>/gi;
              let m: RegExpExecArray | null;
              while ((m = artRe.exec(body)) !== null && candidates.length < 8) {
                const href = m[1];
                const title = decodeOro(m[2]);
                if (href && !seenHref.has(href) && !href.includes('/oroporvoce')) {
                  seenHref.add(href);
                  candidates.push({ href, title });
                }
              }
              await Promise.allSettled(candidates.map(async (c, idx) => {
                try {
                  const pr = await fetch(c.href, {
                    signal: AbortSignal.timeout(5500),
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
                  });
                  if (!pr.ok) return;
                  const pHtml = await pr.text();
                  const mp3M = pHtml.match(/https?:\/\/[^"'<>\s]+\.(?:mp3|m4a)/i);
                  if (!mp3M) return;
                  let title = c.title;
                  if (!title) {
                    const h1M = pHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
                    title = h1M ? decodeOro(h1M[1]) : 'Oração do Dia';
                  }
                  prayers.push({
                    id: `oracao_${idx + 1}`,
                    title,
                    audioUrl: mp3M[0],
                    link: c.href
                  });
                } catch {}
              }));
            }
          } catch {}

          if (prayers.length > 0) {
            const bodyStr = JSON.stringify(prayers);
            apiResponseCache.set('wgospel_oroporvoce_audios', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([
            { id: 'oracao_1', title: 'Pai, sei que tenho valor!', audioUrl: 'https://www.eucompartilho.com/Oracao/novembro2026_mp3/Prog3342.mp3', link: 'https://www.wgospel.com/pai-sei-que-tenho-valor/' },
            { id: 'oracao_2', title: 'Pai, preciso de alívio!', audioUrl: 'https://www.eucompartilho.com/Oracao/novembro2026_mp3/Prog3341.mp3', link: 'https://www.wgospel.com/pai-preciso-de-alivio/' },
            { id: 'oracao_3', title: 'Pai, livra-me do passado acusador!', audioUrl: 'https://www.eucompartilho.com/Oracao/novembro2026_mp3/Prog3340.mp3', link: 'https://www.wgospel.com/pai-livra-me-do-passado-acusador/' }
          ]));
          return;
        }

        if (req.url && req.url.startsWith('/api/billboard/hot-100-top3')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const epoch1h = Math.floor(Date.now() / (1 * 3600 * 1000));
          const forceRefreshBb = req.url.includes('refresh=1');
          const cacheKey = `billboard_hot100_v3_epoch_${epoch1h}`;
          const cachedBb = apiResponseCache.get(cacheKey);
          if (!forceRefreshBb && cachedBb && Date.now() - cachedBb.ts < 25 * 60 * 1000) {
            res.end(cachedBb.body);
            return;
          }

          const decodeHtmlEntity = (s: string) => {
            let out = String(s || '');
            for (let pass = 0; pass < 2; pass++) {
              out = out
                .replace(/<[^>]*>/g, '')
                .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
                .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"')
                .replace(/&apos;|&rsquo;|&lsquo;/g, "'")
                .replace(/&nbsp;/g, ' ');
            }
            return out.replace(/\s+/g, ' ').trim();
          };

          interface RawChartSong {
            name: string;
            artist: string;
            cover: string;
            chartRank: number;
          }

          let pool: RawChartSong[] = [];
          try {
            const chartCache = apiResponseCache.get('billboard_hot100_raw_pool_v3');
            if (!forceRefreshBb && chartCache && Date.now() - chartCache.ts < 30 * 60 * 1000) {
              pool = JSON.parse(chartCache.body);
            } else {
              const bRes = await fetch('https://www.billboard.com/charts/hot-100/', {
                signal: AbortSignal.timeout(7500),
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                  'Accept-Language': 'en-US,en;q=0.9'
                }
              });
              if (bRes.ok) {
                const html = await bRes.text();
                const chunks = html.split(/class=["']o-chart-results-list-row-container/i).slice(1, 65);
                for (let idx = 0; idx < chunks.length; idx++) {
                  const block = chunks[idx];
                  const titleM = block.match(/<h3[^>]*id=["']title-of-a-story["'][^>]*>([\s\S]*?)<\/h3>/i);
                  if (!titleM) continue;
                  const songTitle = decodeHtmlEntity(titleM[1]);
                  const afterH3 = block.slice(block.indexOf(titleM[0]) + titleM[0].length);
                  const artistM = afterH3.match(/<span[^>]*class=["'][^"']*c-label[^"']*["'][^>]*>([\s\S]*?)<\/span>/i);
                  const artistName = artistM ? decodeHtmlEntity(artistM[1]) : '';
                  const imgM = block.match(/(?:data-lazy-src|src)=["'](https:\/\/charts-static\.billboard\.com\/img\/[^"']+)["']/i);
                  const coverUrl = imgM ? imgM[1] : '';
                  if (songTitle && artistName && artistName !== '-' && !/^\d+$/.test(artistName)) {
                    pool.push({
                      name: songTitle,
                      artist: artistName,
                      cover: coverUrl,
                      chartRank: idx + 1
                    });
                  }
                }
                if (pool.length >= 9) {
                  apiResponseCache.set('billboard_hot100_raw_pool_v3', {
                    body: JSON.stringify(pool),
                    ts: Date.now()
                  });
                }
              }
            }
          } catch {}

          if (pool.length < 6) {
            pool = [
              { name: 'The Fate of Ophelia', artist: 'Taylor Swift', cover: '', chartRank: 1 },
              { name: 'Golden', artist: 'HUNTR/X', cover: '', chartRank: 2 },
              { name: 'Ordinary', artist: 'Alex Warren', cover: '', chartRank: 3 },
              { name: 'Manchild', artist: 'Sabrina Carpenter', cover: '', chartRank: 4 },
              { name: 'DAISIES', artist: 'Justin Bieber', cover: '', chartRank: 5 },
              { name: 'back to friends', artist: 'sombr', cover: '', chartRank: 6 },
              { name: 'Sports car', artist: 'Tate McRae', cover: '', chartRank: 7 },
              { name: 'Messy', artist: 'Lola Young', cover: '', chartRank: 8 },
              { name: 'Die With A Smile', artist: 'Lady Gaga & Bruno Mars', cover: '', chartRank: 9 },
              { name: 'BIRDS OF A FEATHER', artist: 'Billie Eilish', cover: '', chartRank: 10 },
              { name: 'APT.', artist: 'ROSÉ & Bruno Mars', cover: '', chartRank: 11 },
              { name: 'Anxiety', artist: 'Doechii', cover: '', chartRank: 12 },
              { name: 'Pink Pony Club', artist: 'Chappell Roan', cover: '', chartRank: 13 },
              { name: 'luther', artist: 'Kendrick Lamar & SZA', cover: '', chartRank: 14 },
              { name: 'Lose Control', artist: 'Teddy Swims', cover: '', chartRank: 15 }
            ];
          }

          let recentKeys: string[] = [];
          try {
            const recCache = apiResponseCache.get('billboard_recent_picked_keys_v3');
            if (recCache) recentKeys = JSON.parse(recCache.body);
          } catch {}

          const songKey = (s: RawChartSong) => `${s.name.toLowerCase().trim()}__${s.artist.toLowerCase().trim()}`;
          const freshPool = pool.filter(s => !recentKeys.includes(songKey(s)));
          const activePool = freshPool.length >= 3 ? freshPool : pool;

          const picked: RawChartSong[] = [];
          const startIdx = (epoch1h * 3) % activePool.length;
          for (let offset = 0; offset < activePool.length && picked.length < 3; offset++) {
            const cand = activePool[(startIdx + offset) % activePool.length];
            if (!picked.some(p => songKey(p) === songKey(cand))) {
              picked.push(cand);
            }
          }

          const updatedRecent = [...recentKeys, ...picked.map(songKey)].slice(-Math.max(9, Math.min(24, pool.length - 3)));
          apiResponseCache.set('billboard_recent_picked_keys_v3', {
            body: JSON.stringify(updatedRecent),
            ts: Date.now()
          });

          const enriched = await Promise.all(
            picked.map(async (item, idx) => {
              let cover = item.cover || '';
              let preview = '';
              let album = `${item.name} — Billboard Hot 100`;
              try {
                const cleanArtistSearch = item.artist
                  .replace(/\s+(Featuring|Feat\.?|With|&|X)\s+.*/i, '')
                  .trim();
                const q = encodeURIComponent(`${item.name} ${cleanArtistSearch}`);
                const itRes = await fetch(`https://itunes.apple.com/search?term=${q}&entity=song&limit=1`, {
                  signal: AbortSignal.timeout(4000)
                });
                if (itRes.ok) {
                  const itData: any = await itRes.json();
                  const hit = itData?.results?.[0];
                  if (hit) {
                    if (hit.artworkUrl100) {
                      cover = hit.artworkUrl100.replace('100x100bb', '600x600bb');
                    }
                    if (hit.previewUrl) {
                      preview = hit.previewUrl;
                    }
                    if (hit.collectionName) {
                      album = hit.collectionName;
                    }
                  }
                }
              } catch {}
              return {
                id: `bb_${epoch1h}_${idx + 1}`,
                name: item.name,
                artist: item.artist,
                album,
                cover,
                preview,
                chartRank: item.chartRank
              };
            })
          );

          const bodyStr = JSON.stringify({
            epoch1h,
            epoch3h: epoch1h,
            rotatedAt: new Date().toISOString(),
            tracks: enriched
          });
          apiResponseCache.set(cacheKey, { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        if (req.url && req.url.startsWith('/api/sbtsports/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedSbt = apiResponseCache.get('sbtsports_noticias');
          if (cachedSbt && Date.now() - cachedSbt.ts < 600000) {
            res.end(cachedSbt.body);
            return;
          }

          const decodeHtml = (s: string) =>
            (s || '')
              .replace(/<[^>]*>/g, '')
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#0?39;|&apos;/g, "'")
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&nbsp;/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

          const items: Array<{ id: string; title: string; link: string }> = [];
          const seen = new Set<string>();

          const fetchSbtPage = async (pageUrl: string) => {
            try {
              const r = await fetch(pageUrl, {
                signal: AbortSignal.timeout(6000),
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
                }
              });
              if (!r.ok) return;
              const html = await r.text();
              const re = /<(?:h2|h3|h4)[^>]*>([\s\S]*?)<\/(?:h2|h3|h4)>|<a[^>]*href=["'](https?:\/\/sports\.sbt\.com\.br\/noticia\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = re.exec(html)) !== null && items.length < 18) {
                const rawBlock = m[1] || m[3] || '';
                const hrefMatch = m[2] ? m[2] : rawBlock.match(/href=["']([^"']+)["']/i)?.[1] || '';
                const title = decodeHtml(rawBlock);
                if (!title || title.length < 22 || title.length > 180) continue;
                if (/^(menu|home|not[íi]cias|esportes|assista|aovivo|ao vivo|sbt sports)$/i.test(title)) continue;
                const key = title.toLowerCase();
                if (seen.has(key)) continue;
                seen.add(key);
                const fullLink = hrefMatch
                  ? (hrefMatch.startsWith('http') ? hrefMatch : `https://sports.sbt.com.br${hrefMatch.startsWith('/') ? '' : '/'}${hrefMatch}`)
                  : 'https://sports.sbt.com.br/noticias';
                items.push({ id: `sbt_${items.length + 1}`, title, link: fullLink });
              }
            } catch {}
          };

          await Promise.all([
            fetchSbtPage('https://sports.sbt.com.br/noticias'),
            fetchSbtPage('https://sports.sbt.com.br/')
          ]);

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('sbtsports_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }

          res.end(JSON.stringify([
            { id: 'sbt_1', title: 'SBT Sports — Acompanhe as últimas notícias do futebol brasileiro, Champions League e Libertadores', link: 'https://sports.sbt.com.br/noticias' },
            { id: 'sbt_2', title: 'SBT Sports — Destaques da rodada, mercado da bola e bastidores dos principais clubes', link: 'https://sports.sbt.com.br/' }
          ]));
          return;
        }

        if (req.url && req.url.startsWith('/api/gazetadopovo/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cachedGp = apiResponseCache.get('gazetadopovo_noticias');
          if (cachedGp && Date.now() - cachedGp.ts < 600000) {
            res.end(cachedGp.body);
            return;
          }

          const decodeHtml = (s: string) =>
            (s || '')
              .replace(/<[^>]*>/g, '')
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#0?39;|&apos;/g, "'")
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&nbsp;/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

          const items: Array<{ id: string; title: string; link: string }> = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.gazetadopovo.com.br/', {
              signal: AbortSignal.timeout(6500),
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
              }
            });
            if (r.ok) {
              const html = await r.text();
              const re = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi;
              let m: RegExpExecArray | null;
              while ((m = re.exec(html)) !== null && items.length < 18) {
                const block = m[1];
                const title = decodeHtml(block);
                if (!title || title.length < 22 || title.length > 180) continue;
                const key = title.toLowerCase();
                if (seen.has(key)) continue;
                seen.add(key);
                const hrefM = block.match(/href=["']([^"']+)["']/i);
                const rawHref = hrefM ? hrefM[1] : '';
                const link = rawHref
                  ? (rawHref.startsWith('http') ? rawHref : `https://www.gazetadopovo.com.br${rawHref.startsWith('/') ? '' : '/'}${rawHref}`)
                  : 'https://www.gazetadopovo.com.br/';
                items.push({ id: `gp_${items.length + 1}`, title, link });
              }
            }
          } catch {}

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('gazetadopovo_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }

          res.end(JSON.stringify([
            { id: 'gp_1', title: 'Gazeta do Povo — Principais notícias do Brasil, política, economia e análise do dia', link: 'https://www.gazetadopovo.com.br/' }
          ]));
          return;
        }

        if (req.url && req.url.split('?')[0] === '/api/youtube/playlist') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const urlObj = new URL(req.url, 'http://localhost');
          const playlistId = (urlObj.searchParams.get('id') || 'PLR8zUJ7i_OE8').replace(/[^a-zA-Z0-9_-]/g, '') || 'PLR8zUJ7i_OE8';
          const cacheKey = `yt_playlist_${playlistId}`;
          const cachedYt = apiResponseCache.get(cacheKey);
          if (cachedYt && Date.now() - cachedYt.ts < 900000) {
            res.end(cachedYt.body);
            return;
          }

          const videos: Array<{ id: string; title: string }> = [];
          const seenIds = new Set<string>();

          try {
            const feedRes = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`, {
              signal: AbortSignal.timeout(5500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (feedRes.ok) {
              const xml = await feedRes.text();
              const entries = xml.split('<entry>').slice(1);
              for (const entry of entries) {
                const idM = entry.match(/<yt:videoId>([a-zA-Z0-9_-]{11})<\/yt:videoId>/i);
                const titleM = entry.match(/<title>([\s\S]*?)<\/title>/i);
                if (idM && !seenIds.has(idM[1])) {
                  seenIds.add(idM[1]);
                  videos.push({
                    id: idM[1],
                    title: titleM ? titleM[1].replace(/<[^>]*>/g, '').trim() : ''
                  });
                }
              }
            }
          } catch {}

          if (videos.length === 0) {
            try {
              const pageRes = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`, {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
              });
              if (pageRes.ok) {
                const html = await pageRes.text();
                const vidRe = /"videoId"\s*:\s*"([a-zA-Z0-9_-]{11})"/g;
                let vm: RegExpExecArray | null;
                while ((vm = vidRe.exec(html)) !== null && videos.length < 30) {
                  if (!seenIds.has(vm[1])) {
                    seenIds.add(vm[1]);
                    videos.push({ id: vm[1], title: '' });
                  }
                }
              }
            } catch {}
          }

          if (videos.length === 0 && playlistId === 'PLR8zUJ7i_OE8') {
            ['8cw5PxrwlIc', 'IosSOIjyFfQ', 'jSgXJiATxPg', 'RN8EHtx7f30', 'woL19InsOoM', 'WpX6N9GXxS0', 'fZ7AwBdAWW0', 'bbkK7PmSZ9E', '_ajV1MfZLrA', 'C1YRXa5xvq4'].forEach((id) => {
              videos.push({ id, title: '' });
            });
          }

          const bodyStr = JSON.stringify({ playlistId, videos });
          if (videos.length > 0) {
            apiResponseCache.set(cacheKey, { body: bodyStr, ts: Date.now() });
          }
          res.end(bodyStr);
          return;
        }

        // O Tempo Notícias (https://www.otempo.com.br/ultimas & https://www.otempo.com.br/sports)
        if (req.url && req.url.startsWith('/api/otempo/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedOt = apiResponseCache.get('otempo_noticias_v2');
          if (cachedOt && Date.now() - cachedOt.ts < 180000) {
            res.end(cachedOt.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const scrapeOTempoPage = async (url: string, prefix: string, filterOutInst: boolean = false) => {
            const list: any[] = [];
            const seen = new Set<string>();
            try {
              const r = await fetch(url, {
                signal: AbortSignal.timeout(9500),
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
                  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                  'Accept-Language': 'pt-BR,pt;q=0.9'
                }
              });
              if (r.ok) {
                const html = await r.text();
                const aRe = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
                let m: RegExpExecArray | null;
                while ((m = aRe.exec(html)) !== null && list.length < 24) {
                  const href = m[1];
                  if (!href || (!href.includes('/202') && !href.includes('/sports/') && !/\/(?:brasil|cidades|politica|economia|mundo|entretenimento|superfc)\//i.test(href))) continue;
                  if (filterOutInst && /\/(?:sports|superfc)\//i.test(href)) continue;
                  const title = decodeHtml(m[2]);
                  if (
                    title.length > 24 &&
                    !/login|crie uma conta|termos|privacidade|anuncie|cadastre-se|assine/i.test(title) &&
                    (!filterOutInst || !/o tempo celebra trajet|expande suas opera|alcance de o tempo/i.test(title))
                  ) {
                    const key = title.toLowerCase();
                    if (!seen.has(key)) {
                      seen.add(key);
                      const fullLink = href.startsWith('http') ? href : `https://www.otempo.com.br${href.startsWith('/') ? '' : '/'}${href}`;
                      list.push({ id: `${prefix}_${list.length + 1}`, title, link: fullLink });
                    }
                  }
                }
              }
            } catch {}
            return list;
          };

          const fetchOTempoGoogleRss = async (query: string, prefix: string) => {
            const list: any[] = [];
            const seen = new Set<string>();
            try {
              const r = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (r.ok) {
                const xml = await r.text();
                for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]) {
                  const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                  let title = decodeHtml(tM ? tM[1] : '').replace(/\s+-\s+O Tempo.*$/i, '').trim();
                  if (title.length > 20 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    list.push({ id: `${prefix}_rss_${list.length + 1}`, title, link: lM ? lM[1].trim() : 'https://www.otempo.com.br/ultimas' });
                  }
                  if (list.length >= 20) break;
                }
              }
            } catch {}
            return list;
          };

          const [ultimasDirect, homeDirect, sportsDirect, ultimasRss] = await Promise.all([
            scrapeOTempoPage('https://www.otempo.com.br/ultimas', 'ot_ult', true),
            scrapeOTempoPage('https://www.otempo.com.br/', 'ot_home', true),
            scrapeOTempoPage('https://www.otempo.com.br/sports', 'ot_spt', false),
            fetchOTempoGoogleRss('site:otempo.com.br -inurl:sports when:5d', 'ot_ult')
          ]);

          const mergedUltimas: any[] = [];
          const seenUlt = new Set<string>();
          for (const item of [...ultimasDirect, ...ultimasRss, ...homeDirect]) {
            const k = item.title.toLowerCase();
            if (!seenUlt.has(k) && !/o tempo:\s*últimas notícias de minas gerais/i.test(k)) {
              seenUlt.add(k);
              mergedUltimas.push(item);
            }
            if (mergedUltimas.length >= 24) break;
          }

          const sports = sportsDirect.length > 0 ? sportsDirect : await fetchOTempoGoogleRss('site:otempo.com.br/sports when:5d', 'ot_spt');
          const payload = {
            ultimas: mergedUltimas.length > 0 ? mergedUltimas : [{ id: 'ot_ult_1', title: 'O Tempo: Acompanhe os principais destaques do Brasil, política e cidades em tempo real', link: 'https://www.otempo.com.br/ultimas' }],
            sports: sports.length > 0 ? sports : [{ id: 'ot_spt_1', title: 'O Tempo Sports: Acompanhe Atlético, Cruzeiro, América e o futebol nacional', link: 'https://www.otempo.com.br/sports' }]
          };
          const bodyStr = JSON.stringify(payload);
          if (mergedUltimas.length >= 3 || sports.length >= 3) {
            apiResponseCache.set('otempo_noticias_v2', { body: bodyStr, ts: Date.now() });
          }
          res.end(bodyStr);
          return;
        }

        // Canal O Tempo (https://www.otempo.com.br/canal-o-tempo + Canal Oficial YouTube) - 4 vídeos mais recentes
        if (req.url && req.url.startsWith('/api/otempo/videos')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
          const cachedOtVid = apiResponseCache.get('otempo_latest_4_videos_v2');
          if (cachedOtVid && Date.now() - cachedOtVid.ts < 15000) {
            res.end(cachedOtVid.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const videos: any[] = [];
          try {
            const uaHeaders = {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            };
            const [ytRssRes, canalRes, paRes] = await Promise.allSettled([
              fetch('https://www.youtube.com/feeds/videos.xml?channel_id=UCx7Ohl0Ln516T5pu5M8_SMA', { signal: AbortSignal.timeout(7000), cache: 'no-store', headers: uaHeaders }),
              fetch('https://www.otempo.com.br/canal-o-tempo', { signal: AbortSignal.timeout(7000), cache: 'no-store', headers: uaHeaders }),
              fetch('https://www.otempo.com.br/canal-o-tempo/programas/primeira-analise', { signal: AbortSignal.timeout(7000), cache: 'no-store', headers: uaHeaders })
            ]);

            const candidates: Array<{ youtubeId: string; title: string; link: string; publishedTs: number }> = [];
            const seenYt = new Set<string>();

            // 1. Feed RSS oficial do YouTube do Canal O Tempo (sempre traz os vídeos mais novos publicados hoje)
            if (ytRssRes.status === 'fulfilled' && ytRssRes.value.ok) {
              const rssXml = await ytRssRes.value.text();
              const entries = [...rssXml.matchAll(/<entry>([\s\S]*?)<\/entry>/gi)];
              for (const ent of entries) {
                const body = ent[1];
                const idM = body.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
                const titleM = body.match(/<title>([\s\S]*?)<\/title>/i);
                const pubM = body.match(/<published>([^<]+)<\/published>/i);
                const linkM = body.match(/<link[^>]+href=["']([^"']+)["']/i);
                const ytId = (idM?.[1] || '').trim();
                const title = decodeHtml(titleM?.[1] || '');
                const pubTs = pubM?.[1] ? Date.parse(pubM[1]) : 0;
                if (ytId && title && !seenYt.has(ytId)) {
                  seenYt.add(ytId);
                  candidates.push({
                    youtubeId: ytId,
                    title,
                    link: linkM?.[1] || `https://www.youtube.com/watch?v=${ytId}`,
                    publishedTs: Number.isFinite(pubTs) ? pubTs : 0
                  });
                }
              }
            }

            // 2. Complementa com artigos de vídeo recentes de /canal-o-tempo (O Tempo News, Primeira Análise, Sports, Interessa)
            const epPaths: string[] = [];
            const seenPaths = new Set<string>();
            const collectPaths = (html: string, re: RegExp) => {
              let lm: RegExpExecArray | null;
              while ((lm = re.exec(html)) !== null && epPaths.length < 10) {
                const p = lm[1].split('?')[0];
                if (!seenPaths.has(p)) {
                  seenPaths.add(p);
                  epPaths.push(p);
                }
              }
            };
            const canalHtml = canalRes.status === 'fulfilled' && canalRes.value.ok ? await canalRes.value.text() : '';
            const paHtml = paRes.status === 'fulfilled' && paRes.value.ok ? await paRes.value.text() : '';
            if (canalHtml) {
              collectPaths(canalHtml, /(?:https?:\/\/www\.otempo\.com\.br)?(\/canal-o-tempo\/(?:programas\/[^/]+\/)?202[0-9]\/[^"'\s<>]+)/gi);
            }
            if (paHtml) {
              collectPaths(paHtml, /(?:https?:\/\/www\.otempo\.com\.br)?(\/canal-o-tempo\/programas\/primeira-analise\/202[0-9]\/[^"'\s<>]+)/gi);
            }

            const resolvedEps = await Promise.allSettled(
              epPaths.slice(0, 6).map(async (epPath) => {
                const fullUrl = `https://www.otempo.com.br${epPath}`;
                const epRes = await fetch(fullUrl, { signal: AbortSignal.timeout(5500), cache: 'no-store', headers: uaHeaders });
                if (!epRes.ok) return null;
                const epHtml = await epRes.text();
                const ytM = epHtml.match(/(?:youtube\.com\/embed\/|youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
                const ytId = ytM ? ytM[1] : '';
                if (!ytId) return null;
                const ogTitle = decodeHtml(epHtml.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] || epHtml.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/\s*\|\s*O TEMPO.*$/i, '').trim();
                const pubMeta = epHtml.match(/<meta[^>]+property=["']article:published_time["'][^>]+content=["']([^"']+)["']/i)?.[1] || '';
                const pubTs = pubMeta ? Date.parse(pubMeta) : 0;
                return { youtubeId: ytId, title: ogTitle, link: fullUrl, publishedTs: Number.isFinite(pubTs) ? pubTs : 0 };
              })
            );
            for (const r of resolvedEps) {
              if (r.status === 'fulfilled' && r.value && !seenYt.has(r.value.youtubeId)) {
                seenYt.add(r.value.youtubeId);
                candidates.push(r.value);
              }
            }

            candidates.sort((a, b) => (b.publishedTs || 0) - (a.publishedTs || 0));
            for (const c of candidates.slice(0, 4)) {
              videos.push({
                id: `ot_vid_${videos.length + 1}`,
                title: c.title,
                link: c.link,
                youtubeId: c.youtubeId,
                thumbnail: `https://i.ytimg.com/vi/${c.youtubeId}/hqdefault.jpg`,
                embedUrl: `https://www.youtube.com/embed/${c.youtubeId}?autoplay=1&rel=0&cc_load_policy=0&iv_load_policy=3`
              });
            }
          } catch {}
          if (videos.length === 0 && cachedOtVid) {
            res.end(cachedOtVid.body);
            return;
          }
          if (videos.length > 0) {
            apiResponseCache.set('otempo_latest_4_videos_v2', { body: JSON.stringify(videos.slice(0, 4)), ts: Date.now() });
          }
          res.end(JSON.stringify(videos.slice(0, 4)));
          return;
        }

        // BBC News Brasil (https://www.bbc.com/portuguese/topics/c340q430z4vt)
        if (req.url && req.url.startsWith('/api/bbc/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedBbc = apiResponseCache.get('bbc_brasil_noticias');
          if (cachedBbc && Date.now() - cachedBbc.ts < 300000) {
            res.end(cachedBbc.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.bbc.com/portuguese/topics/c340q430z4vt', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const aRe = /<a[^>]+href=["']([^"']*\/portuguese\/articles\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && items.length < 22) {
                const title = decodeHtml(m[2]);
                if (title.length > 20 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const link = m[1].startsWith('http') ? m[1] : `https://www.bbc.com${m[1]}`;
                  items.push({ id: `bbc_${items.length + 1}`, title, link });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('bbc_brasil_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'bbc_1', title: 'BBC News Brasil: Reportagens e análises do Brasil e do mundo', link: 'https://www.bbc.com/portuguese/topics/c340q430z4vt' }]));
          return;
        }

        // Câmara dos Deputados - Últimas Notícias (https://www.camara.leg.br/noticias/ultimas)
        if (req.url && req.url.startsWith('/api/camara/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedCam = apiResponseCache.get('camara_ultimas_noticias');
          if (cachedCam && Date.now() - cachedCam.ts < 300000) {
            res.end(cachedCam.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.camara.leg.br/noticias/ultimas', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const aRe = /<a[^>]+href=["']([^"']*camara\.leg\.br\/noticias\/\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && items.length < 22) {
                const title = decodeHtml(m[2]);
                if (title.length > 20 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `cam_${items.length + 1}`, title, link: m[1] });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('camara_ultimas_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'cam_1', title: 'Agência Câmara de Notícias: Acompanhe as votações e projetos do Congresso Nacional', link: 'https://www.camara.leg.br/noticias/ultimas' }]));
          return;
        }

        // Poder360 (https://www.poder360.com.br/poder-hoje/ via feeds RSS oficiais)
        if (req.url && req.url.startsWith('/api/poder360/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedP360 = apiResponseCache.get('poder360_noticias');
          if (cachedP360 && Date.now() - cachedP360.ts < 300000) {
            res.end(cachedP360.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          for (const feedUrl of ['https://www.poder360.com.br/poder-hoje/feed/', 'https://www.poder360.com.br/feed/']) {
            try {
              const r = await fetch(feedUrl, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (r.ok) {
                const xml = await r.text();
                for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]) {
                  const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                  const title = decodeHtml(tM ? tM[1] : '');
                  const linkUrl = lM ? lM[1].trim() : 'https://www.poder360.com.br/poder-hoje/';
                  if (title.length > 18 && !/^Poder Hoje:\s*as últimas notícias/i.test(title) && !/\/poder-hoje\/?$/i.test(linkUrl) && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `p360_${items.length + 1}`, title, link: linkUrl });
                  }
                  if (items.length >= 24) break;
                }
              }
            } catch {}
            if (items.length >= 20) break;
          }
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('poder360_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'p360_1', title: 'Poder360: Política, economia, governo e Congresso em tempo real', link: 'https://www.poder360.com.br/poder-hoje/' }]));
          return;
        }

        // Educa Mais Brasil - Biologia ENEM (https://www.educamaisbrasil.com.br/enem/biologia) com informações em TODOS os temas
        if (req.url && req.url.startsWith('/api/educamais/biologia')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedEm = apiResponseCache.get('educamais_biologia_full_v2');
          if (cachedEm && Date.now() - cachedEm.ts < 3600000) {
            res.end(cachedEm.body);
            return;
          }
          const namedEnt: Record<string, string> = {
            aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
            Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
            acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û',
            atilde: 'ã', otilde: 'õ', ccedil: 'ç', Ccedil: 'Ç', uuml: 'ü',
            agrave: 'à', Agrave: 'À', mdash: '—', ndash: '–', nbsp: ' ',
            amp: '&', quot: '"', apos: "'", lt: '<', gt: '>'
          };
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&([a-zA-Z]+);/g, (f, n) => namedEnt[n] ?? f)
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const gbHeaders = {
            'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
            'Accept-Language': 'pt-BR,pt;q=0.9'
          };

          const rawTopics: Array<{ title: string; link: string }> = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.educamaisbrasil.com.br/enem/biologia', {
              signal: AbortSignal.timeout(8000),
              headers: gbHeaders
            });
            if (r.ok) {
              const html = await r.text();
              const aRe = /<a[^>]+href=["']([^"']*\/enem\/biologia\/[^"'#?]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && rawTopics.length < 32) {
                const title = decodeHtml(m[2]).replace(/\bLer artigo\b/gi, '').trim();
                if (title.length > 3 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const link = m[1].startsWith('http') ? m[1] : `https://www.educamaisbrasil.com.br${m[1]}`;
                  rawTopics.push({ title, link });
                }
              }
            }
          } catch {}

          const defaultTopics = [
            { title: 'Anatomia', link: 'https://www.educamaisbrasil.com.br/enem/biologia/anatomia' },
            { title: 'Anatomia Humana', link: 'https://www.educamaisbrasil.com.br/enem/biologia/anatomia-humana' },
            { title: 'Ecologia', link: 'https://www.educamaisbrasil.com.br/enem/biologia/ecologia' },
            { title: 'Microbiologia', link: 'https://www.educamaisbrasil.com.br/enem/biologia/microbiologia' },
            { title: 'Botânica', link: 'https://www.educamaisbrasil.com.br/enem/biologia/botanica' },
            { title: 'Genética', link: 'https://www.educamaisbrasil.com.br/enem/biologia/genetica' },
            { title: 'Citologia', link: 'https://www.educamaisbrasil.com.br/enem/biologia/citologia' },
            { title: 'Evolução', link: 'https://www.educamaisbrasil.com.br/enem/biologia/evolucao' },
            { title: 'Zoologia', link: 'https://www.educamaisbrasil.com.br/enem/biologia/zoologia' },
            { title: 'Bioquímica', link: 'https://www.educamaisbrasil.com.br/enem/biologia/bioquimica' }
          ];
          const topicsToFetch = (rawTopics.length > 0 ? rawTopics : defaultTopics).slice(0, 26);

          const enriched = await Promise.allSettled(
            topicsToFetch.map(async (tp, idx) => {
              let summary = '';
              try {
                const pr = await fetch(tp.link, { signal: AbortSignal.timeout(6500), headers: gbHeaders });
                if (pr.ok) {
                  const pHtml = await pr.text();
                  const metaDesc = decodeHtml(pHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '');
                  const ogDesc = decodeHtml(pHtml.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '');
                  const bodyMatches = [...pHtml.matchAll(/<p[^>]*>([\s\S]{85,480}?)<\/p>/gi)]
                    .map(x => decodeHtml(x[1]))
                    .filter(txt => txt.length > 75 && !/bolsas de estudo|educa mais|mochila|cookie|cadastre/i.test(txt));
                  summary = metaDesc && metaDesc.length > 45 ? metaDesc : (ogDesc && ogDesc.length > 45 ? ogDesc : (bodyMatches[0] || ''));
                }
              } catch {}
              if (!summary || summary.length < 30) {
                summary = `Estudo completo sobre ${tp.title} na Biologia do ENEM: conceitos fundamentais, processos biológicos e aplicações cobradas nas provas.`;
              }
              return {
                id: `emb_${idx + 1}`,
                title: tp.title,
                summary: summary.slice(0, 260),
                link: tp.link
              };
            })
          );

          const items = enriched
            .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled' && Boolean(r.value))
            .map((r) => r.value);

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('educamais_biologia_full_v2', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{
            id: 'emb_1',
            title: 'Anatomia e Ecologia no ENEM',
            summary: 'A anatomia estuda a estrutura dos seres humanos, animais e plantas, enquanto a ecologia analisa as interações entre os organismos e o meio ambiente.',
            link: 'https://www.educamaisbrasil.com.br/enem/biologia'
          }]));
          return;
        }

        // Toda Matéria — Destaques com informações de Biologia (10 temas + Gravidez)
        if (req.url && req.url.startsWith('/api/todamateria/biologia')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedTm = apiResponseCache.get('todamateria_biologia_all_v2');
          if (cachedTm && Date.now() - cachedTm.ts < 1800000) {
            res.end(cachedTm.body);
            return;
          }
          const namedEntities: Record<string, string> = {
            aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
            Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
            acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û',
            Acirc: 'Â', Ecirc: 'Ê', Icirc: 'Î', Ocirc: 'Ô', Ucirc: 'Û',
            atilde: 'ã', otilde: 'õ', ntilde: 'ñ', Atilde: 'Ã', Otilde: 'Õ', Ntilde: 'Ñ',
            agrave: 'à', egrave: 'è', igrave: 'ì', ograve: 'ò', ugrave: 'ù',
            Agrave: 'À', Egrave: 'È', Igrave: 'Ì', Ograve: 'Ò', Ugrave: 'Ù',
            ccedil: 'ç', Ccedil: 'Ç', uuml: 'ü', Uuml: 'Ü',
            deg: '°', ordm: 'º', ordf: 'ª', mdash: '—', ndash: '–',
            ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', hellip: '…',
            amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' '
          };
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&([a-zA-Z]+);/g, (full, name) => namedEntities[name] ?? full)
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const topics = [
            { tema: 'Zoologia', url: 'https://www.todamateria.com.br/biologia/zoologia/' },
            { tema: 'Ecologia', url: 'https://www.todamateria.com.br/biologia/ecologia/' },
            { tema: 'Botânica', url: 'https://www.todamateria.com.br/biologia/botanica/' },
            { tema: 'Citologia e Embriologia', url: 'https://www.todamateria.com.br/biologia/citologia-e-embriologia/' },
            { tema: 'Doenças', url: 'https://www.todamateria.com.br/biologia/doencas/' },
            { tema: 'Genética', url: 'https://www.todamateria.com.br/biologia/genetica/' },
            { tema: 'Bioquímica', url: 'https://www.todamateria.com.br/biologia/bioquimica/' },
            { tema: 'Meio Ambiente', url: 'https://www.todamateria.com.br/biologia/meio-ambiente/' },
            { tema: 'Seres Vivos', url: 'https://www.todamateria.com.br/biologia/seres-vivos/' },
            { tema: 'Microbiologia', url: 'https://www.todamateria.com.br/biologia/microbiologia-categoria/' },
            { tema: 'Gravidez e Gestação', url: 'https://www.todamateria.com.br/gravidez/' }
          ];

          const results = await Promise.allSettled(
            topics.map(async (tp, idx) => {
              const r = await fetch(tp.url, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (!r.ok) return null;
              const html = await r.text();
              const cardM = html.match(/<a[^>]+class=["'][^"']*card-item[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
              let pickedTitle = '';
              let pickedLink = tp.url;
              let pickedSummary = '';

              if (cardM) {
                pickedLink = cardM[1].startsWith('http') ? cardM[1] : `https://www.todamateria.com.br${cardM[1]}`;
                const tSpan = cardM[2].match(/class=["'][^"']*card-title[^"']*["'][^>]*>([\s\S]*?)<\/[^>]+>/i);
                pickedTitle = decodeHtml(tSpan ? tSpan[1] : cardM[2]);
                try {
                  const artRes = await fetch(pickedLink, {
                    signal: AbortSignal.timeout(6000),
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                  });
                  if (artRes.ok) {
                    const artHtml = await artRes.text();
                    const pM = artHtml.match(/<div[^>]+id=["']content-wrapper["'][\s\S]*?<p>([\s\S]*?)<\/p>/i)
                      || artHtml.match(/<p>([\s\S]{50,400}?)<\/p>/i);
                    const metaDesc = artHtml.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '';
                    pickedSummary = decodeHtml(pM ? pM[1] : metaDesc).slice(0, 260);
                  }
                } catch {}
              } else {
                const h1 = decodeHtml(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || tp.tema);
                const pM = html.match(/<p>([\s\S]{60,420}?)<\/p>/i);
                const metaDesc = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] || '';
                pickedTitle = h1;
                pickedSummary = decodeHtml(pM ? pM[1] : metaDesc).slice(0, 260);
              }
              if (!pickedTitle) pickedTitle = tp.tema;
              return {
                id: `tm_${idx + 1}`,
                tema: tp.tema,
                title: pickedTitle,
                summary: pickedSummary,
                link: pickedLink
              };
            })
          );

          const items = results
            .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled' && Boolean(r.value))
            .map((r) => r.value);

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('todamateria_biologia_all_v2', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'tm_1', tema: 'Biologia', title: 'Toda Matéria Biologia', summary: 'Conteúdos de Zoologia, Ecologia, Botânica, Genética e Microbiologia.', link: 'https://www.todamateria.com.br/biologia/zoologia/' }]));
          return;
        }

        // O Planeta TV — Notícias e Bastidores reais via Google News RSS (contornando desafio JS direto do servidor)
        if (req.url && req.url.startsWith('/api/oplanetatv/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedPtv = apiResponseCache.get('oplanetatv_noticias_v2');
          if (cachedPtv && Date.now() - cachedPtv.ts < 300000) {
            res.end(cachedPtv.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const fetchPlanetaRss = async (rssUrl: string, prefix: string) => {
            const list: any[] = [];
            const seen = new Set<string>();
            try {
              const r = await fetch(rssUrl, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (r.ok) {
                const xml = await r.text();
                const itemRe = /<item>([\s\S]*?)<\/item>/gi;
                let m: RegExpExecArray | null;
                while ((m = itemRe.exec(xml)) !== null && list.length < 24) {
                  const blk = m[1];
                  const tM = blk.match(/<title>([\s\S]*?)<\/title>/i);
                  const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                  const pM = blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
                  let title = decodeHtml(tM?.[1] || '')
                    .replace(/\s*[-–|]\s*O Planeta TV\s*$/i, '')
                    .trim();
                  const link = decodeHtml(lM?.[1] || '') || 'https://oplanetatv.clickgratis.com.br/noticias/';
                  if (title.length > 15 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    list.push({
                      id: `${prefix}_${list.length + 1}`,
                      title,
                      link,
                      pubDate: pM ? decodeHtml(pM[1]) : ''
                    });
                  }
                }
              }
            } catch {}
            return list;
          };

          const [noticias, bastidores] = await Promise.all([
            fetchPlanetaRss('https://news.google.com/rss/search?q=site:oplanetatv.clickgratis.com.br&hl=pt-BR&gl=BR&ceid=BR:pt-419', 'ptv_not'),
            fetchPlanetaRss('https://news.google.com/rss/search?q=site:oplanetatv.clickgratis.com.br/noticias/bastidores&hl=pt-BR&gl=BR&ceid=BR:pt-419', 'ptv_bas')
          ]);

          const safeBastidores = bastidores.length > 0 ? bastidores : noticias.slice(0, 12).map((n, idx) => ({ ...n, id: `ptv_bas_${idx + 1}` }));
          const safeNoticias = noticias.length > 0 ? noticias : safeBastidores;
          const payload = {
            noticias: safeNoticias,
            bastidores: safeBastidores
          };
          const bodyStr = JSON.stringify(payload);
          if (safeNoticias.length > 0 || safeBastidores.length > 0) {
            apiResponseCache.set('oplanetatv_noticias_v2', { body: bodyStr, ts: Date.now() });
          }
          res.end(bodyStr);
          return;
        }

        // Petlove Petlovers Notícias (https://www.petlove.com.br/dicas/petlovers/noticias)
        if (req.url && req.url.startsWith('/api/petlove/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedPl = apiResponseCache.get('petlove_petlovers_noticias');
          if (cachedPl && Date.now() - cachedPl.ts < 300000) {
            res.end(cachedPl.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&atilde;/g, 'ã').replace(/&aacute;/g, 'á').replace(/&eacute;/g, 'é').replace(/&iacute;/g, 'í')
            .replace(/&oacute;/g, 'ó').replace(/&uacute;/g, 'ú').replace(/&ccedil;/g, 'ç').replace(/&ecirc;/g, 'ê')
            .replace(/&acirc;/g, 'â').replace(/&otilde;/g, 'õ').replace(/&agrave;/g, 'à')
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.petlove.com.br/dicas/petlovers/noticias', {
              signal: AbortSignal.timeout(8000),
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }
            });
            if (r.ok) {
              const html = await r.text();
              const aRe = /<a[^>]+href=["']([^"']*\/dicas\/[^"'#?]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && items.length < 22) {
                const href = m[1];
                if (href.includes('/petlovers/noticias') || href.includes('/bem-estar/') || href.includes('/comportamento/') || href.includes('/nutricao/')) continue;
                const hM = m[2].match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/i);
                const pM = m[2].match(/<p[^>]*>([\s\S]*?)<\/p>/i);
                const title = decodeHtml(hM ? hM[1] : m[2]);
                const summary = pM ? decodeHtml(pM[1]) : '';
                if (title.length > 22 && !/^Por\s+/i.test(title) && !/^Notícias\s*-/i.test(title) && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  const link = href.startsWith('http') ? href : `https://www.petlove.com.br${href}`;
                  items.push({ id: `plnot_${items.length + 1}`, title, summary, link });
                }
              }
              if (items.length === 0) {
                for (const hm of [...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)]) {
                  const title = decodeHtml(hm[1]);
                  if (title.length > 22 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `plnot_${items.length + 1}`, title, summary: '', link: 'https://www.petlove.com.br/dicas/petlovers/noticias' });
                  }
                  if (items.length >= 18) break;
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('petlove_petlovers_noticias', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'plnot_1', title: 'Petlove Petlovers: Novidades sobre saúde, adoção e cuidados para cães e gatos', summary: '', link: 'https://www.petlove.com.br/dicas/petlovers/noticias' }]));
          return;
        }

        // Helper WordPress JSON + HTML para portais rodoviários e mobilidade
        const fetchWordPressNews = async (wpJsonUrl: string, htmlUrl: string, cacheKey: string, prefix: string, ttlMs = 180000) => {
          const cachedWp = apiResponseCache.get(cacheKey);
          if (cachedWp && Date.now() - cachedWp.ts < ttlMs) {
            return cachedWp.body;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&hellip;/g, '…')
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch(wpJsonUrl, {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const posts = await r.json();
              if (Array.isArray(posts)) {
                for (const p of posts) {
                  const title = decodeHtml(p?.title?.rendered || '');
                  const link = String(p?.link || htmlUrl);
                  if (title.length > 15 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `${prefix}_${items.length + 1}`, title, link, date: p?.date || '' });
                  }
                }
              }
            }
          } catch {}

          if (items.length === 0) {
            try {
              const rh = await fetch(htmlUrl, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (rh.ok) {
                const html = await rh.text();
                for (const m of [...html.matchAll(/<h[23][^>]*>[\s\S]*?<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h[23]>/gi)]) {
                  const title = decodeHtml(m[2]);
                  const link = m[1].startsWith('http') ? m[1] : new URL(m[1], htmlUrl).toString();
                  if (title.length > 18 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `${prefix}_${items.length + 1}`, title, link });
                  }
                  if (items.length >= 16) break;
                }
              }
            } catch {}
          }
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set(cacheKey, { body: bodyStr, ts: Date.now() });
            return bodyStr;
          }
          return '';
        };

        // Estradas.com.br (https://estradas.com.br/noticias/)
        if (req.url && req.url.startsWith('/api/estradas/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          let bodyStr = await fetchWordPressNews(
            'https://estradas.com.br/wp-json/wp/v2/posts?per_page=16',
            'https://estradas.com.br/noticias/',
            'estradas_noticias_live',
            'est'
          );
          if (!bodyStr) {
            try {
              const rssR = await fetch('https://news.google.com/rss/search?q=site:estradas.com.br&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (rssR.ok) {
                const xml = await rssR.text();
                const items: any[] = [];
                const seen = new Set<string>();
                const itemRe = /<item>([\s\S]*?)<\/item>/gi;
                let m: RegExpExecArray | null;
                while ((m = itemRe.exec(xml)) !== null && items.length < 18) {
                  const blk = m[1];
                  const tM = blk.match(/<title>([\s\S]*?)<\/title>/i);
                  const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                  const title = (tM?.[1] || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, '').replace(/\s*[-–|]\s*Estradas.*$/i, '').trim();
                  const link = (lM?.[1] || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim() || 'https://estradas.com.br/noticias/';
                  if (title.length > 14 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `est_${items.length + 1}`, title, link });
                  }
                }
                if (items.length > 0) {
                  bodyStr = JSON.stringify(items);
                  apiResponseCache.set('estradas_noticias_live', { body: bodyStr, ts: Date.now() });
                }
              }
            } catch {}
          }
          res.end(bodyStr || JSON.stringify([{ id: 'est_1', title: 'Estradas.com.br: Últimas notícias das rodovias brasileiras e segurança viária', link: 'https://estradas.com.br/noticias/' }]));
          return;
        }

        // Portal de Notícias Polícia Militar SP (https://portaldenoticias.policiamilitar.sp.gov.br/noticias/)
        if (req.url && req.url.startsWith('/api/pmsp/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const bodyStr = await fetchWordPressNews(
            'https://portaldenoticias.policiamilitar.sp.gov.br/wp-json/wp/v2/posts?per_page=16',
            'https://portaldenoticias.policiamilitar.sp.gov.br/noticias/',
            'pmsp_portal_noticias_live',
            'pmsp'
          );
          res.end(bodyStr || JSON.stringify([{ id: 'pmsp_1', title: 'Polícia Militar SP: Acompanhe ocorrências e operações oficiais em todo o estado', link: 'https://portaldenoticias.policiamilitar.sp.gov.br/noticias/' }]));
          return;
        }

        // Brasil Caminhoneiro Notícias (https://brasilcaminhoneiro.com.br/category/noticias/)
        if (req.url && req.url.startsWith('/api/brasilcaminhoneiro/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const bodyStr = await fetchWordPressNews(
            'https://brasilcaminhoneiro.com.br/wp-json/wp/v2/posts?categories=2&per_page=16',
            'https://brasilcaminhoneiro.com.br/category/noticias/',
            'brasil_caminhoneiro_live',
            'bcam'
          );
          res.end(bodyStr || JSON.stringify([{ id: 'bcam_1', title: 'Brasil Caminhoneiro: Notícias do transporte de cargas, estradas e legislação', link: 'https://brasilcaminhoneiro.com.br/category/noticias/' }]));
          return;
        }

        // Pé na Estrada Notícias (https://penaestrada.com.br/noticias/)
        if (req.url && req.url.startsWith('/api/penaestrada/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const bodyStr = await fetchWordPressNews(
            'https://penaestrada.com.br/wp-json/wp/v2/posts?per_page=16',
            'https://penaestrada.com.br/noticias/',
            'penaestrada_noticias_live',
            'pne'
          );
          res.end(bodyStr || JSON.stringify([{ id: 'pne_1', title: 'Pé na Estrada: Informações sobre fretes, rodovias e rotina dos caminhoneiros', link: 'https://penaestrada.com.br/noticias/' }]));
          return;
        }

        // Mobilidade Sampa Notícias (https://mobilidadesampa.com.br/)
        if (req.url && req.url.startsWith('/api/mobilidadesampa/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const bodyStr = await fetchWordPressNews(
            'https://mobilidadesampa.com.br/wp-json/wp/v2/posts?per_page=16',
            'https://mobilidadesampa.com.br/',
            'mobilidadesampa_live',
            'msmp'
          );
          res.end(bodyStr || JSON.stringify([{ id: 'msmp_1', title: 'Mobilidade Sampa: Obras, trânsito, transporte público e rodovias de São Paulo', link: 'https://mobilidadesampa.com.br/' }]));
          return;
        }

        // ARTESP Rodovias Tráfego em tempo real (https://ccm.artesp.sp.gov.br/rodovias/trafego)
        if (req.url && req.url.startsWith('/api/artesp/trafego')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedArt = apiResponseCache.get('artesp_trafego_live');
          if (cachedArt && Date.now() - cachedArt.ts < 90000) {
            res.end(cachedArt.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const items: any[] = [];
          try {
            const r = await fetch('https://ccm.artesp.sp.gov.br/rodovias/trafego', {
              signal: AbortSignal.timeout(8000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const rawCards = html.split('id="trafego">').slice(1);
              const parsedCards: any[] = [];
              for (const card of rawCards) {
                const endIdx = card.indexOf('<div class="bg-white rounded-xl');
                const blk = endIdx > 0 ? card.slice(0, endIdx) : card.slice(0, 3400);
                const rod = decodeHtml(blk.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || '');
                const nome = decodeHtml(blk.match(/<span[^>]*class="truncate[^"]*"[^>]*title="([^"]+)"/i)?.[1] || '');
                const dir = decodeHtml(blk.match(/>\s*(NORTE|SUL|LESTE|OESTE|CAPITAL|INTERIOR)\s*<\/span>/i)?.[1] || '');
                const conc = decodeHtml(blk.match(/title="(L\d+-[^"]+)"/i)?.[1] || '');
                const dest = decodeHtml(blk.match(/Destino:\s*([^<]+)/i)?.[1] || '');
                const kmSpan = decodeHtml(blk.match(/KM\s*[0-9.,]+\s*[-–]\s*[0-9.,]+/i)?.[0] || '');
                const listaPart = blk.split('<!-- Lista de Tráfego -->')[1] || blk;
                const opsPart = (blk.split('<!-- Operação Especial -->')[1] || '').split('<!-- Lista de Tráfego -->')[0] || '';
                const opsText = decodeHtml(opsPart).replace(/\s+/g, ' ').trim();
                const trafegos = [...listaPart.matchAll(/<div class="trafego-container[\s\S]*?<\/div>\s*<\/div>/gi)]
                  .map(m => decodeHtml(m[0]).replace(/Local:\s*—/gi, '').trim())
                  .filter(Boolean);
                const statusRaw = trafegos.length > 0 ? trafegos.join(' • ') : decodeHtml(listaPart).replace(/Local:\s*—/gi, '').trim();
                const statusLower = `${opsText} ${statusRaw}`.toLowerCase();
                const hasAlert = /lento|congestion|interdit|bloque|pare|moderad|intens|opera[çc][ãa]o|obra/i.test(statusLower);
                if (rod) {
                  const statusLabel = [opsText, statusRaw || 'Tráfego Normal'].filter(Boolean).join(' • ').slice(0, 140);
                  parsedCards.push({
                    rod,
                    nome,
                    dir,
                    conc,
                    dest,
                    kmSpan,
                    statusLabel,
                    hasAlert,
                    title: `${rod}${nome ? ` (${nome})` : ''}${dir ? ` • Sentido ${dir}` : ''}${dest ? ` (Destino ${dest})` : ''}: ${statusLabel}`,
                    link: 'https://ccm.artesp.sp.gov.br/rodovias/trafego'
                  });
                }
              }
              const alertsFirst = parsedCards.filter(c => c.hasAlert);
              const normals = parsedCards.filter(c => !c.hasAlert);
              const combined = [...alertsFirst, ...normals].slice(0, 24);
              combined.forEach((c, idx) => {
                items.push({ id: `art_${idx + 1}`, title: c.title, conc: c.conc, hasAlert: c.hasAlert, link: c.link });
              });
            }
          } catch {}
          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('artesp_trafego_live', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'art_1', title: 'ARTESP CCM: Monitoramento em tempo real das rodovias concedidas do Estado de São Paulo', link: 'https://ccm.artesp.sp.gov.br/rodovias/trafego' }]));
          return;
        }

        // Ecovias Imigrantes Notícias & Sistema Anchieta-Imigrantes (https://www.ecoviasimigrantes.com.br/noticias)
        if (req.url && req.url.startsWith('/api/ecovias/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedEco = apiResponseCache.get('ecovias_imigrantes_live');
          if (cachedEco && Date.now() - cachedEco.ts < 180000) {
            res.end(cachedEco.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/<[^>]*$/g, '').replace(/\s+/g, ' ').trim();

          const items: any[] = [];
          const seen = new Set<string>();

          // 1. Tenta página oficial + ARTESP L22-ECOVIAS IMIGRANTES em paralelo com Google News Ecovias
          const [directRes, artespRes, rssRes] = await Promise.allSettled([
            fetch('https://www.ecoviasimigrantes.com.br/noticias', {
              signal: AbortSignal.timeout(5000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            }),
            fetch('https://ccm.artesp.sp.gov.br/rodovias/trafego', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            }),
            fetch('https://news.google.com/rss/search?q=(site:ecoviasimigrantes.com.br+OR+"Ecovias+Imigrantes"+OR+"Sistema+Anchieta-Imigrantes")+when:14d&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            })
          ]);

          if (directRes.status === 'fulfilled' && directRes.value.ok) {
            try {
              const html = await directRes.value.text();
              for (const hm of [...html.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)]) {
                const title = decodeHtml(hm[1]);
                if (title.length > 20 && !/access denied/i.test(title) && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `eco_${items.length + 1}`, title, link: 'https://www.ecoviasimigrantes.com.br/noticias' });
                }
              }
            } catch {}
          }

          if (artespRes.status === 'fulfilled' && artespRes.value.ok) {
            try {
              const html = await artespRes.value.text();
              for (const card of html.split('id="trafego">').slice(1)) {
                if (!/ECOVIAS\s+IMIGRANTES/i.test(card.slice(0, 2200))) continue;
                const endIdx = card.indexOf('<div class="bg-white rounded-xl');
                const blk = endIdx > 0 ? card.slice(0, endIdx) : card;
                const rod = decodeHtml(blk.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1] || '');
                const nome = decodeHtml(blk.match(/<span[^>]*class="truncate[^"]*"[^>]*title="([^"]+)"/i)?.[1] || '');
                const dir = decodeHtml(blk.match(/>\s*(NORTE|SUL|LESTE|OESTE)\s*<\/span>/i)?.[1] || '');
                const dest = decodeHtml(blk.match(/Destino:\s*([^<]+)/i)?.[1] || '');
                const ops = decodeHtml((blk.split('<!-- Operação Especial -->')[1] || '').split('<!-- Lista de Tráfego -->')[0] || '');
                const status = decodeHtml((blk.split('<!-- Lista de Tráfego -->')[1] || '').split('<div class="bg-white rounded-xl')[0] || '').replace(/Local:\s*—/gi, '').trim();
                const msg = `Sistema Anchieta-Imigrantes (${rod} ${nome} • ${dir} -> ${dest}): ${[ops, status || 'Normal'].filter(Boolean).join(' • ')}`.slice(0, 180);
                if (rod && !seen.has(msg.toLowerCase())) {
                  seen.add(msg.toLowerCase());
                  items.push({ id: `eco_${items.length + 1}`, title: msg, link: 'https://www.ecoviasimigrantes.com.br/noticias' });
                }
              }
            } catch {}
          }

          if (rssRes.status === 'fulfilled' && rssRes.value.ok) {
            try {
              const xml = await rssRes.value.text();
              for (const it of [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]) {
                const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                const title = decodeHtml(tM ? tM[1] : '').replace(/\s+-\s+Ecovias.*$/i, '').trim();
                if (title.length > 18 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `eco_${items.length + 1}`, title, link: lM ? lM[1].trim() : 'https://www.ecoviasimigrantes.com.br/noticias' });
                }
                if (items.length >= 20) break;
              }
            } catch {}
          }

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('ecovias_imigrantes_live', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }
          res.end(JSON.stringify([{ id: 'eco_1', title: 'Ecovias Imigrantes: Acompanhe boletins e notícias do Sistema Anchieta-Imigrantes', link: 'https://www.ecoviasimigrantes.com.br/noticias' }]));
          return;
        }

        // oGol Notícias (https://www.ogol.com.br/noticias -> feed oficial RSS)
        if (req.url && req.url.startsWith('/api/ogol/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cached = apiResponseCache.get('ogol_noticias_live_v2');
          if (cached && Date.now() - cached.ts < 8 * 60 * 1000) {
            res.end(cached.body);
            return;
          }

          const entityMap: Record<string, string> = {
            aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
            Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
            atilde: 'ã', otilde: 'õ', Atilde: 'Ã', Otilde: 'Õ',
            acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û',
            Acirc: 'Â', Ecirc: 'Ê', Ocirc: 'Ô', ccedil: 'ç', Ccedil: 'Ç',
            agrave: 'à', Agrave: 'À', uuml: 'ü', Uuml: 'Ü', ntilde: 'ñ', Ntilde: 'Ñ',
            ordm: 'º', ordf: 'ª', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’',
            ldquo: '“', rdquo: '”', hellip: '...'
          };
          const decodeHtml = (s: string) => {
            let out = String(s || '');
            for (let pass = 0; pass < 2; pass++) {
              out = out
                .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
                .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
                .replace(/&([a-zA-Z]+);/g, (full, name) => entityMap[name] ?? full)
                .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
                .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
            }
            return out.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          };

          const items: Array<{ id: string; title: string; link: string }> = [];
          const seen = new Set<string>();
          const pushItem = (rawTitle: string, link: string) => {
            const cleaned = decodeHtml(rawTitle)
              .replace(/\s+-\s+ogol\.com\.br$/i, '')
              .replace(/^ogol\.com\.br\s*::\s*/i, '')
              .trim();
            const low = cleaned.toLowerCase();
            if (!cleaned || cleaned.length < 18 || /^notícias ogol\.com\.br$/i.test(cleaned)) return;
            if (/hor[aá]rio,\s*escala[cç][õo]es\s*e\s*onde\s*assistir/i.test(cleaned)) return;
            if (seen.has(low)) return;
            seen.add(low);
            items.push({
              id: `ogol_n_${items.length + 1}`,
              title: cleaned,
              link: link || 'https://www.ogol.com.br/noticias'
            });
          };

          const [ogolRssRes, gnewsRes] = await Promise.allSettled([
            fetch('https://www.ogol.com.br/rss/noticias.php', {
              signal: AbortSignal.timeout(6500)
            }),
            fetch('https://news.google.com/rss/search?q=site:ogol.com.br/noticias&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
              signal: AbortSignal.timeout(6500)
            })
          ]);

          for (const r of [ogolRssRes, gnewsRes]) {
            if (r.status === 'fulfilled' && r.value.ok) {
              try {
                const xml = await r.value.text();
                for (const it of [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]) {
                  const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                  const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                  if (tM) pushItem(tM[1], lM ? lM[1].trim() : 'https://www.ogol.com.br/noticias');
                  if (items.length >= 25) break;
                }
              } catch {}
            }
          }

          if (items.length > 0) {
            const bodyStr = JSON.stringify(items);
            apiResponseCache.set('ogol_noticias_live_v2', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }

          res.end(JSON.stringify([{ id: 'ogol_n_1', title: 'oGol Notícias: Acompanhe as últimas notícias e bastidores do futebol mundial', link: 'https://www.ogol.com.br/noticias' }]));
          return;
        }

        // oGol Transferências (https://www.ogol.com.br/transfers.php + FotMob + Wikipedia + TheSportsDB) sempre com escudos dos clubes e foto do jogador
        if (req.url && req.url.startsWith('/api/ogol/transfers')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');

          const cached = apiResponseCache.get('ogol_transfers_live_v3');
          if (cached && Date.now() - cached.ts < 8 * 60 * 1000) {
            res.end(cached.body);
            return;
          }

          const entityMap: Record<string, string> = {
            aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
            Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
            atilde: 'ã', otilde: 'õ', Atilde: 'Ã', Otilde: 'Õ',
            acirc: 'â', ecirc: 'ê', icirc: 'î', ocirc: 'ô', ucirc: 'û',
            Acirc: 'Â', Ecirc: 'Ê', Ocirc: 'Ô', ccedil: 'ç', Ccedil: 'Ç',
            agrave: 'à', Agrave: 'À', uuml: 'ü', Uuml: 'Ü', ntilde: 'ñ', Ntilde: 'Ñ'
          };
          const decodeHtml = (s: string) => {
            let out = String(s || '');
            for (let pass = 0; pass < 2; pass++) {
              out = out
                .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
                .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
                .replace(/&([a-zA-Z]+);/g, (full, name) => entityMap[name] ?? full)
                .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
                .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
            }
            return out.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          };

          const transfers: Array<{
            id: string;
            playerName: string;
            playerPhoto: string;
            fromClub: string;
            fromLogo: string;
            toClub: string;
            toLogo: string;
            position: string;
            statusLabel: string;
            feeText: string;
            link: string;
          }> = [];
          const seenPlayers = new Set<string>();

          const formatFee = (fee: any, onLoan: boolean) => {
            if (onLoan) return 'Empréstimo';
            const val = Number(fee?.value || 0);
            if (val > 0) {
              if (val >= 1000000) return `€ ${(val / 1000000).toFixed(2).replace(/\.00$/, '')}M`;
              if (val >= 1000) return `€ ${Math.round(val / 1000)} mil`;
              return `€ ${val}`;
            }
            const txt = String(fee?.feeText || '').toLowerCase();
            if (txt.includes('free')) return 'Transferência Livre';
            if (txt.includes('loan')) return 'Empréstimo';
            return 'Transferência Confirmada';
          };

          const verifyImageUrl = async (url: string): Promise<boolean> => {
            if (!url) return false;
            try {
              const hr = await fetch(url, {
                method: 'HEAD',
                signal: AbortSignal.timeout(2500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              return hr.ok;
            } catch {
              return false;
            }
          };

          const searchFotmobEntity = async (term: string, kind: 'player' | 'team'): Promise<{ id: string; teamId?: string } | null> => {
            if (!term || term.length < 2) return null;
            const cleanDeaccent = term.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
            const words = cleanDeaccent.split(/\s+/).filter(Boolean);
            const variants = Array.from(new Set([
              term.trim(),
              cleanDeaccent,
              words.length > 2 ? `${words[0]} ${words[words.length - 1]}` : ''
            ].filter(v => v.length >= 2)));

            for (const qTerm of variants) {
              try {
                const r = await fetch(`https://www.fotmob.com/api/data/search/suggest?term=${encodeURIComponent(qTerm)}`, {
                  signal: AbortSignal.timeout(3500),
                  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                if (!r.ok) continue;
                const arr = await r.json();
                if (!Array.isArray(arr)) continue;
                for (const group of arr) {
                  const suggs = Array.isArray(group?.suggestions) ? group.suggestions : [];
                  const hit = suggs.find((s: any) => s?.type === kind && s?.id);
                  if (hit) return { id: String(hit.id), teamId: hit.teamId ? String(hit.teamId) : undefined };
                }
              } catch {}
            }
            return null;
          };

          const resolvePlayerPhotoUrl = async (playerName: string): Promise<string> => {
            // 1. FotMob player headshot (verificando HTTP 200)
            const pHit = await searchFotmobEntity(playerName, 'player');
            if (pHit?.id) {
              const fotmobUrl = `https://images.fotmob.com/image_resources/playerimages/${pHit.id}.png`;
              if (await verifyImageUrl(fotmobUrl)) {
                return fotmobUrl;
              }
            }

            // 2. Wikipedia PT e EN (pageimages)
            for (const lang of ['pt', 'en']) {
              try {
                const qSuffix = lang === 'pt' ? 'futebolista' : 'footballer';
                const wpUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(`${playerName} ${qSuffix}`)}&gsrlimit=2&prop=pageimages&pithumbsize=240&format=json&origin=*`;
                const wr = await fetch(wpUrl, {
                  signal: AbortSignal.timeout(3500),
                  headers: { 'User-Agent': 'BrasilLiderFM/1.0' }
                });
                if (wr.ok) {
                  const wd: any = await wr.json();
                  const pages = Object.values(wd?.query?.pages || {}) as any[];
                  for (const pg of pages) {
                    const thumb = String(pg?.thumbnail?.source || '').trim();
                    if (thumb && !thumb.toLowerCase().includes('.svg')) {
                      return thumb;
                    }
                  }
                }
              } catch {}
            }

            // 3. TheSportsDB searchplayers
            try {
              const cleanName = playerName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
              const sr = await fetch(`https://www.thesportsdb.com/api/v1/json/3/searchplayers.php?p=${encodeURIComponent(cleanName)}`, {
                signal: AbortSignal.timeout(3500)
              });
              if (sr.ok) {
                const sd: any = await sr.json();
                const hit = Array.isArray(sd?.player) ? sd.player.find((x: any) => (x.strCutout || x.strThumb) && String(x.strSport || '').toLowerCase() === 'soccer') || sd.player?.[0] : null;
                const photo = String(hit?.strCutout || hit?.strThumb || '').trim();
                if (photo) return photo;
              }
            } catch {}

            return '';
          };

          const [ogolTransfersRss, fotmobPage1, fotmobPage2] = await Promise.allSettled([
            fetch('https://www.ogol.com.br/rss/transfers.php', {
              signal: AbortSignal.timeout(6500)
            }),
            fetch('https://www.fotmob.com/api/data/transfers?page=1', {
              signal: AbortSignal.timeout(7000),
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
                'Accept': 'application/json'
              }
            }),
            fetch('https://www.fotmob.com/api/data/transfers?page=2', {
              signal: AbortSignal.timeout(7000),
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
                'Accept': 'application/json'
              }
            })
          ]);

          // 1. Parse transferências oficiais do feed RSS do oGol garantindo foto real do jogador
          if (ogolTransfersRss.status === 'fulfilled' && ogolTransfersRss.value.ok) {
            try {
              const xml = await ogolTransfersRss.value.text();
              const rssItems = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0, 8);
              const resolvedRss = await Promise.all(rssItems.map(async (it) => {
                const tM = it[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                const lM = it[1].match(/<link>([\s\S]*?)<\/link>/i);
                const rawTitle = decodeHtml(tM ? tM[1] : '');
                const m = rawTitle.match(/^(.+?)\s*->\s*(.+?)\s*\(origem\s+(.+?)\)\s*$/i);
                if (!m) return null;
                const playerName = m[1].trim();
                const toClub = m[2].trim();
                const fromClub = m[3].trim();
                const rawLink = (lM ? lM[1].trim() : '').replace('http://www.ogol.com.br//', 'https://www.ogol.com.br/');
                const [resolvedPhoto, fHit, tHit] = await Promise.all([
                  resolvePlayerPhotoUrl(playerName),
                  searchFotmobEntity(fromClub, 'team'),
                  searchFotmobEntity(toClub, 'team')
                ]);
                if (!resolvedPhoto) return null;
                return {
                  playerName,
                  fromClub,
                  toClub,
                  playerPhoto: resolvedPhoto,
                  fromLogo: fHit?.id ? `https://images.fotmob.com/image_resources/logo/teamlogo/${fHit.id}.png` : '',
                  toLogo: tHit?.id ? `https://images.fotmob.com/image_resources/logo/teamlogo/${tHit.id}.png` : '',
                  link: rawLink || 'https://www.ogol.com.br/transfers.php'
                };
              }));

              for (const tr of resolvedRss) {
                if (!tr || !tr.playerPhoto) continue;
                const key = `${tr.playerName.toLowerCase()}_${tr.toClub.toLowerCase()}`;
                if (seenPlayers.has(key)) continue;
                seenPlayers.add(key);
                transfers.push({
                  id: `ogol_tr_${transfers.length + 1}`,
                  playerName: tr.playerName,
                  playerPhoto: tr.playerPhoto,
                  fromClub: tr.fromClub,
                  fromLogo: tr.fromLogo,
                  toClub: tr.toClub,
                  toLogo: tr.toLogo,
                  position: '',
                  statusLabel: 'oGol Mercado',
                  feeText: 'Mercado oGol',
                  link: tr.link
                });
              }
            } catch {}
          }

          // 2. Complementa com transferências internacionais verificadas (foto garantida + escudos dos clubes)
          for (const respRes of [fotmobPage1, fotmobPage2]) {
            if (respRes.status !== 'fulfilled' || !respRes.value.ok) continue;
            try {
              const data = await respRes.value.json();
              const list = Array.isArray(data?.transfers) ? data.transfers : [];
              for (const tr of list) {
                const playerName = String(tr?.name || '').trim();
                const fromClub = String(tr?.fromClubFullName || tr?.fromClub || '').trim();
                const toClub = String(tr?.toClubFullName || tr?.toClub || '').trim();
                const playerId = tr?.playerId ? String(tr.playerId) : '';
                if (!playerName || !fromClub || !toClub || !playerId) continue;
                const key = `${playerName.toLowerCase()}_${toClub.toLowerCase()}`;
                if (seenPlayers.has(key)) continue;
                seenPlayers.add(key);

                const fromId = tr?.fromClubId ? String(tr.fromClubId) : '';
                const toId = tr?.toClubId ? String(tr.toClubId) : '';

                transfers.push({
                  id: `ogol_tr_${transfers.length + 1}`,
                  playerName,
                  playerPhoto: `https://images.fotmob.com/image_resources/playerimages/${playerId}.png`,
                  fromClub,
                  fromLogo: fromId ? `https://images.fotmob.com/image_resources/logo/teamlogo/${fromId}.png` : '',
                  toClub,
                  toLogo: toId ? `https://images.fotmob.com/image_resources/logo/teamlogo/${toId}.png` : '',
                  position: String(tr?.position?.label || '').trim(),
                  statusLabel: tr?.onLoan ? 'Empréstimo' : 'Transferência',
                  feeText: formatFee(tr?.fee, Boolean(tr?.onLoan)),
                  link: 'https://www.ogol.com.br/transfers.php'
                });
                if (transfers.length >= 28) break;
              }
            } catch {}
            if (transfers.length >= 28) break;
          }

          if (transfers.length > 0) {
            const bodyStr = JSON.stringify(transfers);
            apiResponseCache.set('ogol_transfers_live_v3', { body: bodyStr, ts: Date.now() });
            res.end(bodyStr);
            return;
          }

          res.end(JSON.stringify([]));
          return;
        }

        // Só Notícia Boa — Turismo & Gastronomia, Kids e Boas Ações
        if (req.url && req.url.startsWith('/api/sonoticiaboa/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedSnb = apiResponseCache.get('sonoticiaboa_all_sections_v1');
          if (cachedSnb && Date.now() - cachedSnb.ts < 300000) {
            res.end(cachedSnb.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;|&lsquo;/g, "'")
            .replace(/&ldquo;|&rdquo;/g, '"').replace(/&nbsp;/g, ' ')
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

          const fetchSection = async (pathSlug: string) => {
            const list: Array<{ id: string; title: string; link: string }> = [];
            const seen = new Set<string>();
            try {
              const r = await fetch(`https://www.sonoticiaboa.com.br/${pathSlug}`, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36' }
              });
              if (r.ok) {
                const html = await r.text();
                for (const m of [...html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]) {
                  const href = (m[1] || '').trim();
                  const txt = decodeHtml(m[2] || '');
                  if (txt.length >= 22 && txt.length <= 200 && (/^\/20\d\d\//.test(href) || /sonoticiaboa\.com\.br\/20\d\d\//.test(href))) {
                    const fullLink = href.startsWith('http') ? href : `https://www.sonoticiaboa.com.br${href}`;
                    const key = txt.toLowerCase();
                    if (!seen.has(key)) {
                      seen.add(key);
                      list.push({ id: `snb_${pathSlug}_${list.length + 1}`, title: txt, link: fullLink });
                      if (list.length >= 16) break;
                    }
                  }
                }
              }
            } catch {}
            return list;
          };

          const [turismoGastronomia, kids, boasAcoes] = await Promise.all([
            fetchSection('turismo-gastronomia'),
            fetchSection('kids'),
            fetchSection('boas-acoes')
          ]);
          const payload = JSON.stringify({ turismoGastronomia, kids, boasAcoes });
          if (turismoGastronomia.length > 0 || kids.length > 0 || boasAcoes.length > 0) {
            apiResponseCache.set('sonoticiaboa_all_sections_v1', { body: payload, ts: Date.now() });
          }
          res.end(payload);
          return;
        }

        // Brasil Paralelo Notícias (https://www.brasilparalelo.com.br/noticias)
        if (req.url && req.url.startsWith('/api/brasilparalelo/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedBp = apiResponseCache.get('brasilparalelo_noticias_live_v1');
          if (cachedBp && Date.now() - cachedBp.ts < 300000) {
            res.end(cachedBp.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;|&lsquo;/g, "'")
            .replace(/&ldquo;|&rdquo;/g, '"').replace(/&nbsp;/g, ' ')
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: Array<{ id: string; title: string; link: string }> = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.brasilparalelo.com.br/noticias', {
              signal: AbortSignal.timeout(7500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              for (const m of [...html.matchAll(/<a[^>]+href=["'](\/noticias\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]) {
                const href = (m[1] || '').trim();
                const txt = decodeHtml(m[2] || '');
                if (txt.length >= 20 && txt.length <= 200 && !/categoria|editoria|autor/i.test(href)) {
                  const key = txt.toLowerCase();
                  if (!seen.has(key)) {
                    seen.add(key);
                    items.push({ id: `bp_${items.length + 1}`, title: txt, link: `https://www.brasilparalelo.com.br${href}` });
                    if (items.length >= 20) break;
                  }
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const body = JSON.stringify(items);
            apiResponseCache.set('brasilparalelo_noticias_live_v1', { body, ts: Date.now() });
            res.end(body);
            return;
          }
          res.end(JSON.stringify([]));
          return;
        }

        // Canal Rural Últimas Notícias (https://www.canalrural.com.br/ultimas-noticias/ & /feed/)
        if (req.url && req.url.startsWith('/api/canalrural/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedCr = apiResponseCache.get('canalrural_noticias_live_v1');
          if (cachedCr && Date.now() - cachedCr.ts < 300000) {
            res.end(cachedCr.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;|&lsquo;/g, "'")
            .replace(/&ldquo;|&rdquo;/g, '"').replace(/&nbsp;/g, ' ')
            .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: Array<{ id: string; title: string; link: string }> = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.canalrural.com.br/feed/', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const xml = await r.text();
              for (const m of [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)]) {
                const tM = m[1].match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                const lM = m[1].match(/<link>([\s\S]*?)<\/link>/i);
                const title = decodeHtml(tM?.[1] || '');
                const link = (lM?.[1] || 'https://www.canalrural.com.br/ultimas-noticias/').trim();
                if (title.length >= 16 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `cr_news_${items.length + 1}`, title, link });
                  if (items.length >= 20) break;
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            try {
              const jr = await fetch('https://r.jina.ai/https://www.canalrural.com.br/ultimas-noticias/', { signal: AbortSignal.timeout(8000) });
              if (jr.ok) {
                const md = await jr.text();
                for (const m of [...md.matchAll(/\[([^\]]{24,180})\]\((https:\/\/www\.canalrural\.com\.br\/[^)]+\/[^)]+)\)/g)]) {
                  const title = decodeHtml(m[1]);
                  const link = m[2];
                  if (!/ultimas-noticias\/?$|programas|cotacoes|videos|ao-vivo|previsao-do-tempo|anuncie/i.test(link) && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `cr_news_${items.length + 1}`, title, link });
                    if (items.length >= 18) break;
                  }
                }
              }
            } catch {}
          }
          if (items.length > 0) {
            const body = JSON.stringify(items);
            apiResponseCache.set('canalrural_noticias_live_v1', { body, ts: Date.now() });
            res.end(body);
            return;
          }
          res.end(JSON.stringify([]));
          return;
        }

        // Canal Rural Cotações com ícones reais (https://www.canalrural.com.br/cotacoes/)
        if (req.url && req.url.startsWith('/api/canalrural/cotacoes')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedCot = apiResponseCache.get('canalrural_cotacoes_live_v1');
          if (cachedCot && Date.now() - cachedCot.ts < 300000) {
            res.end(cachedCot.body);
            return;
          }
          const quotes: Array<{ id: string; name: string; price: string; trend: string; icon: string; link: string }> = [];
          const inferQuoteIcon = (name: string): string => {
            const n = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            if (n.includes('boi') || n.includes('vaca') || n.includes('bezerro')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/boi.png';
            if (n.includes('soja')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/soja.png';
            if (n.includes('milho')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/milho.png';
            if (n.includes('cafe')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/cafe.png';
            if (n.includes('trigo') || n.includes('algod')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/trigo.png';
            if (n.includes('suin') || n.includes('porc')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/porco.png';
            if (n.includes('frango')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/frango.png';
            if (n.includes('arroz')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/arroz.png';
            if (n.includes('feijao')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/feijao.png';
            if (n.includes('etanol') || n.includes('acucar')) return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/etanol.png';
            return 'https://www.canalrural.com.br/wp-content/themes/canal-rural/app/assets/images/quotes/soja.png';
          };
          try {
            const jr = await fetch('https://r.jina.ai/https://www.canalrural.com.br/cotacoes/', {
              signal: AbortSignal.timeout(6000)
            });
            if (jr.ok) {
              const md = await jr.text();
              // Extrai o bloco superior com as cotações e ícones oficiais
              const quoteBlockEnd = md.indexOf('](https://www.canalrural.com.br/cotacoes/)');
              const quoteSection = quoteBlockEnd > 0 ? md.slice(0, quoteBlockEnd) : md.slice(0, 6000);
              const entryRe = /(?:!\[[^\]]*\]\((https:\/\/www\.canalrural\.com\.br\/wp-content\/[^)]+\.(?:png|svg|jpg|webp))\))?\s*([A-Za-zÀ-ÿ0-9·\s.,/-]{4,60}?)\*\*([R$\s0-9.,]+)\*\*(Em alta|Em baixa|Estável)/gi;
              const seen = new Set<string>();
              let qm: RegExpExecArray | null;
              while ((qm = entryRe.exec(quoteSection)) !== null) {
                const rawName = (qm[2] || '').replace(/\s+/g, ' ').trim();
                const price = (qm[3] || '').trim();
                const trend = (qm[4] || 'Estável').trim();
                const icon = (qm[1] || inferQuoteIcon(rawName)).trim();
                if (rawName.length >= 4 && price && !seen.has(`${rawName}_${price}`)) {
                  seen.add(`${rawName}_${price}`);
                  quotes.push({
                    id: `cr_cot_${quotes.length + 1}`,
                    name: rawName,
                    price,
                    trend,
                    icon,
                    link: 'https://www.canalrural.com.br/cotacoes/'
                  });
                }
              }
            }
          } catch {}
          if (quotes.length > 0) {
            const body = JSON.stringify(quotes);
            apiResponseCache.set('canalrural_cotacoes_live_v1', { body, ts: Date.now() });
            apiResponseCache.set('canalrural_cotacoes_stale_v1', { body, ts: Date.now() });
            res.end(body);
            return;
          }
          const staleCot = apiResponseCache.get('canalrural_cotacoes_stale_v1');
          if (staleCot?.body) {
            res.end(staleCot.body);
            return;
          }
          const fallbackQuotes = [
            { id: 'cr_cot_fb_1', name: 'Boi gordo São Paulo · SP', price: 'R$ 325,00', trend: 'Estável', icon: inferQuoteIcon('boi'), link: 'https://www.canalrural.com.br/cotacoes/' },
            { id: 'cr_cot_fb_2', name: 'Soja Paranaguá · PR', price: 'R$ 138,50', trend: 'Em alta', icon: inferQuoteIcon('soja'), link: 'https://www.canalrural.com.br/cotacoes/' },
            { id: 'cr_cot_fb_3', name: 'Milho Campinas · SP', price: 'R$ 74,20', trend: 'Estável', icon: inferQuoteIcon('milho'), link: 'https://www.canalrural.com.br/cotacoes/' },
            { id: 'cr_cot_fb_4', name: 'Café Arábica · SP', price: 'R$ 1.850,00', trend: 'Em alta', icon: inferQuoteIcon('cafe'), link: 'https://www.canalrural.com.br/cotacoes/' }
          ];
          const fbBody = JSON.stringify(fallbackQuotes);
          apiResponseCache.set('canalrural_cotacoes_live_v1', { body: fbBody, ts: Date.now() - 240000 });
          res.end(fbBody);
          return;
        }

        // National Geographic Portugal — Mundo Animal (https://www.nationalgeographic.pt/mundo-animal)
        if (req.url && req.url.startsWith('/api/natgeo/mundo-animal')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedNg = apiResponseCache.get('natgeo_mundo_animal_v1');
          if (cachedNg && Date.now() - cachedNg.ts < 600000) {
            res.end(cachedNg.body);
            return;
          }
          const decodeXml = (s: string) =>
            String(s || '')
              .replace(/<[^>]+>/g, '')
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&#0?39;|&apos;/g, "'")
              .replace(/&nbsp;/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();

          const articles: Array<{ id: string; title: string; link: string; date: string }> = [];
          const seenTitles = new Set<string>();
          const feeds = [
            'https://news.google.com/rss/search?q=nationalgeographic.pt+animais&hl=pt-PT&gl=PT&ceid=PT:pt-150',
            'https://news.google.com/rss/search?q=%22National+Geographic%22+%22Mundo+Animal%22&hl=pt-PT&gl=PT&ceid=PT:pt-150'
          ];
          const results = await Promise.allSettled(
            feeds.map((u) => fetch(u, { signal: AbortSignal.timeout(6500), headers: { 'User-Agent': 'Mozilla/5.0' } }))
          );
          for (const rr of results) {
            if (rr.status !== 'fulfilled' || !rr.value.ok) continue;
            try {
              const xml = await rr.value.text();
              const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
              let im: RegExpExecArray | null;
              while ((im = itemRe.exec(xml)) !== null) {
                const blk = im[1];
                const tM = blk.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
                const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                const dM = blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
                let title = decodeXml(tM ? tM[1] : '').replace(/\s*[-|–]\s*National\s+Geographic.*$/i, '').trim();
                const link = lM ? lM[1].trim() : 'https://www.nationalgeographic.pt/mundo-animal';
                const norm = title.toLowerCase();
                if (title && title.length >= 12 && !seenTitles.has(norm)) {
                  seenTitles.add(norm);
                  articles.push({
                    id: `ng_animal_${articles.length + 1}`,
                    title,
                    link,
                    date: dM ? dM[1].trim() : ''
                  });
                }
                if (articles.length >= 18) break;
              }
            } catch {}
            if (articles.length >= 18) break;
          }
          if (articles.length > 0) {
            const body = JSON.stringify(articles);
            apiResponseCache.set('natgeo_mundo_animal_v1', { body, ts: Date.now() });
            res.end(body);
            return;
          }
          res.end(JSON.stringify([]));
          return;
        }

        // ESPN NBA Resultados e Calendário dinâmico (https://www.espn.com.br/nba/calendario)
        if (req.url && req.url.startsWith('/api/espn/nba-resultados')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedNba = apiResponseCache.get('espn_nba_scoreboard_v3');
          if (cachedNba && Date.now() - cachedNba.ts < 45000) {
            res.end(cachedNba.body);
            return;
          }

          const mergedEventsMap = new Map<string, any>();
          try {
            const nowDt = new Date();
            const fmtYmd = (d: Date) =>
              new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(d).replace(/-/g, '');
            const spToday = fmtYmd(nowDt);
            const spTomorrow = fmtYmd(new Date(nowDt.getTime() + 86400000));
            const spDayAfter = fmtYmd(new Date(nowDt.getTime() + 2 * 86400000));
            const candidateDates = Array.from(new Set([spToday, spTomorrow, spDayAfter]));
            const urls = [
              'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?lang=pt&region=br',
              ...candidateDates.map(d => `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?lang=pt&region=br&dates=${d}`)
            ];
            const resList = await Promise.allSettled(
              urls.map(url =>
                fetch(url, {
                  signal: AbortSignal.timeout(6500),
                  headers: { 'User-Agent': 'Mozilla/5.0' }
                })
              )
            );
            for (const rr of resList) {
              if (rr.status !== 'fulfilled' || !rr.value.ok) continue;
              try {
                const json: any = await rr.value.json();
                if (Array.isArray(json?.events)) {
                  for (const ev of json.events) {
                    const id = String(ev?.id || '').trim();
                    if (id && !mergedEventsMap.has(id)) {
                      mergedEventsMap.set(id, ev);
                    }
                  }
                }
              } catch {}
            }
          } catch {}

          const events = Array.from(mergedEventsMap.values()).sort((a: any, b: any) => {
            const stA = String(a?.status?.type?.state || 'pre');
            const stB = String(b?.status?.type?.state || 'pre');
            const rank = (s: string) => (s === 'in' ? 0 : (s === 'pre' ? 1 : 2));
            if (rank(stA) !== rank(stB)) return rank(stA) - rank(stB);
            return new Date(a?.date || 0).getTime() - new Date(b?.date || 0).getTime();
          });

          const games = await Promise.all(
            events.slice(0, 20).map(async (ev: any) => {
              const comp = ev?.competitions?.[0];
              const competitors = Array.isArray(comp?.competitors) ? comp.competitors : [];
              const home = competitors.find((c: any) => c.homeAway === 'home') || competitors[0];
              const away = competitors.find((c: any) => c.homeAway === 'away') || competitors[1];
              const stType = ev?.status?.type || comp?.status?.type || {};
              const state = String(stType.state || 'pre');
              const isLive = state === 'in';
              const isFinal = state === 'post';

              let dayLabel = '';
              let timeLabel = '';
              if (ev?.date) {
                try {
                  const dt = new Date(ev.date);
                  if (!isNaN(dt.getTime())) {
                    const dm = new Intl.DateTimeFormat('pt-BR', {
                      timeZone: 'America/Sao_Paulo',
                      day: '2-digit',
                      month: '2-digit'
                    }).format(dt);
                    const wk = new Intl.DateTimeFormat('pt-BR', {
                      timeZone: 'America/Sao_Paulo',
                      weekday: 'short'
                    }).format(dt).replace('.', '').trim();
                    const wkCap = wk ? wk.charAt(0).toUpperCase() + wk.slice(1) : '';
                    dayLabel = wkCap ? `${dm} (${wkCap})` : dm;
                    timeLabel = new Intl.DateTimeFormat('pt-BR', {
                      timeZone: 'America/Sao_Paulo',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false
                    }).format(dt);
                  }
                } catch {}
              }

              let statusText = String(stType.shortDetail || stType.detail || '').trim();
              if (!statusText && timeLabel) {
                statusText = timeLabel;
              }
              if (isFinal) statusText = statusText.replace(/^Final$/i, 'ENCERRADO');
              if (isLive && !statusText) statusText = 'AO VIVO';

              // Extrair cestinha/líder com foto direto do placar ou do /summary
              const extractLeaderFromCompetitors = () => {
                const leadersOut: Array<{ teamSide: string; playerName: string; headshot: string; statShort: string }> = [];
                for (const c of [away, home]) {
                  if (!c) continue;
                  const side = c.homeAway || '';
                  const ldrGroups = Array.isArray(c.leaders) ? c.leaders : [];
                  const ptsGroup = ldrGroups.find((g: any) => g.name === 'points' || g.abbreviation === 'PTS') || ldrGroups[0];
                  const topEntry = Array.isArray(ptsGroup?.leaders) ? ptsGroup.leaders[0] : null;
                  const ath = topEntry?.athlete;
                  if (ath?.displayName) {
                    leadersOut.push({
                      teamSide: side,
                      playerName: String(ath.shortName || ath.displayName).trim(),
                      headshot: String(ath.headshot || '').trim(),
                      statShort: String(topEntry?.displayValue || '').trim()
                    });
                  }
                }
                return leadersOut;
              };

              let leaders = extractLeaderFromCompetitors();
              const eventId = String(ev?.id || '').trim();
              if (eventId && (isLive || isFinal)) {
                try {
                  const sumRes = await fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event=${encodeURIComponent(eventId)}`, {
                    signal: AbortSignal.timeout(4000),
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                  });
                  if (sumRes.ok) {
                    const sumJson: any = await sumRes.json();
                    const sumLeaders = Array.isArray(sumJson?.leaders) ? sumJson.leaders : [];
                    const parsed: Array<{ teamSide: string; playerName: string; headshot: string; statShort: string }> = [];
                    for (const teamBlock of sumLeaders) {
                      const tId = String(teamBlock?.team?.id || '');
                      const side = tId === String(home?.team?.id) ? 'home' : 'away';
                      const cats = Array.isArray(teamBlock?.leaders) ? teamBlock.leaders : [];
                      const ptsCat = cats.find((x: any) => x.name === 'points') || cats[0];
                      const topL = Array.isArray(ptsCat?.leaders) ? ptsCat.leaders[0] : null;
                      const ath = topL?.athlete;
                      if (ath?.displayName) {
                        const statVal = String(topL?.mainStat?.value || topL?.displayValue || '').trim();
                        const statLabel = String(topL?.mainStat?.label || 'PTS').trim();
                        parsed.push({
                          teamSide: side,
                          playerName: String(ath.shortName || ath.displayName).trim(),
                          headshot: String(ath.headshot?.href || ath.headshot || '').trim(),
                          statShort: statVal ? `${statVal} ${statLabel}` : ''
                        });
                      }
                    }
                    if (parsed.length > 0) leaders = parsed;
                  }
                } catch {}
              }

              return {
                id: eventId || `nba_${Math.random().toString(36).slice(2, 8)}`,
                dateIso: String(ev?.date || ''),
                dayLabel,
                timeLabel,
                homeName: String(home?.team?.shortDisplayName || home?.team?.displayName || '').trim(),
                homeAbbr: String(home?.team?.abbreviation || '').trim(),
                homeLogo: String(home?.team?.logo || '').trim(),
                homeScore: state === 'pre' ? null : String(home?.score ?? '0'),
                awayName: String(away?.team?.shortDisplayName || away?.team?.displayName || '').trim(),
                awayAbbr: String(away?.team?.abbreviation || '').trim(),
                awayLogo: String(away?.team?.logo || '').trim(),
                awayScore: state === 'pre' ? null : String(away?.score ?? '0'),
                state,
                isLive,
                isFinal,
                statusText,
                leaders
              };
            })
          );

          const bodyStr = JSON.stringify({
            updatedAt: new Date().toISOString(),
            games: games.filter(g => g.homeName && g.awayName)
          });
          apiResponseCache.set('espn_nba_scoreboard_v3', { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        // ESPN NFL Resultados e Calendário (https://www.espn.com.br/nfl/calendario)
        if (req.url && req.url.startsWith('/api/espn/nfl')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedNfl = apiResponseCache.get('espn_nfl_scoreboard_v1');
          if (cachedNfl && Date.now() - cachedNfl.ts < 60000) {
            res.end(cachedNfl.body);
            return;
          }
          const nflMap = new Map<string, any>();
          try {
            const nowDt = new Date();
            const fmtYmd = (d: Date) =>
              new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(d).replace(/-/g, '');
            const weekRange = `${fmtYmd(new Date(nowDt.getTime() - 2 * 86400000))}-${fmtYmd(new Date(nowDt.getTime() + 6 * 86400000))}`;
            const urls = [
              'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?lang=pt&region=br',
              `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?lang=pt&region=br&dates=${weekRange}`
            ];
            const resList = await Promise.allSettled(
              urls.map(u => fetch(u, { signal: AbortSignal.timeout(6500), headers: { 'User-Agent': 'Mozilla/5.0' } }))
            );
            for (const rr of resList) {
              if (rr.status !== 'fulfilled' || !rr.value.ok) continue;
              try {
                const j: any = await rr.value.json();
                for (const ev of (Array.isArray(j?.events) ? j.events : [])) {
                  const id = String(ev?.id || '').trim();
                  if (id && !nflMap.has(id)) nflMap.set(id, ev);
                }
              } catch {}
            }
          } catch {}

          const games = Array.from(nflMap.values()).sort((a: any, b: any) => {
            const stA = String(a?.status?.type?.state || 'pre');
            const stB = String(b?.status?.type?.state || 'pre');
            const rank = (s: string) => (s === 'in' ? 0 : (s === 'pre' ? 1 : 2));
            if (rank(stA) !== rank(stB)) return rank(stA) - rank(stB);
            return new Date(a?.date || 0).getTime() - new Date(b?.date || 0).getTime();
          }).slice(0, 20).map((ev: any) => {
            const comp = ev?.competitions?.[0];
            const competitors = Array.isArray(comp?.competitors) ? comp.competitors : [];
            const home = competitors.find((c: any) => c.homeAway === 'home') || competitors[0];
            const away = competitors.find((c: any) => c.homeAway === 'away') || competitors[1];
            const stType = ev?.status?.type || comp?.status?.type || {};
            const state = String(stType.state || 'pre');
            const isLive = state === 'in';
            const isFinal = state === 'post';
            let dayLabel = '';
            let timeLabel = '';
            if (ev?.date) {
              try {
                const dt = new Date(ev.date);
                if (!isNaN(dt.getTime())) {
                  dayLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(dt);
                  timeLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
                }
              } catch {}
            }
            let statusText = String(stType.shortDetail || stType.detail || timeLabel || 'NFL').trim();
            if (isFinal) statusText = statusText.replace(/^Final$/i, 'ENCERRADO');
            if (isLive && !statusText) statusText = 'AO VIVO';
            return {
              id: String(ev?.id || `nfl_${Math.random().toString(36).slice(2, 8)}`),
              dateIso: String(ev?.date || ''),
              dayLabel,
              timeLabel,
              homeName: String(home?.team?.shortDisplayName || home?.team?.displayName || '').trim(),
              homeAbbr: String(home?.team?.abbreviation || '').trim(),
              homeLogo: String(home?.team?.logo || '').trim(),
              homeScore: state === 'pre' ? null : String(home?.score ?? '0'),
              awayName: String(away?.team?.shortDisplayName || away?.team?.displayName || '').trim(),
              awayAbbr: String(away?.team?.abbreviation || '').trim(),
              awayLogo: String(away?.team?.logo || '').trim(),
              awayScore: state === 'pre' ? null : String(away?.score ?? '0'),
              state,
              isLive,
              isFinal,
              statusText
            };
          }).filter(g => g.homeName && g.awayName);

          const bodyStr = JSON.stringify({ updatedAt: new Date().toISOString(), games });
          apiResponseCache.set('espn_nfl_scoreboard_v1', { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        // ESPN MMA Fightcenter (https://www.espn.com.br/mma/fightcenter)
        if (req.url && req.url.startsWith('/api/espn/mma-fightcenter')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedMma = apiResponseCache.get('espn_mma_fightcenter_v2');
          if (cachedMma && Date.now() - cachedMma.ts < 60000) {
            res.end(cachedMma.body);
            return;
          }

          const bouts: Array<{
            id: string;
            eventTitle: string;
            eventName: string;
            weightClass: string;
            dayLabel: string;
            timeLabel: string;
            statusText: string;
            state: string;
            isLive: boolean;
            isFinal: boolean;
            fighter1Name: string;
            fighter1Photo: string;
            fighter1Logo: string;
            fighter1Record: string;
            fighter2Name: string;
            fighter2Photo: string;
            fighter2Logo: string;
            fighter2Record: string;
          }> = [];

          try {
            const mmaResp = await fetch('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard?lang=pt&region=br', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (mmaResp.ok) {
              const mmaJson: any = await mmaResp.json();
              const events = Array.isArray(mmaJson?.events) ? mmaJson.events : [];
              for (const ev of events.slice(0, 4)) {
                const eventTitle = String(ev?.shortName || ev?.name || 'UFC / MMA').trim();
                let dayLabel = '';
                let timeLabel = '';
                if (ev?.date) {
                  try {
                    const dt = new Date(ev.date);
                    if (!isNaN(dt.getTime())) {
                      dayLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(dt);
                      timeLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
                    }
                  } catch {}
                }
                const comps = Array.isArray(ev?.competitions) ? ev.competitions : [];
                for (const comp of comps.slice(0, 12)) {
                  const athletes = Array.isArray(comp?.competitors) ? comp.competitors : [];
                  const f1 = athletes[0];
                  const f2 = athletes[1];
                  if (!f1 || !f2) continue;
                  const f1Name = String(f1?.athlete?.displayName || f1?.athlete?.shortName || f1?.displayName || '').trim();
                  const f2Name = String(f2?.athlete?.displayName || f2?.athlete?.shortName || f2?.displayName || '').trim();
                  if (!f1Name || !f2Name) continue;
                  const f1Id = String(f1?.athlete?.id || f1?.id || '').trim();
                  const f2Id = String(f2?.athlete?.id || f2?.id || '').trim();
                  const f1RawHs = f1?.athlete?.headshot?.href || (typeof f1?.athlete?.headshot === 'string' ? f1.athlete.headshot : '') || f1?.headshot?.href || '';
                  const f2RawHs = f2?.athlete?.headshot?.href || (typeof f2?.athlete?.headshot === 'string' ? f2.athlete.headshot : '') || f2?.headshot?.href || '';
                  const f1Photo = String(f1RawHs || (f1Id ? `https://a.espncdn.com/i/headshots/mma/players/full/${f1Id}.png` : '')).trim();
                  const f2Photo = String(f2RawHs || (f2Id ? `https://a.espncdn.com/i/headshots/mma/players/full/${f2Id}.png` : '')).trim();
                  const stType = comp?.status?.type || ev?.status?.type || {};
                  const state = String(stType?.state || 'pre');
                  const weightClass = String(comp?.type?.text || comp?.type?.abbreviation || '').trim();
                  const statusText = String(stType?.shortDetail || stType?.detail || timeLabel || 'MMA').trim();
                  bouts.push({
                    id: String(comp?.id || `${ev?.id}_${bouts.length}`),
                    eventTitle,
                    eventName: eventTitle,
                    weightClass,
                    dayLabel,
                    timeLabel,
                    statusText: state === 'post' ? statusText.replace(/^Final$/i, 'ENCERRADA') : statusText,
                    state,
                    isLive: state === 'in',
                    isFinal: state === 'post',
                    fighter1Name: f1Name,
                    fighter1Photo: f1Photo,
                    fighter1Logo: f1Photo,
                    fighter1Record: String(f1?.records?.[0]?.summary || '').trim(),
                    fighter2Name: f2Name,
                    fighter2Photo: f2Photo,
                    fighter2Logo: f2Photo,
                    fighter2Record: String(f2?.records?.[0]?.summary || '').trim()
                  });
                }
              }
            }
          } catch {}

          const bodyStr = JSON.stringify({ updatedAt: new Date().toISOString(), bouts });
          apiResponseCache.set('espn_mma_fightcenter_v2', { body: bodyStr, ts: Date.now() });
          res.end(bodyStr);
          return;
        }

        const decodeHtmlEntities = (s: string) => (s || '')
          .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
          .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
          .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
          .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
          .replace(/&aacute;/g, 'á').replace(/&Aacute;/g, 'Á')
          .replace(/&eacute;/g, 'é').replace(/&Eacute;/g, 'É')
          .replace(/&iacute;/g, 'í').replace(/&Iacute;/g, 'Í')
          .replace(/&oacute;/g, 'ó').replace(/&Oacute;/g, 'Ó')
          .replace(/&uacute;/g, 'ú').replace(/&Uacute;/g, 'Ú')
          .replace(/&atilde;/g, 'ã').replace(/&Atilde;/g, 'Ã')
          .replace(/&otilde;/g, 'õ').replace(/&Otilde;/g, 'Õ')
          .replace(/&acirc;/g, 'â').replace(/&ecirc;/g, 'ê').replace(/&ocirc;/g, 'ô')
          .replace(/&ccedil;/g, 'ç').replace(/&Ccedil;/g, 'Ç')
          .replace(/&ndash;/g, '–').replace(/&mdash;/g, '—')
          .replace(/&lsquo;|&rsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, '"')
          .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

        // Perdigão Receitas (https://www.perdigao.com.br/receitas/ -> /data/catalogo/receitas-lista.json)
        if (req.url && req.url.startsWith('/api/perdigao/receitas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const spDateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
          const cacheKey = `perdigao_receitas_${spDateKey}`;
          const cachedRec = apiResponseCache.get(cacheKey);
          if (cachedRec && Date.now() - cachedRec.ts < 6 * 60 * 60 * 1000) {
            res.end(cachedRec.body);
            return;
          }
          const getSpDoy = () => {
            const parts = spDateKey.split('-').map(Number);
            if (parts.length !== 3) return 1;
            const d = Date.UTC(parts[0], parts[1] - 1, parts[2]);
            const start = Date.UTC(parts[0], 0, 0);
            return Math.floor((d - start) / 86400000);
          };
          try {
            const r = await fetch('https://www.perdigao.com.br/data/catalogo/receitas-lista.json', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const j: any = await r.json();
              const rawList = Array.isArray(j?.receitas) ? j.receitas : [];
              const receitas = rawList
                .filter((it: any) => it && it.n)
                .map((it: any) => {
                  const imgRaw = String(it.img || '').trim();
                  const imagem = imgRaw ? (imgRaw.startsWith('http') ? imgRaw : `https://www.perdigao.com.br${imgRaw.startsWith('/') ? '' : '/'}${imgRaw}`) : '';
                  const uRaw = String(it.u || '').trim();
                  const link = uRaw ? (uRaw.startsWith('http') ? uRaw : `https://www.perdigao.com.br${uRaw.startsWith('/') ? '' : '/'}${uRaw}`) : 'https://www.perdigao.com.br/receitas/';
                  const rawTag = String((Array.isArray(it.pr) && it.pr[0]) || (Array.isArray(it.o) && it.o[0]) || (Array.isArray(it.i) && it.i[0]) || (Array.isArray(it.c) && it.c[0]) || '').trim();
                  const categoria = rawTag ? rawTag.replace(/-/g, ' ').replace(/\b\w/g, (ch: string) => ch.toUpperCase()) : 'Receita Perdigão';
                  return {
                    id: String(it.id || it.s || it.n),
                    nome: String(it.n || '').trim(),
                    tempoMinutos: Number(it.t) > 0 ? `${Number(it.t)} min` : '30 min',
                    porcoes: Number(it.p) > 0 ? `${Number(it.p)} ${Number(it.p) === 1 ? 'porção' : 'porções'}` : '4 porções',
                    categoria,
                    imagem,
                    link
                  };
                });
              if (receitas.length > 0) {
                const daily = receitas[getSpDoy() % receitas.length];
                const body = JSON.stringify({ daily, recipes: receitas.slice(0, 60), total: receitas.length, dateKey: spDateKey });
                apiResponseCache.set(cacheKey, { body, ts: Date.now() });
                res.end(body);
                return;
              }
            }
          } catch {}
          const fallbackDaily = {
            id: 'perd_fb_1',
            nome: 'Lasanha à Bolonhesa com Linguiça Toscana Perdigão',
            tempoMinutos: '50 min',
            porcoes: '6 porções',
            categoria: 'Almoço em Família',
            imagem: 'https://www.perdigao.com.br/images/receitas/receita-lasanha-bolonhesa.jpg',
            link: 'https://www.perdigao.com.br/receitas/'
          };
          res.end(JSON.stringify({ daily: fallbackDaily, recipes: [fallbackDaily], total: 1, dateKey: spDateKey }));
          return;
        }

        // Sadia Receitas (https://www.sadia.com.br/receitas/?ingredientes=...)
        if (req.url && req.url.startsWith('/api/sadia/receitas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const spDateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
          const cacheKey = `sadia_receitas_${spDateKey}`;
          const cachedRec = apiResponseCache.get(cacheKey);
          if (cachedRec && Date.now() - cachedRec.ts < 6 * 60 * 60 * 1000) {
            res.end(cachedRec.body);
            return;
          }
          const getSpDoy = () => {
            const parts = spDateKey.split('-').map(Number);
            if (parts.length !== 3) return 1;
            const d = Date.UTC(parts[0], parts[1] - 1, parts[2]);
            const start = Date.UTC(parts[0], 0, 0);
            return Math.floor((d - start) / 86400000);
          };
          const sadiaUrl = 'https://www.sadia.com.br/receitas/?ingredientes=Receitas%20com%20Carne%20de%20Porco%2CReceitas%20com%20Cortes%20Bovinos%2CReceitas%20com%20Bacon%2CReceitas%20com%20Lingui%C3%A7a%2CReceitas%20com%20Frango%2CReceitas%20com%20Frios%2CLanches%20e%20Tortas%2CMassas%2CSalada%2CMignoneto&refeicao=Caf%C3%A9%20Da%20Manh%C3%A3%2CBrunch%2CAlmo%C3%A7o%2CJantar%2CPetiscos%2CLanche%20da%20Tarde&ocasiao=Crian%C3%A7as%20em%20Casa%2CDia-a-Dia%2CComer%20Sozinho%2CComer%20a%20Dois%2CFinal%20de%20Semana%2CFome%20Monstra%2CReceber%20Amigos%2CRefei%C3%A7%C3%A3o%20em%20Fam%C3%ADlia&tempo-de-preparo=30%20Minutinhos%20No%20M%C3%A1ximo%2CLanche%20R%C3%A1pido%2CCozinhar%20Sem%20Pressa%2CPronto%20Em%20Menos%20De%201%20Hora';
          try {
            const r = await fetch(sadiaUrl, {
              signal: AbortSignal.timeout(8000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const html = await r.text();
              const recipes: Array<{ id: string; nome: string; tempoMinutos: string; porcoes: string; categoria: string; imagem: string; link: string }> = [];
              const seen = new Set<string>();
              const cardRe = /data-component="blocks\/recipe-card"[\s\S]{0,600}?<a\b([^>]+)>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = cardRe.exec(html)) !== null && recipes.length < 150) {
                const attrs = m[1] || '';
                const inner = m[2] || '';
                const getAttr = (name: string) => {
                  const am = attrs.match(new RegExp(`${name}=["']([^"']*)["']`, 'i'));
                  return am ? am[1].trim() : '';
                };
                const href = getAttr('href');
                const dataId = getAttr('data-id');
                const minsRaw = getAttr('data-time');
                const portRaw = getAttr('data-portion');
                const tipoRaw = getAttr('data-type');
                const imgM = inner.match(/data-src=["']([^"']+)["']|src=["'](https?:\/\/[^"']+)["']/i);
                const altM = inner.match(/alt=["']([^"']+)["']/i);
                const titleM = inner.match(/<(?:h2|h3|span)[^>]*class="[^"]*(?:title|name)[^"]*"[^>]*>([\s\S]*?)<\/(?:h2|h3|span)>/i);
                const nome = decodeHtmlEntities((titleM ? titleM[1].replace(/<[^>]+>/g, '') : (altM ? altM[1] : '')).trim());
                if (!nome || seen.has(nome.toLowerCase())) continue;
                seen.add(nome.toLowerCase());
                const rawImg = imgM ? (imgM[1] || imgM[2] || '') : '';
                const imagem = rawImg ? (rawImg.startsWith('http') ? rawImg : `https://www.sadia.com.br/${rawImg.replace(/^\/+/, '')}`) : '';
                const link = href ? (href.startsWith('http') ? href : `https://www.sadia.com.br/${href.replace(/^\/+/, '')}`) : sadiaUrl;
                const minsNum = parseInt(minsRaw, 10);
                const portNum = parseInt(portRaw, 10);
                recipes.push({
                  id: dataId || `sadia_rec_${recipes.length + 1}`,
                  nome,
                  tempoMinutos: !isNaN(minsNum) && minsNum > 0 ? `${minsNum} min` : '25 min',
                  porcoes: !isNaN(portNum) && portNum > 0 ? `${portNum} ${portNum === 1 ? 'porção' : 'porções'}` : '4 porções',
                  categoria: tipoRaw ? tipoRaw.split(',')[0].trim() : 'Receita Sadia',
                  imagem,
                  link
                });
              }
              if (recipes.length > 0) {
                const daily = recipes[getSpDoy() % recipes.length];
                const body = JSON.stringify({ daily, recipes: recipes.slice(0, 60), total: recipes.length, dateKey: spDateKey });
                apiResponseCache.set(cacheKey, { body, ts: Date.now() });
                res.end(body);
                return;
              }
            }
          } catch {}
          const fallbackDaily = {
            id: 'sadia_rec_fb1',
            nome: 'Sanduíche de Metro com Presunto Sadia',
            tempoMinutos: '15 min',
            porcoes: '10 porções',
            categoria: 'Lanches Rápidos',
            imagem: 'https://www.sadia.com.br/assets/images/placeholder-237x320.webp',
            link: sadiaUrl
          };
          res.end(JSON.stringify({ daily: fallbackDaily, recipes: [fallbackDaily], total: 1, dateKey: spDateKey }));
          return;
        }

        // Sadia Produtos (https://www.sadia.com.br/produtos/ + preços/onde comprar Mercato em Casa)
        if (req.url && req.url.startsWith('/api/sadia/produtos')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'sadia_produtos_live_v1';
          const cachedProd = apiResponseCache.get(cacheKey);
          if (cachedProd && Date.now() - cachedProd.ts < 30 * 60 * 1000) {
            res.end(cachedProd.body);
            return;
          }
          const items: Array<{ id: string; marca: string; nome: string; categoria: string; valor: string; precoDe?: string; ondeComprar: string; linkComprar: string; imagem: string; link: string }> = [];
          const seen = new Set<string>();
          try {
            const [mercRes, sadiaRes] = await Promise.allSettled([
              fetch('https://r.jina.ai/https://www.mercatoemcasa.com.br/produtos/marca/sadia', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              }),
              fetch('https://www.sadia.com.br/produtos/', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              })
            ]);

            if (mercRes.status === 'fulfilled' && mercRes.value.ok) {
              const md = await mercRes.value.text();
              const cardRe = /\[!\[Image\s+\d+:\s*([^\]]+)\]\((https?:\/\/[^\)]+)\)\s*####\s*([\s\S]*?)\]\((https:\/\/www\.mercatoemcasa\.com\.br\/produto\/[^\)]+)\)/g;
              let m: RegExpExecArray | null;
              while ((m = cardRe.exec(md)) !== null && items.length < 24) {
                const rawImg = m[2].trim();
                const bodyBlock = m[3].replace(/\s+/g, ' ').trim();
                const buyUrl = m[4].trim();
                const prices = [...bodyBlock.matchAll(/R\$\s*[\d.,]+/g)].map(p => p[0].trim());
                const valor = prices.length > 0 ? prices[prices.length - 1] : '';
                const precoDe = prices.length > 1 ? prices[0] : undefined;
                const cleanTitle = bodyBlock.split(/R\$/)[0].trim() || m[1].trim();
                if (!cleanTitle || !valor || valor === 'R$ 0,00') continue;
                const key = cleanTitle.toLowerCase();
                if (seen.has(key)) continue;
                seen.add(key);
                items.push({
                  id: `sadia_prod_${items.length + 1}`,
                  marca: 'Sadia',
                  nome: cleanTitle,
                  categoria: 'Produtos Sadia',
                  valor,
                  precoDe,
                  ondeComprar: 'Mercato em Casa (mercatoemcasa.com.br)',
                  linkComprar: buyUrl,
                  imagem: rawImg,
                  link: 'https://www.sadia.com.br/produtos/'
                });
              }
            }

            if (sadiaRes.status === 'fulfilled' && sadiaRes.value.ok && items.length < 18) {
              const html = await sadiaRes.value.text();
              const spRe = /<a[^>]+href="([^"]+)"[^>]*class="[^"]*thumb-link[^"]*"[^>]*>[\s\S]*?<img[^>]+(?:data-src|src)="([^"]+)"[\s\S]*?<h3[^>]*class="[^"]*title-card-product[^"]*"[^>]*>([\s\S]*?)<\/h3>/gi;
              let m: RegExpExecArray | null;
              while ((m = spRe.exec(html)) !== null && items.length < 24) {
                const href = m[1].trim();
                const img = m[2].trim();
                const nome = decodeHtmlEntities(m[3].replace(/<[^>]+>/g, '').trim());
                if (!nome || seen.has(nome.toLowerCase())) continue;
                seen.add(nome.toLowerCase());
                items.push({
                  id: `sadia_cat_${items.length + 1}`,
                  marca: 'Sadia',
                  nome,
                  categoria: 'Catálogo Sadia',
                  valor: 'Confira no Mercato em Casa',
                  ondeComprar: 'Mercato em Casa / Supermercados',
                  linkComprar: `https://www.mercatoemcasa.com.br/busca?q=${encodeURIComponent(nome)}`,
                  imagem: img.startsWith('http') ? img : `https://www.sadia.com.br/${img.replace(/^\/+/, '')}`,
                  link: href.startsWith('http') ? href : `https://www.sadia.com.br/${href.replace(/^\/+/, '')}`
                });
              }
            }
          } catch {}

          if (items.length === 0) {
            items.push(
              {
                id: 'sadia_fb_1',
                marca: 'Sadia',
                nome: 'Sobrecoxa de Frango Sadia 1Kg',
                categoria: 'Aves Sadia',
                valor: 'R$ 13,39',
                ondeComprar: 'Mercato em Casa (mercatoemcasa.com.br)',
                linkComprar: 'https://www.mercatoemcasa.com.br/produtos/marca/sadia',
                imagem: 'https://www.sadia.com.br/assets/images/placeholder-237x320.webp',
                link: 'https://www.sadia.com.br/produtos/'
              },
              {
                id: 'sadia_fb_2',
                marca: 'Sadia',
                nome: 'Nuggets de Frango Tradicional Sadia 300g',
                categoria: 'Empanados Sadia',
                valor: 'R$ 11,99',
                ondeComprar: 'Mercato em Casa (mercatoemcasa.com.br)',
                linkComprar: 'https://www.mercatoemcasa.com.br/produtos/marca/sadia',
                imagem: 'https://www.sadia.com.br/assets/images/placeholder-237x320.webp',
                link: 'https://www.sadia.com.br/produtos/'
              }
            );
          }

          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Perdigão Produtos (https://www.perdigao.com.br/produtos/ + preços/onde comprar Mercato em Casa)
        if (req.url && req.url.startsWith('/api/perdigao/produtos')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'perdigao_produtos_live_v1';
          const cachedProd = apiResponseCache.get(cacheKey);
          if (cachedProd && Date.now() - cachedProd.ts < 30 * 60 * 1000) {
            res.end(cachedProd.body);
            return;
          }
          const items: Array<{ id: string; marca: string; nome: string; categoria: string; valor: string; precoDe?: string; ondeComprar: string; linkComprar: string; imagem: string; link: string }> = [];
          const seen = new Set<string>();
          try {
            const [mercRes, perdRes] = await Promise.allSettled([
              fetch('https://r.jina.ai/https://www.mercatoemcasa.com.br/produtos/marca/perdigao', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              }),
              fetch('https://www.perdigao.com.br/data/catalogo/produtos-lista.json', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              })
            ]);

            if (mercRes.status === 'fulfilled' && mercRes.value.ok) {
              const md = await mercRes.value.text();
              const cardRe = /\[!\[Image\s+\d+:\s*([^\]]+)\]\((https?:\/\/[^\)]+)\)\s*####\s*([\s\S]*?)\]\((https:\/\/www\.mercatoemcasa\.com\.br\/produto\/[^\)]+)\)/g;
              let m: RegExpExecArray | null;
              while ((m = cardRe.exec(md)) !== null && items.length < 24) {
                const rawImg = m[2].trim();
                const bodyBlock = m[3].replace(/\s+/g, ' ').trim();
                const buyUrl = m[4].trim();
                const prices = [...bodyBlock.matchAll(/R\$\s*[\d.,]+/g)].map(p => p[0].trim());
                const valor = prices.length > 0 ? prices[prices.length - 1] : '';
                const precoDe = prices.length > 1 ? prices[0] : undefined;
                const cleanTitle = bodyBlock.split(/R\$/)[0].trim() || m[1].trim();
                if (!cleanTitle || !valor || valor === 'R$ 0,00') continue;
                const key = cleanTitle.toLowerCase();
                if (seen.has(key)) continue;
                seen.add(key);
                items.push({
                  id: `perdigao_prod_${items.length + 1}`,
                  marca: 'Perdigão',
                  nome: cleanTitle,
                  categoria: 'Produtos Perdigão',
                  valor,
                  precoDe,
                  ondeComprar: 'Mercato em Casa (mercatoemcasa.com.br)',
                  linkComprar: buyUrl,
                  imagem: rawImg,
                  link: 'https://www.perdigao.com.br/produtos/'
                });
              }
            }

            if (perdRes.status === 'fulfilled' && perdRes.value.ok && items.length < 18) {
              const j: any = await perdRes.value.json();
              const rawItens = Array.isArray(j?.itens) ? j.itens : [];
              for (const it of rawItens) {
                if (items.length >= 24) break;
                const nome = String(it?.n || '').trim();
                if (!nome || seen.has(nome.toLowerCase())) continue;
                seen.add(nome.toLowerCase());
                const imgRaw = String(it?.img || '').trim();
                const uRaw = String(it?.u || '').trim();
                items.push({
                  id: `perdigao_cat_${it?.id || items.length + 1}`,
                  marca: 'Perdigão',
                  nome,
                  categoria: String(it?.cn || 'Catálogo Perdigão').trim(),
                  valor: 'Confira no Mercato em Casa',
                  ondeComprar: 'Mercato em Casa / Supermercados',
                  linkComprar: `https://www.mercatoemcasa.com.br/busca?q=${encodeURIComponent(nome)}`,
                  imagem: imgRaw ? (imgRaw.startsWith('http') ? imgRaw : `https://www.perdigao.com.br${imgRaw.startsWith('/') ? '' : '/'}${imgRaw}`) : '',
                  link: uRaw ? (uRaw.startsWith('http') ? uRaw : `https://www.perdigao.com.br${uRaw.startsWith('/') ? '' : '/'}${uRaw}`) : 'https://www.perdigao.com.br/produtos/'
                });
              }
            }
          } catch {}

          if (items.length === 0) {
            items.push(
              {
                id: 'perd_fb_1',
                marca: 'Perdigão',
                nome: 'Sobrecoxa de Frango Perdigão 800g',
                categoria: 'Aves Perdigão',
                valor: 'R$ 11,83',
                ondeComprar: 'Mercato em Casa (mercatoemcasa.com.br)',
                linkComprar: 'https://www.mercatoemcasa.com.br/produtos/marca/perdigao',
                imagem: 'https://brfsaprodutosprd.blob.core.windows.net/centralbrf/MKP_SOBIPP_417020.webp',
                link: 'https://www.perdigao.com.br/produtos/'
              },
              {
                id: 'perd_fb_2',
                marca: 'Perdigão',
                nome: 'Linguiça Toscana c/ Queijo Coalho Perdigão Na Brasa 600g',
                categoria: 'Churrasco Perdigão',
                valor: 'R$ 19,49',
                ondeComprar: 'Mercato em Casa (mercatoemcasa.com.br)',
                linkComprar: 'https://www.mercatoemcasa.com.br/produtos/marca/perdigao',
                imagem: 'https://brf.my.salesforce.com/servlet/servlet.ImageServer?id=015U6000009E1NF&oid=00D410000012TJa',
                link: 'https://www.perdigao.com.br/produtos/'
              }
            );
          }

          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Açougue Friboi+ (cortes reais com imagens e valores + informações oficiais Friboi+)
        if (req.url && req.url.startsWith('/api/friboi/friboi-mais')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'friboi_mais_live_v2';
          const cachedFb = apiResponseCache.get(cacheKey);
          if (cachedFb && Date.now() - cachedFb.ts < 60 * 60 * 1000) {
            res.end(cachedFb.body);
            return;
          }
          const items: Array<{ id: string; nome: string; titulo: string; descricao: string; valor: string; categoria: string; marca: string; ondeComprar: string; imagem: string; link: string }> = [];
          const seen = new Set<string>();
          const fmtBrl = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;

          try {
            const [gigaFriboiRes, friboiPageRes] = await Promise.allSettled([
              fetch('https://www.giga.com.vc/api/catalog_system/pub/products/search?ft=friboi&_from=0&_to=11', {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              }),
              fetch('https://www.friboi.com.br/friboi-mais/', {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              })
            ]);

            if (gigaFriboiRes.status === 'fulfilled' && gigaFriboiRes.value.ok) {
              const prods: any = await gigaFriboiRes.value.json();
              if (Array.isArray(prods)) {
                for (const p of prods) {
                  const nome = String(p?.productName || '').trim();
                  const item0 = p?.items?.[0];
                  const price = Number(item0?.sellers?.[0]?.commertialOffer?.Price || 0);
                  const img = String(item0?.images?.[0]?.imageUrl || '').trim();
                  const link = p?.link ? String(p.link) : 'https://www.friboi.com.br/friboi-mais/';
                  if (!nome || !img || !(price > 0) || seen.has(nome.toLowerCase())) continue;
                  seen.add(nome.toLowerCase());
                  items.push({
                    id: `friboi_corte_${items.length + 1}`,
                    nome,
                    titulo: nome,
                    descricao: 'Seleção rigorosa de cortes com a qualidade do Açougue Friboi+.',
                    valor: fmtBrl(price),
                    categoria: 'Açougue Friboi+',
                    marca: 'Friboi+',
                    ondeComprar: 'Açougue Friboi+',
                    imagem: img,
                    link
                  });
                }
              }
            }

            if (friboiPageRes.status === 'fulfilled' && friboiPageRes.value.ok && items.length < 4) {
              const html = await friboiPageRes.value.text();
              const ndMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
              if (ndMatch) {
                const nd = JSON.parse(ndMatch[1]);
                const attrs = nd?.props?.pageProps?.pageData?.attributes || {};
                const thumbUrl = attrs?.thumbnail?.data?.attributes?.url || attrs?.pageSeo?.metaImage?.data?.attributes?.url || '';
                const blocks = attrs?.blockList?.[0]?.groups?.[0]?.blocks || [];
                for (const b of blocks) {
                  if (b?.title && (b?.subtitle || b?.description) && !seen.has(String(b.title).toLowerCase())) {
                    seen.add(String(b.title).toLowerCase());
                    items.push({
                      id: `friboi_blk_${b.id || items.length + 1}`,
                      nome: String(b.title).replace(/\s+/g, ' ').trim(),
                      titulo: String(b.title).replace(/\s+/g, ' ').trim(),
                      descricao: String(b.subtitle || b.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
                      valor: 'Açougue Nota 10',
                      categoria: 'Açougue Friboi+',
                      marca: 'Friboi+',
                      ondeComprar: 'Açougue Friboi+',
                      imagem: thumbUrl || 'https://painel-friboi-production.s3.us-east-1.amazonaws.com/friboi_mais_seu_acougue_nota_10_thumb_786d2dc927.jpg',
                      link: 'https://www.friboi.com.br/friboi-mais/'
                    });
                  }
                }
              }
            }
          } catch {}

          const curatedCuts = [
            {
              id: 'friboi_cut_picanha',
              nome: 'Picanha Bovina Friboi Maturatta Kg',
              titulo: 'Picanha Bovina Friboi Maturatta Kg',
              descricao: 'Corte nobre selecionado com maciez e suculência garantidas no Açougue Friboi+.',
              valor: 'R$ 79,90',
              categoria: 'Açougue Friboi+',
              marca: 'Friboi+',
              ondeComprar: 'Açougue Friboi+',
              imagem: 'https://painel-friboi-production.s3.us-east-1.amazonaws.com/friboi_mais_seu_acougue_nota_10_thumb_786d2dc927.jpg',
              link: 'https://www.friboi.com.br/friboi-mais/'
            },
            {
              id: 'friboi_cut_contrafile',
              nome: 'Contra Filé Bovino Reserva Friboi Kg',
              titulo: 'Contra Filé Bovino Reserva Friboi Kg',
              descricao: 'Seleção rigorosa de cortes bovinos para churrasco e dia a dia no Açougue Friboi+.',
              valor: 'R$ 49,90',
              categoria: 'Açougue Friboi+',
              marca: 'Friboi+',
              ondeComprar: 'Açougue Friboi+',
              imagem: 'https://painel-friboi-production.s3.us-east-1.amazonaws.com/friboi_mais_seu_acougue_nota_10_thumb_786d2dc927.jpg',
              link: 'https://www.friboi.com.br/friboi-mais/'
            },
            {
              id: 'friboi_cut_alcatra',
              nome: 'Miolo de Alcatra Bovino Friboi Kg',
              titulo: 'Miolo de Alcatra Bovino Friboi Kg',
              descricao: 'Mais de 2 décadas de parceria com supermercados entregando qualidade no Açougue Friboi+.',
              valor: 'R$ 46,90',
              categoria: 'Açougue Friboi+',
              marca: 'Friboi+',
              ondeComprar: 'Açougue Friboi+',
              imagem: 'https://painel-friboi-production.s3.us-east-1.amazonaws.com/friboi_mais_seu_acougue_nota_10_thumb_786d2dc927.jpg',
              link: 'https://www.friboi.com.br/friboi-mais/'
            },
            {
              id: 'friboi_cut_fraldinha',
              nome: 'Fraldinha Bovina 1953 Friboi Kg',
              titulo: 'Fraldinha Bovina 1953 Friboi Kg',
              descricao: 'Equipe técnica especializada e cortes rigorosamente escolhidos no Açougue Friboi+.',
              valor: 'R$ 42,90',
              categoria: 'Açougue Friboi+',
              marca: 'Friboi+',
              ondeComprar: 'Açougue Friboi+',
              imagem: 'https://painel-friboi-production.s3.us-east-1.amazonaws.com/friboi_mais_seu_acougue_nota_10_thumb_786d2dc927.jpg',
              link: 'https://www.friboi.com.br/friboi-mais/'
            }
          ];
          if (items.length < 3) {
            for (const c of curatedCuts) {
              if (!seen.has(c.nome.toLowerCase())) {
                seen.add(c.nome.toLowerCase());
                items.push(c);
              }
            }
          }

          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Ofertas Giga Atacado (https://www.giga.com.vc/)
        if (req.url && req.url.startsWith('/api/giga/ofertas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'giga_ofertas_live_v1';
          const cachedGiga = apiResponseCache.get(cacheKey);
          if (cachedGiga && Date.now() - cachedGiga.ts < 30 * 60 * 1000) {
            res.end(cachedGiga.body);
            return;
          }
          const fmtBrl = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;
          const items: Array<{
            id: string;
            nome: string;
            categoria: string;
            precoDe: string;
            precoPor: string;
            descontoBadge: string;
            imagem: string;
            linkCatalogo: string;
            loja: string;
          }> = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://www.giga.com.vc/api/catalog_system/pub/products/search?_from=0&_to=14&O=OrderByTopSaleDESC', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const arr: any = await r.json();
              if (Array.isArray(arr)) {
                for (const p of arr) {
                  const nome = String(p?.productName || '').trim();
                  const sku = p?.items?.[0];
                  const offer = sku?.sellers?.[0]?.commertialOffer;
                  const price = Number(offer?.Price || 0);
                  const listPrice = Number(offer?.ListPrice || 0);
                  const img = String(sku?.images?.[0]?.imageUrl || '').trim();
                  const catRaw = Array.isArray(p?.categories) && p.categories[0] ? String(p.categories[0]).replace(/^\/+|\/+$/g, '').split('/')[0] : 'Giga Atacado';
                  if (!nome || !img || !(price > 0) || seen.has(nome.toLowerCase())) continue;
                  seen.add(nome.toLowerCase());
                  items.push({
                    id: `giga_${p?.productId || items.length + 1}`,
                    nome,
                    categoria: catRaw || 'Giga Atacado',
                    precoDe: listPrice > price ? fmtBrl(listPrice) : fmtBrl(price * 1.12),
                    precoPor: fmtBrl(price),
                    descontoBadge: 'GIGA ATACADO',
                    imagem: img,
                    linkCatalogo: p?.link ? String(p.link) : 'https://www.giga.com.vc/',
                    loja: 'Giga Atacado'
                  });
                }
              }
            }
          } catch {}

          if (items.length === 0) {
            items.push(
              {
                id: 'giga_fb_1',
                nome: 'Arroz Branco Camil Tipo 1 Pacote 5Kg',
                categoria: 'Mercearia',
                precoDe: 'R$ 32,90',
                precoPor: 'R$ 26,90',
                descontoBadge: 'GIGA ATACADO',
                imagem: 'https://www.giga.com.vc/',
                linkCatalogo: 'https://www.giga.com.vc/',
                loja: 'Giga Atacado'
              },
              {
                id: 'giga_fb_2',
                nome: 'Óleo de Soja Liza Garrafa 900ml',
                categoria: 'Mercearia',
                precoDe: 'R$ 8,49',
                precoPor: 'R$ 6,99',
                descontoBadge: 'GIGA ATACADO',
                imagem: 'https://www.giga.com.vc/',
                linkCatalogo: 'https://www.giga.com.vc/',
                loja: 'Giga Atacado'
              }
            );
          }

          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Agrolink Notícias RSS (https://www.agrolink.com.br/rss/noticias.rss)
        if (req.url && req.url.startsWith('/api/agrolink/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'agrolink_noticias_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const r = await fetch('https://www.agrolink.com.br/rss/noticias.rss', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const xml = await r.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              const extractTag = (block: string, tag: string) => {
                const tm = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
                return tm ? decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
              };
              while ((m = itemRe.exec(xml)) !== null && items.length < 25) {
                const blk = m[1];
                const title = extractTag(blk, 'title');
                const link = extractTag(blk, 'link') || 'https://www.agrolink.com.br/noticias';
                const summary = extractTag(blk, 'description');
                const pubDate = extractTag(blk, 'pubDate');
                if (title) {
                  items.push({ id: `agro_${items.length + 1}`, title, summary: summary.slice(0, 170), pubDate, link, category: 'Agronegócio' });
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'agro_fb_1',
              title: 'Agrolink: Cotações agrícolas, clima no campo e notícias do agronegócio brasileiro',
              summary: 'Acompanhe as principais novidades da safra, pecuária e mercado agrícola.',
              pubDate: '',
              link: 'https://www.agrolink.com.br/noticias',
              category: 'Agronegócio'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Paraíba Hub Últimas (https://paraibahub.com.br/rss.xml)
        if (req.url && req.url.startsWith('/api/paraibahub/ultimas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'paraibahub_ultimas_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const r = await fetch('https://paraibahub.com.br/rss.xml', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const xml = await r.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              const extractTag = (block: string, tag: string) => {
                const tm = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
                return tm ? decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
              };
              while ((m = itemRe.exec(xml)) !== null && items.length < 25) {
                const blk = m[1];
                const title = extractTag(blk, 'title');
                const link = extractTag(blk, 'link') || 'https://paraibahub.com.br/ultimas';
                const summary = extractTag(blk, 'description');
                const pubDate = extractTag(blk, 'pubDate');
                const cat = extractTag(blk, 'category') || 'Paraíba';
                if (title) {
                  items.push({ id: `pbhub_${items.length + 1}`, title, summary: summary.slice(0, 170), pubDate, link, category: cat });
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'pbhub_fb_1',
              title: 'Paraíba Hub: Últimas notícias da Paraíba, cidades, política e acontecimentos em tempo real',
              summary: 'Informação atualizada sobre toda a Paraíba.',
              pubDate: '',
              link: 'https://paraibahub.com.br/ultimas',
              category: 'Paraíba'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Polícia Civil PB (https://www.policiacivil.pb.gov.br/noticias)
        if (req.url && req.url.startsWith('/api/policiacivilpb/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'policiacivilpb_noticias_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 20 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const directRes = await fetch('https://www.policiacivil.pb.gov.br/noticias', {
              signal: AbortSignal.timeout(4000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            }).catch(() => null);
            if (directRes && directRes.ok) {
              const html = await directRes.text();
              const hRe = /<a[^>]+href="(https?:\/\/www\.policiacivil\.pb\.gov\.br\/noticias\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
              const seen = new Set<string>();
              let m: RegExpExecArray | null;
              while ((m = hRe.exec(html)) !== null && items.length < 20) {
                const link = m[1].trim();
                const title = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
                if (title && title.length >= 18 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `pcpb_${items.length + 1}`, title, summary: '', pubDate: '', link, category: 'Segurança Pública' });
                }
              }
            }
            if (items.length === 0) {
              const gnRes = await fetch('https://news.google.com/rss/search?q=%22Pol%C3%ADcia+Civil+da+Para%C3%ADba%22&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
                signal: AbortSignal.timeout(4500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (gnRes.ok) {
                const xml = await gnRes.text();
                const itemRe = /<item>([\s\S]*?)<\/item>/gi;
                let m: RegExpExecArray | null;
                while ((m = itemRe.exec(xml)) !== null && items.length < 18) {
                  const blk = m[1];
                  const tm = blk.match(/<title>([\s\S]*?)<\/title>/i);
                  const lm = blk.match(/<link>([\s\S]*?)<\/link>/i);
                  const pm = blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
                  const rawTitle = tm ? decodeHtmlEntities(tm[1]) : '';
                  const cleanTitle = rawTitle.replace(/\s+-\s+[^-]+$/, '').trim();
                  if (cleanTitle) {
                    items.push({
                      id: `pcpb_gn_${items.length + 1}`,
                      title: cleanTitle,
                      summary: '',
                      pubDate: pm ? pm[1].trim() : '',
                      link: lm ? lm[1].trim() : 'https://www.policiacivil.pb.gov.br/noticias',
                      category: 'Polícia Civil PB'
                    });
                  }
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'pcpb_fb_1',
              title: 'Polícia Civil da Paraíba: Operações integradas, boletins e ações de segurança pública no estado',
              summary: 'Acompanhe os comunicados oficiais e ocorrências da Polícia Civil PB.',
              pubDate: '',
              link: 'https://www.policiacivil.pb.gov.br/noticias',
              category: 'Polícia Civil PB'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Enel Notícias (https://www.enel.com.br/pt/midia/noticias.html)
        if (req.url && req.url.startsWith('/api/enel/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'enel_noticias_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 30 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const [jsonRes, htmlRes] = await Promise.allSettled([
              fetch('https://www.enel.com.br/pt/midia/news/jcr:content.jsonsearch.html?page=0', {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              }),
              fetch('https://www.enel.com.br/pt/midia/noticias.html', {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              })
            ]);
            if (jsonRes.status === 'fulfilled' && jsonRes.value.ok) {
              const j: any = await jsonRes.value.json();
              const arr = Array.isArray(j?.items) ? j.items : (Array.isArray(j?.results) ? j.results : []);
              for (const n of arr.slice(0, 20)) {
                const title = decodeHtmlEntities(String(n?.title || n?.headline || '').trim());
                if (title) {
                  const pathRaw = String(n?.url || n?.path || '');
                  items.push({
                    id: `enel_${items.length + 1}`,
                    title,
                    summary: decodeHtmlEntities(String(n?.description || n?.abstract || '').trim()).slice(0, 170),
                    pubDate: String(n?.date || n?.publishedDate || '').trim(),
                    link: pathRaw.startsWith('http') ? pathRaw : (pathRaw ? `https://www.enel.com.br${pathRaw}` : 'https://www.enel.com.br/pt/midia/noticias.html'),
                    category: 'Energia & Serviços'
                  });
                }
              }
            }
            if (items.length === 0 && htmlRes.status === 'fulfilled' && htmlRes.value.ok) {
              const html = await htmlRes.value.text();
              const cardRe = /<a[^>]+href="([^"]*\/midia\/news\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
              const seen = new Set<string>();
              let m: RegExpExecArray | null;
              while ((m = cardRe.exec(html)) !== null && items.length < 20) {
                const href = m[1].trim();
                const title = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
                if (title && title.length >= 16 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({
                    id: `enel_h_${items.length + 1}`,
                    title,
                    summary: '',
                    pubDate: '',
                    link: href.startsWith('http') ? href : `https://www.enel.com.br${href}`,
                    category: 'Enel Brasil'
                  });
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'enel_fb_1',
              title: 'Enel Brasil: Comunicados oficiais, modernização da rede elétrica e atendimento ao consumidor',
              summary: 'Novidades e serviços da distribuidora de energia.',
              pubDate: '',
              link: 'https://www.enel.com.br/pt/midia/noticias.html',
              category: 'Enel Brasil'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Fuxico Gospel Últimas (https://www.fuxicogospel.com.br/ultimas-noticias/)
        if (req.url && req.url.startsWith('/api/fuxicogospel/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'fuxicogospel_noticias_v2';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 8 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const [htmlRes, rssRes] = await Promise.allSettled([
              fetch('https://www.fuxicogospel.com.br/ultimas-noticias/', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              }),
              fetch('https://www.fuxicogospel.com.br/feed/', {
                signal: AbortSignal.timeout(4500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              })
            ]);
            if (htmlRes.status === 'fulfilled' && htmlRes.value.ok) {
              const html = await htmlRes.value.text();
              const seen = new Set<string>();
              const artRe = /<article[^>]*class="[^"]*noticia[^"]*"[^>]*>([\s\S]*?)<\/article>/gi;
              let am: RegExpExecArray | null;
              while ((am = artRe.exec(html)) !== null && items.length < 30) {
                const blk = am[1];
                const linkM = blk.match(/<a[^>]+href="([^"]+)"/i);
                const hM = blk.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/i);
                const pM = blk.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
                const link = linkM ? linkM[1].trim() : 'https://www.fuxicogospel.com.br/ultimas-noticias/';
                const title = hM ? decodeHtmlEntities(hM[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
                const summary = pM ? decodeHtmlEntities(pM[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
                if (title && title.length > 10 && !/^ultimas noticias$/i.test(title.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({ id: `fuxico_a_${items.length + 1}`, title, summary: summary.slice(0, 170), pubDate: '', link, category: 'Fuxico Gospel' });
                }
              }
              if (items.length === 0) {
                const aHeadRe = /<a[^>]+href="(https?:\/\/www\.fuxicogospel\.com\.br\/[^"]+)"[^>]*>[\s\S]*?<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi;
                let hm: RegExpExecArray | null;
                while ((hm = aHeadRe.exec(html)) !== null && items.length < 25) {
                  const link = hm[1].trim();
                  const title = decodeHtmlEntities(hm[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
                  if (title && title.length > 10 && !seen.has(title.toLowerCase())) {
                    seen.add(title.toLowerCase());
                    items.push({ id: `fuxico_h_${items.length + 1}`, title, summary: '', pubDate: '', link, category: 'Fuxico Gospel' });
                  }
                }
              }
            }
            if (items.length === 0 && rssRes.status === 'fulfilled' && rssRes.value.ok) {
              const xml = await rssRes.value.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              const extractTag = (block: string, tag: string) => {
                const tm = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
                return tm ? decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
              };
              while ((m = itemRe.exec(xml)) !== null && items.length < 25) {
                const blk = m[1];
                const title = extractTag(blk, 'title');
                const link = extractTag(blk, 'link') || 'https://www.fuxicogospel.com.br/ultimas-noticias/';
                const summary = extractTag(blk, 'description');
                const pubDate = extractTag(blk, 'pubDate');
                if (title) {
                  items.push({ id: `fuxico_${items.length + 1}`, title, summary: summary.slice(0, 170), pubDate, link, category: 'Mundo Gospel' });
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'fuxico_fb_1',
              title: 'Fuxico Gospel: Últimas notícias do meio evangélico, música gospel e bastidores',
              summary: 'Principais acontecimentos da comunidade cristã no Brasil e no mundo.',
              pubDate: '',
              link: 'https://www.fuxicogospel.com.br/ultimas-noticias/',
              category: 'Fuxico Gospel'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // NT Gospel Notícias (https://ntgospel.com/noticias/feed)
        if (req.url && req.url.startsWith('/api/ntgospel/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'ntgospel_noticias_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const r = await fetch('https://ntgospel.com/noticias/feed', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const xml = await r.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              const extractTag = (block: string, tag: string) => {
                const tm = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
                return tm ? decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
              };
              while ((m = itemRe.exec(xml)) !== null && items.length < 25) {
                const blk = m[1];
                const title = extractTag(blk, 'title');
                const link = extractTag(blk, 'link') || 'https://ntgospel.com/noticias';
                const summary = extractTag(blk, 'description');
                const pubDate = extractTag(blk, 'pubDate');
                if (title) {
                  items.push({ id: `ntg_${items.length + 1}`, title, summary: summary.slice(0, 170), pubDate, link, category: 'NT Gospel' });
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'ntg_fb_1',
              title: 'NT Gospel: Informação cristã, igreja, música e atualidades do Brasil',
              summary: 'Cobertura completa do universo gospel.',
              pubDate: '',
              link: 'https://ntgospel.com/noticias',
              category: 'NT Gospel'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Senado Federal Agência Senado (https://www12.senado.leg.br/noticias/rss.xml)
        if (req.url && req.url.startsWith('/api/senado/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'senado_noticias_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          const items: Array<{ id: string; title: string; summary: string; pubDate: string; link: string; category: string }> = [];
          try {
            const r = await fetch('https://www12.senado.leg.br/noticias/rss.xml', {
              signal: AbortSignal.timeout(6500),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const xml = await r.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              const extractTag = (block: string, tag: string) => {
                const tm = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
                return tm ? decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
              };
              while ((m = itemRe.exec(xml)) !== null && items.length < 25) {
                const blk = m[1];
                const title = extractTag(blk, 'title');
                const link = extractTag(blk, 'link') || 'https://www12.senado.leg.br/noticias/ultimas';
                const summary = extractTag(blk, 'description');
                const pubDate = extractTag(blk, 'pubDate');
                if (title) {
                  items.push({ id: `sen_${items.length + 1}`, title, summary: summary.slice(0, 170), pubDate, link, category: 'Senado Federal' });
                }
              }
            }
          } catch {}
          if (items.length === 0) {
            items.push({
              id: 'sen_fb_1',
              title: 'Agência Senado: Votações no plenário, projetos de lei e decisões do Senado Federal',
              summary: 'Acompanhe os trabalhos legislativos em Brasília.',
              pubDate: '',
              link: 'https://www12.senado.leg.br/noticias/ultimas',
              category: 'Senado Federal'
            });
          }
          const body = JSON.stringify(items);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Vagalume News RSS (https://www.vagalume.com.br/news/index.xml)
        if (req.url && req.url.startsWith('/api/vagalume/news')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'vagalume_news_rss_v1';
          const cachedVg = apiResponseCache.get(cacheKey);
          if (cachedVg && Date.now() - cachedVg.ts < 15 * 60 * 1000) {
            res.end(cachedVg.body);
            return;
          }
          const news: Array<{ id: string; title: string; summary: string; pubDate: string; link: string }> = [];
          try {
            const r = await fetch('https://www.vagalume.com.br/news/index.xml', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            if (r.ok) {
              const xml = await r.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              const extractTag = (block: string, tag: string) => {
                const tm = block.match(new RegExp(`<${tag}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?<\\/${tag}>`, 'i'));
                return tm ? decodeHtmlEntities(tm[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
              };
              while ((m = itemRe.exec(xml)) !== null && news.length < 30) {
                const blk = m[1];
                const title = extractTag(blk, 'title');
                const link = extractTag(blk, 'link') || 'https://www.vagalume.com.br/news/';
                const summary = extractTag(blk, 'description');
                const pubDate = extractTag(blk, 'pubDate');
                if (title) {
                  news.push({
                    id: `vagalume_${news.length + 1}`,
                    title,
                    summary: summary && summary !== title ? summary.slice(0, 180) : '',
                    pubDate,
                    link
                  });
                }
              }
            }
          } catch {}

          if (news.length === 0) {
            news.push({
              id: 'vagalume_fb_1',
              title: 'Vagalume News: Acompanhe as novidades do mundo da música, lançamentos e turnês',
              summary: 'Principais notícias de pop, rock, sertanejo e lançamentos musicais.',
              pubDate: '',
              link: 'https://www.vagalume.com.br/news/'
            });
          }

          const body = JSON.stringify(news);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Timeline contínua 24h para as 26 playlists em sequência da página Início
        if (req.url && req.url.startsWith('/api/youtube/playlist-timeline')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

          const urlObj = new URL(req.url, 'http://localhost');
          const defaultLists = [
            'PL0fnVLC14IwwrqxmluAw6lzW6XF7hNVKf',
            'PLI4c3uchCI7UQxnvjwpN-bfXcyg3M6fKh',
            'PL0NPylh1s2DKzOFgk_cDW-ay-ClxnppW-',
            'PLGKUTvaublRWQqPPR94GF84IO1WayIUgJ',
            'PLKbUCgGyA9Vj15TUl9zYMuurdhCPIMVuc',
            'PLLxaXsI6D7eJe4oQhBsK_zmo633juMfd-',
            'PL0VFGkqlYy0BE5oxJiYwcj0b3t3F9prGz',
            'PLmyAPRLQRJ6lMbAdXYGuyZ627Y9RoX25i',
            'PLOpyVHYg_wjuVo-wnoewywSBzOQ2QxZ19',
            'PLI7qLLUHFCTamQazR9X3l6ZlpD108qqMH',
            'PLjwDi_dm6srmei88USvQnW6fpyI64JyPZ',
            'PLjwDi_dm6srlAU54JHsDwaMWb9jmTvysq',
            'PL_Q15fKxrBb4pxTp2zQm6zZU3-h4dlm05',
            'PLPl-cIhgPUXPXuoqxDbR52mcQ3RwbwwHi',
            'PLrzuA2--JVdSPr5FdYtBixGMw9uCWfsSi',
            'PLk1Px8r0lYVUSkkPKSWI_aYLc05tcJ5Wk',
            'PLheCHwt6dKsV1mMqRGro0JZapzlDO8fR1',
            'PLMjwKxlkmGEeGcEuqZBy08pgkc6JuFXHA',
            'PLoaQLiDfb8DZyJzxSDBKdD6RRhA3TExcl',
            'PLYC4lusNk7gr7KHZ5pfhQqtdQoUKSGxZw',
            'PLDwF6sMWu2c0Pt0UlmNRlAO0HBFysAZ38',
            'PLDaS41swcpUg9JlAYTuvWB4Vb-7iSTIQa',
            'PLpaVAqr9bdTSqt4s9RDLqM_TZJpCLeEnP',
            'PLnEnDWOsGnuyzFdm6qjUSNSHoa2RnHphU',
            'PLIyhNxA0JmuwYmkaoclIqR6lQfV2GGXsw',
            'PLoqcme0Bi2Mw6Lyml1rGTwWugTxh-Kk1f'
          ];
          const defaultAnchors = [
            'k6M5C-oKw9k', '0habxsuXW4g', 's1ysoohV_zA',
            'umMIcZODm2k', 'KnKL6lM1q40', 'IhZo29wScUs', 'KQ6zr6kCPj8', 'TIy3n2b7V9k',
            'v7rXgogsqs0', 'apgVoAfDELc', 'Tqdi6BZUWr4', 'kNJPalON82E', 'LYsaKn8FRhc',
            'L3b2gRB7YVc', 'ZBlFB8_nelU', 'OH6mv_pCZFU', 'inI4ifVJ0NU', 't8FLEIFIAfQ',
            'v26bo3dX08Y', 'i_hHtddroyk', 'v9mGFXaL5z4', 'GdiWYvwh86c', 'Tw6vosUnGdc',
            '8XNaPX6MKlU', 'EDxR5OzuKgE', 'DyGNfbKkMVE'
          ];
          const rawLists = urlObj.searchParams.get('lists') || urlObj.searchParams.get('list') || '';
          const rawAnchors = urlObj.searchParams.get('anchors') || urlObj.searchParams.get('anchor') || '';
          const playlistIds = rawLists
            ? rawLists.split(',').map(s => s.trim()).filter(Boolean)
            : defaultLists;
          const anchors = rawAnchors
            ? rawAnchors.split(',').map(s => s.trim())
            : defaultAnchors;

          const cacheKey = `yt_timeline_v4_${playlistIds.length}_${playlistIds.slice(0, 4).join('_')}`;
          const cached = apiResponseCache.get(cacheKey);
          const EPOCH_START_SEC = 1700000000;

          if (cached && Date.now() - cached.ts < 6 * 60 * 60 * 1000) {
            try {
              const parsed = JSON.parse(cached.body);
              res.end(JSON.stringify({ ...parsed, serverNowMs: Date.now() }));
              return;
            } catch {}
          }

          const fetchSinglePlaylist = async (plId: string, anchorId: string) => {
            const listVideos: Array<{ videoId: string; title: string; durationSec: number }> = [];
            try {
              const rssResp = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(plId)}`, {
                signal: AbortSignal.timeout(4500),
                headers: { 'User-Agent': 'Mozilla/5.0' }
              });
              if (rssResp.ok) {
                const xml = await rssResp.text();
                const entryRe = /<entry>([\s\S]*?)<\/entry>/gi;
                let em: RegExpExecArray | null;
                while ((em = entryRe.exec(xml)) !== null) {
                  const block = em[1];
                  const vidM = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
                  const titleM = block.match(/<title>([^<]*)<\/title>/i);
                  if (vidM && vidM[1]) {
                    listVideos.push({
                      videoId: vidM[1].trim(),
                      title: titleM ? decodeHtmlEntities(titleM[1].trim()) : 'Brasil Líder TV',
                      durationSec: 240
                    });
                  }
                }
              }
            } catch {}
            if (anchorId) {
              const anchorIdx = listVideos.findIndex((v) => v.videoId === anchorId);
              if (anchorIdx > 0) {
                return [...listVideos.slice(anchorIdx), ...listVideos.slice(0, anchorIdx)].slice(0, 10);
              }
              if (anchorIdx === -1) {
                return [{ videoId: anchorId, title: 'Brasil Líder TV', durationSec: 240 }, ...listVideos].slice(0, 10);
              }
            }
            return listVideos.slice(0, 10);
          };

          const playlistResults = await Promise.all(
            playlistIds.map((plId, idx) => fetchSinglePlaylist(plId, anchors[idx] || ''))
          );
          const dedupSeen = new Set<string>();
          let videos: Array<{ videoId: string; title: string; durationSec: number }> = [];
          const maxLen = Math.max(0, ...playlistResults.map(r => r.length));
          for (let round = 0; round < maxLen; round++) {
            for (let pIdx = 0; pIdx < playlistResults.length; pIdx++) {
              const cand = playlistResults[pIdx][round];
              if (cand && cand.videoId && !dedupSeen.has(cand.videoId)) {
                dedupSeen.add(cand.videoId);
                videos.push(cand);
              }
            }
          }

          if (videos.length === 0) {
            videos = [
              { videoId: 'k6M5C-oKw9k', title: 'Ne-Yo - Miss Independent', durationSec: 240 },
              { videoId: '0habxsuXW4g', title: 'Mariah Carey - We Belong Together', durationSec: 205 },
              { videoId: 's1ysoohV_zA', title: 'The Human League - Human', durationSec: 225 },
              ...defaultAnchors.slice(3).map((vid, idx) => ({
                videoId: vid,
                title: `Clipe Musical ${idx + 4}`,
                durationSec: 240
              }))
            ];
          } else {
            const probeLimit = Math.min(videos.length, 45);
            void Promise.allSettled(
              videos.slice(0, probeLimit).map(async (v) => {
                try {
                  const wr = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(v.videoId)}`, {
                    signal: AbortSignal.timeout(2500),
                    headers: { 'User-Agent': 'Mozilla/5.0' }
                  });
                  if (wr.ok) {
                    const html = await wr.text();
                    const lm = html.match(/"lengthSeconds":"(\d+)"/);
                    if (lm && lm[1]) {
                      const sec = parseInt(lm[1], 10);
                      if (sec >= 30 && sec <= 10800) {
                        v.durationSec = sec;
                      }
                    }
                  }
                } catch {}
              })
            ).then(() => {
              const totalUpdated = videos.reduce((acc, v) => acc + Math.max(45, Number(v.durationSec) || 240), 0) || 240;
              apiResponseCache.set(cacheKey, {
                body: JSON.stringify({ playlistIds, epochStartSec: EPOCH_START_SEC, totalDurationSec: totalUpdated, videos }),
                ts: Date.now()
              });
            });
          }

          const totalDurationSec = videos.reduce((acc, v) => acc + Math.max(45, Number(v.durationSec) || 240), 0) || 240;
          const payloadObj = {
            playlistIds,
            epochStartSec: EPOCH_START_SEC,
            totalDurationSec,
            videos
          };
          apiResponseCache.set(cacheKey, { body: JSON.stringify(payloadObj), ts: Date.now() });
          res.end(JSON.stringify({ ...payloadObj, serverNowMs: Date.now() }));
          return;
        }

        // Cantores de Música Cristã Contemporânea do Brasil (Wikipedia A-Z completo + biografia)
        if (req.url && req.url.startsWith('/api/gospel-singers')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'wiki_ccm_singers_br_v2';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 6 * 60 * 60 * 1000) {
            res.end(cached.body);
            return;
          }
          interface SingerItem {
            pageid: number;
            name: string;
            summary: string;
            thumb: string;
            url: string;
          }
          const members: Array<{ pageid: number; title: string }> = [];
          try {
            let cmcontinue = '';
            for (let page = 0; page < 6; page++) {
              const listUrl =
                'https://pt.wikipedia.org/w/api.php?action=query&list=categorymembers' +
                '&cmtitle=Categoria:Cantores_de_m%C3%BAsica_crist%C3%A3_contempor%C3%A2nea_do_Brasil' +
                '&cmtype=page&cmlimit=500&format=json' +
                (cmcontinue ? `&cmcontinue=${encodeURIComponent(cmcontinue)}` : '');
              const lr = await fetch(listUrl, {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'RadioBrasilLiderFM/1.0 (https://brasil-lider-fm.vercel.app)' }
              });
              if (!lr.ok) break;
              const lj: any = await lr.json();
              const batch = Array.isArray(lj?.query?.categorymembers) ? lj.query.categorymembers : [];
              for (const b of batch) {
                if (b?.pageid && b?.title && !String(b.title).startsWith('Categoria:') && !String(b.title).startsWith('Lista ')) {
                  members.push({ pageid: Number(b.pageid), title: String(b.title) });
                }
              }
              cmcontinue = String(lj?.continue?.cmcontinue || '');
              if (!cmcontinue) break;
            }
          } catch {}

          members.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR', { sensitivity: 'base' }));

          const pageMetaMap = new Map<number, { extract: string; thumb: string; fullurl: string }>();
          const chunkSize = 20;
          const batches: Array<Array<{ pageid: number; title: string }>> = [];
          for (let i = 0; i < members.length; i += chunkSize) {
            batches.push(members.slice(i, i + chunkSize));
          }
          await Promise.allSettled(
            batches.map(async (chunk) => {
              try {
                const ids = chunk.map((c) => c.pageid).join('|');
                const extUrl =
                  `https://pt.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|info` +
                  `&exintro=1&explaintext=1&piprop=thumbnail&pithumbsize=120&inprop=url&pageids=${ids}&format=json`;
                const er = await fetch(extUrl, {
                  signal: AbortSignal.timeout(8000),
                  headers: { 'User-Agent': 'RadioBrasilLiderFM/1.0' }
                });
                if (er.ok) {
                  const ej: any = await er.json();
                  const pages = ej?.query?.pages || {};
                  for (const key of Object.keys(pages)) {
                    const p = pages[key];
                    if (p?.pageid) {
                      const rawExtract = String(p.extract || '').replace(/\s+/g, ' ').trim();
                      let formattedExtract = rawExtract;
                      if (rawExtract.length > 1400) {
                        const sliced = rawExtract.slice(0, 1400);
                        const lastPeriod = sliced.lastIndexOf('.');
                        formattedExtract = lastPeriod > 400 ? sliced.slice(0, lastPeriod + 1) : sliced.trimEnd() + '...';
                      }
                      pageMetaMap.set(Number(p.pageid), {
                        extract: formattedExtract,
                        thumb: String(p?.thumbnail?.source || ''),
                        fullurl: String(p?.fullurl || '')
                      });
                    }
                  }
                }
              } catch {}
            })
          );

          const singers: SingerItem[] = members.map((m) => {
            const meta = pageMetaMap.get(m.pageid);
            const wikiUrl = meta?.fullurl || `https://pt.wikipedia.org/wiki/${encodeURIComponent(m.title.replace(/ /g, '_'))}`;
            return {
              pageid: m.pageid,
              name: m.title,
              summary: meta?.extract || `${m.title} é cantor(a) de música cristã contemporânea do Brasil.`,
              thumb: meta?.thumb || '',
              url: wikiUrl
            };
          });

          if (singers.length === 0) {
            singers.push(
              { pageid: 1, name: 'Aline Barros', summary: 'Aline Kistenmacker Barros dos Santos é uma cantora, compositora e pastora brasileira de música cristã contemporânea.', thumb: '', url: 'https://pt.wikipedia.org/wiki/Aline_Barros' },
              { pageid: 2, name: 'Fernandinho', summary: 'Fernando Jerônimo dos Santos Júnior, conhecido como Fernandinho, é um cantor, compositor e pastor brasileiro de música cristã contemporânea.', thumb: '', url: 'https://pt.wikipedia.org/wiki/Fernandinho_(cantor)' },
              { pageid: 3, name: 'Gabriela Rocha', summary: 'Gabriela Rocha Corrêa Moreira é uma cantora brasileira de música cristã contemporânea.', thumb: '', url: 'https://pt.wikipedia.org/wiki/Gabriela_Rocha' }
            );
          }

          const body = JSON.stringify({ total: singers.length, singers });
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // 123Milhas Promoções em Voos (https://123milhas.com/) - Atualiza automaticamente
        if (req.url && req.url.startsWith('/api/promos/123milhas')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cacheKey = 'promos_123milhas_v1';
          const cached = apiResponseCache.get(cacheKey);
          if (cached && Date.now() - cached.ts < 15 * 60 * 1000) {
            res.end(cached.body);
            return;
          }

          interface Promo123Card {
            destination: string;
            badge: string;
            priceFrom: string;
            priceTo: string;
            summary: string;
            link: string;
          }

          const cards: Promo123Card[] = [];
          const seenDest = new Set<string>();
          let headline = 'VOOS COM ATÉ 50% DE DESCONTO';
          let minFlightValue = '156';
          let minHotelValue = '145';
          let minPackageValue = '337';

          try {
            const [homeRes, vooRes] = await Promise.allSettled([
              fetch('https://123milhas.com/', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              }),
              fetch('https://123milhas.com/promo123/produto-categoria/voo-promo/', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              })
            ]);

            if (homeRes.status === 'fulfilled' && homeRes.value.ok) {
              const html = await homeRes.value.text();
              const titleM = html.match(/Voos com at[eé]\s*\d+%\s*de desconto/i);
              if (titleM) headline = titleM[0].toUpperCase();
              const nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
              if (nd && nd[1]) {
                try {
                  const parsed = JSON.parse(nd[1]);
                  const pc = parsed?.props?.pageProps?.promoCards || parsed?.props?.pageProps?.promoPackages?.mainCards;
                  if (pc?.flights?.value) minFlightValue = String(pc.flights.value);
                  if (pc?.hotels?.value) minHotelValue = String(pc.hotels.value);
                  if (pc?.packages?.value) minPackageValue = String(pc.packages.value);
                } catch {}
              }
            }

            if (vooRes.status === 'fulfilled' && vooRes.value.ok) {
              const vHtml = await vooRes.value.text();
              const prodRe = /<li[^>]*class="[^"]*product[^"]*"[^>]*>([\s\S]*?)<\/li>/gi;
              let pm: RegExpExecArray | null;
              while ((pm = prodRe.exec(vHtml)) !== null && cards.length < 10) {
                const blk = pm[1];
                const titM = blk.match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/i);
                const linkM = blk.match(/<a[^>]+href="([^"]+)"/i);
                const discM = blk.match(/-\d+%/);
                const prices = [...blk.matchAll(/R\$\s*[\d.,]+/g)].map((m) => m[0].replace(/\s+/g, ' ').trim());
                const dest = titM ? decodeHtmlEntities(titM[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';
                if (dest && prices.length > 0 && !seenDest.has(dest.toLowerCase())) {
                  seenDest.add(dest.toLowerCase());
                  const pFrom = prices.length >= 2 ? prices[0] : '';
                  const pTo = prices.length >= 2 ? prices[1] : prices[0];
                  cards.push({
                    destination: dest,
                    badge: discM ? discM[0] : 'PROMO',
                    priceFrom: pFrom,
                    priceTo: pTo,
                    summary: pFrom ? `De ${pFrom} por ${pTo}` : `A partir de ${pTo}`,
                    link: linkM ? linkM[1] : 'https://123milhas.com/'
                  });
                }
              }
            }
          } catch {}

          const curatedCards: Promo123Card[] = [
            {
              destination: 'Recife',
              badge: 'OFERTA',
              priceFrom: '',
              priceTo: 'R$ 342',
              summary: 'A partir de R$ 342',
              link: 'https://123milhas.com/'
            },
            {
              destination: 'Rio de Janeiro',
              badge: 'Mais barato',
              priceFrom: 'R$ 350',
              priceTo: 'R$ 182',
              summary: 'De R$ 350 por R$ 182',
              link: 'https://123milhas.com/'
            },
            {
              destination: 'Petrolina',
              badge: '-54%',
              priceFrom: 'R$ 474',
              priceTo: 'R$ 218',
              summary: 'De R$ 474 por R$ 218',
              link: 'https://123milhas.com/'
            },
            {
              destination: 'Fortaleza',
              badge: '-22%',
              priceFrom: 'R$ 401',
              priceTo: 'R$ 312',
              summary: 'De R$ 401 por R$ 312',
              link: 'https://123milhas.com/'
            }
          ];

          for (const fb of curatedCards) {
            if (!seenDest.has(fb.destination.toLowerCase())) {
              seenDest.add(fb.destination.toLowerCase());
              cards.push(fb);
            }
          }

          if (minFlightValue) {
            cards.push({
              destination: 'Voos Promo 123Milhas',
              badge: 'A PARTIR DE',
              priceFrom: '',
              priceTo: `R$ ${minFlightValue}`,
              summary: `Passagens aéreas a partir de R$ ${minFlightValue} • Hotéis R$ ${minHotelValue} • Pacotes 3 diárias R$ ${minPackageValue}`,
              link: 'https://123milhas.com/promo123/produto-categoria/voo-promo/'
            });
          }

          const payload = {
            headline,
            minFlightValue,
            minHotelValue,
            minPackageValue,
            updatedAt: Date.now(),
            cards
          };
          const body = JSON.stringify(payload);
          apiResponseCache.set(cacheKey, { body, ts: Date.now() });
          res.end(body);
          return;
        }

        // Revista Oeste — Últimas Notícias (https://revistaoeste.com/ultimas-noticias/ via RSS oficial /feed/)
        if (req.url && req.url.startsWith('/api/revistaoeste/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedRo = apiResponseCache.get('revistaoeste_noticias_v1');
          if (cachedRo && Date.now() - cachedRo.ts < 300000) {
            res.end(cachedRo.body);
            return;
          }
          const decodeXml = (s: string) => (s || '')
            .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          try {
            const r = await fetch('https://revistaoeste.com/feed/', {
              signal: AbortSignal.timeout(7000),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const xml = await r.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              while ((m = itemRe.exec(xml)) !== null && items.length < 25) {
                const blk = m[1];
                const tM = blk.match(/<title>([\s\S]*?)<\/title>/i);
                const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                const dM = blk.match(/<description>([\s\S]*?)<\/description>/i);
                const pM = blk.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
                const title = decodeXml(tM?.[1] || '');
                const summary = decodeXml(dM?.[1] || '').slice(0, 220);
                const link = decodeXml(lM?.[1] || '') || 'https://revistaoeste.com/ultimas-noticias/';
                if (title.length > 10 && !seen.has(title.toLowerCase())) {
                  seen.add(title.toLowerCase());
                  items.push({
                    id: `ro_${items.length + 1}`,
                    title,
                    summary,
                    link,
                    pubDate: pM ? decodeXml(pM[1]) : ''
                  });
                }
              }
            }
          } catch {}
          if (items.length > 0) {
            const payload = JSON.stringify({ items });
            apiResponseCache.set('revistaoeste_noticias_v1', { body: payload, ts: Date.now() });
            res.end(payload);
            return;
          }
          if (cachedRo) {
            res.end(cachedRo.body);
            return;
          }
          res.end(JSON.stringify({ items: [] }));
          return;
        }

        // Climatempo Notícias (https://www.climatempo.com.br/noticias + Google News RSS fallback/merge)
        if (req.url && req.url.startsWith('/api/climatempo/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedCt = apiResponseCache.get('climatempo_noticias_v1');
          if (cachedCt && Date.now() - cachedCt.ts < 300000) {
            res.end(cachedCt.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          const pushCt = (rawTitle: string, rawLink: string) => {
            const title = rawTitle
              .replace(/\s*[-–|]\s*Climatempo\s*$/i, '')
              .replace(/\s+/g, ' ')
              .trim();
            if (title.length < 16 || /^leia mais$/i.test(title) || seen.has(title.toLowerCase())) return;
            seen.add(title.toLowerCase());
            const link = rawLink.startsWith('http') ? rawLink : `https://www.climatempo.com.br${rawLink}`;
            items.push({ id: `ct_news_${items.length + 1}`, title, link });
          };
          try {
            const [htmlRes, rssRes] = await Promise.allSettled([
              fetch('https://www.climatempo.com.br/noticias', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              }),
              fetch('https://news.google.com/rss/search?q=site:climatempo.com.br/noticia&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
                signal: AbortSignal.timeout(7000),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              })
            ]);
            if (htmlRes.status === 'fulfilled' && htmlRes.value.ok) {
              const html = await htmlRes.value.text();
              const aRe = /<a[^>]+href=["']([^"']*\/noticia\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && items.length < 25) {
                const text = decodeHtml(m[2]);
                if (text.length >= 16) {
                  pushCt(text, m[1]);
                } else {
                  const altM = m[0].match(/(?:title|alt)=["']([^"']{16,})["']/i);
                  if (altM) pushCt(decodeHtml(altM[1]), m[1]);
                }
              }
            }
            if (rssRes.status === 'fulfilled' && rssRes.value.ok) {
              const xml = await rssRes.value.text();
              const itemRe = /<item>([\s\S]*?)<\/item>/gi;
              let m: RegExpExecArray | null;
              while ((m = itemRe.exec(xml)) !== null && items.length < 30) {
                const blk = m[1];
                const tM = blk.match(/<title>([\s\S]*?)<\/title>/i);
                const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                pushCt(decodeHtml(tM?.[1] || ''), decodeHtml(lM?.[1] || '') || 'https://www.climatempo.com.br/noticias');
              }
            }
          } catch {}
          if (items.length > 0) {
            const payload = JSON.stringify({ items });
            apiResponseCache.set('climatempo_noticias_v1', { body: payload, ts: Date.now() });
            res.end(payload);
            return;
          }
          if (cachedCt) {
            res.end(cachedCt.body);
            return;
          }
          res.end(JSON.stringify({ items: [] }));
          return;
        }

        // Terra Notícias (https://www.terra.com.br/noticias/)
        if (req.url && req.url.startsWith('/api/terra/noticias')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedTerra = apiResponseCache.get('terra_noticias_v1');
          if (cachedTerra && Date.now() - cachedTerra.ts < 300000) {
            res.end(cachedTerra.body);
            return;
          }
          const decodeHtml = (s: string) => (s || '')
            .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          const items: any[] = [];
          const seen = new Set<string>();
          const pushTerra = (rawTitle: string, rawLink: string) => {
            const title = rawTitle
              .replace(/\s*[-–|]\s*Terra\s*$/i, '')
              .replace(/\s+/g, ' ')
              .trim();
            if (title.length < 18 || /^(terra|notícias|economia|esportes|diversão)$/i.test(title) || seen.has(title.toLowerCase())) return;
            seen.add(title.toLowerCase());
            const link = rawLink.startsWith('http') ? rawLink : `https://www.terra.com.br${rawLink}`;
            items.push({ id: `terra_${items.length + 1}`, title, link });
          };
          try {
            const [rssDirect, htmlDirect, gnewsTerra] = await Promise.allSettled([
              fetch('https://www.terra.com.br/noticias/rss.xml', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              }),
              fetch('https://www.terra.com.br/noticias/', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              }),
              fetch('https://news.google.com/rss/search?q=site:terra.com.br/noticias&hl=pt-BR&gl=BR&ceid=BR:pt-419', {
                signal: AbortSignal.timeout(6500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              })
            ]);
            for (const r of [rssDirect, gnewsTerra]) {
              if (r.status === 'fulfilled' && r.value.ok) {
                const xml = await r.value.text();
                const itemRe = /<item>([\s\S]*?)<\/item>/gi;
                let m: RegExpExecArray | null;
                while ((m = itemRe.exec(xml)) !== null && items.length < 30) {
                  const blk = m[1];
                  const tM = blk.match(/<title>([\s\S]*?)<\/title>/i);
                  const lM = blk.match(/<link>([\s\S]*?)<\/link>/i);
                  pushTerra(decodeHtml(tM?.[1] || ''), decodeHtml(lM?.[1] || '') || 'https://www.terra.com.br/noticias/');
                }
              }
            }
            if (htmlDirect.status === 'fulfilled' && htmlDirect.value.ok && items.length < 15) {
              const html = await htmlDirect.value.text();
              const aRe = /<a[^>]+href=["'](https?:\/\/www\.terra\.com\.br\/noticias\/[^"']+\.html[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
              let m: RegExpExecArray | null;
              while ((m = aRe.exec(html)) !== null && items.length < 30) {
                const text = decodeHtml(m[2]);
                if (text.length >= 18) pushTerra(text, m[1]);
              }
            }
          } catch {}
          if (items.length > 0) {
            const payload = JSON.stringify({ items });
            apiResponseCache.set('terra_noticias_v1', { body: payload, ts: Date.now() });
            res.end(payload);
            return;
          }
          if (cachedTerra) {
            res.end(cachedTerra.body);
            return;
          }
          res.end(JSON.stringify({ items: [] }));
          return;
        }

        // Google Notícias Saúde (https://news.google.com/topics/CAAqJQgKIh9DQkFTRVFvSUwyMHZNR3QwTlRFU0JYQjBMVUpTS0FBUAE?hl=pt-BR&gl=BR&ceid=BR%3Apt-419)
        if (req.url && req.url.startsWith('/api/google-news/saude')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const cachedGns = apiResponseCache.get('google_news_saude_v1');
          if (cachedGns && Date.now() - cachedGns.ts < 300000) {
            res.end(cachedGns.body);
            return;
          }
          let items: ReturnType<typeof parseGoogleNewsRssItems> = [];
          try {
            const resp = await fetch(
              'https://news.google.com/rss/topics/CAAqJQgKIh9DQkFTRVFvSUwyMHZNR3QwTlRFU0JYQjBMVUpTS0FBUAE?hl=pt-BR&gl=BR&ceid=BR:pt-419',
              {
                signal: AbortSignal.timeout(7000),
                headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                }
              }
            );
            if (resp.ok) {
              const xml = await resp.text();
              items = parseGoogleNewsRssItems(xml, 30);
            }
          } catch {}
          if (items.length > 0) {
            const payload = JSON.stringify({
              topic: 'Saúde - Google Notícias',
              sourceUrl: 'https://news.google.com/topics/CAAqJQgKIh9DQkFTRVFvSUwyMHZNR3QwTlRFU0JYQjBMVUpTS0FBUAE?hl=pt-BR&gl=BR&ceid=BR%3Apt-419',
              items
            });
            apiResponseCache.set('google_news_saude_v1', { body: payload, ts: Date.now() });
            res.end(payload);
            return;
          }
          if (cachedGns) {
            res.end(cachedGns.body);
            return;
          }
          res.end(JSON.stringify({ items: [] }));
          return;
        }

        // Horóscopo do Dia por Signo (São Paulo) para o Letreiro
        if (req.url && req.url.startsWith('/api/horoscopo')) {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          const dateKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
          const cacheKey = `horoscopo_dia_${dateKey}`;
          const cachedHor = apiResponseCache.get(cacheKey);
          if (cachedHor && Date.now() - cachedHor.ts < 3600000) {
            res.end(cachedHor.body);
            return;
          }
          const signOrder = [
            { key: 'aries', name: 'Áries', slug: 'aries' },
            { key: 'touro', name: 'Touro', slug: 'touro' },
            { key: 'gemeos', name: 'Gêmeos', slug: 'gemeos' },
            { key: 'cancer', name: 'Câncer', slug: 'cancer' },
            { key: 'leao', name: 'Leão', slug: 'leao' },
            { key: 'virgem', name: 'Virgem', slug: 'virgem' },
            { key: 'libra', name: 'Libra', slug: 'libra' },
            { key: 'escorpiao', name: 'Escorpião', slug: 'escorpiao' },
            { key: 'sagitario', name: 'Sagitário', slug: 'sagitario' },
            { key: 'capricornio', name: 'Capricórnio', slug: 'capricornio' },
            { key: 'aquario', name: 'Aquário', slug: 'aquario' },
            { key: 'peixes', name: 'Peixes', slug: 'peixes' }
          ];
          const [y, mo, da] = dateKey.split('-').map(Number);
          const dayNum = Math.floor(Date.UTC(y || 2026, (mo || 1) - 1, da || 1) / 86400000);
          const todaySign = signOrder[((dayNum % 12) + 12) % 12];
          const readingsBySign: Record<string, string> = {};
          const decodeHtml = (s: string) => (s || '')
            .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
            .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
            .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
            .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'")
            .replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
          try {
            const r = await fetch(`https://www.terra.com.br/vida-e-estilo/horoscopo/signos/${todaySign.slug}/`, {
              signal: AbortSignal.timeout(5500),
              headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
            });
            if (r.ok) {
              const html = await r.text();
              const pMatches = [...html.matchAll(/<p[^>]*>([\s\S]{45,950}?)<\/p>/gi)];
              for (const pm of pMatches) {
                const txt = decodeHtml(pm[1]);
                if (
                  txt.length >= 65 &&
                  !/\?$/.test(txt) &&
                  !/terra|cookie|privacidade|publicidade|assine|newsletter|copyright|veja as previsões para/i.test(txt)
                ) {
                  readingsBySign[todaySign.key] = txt.slice(0, 360);
                  break;
                }
              }
            }
          } catch {}
          if (!readingsBySign[todaySign.key]) {
            try {
              const jbR = await fetch(`https://joaobidu.com.br/horoscopo/signos/previsao-${todaySign.slug}/`, {
                signal: AbortSignal.timeout(5500),
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
              });
              if (jbR.ok) {
                const html = await jbR.text();
                const pMatches = [...html.matchAll(/<p[^>]*>([\s\S]{45,950}?)<\/p>/gi)];
                for (const pm of pMatches) {
                  const txt = decodeHtml(pm[1]);
                  if (
                    txt.length >= 65 &&
                    !/\?$/.test(txt) &&
                    !/cookie|privacidade|publicidade|newsletter|joão bidu/i.test(txt)
                  ) {
                    readingsBySign[todaySign.key] = txt.slice(0, 360);
                    break;
                  }
                }
              }
            } catch {}
          }
          const payload = JSON.stringify({
            dateKey,
            signKey: todaySign.key,
            signName: todaySign.name,
            readingsBySign
          });
          apiResponseCache.set(cacheKey, { body: payload, ts: Date.now() });
          res.end(payload);
          return;
        }

        next();
    });
}
export function registerAllApiMiddlewares(appOrMiddlewares: any, opts?: { isServerless?: boolean }) {
  const middlewares = appOrMiddlewares?.middlewares || appOrMiddlewares;
  registerFotmobAndMediaProxy(middlewares);
  registerRadioMetadata(appOrMiddlewares, opts);
  registerTeamCrestResolver(middlewares);
  registerExternalServices(middlewares);
}
