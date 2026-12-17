export interface LedDisplayItem {
  phase: 'toca_tudo_lider' | 'tocando' | 'saudacao' | 'hora_certa';
  label: string;
  text: string;
}

export function getSaoPauloDateParts(now: Date = new Date()): { year: number; month: number; day: number } {
  try {
    const formatted = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
    const [yStr, mStr, dStr] = formatted.split('-');
    const year = parseInt(yStr, 10);
    const month = parseInt(mStr, 10);
    const day = parseInt(dStr, 10);
    if (!Number.isNaN(year) && !Number.isNaN(month) && !Number.isNaN(day)) {
      return { year, month, day };
    }
  } catch {}
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function getSaoPauloHourMinute(now: Date = new Date()): { hour: number; minute: number; hhmm: string } {
  try {
    const formatted = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(now);
    const match = formatted.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      const parsedHour = parseInt(match[1], 10);
      const hour = parsedHour === 24 ? 0 : parsedHour;
      const minute = parseInt(match[2], 10);
      if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
        const hhmm = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
        return { hour, minute, hhmm };
      }
    }
  } catch {}
  const hour = now.getHours();
  const minute = now.getMinutes();
  return {
    hour,
    minute,
    hhmm: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
  };
}

export function getLedGreetingByHour(hour: number, phraseIndex: number = 0): { greeting: string; phrase: string } {
  const h = ((Math.floor(Number.isFinite(hour) ? hour : 0) % 24) + 24) % 24;
  let greeting = 'BOA MADRUGADA!';
  let phrases: string[] = [
    'A Rádio Brasil Líder deseja para você uma ótima madrugada!',
    'Seguimos 24 horas ao vivo com você na Rádio Brasil Líder FM!',
    'Na madrugada, a melhor seleção musical toca na Rádio Brasil Líder!',
  ];
  if (h >= 5 && h < 12) {
    greeting = 'BOM DIA!';
    phrases = [
      'A Rádio Brasil Líder deseja para você uma ótima manhã!',
      'Comece a sua manhã com os maiores sucessos na Rádio Brasil Líder FM!',
      'Que a sua manhã seja produtiva e cheia de alegria na Rádio Brasil Líder!',
    ];
  } else if (h >= 12 && h < 18) {
    greeting = 'BOA TARDE!';
    phrases = [
      'A Rádio Brasil Líder deseja para você uma ótima tarde!',
      'Música boa e informação ao vivo na Rádio Brasil Líder FM!',
      'Aproveite a sua tarde na melhor companhia da Rádio Brasil Líder!',
    ];
  } else if (h >= 18 && h < 24) {
    greeting = 'BOA NOITE!';
    phrases = [
      'A Rádio Brasil Líder deseja para você uma ótima noite!',
      'Relaxe e curta grandes sucessos na Rádio Brasil Líder FM!',
      'Sua noite com os maiores clássicos e notícias na Rádio Brasil Líder!',
    ];
  }
  const safeIdx = ((Math.floor(Number.isFinite(phraseIndex) ? phraseIndex : 0) % phrases.length) + phrases.length) % phrases.length;
  return { greeting, phrase: phrases[safeIdx] };
}

export function getSantaChristmasBubbleText(now: Date = new Date()): string {
  const { year, month, day } = getSaoPauloDateParts(now);
  if (month === 12 && day === 25) {
    return 'Feliz Natal!';
  }
  if (month === 12 && day > 25) {
    return 'Feliz Natal e Próspero Ano Novo!';
  }
  const todayUtc = Date.UTC(year, month - 1, day);
  const christmasUtc = Date.UTC(year, 11, 25);
  const daysRemaining = Math.max(1, Math.round((christmasUtc - todayUtc) / 86400000));
  if (daysRemaining === 1) {
    return 'Falta 1 dia para o Natal!';
  }
  return `Faltam ${daysRemaining} dias para o Natal!`;
}

export function computeHourlySingerIndex(nowMs: number, totalSingers: number): number {
  if (!Number.isFinite(totalSingers) || totalSingers <= 0) return 0;
  const safeTotal = Math.floor(totalSingers);
  if (!Number.isFinite(nowMs) || nowMs < 0) {
    return 0;
  }
  const hourSlot = Math.floor(nowMs / (60 * 60 * 1000));
  return hourSlot % safeTotal;
}

export function shouldKeepMatchWithScorers(opts: {
  homeScore: number;
  awayScore: number;
  confirmedGoalScorersCount: number;
  hasDetailsFetched: boolean;
  isRecentLiveGoal?: boolean;
}): boolean {
  const totalGoals = Math.max(0, Number(opts.homeScore || 0)) + Math.max(0, Number(opts.awayScore || 0));
  if (totalGoals <= 0) return true;
  if (!opts.hasDetailsFetched) return true;
  if (opts.isRecentLiveGoal) return true;
  return Number(opts.confirmedGoalScorersCount || 0) > 0;
}

