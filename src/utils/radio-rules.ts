export interface LedDisplayItem {
  phase: 'toca_tudo_lider' | 'ouvinte_conectado' | 'tocando' | 'saudacao' | 'hora_certa';
  label: string;
  text: string;
}

export interface ZodiacSignEntry {
  key: string;
  name: string;
  glyph: string;
  accent: string;
  dailyReadings: string[];
}

export interface DailyZodiacSignInfo {
  key: string;
  name: string;
  dateKey: string;
  iconUrl: string;
  reading: string;
}

export interface HomeNbaGameCandidate {
  id?: string;
  dateIso?: string;
  dayLabel?: string;
  timeLabel?: string;
  homeName: string;
  awayName: string;
  state?: string;
  isLive?: boolean;
  isFinal?: boolean;
  isFinished?: boolean;
  [key: string]: any;
}

export const ZODIAC_SIGNS_DAILY: ZodiacSignEntry[] = [
  {
    key: 'aries',
    name: 'Áries',
    glyph: '♈',
    accent: '#ef4444',
    dailyReadings: [
      'Dia favorável para tomar iniciativa no trabalho, fechar pendências rápidas e agir com confiança.',
      'Energia alta favorece conversas diretas, projetos pessoais e novas ideias ao longo do dia.',
      'Mantenha o foco nas prioridades e evite decisões por impulso; uma boa notícia anima sua tarde.'
    ]
  },
  {
    key: 'touro',
    name: 'Touro',
    glyph: '♉',
    accent: '#22c55e',
    dailyReadings: [
      'Momento positivo para organizar as finanças, valorizar o conforto e colher frutos de sua paciência.',
      'Estabilidade emocional ajuda você a resolver assuntos práticos em casa e no trabalho com calma.',
      'Bom dia para cuidar do bem-estar, planejar compras com critério e fortalecer laços de confiança.'
    ]
  },
  {
    key: 'gemeos',
    name: 'Gêmeos',
    glyph: '♊',
    accent: '#facc15',
    dailyReadings: [
      'Comunicação em alta abre portas em contatos profissionais, recados importantes e reencontros.',
      'Curiosidade e agilidade mental ajudam a destravar tarefas e encontrar soluções criativas hoje.',
      'Converse com clareza, anote boas ideias e aproveite o clima leve para trocar informações.'
    ]
  },
  {
    key: 'cancer',
    name: 'Câncer',
    glyph: '♋',
    accent: '#38bdf8',
    dailyReadings: [
      'Sensibilidade e intuição guiam boas escolhas junto à família e no cuidado com pessoas queridas.',
      'Acolhimento e tranquilidade fazem a diferença hoje; confie no seu pressentimento antes de decidir.',
      'O lar e as amizades verdadeiras trazem boas notícias e renovam sua disposição para a semana.'
    ]
  },
  {
    key: 'leao',
    name: 'Leão',
    glyph: '♌',
    accent: '#f97316',
    dailyReadings: [
      'Seu brilho pessoal chama atenção positiva; assuma a liderança com generosidade e bom humor.',
      'Dia excelente para apresentar ideias, receber reconhecimento e espalhar entusiasmo ao redor.',
      'Criatividade em alta favorece momentos especiais no amor, nos estudos e na vida social.'
    ]
  },
  {
    key: 'virgem',
    name: 'Virgem',
    glyph: '♍',
    accent: '#10b981',
    dailyReadings: [
      'Organização e atenção aos detalhes trazem produtividade e alívio na rotina profissional.',
      'Ótimo dia para colocar papéis em ordem, cuidar da saúde e concluir tarefas pendentes.',
      'Seu senso prático encontra a resposta certa para resolver um problema antigo sem desgaste.'
    ]
  },
  {
    key: 'libra',
    name: 'Libra',
    glyph: '♎',
    accent: '#ec4899',
    dailyReadings: [
      'Diplomacia e equilíbrio facilitam acordos, parcerias harmoniosas e reconciliações sinceras.',
      'Valorize momentos de arte, boa música e conversas serenas para manter seu dia em paz.',
      'Boas conexões surgem quando você ouve os dois lados e confia no senso de justiça.'
    ]
  },
  {
    key: 'escorpiao',
    name: 'Escorpião',
    glyph: '♏',
    accent: '#a855f7',
    dailyReadings: [
      'Determinação e foco profundo ajudam você a transformar obstáculos em conquistas reais hoje.',
      'Intuição aguçada revela caminhos seguros no trabalho e fortalece vínculos de lealdade.',
      'Hora de desapegar do que não soma e investir sua energia no que realmente importa.'
    ]
  },
  {
    key: 'sagitario',
    name: 'Sagitário',
    glyph: '♐',
    accent: '#6366f1',
    dailyReadings: [
      'Otimismo contagiante abre horizontes para novos aprendizados, viagens e planos ousados.',
      'Mantenha o espírito livre e o bom humor: novidades animadoras chegam por meio de contatos.',
      'Excelente momento para ampliar conhecimentos e enxergar oportunidades além da rotina.'
    ]
  },
  {
    key: 'capricornio',
    name: 'Capricórnio',
    glyph: '♑',
    accent: '#0ea5e9',
    dailyReadings: [
      'Disciplina e constância garantem avanços concretos em metas profissionais e financeiras.',
      'Seu esforço contínuo começa a dar resultado visível; mantenha a firmeza e celebre cada passo.',
      'Planejamento estratégico traz segurança para assumir responsabilidades com tranquilidade.'
    ]
  },
  {
    key: 'aquario',
    name: 'Aquário',
    glyph: '♒',
    accent: '#06b6d4',
    dailyReadings: [
      'Ideias originais e espírito colaborativo aproximam pessoas que somam aos seus projetos.',
      'Abertura ao novo traz soluções modernas e conversas inspiradoras ao longo do dia.',
      'Amizades e projetos em grupo ganham força quando você compartilha sua visão de futuro.'
    ]
  },
  {
    key: 'peixes',
    name: 'Peixes',
    glyph: '♓',
    accent: '#14b8a6',
    dailyReadings: [
      'Inspiração, empatia e leveza fortalecem seus sonhos e trazem sintonia em momentos especiais.',
      'Ouça a voz do coração com os pés no chão: gestos gentis atraem retorno positivo hoje.',
      'Arte, música e espiritualidade renovam suas forças e trazem serenidade às escolhas do dia.'
    ]
  }
];

function buildZodiacBadgeSvgDataUri(sign: ZodiacSignEntry): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">` +
    `<defs><linearGradient id="zb" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${sign.accent}"/>` +
    `<stop offset="100%" stop-color="#0f172a"/>` +
    `</linearGradient></defs>` +
    `<circle cx="18" cy="18" r="16.5" fill="url(#zb)" stroke="#ffd700" stroke-width="2.2"/>` +
    `<text x="18" y="20" text-anchor="middle" dominant-baseline="middle" font-family="Arial, sans-serif" font-size="18" font-weight="900" fill="#ffffff">${sign.glyph}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getDailyZodiacSignInfo(
  now: Date = new Date(),
  liveReadingBySign?: Record<string, string>
): DailyZodiacSignInfo {
  const { year, month, day } = getSaoPauloDateParts(now);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);
  const signIdx = ((dayNumber % ZODIAC_SIGNS_DAILY.length) + ZODIAC_SIGNS_DAILY.length) % ZODIAC_SIGNS_DAILY.length;
  const sign = ZODIAC_SIGNS_DAILY[signIdx];
  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const liveText = liveReadingBySign?.[sign.key]?.trim();
  const fallbackIdx = Math.floor(dayNumber / ZODIAC_SIGNS_DAILY.length) % sign.dailyReadings.length;
  const reading = liveText && liveText.length >= 12 ? liveText : sign.dailyReadings[fallbackIdx];
  return {
    key: sign.key,
    name: sign.name,
    dateKey,
    iconUrl: buildZodiacBadgeSvgDataUri(sign),
    reading,
  };
}

function parseNbaGameStartTs(g: HomeNbaGameCandidate): number {
  if (g.dateIso) {
    const t = new Date(g.dateIso).getTime();
    if (!Number.isNaN(t) && t > 0) return t;
  }
  if (g.timeLabel) {
    const m = String(g.timeLabel).match(/(\d{1,2}):(\d{2})/);
    if (m) {
      return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    }
  }
  return Number.MAX_SAFE_INTEGER;
}

export function selectHomeNbaGameForDisplay<T extends HomeNbaGameCandidate>(
  games: T[],
  cursor: number = 0
): { game: T | null; index: number; total: number; ordered: T[] } {
  const valid = (Array.isArray(games) ? games : []).filter((g) => Boolean(g && g.homeName && g.awayName));
  if (valid.length === 0) {
    return { game: null, index: 0, total: 0, ordered: [] };
  }
  const ordered = [...valid].sort((a, b) => {
    const rank = (g: T) => (g.isLive || g.state === 'in' ? 0 : (g.state === 'pre' && !g.isFinal && !g.isFinished ? 1 : 2));
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    return parseNbaGameStartTs(a) - parseNbaGameStartTs(b);
  });
  const safeIdx = ((Math.floor(Number.isFinite(cursor) ? cursor : 0) % ordered.length) + ordered.length) % ordered.length;
  return {
    game: ordered[safeIdx],
    index: safeIdx,
    total: ordered.length,
    ordered,
  };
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

export function stripPermittedLiveTagsFromTitle(raw: string): string {
  return String(raw || '')
    .replace(/[\(\[\{]\s*radio\s+(?:edit|mix|version|cut|club)(?:\s+remix)?\s*[\)\]\}]/gi, ' ')
    .replace(/\bradio\s+(?:edit|mix|version|cut)\b/gi, ' ')
    .replace(/[\(\[\{]\s*(?:ao\s+vivo|live)(?:\s+(?:em|no|na|in|at)\s+[^)\]\}]*)?\s*[\)\]\}]/gi, ' ')
    .replace(/(?:\s*[-–|/:]?\s*\b(?:ao\s+vivo|live)\b)+$/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isGenericAoVivoPlaceholder(artist: string, song: string): boolean {
  const normSide = (v: string) =>
    String(v || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const a = normSide(artist);
  const s = normSide(song);
  const genericSet = new Set([
    'ao vivo',
    'ao vivo 24h',
    'ao vivo 24 horas',
    'programacao ao vivo',
    'transmissao ao vivo',
    'no ar ao vivo',
    'live'
  ]);
  if (genericSet.has(a) || genericSet.has(s)) return true;
  if (!normSide(stripPermittedLiveTagsFromTitle(song))) return true;
  return false;
}

export function splitCastHostArtistSong(rawTitle: string): { artist: string; song: string } | null {
  const cleanRaw = String(rawTitle || '')
    .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleanRaw || cleanRaw.length < 5) return null;
  const sepMatch = cleanRaw.match(/^(.+?)\s+[-–—]\s+(.+?)$/) || cleanRaw.match(/^(.+?)[–—](.+?)$/);
  if (!sepMatch) return null;
  const artist = sepMatch[1].trim();
  const song = sepMatch[2].trim();
  if (!artist || !song) return null;
  return { artist, song };
}

export function buildLedDisplaySequence(opts: {
  hasValidMusic: boolean;
  artist?: string;
  song?: string;
  program?: string;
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
    {
      phase: 'ouvinte_conectado',
      label: '',
      text: 'MAIS UM OUVINTE CONECTADO! SEJA BEM-VINDO!',
    },
  ];
  const cleanArtist = String(opts.artist || '').trim();
  const cleanSong = String(opts.song || '').trim();
  const cleanProgram = String(opts.program || '').trim();
  const progUpper = cleanProgram.toUpperCase();
  const isDistinctProgram =
    Boolean(cleanProgram) &&
    progUpper !== 'TOCA TUDO LÍDER' &&
    progUpper !== 'TOCA TUDO LIDER' &&
    progUpper !== 'BRASIL LÍDER FM' &&
    progUpper !== 'BRASIL LIDER FM' &&
    !progUpper.includes('CARREGANDO') &&
    !progUpper.includes('CONECTANDO');

  if (opts.hasValidMusic && cleanArtist && cleanSong) {
    sequence.push({
      phase: 'tocando',
      label: 'TOCANDO AGORA:',
      text: `${cleanArtist.toUpperCase()} - ${cleanSong.toUpperCase()}`,
    });
  } else if (isDistinctProgram) {
    sequence.push({
      phase: 'tocando',
      label: 'TOCANDO AGORA:',
      text: progUpper,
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

export interface GoogleNewsRssItem {
  id: string;
  title: string;
  source: string;
  link: string;
  pubDate: string;
}

export function decodeHtmlEntities(raw: string): string {
  return String(raw || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rsquo;/gi, '’')
    .replace(/&hellip;/gi, '…')
    .replace(/&aacute;/g, 'á').replace(/&Aacute;/g, 'Á')
    .replace(/&agrave;/g, 'à').replace(/&Agrave;/g, 'À')
    .replace(/&acirc;/g, 'â').replace(/&Acirc;/g, 'Â')
    .replace(/&atilde;/g, 'ã').replace(/&Atilde;/g, 'Ã')
    .replace(/&eacute;/g, 'é').replace(/&Eacute;/g, 'É')
    .replace(/&ecirc;/g, 'ê').replace(/&Ecirc;/g, 'Ê')
    .replace(/&iacute;/g, 'í').replace(/&Iacute;/g, 'Í')
    .replace(/&oacute;/g, 'ó').replace(/&Oacute;/g, 'Ó')
    .replace(/&ocirc;/g, 'ô').replace(/&Ocirc;/g, 'Ô')
    .replace(/&otilde;/g, 'õ').replace(/&Otilde;/g, 'Õ')
    .replace(/&uacute;/g, 'ú').replace(/&Uacute;/g, 'Ú')
    .replace(/&ccedil;/g, 'ç').replace(/&Ccedil;/g, 'Ç')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseGoogleNewsRssItems(xml: string, maxItems: number = 30): GoogleNewsRssItem[] {
  const safeMax = Math.max(1, Math.min(100, Math.floor(maxItems || 30)));
  const items: GoogleNewsRssItem[] = [];
  const seen = new Set<string>();
  const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match: RegExpExecArray | null;

  while ((match = itemRe.exec(String(xml || ''))) !== null && items.length < safeMax) {
    const block = match[1];
    const titleRaw = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '';
    const linkRaw = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1] || '';
    const pubDateRaw = block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] || '';
    const sourceRaw = block.match(/<source\b[^>]*>([\s\S]*?)<\/source>/i)?.[1] || '';

    let title = decodeHtmlEntities(titleRaw);
    let source = decodeHtmlEntities(sourceRaw);

    if (source) {
      const escapedSource = source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const suffixRe = new RegExp(`\\s*[-–—|]\\s*${escapedSource}\\s*$`, 'i');
      title = title.replace(suffixRe, '').trim();
    } else {
      const trailingMatch = title.match(/^(.{18,}?)\s+[-–—]\s+([^-–—]{2,45})$/);
      if (trailingMatch) {
        title = trailingMatch[1].trim();
        source = trailingMatch[2].trim();
      }
    }

    if (title.length < 15) continue;
    const dedupeKey = title.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const decodedLink = decodeHtmlEntities(linkRaw);
    const link = /^https?:\/\//i.test(decodedLink) ? decodedLink : '';

    items.push({
      id: `gnews_saude_${items.length + 1}`,
      title,
      source: source || 'Google Notícias',
      link,
      pubDate: decodeHtmlEntities(pubDateRaw),
    });
  }

  return items;
}