export function sanitizeSingleGoalScorerName(rawScorer: string | null | undefined): string {
  let s = String(rawScorer || '').trim();
  if (!s) return '';
  // Se vier múltiplos nomes separados por delimitadores, pega apenas o último (o autor do gol naquele momento)
  for (const sep of [',', '•', '|', ';', ' / ']) {
    if (s.includes(sep)) {
      const parts = s.split(sep).map((p) => p.trim()).filter(Boolean);
      if (parts.length > 0) {
        s = parts[parts.length - 1];
      }
    }
  }
  s = s
    .replace(/[⚽🟨🟥✖]/g, ' ')
    .replace(/\s*\(?\d{1,3}(?:\+\d{1,2})?['′]\)?\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

const INITIAL_TOKEN_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ]\.?$/;
const SURNAME_PARTICLE_REGEX = /^(?:da|de|do|dos|das|di|du|del|della|el|al|van|von|mc|mac|st\.?)$/i;

export function cleanScorerPlayerNameOnly(rawName: string): string {
  let text = String(rawName || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^(Gol|Goal|GOL)\s*[-:]?\s*/i, '').replace(/\s*\(Gol\)/i, '').trim();
  let extraTag = '';
  if (/\((?:contra|og|gc|c|own\s*goal)\)/i.test(text) || /\b(?:gol\s+contra|own\s+goal)\b/i.test(text)) {
    extraTag = ' (contra)';
  } else if (text.toLowerCase().includes('(pênalti)') || text.toLowerCase().includes('(penalti)')) {
    extraTag = ' (pênalti)';
  }
  text = text
    .replace(/\s*\((?:pênalti|penalti|contra|og|gc|c|own\s*goal)\)/gi, '')
    .replace(/\b(?:gol\s+contra|own\s+goal)\b/gi, '')
    .trim();
  text = text.replace(/(?:[12]°\s*T\s*\d*(?:['\+]+\d+)?['\+]*|\d+(?:['\+]+\d+)?['\+]*)/gi, ' ').replace(/\s+/g, ' ').trim();
  text = text.replace(/^[,;:\-–—\s]+|[,;:\-–—\s]+$/g, '').trim();

  let words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 2 && words.length % 2 === 0) {
    const half = words.length / 2;
    const part1 = words.slice(0, half).join(' ').toLowerCase();
    const part2 = words.slice(half).join(' ').toLowerCase();
    if (part1 === part2) {
      words = words.slice(0, half);
    }
  }
  const deduped: string[] = [];
  for (const w of words) {
    if (deduped.length === 0 || deduped[deduped.length - 1].toLowerCase() !== w.toLowerCase()) {
      deduped.push(w);
    }
  }

  const chosenTokens: string[] = [];
  for (let i = 0; i < deduped.length; i++) {
    const tok = deduped[i].replace(/^[,;:\-–—\s]+|[,;:\-–—\s]+$/g, '').trim();
    if (!tok) continue;
    chosenTokens.push(tok);
    const isInitial = INITIAL_TOKEN_REGEX.test(tok);
    const isParticle = SURNAME_PARTICLE_REGEX.test(tok);
    // Keep advancing past abbreviated initials ("M.", "D.") or surname particles ("De", "Di", "Da") until a full name token is included
    if (!isInitial && !isParticle) {
      break;
    }
  }

  const formattedName = chosenTokens
    .map((tok) => {
      if (/^[A-Za-zÀ-ÖØ-öø-ÿ]\.$/.test(tok)) {
        return tok.charAt(0).toUpperCase() + '.';
      }
      if (tok.length > 1 && tok === tok.toUpperCase()) {
        return tok.charAt(0) + tok.slice(1).toLowerCase();
      }
      return tok;
    })
    .join(' ')
    .trim();

  return (formattedName + extraTag).trim();
}

export function isValidPlayerName(name: string | null | undefined): boolean {
  if (!name) return false;
  const clean = String(name)
    .replace(/^(Gol|Goal|GOL)\s*[-:]?\s*/i, '')
    .replace(/\s*\((?:pênalti|penalti|contra|og|gc|c|own\s*goal)\)/gi, '')
    .replace(/\b(?:gol\s+contra|own\s+goal)\b/gi, '')
    .replace(/\b(?:[12]°\s*t|1t|2t|prorr|et)\b/gi, '')
    .replace(/[\d+'′\s,\(\)\-\.\:–—]+/g, '')
    .trim()
    .toLowerCase();
  if (clean.length < 2) return false;
  const forbidden = ['gol', 'goal', 'jogador', 'player', 'time', 'casa', 'fora', 'autor', 'scorer', 'desconhecido', 'undefined', 'null', 'nan', 'analisando', 'analisando o gol', 'verificando'];
  if (forbidden.includes(clean) || clean.includes('analisando') || clean.includes('verificando')) return false;
  return true;
}

export function shouldShowNbaOnHome(opts: {
  hasCompletedInitialSoccerFetch: boolean;
  hasLiveSoccer: boolean;
  hasNbaOrNflGames: boolean;
}): boolean {
  if (!opts.hasCompletedInitialSoccerFetch) return false;
  if (opts.hasLiveSoccer) return false;
  return Boolean(opts.hasNbaOrNflGames);
}

export function buildLedDisplaySequence(opts: {
  hasValidMusic: boolean;
  artist?: string;
  song?: string;
  now?: Date;
  phraseIndex?: number;
}): LedDisplayItem[] {
  const now = opts.now ?? new Date();
  const { hour, hhmm } = getSaoPauloHourMinute(now);
  const { greeting, phrase } = getLedGreetingByHour(hour, opts.phraseIndex ?? 0);

  const sequence: LedDisplayItem[] = [
    {
      phase: 'toca_tudo_lider',
      label: '',
      text: 'TOCA TUDO LÍDER',
    },
  ];
  const cleanArtist = String(opts.artist || '').trim();
  const cleanSong = String(opts.song || '').trim();
  if (opts.hasValidMusic && cleanArtist && cleanSong) {
    sequence.push({
      phase: 'tocando',
      label: 'TOCANDO AGORA:',
      text: `${cleanArtist.toUpperCase()} - ${cleanSong.toUpperCase()}`,
    });
  }
  sequence.push({
    phase: 'saudacao',
    label: greeting,
    text: phrase.toUpperCase(),
  });
  sequence.push({
    phase: 'hora_certa',
    label: 'HORA CERTA:',
    text: hhmm,
  });
  return sequence;
}
