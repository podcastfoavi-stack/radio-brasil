import {
  bancoDeMusicas3,
  top3Generos,
  curiosidadesFutebol,
  curiosidadesDoDiaCompletas,
  dicasDeLivros,
  dicasSaude,
  efemeridesData,
  aniversariantesData,
  frasesDoDia,
  mapLigasNomes,
  mapSlugToLeagueName,
  placarDeFutebolCustomLeagues,
  TEAM_SHIELDS_MAP,
  PODCASTS_ITEMS,
  ESTACOES_ANO_DATA,
  SAUDE_MODA_ESTILO_DATA,
  GENEROS_MUSICAIS_HISTORIA_DATA,
  CATALOGO_COMPLETO_FILMES_DATA,
  ESTADOS_BRASIL_ALFABETICO,
  VIAGENS_PROMOCOES_DATA,
  APOIADORES_DATA,
  ATACADAO_PROMOCOES_DATA,
  PRODUTOS_VENDAS_DATA,
  SAUDE_PREVENCAO_EXERCICIOS,
  ESTILO_E_MODA,
  BANDEIRAS_ESTADOS_BRASIL,
  SINOPSE_DESTAQUES_TICKER,
  CLASSICOS_DESENHOS_DATA,
  ETIQUETA_SOCIAL_DATA,
  CLICKBUS_PROMOCOES_DATA,
  GRADE_PROGRAMACAO_HORARIOS,
  PETLOVE_DICAS_BEM_ESTAR,
  REDECANAIS_30MIN_DESTAQUES,
  getDestaqueRedeCanaisAtual,
  GUIA_DOS_CURIOSOS_DATA,
  getReceitaTudoGostosoAtual,
  REDETOONS_CATALOGO_DATA,
  PRESENTE_DIARIO_MENSAGENS,
  getPresenteDiarioDoDia,
  BIBLIOTECA_PREGADOR_ESBOCOS,
  getBibliotecaPregadorEsbocoAtual,
  CETSP_TRANSITO_DADOS,
  SAIMO_TV_ITEMS,
  getSaimoTvItemAtual,
  GOOGLE_NEWS_HEADLINES,
  ECOVIAS_NOTICIAS_ITEMS,
  SSP_SP_NOTICIAS_ITEMS,
  BLOOMBERG_LINEA_ITEMS,
  AGRO_NOTICIAS_ITEMS,
  OMELETE_CINEMA_ITEMS,
  AVIACAO_VIAGENS_ITEMS,
  GAZETA_DO_POVO_ITEMS
} from './radio-data.ts';
import {
  decodificarEntidades,
  entretenimentoFeeds,
  fetchAllStatesWeather,
  getInitialWeatherByRegion,
  fallbackNoticiasPortais,
  fallbackNoticiasFutebol,
  fallbackNoticiasEntretenimento,
  fallbackNoticiasPodcast,
  futebolFeeds,
  mainFeeds,
  podcastFeeds,
  politicaFeeds
} from './radio-feeds.ts';
import {
  getSantaChristmasBubbleText,
  computeHourlySingerIndex,
  sanitizeSingleGoalScorerName,
  shouldShowNbaOnHome,
  buildLedDisplaySequence,
  shouldKeepMatchWithScorers,
  cleanScorerPlayerNameOnly,
  isValidPlayerName,
  selectHomeNbaGameForDisplay,
  isGenericAoVivoPlaceholder,
  stripPermittedLiveTagsFromTitle,
  splitCastHostArtistSong,
  getDailyZodiacSignInfo
} from './utils/radio-rules.ts';

export type TickerTopicFilter =
  | 'all'
  | 'clima'
  | 'estacao_ano'
  | 'espn'
  | 'espn_nba'
  | 'espn_nfl'
  | 'espn_mma'
  | 'lance'
  | 'dazn'
  | 'onefootball'
  | 'ogol_noticias'
  | 'ogol_transfers'
  | 'sbt_sports'
  | 'natgeo_mundo_animal'
  | 'snb_turismo'
  | 'snb_kids'
  | 'snb_boas_acoes'
  | 'brasil_paralelo'
  | 'canal_rural_noticias'
  | 'canal_rural_cotacoes'
  | 'noticias_tv'
  | 'noticias_tv_series'
  | 'noticias_tv_celebridades'
  | 'noticias_tv_televisao'
  | 'oplanetatv_noticias'
  | 'oplanetatv_bastidores'
  | 'otempo_ultimas'
  | 'otempo_sports'
  | 'bbc_brasil'
  | 'camara_noticias'
  | 'poder360'
  | 'educamais_biologia'
  | 'todamateria_biologia'
  | 'gov_saude'
  | 'exame'
  | 'gazeta_povo'
  | 'agencia_brasil'
  | 'radiogov'
  | 'brasil61'
  | 'agenciasp'
  | 'soledade'
  | 'correio24h'
  | 'radio2'
  | 'cetsp'
  | 'artesp'
  | 'ecovias'
  | 'brasil_caminhoneiro'
  | 'penaestrada'
  | 'mobilidade_sampa'
  | 'petlove_noticias'
  | 'podcast'
  | 'palcomp3_gospel'
  | 'suno_hits'
  | 'wgospel_oracao'
  | 'presente_diario'
  | 'biblioteca_pregador'
  | 'wgospel'
  | 'vigaristas'
  | 'curiosos'
  | 'desenhos'
  | 'receitas'
  | 'perdigao_receitas'
  | 'sadia_receitas'
  | 'sadia_produtos'
  | 'perdigao_produtos'
  | 'friboi_mais'
  | 'vagalume_news'
  | 'carros'
  | 'tv_agora'
  | 'saimo_tv'
  | 'ofertas'
  | 'cidades_aniversario'
  | 'agrolink_noticias'
  | 'paraibahub_ultimas'
  | 'policiacivilpb_noticias'
  | 'enel_noticias'
  | 'fuxicogospel_noticias'
  | 'ntgospel_noticias'
  | 'senado_noticias'
  | 'cantores_gospel'
  | 'milhas123'
  | 'goal_mercado'
  | 'revistaoeste_noticias'
  | 'climatempo_noticias'
  | 'estradas_noticias'
  | 'terra_noticias'
  | 'horoscopo_dia'
  | 'google_news_saude';

declare global {
  interface Window {
    Hls: any;
    fixedMainMatchId: any;
    mainMatchPausedForIntervalId: any;
    goalTimeout: any;
    todasAsPartidasParaBusca: any[];
    liveMatchClocks: Record<string, { baseSecs: number; lastUpdate: number }>;
    matchDetailsCache: Record<string, { details: any[]; horaInicio?: string; timestamp?: number; detailsFetched?: boolean; homeScore?: number; awayScore?: number; isFinished?: boolean; isLive?: boolean; liveClock?: string }>;
    iniciarSite: () => void;
    iniciarSiteComAbertura?: () => void;
    tocarVinhetaAbertura: () => void;
    tocarVinheta10Minutos?: () => void;
    toggleTickerPause: () => void;
    goTo: (pageId: string) => void;
    openDrawer: () => void;
    closeDrawer: () => void;
    userVoteElections: (cand: string) => void;
    filterFutebol: () => void;
    enviarPedido: (e: any) => void;
    playTop3Track: (previewUrl: string, trackId: string, rankPosition: number) => void;
    voteSong3: (id: string, val: number) => void;
    toggleRadio: () => void;
    selectPodcast: (index: number) => void;
    togglePodcast: () => void;
    nextPodcast: () => void;
    prevPodcast: () => void;
    setIndexAndamento: (i: number, ev?: any) => void;
    setIndexIntervalo: (i: number, ev?: any) => void;
    setIndexEncerrados: (i: number, ev?: any) => void;
    setIndexAgendados: (i: number, ev?: any) => void;
    testGoalPopup: (isWomens?: boolean, isSecondGoal?: boolean) => void;
    testVarPopup: (teamName?: string) => void;
    setRadioMetadata: (cantor: string, musica: string) => void;
    testIntervaloMatch: () => void;
    closeGoalPopup: () => void;
    fecharUrgentNews: () => void;
    triggerUrgentNews: () => void;
    avaliarMusica: (tipo: 'curtir' | 'descurtir') => void;
    filtrarFilmes: (termo: string) => void;
    filtrarFilmesGenero: (genero: string, btn?: HTMLElement) => void;
    abrirPlayerFilme: (url: string, title: string, embedUrl: string, sinopse?: string) => void;
    fecharPlayerFilme: () => void;
    abrirEventosPartida?: (eventId: string, ev?: any) => void;
    fecharEventosPartida?: () => void;
    filtrarEventosAba?: (aba: 'todos' | 'gols' | 'cartoes') => void;
    filtrarTvGuide?: (canal: string, btn?: HTMLElement) => void;
    toggleAudioComentario?: (matchId: string, homeName: string, awayName: string) => void;
    togglePlayPauseComentarioAudio?: () => void;
    fecharComentariosAudio?: () => void;
    testarGolTvScoreboard?: () => void;
    toggleRetroCartoonSound?: () => void;
    toggleRetroCartoonFullscreen?: () => void;
    toggleHomeVideoFullscreen?: () => void;
    toggleProgramNotifications?: () => void;
    selecionarCategoriaDestaque?: (cat: string) => void;
    setRadioUserVolume?: (val: number) => void;
    adjustRadioVolume?: (delta: number) => void;
    fecharPopupApoiador?: () => void;
    exibirPopupApoiador?: () => void;
    setTickerTopicFilter?: (topic: TickerTopicFilter) => void;
    setTickerPortalSearch?: (query: string) => void;
    playTickerSpecialTrack?: (trackId: string, ev?: any) => void;
    toggleDailyPlayedSongLike?: (songId: string) => void;
    playOTempoNewsVideo?: (idx: number, ev?: any) => void;
  }
}

export function initRadioRuntime() {
  if ((window as any).__radioRuntimeInitialized) return;
  (window as any).__radioRuntimeInitialized = true;

  window.fixedMainMatchId = null;
  window.goalTimeout = null;
  window.todasAsPartidasParaBusca = [];
  window.liveMatchClocks = {};
  window.matchDetailsCache = {};

  try {
    localStorage.removeItem('liveMatchClocks');
  } catch {}

  const $ = (id: string) => document.getElementById(id);

  function buildBrightPosterSvg(title: string, cat: string): string {
    const cleanT = String(title || 'CINE BRASIL LÍDER')
      .replace(/\([^)]*\)/g, '')
      .replace(/-\s*\d{4}.*/g, '')
      .replace(/[<>&"']/g, '')
      .trim();
    const words = cleanT.split(/\s+/).filter(Boolean);
    const line1 = words.slice(0, 2).join(' ').slice(0, 18) || 'BRASIL LÍDER';
    const line2 = words.slice(2, 5).join(' ').slice(0, 18);
    const catClean = String(cat || 'DESTAQUE').replace(/[<>&"']/g, '').toUpperCase().slice(0, 14);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440" width="300" height="440"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="55%" stop-color="#0039a6"/><stop offset="100%" stop-color="#009c3b"/></linearGradient></defs><rect width="300" height="440" rx="14" fill="url(#bg)"/><rect x="14" y="14" width="272" height="412" rx="12" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/><rect x="82" y="34" width="136" height="26" rx="13" fill="rgba(0,39,118,0.55)" stroke="#ffdf00" stroke-width="1.5"/><text x="150" y="51" font-family="sans-serif" font-size="11" font-weight="900" fill="#ffdf00" text-anchor="middle">${catClean} • HD</text><circle cx="150" cy="148" r="44" fill="rgba(255,255,255,0.16)" stroke="#ffdf00" stroke-width="2.5"/><polygon points="140,130 140,166 172,148" fill="#ffdf00"/><text x="150" y="255" font-family="sans-serif" font-size="20" font-weight="900" fill="#ffffff" text-anchor="middle">${line1}</text>${line2 ? `<text x="150" y="284" font-family="sans-serif" font-size="18" font-weight="800" fill="#fde047" text-anchor="middle">${line2}</text>` : ''}<text x="150" y="395" font-family="sans-serif" font-size="11" font-weight="800" fill="#ffdf00" text-anchor="middle">CINE BRASIL LÍDER FM</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function resolvePosterDisplayUrl(rawUrl: string, title: string, cat: string): string {
    const clean = String(rawUrl || '').trim();
    if (clean.startsWith('data:')) return clean;
    const isDirectReliableCdn = /^https?:\/\/(?:image\.tmdb\.org|static\.tvmaze\.com|m\.media-amazon\.com|ia\.media-imdb\.com|images\.unsplash\.com|i\.ytimg\.com|is\d+-ssl\.mzstatic\.com)\//i.test(clean);
    if (isDirectReliableCdn) return clean;
    if (/^https?:\/\//i.test(clean) && !/redecanais\.(?:ae|tr|la|do|ac|sx|rs|cx)/i.test(clean)) {
      return `/api/image-proxy?url=${encodeURIComponent(clean)}&title=${encodeURIComponent(title || '')}&cat=${encodeURIComponent(cat || 'Destaque')}`;
    }
    if (title) {
      return `/api/image-proxy?url=&title=${encodeURIComponent(title)}&cat=${encodeURIComponent(cat || 'Destaque')}`;
    }
    return buildBrightPosterSvg(title, cat);
  }

  const posterClientCache = new Map<string, string>();
  (window as any).handlePosterImgError = async (imgEl: HTMLImageElement, title: string, cat: string, rawUrl: string = '') => {
    if (!imgEl) return;
    const step = Number(imgEl.dataset.posterStep || '0');
    imgEl.dataset.posterStep = String(step + 1);
    const cacheKey = `${(title || '').toLowerCase()}::${(cat || '').toLowerCase()}`;
    if (posterClientCache.has(cacheKey) && step < 2) {
      const hit = posterClientCache.get(cacheKey)!;
      if (hit && imgEl.src !== hit) {
        imgEl.src = hit;
        return;
      }
    }
    if (step === 0) {
      const cleanOrig = String(rawUrl || '').trim();
      if (/^https?:\/\//i.test(cleanOrig) && !imgEl.src.includes(cleanOrig.slice(0, 32)) && !/redecanais\./i.test(cleanOrig)) {
        imgEl.src = cleanOrig;
        return;
      }
    }
    if (step <= 1 && title) {
      const cleanQ = String(title)
        .replace(/\([^)]*\)/g, ' ')
        .replace(/-\s*(?:Temporada|Temp\.?|Epis[oó]dio|S[eé]rie\s+Completa|Edi[çc][ãa]o\s+Especial|Cole[çc][ãa]o\s+Completa)[^-]*/gi, ' ')
        .replace(/-\s*\d{4}.*/gi, ' ')
        .replace(/\b(?:Dublado|Legendado|Nacional|Completa|Completo|Remasterizada|1080p|720p|4K|HD|Full HD)\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleanQ.length >= 2) {
        try {
          const tvRes = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(cleanQ)}`, { signal: AbortSignal.timeout(3500) });
          if (tvRes.ok) {
            const list: any[] = await tvRes.json();
            const found = Array.isArray(list) ? list.find((e: any) => e?.show?.image?.medium || e?.show?.image?.original) : null;
            const url = found?.show?.image?.medium || found?.show?.image?.original;
            if (url) {
              posterClientCache.set(cacheKey, url);
              imgEl.src = url;
              return;
            }
          }
        } catch {}
        try {
          const itRes = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(cleanQ)}&media=movie&entity=movie&limit=2`, { signal: AbortSignal.timeout(3500) });
          if (itRes.ok) {
            const itData: any = await itRes.json();
            const art = itData?.results?.[0]?.artworkUrl100;
            if (art) {
              const hi = String(art).replace(/100x100bb/i, '600x600bb');
              posterClientCache.set(cacheKey, hi);
              imgEl.src = hi;
              return;
            }
          }
        } catch {}
      }
    }
    imgEl.onerror = null;
    imgEl.src = buildBrightPosterSvg(title, cat);
  };

  let metadataTocandoAgora = "Brasil Líder FM - Ao Vivo 24h";
  let currentArtistName = 'Brasil Líder FM';
  let currentSongName = 'Ao Vivo 24h';
  let currentProgramName = 'Brasil Líder FM';
  let currentLedPlayedProgram = '';
  let currentVoxhdIsOfficialProgram = false;
  let currentVoxhdCleanTitle = '';
  let nextDifferentProgramName = '';
  let nextDifferentProgramTime = '';
  let recognizedArtistName = '';
  let recognizedSongName = '';
  let hasRecognizedSong = false;
  let hlsPlayer: any = null;
  let currentPlaylistIndex = 0;
  let programStartedNoticeUntil = 0;
  let programStartedNoticeName = '';
  let programStartedNoticeTime = '';
  let lastProgramStartedNoticeKey = '';
  let lastProgramStartedNoticeAt = 0;

  let isPlaying = false;
  let isReconnecting = false;
  let lastPlayedSongKey = '';
  let previousPlayedTrack = '';
  try {
    const saved = localStorage.getItem('radio_previous_played_track');
    if (
      saved &&
      !saved.includes('AMOR SANGRENTO') &&
      !saved.includes('BLEEDING LOVE') &&
      !saved.toUpperCase().includes('SOULPRODMUSIC') &&
      !saved.toUpperCase().includes('DEPARTURE') &&
      !/\bbloco\w*\b/i.test(saved)
    ) {
      previousPlayedTrack = saved;
    } else {
      previousPlayedTrack = 'CALVIN HARRIS FT. JOHN NEWMAN - CULPA (BLAME)';
      localStorage.setItem('radio_previous_played_track', previousPlayedTrack);
    }
  } catch {
    previousPlayedTrack = 'CALVIN HARRIS FT. JOHN NEWMAN - CULPA (BLAME)';
  }

  interface TrackPlayedHistoryItem {
    hora: string;
    cantor: string;
    musica: string;
  }

  // Regra do Usuário: O histórico de "Tocou às" começa VAZIO ao acessar o site. Apenas músicas reais que tocaram e finalizaram entram aqui.
  const historicoMusicasTocadas: TrackPlayedHistoryItem[] = [];

  function normBreakText(s: string): string {
    return (s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[_\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  const WEEKEND_MPB_TRACKS_CLIENT: Record<string, { artist: string; song: string; program?: string }> = {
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

  function resolveClientMpbTrackMeta(rawMeta: string): { artist: string; song: string; program: string } | null {
    const clean = normBreakText((rawMeta || '').replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, ''))
      .replace(/[,;]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean || clean.includes('feliz natal') || clean.includes('vinheta')) return null;
    for (const [key, meta] of Object.entries(WEEKEND_MPB_TRACKS_CLIENT)) {
      const keyClean = key.replace(/[,;]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean === keyClean || clean.includes(keyClean)) {
        return { artist: meta.artist, song: meta.song, program: meta.program || 'MPB' };
      }
    }
    return null;
  }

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
    'pop mix fim de semana',
    'pop mix fds',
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
    'new',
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

  const JOURNALISM_PROGRAMS_NORM = [
    'jornal cafe com noticias',
    'cafe com noticias',
    'jornal reporter brasil news',
    'reporter brasil news',
    'jornal reporter news',
    'jornal conexao noticia',
    'jornal e noticia',
    'jornal radio news'
  ];

  function isJournalismProgramName(raw: string): boolean {
    const cleaned = normBreakText((raw || '').replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, ''));
    if (!cleaned) return false;
    if (JOURNALISM_PROGRAMS_NORM.some((jp) => cleaned === jp || cleaned.includes(jp))) return true;
    return /\bjornal\s+(?:cafe|reporter|conexao|e\s+noticia|radio\s+news)\b/i.test(cleaned);
  }

  function isRealVoxhdTitle(rawMeta: string): boolean {
    const clean = normBreakText(rawMeta);
    if (!clean || clean.length < 2) return false;
    if (clean.includes('hora certa')) return true;
    if (
      clean === 'brasil lider fm' ||
      clean === 'ao vivo 24h' ||
      clean === 'modelo' ||
      clean === 'locucao modelo' ||
      clean === 'autodj' ||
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
  }

  function isBlockedClientAd(rawMeta: string): boolean {
    const clean = String(rawMeta || '').trim();
    if (!clean) return false;
    return /(?:https?:\/\/|www\.|\.com\b|\.com\.br\b|\.net\b|\.org\b|natalhost|web\s*tv|webtv|crie\s+sua|painelaudiocast|svrdedicadocasthost|shoutcast|streamlock)/i.test(clean);
  }

  function isOfficialRadioProgram(rawMeta: string): boolean {
    if (isBlockedClientAd(rawMeta)) return false;
    if (!isRealVoxhdTitle(rawMeta)) return false;
    if (resolveClientMpbTrackMeta(rawMeta)) return true;
    const cleaned = normBreakText((rawMeta || '').replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, ''));
    for (const prog of OFFICIAL_RADIO_PROGRAMS) {
      const escaped = prog.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(cleaned)) {
        return true;
      }
    }
    if (resolveDirectClientSongMeta(rawMeta)) return true;
    return false;
  }

  const INTERVAL_SPECIFIC_PHRASES = [
    'soulprodmusic', 'soul prod music', 'afp', 'afep', 'empresas comigo', 'vinheta da radio', 'brasil lider fm fm este', 'feliz natal', 'e natal', 'em clima de natal', 'o seu natal com muita musica', 'raimundo alcateia', 'santiago fire',
    'natal e ano novo', 'cantores natal', 'cantores 01', 'cantores 02', 'cantores desejando', 'vinheta', 'efeitos papai noel', 'spot anuncie', 'spot valor', 'spot oque e direitos', 'spot gratuito', 'spot secom', 'liberdade de crena', 'saude e qualidade de vida',
    'cezar menoti', 'guilherme e santiago feliz natal', 'bruno e marone', 'adriana calcanhoto feliz natal', 'adriana e a rapaziada feliz natal', 'alcione feliz natal', 'aleandre pirez feliz natal', 'cesar e paulinho feliz natal', 'chitanzinho e chororo feliz natal', 'chitaozinho e ororo feliz natal', 'chitaozinho e xororo feliz natal', 'daniel feliz natal', 'vini max', 'titas feliz natal',
    'tomeatitude', '1tomeatitude', '2tomeatitude', '3tomeatitude', '4tomeatitude', '5tomeatitude', '6tomeatitude', '7tomeatitude', '8tomeatitude',
    'direito do consumidor', 'minuto curioso', 'faixa 16', 'vacina meningococica', 'afogamento', 'saude dos olhos', 'alimente se bem', 'viva melhor',
    'dica da dona de casa', 'convite inspiracao', '80 por hora', 'paodiario',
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
    'hora certa', 'hora_certa', 'hora certa voz masculina', 'hora certa voz masculina sinal', 'voz masculina sinal', 'voz feminina sinal', 'anuncie com a gente', 'anuncie no radio', 'anucie aqui', 'anucie consulmidor', 'comercial'
  ];

  const INTERVAL_CATEGORY_WORDS = [
    'catolico', 'curiosidades', 'dicas', 'ecletico', 'fofocas',
    'gospel', 'horoscopo', 'humor', 'informativo', 'mensagems',
    'mensagens', 'noticias', 'oracao', 'reflexao', 'natal'
  ];

  function hasIntervalToken(haystackClean: string, phrase: string): boolean {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(haystackClean);
  }

  function isIntervaloTrack(cantor: string, musica: string, rawMeta: string = ''): boolean {
    if (isBlockedClientAd(rawMeta) || isBlockedClientAd(cantor) || isBlockedClientAd(musica)) {
      return true;
    }
    if (rawMeta && isRealVoxhdTitle(rawMeta)) {
      return !isOfficialRadioProgram(rawMeta);
    }
    const c = normBreakText(cantor);
    const m = normBreakText(musica);
    if (/soul\s*prod\s*music/.test(c) || (/departure/.test(m) && /soul\s*prod/.test(c))) {
      return true;
    }
    const combined = `${c} ${m}`.trim();
    if (/^(?:vin|vinheta|vht|efeitos)\b/i.test(c) || /\b(?:vht|hora certa|feliz natal|anuncie|anucie|campanha|aqui e muito mais musica)\b/i.test(combined)) {
      return true;
    }
    for (const phrase of INTERVAL_SPECIFIC_PHRASES) {
      if (combined && hasIntervalToken(combined, phrase)) return true;
    }
    if (c && INTERVAL_CATEGORY_WORDS.includes(c)) return true;
    if (m && INTERVAL_CATEGORY_WORDS.includes(m)) return true;
    return false;
  }

  function isMusicaRealValida(cantor: string, musica: string): boolean {
    if (!musica || !cantor) return false;
    if (isBlockedClientAd(cantor) || isBlockedClientAd(musica)) return false;
    if (isGenericAoVivoPlaceholder(cantor, musica)) return false;
    if (isIntervaloTrack(cantor, musica)) return false;
    const combinedRaw = stripPermittedLiveTagsFromTitle(`${cantor} ${musica}`);
    const combined = combinedRaw
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase();
    if (/\bBLOCO\w*\b/i.test(combined)) return false;
    if (/\bHORA CERTA\b/i.test(combined) || /\bPAODIARIO\b/i.test(combined) || /\bPAO DIARIO\b/i.test(combined)) return false;
    const wordBoundTokens = new Set(['RADIO', 'STREAM', 'PROGRAMA', 'COMERCIAL', 'BLOCO']);
    const blacklist = [
      'MODELO',
      'AUTODJ',
      '7626',
      '7578',
      '11978',
      'MASCULINO',
      'FEMININO',
      'VINHETA',
      'BRASIL LIDER',
      '24 HORAS',
      'CARREGANDO',
      'CONECTANDO',
      'COMERCIAL',
      'STREAM',
      'VOXHD',
      'SVRDEDICADO',
      'AMAISOUVIDA',
      'PREVIS DO TEMPO',
      'PREVISAO DO TEMPO',
      'PROGRAMA',
      'LOCUCAO',
      'IDENTIFICADOR',
      'SWEEPER',
      'JINGLE',
      'RADIO',
      'SOULPRODMUSIC',
      'BLOCO',
      'HORA CERTA',
      'FELIZ NATAL',
      'NATALHOST',
      'CRIE SUA WEB TV',
      'WEB TV',
      'CUIDA TU SUENO',
      'MARAVILLOSA MUSICA',
      'PARA DORMIR',
      'DORMIR SIETE',
      'SLEEP MUSIC',
      'RELAXING SLEEP',
      'AMBIENT SLEEP',
      'MEDITATION',
      'SOUND EFFECT',
      'WHITE NOISE',
      'RINGTONE',
      'ASMR',
      'SONS DE CHUVA',
      'MUSICA PARA DORMIR',
      'JORNALISMO',
      'TOCA TUDO',
      'JORNAL CAFE',
      'REPORTER BRASIL'
    ];
    for (const token of blacklist) {
      if (wordBoundTokens.has(token)) {
        if (new RegExp(`\\b${token}\\b`, 'i').test(combined)) return false;
      } else if (combined.includes(token)) {
        return false;
      }
    }
    if (/^\d+\s*\./.test(cantor.trim()) || normBreakText(cantor) === normBreakText(musica) || cantor.includes('[')) return false;
    if (musica.trim().length < 2 || cantor.trim().length < 2) return false;
    return true;
  }

  function resolveDirectClientSongMeta(rawMeta: string): { artist: string; song: string; program: string } | null {
    const cleanRaw = (rawMeta || '')
      .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanRaw || cleanRaw.length < 5 || isBlockedClientAd(cleanRaw) || isJournalismProgramName(cleanRaw)) return null;
    const normAll = normBreakText(cleanRaw);
    if (!normAll) return null;
    const splitTrack = splitCastHostArtistSong(cleanRaw);
    if (!splitTrack) return null;
    const normArtistOnly = normBreakText(splitTrack.artist);
    const normSongOnly = normBreakText(splitTrack.song);
    if (Object.keys(OFFICIAL_PROGRAM_DISPLAY_MAP).some((pk) => normAll === pk || normArtistOnly === pk || normSongOnly === pk)) return null;
    if (
      /^\d+[a-z]?(?:\s+\d+)*$/i.test(normAll) ||
      /^\d+\s*[\.\-–]\s*/.test(cleanRaw) ||
      /^(?:vin|vinheta|vht|efeitos|campanha|spot|atencao basica|beleza d[ae] mulher|ame seus pets|alimente se bem|amamentacao|acessibilidade)\b/i.test(normAll) ||
      /\b(?:bloco\w*|spot|vinheta|vht|aqui e muito mais musica|feliz natal|e natal|em clima de natal|natal e ano novo|anuncie|anucie|hora certa|comercial|empresas comigo|afep|afp|santiago fire|raimundo alcateia|convite inspiracao|cantores 0?\d|tomeatitude|dica da dona de casa|viva melhor|cessibilidade|acessibilidade|ouviu falar|depresso|influenza|direito do consumidor|minuto curioso|saude e qualidade|saude dos olhos|alimentacao saudavel|alimente se bem|amamentacao|aleitamentomaterno|atividade fisica|atitudes seguras|agora e lei|beleza da mulher|beleza de mulher|campanha|mp3 028|burllying|cachorro epilepsia|animais marinhos|adulto agua|boa ideia amanezar|pao diario|paodiario|as aventuras de luizinho|80 por hora|sinal|amaisouvida|mais ouvida|previs)\b/i.test(normAll)
    ) {
      return null;
    }
    for (const phrase of INTERVAL_SPECIFIC_PHRASES) {
      if (hasIntervalToken(normAll, phrase)) return null;
    }
    let artistPart = splitTrack.artist;
    let songPart = splitTrack.song;
    if (!artistPart || !songPart || /^\d+[a-z]?$/i.test(artistPart)) return null;
    if (isJournalismProgramName(artistPart) || isJournalismProgramName(songPart)) return null;
    if (!isMusicaRealValida(artistPart, songPart)) return null;
    if (artistPart === artistPart.toUpperCase()) {
      artistPart = artistPart.toLowerCase().replace(/(?:^|\s)\S/g, (ch) => ch.toUpperCase());
    }
    if (songPart === songPart.toUpperCase()) {
      songPart = songPart.toLowerCase().replace(/(?:^|\s)\S/g, (ch) => ch.toUpperCase());
    }
    const liveCleanProg =
      currentProgramName && currentProgramName !== 'Brasil Líder FM'
        ? currentProgramName
        : (latestServerPlayedPrograms?.[0]?.program || '');
    let activeProg = (liveCleanProg && !isJournalismProgramName(liveCleanProg)) ? liveCleanProg : 'Toca Tudo Líder';
    if (!liveCleanProg) {
      try {
        const spHour = parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()), 10) % 24;
        const blk = GRADE_PROGRAMACAO_HORARIOS.find((p) => spHour >= p.startHour && spHour < p.endHour);
        if (blk && blk.nome && !isJournalismProgramName(blk.nome)) activeProg = blk.nome;
      } catch {}
    }
    return { artist: artistPart, song: songPart, program: activeProg };
  }

  function adicionarHistoricoTocouAs(hora: string, cantor: string, musica: string) {
    if (!isMusicaRealValida(cantor, musica)) return;
    // Evita duplicar a mesma música seguida
    if (historicoMusicasTocadas.length > 0 && historicoMusicasTocadas[0].musica.toLowerCase() === musica.toLowerCase()) return;
    historicoMusicasTocadas.unshift({ hora, cantor, musica });
    if (historicoMusicasTocadas.length > 25) {
      historicoMusicasTocadas.pop();
    }
  }

  interface DailyPlayedSongItem {
    id: string;
    cantor: string;
    musica: string;
    hora: string;
    programa?: string;
    liked: boolean;
    ts?: number;
  }

  interface DailyPlayedSongsStore {
    dateKey: string;
    songs: DailyPlayedSongItem[];
  }

  const DAILY_SONGS_STORAGE_KEY = 'radio_daily_played_songs_v1';
  const DAILY_LIKED_KEYS_STORAGE = 'radio_daily_liked_keys_v1';

  function getCanonicalDailySongKey(cantor: string, musica: string): string {
    const cleanPart = (val: string, isArtist: boolean) => {
      let s = String(val || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\([^)]*(?:feat|ft\.?|featuring|with|com|ao vivo|live|radio|remix|mix|edit|version|versao|extended|club|dub|instrumental|acustico|acoustic|remaster\w*|deluxe)[^)]*\)/gi, ' ')
        .replace(/\[[^\]]*(?:feat|ft\.?|featuring|with|com|ao vivo|live|radio|remix|mix|edit|version|versao|extended|club|dub|instrumental|acustico|acoustic|remaster\w*)[^\]]*\]/gi, ' ')
        .replace(/\b(?:feat\.?|ft\.?|featuring)\s+.+$/gi, ' ');
      if (isArtist) {
        s = s.replace(/\s+(?:with|com|e|&|x|,)\s+.+$/i, (m) => (m.trim().startsWith('&') && s.trim().indexOf('&') < 14 ? m : ' '));
      }
      return s.replace(/[^a-z0-9]/g, '');
    };
    return `${cleanPart(cantor, false)}::${cleanPart(musica, false)}`;
  }

  function getTrackLikeKey(cantor: string, musica: string): string {
    return `${(cantor || '').trim().toLowerCase()}::${(musica || '').trim().toLowerCase()}`;
  }

  function loadDailyLikedKeys(): Set<string> {
    try {
      const todayKey = getSaoPauloDateKey();
      const raw = localStorage.getItem(DAILY_LIKED_KEYS_STORAGE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.dateKey === todayKey && Array.isArray(parsed.keys)) {
          return new Set(parsed.keys.map((k: any) => String(k)));
        }
      }
    } catch {}
    return new Set<string>();
  }

  function saveDailyLikedKeys(keysSet: Set<string>) {
    try {
      localStorage.setItem(
        DAILY_LIKED_KEYS_STORAGE,
        JSON.stringify({
          dateKey: getSaoPauloDateKey(),
          keys: Array.from(keysSet)
        })
      );
    } catch {}
  }

  let dailyLikedKeysSet: Set<string> = loadDailyLikedKeys();

  function getSaoPauloDateKey(date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date);
  }

  function getSaoPauloDateDisplay(date = new Date()): string {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  }

  function escapeDailyHtml(str: string): string {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getDailySongSortTs(item: { hora?: string; ts?: number }): number {
    if (typeof item?.ts === 'number' && isFinite(item.ts) && item.ts > 0) return item.ts;
    const h = String(item?.hora || '').trim();
    const m = h.match(/^(\d{1,2}):(\d{2})$/);
    if (m) {
      const hh = parseInt(m[1], 10);
      const mm = parseInt(m[2], 10);
      const todayKey = getSaoPauloDateKey();
      const parsed = Date.parse(`${todayKey}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00-03:00`);
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  }

  function sortClientDailySongsDesc(arr: DailyPlayedSongItem[]): DailyPlayedSongItem[] {
    return [...arr].sort((a, b) => getDailySongSortTs(b) - getDailySongSortTs(a));
  }

  function deduplicateClientDailySongs(arr: DailyPlayedSongItem[]): DailyPlayedSongItem[] {
    const sorted = sortClientDailySongsDesc(arr);
    const out: DailyPlayedSongItem[] = [];
    for (const item of sorted) {
      const cKey = getCanonicalDailySongKey(item.cantor, item.musica);
      const itemTs = getDailySongSortTs(item);
      const existingIdx = out.findIndex((ex) => {
        if (getCanonicalDailySongKey(ex.cantor, ex.musica) !== cKey) return false;
        if (ex.hora === item.hora) return true;
        const exTs = getDailySongSortTs(ex);
        return itemTs > 0 && exTs > 0 && Math.abs(exTs - itemTs) <= 900000;
      });
      if (existingIdx >= 0) {
        const existing = out[existingIdx];
        const existingHasFeat = /\b(?:feat|ft\.?)\b/i.test(existing.musica);
        const currentHasFeat = /\b(?:feat|ft\.?)\b/i.test(item.musica);
        if (existingHasFeat && !currentHasFeat) {
          out[existingIdx] = { ...item, liked: Boolean(item.liked || existing.liked) };
        } else if (item.liked && !existing.liked) {
          out[existingIdx] = { ...existing, liked: true };
        }
        continue;
      }
      out.push(item);
    }
    return out;
  }

  function loadDailyPlayedSongs(): DailyPlayedSongsStore {
    const todayKey = getSaoPauloDateKey();
    try {
      const raw = localStorage.getItem(DAILY_SONGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.dateKey === todayKey && Array.isArray(parsed.songs)) {
          const filtered = parsed.songs
            .filter((s: any) => s && s.id && s.cantor && s.musica && s.hora && isMusicaRealValida(s.cantor, s.musica))
            .map((s: any) => {
              const lk = getTrackLikeKey(s.cantor, s.musica);
              if (s.liked) dailyLikedKeysSet.add(lk);
              return {
                ...s,
                programa: s.programa ? cleanProgramName(String(s.programa)) : '',
                liked: Boolean(s.liked || dailyLikedKeysSet.has(lk)),
                ts: typeof s.ts === 'number' && s.ts > 0 ? s.ts : getDailySongSortTs(s)
              };
            });
          const sorted = deduplicateClientDailySongs(filtered);
          const cleanedStore: DailyPlayedSongsStore = {
            dateKey: todayKey,
            songs: sorted
          };
          if (sorted.length !== parsed.songs.length) {
            localStorage.setItem(DAILY_SONGS_STORAGE_KEY, JSON.stringify(cleanedStore));
          }
          return cleanedStore;
        }
      }
    } catch {}
    const fresh: DailyPlayedSongsStore = { dateKey: todayKey, songs: [] };
    try {
      localStorage.setItem(DAILY_SONGS_STORAGE_KEY, JSON.stringify(fresh));
    } catch {}
    return fresh;
  }

  let dailyPlayedSongsStore: DailyPlayedSongsStore = loadDailyPlayedSongs();
  let radioInInterval = false;
  let radioIntervalEndAt = 0;
  let nextIntervalProgramName = '';
  let latestServerPlayedPrograms: Array<{ time: string; program: string }> = [];

  const INTERVAL_PHRASES_POOL = [
    'Momento comercial na Brasil Líder FM! Em instantes voltamos com a nossa programação ao vivo.',
    'Fique ligado na Brasil Líder FM! Já já tem mais música, informação e companhia pra você.',
    'Estamos no intervalo comercial. Aproveite para enviar seu pedido musical e já voltamos!',
    'Pausa rápida para os nossos apoiadores. Continue conectado na Rádio Brasil Líder FM!',
    'Em instantes seguimos ao vivo com os maiores sucessos na Brasil Líder FM!',
    'Rádio Brasil Líder FM: informação, música boa e você sempre em primeiro lugar. Já voltamos!'
  ];
  const INTERVAL_JOURNALISM_PHRASES_POOL = [
    'Daqui a pouco a sua música volta bombando na sua rádio preferida!',
    'Jornal Repórter Brasil News! Em instantes voltamos com informação e logo a sua música favorita!',
    'Fique ligado na Brasil Líder FM! Daqui a pouco a sua música volta bombando na sua rádio preferida!',
    'Momento comercial no Jornal Repórter Brasil News! Já já voltamos com música boa e notícias ao vivo!'
  ];
  let currentIntervalPhraseIdx = 0;

  function markProgramStartedNotice(progName: string, noticeTime?: string) {
    const clean = cleanProgramName(progName || '');
    if (!clean || clean === 'Brasil Líder FM') return;
    const key = normBreakText(clean);
    const now = Date.now();
    // Evita repetir ou piscar "COMEÇOU AGORA" em oscilações curtas de metadados
    if (key === lastProgramStartedNoticeKey && now - lastProgramStartedNoticeAt < 180000) {
      return;
    }
    lastProgramStartedNoticeKey = key;
    lastProgramStartedNoticeAt = now;
    programStartedNoticeName = clean;
    programStartedNoticeUntil = now + 45000;
    programStartedNoticeTime = noticeTime || new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(new Date());
  }

  function isJournalismOnAirNow(extraProg: string = ''): boolean {
    if (extraProg) {
      return isJournalismProgramName(cleanProgramName(extraProg) || extraProg);
    }
    const primaryProg =
      currentProgramName && currentProgramName !== 'Brasil Líder FM'
        ? currentProgramName
        : (currentLedPlayedProgram || currentVoxhdCleanTitle || '');
    return isJournalismProgramName(cleanProgramName(primaryProg) || primaryProg);
  }

  function isJournalismBreakContext(): boolean {
    if (isJournalismOnAirNow()) return true;
    try {
      const spDay = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }).format(new Date());
      if (spDay === 'Sat' || spDay === 'Sun') return false;
      const spHour = parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()), 10) % 24;
      const inMorningNews = spHour >= 5 && spHour < 7;
      const inEveningNews = spHour >= 18 && spHour < 22;
      if (!inMorningNews && !inEveningNews) return false;
    } catch {
      return false;
    }
    const active = cleanProgramName(currentProgramName || '');
    return /rep[oó]rter\s*brasil|caf[eé]\s*com\s*not[ií]cias|jornal/i.test(active);
  }

  function getCurrentIntervalPhrase(): string {
    if (isJournalismBreakContext()) {
      return INTERVAL_JOURNALISM_PHRASES_POOL[currentIntervalPhraseIdx % INTERVAL_JOURNALISM_PHRASES_POOL.length];
    }
    return INTERVAL_PHRASES_POOL[currentIntervalPhraseIdx % INTERVAL_PHRASES_POOL.length];
  }

  function formatNextProgramSuffixText(): string {
    const targetProg = nextIntervalProgramName || '';
    return targetProg
      ? `• A seguir: ${targetProg}`
      : '• Rádio Brasil Líder FM 87,9 ao vivo 24h';
  }

  function buildIntervalLetreiroItemHtml(_msRemaining?: number): string {
    const frase = escapeDailyHtml(getCurrentIntervalPhrase());
    return `<div class="ticker-item ticker-interval-countdown-item" style="display:inline-flex; align-items:center; gap:8px;">` +
      `<span style="background:linear-gradient(135deg,#8e24aa,#4a148c); color:#ffffff; font-weight:900; font-size:10.5px; padding:2px 8px; border-radius:4px; text-transform:uppercase; border:1px solid rgba(255,215,0,0.45);">INTERVALO</span>` +
      `<strong data-live-interval-countdown="1" style="color:#ffd700; font-weight:900; font-size:13.5px;">${frase}</strong>` +
    `</div>`;
  }

  function renderDailyPlayedIntervalBanner() {
    const bannerEl = $('dailyPlayedIntervalBanner');
    if (!bannerEl) return;
    if (!radioInInterval) {
      bannerEl.classList.remove('is-visible');
      bannerEl.innerHTML = '';
      return;
    }
    const frase = getCurrentIntervalPhrase();
    bannerEl.innerHTML = `
      <div style="display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap; width:100%;">
        <span class="daily-played-interval-badge"><span class="daily-played-interval-dot"></span> INTERVALO</span>
        <span class="daily-played-interval-countdown">${escapeDailyHtml(frase)}</span>
      </div>
    `;
    bannerEl.classList.add('is-visible');
  }

  function syncLiveIntervalCountdowns() {
    if (!radioInInterval) return;
    renderDailyPlayedIntervalBanner();
    const frase = getCurrentIntervalPhrase();
    document.querySelectorAll('[data-live-interval-countdown="1"]').forEach((el) => {
      if (el.textContent !== frase) {
        el.textContent = frase;
      }
    });
    const nextText = formatNextProgramSuffixText();
    document.querySelectorAll('[data-live-interval-next="1"]').forEach((el) => {
      if (el.textContent !== nextText) {
        el.textContent = nextText;
      }
    });
    const ledSuffix = `• ${frase.toUpperCase()}`;
    document.querySelectorAll('[data-led-interval-countdown="1"]').forEach((el) => {
      if (el.textContent !== ledSuffix) {
        el.textContent = ledSuffix;
      }
    });
  }

  function saveDailyPlayedSongs() {
    try {
      localStorage.setItem(DAILY_SONGS_STORAGE_KEY, JSON.stringify(dailyPlayedSongsStore));
    } catch {}
  }

  function renderDailyPlayedSongsPanel() {
    const dateHeaderEl = $('dailyPlayedDateHeader');
    const listEl = $('dailyPlayedSongsList');
    if (dateHeaderEl) {
      dateHeaderEl.innerHTML = `<i class="fa-regular fa-calendar"></i> <span>${escapeDailyHtml(getSaoPauloDateDisplay())}</span>`;
    }
    renderDailyPlayedIntervalBanner();
    if (!listEl) return;

    const isJournalismLive = !radioInInterval && isJournalismOnAirNow();
    let liveTimeSp = '';
    try {
      liveTimeSp = new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date());
    } catch {}
    const journalismRowHtml = isJournalismLive
      ? `
        <div class="daily-played-row daily-played-journalism-pause" style="border-left: 3px solid #f59e0b; background: rgba(245, 158, 11, 0.08);">
          <span class="daily-played-time">${escapeDailyHtml(liveTimeSp || '--:--')}</span>
          <div class="daily-played-info">
            <div class="daily-played-program"><span>${escapeDailyHtml(cleanProgramName(currentProgramName || currentLedPlayedProgram || 'Jornalismo ao Vivo') || 'Jornalismo ao Vivo')}</span></div>
            <span class="daily-played-track" style="color: #b45309; font-weight: 800;">Uma pausa na música para ficarmos bem informados</span>
          </div>
        </div>
      `
      : '';

    const validSongs = (dailyPlayedSongsStore.songs || []).filter(
      (item) => item && isMusicaRealValida(stripBlocoArtifacts(item.cantor || ''), stripBlocoArtifacts(item.musica || '')) && !isJournalismProgramName(item.programa || '')
    );

    if (validSongs.length === 0) {
      listEl.innerHTML = journalismRowHtml || `<div class="daily-played-empty">Aguardando a próxima música tocar na programação ao vivo...</div>`;
      return;
    }

    listEl.innerHTML = journalismRowHtml + validSongs
      .map((item) => {
        const cleanCantor = stripBlocoArtifacts(item.cantor || '');
        const cleanMusica = stripBlocoArtifacts(item.musica || '');
        if (!isMusicaRealValida(cleanCantor, cleanMusica)) return '';
        const heartClass = item.liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
        const btnClass = item.liked ? 'daily-played-like-btn liked' : 'daily-played-like-btn';
        const safeId = escapeDailyHtml(item.id);
        const safeTrack = `${escapeDailyHtml(cleanCantor)} — ${escapeDailyHtml(cleanMusica)}`;
        const safeHora = escapeDailyHtml(item.hora);
        const progDisplay = cleanProgramName(item.programa || '') || cleanProgramName(currentProgramName) || 'Brasil Líder FM';
        const safeProg = escapeDailyHtml(progDisplay);
      return `
        <div class="daily-played-row" data-song-id="${safeId}">
          <span class="daily-played-time">${safeHora}</span>
          <div class="daily-played-info">
            <div class="daily-played-program" title="${safeProg}"><span>${safeProg}</span></div>
            <span class="daily-played-track" title="${safeTrack}">${safeTrack}</span>
          </div>
          <button
            type="button"
            class="${btnClass}"
            aria-label="${item.liked ? 'Remover curtida' : 'Curtir música'}"
            onclick="window.toggleDailyPlayedSongLike && window.toggleDailyPlayedSongLike('${safeId}')"
          >
            <i class="${heartClass}"></i>
          </button>
        </div>
      `;
    }).join('');
  }

  function checkDailySongsRollover(): boolean {
    const todayKey = getSaoPauloDateKey();
    if (dailyPlayedSongsStore.dateKey !== todayKey) {
      dailyPlayedSongsStore = { dateKey: todayKey, songs: [] };
      dailyLikedKeysSet = new Set<string>();
      saveDailyLikedKeys(dailyLikedKeysSet);
      saveDailyPlayedSongs();
      renderDailyPlayedSongsPanel();
      return true;
    }
    return false;
  }

  async function syncDailyPlayedSongsFromServer() {
    try {
      const res = await fetch('/api/radio/daily-songs', { cache: 'no-store' });
      if (!res.ok) return;
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) return;
      const srv: any = await res.json();
      if (!srv || !srv.dateKey || !Array.isArray(srv.songs)) return;
      const todayKey = getSaoPauloDateKey();
      const targetDateKey = srv.dateKey === todayKey ? todayKey : srv.dateKey;
      if (dailyPlayedSongsStore.dateKey !== targetDateKey) {
        dailyPlayedSongsStore = { dateKey: targetDateKey, songs: [] };
        dailyLikedKeysSet = loadDailyLikedKeys();
      }
      const existingProgByKey = new Map<string, string>();
      for (const ex of dailyPlayedSongsStore.songs) {
        if (ex && ex.programa) {
          existingProgByKey.set(getCanonicalDailySongKey(ex.cantor, ex.musica), cleanProgramName(ex.programa));
        }
      }
      const validServer: DailyPlayedSongItem[] = srv.songs
        .filter((s: any) => s && s.cantor && s.musica && s.hora && isMusicaRealValida(s.cantor, s.musica))
        .map((s: any) => {
          const lk = getTrackLikeKey(s.cantor, s.musica);
          const ck = getCanonicalDailySongKey(s.cantor, s.musica);
          const srvProg = s.programa ? cleanProgramName(String(s.programa)) : '';
          return {
            id: String(s.id || `srv_${lk}_${s.hora}`),
            cantor: String(s.cantor).trim(),
            musica: String(s.musica).trim(),
            hora: String(s.hora).trim(),
            programa: (srvProg && srvProg !== 'Brasil Líder Mix') ? srvProg : (existingProgByKey.get(ck) || 'Toca Tudo Líder'),
            liked: dailyLikedKeysSet.has(lk),
            ts: typeof s.ts === 'number' && s.ts > 0 ? s.ts : getDailySongSortTs(s)
          };
        });
      if (validServer.length > 0) {
        const merged = [...validServer];
        const isDuplicateInMerged = (cantor: string, musica: string, hora: string, ts?: number): boolean => {
          const ck = getCanonicalDailySongKey(cantor, musica);
          const itemTs = typeof ts === 'number' && ts > 0 ? ts : getDailySongSortTs({ hora, ts });
          return merged.some((m) => {
            if (getCanonicalDailySongKey(m.cantor, m.musica) !== ck) return false;
            if (m.hora === hora) return true;
            const mTs = getDailySongSortTs(m);
            return itemTs > 0 && mTs > 0 && Math.abs(exTsSafe(itemTs) - exTsSafe(mTs)) <= 900000;
          });
        };
        function exTsSafe(n: number) { return n; }
        for (const localItem of dailyPlayedSongsStore.songs) {
          if (!isMusicaRealValida(localItem.cantor, localItem.musica)) continue;
          if (!isDuplicateInMerged(localItem.cantor, localItem.musica, localItem.hora, localItem.ts)) {
            merged.push(localItem);
          }
        }
        dailyPlayedSongsStore.songs = deduplicateClientDailySongs(merged).slice(0, 250);
        saveDailyPlayedSongs();
        renderDailyPlayedSongsPanel();
      } else if (srv.songs.length === 0 && dailyPlayedSongsStore.songs.length > 0) {
        dailyPlayedSongsStore.songs = deduplicateClientDailySongs(
          dailyPlayedSongsStore.songs.filter((s) => isMusicaRealValida(s.cantor, s.musica))
        );
        saveDailyPlayedSongs();
        renderDailyPlayedSongsPanel();
      }
    } catch {}
  }

  function registrarMusicaTocadaDoDia(hora: string, cantor: string, musica: string, programa: string = '') {
    if (radioInInterval) return;
    checkDailySongsRollover();
    const cleanCantor = stripBlocoArtifacts(cantor || '');
    const cleanMusica = stripBlocoArtifacts(musica || '');
    if (!isMusicaRealValida(cleanCantor, cleanMusica)) return;
    const rawProg = cleanProgramName(programa || currentProgramName || '');
    const cleanProg = (rawProg && rawProg !== 'Brasil Líder Mix' && !isJournalismProgramName(rawProg)) ? rawProg : 'Toca Tudo Líder';
    const newCanonicalKey = getCanonicalDailySongKey(cleanCantor, cleanMusica);
    const nowTs = Date.now();
    const dupIdx = dailyPlayedSongsStore.songs.findIndex((s) => {
      if (getCanonicalDailySongKey(s.cantor, s.musica) !== newCanonicalKey) return false;
      if (s.hora === hora) return true;
      const sTs = getDailySongSortTs(s);
      return sTs > 0 && Math.abs(nowTs - sTs) <= 900000;
    });
    if (dupIdx >= 0) {
      const existing = dailyPlayedSongsStore.songs[dupIdx];
      const existingHasFeat = /\b(?:feat|ft\.?)\b/i.test(existing.musica);
      const newHasFeat = /\b(?:feat|ft\.?)\b/i.test(cleanMusica);
      if (existingHasFeat && !newHasFeat) {
        existing.cantor = cleanCantor;
        existing.musica = cleanMusica;
      }
      if (!existing.programa && cleanProg) {
        existing.programa = cleanProg;
      }
      saveDailyPlayedSongs();
      renderDailyPlayedSongsPanel();
      return;
    }
    const id = `dps_${nowTs}_${Math.random().toString(36).slice(2, 7)}`;
    const lk = getTrackLikeKey(cleanCantor, cleanMusica);
    dailyPlayedSongsStore.songs.unshift({
      id,
      cantor: cleanCantor,
      musica: cleanMusica,
      hora,
      programa: cleanProg,
      liked: dailyLikedKeysSet.has(lk),
      ts: nowTs
    });
    dailyPlayedSongsStore.songs = deduplicateClientDailySongs(dailyPlayedSongsStore.songs).slice(0, 250);
    saveDailyPlayedSongs();
    renderDailyPlayedSongsPanel();
  }

  window.toggleDailyPlayedSongLike = (songId: string) => {
    checkDailySongsRollover();
    const found = dailyPlayedSongsStore.songs.find((s) => s.id === songId);
    if (!found) return;
    found.liked = !found.liked;
    const lk = getTrackLikeKey(found.cantor, found.musica);
    if (found.liked) {
      dailyLikedKeysSet.add(lk);
    } else {
      dailyLikedKeysSet.delete(lk);
    }
    saveDailyLikedKeys(dailyLikedKeysSet);
    saveDailyPlayedSongs();
    const trackLabel = `${found.cantor} - ${found.musica}`;
    if (found.liked) {
      adicionarMusicaCurtida(trackLabel);
    } else {
      removerMusicaCurtida(trackLabel);
    }
    renderDailyPlayedSongsPanel();
  };

  let historicoTocouIndex = 0;
  function getNextHistoricoTocouAs(): TrackPlayedHistoryItem | null {
    if (historicoMusicasTocadas.length === 0) {
      return null;
    }
    const item = historicoMusicasTocadas[historicoTocouIndex % historicoMusicasTocadas.length];
    historicoTocouIndex = (historicoTocouIndex + 1) % historicoMusicasTocadas.length;
    return item;
  }

  const PEDIDOS_NOMES_POOL = [
    { nome: 'Mariana Silva', cidade: 'São Paulo - SP', para: 'Carlos e toda família' },
    { nome: 'Lucas Mendes', cidade: 'Campinas - SP', para: 'os amigos da faculdade' },
    { nome: 'Juliana Costa', cidade: 'Santos - SP', para: 'seu grande amor Rafael' },
    { nome: 'Fernando Rocha', cidade: 'Belo Horizonte - MG', para: 'todos os ouvintes da rádio' },
    { nome: 'Camila Oliveira', cidade: 'Rio de Janeiro - RJ', para: 'seus pais com muito carinho' },
    { nome: 'Rodrigo Alves', cidade: 'Curitiba - PR', para: 'a galera do futebol' },
    { nome: 'Beatriz Martins', cidade: 'Sorocaba - SP', para: 'sua melhor amiga Amanda' },
    { nome: 'Gabriel Souza', cidade: 'Ribeirão Preto - SP', para: 'sua namorada Larissa' },
    { nome: 'Patricia Ramos', cidade: 'Porto Alegre - RS', para: 'o esposo Daniel e filhos' },
    { nome: 'Rafael Nogueira', cidade: 'Goiânia - GO', para: 'a turma do pedal' },
    { nome: 'Aline Ferreira', cidade: 'Fortaleza - CE', para: 'todos da equipe de trabalho' },
    { nome: 'Thiago Barbosa', cidade: 'Salvador - BA', para: 'os conterrâneos da Bahia' },
    { nome: 'Carla Dias', cidade: 'Florianópolis - SC', para: 'o marido Thiago' },
    { nome: 'Marcelo Pires', cidade: 'Brasília - DF', para: 'a galera de Águas Claras' },
    { nome: 'Renata Castro', cidade: 'Recife - PE', para: 'sua mãe dona Helena' },
    { nome: 'Bruno Carvalho', cidade: 'Manaus - AM', para: 'o grupo de amigos de Manaus' },
    { nome: 'Vanessa Lima', cidade: 'Vitória - ES', para: 'o noivo André' },
    { nome: 'Diego Monteiro', cidade: 'Cuiabá - MT', para: 'a comitiva pantaneira' },
    { nome: 'Larissa Moura', cidade: 'Natal - RN', para: 'toda galera de Ponta Negra' },
    { nome: 'Gustavo Farias', cidade: 'Campo Grande - MS', para: 'os parceiros de fazenda' },
    { nome: 'Fernanda Cardoso', cidade: 'João Pessoa - PB', para: 'sua irmã Priscila' },
    { nome: 'Eduardo Guimarães', cidade: 'Maceió - AL', para: 'a família reunida no almoço' },
    { nome: 'Tatiane Ribeiro', cidade: 'Teresina - PI', para: 'o namorado Vinícius' },
    { nome: 'Felipe Santana', cidade: 'Aracaju - SE', para: 'os colegas do escritório' },
    { nome: 'Sabrina Correia', cidade: 'São Luís - MA', para: 'sua mãe dona Socorro' },
    { nome: 'Alexandre Vieira', cidade: 'Belém - PA', para: 'a galera do Remo e Paysandu' },
    { nome: 'Bianca Antunes', cidade: 'Porto Velho - RO', para: 'o esposo Rodrigo' },
    { nome: 'Danilo Pacheco', cidade: 'Macapá - AP', para: 'todos os ouvintes da Líder' },
    { nome: 'Monique Duarte', cidade: 'Palmas - TO', para: 'sua prima Bianca' },
    { nome: 'Caio Magalhães', cidade: 'Boa Vista - RR', para: 'os amigos do churrasco' },
    { nome: 'Jessica Borges', cidade: 'Rio Branco - AC', para: 'seus avós queridos' },
    { nome: 'Leonardo Freitas', cidade: 'Osasco - SP', para: 'a esposa Amanda e os filhos' },
    { nome: 'Priscila Cavalcanti', cidade: 'Santo André - SP', para: 'todos os motoristas de aplicativo' },
    { nome: 'Vinicius Prado', cidade: 'São Bernardo - SP', para: 'a galera da academia' },
    { nome: 'Daniela Rezende', cidade: 'São Caetano - SP', para: 'sua filha Sofia' },
    { nome: 'Henrique Macedo', cidade: 'Guarulhos - SP', para: 'os companheiros de estrada' },
    { nome: 'Renan Peixoto', cidade: 'Jundiaí - SP', para: 'sua noiva Bruna' },
    { nome: 'Leticia Vasconcelos', cidade: 'Piracicaba - SP', para: 'os amigos da Agronomia' },
    { nome: 'Marcos Vinicius', cidade: 'Bauru - SP', para: 'sua esposa Fabiana' },
    { nome: 'Debora Siqueira', cidade: 'Marília - SP', para: 'o pai Francisco' },
    { nome: 'Igor Medeiros', cidade: 'Presidente Prudente - SP', para: 'a turma do sertanejo' },
    { nome: 'Thais Fontes', cidade: 'Franca - SP', para: 'sua mãe Rosana' },
    { nome: 'Vitor Hugo', cidade: 'Taubaté - SP', para: 'a galera do Vale do Paraíba' },
    { nome: 'Carolina Teles', cidade: 'São José dos Campos - SP', para: 'o esposo Marcos' },
    { nome: 'Guilherme Toledo', cidade: 'Niterói - RJ', para: 'os amigos de Icaraí' },
    { nome: 'Talita Aguiar', cidade: 'Petrópolis - RJ', para: 'seus pais com carinho' },
    { nome: 'Cristiano Brandão', cidade: 'Juiz de Fora - MG', para: 'os amigos de Minas' },
    { nome: 'Fabiana Morais', cidade: 'Uberlândia - MG', para: 'sua filha Yasmin' },
    { nome: 'Andreia Queiroz', cidade: 'Uberaba - MG', para: 'o marido Paulo' },
    { nome: 'Otavio Barros', cidade: 'Londrina - PR', para: 'a turma do cafezinho' }
  ];

  let voxhdStreamInfo = {
    streamStatus: '',
    bitrate: '',
    sampleRate: '',
    listeners: '',
    listenerPeak: '',
    avgPlayTime: '',
    streamName: '',
    streamGenre: ''
  };

  function stripBlocoArtifacts(text: string): string {
    return (text || '')
      .replace(/\.(mp3|m4a|aac|ogg|wav)\b/gi, '')
      .replace(/_/g, ' ')
      .replace(/[-–•|/]*\s*\bblocos?[\s_\-]*\d*\b/gi, '')
      .replace(/[-–•|/]*\s*\bbl[\s_\-]*\d+\b/gi, '')
      .replace(/\bblocos?\d*\b/gi, '')
      .replace(/[-–•|/]*\s*bloco\s*\d*/gi, '')
      .replace(/\s*[-–|/:]+\s*$/, '')
      .replace(/^\s*[-–|/:]+\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getMusicaECantorAtualReal(): { cantor: string; musica: string } {
    if (hasRecognizedSong && recognizedArtistName && recognizedSongName) {
      const rArt = stripBlocoArtifacts(recognizedArtistName);
      const rSng = stripBlocoArtifacts(recognizedSongName);
      if (isMusicaRealValida(rArt, rSng)) {
        return { cantor: rArt, musica: rSng };
      }
    }

    const cantor = stripBlocoArtifacts(currentArtistName || '');
    const musica = stripBlocoArtifacts(currentSongName || '');
    if (isMusicaRealValida(cantor, musica)) {
      return { cantor, musica };
    }

    if (dailyPlayedSongsStore.songs && dailyPlayedSongsStore.songs.length > 0) {
      const latestDaily = dailyPlayedSongsStore.songs.find((s) => isMusicaRealValida(s.cantor, s.musica));
      if (latestDaily) {
        return {
          cantor: stripBlocoArtifacts(latestDaily.cantor),
          musica: stripBlocoArtifacts(latestDaily.musica)
        };
      }
    }

    return { cantor: 'Brasil Líder FM', musica: 'Ao Vivo 24h' };
  }

  let currentPedidoTrackIndex = 0;
  let lastSongKeyForPedido = '';

  const PEDIDOS_FRASES_OUVINTES: string[] = [
    'Oi pessoal da Brasil Líder FM! Estou ouvindo de {CIDADE} e pedi {MUSICA} de {CANTOR} com muito carinho para {PARA}!',
    'Alô estúdio! Aqui em {CIDADE} não perco um minuto da rádio, toca {MUSICA} com {CANTOR} que ofereço para {PARA}!',
    'Salve Brasil Líder! Manda {MUSICA} do {CANTOR} pra animar o nosso dia em {CIDADE} — um abração para {PARA}!',
    'Bom demais sintonizar vocês aqui de {CIDADE}! Pedi {MUSICA} de {CANTOR} especialmente para {PARA}!',
    'Oi galera da rádio! Aumenta o som aí com {MUSICA} de {CANTOR}, dedico de coração para {PARA}!',
    'Ligadinho direto de {CIDADE}! Essa música {MUSICA} do {CANTOR} é a cara de {PARA}!',
    'Parabéns pela programação incrível! Aqui em {CIDADE} estamos curtindo {MUSICA} de {CANTOR} junto com {PARA}!',
    'Fala equipe da Brasil Líder! Manda um alô para {CIDADE} e solta {MUSICA} de {CANTOR} para {PARA}!',
    'Sou fã demais dessa rádio! Pedi {MUSICA} com {CANTOR} pra emocionar {PARA} hoje!',
    'Sintonizado 24h de {CIDADE}! Quero ouvir {MUSICA} de {CANTOR} e mandar um beijo enorme para {PARA}!',
    'Que energia boa dessa rádio! Coloca {MUSICA} de {CANTOR} aí pra mim e para {PARA} aqui em {CIDADE}!',
    'Tô no trabalho ouvindo vocês em {CIDADE} e pedi {MUSICA} de {CANTOR} pra alegrar o dia de {PARA}!',
    'Nada melhor que curtir {MUSICA} de {CANTOR} na minha rádio favorita! Dedico com amor para {PARA}!',
    'Alô locutor! Aqui de {CIDADE} tô pedindo {MUSICA} com {CANTOR} pra homenagear {PARA}!',
    'Sempre acompanho a Brasil Líder FM! Solta {MUSICA} de {CANTOR} que vai direto pro coração de {PARA}!',
    'Oi amigos da rádio! Manda essa linda canção {MUSICA} de {CANTOR} de {CIDADE} para {PARA}!',
    'Dia perfeito ouvindo vocês! Pedi {MUSICA} de {CANTOR} para curtir junto com {PARA}!',
    'Abraço forte de {CIDADE}! Essa vai com todo carinho na voz de {CANTOR} cantando {MUSICA} para {PARA}!',
    'Tô dirigindo e ligado na Brasil Líder! Toca {MUSICA} de {CANTOR} que dedico para {PARA}!',
    'Vocês fazem parte da nossa família em {CIDADE}! Quero dedicar {MUSICA} de {CANTOR} para {PARA}!',
    'Melhor rádio do Brasil! Pedi {MUSICA} de {CANTOR} pra deixar o dia de {PARA} ainda mais feliz!',
    'Aqui em casa todo mundo ama a programação! Solta {MUSICA} de {CANTOR} para {PARA}!',
    'Oi turma da Brasil Líder FM! De {CIDADE} eu mando {MUSICA} com {CANTOR} especialmente para {PARA}!',
    'Essa música {MUSICA} de {CANTOR} marca a nossa história! Um cheiro de {CIDADE} para {PARA}!',
    'Som na caixa em {CIDADE}! Pedi {MUSICA} de {CANTOR} pra celebrar a amizade com {PARA}!',
    'Ouvinte fiel marcando presença! Toca {MUSICA} de {CANTOR} e manda um abraço aqui pra {CIDADE} e para {PARA}!',
    'Tô ouvindo pelo celular e amando! Dedico {MUSICA} com {CANTOR} com muito carinho para {PARA}!',
    'Muita paz e música boa! Aqui de {CIDADE} quero oferecer {MUSICA} de {CANTOR} para {PARA}!',
    'Alô Brasil Líder! Não dá pra ficar sem ouvir {MUSICA} de {CANTOR} — um alô especial para {PARA}!',
    'Ligado na 87,9 em {CIDADE}! Pedi {MUSICA} de {CANTOR} pra animar toda a galera e {PARA}!',
    'Adoro quando toca essa! Solta {MUSICA} de {CANTOR} que eu ofereço de coração para {PARA}!',
    'Um salve de {CIDADE} pra toda equipe! Minha pedida de hoje é {MUSICA} de {CANTOR} para {PARA}!',
    'Que seleção musical sensacional! Dedico {MUSICA} com {CANTOR} para alegrar {PARA}!',
    'Acompanhando cada minuto da rádio aqui em {CIDADE}! Essa vai pra {PARA}: {MUSICA} de {CANTOR}!',
    'Hoje o som é por minha conta! Pedi {MUSICA} de {CANTOR} com um super abraço para {PARA}!',
    'Minha companhia diária não falha! Toca {MUSICA} de {CANTOR} aí pra mim e para {PARA}!',
    'Aqui em {CIDADE} a audiência é garantida! Manda {MUSICA} de {CANTOR} pra curtir com {PARA}!',
    'Gratidão por essa companhia maravilhosa! Ofereço {MUSICA} de {CANTOR} especialmente para {PARA}!',
    'Alô minha cidade linda {CIDADE}! Bora curtir {MUSICA} de {CANTOR} junto com {PARA}!',
    'Essa canção é um hino! Pedi {MUSICA} com {CANTOR} pra mandar um alô cheio de carinho para {PARA}!',
    'Ligado no volume máximo aqui em {CIDADE}! Dedico {MUSICA} de {CANTOR} para {PARA}!',
    'Não troco a Brasil Líder por nada! Manda {MUSICA} de {CANTOR} em homenagem para {PARA}!',
    'Saudações musicais de {CIDADE}! Toca {MUSICA} com {CANTOR} pra fazer {PARA} sorrir hoje!',
    'Tô curtindo cada nota aqui! Pedi {MUSICA} de {CANTOR} e envio meu abraço para {PARA}!',
    'Alô galera! De {CIDADE} peço com carinho {MUSICA} de {CANTOR} para dedicar a {PARA}!',
    'Que música maravilhosa! Solta {MUSICA} de {CANTOR} no ar para mim e para {PARA}!',
    'Aqui na minha casa em {CIDADE} só dá Brasil Líder FM! Dedico {MUSICA} de {CANTOR} para {PARA}!',
    'Um pedido super especial saindo agora: {MUSICA} com {CANTOR}, direto de {CIDADE} para {PARA}!',
    'Amo essa faixa do fundo do coração! Toca {MUSICA} de {CANTOR} pra emocionar {PARA}!',
    'Sintonizado no trabalho em {CIDADE} e curtindo {MUSICA} de {CANTOR} pensando em {PARA}!'
  ];

  function buildLocutorPhraseForSong(cantor: string, musica: string, pessoa: { nome: string; cidade: string; para: string }, listenerIndex: number): string {
    const rawTpl = PEDIDOS_FRASES_OUVINTES[Math.abs(listenerIndex) % PEDIDOS_FRASES_OUVINTES.length];
    return rawTpl
      .replace(/\{MUSICA\}/g, musica)
      .replace(/\{CANTOR\}/g, cantor)
      .replace(/\{CIDADE\}/g, pessoa.cidade)
      .replace(/\{PARA\}/g, pessoa.para);
  }

  function isReporterBrasilNewsOnAir(): boolean {
    const liveTexts = [
      currentProgramName,
      currentLedPlayedProgram,
      currentVoxhdCleanTitle
    ];
    return liveTexts.some((txt) => /rep[oó]rter\s*brasil(\s*news)?/i.test(String(txt || '')));
  }

  function renderPedidoMusicalTicker() {
    const track = $('pedidoMusicalTickerTrack') || $('top3LikedTickerTrack');
    if (!track) return;

    if (radioInInterval || isReporterBrasilNewsOnAir() || isJournalismOnAirNow()) {
      track.innerHTML = `
        <span class="pedido-musical-item" style="display:inline-flex; align-items:center; gap:8px;">
          <span style="color:#ffd700; font-weight:900;">⏸️</span>
          <strong style="color:#ffd700; font-weight:900; letter-spacing:0.6px;">Damos uma pausa — daqui a pouco o seu pedido vai para o ar!</strong>
        </span>
      `;
      return;
    }

    const { cantor, musica } = getMusicaECantorAtualReal();
    const cleanCantor = stripBlocoArtifacts(cantor);
    const cleanMusica = stripBlocoArtifacts(musica);
    if (!isMusicaRealValida(cleanCantor, cleanMusica)) return;
    const songKey = `${cleanCantor} - ${cleanMusica}`;

    if (songKey !== lastSongKeyForPedido && lastSongKeyForPedido !== '') {
      currentPedidoTrackIndex = (currentPedidoTrackIndex + 1) % PEDIDOS_NOMES_POOL.length;
    }
    lastSongKeyForPedido = songKey;

    const idx1 = currentPedidoTrackIndex % PEDIDOS_NOMES_POOL.length;
    const p1 = PEDIDOS_NOMES_POOL[idx1];
    const frase1 = buildLocutorPhraseForSong(cleanCantor, cleanMusica, p1, idx1);

    const buildDedicationHtml = (p: { nome: string; cidade: string; para: string }, ouvinteFrase: string) => `
      <span class="pedido-musical-item" style="display:inline-flex; align-items:center; gap:8px;">
        <span style="color:#00ff88; font-weight:900;">★</span>
        <strong style="color:var(--yellow); font-weight:800;">${escapeDailyHtml(p.nome)} (${escapeDailyHtml(p.cidade)})</strong>
        <span style="color:#ffffff;">pediu</span>
        <strong style="color:#00ff88; font-weight:800;">${escapeDailyHtml(cleanMusica)}</strong>
        <span style="color:#cbd5e1;">de</span>
        <strong style="color:#38bdf8; font-weight:800;">${escapeDailyHtml(cleanCantor)}</strong>
        <span style="color:#e2e8f0; font-style:italic;">— 💬 "${escapeDailyHtml(ouvinteFrase)}"</span>
      </span>
    `;

    track.innerHTML = buildDedicationHtml(p1, frase1);
  }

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
    'axe': 'Pediu Tocou',
    'blues': 'Pediu Tocou',
    'bossa nova': 'Pediu Tocou',
    'country': 'Pediu Tocou',
    'eletronica e house': 'Pediu Tocou',
    'forro': 'Pediu Tocou',
    'funk': 'Pediu Tocou',
    'funk 2000': 'Pediu Tocou',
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
    'top dance anos 2000': 'Pediu Tocou',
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
    'brasil lider mix': 'Toca Tudo Líder',
    'jornalismo': 'Jornalismo',
    'top 10 gospel': 'Top 10 Gospel',
    'top 10': 'Top 10',
    'top brasil': 'Top Brasil',
    'uncao catolica': 'Unção Católica',
    'voce que manda': 'Você Que Manda',
    'volume maximo': 'Volume Máximo',
    'zona livre': 'Zona Livre',
    'zona mix': 'Zona Mix'
  };

  function cleanProgramName(raw: string): string {
    const namedMpb = resolveClientMpbTrackMeta(raw);
    if (namedMpb) return namedMpb.program;
    const namedTrack = resolveDirectClientSongMeta(raw);
    if (namedTrack) return namedTrack.program;
    const cleaned = stripBlocoArtifacts(raw);
    if (!cleaned) return '';
    const norm = normBreakText(cleaned);
    const sortedEntries = Object.entries(OFFICIAL_PROGRAM_DISPLAY_MAP).sort((a, b) => b[0].length - a[0].length);
    for (const [key, label] of sortedEntries) {
      if (norm === key) return label;
      if (norm.startsWith(`${key} `)) {
        const suffix = cleaned.slice(key.length).trim()
          .replace(/\bfds\b/gi, 'Fim de Semana')
          .replace(/\bfim de semana\b/gi, 'Fim de Semana');
        return suffix ? `${label} ${suffix}` : label;
      }
    }
    if (isJournalismProgramName(cleaned)) {
      return /\bjornalismo\b/i.test(norm) ? 'Jornalismo' : cleaned;
    }
    return cleaned;
  }

  let ledCycleTimer: any = null;
  let ledCyclePhase: 'programa' | 'pause1' | 'tocando' | 'pause2' | 'hora' | 'pause3' | 'saudacao_led' | 'saudacao_tempo_led' | 'boas_festas_led' | 'pause4' | 'estacao_led' | 'pause5' | 'stream_info_led' | 'pause6' | 'intervalo_led' = 'programa';
  let currentLedCycleKey = '';
  let ledGreetingPhraseIdx = 0;
  let justReturnedFromIntervalUntil = 0;
  let spLedWeather: { tempText: string; conditionText: string; iconHtml: string } = {
    tempText: '',
    conditionText: '',
    iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><circle cx="12" cy="12" r="5" fill="#ffd700"/><g stroke="#ffd700" stroke-width="2" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="6.3" y2="6.3"/><line x1="17.7" y1="17.7" x2="19.1" y2="19.1"/><line x1="17.7" y1="6.3" x2="19.1" y2="4.9"/><line x1="4.9" y1="19.1" x2="6.3" y2="17.7"/></g></svg>'
  };

  function getSpWeatherConditionInfo(wmoCode: number, isDay: number, tempC: number, precipMm = 0, cloudCover = 40): { conditionText: string; iconHtml: string } {
    if (wmoCode >= 95) {
      return {
        conditionText: 'Tempestade',
        iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M6 15a4 4 0 0 1 0-8 5 5 0 0 1 9.7-1.2A3.5 3.5 0 0 1 18 15H6z" fill="#cbd5e1"/><polygon points="12,15 9,20 12,20 10.5,23 15.5,18 12.5,18" fill="#ffd700"/></svg>'
      };
    }
    if ((wmoCode >= 71 && wmoCode <= 77) || (wmoCode >= 85 && wmoCode <= 86)) {
      return {
        conditionText: 'Nevando',
        iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M6 14a4 4 0 0 1 0-8 5 5 0 0 1 9.7-1.2A3.5 3.5 0 0 1 18 14H6z" fill="#e2e8f0"/><circle cx="9" cy="18.5" r="1.3" fill="#bae6fd"/><circle cx="13" cy="20" r="1.3" fill="#bae6fd"/><circle cx="16.5" cy="18" r="1.3" fill="#bae6fd"/></svg>'
      };
    }
    if ((wmoCode >= 61 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82) || (wmoCode >= 51 && wmoCode <= 57 && precipMm >= 0.2)) {
      return {
        conditionText: 'Chovendo',
        iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M6 14a4 4 0 0 1 0-8 5 5 0 0 1 9.7-1.2A3.5 3.5 0 0 1 18 14H6z" fill="#cbd5e1"/><line x1="8" y1="17" x2="7" y2="21" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="17" x2="11" y2="21" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/><line x1="16" y1="17" x2="15" y2="21" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/></svg>'
      };
    }
    if (wmoCode === 45 || wmoCode === 48) {
      return {
        conditionText: 'Neblina',
        iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M5 13a3.5 3.5 0 0 1 0-7 4.5 4.5 0 0 1 8.8-1A3 3 0 0 1 17 13H5z" fill="#cbd5e1"/><line x1="4" y1="16.5" x2="20" y2="16.5" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><line x1="6" y1="20" x2="18" y2="20" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>'
      };
    }
    if (wmoCode === 3 || cloudCover >= 70) {
      return {
        conditionText: tempC <= 15 ? 'Frio e Nublado' : 'Nublado',
        iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M6 17a4 4 0 0 1 0-8 5 5 0 0 1 9.7-1.2A3.5 3.5 0 0 1 18 17H6z" fill="#cbd5e1"/></svg>'
      };
    }
    if (wmoCode === 1 || wmoCode === 2 || cloudCover >= 30 || (wmoCode >= 51 && wmoCode <= 57 && cloudCover > 20)) {
      return {
        conditionText: 'Parcialmente Nublado',
        iconHtml: isDay === 0
          ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M15.5 4.5a5.5 5.5 0 0 0 4 4A5.5 5.5 0 1 1 11.5 3a5.5 5.5 0 0 0 4 1.5z" fill="#fde047"/><path d="M6 18a3.5 3.5 0 0 1 0-7 4.5 4.5 0 0 1 8.6-1A3 3 0 0 1 16 18H6z" fill="#cbd5e1"/></svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><circle cx="8" cy="8" r="3.5" fill="#ffd700"/><path d="M7 17a3.5 3.5 0 0 1 0-7 4.5 4.5 0 0 1 8.6-1A3 3 0 0 1 17 17H7z" fill="#e2e8f0"/></svg>'
      };
    }
    if (tempC <= 15) {
      return {
        conditionText: isDay === 0 ? 'Noite Fria' : 'Frio',
        iconHtml: isDay === 0
          ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M16 4a6 6 0 1 0 4 10.5A7 7 0 1 1 16 4z" fill="#bae6fd"/></svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><circle cx="12" cy="12" r="5" fill="#fde047"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#bae6fd" stroke-width="2" stroke-linecap="round"/></svg>'
      };
    }
    if (isDay === 0) {
      return {
        conditionText: 'Noite Limpa',
        iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><path d="M16 4a6 6 0 1 0 4 10.5A7 7 0 1 1 16 4z" fill="#fde047"/></svg>'
      };
    }
    return {
      conditionText: 'Ensolarado',
      iconHtml: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" style="display:block; flex-shrink:0;"><circle cx="12" cy="12" r="5" fill="#ffd700"/><g stroke="#ffd700" stroke-width="2" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.9" y1="4.9" x2="6.3" y2="6.3"/><line x1="17.7" y1="17.7" x2="19.1" y2="19.1"/><line x1="17.7" y1="6.3" x2="19.1" y2="4.9"/><line x1="4.9" y1="19.1" x2="6.3" y2="17.7"/></g></svg>'
    };
  }

  async function refreshSpLedWeather() {
    try {
      const rApi = await fetch('/api/weather/sp');
      if (rApi.ok) {
        const dApi: any = await rApi.json();
        if (typeof dApi?.temp === 'number' && !isNaN(dApi.temp)) {
          const apiCloud = Number(dApi.cloudCover ?? 40);
          const info = getSpWeatherConditionInfo(
            Number(dApi.wmoCode ?? 2),
            Number(dApi.isDay ?? 1),
            dApi.temp,
            Number(dApi.precipMm ?? 0),
            apiCloud
          );
          const rawCond = String(dApi.condition || '').trim();
          const finalCond = (!rawCond || (/ensolarado|sol/i.test(rawCond) && info.conditionText !== 'Ensolarado'))
            ? info.conditionText
            : rawCond;
          spLedWeather = {
            tempText: `${Math.round(dApi.temp)}°C`,
            conditionText: finalCond,
            iconHtml: info.iconHtml
          };
          return;
        }
      }
    } catch {}
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-23.548&longitude=-46.636&current=temperature_2m,weather_code,is_day,precipitation,rain,showers,cloud_cover&timezone=America/Sao_Paulo');
      if (r.ok) {
        const d: any = await r.json();
        const cur = d?.current;
        const t = cur?.temperature_2m;
        const wc = Number(cur?.weather_code ?? 0);
        const isDay = Number(cur?.is_day ?? 1);
        const precipMm = Math.max(Number(cur?.precipitation ?? 0) || 0, Number(cur?.rain ?? 0) || 0, Number(cur?.showers ?? 0) || 0);
        const cloudCover = Number(cur?.cloud_cover ?? 40);
        if (typeof t === 'number' && !isNaN(t)) {
          const info = getSpWeatherConditionInfo(wc, isDay, t, precipMm, cloudCover);
          spLedWeather = {
            tempText: `${Math.round(t)}°C`,
            conditionText: info.conditionText,
            iconHtml: info.iconHtml
          };
        }
      }
    } catch {}
  }
  void refreshSpLedWeather();
  setInterval(refreshSpLedWeather, 10 * 60 * 1000);

  const NOTIF_ICON_URL = '/api/image-proxy?url=' + encodeURIComponent('https://image.singular.live/ac460c37840392a53fe5eb678e5f993d/images/6bfuHHblscTbvXLTnnB369_w1920h2025.png') + '&cat=crest';
  let programNotifEnabled = false;
  let lastNotifiedOfficialProgram = '';
  let programNotifBootstrapped = false;
  let radioStateBootstrapped = false;
  let lastIntervalNotifAt = 0;
  let lastIntervalReturnNotifAt = 0;
  let notifSwRegistration: ServiceWorkerRegistration | null = null;
  let lastKnownPermission: string = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';

  async function ensureNotifServiceWorker(): Promise<ServiceWorkerRegistration | null> {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
    try {
      let reg: ServiceWorkerRegistration | undefined =
        notifSwRegistration ||
        (await navigator.serviceWorker.getRegistration('/')) ||
        (await navigator.serviceWorker.getRegistration('/sw.js')) ||
        (await navigator.serviceWorker.getRegistration());
      if (!reg) {
        reg = await navigator.serviceWorker.register('/sw.js');
      }
      notifSwRegistration = reg || null;
      if (reg && !reg.active) {
        const readyReg = await Promise.race<ServiceWorkerRegistration | null>([
          navigator.serviceWorker.ready,
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500))
        ]);
        if (readyReg) {
          notifSwRegistration = readyReg;
          return readyReg;
        }
      }
      return reg || null;
    } catch {
      return null;
    }
  }

  function showNotifStatusToast(message: string, actionUrl?: string) {
    try {
      let toast = document.getElementById('radioNotifToast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'radioNotifToast';
        toast.style.cssText = 'position:fixed;bottom:92px;right:16px;z-index:100020;background:#0f172a;color:#ffffff;border:1.5px solid #00ff88;border-radius:12px;padding:10px 14px;font-size:12px;font-weight:700;max-width:320px;box-shadow:0 10px 28px rgba(0,0,0,0.4);transition:opacity 0.25s ease;';
        document.body.appendChild(toast);
      }
      if (actionUrl) {
        toast.innerHTML = `<div>${escapeDailyHtml(message)}</div><a href="${escapeDailyHtml(actionUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;padding:4px 10px;border-radius:8px;background:#00ff88;color:#052e16;font-weight:900;font-size:11px;text-decoration:none;">Abrir em nova guia para notificar na barra</a>`;
      } else {
        toast.textContent = message;
      }
      toast.style.opacity = '1';
      toast.style.display = 'block';
      clearTimeout((toast as any).__hideTimer);
      (toast as any).__hideTimer = setTimeout(() => {
        if (toast) toast.style.opacity = '0';
        setTimeout(() => { if (toast) toast.style.display = 'none'; }, 260);
      }, actionUrl ? 7500 : 4200);
    } catch {}
  }

  function syncNotificationPermissionState(triggerWelcomeIfNewlyGranted: boolean = false): boolean {
    if (typeof Notification === 'undefined') return false;
    const perm = Notification.permission;
    const becameGranted = perm === 'granted' && lastKnownPermission !== 'granted';
    lastKnownPermission = perm;
    if (perm === 'granted') {
      programNotifEnabled = true;
      try { localStorage.setItem('radio_program_notif_enabled', '1'); } catch {}
      if (triggerWelcomeIfNewlyGranted && becameGranted) {
        void ensureNotifServiceWorker().then(() =>
          dispatchDevicePushNotification(
            'Rádio Brasil Líder FM 87,9 — Avisos Ativos',
            'Você receberá na barra do celular quando começar cada programa, entrar no intervalo e voltar ao vivo!',
            `radio-push-ready-${Date.now()}`,
            NOTIF_ICON_URL
          )
        );
      }
      return true;
    }
    programNotifEnabled = false;
    return false;
  }

  syncNotificationPermissionState(false);

  try {
    const wAny = window as any;
    wAny.pushalertbyiw = wAny.pushalertbyiw || [];
    wAny.pushalertbyiw.push([
      'onSuccess',
      () => {
        syncNotificationPermissionState(true);
      }
    ]);
  } catch {}
  setInterval(() => {
    syncNotificationPermissionState(true);
  }, 3000);

  function playGentleProgramAlertChime() {
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const playTone = (freq: number, start: number, dur: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.06, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };
      playTone(587.33, 0, 0.14);
      playTone(880.0, 0.12, 0.22);
      setTimeout(() => { try { ctx.close(); } catch {} }, 600);
    } catch {}
  }

  function showInAppProgramBanner(title: string, body: string, iconUrl: string, centerOnPc: boolean = true) {
    try {
      let banner = document.getElementById('radioProgramAlertBanner');
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'radioProgramAlertBanner';
        document.body.appendChild(banner);
      }
      const isPc = window.innerWidth > 768 && centerOnPc;
      if (isPc) {
        banner.style.cssText = 'position:fixed;top:50%;left:50%;right:auto;bottom:auto;transform:translate(-50%,-50%) scale(1);z-index:100025;background:linear-gradient(135deg,#071633,#0c234d);color:#ffffff;border:2px solid #00ff88;border-radius:18px;padding:18px 22px;width:min(440px,calc(100vw - 32px));box-shadow:0 22px 54px rgba(0,0,0,0.65),0 0 28px rgba(0,255,136,0.28);display:flex;align-items:center;gap:14px;transition:opacity 0.28s ease, transform 0.28s ease;';
      } else {
        banner.style.cssText = 'position:fixed;top:76px;left:50%;right:auto;bottom:auto;transform:translateX(-50%);z-index:100025;background:linear-gradient(135deg,#071633,#0c234d);color:#ffffff;border:1.5px solid #00ff88;border-radius:16px;padding:12px 14px;width:min(360px,calc(100vw - 20px));box-shadow:0 16px 38px rgba(0,0,0,0.48);display:flex;align-items:center;gap:12px;transition:opacity 0.28s ease, transform 0.28s ease;';
      }
      banner.innerHTML = `
        <img src="${iconUrl}" alt="Brasil Líder FM" style="width:${isPc ? '50px' : '42px'};height:${isPc ? '50px' : '42px'};border-radius:12px;object-fit:cover;flex-shrink:0;border:1.5px solid rgba(255,223,0,0.55);" />
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
            <span style="width:8px;height:8px;border-radius:50%;background:#00ff88;box-shadow:0 0 8px #00ff88;display:inline-block;"></span>
            <span style="font-size:${isPc ? '11px' : '10px'};font-weight:900;color:#ffdf00;letter-spacing:0.6px;text-transform:uppercase;">${escapeDailyHtml(title)}</span>
          </div>
          <div style="font-size:${isPc ? '15.5px' : '12.5px'};font-weight:800;color:#ffffff;line-height:1.3;word-break:break-word;">${escapeDailyHtml(body)}</div>
        </div>
        <button type="button" aria-label="Fechar aviso" onclick="const b=document.getElementById('radioProgramAlertBanner');if(b){b.style.display='none';}" style="background:rgba(255,255,255,0.14);border:none;color:#cbd5e1;width:28px;height:28px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:12px;">
          <i class="fa-solid fa-xmark"></i>
        </button>
      `;
      banner.style.display = 'flex';
      banner.style.opacity = '1';
      clearTimeout((banner as any).__hideTimer);
      (banner as any).__hideTimer = setTimeout(() => {
        if (!banner) return;
        banner.style.opacity = '0';
        setTimeout(() => { if (banner) banner.style.display = 'none'; }, 300);
      }, 6500);
    } catch {}
  }

  function syncProgramNotifButtonUI() {
    // Notificações gerenciadas exclusivamente pelo PushAlert Unified Code no <head>
  }
  syncProgramNotifButtonUI();

  async function dispatchDevicePushNotification(title: string, body: string, tag: string, iconUrl: string) {
    if (!syncNotificationPermissionState(false)) return;
    const opts: any = {
      body,
      icon: iconUrl,
      badge: iconUrl,
      tag,
      renotify: true,
      silent: false,
      vibrate: [200, 80, 200],
      requireInteraction: false,
      data: { url: window.location.href }
    };

    try {
      const reg = await ensureNotifServiceWorker();
      if (reg && reg.active && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, opts);
        return;
      }
      if ('serviceWorker' in navigator) {
        const readyReg = await Promise.race<ServiceWorkerRegistration | null>([
          navigator.serviceWorker.ready,
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000))
        ]);
        if (readyReg && typeof readyReg.showNotification === 'function') {
          await readyReg.showNotification(title, opts);
          return;
        }
      }
    } catch {}

    try {
      new Notification(title, opts);
    } catch {}
  }

  window.toggleProgramNotifications = async () => {
    const turningOn = !programNotifEnabled;
    if (!turningOn) {
      programNotifEnabled = false;
      programNotifBootstrapped = true;
      radioStateBootstrapped = true;
      try { localStorage.setItem('radio_program_notif_enabled', '0'); } catch {}
      syncProgramNotifButtonUI();
      showNotifStatusToast('Notificações pausadas.');
      return;
    }

    try {
      const pa = (window as any).PushAlertCo;
      if (pa && typeof pa.forceSubscribe === 'function') {
        pa.forceSubscribe();
      } else if (Array.isArray((window as any).pushalertbyiw)) {
        (window as any).pushalertbyiw.push(['forceSubscribe']);
      }
    } catch {}

    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {}
    }

    await ensureNotifServiceWorker();
    syncNotificationPermissionState(false);

    programNotifEnabled = true;
    programNotifBootstrapped = true;
    radioStateBootstrapped = true;
    try { localStorage.setItem('radio_program_notif_enabled', '1'); } catch {}
    syncProgramNotifButtonUI();

    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    const isInIframe = (() => {
      try { return window.self !== window.top; } catch { return true; }
    })();

    if (perm === 'granted') {
      showNotifStatusToast('Notificações ativadas na barra do celular e computador!');
    } else if (perm === 'denied' && isInIframe) {
      showNotifStatusToast('O navegador bloqueou notificações dentro desta janela incorporada.', window.location.href);
    } else if (perm === 'denied') {
      showNotifStatusToast('Libere "Notificações" nas configurações deste site no navegador para aparecer na barra do celular.');
    } else {
      showNotifStatusToast('Avisos ativados! Você receberá alertas na barra do dispositivo.');
    }
    void notifyProgramStarted(currentProgramName || 'Brasil Líder FM 87,9', true);
  };

  async function notifyProgramStarted(
    programRaw: string,
    isTestActivation: boolean = false,
    customTitle?: string,
    customBody?: string
  ) {
    const cleaned = cleanProgramName(programRaw || '');
    if (!cleaned || (!isTestActivation && !isOfficialRadioProgram(cleaned))) return;
    if (!programNotifBootstrapped && !isTestActivation) {
      programNotifBootstrapped = true;
      lastNotifiedOfficialProgram = cleaned;
      return;
    }
    if (!isTestActivation && cleaned === lastNotifiedOfficialProgram && !customTitle) return;
    lastNotifiedOfficialProgram = cleaned;

    const title = customTitle || `🎙️ Começou: ${cleaned} — Brasil Líder FM`;
    const body = customBody || (isTestActivation
      ? `Avisos ativados! Programa no ar: ${cleaned}`
      : `No ar agora na Brasil Líder FM 87,9: ${cleaned}`);

    if (!syncNotificationPermissionState(false) && !programNotifEnabled) return;
    playGentleProgramAlertChime();

    try {
      if ('mediaSession' in navigator && typeof (window as any).MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new (window as any).MediaMetadata({
          title: cleaned,
          artist: 'Rádio Brasil Líder FM 87,9',
          album: 'Programação Ao Vivo',
          artwork: [{ src: NOTIF_ICON_URL, sizes: '512x512', type: 'image/png' }]
        });
      }
    } catch {}

    await dispatchDevicePushNotification(
      title,
      body,
      `program-start-${cleaned.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      NOTIF_ICON_URL
    );
  }

  const NEWS_NOTIF_INTERVAL_MS = 30 * 60 * 1000;
  let newsNotifBootstrapped = false;
  const seenNewsHeadlineKeys = new Set<string>();
  const pendingNewsNotifQueue: Array<{ source: string; title: string }> = [];
  const latestNewsFallbackQueue: Array<{ source: string; title: string }> = [];
  let newsFallbackCursor = 0;
  let lastNewsNotifSentAt = (() => {
    try {
      const saved = Number(localStorage.getItem('radio_last_news_notif_ts') || '0');
      return isFinite(saved) && saved > 0 ? saved : 0;
    } catch {
      return 0;
    }
  })();

  function maybeDispatchPeriodicNewsNotif(allowFallback: boolean = true) {
    if (!programNotifEnabled || !newsNotifBootstrapped) return;
    const now = Date.now();
    if (lastNewsNotifSentAt > 0 && now - lastNewsNotifSentAt < NEWS_NOTIF_INTERVAL_MS) return;

    let picked: Array<{ source: string; title: string }> = [];
    if (pendingNewsNotifQueue.length > 0) {
      picked = pendingNewsNotifQueue.splice(0, 2);
    } else if (allowFallback && latestNewsFallbackQueue.length > 0) {
      const first = latestNewsFallbackQueue[newsFallbackCursor % latestNewsFallbackQueue.length];
      newsFallbackCursor = (newsFallbackCursor + 1) % latestNewsFallbackQueue.length;
      picked = [first];
      if (latestNewsFallbackQueue.length > 1) {
        const second = latestNewsFallbackQueue[newsFallbackCursor % latestNewsFallbackQueue.length];
        newsFallbackCursor = (newsFallbackCursor + 1) % latestNewsFallbackQueue.length;
        if (second && second.title !== first.title) picked.push(second);
      }
    }

    if (picked.length === 0) return;

    lastNewsNotifSentAt = now;
    try { localStorage.setItem('radio_last_news_notif_ts', String(now)); } catch {}

    const rawBody = picked
      .map((p) => `${p.source}: ${p.title}`)
      .join(' • ');
    const summaryBody = rawBody.length > 180 ? `${rawBody.slice(0, 177)}...` : rawBody;

    void dispatchDevicePushNotification(
      'Brasil Líder FM • Giro de Notícias',
      summaryBody,
      `news-digest-${now}`,
      NOTIF_ICON_URL
    );
  }

  function processIncomingNewsForNotif(sourceLabel: string, items: any[]) {
    if (!Array.isArray(items) || items.length === 0) return;
    const cleanSource = String(sourceLabel || 'Última Notícia').trim();
    for (const item of items.slice(0, 6)) {
      const rawT = typeof item === 'string'
        ? item.replace(/<[^>]+>/g, ' ')
        : (item?.title || item?.titulo || '');
      const norm = stripBlocoArtifacts(String(rawT || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      if (norm.length < 14) continue;
      if (!latestNewsFallbackQueue.some((e) => e.title === norm)) {
        latestNewsFallbackQueue.unshift({ source: cleanSource, title: norm });
        if (latestNewsFallbackQueue.length > 18) latestNewsFallbackQueue.pop();
      }
      const key = `${cleanSource}::${norm.toLowerCase().slice(0, 90)}`;
      if (!seenNewsHeadlineKeys.has(key)) {
        seenNewsHeadlineKeys.add(key);
        if (seenNewsHeadlineKeys.size > 1500) {
          const oldest = seenNewsHeadlineKeys.values().next().value;
          if (oldest) seenNewsHeadlineKeys.delete(oldest);
        }
        if (newsNotifBootstrapped && !pendingNewsNotifQueue.some((e) => e.title === norm)) {
          pendingNewsNotifQueue.push({ source: cleanSource, title: norm });
          if (pendingNewsNotifQueue.length > 24) pendingNewsNotifQueue.shift();
        }
      }
    }
    if (newsNotifBootstrapped) {
      maybeDispatchPeriodicNewsNotif(false);
    }
  }
  setInterval(() => maybeDispatchPeriodicNewsNotif(true), 60 * 1000);

  function getBrazilSeasonLedInfo(): { seasonName: string; phrase: string } {
    const now = new Date();
    let month = now.getMonth() + 1;
    let day = now.getDate();
    try {
      const spParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(now).split('-');
      if (spParts.length === 3) {
        month = parseInt(spParts[1], 10);
        day = parseInt(spParts[2], 10);
      }
    } catch {}
    const md = month * 100 + day;

    let seasonName = 'PRIMAVERA';
    let phrases: string[] = [];

    if (md >= 1221 || md <= 319) {
      seasonName = 'VERÃO';
      phrases = [
        'Dias ensolarados e energia lá em cima na Rádio Brasil Líder FM!',
        'Verão com os maiores sucessos, muita praia, alegria e música boa!',
        'Hidrate-se e curta o melhor ritmo do verão 24 horas no ar!',
        'Calor, alto-astral e a trilha sonora perfeita do seu verão!',
        'No verão brasileiro, a Rádio Brasil Líder FM acompanha você em todo lugar!'
      ];
    } else if (md >= 320 && md <= 620) {
      seasonName = 'OUTONO';
      phrases = [
        'Clima ameno e seleção especial de sucessos neste outono!',
        'O charme do outono combina com grandes clássicos na Brasil Líder FM!',
        'Tardes agradáveis com música de qualidade e informação em tempo real!',
        'Estação de renovação: aproveite cada momento ao som da Brasil Líder!',
        'Outono no Brasil com muito aconchego e os melhores hits para você!'
      ];
    } else if (md >= 621 && md <= 921) {
      seasonName = 'INVERNO';
      phrases = [
        'Para aquecer o inverno, os melhores sucessos tocam na Brasil Líder FM!',
        'Frio lá fora e música quente 24 horas no ar para você!',
        'Café quentinho e a melhor programação do rádio neste inverno!',
        'No inverno brasileiro, sinta o abraço musical da Rádio Brasil Líder!',
        'Noites frias com grandes clássicos românticos e companhia ao vivo!'
      ];
    } else {
      seasonName = 'PRIMAVERA';
      phrases = [
        'Estação das flores! A primavera traz cor, leveza e muita música boa!',
        'Primavera no ar com sucessos vibrantes na Rádio Brasil Líder FM!',
        'Tempo de florescer, sorrir e curtir a melhor programação 24 horas!',
        'A beleza da primavera embala o seu dia na Rádio Brasil Líder FM!',
        'Primavera cheia de vida, esperança e grandes hits para você!'
      ];
    }

    const fiveHourSlot = Math.floor(Date.now() / (5 * 3600 * 1000)) % phrases.length;
    return { seasonName, phrase: phrases[fiveHourSlot] };
  }

  function getLedSaudacaoPorHorario(): string {
    const agora = new Date();
    const horaNum = parseInt(
      new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        hour12: false
      }).format(agora),
      10
    );
    const h = isNaN(horaNum) ? agora.getHours() : horaNum;

    let frases: string[] = [];
    if (h >= 5 && h < 12) {
      frases = [
        'A Rádio Brasil Líder deseja para você uma ótima manhã!',
        'Bom dia! Comece a sua manhã com os maiores sucessos na Rádio Brasil Líder FM!',
        'Que a sua manhã seja produtiva e cheia de alegria na Rádio Brasil Líder!'
      ];
    } else if (h >= 12 && h < 18) {
      frases = [
        'A Rádio Brasil Líder deseja para você uma ótima tarde!',
        'Boa tarde! Música boa e informação ao vivo na Rádio Brasil Líder FM!',
        'Aproveite a sua tarde na melhor companhia da Rádio Brasil Líder!'
      ];
    } else if (h >= 18 && h < 24) {
      frases = [
        'A Rádio Brasil Líder deseja para você uma ótima noite!',
        'Boa noite! Relaxe e curta grandes sucessos na Rádio Brasil Líder FM!',
        'Sua noite com os maiores clássicos e notícias na Rádio Brasil Líder!'
      ];
    } else {
      frases = [
        'A Rádio Brasil Líder deseja para você uma ótima madrugada!',
        'Boa madrugada! Seguimos 24 horas ao vivo com você na Rádio Brasil Líder FM!',
        'Na madrugada, a melhor seleção musical toca na Rádio Brasil Líder!'
      ];
    }

    const frase = frases[ledGreetingPhraseIdx % frases.length];
    ledGreetingPhraseIdx = (ledGreetingPhraseIdx + 1) % frases.length;
    return frase;
  }

  // Anel circular de progresso ao redor do botão Play/Pause (#playerPlayProgressCircle) atualizado no listener timeupdate / timer único abaixo
  const PLAY_RING_CIRCUMFERENCE = 2 * Math.PI * 21; // r=21 => ~131.95

  let activeLedAnimationCleanup: (() => void) | null = null;
  let isLedPassActive = false;
  let ledSequenceStepCursor = 0;
  let liveHoroscopeReadings: Record<string, string> = {};
  let horoscopeFetchedDateKey = '';
  let horoscopeFetchPromise: Promise<void> | null = null;

  function ensureDailyHoroscopeLoaded() {
    const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
    if (horoscopeFetchedDateKey === todayKey) return;
    if (horoscopeFetchPromise) return;
    horoscopeFetchedDateKey = todayKey;
    horoscopeFetchPromise = fetch('/api/horoscopo', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: any) => {
        if (d && d.readingsBySign && typeof d.readingsBySign === 'object') {
          liveHoroscopeReadings = { ...liveHoroscopeReadings, ...d.readingsBySign };
          wakeTickerForLoadedTopics(['horoscopo_dia']);
        }
      })
      .catch(() => {})
      .finally(() => {
        horoscopeFetchPromise = null;
      });
  }
  ensureDailyHoroscopeLoaded();

  function startLedSequenceCycle(forceRestart: boolean = false, startAtPhase: 'programa' | 'tocando' | 'intervalo_led' | 'retorno_led' = 'programa') {
    const trackInfoEl = $('playerTrackInfo');
    const trackContainer = $('playerLedTrack');
    const textEl = $('playerLedText');
    if (!trackInfoEl || !trackContainer || !textEl) return;

    ensureDailyHoroscopeLoaded();

    const isIntervalStateChange = startAtPhase === 'intervalo_led' || startAtPhase === 'retorno_led' || radioInInterval;
    // Regra crítica anti-piscamento: nunca interrompe no meio uma passagem já em andamento no LED por causa de polling rotineiro
    if (isLedPassActive && !isIntervalStateChange) {
      return;
    }

    const ledRawSource = currentLedPlayedProgram || currentProgramName || '';
    const recArtistRaw = hasRecognizedSong && recognizedArtistName ? recognizedArtistName : currentArtistName || '';
    const recSongRaw = hasRecognizedSong && recognizedSongName ? recognizedSongName : currentSongName || '';
    const recArtistClean = stripBlocoArtifacts(recArtistRaw);
    const recSongClean = stripBlocoArtifacts(recSongRaw);
    const isJournalismNow = !radioInInterval && isJournalismOnAirNow(ledRawSource);
    const hasRecognizedNow = !radioInInterval && !isJournalismNow && isMusicaRealValida(recArtistClean, recSongClean);
    const cycleKey = radioInInterval ? 'LED_INT_INTERVALO' : `LED_CYCLE__${hasRecognizedNow ? `${recArtistClean}-${recSongClean}` : 'ACTIVE'}`;

    if (!forceRestart && !isIntervalStateChange && currentLedCycleKey === cycleKey && (ledCycleTimer || isLedPassActive)) {
      return;
    }
    currentLedCycleKey = cycleKey;

    if (activeLedAnimationCleanup) {
      activeLedAnimationCleanup();
      activeLedAnimationCleanup = null;
    }
    if (ledCycleTimer) {
      clearTimeout(ledCycleTimer);
      ledCycleTimer = null;
    }
    isLedPassActive = false;

    const triggerSingleScrollPass = (htmlContent: string, charLen: number, onPassFinished: () => void) => {
      if (activeLedAnimationCleanup) {
        activeLedAnimationCleanup();
        activeLedAnimationCleanup = null;
      }
      if (ledCycleTimer) {
        clearTimeout(ledCycleTimer);
        ledCycleTimer = null;
      }

      isLedPassActive = true;
      trackContainer.classList.remove('marquee-active', 'led-single-pass');
      textEl.style.animation = 'none';
      trackInfoEl.innerHTML = htmlContent;
      void textEl.offsetWidth;

      const measuredTextWidth = Math.max(textEl.scrollWidth || 0, (charLen + 4) * 7.5);
      const containerWidth = Math.max(trackContainer.clientWidth || 0, 260);
      const totalTravelPx = measuredTextWidth + containerWidth + 32;
      const passSec = Math.max(8, Math.min(24, Number((totalTravelPx / 72).toFixed(2))));

      textEl.style.setProperty('--led-start-x', `${containerWidth + 10}px`);
      textEl.style.setProperty('--led-end-x', `-${measuredTextWidth + 24}px`);
      textEl.style.setProperty('--led-pass-duration', `${passSec}s`);
      textEl.style.setProperty('--led-duration', `${passSec}s`);
      textEl.style.animation = `ledTickerMarquee ${passSec}s linear 1 forwards`;
      trackContainer.classList.add('led-single-pass');

      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        isLedPassActive = false;
        if (activeLedAnimationCleanup) {
          activeLedAnimationCleanup();
          activeLedAnimationCleanup = null;
        }
        if (ledCycleTimer) {
          clearTimeout(ledCycleTimer);
          ledCycleTimer = null;
        }
        onPassFinished();
      };

      const onAnimEnd = (ev: AnimationEvent) => {
        if (ev.target === textEl) {
          finishOnce();
        }
      };
      textEl.addEventListener('animationend', onAnimEnd);
      activeLedAnimationCleanup = () => {
        textEl.removeEventListener('animationend', onAnimEnd);
      };

      ledCycleTimer = setTimeout(() => {
        finishOnce();
      }, (passSec + 0.6) * 1000);
    };

    const runNextCycleStep = () => {
      if (radioInInterval) {
        const phrase = INTERVAL_PHRASES_POOL[currentIntervalPhraseIdx % INTERVAL_PHRASES_POOL.length];
        const htmlMsg = `<span style="color:#ffdf00; font-weight:900; margin-right:6px;">INTERVALO:</span> <span style="color:#ffffff; font-weight:800;">${escapeDailyHtml(phrase)}</span>`;
        triggerSingleScrollPass(htmlMsg, phrase.length + 14, () => {
          runNextCycleStep();
        });
        return;
      }

      ensureDailyHoroscopeLoaded();
      const activeSource = currentLedPlayedProgram || currentProgramName || '';
      const activeProgDisplay = activeSource ? cleanProgramName(activeSource) : '';
      const journalismLiveNow = isJournalismOnAirNow(activeSource);
      const artNow = stripBlocoArtifacts(hasRecognizedSong && recognizedArtistName ? recognizedArtistName : currentArtistName || '');
      const sngNow = stripBlocoArtifacts(hasRecognizedSong && recognizedSongName ? recognizedSongName : currentSongName || '');
      const hasValidMusicNow = !journalismLiveNow && isMusicaRealValida(artNow, sngNow);

      const seq = buildLedDisplaySequence({
        hasValidMusic: hasValidMusicNow,
        artist: artNow,
        song: sngNow,
        program: activeProgDisplay,
        now: new Date(),
        phraseIndex: ledGreetingPhraseIdx
      });

      const idx = ledSequenceStepCursor % seq.length;
      const item = seq[idx];
      ledSequenceStepCursor = (idx + 1) % seq.length;
      if (item.phase === 'saudacao') {
        ledGreetingPhraseIdx = (ledGreetingPhraseIdx + 1) % 3;
      }
      ledCyclePhase = item.phase === 'tocando' ? 'tocando' : 'programa';

      let htmlMsg = '';
      if (item.phase === 'toca_tudo_lider' || item.phase === 'ouvinte_conectado') {
        htmlMsg = `<span style="color:#00ff88; font-weight:900;">${escapeDailyHtml(item.text)}</span>`;
      } else if (item.phase === 'tocando') {
        htmlMsg = `<span style="color:#ffd700; font-weight:900; margin-right:6px;">${escapeDailyHtml(item.label)}</span> <span style="color:#ffffff; font-weight:800;">${escapeDailyHtml(item.text)}</span>`;
      } else if (item.phase === 'saudacao') {
        htmlMsg = `<span style="color:#ffd700; font-weight:900; margin-right:6px;">${escapeDailyHtml(item.label)}</span> <span style="color:#e2e8f0; font-weight:700;">${escapeDailyHtml(item.text)}</span>`;
      } else {
        htmlMsg = `<span style="color:#ffd700; font-weight:900; margin-right:6px;">${escapeDailyHtml(item.label)}</span> <span style="color:#ffffff; font-weight:900;">${escapeDailyHtml(item.text)}</span>`;
      }

      triggerSingleScrollPass(htmlMsg, item.text.length + (item.label ? item.label.length + 2 : 0), () => {
        runNextCycleStep();
      });
    };

    if (startAtPhase === 'tocando' && hasRecognizedNow) {
      const idxMusic = buildLedDisplaySequence({
        hasValidMusic: true,
        artist: recArtistClean,
        song: recSongClean,
        program: cleanProgramName(ledRawSource),
        now: new Date(),
        phraseIndex: ledGreetingPhraseIdx
      }).findIndex((s) => s.phase === 'tocando');
      ledSequenceStepCursor = idxMusic >= 0 ? idxMusic : 0;
    } else if (startAtPhase === 'programa' || isIntervalStateChange) {
      ledSequenceStepCursor = 0;
    }
    runNextCycleStep();
  }

  function updatePlayerLed(cantor: string, musica: string) {
    if (radioInInterval) return;
    let cleanCantor = (cantor || 'Brasil Líder FM').trim();
    let cleanMusica = (musica || 'Ao Vivo 24h').trim();
    if (
      cleanCantor.toLowerCase().includes('vinheta') ||
      cleanMusica.toLowerCase().includes('vinheta') ||
      isIntervaloTrack(cleanCantor, cleanMusica)
    ) {
      cleanCantor = 'Brasil Líder FM';
      cleanMusica = '24 Horas No Ar';
    }
    currentArtistName = cleanCantor;
    currentSongName = cleanMusica;

    const titleStrongEl = $('playerTitleName');
    const prevSongTextEl = $('playerPrevSongText');

    const formatted = `${currentArtistName.toUpperCase()} - ${currentSongName.toUpperCase()}`;

    // Toda vez que sair uma música e entrar outra, o botão curtir do player não fica travado/clicado
    const isVinhetaMeta = formatted.includes('VINHETA') || formatted.includes('24 HORAS NO AR');
    let songChanged = false;
    if (formatted !== lastPlayedSongKey) {
      songChanged = true;
      if (
        lastPlayedSongKey &&
        !lastPlayedSongKey.includes('AO VIVO 24H') &&
        !lastPlayedSongKey.toLowerCase().includes('conectando') &&
        !lastPlayedSongKey.includes('CARREGANDO') &&
        !lastPlayedSongKey.includes('VINHETA') &&
        !lastPlayedSongKey.includes('PODCAST') &&
        !lastPlayedSongKey.toUpperCase().includes('MODELO') &&
        !lastPlayedSongKey.toUpperCase().includes('AUTODJ') &&
        !lastPlayedSongKey.includes('7626') &&
        !lastPlayedSongKey.includes('7578') &&
        !lastPlayedSongKey.includes('11978') &&
        !lastPlayedSongKey.toUpperCase().includes('MASCULINO') &&
        !lastPlayedSongKey.toUpperCase().includes('FEMININO') &&
        !lastPlayedSongKey.toUpperCase().includes('BRASIL LÍDER') &&
        !lastPlayedSongKey.toUpperCase().includes('BRASIL LIDER')
      ) {
        let pCantor = '';
        let pMusica = '';
        if (lastPlayedSongKey.includes(' - ')) {
          const parts = lastPlayedSongKey.split(' - ');
          pCantor = parts[0].trim();
          pMusica = parts.slice(1).join(' - ').trim();
        } else {
          pMusica = lastPlayedSongKey.trim();
        }

        if (isMusicaRealValida(pCantor, pMusica)) {
          previousPlayedTrack = lastPlayedSongKey;
          try { localStorage.setItem('radio_previous_played_track', previousPlayedTrack); } catch {}

          const agora = new Date();
          const horaStr = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit'
          }).format(agora);
          adicionarHistoricoTocouAs(horaStr, pCantor, pMusica);
        }
      }
      if (!isVinhetaMeta) {
        lastPlayedSongKey = formatted;
      }
      renderPedidoMusicalTicker();
      refreshListenerToastIfVisible();
    } else {
      refreshListenerToastIfVisible();
    }

    metadataTocandoAgora = formatted;

    if (prevSongTextEl) {
      prevSongTextEl.innerText = previousPlayedTrack;
    }
    if (titleStrongEl) {
      titleStrongEl.innerHTML = `<span style="color:#ffd700; font-size:11px; font-weight:900; letter-spacing:0.5px; margin-right:6px;">VOCÊ OUVIU:</span> <span id="playerPrevSongText" style="color:var(--text, #ffffff); font-size:12px; font-weight:700;">${previousPlayedTrack}</span>`;
      const metaTop = titleStrongEl.closest('.player-meta-top') as HTMLElement;
      if (metaTop) {
        metaTop.style.display = 'flex';
        metaTop.style.justifyContent = 'center';
        metaTop.style.alignItems = 'center';
        metaTop.style.width = '100%';
        metaTop.style.textAlign = 'center';
      }
    }

    const statusEl = $('playerStatus');
    if (statusEl && isPlaying) {
      const displaySong = (currentSongName && currentSongName !== 'Ao Vivo 24h' && !currentSongName.toLowerCase().includes('conectando'))
        ? currentSongName.toUpperCase()
        : (currentArtistName && currentArtistName !== 'Brasil Líder FM' ? `${currentArtistName} - ${currentSongName}`.toUpperCase() : 'BRASIL LÍDER FM');
      statusEl.innerHTML = `<span class="dot"></span> ${displaySong}`;
      statusEl.title = formatted;
    }

    if (!radioInInterval) {
      if (songChanged && isMusicaRealValida(cleanCantor, cleanMusica)) {
        const nextSeqIdx = buildLedDisplaySequence({
          hasValidMusic: true,
          artist: cleanCantor,
          song: cleanMusica,
          program: cleanProgramName(currentLedPlayedProgram || currentProgramName || ''),
          now: new Date(),
          phraseIndex: ledGreetingPhraseIdx
        }).findIndex((s) => s.phase === 'tocando');
        if (nextSeqIdx >= 0) {
          ledSequenceStepCursor = nextSeqIdx;
        }
      }
      startLedSequenceCycle(false, songChanged && isMusicaRealValida(cleanCantor, cleanMusica) ? 'tocando' : 'programa');
    }
    configMediaSession();
  }

  window.setRadioMetadata = (cantor: string, musica: string) => {
    updatePlayerLed(cantor, musica);
  };

  let feedbackToastTimeout: any = null;

  window.avaliarMusica = (tipo: 'curtir' | 'descurtir') => {
    let musicaNome = (currentSongName || '').trim();
    let cantorNome = (currentArtistName || '').trim();

    // Se a música ainda estiver com nome genérico, tenta obter do LED
    if (!musicaNome || musicaNome === 'Ao Vivo 24h' || musicaNome.toLowerCase().includes('conectando')) {
      const ledText = ($('playerTrackInfo')?.innerText || '').trim();
      if (ledText && ledText !== 'CARREGANDO METADADOS...' && !ledText.toLowerCase().includes('streamlock')) {
        if (ledText.includes(' - ')) {
          const parts = ledText.split(' - ');
          cantorNome = parts[0].trim();
          musicaNome = parts.slice(1).join(' - ').trim();
        } else {
          musicaNome = ledText;
        }
      } else {
        musicaNome = 'Programação Musical Brasil Líder FM';
      }
    }

    const btnCurtir = $('btnCurtirMusica');
    let isCurtido = false;

    if (btnCurtir) {
      const isAlreadyLiked = btnCurtir.classList.contains('active');
      if (isAlreadyLiked) {
        btnCurtir.classList.remove('active');
        isCurtido = false;
      } else {
        btnCurtir.classList.add('active');
        isCurtido = true;
      }
    }

    const toast = $('musicFeedbackToast');
    const toastMsg = $('musicFeedbackMsg');
    const toastIcon = $('musicFeedbackIcon');
    if (toast && toastMsg && toastIcon) {
      if (feedbackToastTimeout) clearTimeout(feedbackToastTimeout);
      const displayTrack = cantorNome && musicaNome ? `${cantorNome} - ${musicaNome}` : (musicaNome || cantorNome || 'Música');
      toast.classList.remove('dislike');

      if (isCurtido) {
        toast.classList.add('like');
        toastIcon.className = 'fa-solid fa-thumbs-up';
        toastMsg.textContent = `Você curtiu: ${displayTrack}`;
        adicionarMusicaCurtida(displayTrack);
      } else {
        toast.classList.remove('like');
        toastIcon.className = 'fa-regular fa-thumbs-up';
        toastMsg.textContent = `Você desfez o curtir: ${displayTrack}`;
        removerMusicaCurtida(displayTrack);
      }

      toast.classList.add('show');
      feedbackToastTimeout = setTimeout(() => {
        toast.classList.remove('show');
      }, 3500);
    }
  };

  function setPlaying() {
    isPlaying = true;
    isReconnecting = false;
    const icon = $('playerIcon');
    const status = $('playerStatus');
    const bar = $('radioPlayerBar') || document.querySelector('.player-bar');
    if (bar) bar.classList.add('is-playing');
    if (icon) icon.className = 'fa-solid fa-pause';
    if (status) {
      const displaySong = (currentSongName && currentSongName !== 'Ao Vivo 24h' && !currentSongName.toLowerCase().includes('conectando'))
        ? currentSongName.toUpperCase()
        : 'AO VIVO';
      status.innerHTML = `<span class="dot"></span> ${displaySong}`;
      status.style.color = 'var(--green-2)';
    }
  }

  function setPaused() {
    isPlaying = false;
    isReconnecting = false;
    const icon = $('playerIcon');
    const status = $('playerStatus');
    const bar = $('radioPlayerBar') || document.querySelector('.player-bar');
    if (bar) {
      bar.classList.remove('is-playing');
      bar.classList.remove('is-vinheta');
    }
    if (icon) icon.className = 'fa-solid fa-play';
    if (status) {
      status.innerHTML = 'PAUSADO';
      status.style.color = 'var(--text-3)';
    }
    updatePlayerProgressRing();
  }

  function setReconnecting() {
    isReconnecting = true;
    const icon = $('playerIcon');
    const status = $('playerStatus');
    if (icon) icon.className = 'fa-solid fa-spinner fa-spin';
    if (status) {
      status.innerHTML = '<span class="dot" style="background:var(--yellow)"></span> CONECTANDO...';
      status.style.color = 'var(--yellow)';
    }
  }

  function configMediaSession() {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: currentSongName || 'Brasil Líder FM',
          artist: currentArtistName || 'Ao Vivo 24h',
          album: 'Rádio Brasil Líder FM',
          artwork: [{ src: 'https://image.singular.live/ac460c37840392a53fe5eb678e5f993d/images/6bfuHHblscTbvXLTnnB369_w1920h2025.png', sizes: '512x512', type: 'image/png' }]
        });
        navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
        navigator.mediaSession.setActionHandler('play', () => {
          userManuallyPaused = false;
          startStreamingVoxHD({ forceReload: false });
        });
        navigator.mediaSession.setActionHandler('pause', () => {
          userManuallyPaused = true;
          const r0 = $('radioAudio') as HTMLAudioElement;
          const r1 = $('radioAudioNext') as HTMLAudioElement;
          try { r0?.pause(); } catch {}
          try { r1?.pause(); } catch {}
          setPaused();
        });
        navigator.mediaSession.setActionHandler('stop', () => {
          userManuallyPaused = true;
          const r0 = $('radioAudio') as HTMLAudioElement;
          const r1 = $('radioAudioNext') as HTMLAudioElement;
          try { r0?.pause(); } catch {}
          try { r1?.pause(); } catch {}
          setPaused();
        });
        // Regra do Usuário: "NA NOTIFICAÇÃO AONDE FICA A MIDIA O CELULAR TEM COMO PASSAR MUSICA E VOLTAR A MUSICA NAO É PRA MUDAR MUSICA E NAO VOLTA MUSICA NO CELULAR TOCAR ATE A PESSOA PAUSAR OU FECHAR O SITE"
        try { navigator.mediaSession.setActionHandler('nexttrack', null); } catch {}
        try { navigator.mediaSession.setActionHandler('previoustrack', null); } catch {}
        try { navigator.mediaSession.setActionHandler('seekbackward', null); } catch {}
        try { navigator.mediaSession.setActionHandler('seekforward', null); } catch {}
        try { navigator.mediaSession.setActionHandler('seekto', null); } catch {}
      } catch {}
    }
  }

  let activeTickerTrackId: string | null = null;
  let wasRadioPlayingBeforeTickerTrack = false;
  const tickerSpecialTrackRegistry = new Map<string, { id: string; title: string; artist?: string; audioUrl: string; kind: 'gospel' | 'suno' | 'oracao' | 'devocional' }>();

  function updateTickerActionButtonsUI(playingId: string | null) {
    document.querySelectorAll('.ticker-action-btn[data-track-id]').forEach((btn) => {
      const id = btn.getAttribute('data-track-id');
      const defLabel = btn.getAttribute('data-default-label') || 'Ouvir Agora';
      if (playingId && id === playingId) {
        btn.classList.add('is-playing');
        btn.textContent = 'Tocando... (Parar)';
      } else {
        btn.classList.remove('is-playing');
        btn.textContent = defLabel;
      }
    });
  }

  function stopAllOtherMedia(current: string) {
    const radio = $('radioAudio') as HTMLAudioElement;
    const radioNext = $('radioAudioNext') as HTMLAudioElement;
    const podcast = $('podcastAudio') as HTMLAudioElement;
    const podVinheta = $('podcastVinhetaAudio') as HTMLAudioElement;
    const vinheta10 = $('vinheta10Audio') as HTMLAudioElement;
    const vinhetaTrans = $('vinhetaTransicaoAudio') as HTMLAudioElement;
    const preview = $('itunesPreview') as HTMLAudioElement;
    const intro = $('introAudio') as HTMLAudioElement;
    const top3Intro = $('top3IntroAudio') as HTMLAudioElement;
    const tickerSpecial = $('tickerSpecialAudio') as HTMLAudioElement;

    // Nunca permite que o segundo deck (#radioAudioNext) ou vinhetas toquem junto com o streaming
    if (radioNext) {
      clearDeckFade(radioNext);
      try {
        if (!radioNext.paused) radioNext.pause();
        radioNext.removeAttribute('src');
        radioNext.load();
      } catch {}
    }

    if (current !== 'radio' && current !== 'radioCrossfade') {
      let pausedAny = false;
      if (radio && !radio.paused) {
        clearDeckFade(radio);
        try { radio.pause(); } catch {}
        pausedAny = true;
      }
      if (hlsPlayer) { hlsPlayer.destroy(); hlsPlayer = null; }
      if (pausedAny) setPaused();
    }
    if (current !== 'podcast' && podcast) {
      isRadioDuckedForPodcast = false;
      if (!podcast.paused) {
        try { podcast.pause(); } catch {}
      }
      const podIcon = $('podPlayIcon');
      if (podIcon) podIcon.className = 'fa-solid fa-play';
    }
    [podVinheta, vinheta10, vinhetaTrans, intro].forEach((el) => {
      if (el) {
        try {
          if (!el.paused) el.pause();
          el.currentTime = 0;
        } catch {}
      }
    });
    if (current !== 'preview' && preview && !preview.paused) {
      preview.pause();
      currentPreviewId = null;
      renderCharts3();
    }
    if (current !== 'top3intro' && top3Intro && !top3Intro.paused) {
      top3Intro.pause();
      top3Intro.currentTime = 0;
    }
    if (current !== 'tickerSpecial' && tickerSpecial) {
      if (!tickerSpecial.paused) {
        try { tickerSpecial.pause(); } catch {}
      }
      activeTickerTrackId = null;
      wasRadioPlayingBeforeTickerTrack = false;
      updateTickerActionButtonsUI(null);
    }
  }

  let userManuallyPaused = false;
  let pausedByExternalFocus = false;
  let wasRadioPlayingBeforePodcast = false;
  let isSiteOpeningVinhetaPlaying = false;
  let isTransitioningMusic = false;
  let radioListenersAttached = false;

  function setBuffering() {
    isReconnecting = true;
    const icon = $('playerIcon');
    const status = $('playerStatus');
    if (icon) icon.className = 'fa-solid fa-spinner fa-spin';
    if (status) {
      status.innerHTML = '<span class="dot" style="background:var(--yellow)"></span> CARREGANDO ÁUDIO...';
      status.style.color = 'var(--yellow)';
    }
  }

  let activeAudioIndex = 0;
  function getActiveAudio(): HTMLAudioElement {
    activeAudioIndex = 0;
    return ($('radioAudio') as HTMLAudioElement) || (document.getElementById('radioAudio') as HTMLAudioElement);
  }
  function getInactiveAudio(): HTMLAudioElement {
    return ($('radioAudioNext') as HTMLAudioElement) || getActiveAudio();
  }
  function setActiveAudioDeck(_deck: HTMLAudioElement | null) {
    activeAudioIndex = 0;
  }
  function swapActiveAudioDeck(): HTMLAudioElement {
    activeAudioIndex = 0;
    return getActiveAudio();
  }
  let userVolumeLevel = 0.85;
  try {
    const savedVol = localStorage.getItem('radio_user_volume');
    if (savedVol !== null) {
      const parsed = parseFloat(savedVol);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
        userVolumeLevel = parsed;
      }
    }
  } catch {}

  let isHomeVideoSoundActive = false;

  function syncVolumeUI() {
    const fill = $('volBarFill');
    const label = $('volPctLabel');
    const effVol = isHomeVideoSoundActive ? 0 : userVolumeLevel;
    const pct = Math.round(effVol * 100);
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.innerText = `${pct}%`;
  }

  function getUserVolume(): number {
    return isHomeVideoSoundActive ? 0 : userVolumeLevel;
  }

  function setRadioSilencedForHomeVideo(silenceRadio: boolean) {
    isHomeVideoSoundActive = Boolean(silenceRadio);
    const decks: Array<HTMLAudioElement | null> = [
      $('radioAudio') as HTMLAudioElement | null,
      $('radioAudioNext') as HTMLAudioElement | null,
      $('introAudio') as HTMLAudioElement | null,
      $('top3IntroAudio') as HTMLAudioElement | null
    ];
    if (isHomeVideoSoundActive) {
      decks.forEach((d) => {
        if (!d) return;
        clearDeckFade(d);
        try {
          d.muted = true;
          d.volume = 0;
        } catch {}
      });
      syncVolumeUI();
    } else {
      userVolumeLevel = 1;
      try { localStorage.setItem('radio_user_volume', '1'); } catch {}
      decks.forEach((d) => {
        if (!d) return;
        clearDeckFade(d);
        try {
          d.muted = false;
        } catch {}
      });
      const active = getActiveAudio();
      if (active) {
        try {
          active.muted = false;
          active.volume = isRadioDuckedForPodcast ? 0.15 : 1;
        } catch {}
      }
      syncVolumeUI();
    }
  }

  window.setRadioUserVolume = (val: number) => {
    userVolumeLevel = Math.max(0, Math.min(1, Math.round(val * 100) / 100));
    try { localStorage.setItem('radio_user_volume', String(userVolumeLevel)); } catch {}
    syncVolumeUI();
    const effVol = getUserVolume();
    const active = getActiveAudio();
    if (active) {
      try {
        active.muted = isHomeVideoSoundActive;
        active.volume = effVol;
      } catch {}
    }
    const nextAudio = getInactiveAudio();
    if (nextAudio && !nextAudio.paused) {
      try {
        nextAudio.muted = isHomeVideoSoundActive;
        nextAudio.volume = effVol;
      } catch {}
    }
    const intro = $('introAudio') as HTMLAudioElement;
    if (intro && !intro.paused) {
      try {
        intro.muted = isHomeVideoSoundActive;
        intro.volume = effVol;
      } catch {}
    }
  };

  window.adjustRadioVolume = (delta: number) => {
    const target = Math.max(0, Math.min(1, Math.round((userVolumeLevel + delta) * 100) / 100));
    window.setRadioUserVolume?.(target);
  };

  // Pré-carregamento em memória (Blob URL + Deck Secundário) para transição zero-corte e zero travamento no PC e Celular
  const VINHETA_OFICIAL_URL = '/vinheta.mp3';
  const VINHETA_FALLBACK_URL = '/vinheta.mp3';

  function getPlayableTrackUrl(rawUrl: string, preferProxy: boolean = false): string {
    if (!rawUrl) return '';
    if (rawUrl.startsWith('/') || rawUrl.includes('/api/audio-proxy')) return rawUrl;
    if (preferProxy) {
      return `/api/audio-proxy?url=${encodeURIComponent(rawUrl)}`;
    }
    return rawUrl;
  }

  const preloadedBlobUrls = new Map<string, string>();
  const pendingPreloadPromises = new Map<string, Promise<string>>();
  const pendingPreloadControllers = new Map<string, AbortController>();
  const preloadedMusicOrder: string[] = [];

  function abortInFlightPreload(rawUrl: string) {
    const ctrl = pendingPreloadControllers.get(rawUrl);
    if (ctrl) {
      try { ctrl.abort(); } catch {}
      pendingPreloadControllers.delete(rawUrl);
      pendingPreloadPromises.delete(rawUrl);
    }
  }

  function getAudioMimeTypeForUrl(rawUrl: string, fallbackType?: string): string {
    const clean = (rawUrl || '').split('?')[0].toLowerCase();
    if (clean.endsWith('.opus') || clean.endsWith('.ogg')) return 'audio/ogg';
    if (clean.endsWith('.m4a') || clean.endsWith('.mp4')) return 'audio/mp4';
    if (clean.endsWith('.mp3')) return 'audio/mpeg';
    if (clean.endsWith('.wav')) return 'audio/wav';
    if (fallbackType && fallbackType.startsWith('audio/')) return fallbackType;
    return 'audio/mpeg';
  }

  function preloadTrackToBlob(rawUrl: string): Promise<string> {
    if (!rawUrl) return Promise.resolve('');
    if (preloadedBlobUrls.has(rawUrl)) {
      return Promise.resolve(preloadedBlobUrls.get(rawUrl)!);
    }
    // URLs remotas (como Catbox) não enviam cabeçalho CORS para fetch(). O elemento HTML5 <audio> as reproduz e pré-carrega diretamente via streaming nativo!
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      return Promise.resolve(rawUrl);
    }
    if (pendingPreloadPromises.has(rawUrl)) {
      return pendingPreloadPromises.get(rawUrl)!;
    }
    const ctrl = new AbortController();
    pendingPreloadControllers.set(rawUrl, ctrl);
    const p = fetch(rawUrl, { mode: 'cors', credentials: 'omit', signal: ctrl.signal })
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.blob();
      })
      .then(rawBlob => {
        if (!rawBlob || rawBlob.size < 1024) throw new Error('Empty blob');
        const targetMime = getAudioMimeTypeForUrl(rawUrl, rawBlob.type);
        const typedBlob = (rawBlob.type && rawBlob.type.startsWith('audio/'))
          ? rawBlob
          : new Blob([rawBlob], { type: targetMime });
        const blobUrl = URL.createObjectURL(typedBlob);
        preloadedBlobUrls.set(rawUrl, blobUrl);
        if (rawUrl === VINHETA_OFICIAL_URL) {
          preloadedBlobUrls.set(VINHETA_FALLBACK_URL, blobUrl);
        }
        pendingPreloadControllers.delete(rawUrl);
        pendingPreloadPromises.delete(rawUrl);
        return blobUrl;
      })
      .catch(() => {
        pendingPreloadControllers.delete(rawUrl);
        pendingPreloadPromises.delete(rawUrl);
        return rawUrl;
      });
    pendingPreloadPromises.set(rawUrl, p);
    return p;
  }

  function getResolvedPreloadedUrl(rawUrl: string): string {
    if (!rawUrl) return '';
    if (preloadedBlobUrls.has(rawUrl)) {
      return preloadedBlobUrls.get(rawUrl)!;
    }
    return rawUrl;
  }

  function scheduleAfterPageLoad(delayMs: number, fn: () => void) {
    let executed = false;
    const run = () => {
      if (executed) return;
      executed = true;
      setTimeout(fn, delayMs);
    };
    if (document.readyState === 'complete') {
      run();
    } else {
      window.addEventListener('load', run, { once: true });
      setTimeout(run, 1500);
    }
  }

  // O player principal reproduz exclusivamente o streaming ao vivo (sem pré-carregar faixas MP3/vinhetas locais)

  // Desbloqueia todos os decks de áudio e mantém sessão WebAudio viva para tela bloqueada no celular
  let globalAudioCtx: any = null;
  let keepAliveOscStarted = false;
  let audioDecksUnlocked = false;

  function isMobileOrBackgroundMode(): boolean {
    try {
      if (document.visibilityState === 'hidden') return true;
    } catch {}
    return false;
  }

  function unlockAllAudioElements() {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        if (!globalAudioCtx) {
          globalAudioCtx = new AudioCtx();
        }
        if (globalAudioCtx.state === 'suspended') {
          globalAudioCtx.resume().catch(() => {});
        }
        if (!keepAliveOscStarted && globalAudioCtx) {
          keepAliveOscStarted = true;
          try {
            const osc = globalAudioCtx.createOscillator();
            const gain = globalAudioCtx.createGain();
            gain.gain.value = 0.00001; // Inaudível (-100dB), mantém o processador de áudio ativo com a tela do celular bloqueada
            osc.connect(gain);
            gain.connect(globalAudioCtx.destination);
            osc.start(0);
          } catch {}
        }
      }
    } catch {}

    // Desbloqueia o deck secundário (#radioAudioNext) e o podcast silenciosamente sem roubar foco do deck principal
    if (!audioDecksUnlocked) {
      audioDecksUnlocked = true;
      const deckB = $('radioAudioNext') as HTMLAudioElement;
      if (deckB && deckB !== getActiveAudio()) {
        attachRadioListeners(deckB);
        try {
          deckB.muted = true;
          deckB.volume = 0;
          deckB.load();
          deckB.muted = false;
        } catch {
          deckB.muted = false;
        }
      }
      const pod = $('podcastAudio') as HTMLAudioElement;
      if (pod && pod.paused) {
        try {
          pod.load();
        } catch {}
      }
    }

    // Solicita WakeLock se disponível
    try {
      if ((navigator as any).wakeLock && typeof (navigator as any).wakeLock.request === 'function') {
        (navigator as any).wakeLock.request('screen').catch(() => {});
      }
    } catch {}
  }

  // Desbloqueia WebAudio no primeiro toque/clique em qualquer parte da tela
  ['touchstart', 'click', 'keydown'].forEach(evt => {
    document.addEventListener(evt, () => unlockAllAudioElements(), { once: true, passive: true });
  });

  let isFadingOutTrack = false;
  let isNextTrackStarted = false;
  let songsPlayedSinceLastVinheta = 0;
  let radioContinuousPlaySeconds = 0;
  let isHourlyPodcastDue = false;
  let isHourlyPodcastActive = false;
  let radioFadeInterval: any = null;
  let transitionStartedTimestamp = 0;
  let upcomingPreloadTimer: any = null;

  function clearRadioFade() {
    if (radioFadeInterval) {
      clearInterval(radioFadeInterval);
      radioFadeInterval = null;
    }
  }

  function clearDeckFade(audio: HTMLAudioElement | null) {
    if (!audio) return;
    if ((audio as any).__fadeTimer) {
      clearInterval((audio as any).__fadeTimer);
      (audio as any).__fadeTimer = null;
    }
    (audio as any).__isFadingOut = false;
  }

  // Fade Out suave equal-power no deck que está saindo (sem cortar ou dar estalos)
  function fadeOutDeck(
    audio: HTMLAudioElement,
    durationSec: number,
    onComplete?: () => void,
    pauseAtEnd: boolean = true,
    forcePause: boolean = false
  ) {
    if (!audio) {
      if (onComplete) onComplete();
      return;
    }
    clearDeckFade(audio);
    (audio as any).__isFadingOut = true;
    const startVol = Math.max(0.02, Math.min(1, audio.volume ?? getUserVolume()));
    const startTime = Date.now();
    const durationMs = Math.max(180, durationSec * 1000);

    (audio as any).__fadeTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Curva equal-power (cosseno suave) para crossfade sem degrau audível
      const gainFactor = Math.cos(progress * Math.PI * 0.5);
      try {
        audio.volume = Math.max(0, startVol * gainFactor);
      } catch {}
      if (progress >= 1 || audio.paused || audio.ended) {
        if ((audio as any).__fadeTimer) {
          clearInterval((audio as any).__fadeTimer);
          (audio as any).__fadeTimer = null;
        }
        try {
          if (pauseAtEnd && (forcePause || audio !== getActiveAudio())) {
            audio.volume = 0;
            if (!audio.paused) audio.pause();
          }
        } catch {}
        (audio as any).__isFadingOut = false;
        if (onComplete) onComplete();
      }
    }, 30);
  }

  // Fade In suave equal-power no deck que está entrando
  function fadeInDeck(audio: HTMLAudioElement, targetVol: number, durationSec: number = 1.8) {
    if (!audio) return;
    clearDeckFade(audio);
    if (isHomeVideoSoundActive) {
      try {
        audio.muted = true;
        audio.volume = 0;
      } catch {}
      return;
    }
    const finalVol = Math.max(0.05, Math.min(1, targetVol >= 0 ? targetVol : getUserVolume()));
    const currentVol = typeof audio.volume === 'number' && !audio.paused && audio.volume > 0.02
      ? Math.min(finalVol, audio.volume)
      : Math.min(finalVol, 0.01);
    try { audio.volume = currentVol; } catch {}
    const startTime = Date.now();
    const durationMs = Math.max(220, durationSec * 1000);

    (audio as any).__fadeTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const curve = Math.sin(progress * Math.PI * 0.5);
      try {
        audio.volume = Math.min(finalVol, currentVol + (finalVol - currentVol) * curve);
      } catch {}
      if (progress >= 1) {
        clearDeckFade(audio);
        try { audio.volume = finalVol; } catch {}
      }
    }, 30);
  }

  // Crossfade equal-power robusto entre deck de entrada e deck de saída
  function crossfadeBetweenDecks(
    incoming: HTMLAudioElement,
    outgoing: HTMLAudioElement | null,
    targetVol: number,
    durationSec: number = 1.6,
    onOutgoingComplete?: () => void
  ) {
    if (!incoming) return;
    setActiveAudioDeck(incoming);
    fadeInDeck(incoming, targetVol, durationSec);
    if (outgoing && outgoing !== incoming && !outgoing.paused) {
      fadeOutDeck(
        outgoing,
        durationSec,
        () => {
          try {
            if (outgoing !== getActiveAudio()) {
              outgoing.pause();
            }
          } catch {}
          if (onOutgoingComplete) onOutgoingComplete();
        },
        true,
        true
      );
    } else if (onOutgoingComplete) {
      onOutgoingComplete();
    }
  }

  // Player principal em modo streaming ao vivo contínuo 24h (sem interrupção horária de podcast)

  // Medidor de Decibéis (dB) embaixo de STREAMING 24H usando transform: scaleY (zero layout reflow)
  let dbBeatPhase = 0;
  let cachedDbBars: HTMLElement[] | null = null;
  let cachedDbValEl: HTMLElement | null = null;
  let lastDbTextRendered = '';
  let wasDbMeterIdle = false;
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!cachedDbBars || cachedDbBars.length === 0) {
      const barsWrap = $('playerDbBars');
      if (barsWrap) cachedDbBars = Array.from(barsWrap.querySelectorAll('.db-bar')) as HTMLElement[];
    }
    if (!cachedDbValEl) cachedDbValEl = $('playerDbValue');
    const bars = cachedDbBars;
    const dbValEl = cachedDbValEl;
    if (!bars || bars.length === 0 || !dbValEl) return;

    const activeDeck = getActiveAudio();
    const podAudio = $('podcastAudio') as HTMLAudioElement;
    const isPodActive = Boolean(podAudio && !podAudio.paused && !podAudio.ended);
    const isRadioActive = Boolean(isPlaying && !userManuallyPaused && activeDeck && !activeDeck.paused && !activeDeck.ended);

    if (!isRadioActive && !isPodActive) {
      if (!wasDbMeterIdle) {
        wasDbMeterIdle = true;
        bars.forEach(b => {
          b.style.transform = 'scaleY(0.18)';
          b.style.opacity = '0.35';
        });
      }
      if (lastDbTextRendered !== '-∞ dB') {
        lastDbTextRendered = '-∞ dB';
        dbValEl.textContent = '-∞ dB';
      }
      return;
    }
    wasDbMeterIdle = false;

    const srcAudio = isPodActive ? podAudio : activeDeck;
    const curT = (srcAudio?.currentTime || 0) + (Date.now() % 1000) / 1000;
    const volFactor = Math.max(0.25, Math.min(1, srcAudio?.volume ?? getUserVolume()));
    dbBeatPhase += 0.55;

    const kickPulse = Math.pow(Math.max(0, Math.sin(curT * Math.PI * 4.2)), 4);
    const snarePulse = Math.pow(Math.max(0, Math.cos(curT * Math.PI * 2.1 + 0.8)), 6);
    const bassWave = 0.5 + 0.5 * Math.sin(curT * 7.5 + dbBeatPhase);
    const beatEnergy = Math.min(1, (0.32 + kickPulse * 0.44 + snarePulse * 0.16 + bassWave * 0.14) * volFactor);

    for (let idx = 0; idx < bars.length; idx++) {
      const b = bars[idx];
      const bandFreq = Math.sin(dbBeatPhase * (1.1 + idx * 0.23) + idx * 0.9) * 0.5 + 0.5;
      const barLevel = Math.max(0.18, Math.min(1, beatEnergy * (0.65 + bandFreq * 0.42) - idx * 0.04));
      b.style.transform = `scaleY(${barLevel.toFixed(2)})`;
      b.style.opacity = barLevel > 0.3 ? '1' : '0.65';
    }

    const dbNum = -14.0 + beatEnergy * 13.7;
    const dbStr = `${dbNum.toFixed(1)} dB`;
    if (lastDbTextRendered !== dbStr) {
      lastDbTextRendered = dbStr;
      dbValEl.textContent = dbStr;
    }
  }, 150);

  // Watchdog contínuo exclusivo do streaming ao vivo da rádio (nunca troca para playlist nem podcast)
  let watchdogLastSrc = '';
  let watchdogLastTime = -1;
  let watchdogFrozenCount = 0;

  setInterval(() => {
    if (!hasSessionStartedStream || userManuallyPaused || activeTickerTrackId) {
      watchdogFrozenCount = 0;
      return;
    }
    const pod = $('podcastAudio') as HTMLAudioElement;
    const prev = $('itunesPreview') as HTMLAudioElement;
    const cAudio = $('futebolComentarioAudio') as HTMLAudioElement;
    if ((pod && !pod.paused) || (prev && !prev.paused) || (cAudio && !cAudio.paused)) {
      watchdogFrozenCount = 0;
      return;
    }

    const active = getActiveAudio();
    if (isStartingVoxhdStream && Date.now() - voxhdStartStartedAt < 10000) {
      watchdogFrozenCount = 0;
      return;
    }
    if (active && !(active as any).__isFadingOut) {
      const srcAtual = active.src || '';
      if (!isLiveRadioStreamSrc(srcAtual)) {
        watchdogFrozenCount = 0;
        startStreamingVoxHD({ forceReload: true });
        return;
      }
      if (active.ended) {
        watchdogFrozenCount = 0;
        startStreamingVoxHD({ forceReload: true });
      } else if (active.paused) {
        active.play().then(() => {
          watchdogFrozenCount = 0;
          setPlaying();
          configMediaSession();
        }).catch(() => {
          watchdogFrozenCount++;
          if (watchdogFrozenCount >= 3) {
            watchdogFrozenCount = 0;
            startStreamingVoxHD({ forceReload: true });
          }
        });
      } else {
        const curT = active.currentTime || 0;
        if (srcAtual === watchdogLastSrc && Math.abs(curT - watchdogLastTime) < 0.04) {
          watchdogFrozenCount++;
          if (watchdogFrozenCount === 3) {
            try { active.play().catch(() => {}); } catch {}
          } else if (watchdogFrozenCount >= 14) {
            watchdogFrozenCount = 0;
            if (typeof navigator === 'undefined' || navigator.onLine !== false) {
              startStreamingVoxHD({ forceReload: true });
            }
          }
        } else {
          watchdogFrozenCount = 0;
          watchdogLastSrc = srcAtual;
          watchdogLastTime = curT;
        }
      }
    }
  }, 1800);

  function fadeOutAudio(audio: HTMLAudioElement, durationSec = 4) {
    fadeOutDeck(audio, durationSec);
  }

  let activeStreamCleanup: (() => void) | null = null;
  let currentStreamOpId = 0;
  let hasSessionStartedStream = false;
  let voxhdLoadSeq = 0;
  let isStartingVoxhdStream = false;
  let voxhdStartStartedAt = 0;

  function isMediaAbortError(err: any): boolean {
    if (!err) return false;
    const msg = String(err.message || err || '');
    return (
      err.name === 'AbortError' ||
      /interrupted by a new load request|interrupted by a call to pause/i.test(msg)
    );
  }

  function cancelActiveStreamOp() {
    currentStreamOpId++;
    if (activeStreamCleanup) {
      const fn = activeStreamCleanup;
      activeStreamCleanup = null;
      try { fn(); } catch {}
    }
  }

  function setPlayerVinhetaMode(active: boolean) {
    const bar = $('radioPlayerBar') || document.querySelector('.player-bar');
    if (bar) {
      if (active) bar.classList.add('is-vinheta');
      else bar.classList.remove('is-vinheta');
    }
  }

  let cachedProgressRingEl: SVGCircleElement | null = null;
  let lastProgressRingOffset = '';
  function updatePlayerProgressRing() {
    if (!cachedProgressRingEl) {
      cachedProgressRingEl = $('playerPlayProgressCircle') as SVGCircleElement | null;
    }
    const circle = cachedProgressRingEl;
    if (!circle) return;
    const active = getActiveAudio();
    if (active && !active.paused && active.duration && isFinite(active.duration) && active.duration > 0) {
      const progress = Math.min(1, Math.max(0, active.currentTime / active.duration));
      const offset = `${(PLAY_RING_CIRCUMFERENCE * (1 - progress)).toFixed(2)}`;
      if (offset !== lastProgressRingOffset) {
        lastProgressRingOffset = offset;
        circle.style.strokeDasharray = `${PLAY_RING_CIRCUMFERENCE.toFixed(2)}`;
        circle.style.strokeDashoffset = offset;
      }
    } else if (!isPlaying && lastProgressRingOffset !== '131.95') {
      lastProgressRingOffset = '131.95';
      circle.style.strokeDashoffset = '131.95';
    }
  }

  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (isPlaying && !userManuallyPaused) {
      updatePlayerProgressRing();
    }
  }, 400);

  function attachRadioListeners(radioAudio: HTMLAudioElement) {
    if (!radioAudio || (radioAudio as any).__listenersAttached) return;
    (radioAudio as any).__listenersAttached = true;

    radioAudio.addEventListener('playing', () => {
      pausedByExternalFocus = false;
      if (radioAudio === getActiveAudio() && !(radioAudio as any).__isFadingOut) {
        setPlaying();
      }
    });

    radioAudio.addEventListener('canplaythrough', () => {
      if (isPlaying && radioAudio === getActiveAudio()) {
        setPlaying();
      }
    });

    radioAudio.addEventListener('timeupdate', () => {
      if (radioAudio === getActiveAudio()) {
        updatePlayerProgressRing();
      }
    });

    if (!(window as any).__externalFocusResumeBound) {
      (window as any).__externalFocusResumeBound = true;
      window.addEventListener('focus', () => {
        if (pausedByExternalFocus && !userManuallyPaused && !isStartingVoxhdStream && hasSessionStartedStream) {
          pausedByExternalFocus = false;
          startStreamingVoxHD({ forceReload: true });
        }
      });
    }

    radioAudio.addEventListener('pause', () => {
      if (userManuallyPaused) {
        if (radioAudio === getActiveAudio()) {
          setPaused();
        }
        return;
      }
      if (
        radioAudio === getActiveAudio() &&
        !(radioAudio as any).__isFadingOut &&
        !isStartingVoxhdStream &&
        !radioAudio.ended &&
        hasSessionStartedStream
      ) {
        const pod = $('podcastAudio') as HTMLAudioElement;
        const prev = $('itunesPreview') as HTMLAudioElement;
        const otherPlaying = (pod && !pod.paused) || (prev && !prev.paused);
        if (!otherPlaying) {
          pausedByExternalFocus = true;
          setPlaying();
          setTimeout(() => {
            if (!userManuallyPaused && !isStartingVoxhdStream && radioAudio === getActiveAudio() && radioAudio.paused && !radioAudio.ended && !(radioAudio as any).__isFadingOut) {
              radioAudio.play().then(() => {
                pausedByExternalFocus = false;
                setPlaying();
                configMediaSession();
              }).catch(() => {});
            }
          }, 120);
        }
      }
    });

    radioAudio.addEventListener('ended', () => {
      clearDeckFade(radioAudio);
      isFadingOutTrack = false;
      if (!userManuallyPaused && hasSessionStartedStream && !activeTickerTrackId) {
        setTimeout(() => {
          if (!userManuallyPaused && hasSessionStartedStream) {
            startStreamingVoxHD({ forceReload: true });
          }
        }, 1200);
      }
    });

    radioAudio.addEventListener('stalled', () => {
      if (userManuallyPaused || !hasSessionStartedStream || isStartingVoxhdStream) return;
      if (radioAudio === getActiveAudio()) {
        const tSnap = radioAudio.currentTime || 0;
        setTimeout(() => {
          if (!userManuallyPaused && hasSessionStartedStream && !isStartingVoxhdStream && radioAudio === getActiveAudio()) {
            if (radioAudio.paused || Math.abs((radioAudio.currentTime || 0) - tSnap) < 0.05) {
              startStreamingVoxHD({ forceReload: true });
            }
          }
        }, 5500);
      }
    });

    radioAudio.addEventListener('error', () => {
      if ((radioAudio as any).__isFadingOut) return;
      if (!activeTickerTrackId && !userManuallyPaused && hasSessionStartedStream && !isStartingVoxhdStream) {
        setReconnecting();
        if (streamRetryTimer) {
          clearTimeout(streamRetryTimer);
          streamRetryTimer = null;
        }
        streamRetryTimer = setTimeout(() => {
          streamRetryTimer = null;
          if (!userManuallyPaused && hasSessionStartedStream && !isStartingVoxhdStream) {
            startStreamingVoxHD({ forceReload: true });
          }
        }, 1800);
      }
    });

    window.addEventListener('online', () => {
      if (!userManuallyPaused && hasSessionStartedStream && !isStartingVoxhdStream) {
        startStreamingVoxHD({ forceReload: true });
      }
    });

    window.addEventListener('offline', () => {
      if (hasSessionStartedStream && !userManuallyPaused) {
        setReconnecting();
      } else {
        setPaused();
      }
    });
  }

  // Reprodução exclusiva pelo streaming oficial ao vivo (sem playlist Catbox / sem podcast automático)
  function iniciarBoletimPodcastDeUmaHora() {
    // Desativado: o player toca exclusivamente o streaming ao vivo
  }

  function playNextTrack() {
    startStreamingVoxHD({ forceReload: false });
  }

  const VOXHD_STREAM_URL = 'https://s02.svrdedicado.org:7578/stream';
  const VOXHD_STREAM_PROXY = '/api/live-stream';

  function isLiveRadioStreamSrc(src: string = ''): boolean {
    if (!src) return false;
    return src.includes('7578/stream') || src.includes('svrdedicado') || src.includes('7626/stream') || src.includes('painelaudiocast') || src.includes('11978/stream') || src.includes('voxhd') || src.includes('/api/live-stream');
  }

  let lastVoxhdMetaRaw = '';
  let audioRecognitionPollTimer: any = null;
  let isAudioRecognitionInFlight = false;
  let voxhdMetaPollTimer: any = null;

  // Sistema de sincronização exata entre horário da grade/faixas e áudio em execução
  let serverClockOffsetMs = 0;
  let hasServerClockSync = false;
  let lastSyncTrackStartedAt = 0;
  let lastSyncTrackDurationMs = 0;
  let lastSyncTrackExpectedEndAt = 0;
  let lastSyncProgramEndsAt = 0;
  let lastSyncBlockType: 'program' | 'commercial' | '' = '';
  let streamAnchorWallMs = 0;
  let streamAnchorAudioTime = 0;
  let lastForcedStreamResyncAt = 0;
  let lastBoundaryKickAt = 0;
  let scheduleSyncWatchdogTimer: any = null;

  function getSyncedScheduleNowMs(): number {
    return Date.now() + (hasServerClockSync ? serverClockOffsetMs : 0);
  }

  function measureLiveAudioDriftMs(): number {
    if (!isPlaying || userManuallyPaused || activeTickerTrackId || isHourlyPodcastActive) return 0;
    const activeDeck = getActiveAudio();
    if (!activeDeck || activeDeck.paused || activeDeck.ended || streamAnchorWallMs <= 0) return 0;
    if (!isLiveRadioStreamSrc(activeDeck.src || '')) return 0;
    const wallElapsedMs = Date.now() - streamAnchorWallMs;
    if (wallElapsedMs < 8000) return 0;
    const audioElapsedMs = Math.max(0, (activeDeck.currentTime || 0) - streamAnchorAudioTime) * 1000;
    return wallElapsedMs - audioElapsedMs;
  }

  function syncScheduleAndAudioAlignment(data: any, isBreakDetected: boolean) {
    const serverNow = Number(data?.serverTime || 0);
    if (serverNow > 0) {
      const rawOffset = serverNow - Date.now();
      serverClockOffsetMs = hasServerClockSync
        ? Math.round(serverClockOffsetMs * 0.4 + rawOffset * 0.6)
        : rawOffset;
      hasServerClockSync = true;
    }

    const trackStartedAt = Number(data?.trackStartedAt || 0);
    const trackDurationMs = Number(data?.trackDurationMs || 0);
    const trackExpectedEndAt = Number(data?.trackExpectedEndAt || 0);
    const programEndsAt = Number(data?.programEndsAt || 0);
    const incomingBlockType: 'program' | 'commercial' =
      data?.blockType === 'commercial' || isBreakDetected ? 'commercial' : 'program';

    const prevBlockType = lastSyncBlockType;
    const blockSwitched = Boolean(prevBlockType && prevBlockType !== incomingBlockType);
    const trackSwitched = Boolean(
      trackStartedAt > 0 &&
      lastSyncTrackStartedAt > 0 &&
      Math.abs(trackStartedAt - lastSyncTrackStartedAt) > 1500
    );

    if (trackStartedAt > 0) lastSyncTrackStartedAt = trackStartedAt;
    if (trackDurationMs > 0) lastSyncTrackDurationMs = trackDurationMs;
    if (trackExpectedEndAt > 0) lastSyncTrackExpectedEndAt = trackExpectedEndAt;
    if (programEndsAt > 0 || incomingBlockType === 'commercial') {
      lastSyncProgramEndsAt = programEndsAt;
    }
    lastSyncBlockType = incomingBlockType;

    // Mantém o stream ao vivo tocando sem reinícios abruptos por deriva de buffer (evita pular de programa no celular/PC)
    if (isPlaying && !userManuallyPaused && !isStartingVoxhdStream && !activeTickerTrackId && !isHourlyPodcastActive) {
      const activeDeck = getActiveAudio();
      const isPlayingLiveNow = Boolean(activeDeck && !activeDeck.paused && !activeDeck.ended && isLiveRadioStreamSrc(activeDeck.src || ''));
      if (!isPlayingLiveNow && Date.now() - lastForcedStreamResyncAt > 20000) {
        lastForcedStreamResyncAt = Date.now();
        startStreamingVoxHD({ fadeInSec: 0.9, crossfadeSec: 0.9, forceReload: false });
      }
    }
  }

  function runScheduleTimestampAlignmentWatchdog() {
    if (!hasServerClockSync && lastSyncTrackExpectedEndAt <= 0 && radioIntervalEndAt <= 0) return;
    const syncedNow = getSyncedScheduleNowMs();
    const nowLocal = Date.now();

    // 1. Verifica fim exato do bloco comercial/intervalo apenas para atualizar metadados (sem reiniciar áudio ativo)
    if (radioInInterval) {
      const serverEndAt = lastSyncTrackExpectedEndAt > 0
        ? lastSyncTrackExpectedEndAt
        : (radioIntervalEndAt > 0 ? radioIntervalEndAt + serverClockOffsetMs : 0);
      if (serverEndAt > 0 && syncedNow >= serverEndAt + 600 && nowLocal - lastBoundaryKickAt > 2500) {
        lastBoundaryKickAt = nowLocal;
        pollVoxHDStreamMetadata();
        if (!isAudioRecognitionInFlight) pollAudioRecognitionNowPlaying();
      }
    } else {
      // 2. Verifica fim exato do bloco para atualizar metadados sem interromper a transmissão ao vivo
      const boundaryAt = lastSyncProgramEndsAt > 0
        ? Math.min(lastSyncProgramEndsAt, lastSyncTrackExpectedEndAt || lastSyncProgramEndsAt)
        : lastSyncTrackExpectedEndAt;
      if (boundaryAt > 0 && syncedNow >= boundaryAt + 750 && nowLocal - lastBoundaryKickAt > 3000) {
        lastBoundaryKickAt = nowLocal;
        pollVoxHDStreamMetadata();
        if (!isAudioRecognitionInFlight) pollAudioRecognitionNowPlaying();
      }
    }
  }

  if (scheduleSyncWatchdogTimer) clearInterval(scheduleSyncWatchdogTimer);
  scheduleSyncWatchdogTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    runScheduleTimestampAlignmentWatchdog();
  }, 1000);

  function scheduleNextAudioRecognitionPoll(delayMs?: number) {
    if (audioRecognitionPollTimer) {
      clearTimeout(audioRecognitionPollTimer);
      audioRecognitionPollTimer = null;
    }
    const isTabHidden = typeof document !== 'undefined' && document.hidden;
    const nextDelay = typeof delayMs === 'number'
      ? delayMs
      : (isTabHidden ? 12000 : (radioInInterval ? 3000 : (dailyPlayedSongsStore.songs.length === 0 ? 5000 : 8000)));
    audioRecognitionPollTimer = setTimeout(() => {
      pollAudioRecognitionNowPlaying();
    }, nextDelay);
  }

  function scheduleNextVoxhdMetaPoll() {
    if (voxhdMetaPollTimer) {
      clearTimeout(voxhdMetaPollTimer);
      voxhdMetaPollTimer = null;
    }
    voxhdMetaPollTimer = setTimeout(() => {
      pollVoxHDStreamMetadata();
    }, radioInInterval ? 1500 : 2500);
  }

  function enterRadioIntervalState(estimatedEndAtMs: number = 0, remainingMsParam: number = 0, nextProgram: string = '') {
    const enteredInterval = !radioInInterval;
    radioInInterval = true;
    const now = Date.now();
    const cleanedNext = cleanProgramName(nextProgram || '');
    const nextProgChanged = Boolean(cleanedNext && isOfficialRadioProgram(cleanedNext) && cleanedNext !== nextIntervalProgramName);
    if (cleanedNext && isOfficialRadioProgram(cleanedNext)) {
      nextIntervalProgramName = cleanedNext;
    }

    const clientAdjustedEndAt = estimatedEndAtMs > 0
      ? estimatedEndAtMs - (hasServerClockSync ? serverClockOffsetMs : 0)
      : 0;
    const incomingEndAt = clientAdjustedEndAt > now
      ? clientAdjustedEndAt
      : (remainingMsParam > 0 ? now + remainingMsParam : 0);

    if (incomingEndAt > 0) {
      if (enteredInterval || radioIntervalEndAt <= 0 || Math.abs(incomingEndAt - radioIntervalEndAt) > 1500) {
        radioIntervalEndAt = incomingEndAt;
      }
    } else if (radioIntervalEndAt <= 0 || enteredInterval) {
      radioIntervalEndAt = now + 180000;
    }

    if (hasRecognizedSong || isMusicaRealValida(currentArtistName, currentSongName)) {
      hasRecognizedSong = false;
      recognizedArtistName = '';
      recognizedSongName = '';
      currentArtistName = 'Brasil Líder FM 87,9';
      currentSongName = 'Intervalo Comercial';
    }

    const statusElInt = $('playerStatus');
    if (statusElInt && isPlaying) {
      statusElInt.innerHTML = `<span class="dot"></span> INTERVALO COMERCIAL`;
      statusElInt.title = 'Intervalo Comercial — Brasil Líder FM 87,9';
    }

    if (enteredInterval) {
      // Escolhe UMA única frase fixa para este intervalo comercial e exibe no LED e no banner (nunca reconhece música)
      currentIntervalPhraseIdx = (currentIntervalPhraseIdx + 1) % INTERVAL_PHRASES_POOL.length;
      tickerAlertQueue = tickerAlertQueue.filter(
        (a) => a.type !== 'intervalo_radio' && a.type !== 'retorno_programacao'
      );
      startLedSequenceCycle(true, 'intervalo_led');
      if (radioStateBootstrapped && syncNotificationPermissionState(false) && (now - lastIntervalNotifAt > 20000)) {
        lastIntervalNotifAt = now;
        playGentleProgramAlertChime();
        void dispatchDevicePushNotification(
          '⏸️ Intervalo Comercial — Brasil Líder FM',
          'A Rádio Brasil Líder FM 87,9 entrou no intervalo. Já já voltamos ao vivo!',
          `radio-interval-${now}`,
          NOTIF_ICON_URL
        );
      }
    } else if (currentLedCycleKey !== 'LED_INT_INTERVALO' || !ledCycleTimer) {
      startLedSequenceCycle(true, 'intervalo_led');
    }
    syncLiveIntervalCountdowns();
    renderPedidoMusicalTicker();
  }

  function exitRadioIntervalState(programNameRaw: string = '', _songArtist: string = '', _songTitle: string = '') {
    const wasInInterval = radioInInterval;
    const cleanedProg = cleanProgramName(programNameRaw);

    if (cleanedProg && isOfficialRadioProgram(cleanedProg)) {
      const progChangedOnExit = normBreakText(cleanedProg) !== normBreakText(currentProgramName);
      currentProgramName = cleanedProg;
      currentLedPlayedProgram = cleanedProg;
      if (progChangedOnExit) {
        markProgramStartedNotice(cleanedProg);
      }
    }

    if (!wasInInterval) {
      if (cleanedProg && isOfficialRadioProgram(cleanedProg)) {
        void notifyProgramStarted(cleanedProg);
      }
      return;
    }

    radioInInterval = false;
    radioIntervalEndAt = 0;
    nextIntervalProgramName = '';
    justReturnedFromIntervalUntil = Date.now() + 45000;
    if (cleanedProg && isOfficialRadioProgram(cleanedProg)) {
      programNotifBootstrapped = true;
      lastNotifiedOfficialProgram = cleanedProg;
    }
    renderDailyPlayedIntervalBanner();
    renderPedidoMusicalTicker();
    tickerAlertQueue = tickerAlertQueue.filter((a) => a.type !== 'intervalo_radio' && a.type !== 'retorno_programacao');

    if (radioStateBootstrapped && syncNotificationPermissionState(false) && (Date.now() - lastIntervalReturnNotifAt > 20000)) {
      lastIntervalReturnNotifAt = Date.now();
      const activeProg = cleanedProg || currentProgramName || 'Programação Ao Vivo';
      playGentleProgramAlertChime();
      void dispatchDevicePushNotification(
        '▶️ Voltamos do Intervalo — Brasil Líder FM',
        `Voltamos à programação ao vivo! No ar agora: ${activeProg}`,
        `radio-interval-return-${lastIntervalReturnNotifAt}`,
        NOTIF_ICON_URL
      );
    }

    document.querySelectorAll('[data-live-interval-countdown="1"]').forEach((el) => {
      el.textContent = 'Estamos de volta à programação ao vivo da Rádio Brasil Líder FM 87,9!';
    });
    startLedSequenceCycle(true, 'retorno_led');

    // Garante que o streaming ao vivo continue tocando normalmente em deck único
    if (isPlaying && !userManuallyPaused && !activeTickerTrackId) {
      const activeDeck = getActiveAudio();
      const targetVol = getUserVolume();
      const playingLive = Boolean(
        activeDeck &&
        !activeDeck.paused &&
        isLiveRadioStreamSrc(activeDeck.src || '')
      );
      if (!playingLive) {
        startStreamingVoxHD({ forceReload: false });
      } else if (activeDeck) {
        try {
          activeDeck.muted = isHomeVideoSoundActive;
          activeDeck.volume = targetVol;
        } catch {}
      }
    }
  }

  async function pollVoxHDStreamMetadata() {
    try {
      const resp = await fetch('/api/voxhd-meta', { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data) {
        voxhdStreamInfo = {
          streamStatus: String(data.streamStatus || voxhdStreamInfo.streamStatus || ''),
          bitrate: String(data.bitrate || voxhdStreamInfo.bitrate || ''),
          sampleRate: String(data.sampleRate || voxhdStreamInfo.sampleRate || ''),
          listeners: String(data.listeners || voxhdStreamInfo.listeners || ''),
          listenerPeak: String(data.listenerPeak || voxhdStreamInfo.listenerPeak || ''),
          avgPlayTime: String(data.avgPlayTime || voxhdStreamInfo.avgPlayTime || ''),
          streamName: String(data.streamName || voxhdStreamInfo.streamName || ''),
          streamGenre: String(data.streamGenre || voxhdStreamInfo.streamGenre || '')
        };
      }
      const rawTitle = String((data && data.raw) || '').trim();
      const rawProg = (data && (data.program || data.raw) ? (data.program || data.raw) : '').trim();
      const cleanedProg = cleanProgramName(rawProg);

      const voxhdChanged = Boolean(rawTitle && lastVoxhdMetaRaw && rawTitle !== lastVoxhdMetaRaw);
      if (rawTitle) lastVoxhdMetaRaw = rawTitle;

      const hasRealVoxhd = isRealVoxhdTitle(rawTitle);
      const isOfficialProg = hasRealVoxhd && isOfficialRadioProgram(rawTitle);
      if (hasRealVoxhd) {
        currentVoxhdIsOfficialProgram = isOfficialProg;
        currentVoxhdCleanTitle = stripBlocoArtifacts(rawTitle);
      }

      if (hasRealVoxhd && (cleanedProg || currentVoxhdCleanTitle)) {
        const nextLedLabel = isOfficialProg ? cleanedProg : currentVoxhdCleanTitle;
        const ledProgChanged = nextLedLabel !== currentLedPlayedProgram;
        currentLedPlayedProgram = nextLedLabel;
        if (ledProgChanged || !currentLedCycleKey) {
          if (isOfficialProg && !radioInInterval) {
            if (!hasRecognizedSong || !isMusicaRealValida(recognizedArtistName, recognizedSongName)) {
              startLedSequenceCycle(false, 'programa');
            } else {
              startLedSequenceCycle(false, 'tocando');
            }
          }
          renderPedidoMusicalTicker();
        }
      }

      const mpbMetaClient = hasRealVoxhd ? (resolveClientMpbTrackMeta(rawTitle) || resolveDirectClientSongMeta(rawTitle)) : null;
      if (hasRealVoxhd && !isOfficialProg) {
        const wasInBreak = radioInInterval;
        enterRadioIntervalState();
        if (!wasInBreak && !isAudioRecognitionInFlight) {
          pollAudioRecognitionNowPlaying();
        }
      } else if (isOfficialProg) {
        const wasInBreakBeforeExit = radioInInterval;
        const progChanged = Boolean(cleanedProg && normBreakText(cleanedProg) !== normBreakText(currentProgramName));
        if (cleanedProg) {
          currentProgramName = cleanedProg;
          currentLedPlayedProgram = cleanedProg;
          if (progChanged) {
            markProgramStartedNotice(cleanedProg);
            if (!wasInBreakBeforeExit) {
              void notifyProgramStarted(cleanedProg);
            }
            const statusEl = $('playerStatus');
            if (statusEl && isPlaying) {
              statusEl.innerHTML = `<span class="dot"></span> ${escapeDailyHtml(cleanedProg.toUpperCase())}`;
              statusEl.title = `${cleanedProg} — Brasil Líder FM 87,9`;
            }
            if (isJournalismProgramName(cleanedProg)) {
              hasRecognizedSong = false;
              recognizedArtistName = '';
              recognizedSongName = '';
              currentArtistName = 'Brasil Líder FM';
              currentSongName = 'Ao Vivo 24h';
              renderDailyPlayedSongsPanel();
            } else {
              renderDailyPlayedSongsPanel();
            }
            configMediaSession();
            renderPedidoMusicalTicker();
          }
        }
        if (mpbMetaClient && !wasInBreakBeforeExit) {
          const changedMpb = mpbMetaClient.artist !== recognizedArtistName || mpbMetaClient.song !== recognizedSongName || !hasRecognizedSong;
          recognizedArtistName = mpbMetaClient.artist;
          recognizedSongName = mpbMetaClient.song;
          hasRecognizedSong = true;
          if (changedMpb) {
            updatePlayerLed(mpbMetaClient.artist, mpbMetaClient.song);
            const horaAtualSp = new Intl.DateTimeFormat('pt-BR', {
              timeZone: 'America/Sao_Paulo',
              hour: '2-digit',
              minute: '2-digit'
            }).format(new Date());
            registrarMusicaTocadaDoDia(horaAtualSp, mpbMetaClient.artist, mpbMetaClient.song, mpbMetaClient.program || cleanedProg || 'Toca Tudo Líder');
          }
        }
        if (wasInBreakBeforeExit) {
          exitRadioIntervalState(rawTitle, mpbMetaClient?.artist, mpbMetaClient?.song);
          scheduleNextAudioRecognitionPoll(2200);
        } else if (progChanged && (!hasRecognizedSong || !isMusicaRealValida(recognizedArtistName, recognizedSongName) || isJournalismOnAirNow(cleanedProg))) {
          startLedSequenceCycle(false, 'programa');
        }
      }

      if (radioInInterval && voxhdChanged && !isAudioRecognitionInFlight && !isJournalismOnAirNow()) {
        pollAudioRecognitionNowPlaying();
      }
      radioStateBootstrapped = true;
    } catch {
    } finally {
      scheduleNextVoxhdMetaPoll();
    }
  }

  let lastClientStreamRecognizeAt = 0;
  let isClientStreamRecognizeInFlight = false;
  let recognitionMissStreak = 0;

  async function tryClientStreamRecognition() {
    const nowMs = Date.now();
    const cooldownMs = 90000;
    if (
      (typeof document !== 'undefined' && document.hidden) ||
      !isPlaying ||
      userManuallyPaused ||
      isClientStreamRecognizeInFlight ||
      nowMs - lastClientStreamRecognizeAt < cooldownMs ||
      radioInInterval ||
      isJournalismOnAirNow() ||
      (currentVoxhdCleanTitle && !currentVoxhdIsOfficialProgram)
    ) {
      return;
    }
    isClientStreamRecognizeInFlight = true;
    lastClientStreamRecognizeAt = nowMs;
    try {
      const ctrl = new AbortController();
      const streamTimeout = setTimeout(() => ctrl.abort(), 7000);
      let streamRes: Response | null = null;
      try {
        streamRes = await fetch(`https://s02.svrdedicado.org:7578/stream?_t=${Date.now()}`, {
          signal: ctrl.signal,
          cache: 'no-store'
        });
      } catch {}
      if (!streamRes || !streamRes.ok || !streamRes.body) {
        try {
          streamRes = await fetch(`/api/live-stream?_t=${Date.now()}`, {
            signal: ctrl.signal,
            cache: 'no-store'
          });
        } catch {}
      }
      if (!streamRes || !streamRes.ok || !streamRes.body) {
        clearTimeout(streamTimeout);
        return;
      }
      const reader = streamRes.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;
      const readUntil = Date.now() + 4500;
      while (totalBytes < 180000 && Date.now() < readUntil) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.length > 0) {
          chunks.push(value);
          totalBytes += value.length;
        }
      }
      clearTimeout(streamTimeout);
      try { await reader.cancel(); } catch {}
      if (totalBytes < 32000 || radioInInterval || (currentVoxhdCleanTitle && !currentVoxhdIsOfficialProgram)) return;

      const mp3Buf = new Uint8Array(totalBytes);
      let off = 0;
      for (const c of chunks) {
        mp3Buf.set(c, off);
        off += c.length;
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx({ sampleRate: 16000 });
      try {
        const audioBuf = await ctx.decodeAudioData(mp3Buf.buffer.slice(0));
        if (radioInInterval || (currentVoxhdCleanTitle && !currentVoxhdIsOfficialProgram)) return;
        const offline = new OfflineAudioContext(1, Math.min(16000 * 6, Math.round(audioBuf.duration * 16000)), 16000);
        const src = offline.createBufferSource();
        src.buffer = audioBuf;
        src.connect(offline.destination);
        src.start(0);
        const rendered = await offline.startRendering();
        const floatSamples = rendered.getChannelData(0);
        const pcm16 = new Int16Array(floatSamples.length);
        for (let i = 0; i < floatSamples.length; i++) {
          const s = Math.max(-1, Math.min(1, floatSamples[i]));
          pcm16[i] = s < 0 ? s * 32768 : s * 32767;
        }
        if (radioInInterval || (currentVoxhdCleanTitle && !currentVoxhdIsOfficialProgram)) return;
        const recResp = await fetch('/api/radio/recognize-pcm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: pcm16.buffer
        });
        if (recResp.ok) {
          const recData: any = await recResp.json();
          if (recData?.isInterval) {
            enterRadioIntervalState();
            return;
          }
          if (radioInInterval || isJournalismOnAirNow() || (currentVoxhdCleanTitle && !currentVoxhdIsOfficialProgram)) return;
          if (recData?.recognized && recData.artist && recData.song && !isJournalismProgramName(String(recData.program || ''))) {
            const art = stripBlocoArtifacts(String(recData.artist));
            const sng = stripBlocoArtifacts(String(recData.song));
            if (isMusicaRealValida(art, sng)) {
              recognitionMissStreak = 0;
              recognizedArtistName = art;
              recognizedSongName = sng;
              hasRecognizedSong = true;
              updatePlayerLed(art, sng);
              const horaAtualSp = new Intl.DateTimeFormat('pt-BR', {
                timeZone: 'America/Sao_Paulo',
                hour: '2-digit',
                minute: '2-digit'
              }).format(new Date());
              registrarMusicaTocadaDoDia(horaAtualSp, art, sng, recData.program || currentProgramName);
            }
          }
        }
      } finally {
        try { await ctx.close(); } catch {}
      }
    } catch {
    } finally {
      isClientStreamRecognizeInFlight = false;
    }
  }

  async function pollAudioRecognitionNowPlaying() {
    if (isAudioRecognitionInFlight) return;
    isAudioRecognitionInFlight = true;
    try {
      const resp = await fetch('/api/radio/now-playing', { cache: 'no-store' });
      if (!resp.ok) {
        if (!isJournalismOnAirNow()) void tryClientStreamRecognition();
        return;
      }
      const cType = (resp.headers.get('content-type') || '').toLowerCase();
      if (!cType.includes('application/json')) {
        if (!isJournalismOnAirNow()) void tryClientStreamRecognition();
        return;
      }
      const data = await resp.json();

      if (data && Array.isArray(data.playedHistory)) {
        const dedupedProgs: Array<{ time: string; program: string }> = [];
        for (const row of data.playedHistory) {
          const progCand = cleanProgramName(String(row?.program || row?.label || '').trim());
          if (!progCand || !isOfficialRadioProgram(progCand)) continue;
          const timeStr = String(row?.time || '').trim();
          const last = dedupedProgs[dedupedProgs.length - 1];
          if (last && normBreakText(last.program) === normBreakText(progCand)) continue;
          dedupedProgs.push({ time: timeStr, program: progCand });
        }
        if (dedupedProgs.length > 0) {
          latestServerPlayedPrograms = dedupedProgs;
        }
      }

      if (data && data.streamInfo) {
        const si = data.streamInfo;
        voxhdStreamInfo = {
          streamStatus: String(si.streamStatus || voxhdStreamInfo.streamStatus || ''),
          bitrate: String(si.bitrate || voxhdStreamInfo.bitrate || ''),
          sampleRate: String(si.sampleRate || voxhdStreamInfo.sampleRate || ''),
          listeners: String(si.listeners || voxhdStreamInfo.listeners || ''),
          listenerPeak: String(si.listenerPeak || voxhdStreamInfo.listenerPeak || ''),
          avgPlayTime: String(si.avgPlayTime || voxhdStreamInfo.avgPlayTime || ''),
          streamName: String(si.streamName || voxhdStreamInfo.streamName || ''),
          streamGenre: String(si.streamGenre || voxhdStreamInfo.streamGenre || '')
        };
      }

      if (data) {
        const srvNextProg = cleanProgramName(String(data.nextDifferentProgram || ''));
        const srvNextTime = String(data.nextDifferentProgramTime || '').trim();
        if (srvNextProg) nextDifferentProgramName = srvNextProg;
        if (srvNextTime || srvNextProg) nextDifferentProgramTime = srvNextTime;
      }

      const liveVoxhdRaw = String((data && data.voxhdRaw) || '').trim();
      const liveProgram = cleanProgramName(String((data && data.program) || ''));
      const voxhdKnowsProgram = isRealVoxhdTitle(liveVoxhdRaw) && isOfficialRadioProgram(liveVoxhdRaw);
      const voxhdKnowsBreak = isRealVoxhdTitle(liveVoxhdRaw) && !isOfficialRadioProgram(liveVoxhdRaw);

      if (isRealVoxhdTitle(liveVoxhdRaw)) {
        currentVoxhdIsOfficialProgram = voxhdKnowsProgram;
        currentVoxhdCleanTitle = stripBlocoArtifacts(liveVoxhdRaw);
        const liveLedLabel = voxhdKnowsProgram ? cleanProgramName(liveVoxhdRaw) : currentVoxhdCleanTitle;
        if (liveLedLabel && liveLedLabel !== currentLedPlayedProgram) {
          currentLedPlayedProgram = liveLedLabel;
          if (voxhdKnowsProgram && !radioInInterval && (!hasRecognizedSong || !isMusicaRealValida(recognizedArtistName, recognizedSongName))) {
            startLedSequenceCycle(false, 'programa');
          }
          renderPedidoMusicalTicker();
        }
      }

      const isBreakDetected = voxhdKnowsProgram
        ? false
        : Boolean(
            voxhdKnowsBreak ||
            (data && (data.isInterval || (data.artist && data.song && isIntervaloTrack(String(data.artist), String(data.song)))))
          );

      syncScheduleAndAudioAlignment(data, isBreakDetected);

      if (isBreakDetected) {
        recognitionMissStreak = 0;
        hasRecognizedSong = false;
        recognizedArtistName = '';
        recognizedSongName = '';
        enterRadioIntervalState(
          Number(data?.estimatedEndAt || 0),
          Number(data?.remainingMs || 0),
          String(data?.nextProgram || '')
        );
        radioStateBootstrapped = true;
        return;
      }

      const wasInBreakNow = radioInInterval;
      if (wasInBreakNow) {
        exitRadioIntervalState(liveVoxhdRaw || liveProgram || currentProgramName, data?.artist, data?.song);
      }

      const voxhdProgClean = voxhdKnowsProgram ? cleanProgramName(liveVoxhdRaw) : '';
      // Se o VoxHD ao vivo já informa um programa oficial (ex: Toca Tudo Líder), não deixa cached/grade antigo forçar Jornalismo por cima
      const targetOfficialProg = voxhdProgClean || (!currentVoxhdIsOfficialProgram && liveProgram && isOfficialRadioProgram(liveProgram) ? liveProgram : '');
      if (targetOfficialProg && isOfficialRadioProgram(targetOfficialProg)) {
        const changedProg = normBreakText(targetOfficialProg) !== normBreakText(currentProgramName);
        currentProgramName = targetOfficialProg;
        currentLedPlayedProgram = targetOfficialProg;
        if (changedProg) {
          markProgramStartedNotice(targetOfficialProg);
          if (!wasInBreakNow) {
            void notifyProgramStarted(targetOfficialProg);
          }
          const statusEl = $('playerStatus');
          if (statusEl && isPlaying) {
            statusEl.innerHTML = `<span class="dot"></span> ${escapeDailyHtml(targetOfficialProg.toUpperCase())}`;
            statusEl.title = `${targetOfficialProg} — Brasil Líder FM 87,9`;
          }
          if (isJournalismProgramName(targetOfficialProg)) {
            hasRecognizedSong = false;
            recognizedArtistName = '';
            recognizedSongName = '';
            currentArtistName = 'Brasil Líder FM';
            currentSongName = 'Ao Vivo 24h';
            renderDailyPlayedSongsPanel();
          }
          if (!hasRecognizedSong || !isMusicaRealValida(recognizedArtistName, recognizedSongName) || isJournalismProgramName(targetOfficialProg)) {
            startLedSequenceCycle(false, 'programa');
          }
          configMediaSession();
          renderPedidoMusicalTicker();
        }
      }
      radioStateBootstrapped = true;

      const directMetaFromVoxhd = isRealVoxhdTitle(liveVoxhdRaw) ? (resolveClientMpbTrackMeta(liveVoxhdRaw) || resolveDirectClientSongMeta(liveVoxhdRaw)) : null;

      if (isJournalismOnAirNow(targetOfficialProg || liveProgram) && !directMetaFromVoxhd && !(data && data.isMusic && data.artist && data.song)) {
        recognitionMissStreak = 0;
        hasRecognizedSong = false;
        recognizedArtistName = '';
        recognizedSongName = '';
        currentArtistName = 'Brasil Líder FM';
        currentSongName = 'Ao Vivo 24h';
        renderDailyPlayedSongsPanel();
        renderPedidoMusicalTicker();
        startLedSequenceCycle(false, 'programa');
        return;
      }

      const musicArtistCand = (data && data.isMusic && data.artist) ? String(data.artist).trim() : (directMetaFromVoxhd?.artist || '');
      const musicSongCand = (data && data.isMusic && data.song) ? String(data.song).trim() : (directMetaFromVoxhd?.song || '');
      if (musicArtistCand && musicSongCand) {
        const art = stripBlocoArtifacts(musicArtistCand);
        const sng = stripBlocoArtifacts(musicSongCand);
        if (isMusicaRealValida(art, sng)) {
          recognitionMissStreak = 0;
          const changed = art !== recognizedArtistName || sng !== recognizedSongName || !hasRecognizedSong;
          recognizedArtistName = art;
          recognizedSongName = sng;
          hasRecognizedSong = true;
          if (changed) {
            updatePlayerLed(art, sng);
            const horaAtualSp = new Intl.DateTimeFormat('pt-BR', {
              timeZone: 'America/Sao_Paulo',
              hour: '2-digit',
              minute: '2-digit'
            }).format(new Date());
            registrarMusicaTocadaDoDia(horaAtualSp, art, sng, liveProgram || currentProgramName);
            void syncDailyPlayedSongsFromServer();
          } else {
            renderPedidoMusicalTicker();
          }
          return;
        }
      }

      if (hasRecognizedSong) {
        recognitionMissStreak++;
        if (voxhdKnowsBreak || recognitionMissStreak >= 4) {
          recognitionMissStreak = 0;
          hasRecognizedSong = false;
          recognizedArtistName = '';
          recognizedSongName = '';
          currentArtistName = 'Brasil Líder FM';
          currentSongName = 'Ao Vivo 24h';
          if (!radioInInterval) {
            startLedSequenceCycle(false, 'programa');
          }
        }
      }
    } catch {
      if (!isJournalismOnAirNow()) void tryClientStreamRecognition();
    } finally {
      isAudioRecognitionInFlight = false;
      scheduleNextAudioRecognitionPoll();
    }
  }

  setTimeout(pollVoxHDStreamMetadata, 200);
  setTimeout(pollAudioRecognitionNowPlaying, 600);

  let streamAutoplayUnlockAttached = false;
  let streamRetryTimer: any = null;

  function attachAutoplayUnlockResume() {
    if (streamAutoplayUnlockAttached) return;
    streamAutoplayUnlockAttached = true;
    const onGesture = () => {
      streamAutoplayUnlockAttached = false;
      ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
        window.removeEventListener(evt, onGesture, true);
      });
      if (!userManuallyPaused && hasSessionStartedStream) {
        unlockAllAudioElements();
        startStreamingVoxHD({ forceReload: false });
      }
    };
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, onGesture, { capture: true, once: true, passive: true } as any);
    });
  }

  function startStreamingVoxHD(options?: { fadeInSec?: number; crossfadeSec?: number; forceReload?: boolean }) {
    const radioDeck = getActiveAudio();
    if (!radioDeck) return;

    const nowMs = Date.now();
    if (isStartingVoxhdStream) {
      const elapsedStart = nowMs - voxhdStartStartedAt;
      if ((!options?.forceReload && elapsedStart < 10000) || elapsedStart < 4000) {
        return;
      }
    }

    if (streamRetryTimer) {
      clearTimeout(streamRetryTimer);
      streamRetryTimer = null;
    }

    isRadioDuckedForPodcast = false;
    const targetVol = getUserVolume();

    // Se já está tocando exclusivamente o streaming ao vivo no deck único, não reinicia e não sobrepõe
    const currSrc = radioDeck.src || '';
    const alreadyPlayingLive = Boolean(
      !options?.forceReload &&
      !radioDeck.paused &&
      !radioDeck.ended &&
      isLiveRadioStreamSrc(currSrc)
    );
    if (alreadyPlayingLive) {
      stopAllOtherMedia('radio');
      isStartingVoxhdStream = false;
      userManuallyPaused = false;
      hasSessionStartedStream = true;
      if (streamAnchorWallMs <= 0) {
        streamAnchorWallMs = Date.now();
        streamAnchorAudioTime = Number(radioDeck.currentTime || 0);
      }
      clearDeckFade(radioDeck);
      try {
        radioDeck.muted = isHomeVideoSoundActive;
        radioDeck.volume = targetVol;
      } catch {}
      setPlaying();
      configMediaSession();
      return;
    }

    const opId = ++voxhdLoadSeq;
    isStartingVoxhdStream = true;
    voxhdStartStartedAt = nowMs;

    // Para todos os outros áudios (#radioAudioNext, podcast, vinhetas, etc.) antes de iniciar o streaming
    stopAllOtherMedia('radio');

    attachRadioListeners(radioDeck);
    clearDeckFade(radioDeck);
    userManuallyPaused = false;
    hasSessionStartedStream = true;
    isTransitioningMusic = false;
    isFadingOutTrack = false;
    isNextTrackStarted = false;

    setReconnecting();
    radioDeck.loop = true;
    radioDeck.muted = isHomeVideoSoundActive;
    try { radioDeck.volume = targetVol; } catch {}

    const onStreamStarted = () => {
      if (opId !== voxhdLoadSeq || userManuallyPaused) return;
      isStartingVoxhdStream = false;
      streamAnchorWallMs = Date.now();
      streamAnchorAudioTime = Number(radioDeck.currentTime || 0);
      clearDeckFade(radioDeck);
      try {
        radioDeck.muted = isHomeVideoSoundActive;
        radioDeck.volume = getUserVolume();
      } catch {}
      setPlaying();
      configMediaSession();
      pollVoxHDStreamMetadata();
      pollAudioRecognitionNowPlaying();
    };

    const scheduleProxyOrRetry = (fallbackUrl: string, canFallbackToProxy: boolean) => {
      if (opId !== voxhdLoadSeq || userManuallyPaused) return;

      if (canFallbackToProxy) {
        setTimeout(() => {
          if (opId !== voxhdLoadSeq || userManuallyPaused) return;
          try {
            radioDeck.pause();
          } catch {}
          radioDeck.src = `${fallbackUrl}${fallbackUrl.includes('?') ? '&' : '?'}_live=${Date.now()}`;
          radioDeck.muted = isHomeVideoSoundActive;
          try { radioDeck.volume = getUserVolume(); } catch {}
          const p2 = radioDeck.play();
          if (p2 && typeof p2.then === 'function') {
            p2.then(onStreamStarted).catch((e2) => {
              if (opId !== voxhdLoadSeq || userManuallyPaused) return;
              if (e2 && e2.name === 'NotAllowedError') {
                isStartingVoxhdStream = false;
                attachAutoplayUnlockResume();
                setPaused();
                return;
              }
              if (isMediaAbortError(e2)) {
                isStartingVoxhdStream = false;
                return;
              }
              isStartingVoxhdStream = false;
              console.warn('Live proxy reconnect scheduled:', e2?.message || e2);
              if (!userManuallyPaused && hasSessionStartedStream) {
                setReconnecting();
                streamRetryTimer = setTimeout(() => {
                  streamRetryTimer = null;
                  if (!userManuallyPaused && hasSessionStartedStream && !isStartingVoxhdStream) {
                    startStreamingVoxHD({ forceReload: true });
                  }
                }, 2500);
              } else {
                setPaused();
              }
            });
          } else {
            onStreamStarted();
          }
        }, 60);
        return;
      }

      isStartingVoxhdStream = false;
      if (!userManuallyPaused && hasSessionStartedStream) {
        setReconnecting();
        streamRetryTimer = setTimeout(() => {
          streamRetryTimer = null;
          if (!userManuallyPaused && hasSessionStartedStream && !isStartingVoxhdStream) {
            startStreamingVoxHD({ forceReload: true });
          }
        }, 2500);
      } else {
        setPaused();
      }
    };

    const inSrc = radioDeck.src || '';
    if (options?.forceReload || !isLiveRadioStreamSrc(inSrc)) {
      if (inSrc && inSrc !== window.location.href && !radioDeck.paused) {
        try { radioDeck.pause(); } catch {}
      }
      radioDeck.src = `${VOXHD_STREAM_URL}?_live=${Date.now()}`;
    }

    const playPromise = radioDeck.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(onStreamStarted).catch((err) => {
        if (opId !== voxhdLoadSeq || userManuallyPaused) return;
        if (err && err.name === 'NotAllowedError') {
          isStartingVoxhdStream = false;
          attachAutoplayUnlockResume();
          setPaused();
          return;
        }
        if (isMediaAbortError(err)) {
          isStartingVoxhdStream = false;
          return;
        }
        console.warn('Direct stream error, attempting chunked live proxy:', err?.message || err);
        scheduleProxyOrRetry(VOXHD_STREAM_PROXY, true);
      });
    } else {
      onStreamStarted();
    }
  }

  function stopStreamingVoxHD(fadeOutSec: number = 0.35) {
    userManuallyPaused = true;
    voxhdLoadSeq++;
    isStartingVoxhdStream = false;
    if (streamRetryTimer) {
      clearTimeout(streamRetryTimer);
      streamRetryTimer = null;
    }
    const radioAudio = $('radioAudio') as HTMLAudioElement;
    const radioAudioNext = $('radioAudioNext') as HTMLAudioElement;
    const decks = [radioAudio, radioAudioNext].filter(Boolean);
    if (fadeOutSec > 0.05) {
      decks.forEach((d) => {
        if (!d.paused) {
          fadeOutDeck(d, fadeOutSec, () => {
            try { d.pause(); } catch {}
          }, true, true);
        }
      });
    } else {
      decks.forEach((d) => {
        clearDeckFade(d);
        try { d.pause(); } catch {}
      });
    }
    setPaused();
  }

  function startMainRadio() {
    startStreamingVoxHD({ fadeInSec: 1.5, crossfadeSec: 1.5 });
  }

  let tickerTrackRequestToken = 0;

  window.playTickerSpecialTrack = (trackId: string, ev?: any) => {
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
    }
    const track = tickerSpecialTrackRegistry.get(trackId);
    const specialAudio = $('tickerSpecialAudio') as HTMLAudioElement | null;
    if (!track || !specialAudio) return;

    unlockAllAudioElements();

    // Se clicar novamente na mesma música que já está tocando, faz fade-out suave e volta para a rádio com crossfade
    if (activeTickerTrackId === trackId && !specialAudio.paused) {
      tickerTrackRequestToken++;
      specialAudio.onended = null;
      specialAudio.onerror = null;
      fadeOutDeck(specialAudio, 0.5, () => {
        try { specialAudio.pause(); } catch {}
      }, true, true);
      activeTickerTrackId = null;
      updateTickerActionButtonsUI(null);
      const shouldResume = wasRadioPlayingBeforeTickerTrack;
      wasRadioPlayingBeforeTickerTrack = false;
      if (shouldResume) {
        startStreamingVoxHD({ fadeInSec: 1.4, crossfadeSec: 1.4 });
      }
      return;
    }

    const myToken = ++tickerTrackRequestToken;
    const activeR = getActiveAudio();
    const radioCurrentlyPlaying = Boolean((isPlaying && activeR && !activeR.paused) || (hlsPlayer && isPlaying));
    if (!activeTickerTrackId) {
      wasRadioPlayingBeforeTickerTrack = radioCurrentlyPlaying;
    }

    if (radioCurrentlyPlaying) {
      stopStreamingVoxHD(0.55);
    }
    stopAllOtherMedia('tickerSpecial');

    activeTickerTrackId = trackId;
    updateTickerActionButtonsUI(trackId);

    const restoreRadioAfterTrack = () => {
      if (myToken !== tickerTrackRequestToken) return;
      activeTickerTrackId = null;
      updateTickerActionButtonsUI(null);
      const shouldResume = wasRadioPlayingBeforeTickerTrack;
      wasRadioPlayingBeforeTickerTrack = false;
      if (shouldResume) {
        startStreamingVoxHD({ fadeInSec: 1.5, crossfadeSec: 1.5 });
      }
    };

    specialAudio.onended = restoreRadioAfterTrack;

    let triedProxy = false;
    const tryPlayUrl = (srcUrl: string) => {
      if (myToken !== tickerTrackRequestToken) return;
      clearDeckFade(specialAudio);
      specialAudio.onerror = () => {
        if (myToken !== tickerTrackRequestToken) return;
        const canProxy = !triedProxy && track.audioUrl && !track.audioUrl.startsWith('/api/');
        if (canProxy) {
          triedProxy = true;
          tryPlayUrl(`/api/audio-proxy?url=${encodeURIComponent(track.audioUrl)}`);
          return;
        }
        restoreRadioAfterTrack();
      };
      try { specialAudio.pause(); } catch {}
      specialAudio.muted = false;
      specialAudio.volume = 0.01;
      specialAudio.src = srcUrl;
      specialAudio.load();
      specialAudio.play().then(() => {
        if (myToken !== tickerTrackRequestToken) return;
        fadeInDeck(specialAudio, getUserVolume(), 0.7);
      }).catch(() => {
        if (myToken !== tickerTrackRequestToken) return;
        const canProxy = !triedProxy && track.audioUrl && !track.audioUrl.startsWith('/api/');
        if (canProxy) {
          triedProxy = true;
          tryPlayUrl(`/api/audio-proxy?url=${encodeURIComponent(track.audioUrl)}`);
        }
      });
    };

    tryPlayUrl(track.audioUrl);
  };

  function toggleRadio() {
    const currAudio = getActiveAudio();
    if (!currAudio) return;
    attachRadioListeners(currAudio);
    unlockAllAudioElements();

    if (isPlaying && !currAudio.paused) {
      stopStreamingVoxHD(0.28);
    } else {
      startStreamingVoxHD({ fadeInSec: 1.2, crossfadeSec: 1.2 });
    }
  }
  window.toggleRadio = toggleRadio;

  let retroHlsInstance: any = null;
  let retroCartoonTimer: any = null;
  let isRetroCartoonUserUnmuted = false;

  window.toggleRetroCartoonFullscreen = () => {
    const wrap = $('retroCartoonVideoWrap') as any;
    const vid = $('retroCartoonVideo') as any;
    const icon = $('retroCartoonExpandIcon');
    if (!wrap || !vid) return;

    const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
    if (fsEl) {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      }
      wrap.classList.remove('is-expanded-fullscreen');
      if (icon) icon.className = 'fa-solid fa-expand';
      return;
    }

    if (wrap.classList.contains('is-expanded-fullscreen')) {
      wrap.classList.remove('is-expanded-fullscreen');
      if (icon) icon.className = 'fa-solid fa-expand';
      return;
    }

    if (wrap.requestFullscreen) {
      wrap.requestFullscreen().then(() => {
        if (icon) icon.className = 'fa-solid fa-compress';
      }).catch(() => {
        if (typeof vid.webkitEnterFullscreen === 'function') {
          try { vid.webkitEnterFullscreen(); return; } catch {}
        }
        wrap.classList.add('is-expanded-fullscreen');
        if (icon) icon.className = 'fa-solid fa-compress';
      });
    } else if (typeof vid.webkitEnterFullscreen === 'function') {
      try { vid.webkitEnterFullscreen(); } catch {
        wrap.classList.add('is-expanded-fullscreen');
        if (icon) icon.className = 'fa-solid fa-compress';
      }
    } else {
      wrap.classList.add('is-expanded-fullscreen');
      if (icon) icon.className = 'fa-solid fa-compress';
    }
  };

  window.toggleRetroCartoonSound = () => {
    const vid = $('retroCartoonVideo') as HTMLVideoElement;
    const btn = $('btnRetroCartoonMuteToggle');
    const icon = $('retroCartoonMuteIcon');
    const text = $('retroCartoonMuteText');
    if (!vid) return;

    if (vid.muted || vid.volume === 0) {
      isRetroCartoonUserUnmuted = true;
      vid.muted = false;
      vid.volume = 0.85;
      if (icon) icon.className = 'fa-solid fa-volume-high';
      if (text) text.textContent = 'Silenciar';
      if (btn) {
        btn.style.background = 'rgba(0, 156, 59, 0.92)';
        btn.style.color = '#ffffff';
        btn.style.borderColor = '#00ff88';
      }
    } else {
      isRetroCartoonUserUnmuted = false;
      vid.muted = true;
      vid.volume = 0;
      if (icon) icon.className = 'fa-solid fa-volume-xmark';
      if (text) text.textContent = 'Ativar Som';
      if (btn) {
        btn.style.background = 'rgba(0, 39, 118, 0.90)';
        btn.style.color = '#ffd700';
        btn.style.borderColor = 'rgba(255, 215, 0, 0.7)';
      }
    }
  };

  const OLHOS_NA_TV_RETRO_CARTOON_HLS = 'https://stmv2.srvif.com/rcartoon/rcartoon/playlist.m3u8';

  function initRetroCartoonVideo() {
    const vid = $('retroCartoonVideo') as HTMLVideoElement;
    if (!vid) return;

    // Inicia no mudo para permitir autoplay sem bloqueio do navegador
    if (!isRetroCartoonUserUnmuted) {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
      vid.setAttribute('muted', '');
    } else {
      vid.muted = false;
      vid.volume = 0.85;
    }
    vid.setAttribute('autoplay', '');
    vid.setAttribute('playsinline', '');

    if (!retroHlsInstance && !vid.src) {
      tocarStreamDesenho(OLHOS_NA_TV_RETRO_CARTOON_HLS);
    }

    if (!retroCartoonTimer) {
      retroCartoonTimer = setInterval(() => {
        const vEl = $('retroCartoonVideo') as HTMLVideoElement;
        if (vEl) {
          if (!isRetroCartoonUserUnmuted) {
            vEl.muted = true;
            vEl.volume = 0;
          }
          const isDesenhosPage = document.getElementById('page-desenhos')?.classList.contains('active-page');
          if (isDesenhosPage && vEl.paused && document.visibilityState === 'visible') {
            vEl.play().catch(() => {});
          }
        }
      }, 10000);
    }
  }

  let hlsLibraryPromise: Promise<any> | null = null;
  function ensureHlsLibraryLoaded(): Promise<any> {
    if (typeof (window as any).Hls !== 'undefined') {
      return Promise.resolve((window as any).Hls);
    }
    if (hlsLibraryPromise) return hlsLibraryPromise;
    hlsLibraryPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[data-hls-loader="1"]') as HTMLScriptElement | null;
      if (existing) {
        existing.addEventListener('load', () => resolve((window as any).Hls || null), { once: true });
        existing.addEventListener('error', () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/hls.js@latest';
      script.async = true;
      script.setAttribute('data-hls-loader', '1');
      script.onload = () => resolve((window as any).Hls || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
    return hlsLibraryPromise;
  }

  function tocarStreamDesenho(url: string) {
    const vid = $('retroCartoonVideo') as HTMLVideoElement;
    if (!vid || !url) return;
    if (!isRetroCartoonUserUnmuted) {
      vid.muted = true;
      vid.defaultMuted = true;
      vid.volume = 0;
    } else {
      vid.muted = false;
      vid.volume = 0.85;
    }

    const mountWithHls = (Hls: any) => {
      if (Hls && Hls.isSupported()) {
        if (retroHlsInstance) {
          try { retroHlsInstance.destroy(); } catch {}
          retroHlsInstance = null;
        }
        retroHlsInstance = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          maxBufferLength: 30,
          maxMaxBufferLength: 60,
          maxBufferSize: 60 * 1000 * 1000,
          backBufferLength: 30,
          startFragPrefetch: true,
          liveSyncDurationCount: 3,
          manifestLoadingTimeOut: 15000,
          levelLoadingTimeOut: 15000,
          fragLoadingTimeOut: 20000,
          manifestLoadingMaxRetry: 4,
          levelLoadingMaxRetry: 4,
          fragLoadingMaxRetry: 6
        });
        retroHlsInstance.loadSource(url);
        retroHlsInstance.attachMedia(vid);
        retroHlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
          if (!isRetroCartoonUserUnmuted) {
            vid.muted = true;
            vid.volume = 0;
          }
          vid.play().catch(() => {});
        });
        retroHlsInstance.on(Hls.Events.ERROR, (_evt: any, data: any) => {
          if (data.fatal) {
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              try { retroHlsInstance.recoverMediaError(); } catch {}
            } else {
              try { retroHlsInstance.startLoad(); } catch {}
            }
          }
        });
      } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
        if (vid.src !== url) {
          vid.src = url;
        }
        if (!isRetroCartoonUserUnmuted) {
          vid.muted = true;
          vid.volume = 0;
        }
        vid.play().catch(() => {});
      }
    };

    if (typeof (window as any).Hls !== 'undefined') {
      mountWithHls((window as any).Hls);
    } else if (typeof window.MediaSource !== 'undefined') {
      void ensureHlsLibraryLoaded().then((Hls) => mountWithHls(Hls));
    } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
      mountWithHls(null);
    }
  }

  (window as any).selecionarBlocoDesenhoRetro = (_idx: number) => {
    tocarStreamDesenho(OLHOS_NA_TV_RETRO_CARTOON_HLS);
  };

  function goTo(pageId: string) {
    closeDrawer();
    const safePageId = pageId === 'page-programacao' ? 'page-inicio' : pageId;
    const isFutebolTv = safePageId === 'page-futebol-tv';
    const resolvedId = isFutebolTv ? 'page-futebol' : safePageId;
    const actualPageId = (resolvedId === 'page-apoiadores' && $('page-apoiadores')) ? 'page-apoiadores' : (resolvedId === 'page-loja' || resolvedId === 'page-vendas') ? ($('page-vendas') ? 'page-vendas' : 'page-loja') : resolvedId;
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active-page'));
    const target = $(actualPageId);
    if (target) {
      target.classList.add('active-page');
      try {
        sessionStorage.setItem('radio_active_page', isFutebolTv ? 'page-futebol-tv' : actualPageId);
        if (window.location.hash !== `#${isFutebolTv ? 'page-futebol-tv' : actualPageId}`) {
          history.replaceState(null, '', `#${isFutebolTv ? 'page-futebol-tv' : actualPageId}`);
        }
      } catch {}
    }
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      const attr = link.getAttribute('data-page');
      if (attr === actualPageId || (attr === 'page-vendas' && actualPageId === 'page-loja') || (attr === 'page-loja' && actualPageId === 'page-vendas') || (attr === 'page-futebol' && isFutebolTv)) {
        link.classList.add('active');
      }
    });
    if (actualPageId === 'page-desenhos') {
      setTimeout(() => initRetroCartoonVideo(), 100);
    } else {
      const vid = $('retroCartoonVideo') as HTMLVideoElement;
      if (vid && !vid.paused) {
        vid.pause();
      }
    }

    if (isFutebolTv) {
      setTimeout(() => {
        const tvSec = $('futebol-tv-section-wrap');
        if (tvSec) {
          tvSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
  window.goTo = goTo;

  // Regra 12: Escuta hashchange para garantir que a navegação do usuário permaneça na página correta
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '').trim();
    if (hash && $(hash)) {
      goTo(hash);
    }
  });

  function openDrawer() { $('drawer')?.classList.add('open'); }
  function closeDrawer() { $('drawer')?.classList.remove('open'); }
  window.openDrawer = openDrawer;
  window.closeDrawer = closeDrawer;

  let isTickerPaused = false;
  function toggleTickerPause() {
    isTickerPaused = !isTickerPaused;
    const track = $('ticker-track');
    const icon = $('tickerPauseIcon');
    const btn = $('tickerPauseBtn');
    if (track) track.style.animationPlayState = isTickerPaused ? 'paused' : 'running';
    if (icon) icon.className = isTickerPaused ? 'fa-solid fa-play' : 'fa-solid fa-pause';
    if (btn) btn.setAttribute('title', isTickerPaused ? 'Continuar Letreiro' : 'Pausar Letreiro');

    if (isTickerAnimating) {
      if (isTickerPaused) {
        tickerRemainingMs = Math.max(500, tickerRemainingMs - Math.max(0, Date.now() - tickerAnimStartTime));
        if (tickerWatchdogTimeout) {
          clearTimeout(tickerWatchdogTimeout);
          tickerWatchdogTimeout = null;
        }
      } else {
        tickerAnimStartTime = Date.now();
        scheduleTickerWatchdog(tickerRemainingMs + 4000);
      }
    }
  }
  window.toggleTickerPause = toggleTickerPause;

  let tickerAlertQueue: Array<{ html: string; type: string; match?: any }> = [];

  // Fila do letreiro fixo centralizado de 8 segundos (embaixo de Principal) exclusivo para VAR ANULOU e FUTEBOL NA TV
  const fixedCenterAlertQueue: Array<{ kind: 'var' | 'futebol_tv'; badgeText: string; bodyHtml: string; isComecou?: boolean }> = [];
  let isShowingFixedCenterAlert = false;
  let fixedCenterAlertTimer: any = null;

  function showNextFixedCenterAlert() {
    if (isShowingFixedCenterAlert) return;
    const banner = $('fixedCenterAlertBanner');
    if (!banner) return;

    const next = fixedCenterAlertQueue.shift();
    if (!next) {
      banner.classList.remove('is-visible', 'is-var', 'is-futebol', 'is-comecou');
      banner.innerHTML = '';
      return;
    }

    isShowingFixedCenterAlert = true;
    banner.classList.remove('is-var', 'is-futebol', 'is-comecou');
    banner.classList.add(next.kind === 'var' ? 'is-var' : 'is-futebol');
    if (next.isComecou) banner.classList.add('is-comecou');
    const badgeHtml = next.badgeText && next.badgeText.trim()
      ? `<span class="fixed-center-alert-badge">${next.badgeText}</span>`
      : '';
    banner.innerHTML = `${badgeHtml}<div class="fixed-center-alert-body">${next.bodyHtml}</div>`;
    banner.classList.add('is-visible');

    if (fixedCenterAlertTimer) clearTimeout(fixedCenterAlertTimer);
    fixedCenterAlertTimer = setTimeout(() => {
      banner.classList.remove('is-visible');
      setTimeout(() => {
        isShowingFixedCenterAlert = false;
        if (fixedCenterAlertQueue.length > 0) {
          showNextFixedCenterAlert();
        } else {
          banner.classList.remove('is-var', 'is-futebol', 'is-comecou');
          banner.innerHTML = '';
        }
      }, 260);
    }, 8000);
  }

  function enqueueFixedCenterAlertBanner(kind: 'var' | 'futebol_tv', badgeText: string, bodyHtml: string, isComecou: boolean = false) {
    if (kind === 'var') return;
    if (!bodyHtml || !bodyHtml.trim()) return;
    // Evita duplicar exatamente o mesmo alerta na fila
    const plain = bodyHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (fixedCenterAlertQueue.some(item => item.kind === kind && item.bodyHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() === plain)) {
      return;
    }
    fixedCenterAlertQueue.push({ kind, badgeText, bodyHtml, isComecou });
    showNextFixedCenterAlert();
  }
  let isTickerAnimating = false;
  let isCurrentTickerFallback = false;
  let waitTimeout: any;
  let allNewsPool: string[] = (fallbackNoticiasPortais || []).map((fb) =>
    `<div class="ticker-item"><span style="color:var(--yellow); font-weight:800; margin-right:6px;">[${fb.fonte}]</span> <span style="color:#ffffff; font-weight:600;">${fb.titulo}</span></div>`
  );
  let noticiasHojeList: Array<{ portal: string; title: string; link: string; hora?: string; data?: string; pubMs?: number; isToday?: boolean }> = [];
  let currentNewsIndex = 0;
  let weatherDataByRegion: Record<string, string[]> = getInitialWeatherByRegion();
  let pmNewsQueue: string[] = [];
  let endedMatchesQueue: string[] = [];
  let adiadosQueue: string[] = [];
  let penaltisQueue: string[] = [];
  let dataDiaPool: string[] = [];
  let dataNiverPool: string[] = [];

  // Regra 10 e 11: CET-SP Trânsito, Notícias, Agência SP e Guia dos Curiosos
  let currentCetNewsIndex = 0;
  let currentCuriosidadeIndex = 0;

  let cetspTransitoItems: string[] = [];
  let cetspLiveData: {
    liveAvailable?: boolean;
    rodizio?: string;
    norte?: string;
    oeste?: string;
    centro?: string;
    leste?: string;
    sul?: string;
    totalKm?: string;
    headlines?: { title: string; link: string }[];
  } | null = null;

  let guiaDosCuriososLive: {
    curiosidadesDoDia: string[];
    hojeEDia: string[];
    fatosDoDia: string[];
    abobrinhasDoDia: string[];
    perguntasCuriosas: string[];
  } | null = null;

  let extraPortalsData: Record<string, { title: string; link: string }[]> = {};
  const currentExtraPortalIdx: Record<string, number> = {
    jornaldaparaiba: 0,
    natgeo: 0,
    meutimao: 0,
    spfc: 0,
    palmeiras: 0,
    santos: 0
  };
  let cidadesAniversarioToday: {
    dateKey: string;
    dateDisplay: string;
    sourceUrl: string;
    cities: string[];
  } = {
    dateKey: '',
    dateDisplay: '',
    sourceUrl: '',
    cities: []
  };

  function sanitizeExternalLink(rawUrl: string | undefined, fallbackUrl: string): string {
    const val = String(rawUrl || '').trim();
    if (/^https?:\/\/[^\s"'<>]+$/i.test(val)) return val;
    return fallbackUrl;
  }

  // Regra 12: cet-sp quero noticias de ontem e hoje apenas
  const formatSPDate = (offsetDays = 0) => {
    const d = new Date(Date.now() + offsetDays * 86400000);
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(d);
  };
  const cetHojeStr = formatSPDate(0);
  const cetOntemStr = formatSPDate(-1);

  let cetspNoticiasItems: string[] = [];

  let agenciaspNoticiasItems: string[] = [
    '<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">Governo de SP intensifica monitoramento metropolitano com tecnologia em tempo real nas principais rodovias.</span></div>',
    '<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">Estado de São Paulo entrega obras e novos investimentos em infraestrutura e transporte.</span></div>'
  ];

  let curiosidadesItems: string[] = curiosidadesDoDiaCompletas.map(c => 
    `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">CURIOSIDADE DO DIA:</strong> <strong style="color:#ffffff; margin-right:6px;">${c.titulo} —</strong> <span style="color:#ffffff; font-weight:600;">${c.conteudo}</span></div>`
  );

  // Regra 11: Promoções de viagem Melhores Destinos dinâmicas
  let viagensPromocoesList: any[] = VIAGENS_PROMOCOES_DATA;

  async function carregarPromocoesViagens() {
    try {
      const res = await fetch('/api/melhoresdestinos/promocoes');
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          viagensPromocoesList = list;
        }
      }
    } catch {}
  }

  // Regra 5: Notícias da FotMob no letreiro (uma por vez)
  let fotmobNewsList: any[] = [];
  let fotmobNewsIndex = 0;

  // Regra 5: Programação de Futebol na TV no letreiro (uma por vez com Cup, Horário, Times com escudos e Onde Assistir)
  let cachedTvGuideList: any[] = [];
  let currentTvGuideIndex = 0;
  let hasCompletedInitialSoccerFetch = false;

  function hasLiveSoccerNow(): boolean {
    if (placarAndamento.length > 0 || placarIntervalo.length > 0) return true;
    return (cachedTvGuideList || []).some((it: any) =>
      Boolean(
        it &&
        !it.isFinished &&
        it.status !== 'ENCERRADO' &&
        it.status !== 'FIM DE JOGO' &&
        (it.isLive || it.status === 'AO VIVO' || it.isIntervalo || it.status === 'INTERVALO' || it.status === 'in')
      )
    );
  }

  async function carregarFotmobNews() {
    try {
      const res = await fetch('/api/fotmob/news');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.news) && data.news.length > 0) {
          fotmobNewsList = data.news;
        }
      }
    } catch {}
  }

  let initialExternalNewsScheduled = false;
  async function carregarServicosExternos() {
    initialExternalNewsScheduled = true;
    void carregarTodasAsNovasNoticias();
    carregarFotmobNews();
    carregarPromocoesViagens();
    carregarPetloveDicas();

    const hojeCet = formatSPDate(0);
    const ontemCet = formatSPDate(-1);

    await Promise.allSettled([
      (async () => {
        try {
          const resT = await fetch(`/api/cetsp/transito?_=${Date.now()}`, { cache: 'no-store' });
          if (resT.ok) {
            const d = await resT.json();
            cetspLiveData = d;
            if (d && d.liveAvailable && (d.norte || d.sul || d.leste || d.oeste || d.centro)) {
              const cetHref = 'https://www.cetsp.com.br/transito-agora/transito-nas-principais-vias.aspx';
              const fmtZona = (v: string) => {
                const s = (v || '').trim();
                if (!s) return 'Monitorado';
                return /lentid[ãa]o|normal|monitorado/i.test(s) ? s : `Lentidão: ${s}`;
              };
              cetspTransitoItems = [
                `<div class="ticker-item ticker-keep-markup"><a href="${cetHref}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); margin-right:6px;">TRÂNSITO SP (CET):</strong> <span style="color:#ffffff; margin:0 6px;"><strong style="color:var(--yellow);">Norte:</strong> ${fmtZona(d.norte)}</span> • <span style="color:#ffffff; margin:0 6px;"><strong style="color:var(--yellow);">Oeste:</strong> ${fmtZona(d.oeste)}</span> • <span style="color:#ffffff; margin:0 6px;"><strong style="color:var(--yellow);">Centro:</strong> ${fmtZona(d.centro)}</span> • <span style="color:#ffffff; margin:0 6px;"><strong style="color:var(--yellow);">Leste:</strong> ${fmtZona(d.leste)}</span> • <span style="color:#ffffff; margin:0 6px;"><strong style="color:var(--yellow);">Sul:</strong> ${fmtZona(d.sul)}</span></a></div>`
              ];
            } else if (d && Array.isArray(d.headlines) && d.headlines.length > 0) {
              cetspTransitoItems = d.headlines.map((h: any) =>
                `<div class="ticker-item ticker-keep-markup"><a href="${h.link || 'https://www.cetsp.com.br/transito-agora/transito-nas-principais-vias.aspx'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); margin-right:6px;">TRÂNSITO SP:</strong> <span style="color:#ffffff; font-weight:600;">${h.title}</span></a></div>`
              );
            } else {
              cetspTransitoItems = [];
            }
          }
        } catch {}
      })(),
      (async () => {
        try {
          const resArt = await fetch('/api/artesp/trafego');
          if (resArt.ok) {
            const dArt = await resArt.json();
            if (Array.isArray(dArt) && dArt.length > 0) artespTrafegoList = dArt;
          }
        } catch {}
      })(),
      (async () => {
        try {
          const resN = await fetch(`/api/cetsp/noticias?_=${Date.now()}`, { cache: 'no-store' });
          if (resN.ok) {
            const list = await resN.json();
            if (Array.isArray(list) && list.length > 0) {
              const apenasHoje = list.filter((it: any) => String(it.data || '').includes(hojeCet));
              const apenasOntemEHoje = list.filter((it: any) => {
                const dataStr = String(it.data || '');
                return dataStr.includes(hojeCet) || dataStr.includes(ontemCet);
              });
              const escolhidas = apenasHoje.length > 0
                ? apenasHoje
                : (apenasOntemEHoje.length > 0 ? apenasOntemEHoje : list.slice(0, 8));
              processIncomingNewsForNotif('CET-SP Trânsito', escolhidas);
              cetspNoticiasItems = escolhidas.map((it: any) => {
                const href = it.link || 'https://www.cetsp.com.br/noticias.aspx';
                const descPart = it.descricao ? `: <span style="color:#ffffff; font-weight:600;">${it.descricao}</span>` : '';
                return `<div class="ticker-item"><a href="${href}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><span style="color:var(--yellow); font-weight:800; margin-right:6px;">${it.data || ''}</span> <strong style="color:#ffffff;">${it.titulo}</strong>${descPart}</a></div>`;
              });
            }
          }
        } catch {}
      })(),
      (async () => {
        try {
          const resA = await fetch('/api/agenciasp/noticias');
          if (resA.ok) {
            const list = await resA.json();
            if (Array.isArray(list) && list.length > 0) {
              agenciaspNoticiasItems = list.map((it: any) =>
                `<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">${it.titulo}</span></div>`
              );
            }
          }
        } catch {}
      })(),
      (async () => {
        try {
          const resG = await fetch('/api/guiadoscuriosos');
          if (resG.ok) {
            const payload = await resG.json();
            if (payload && !Array.isArray(payload) && typeof payload === 'object') {
              guiaDosCuriososLive = {
                curiosidadesDoDia: Array.isArray(payload.curiosidadesDoDia) ? payload.curiosidadesDoDia : [],
                hojeEDia: Array.isArray(payload.hojeEDia) ? payload.hojeEDia : [],
                fatosDoDia: Array.isArray(payload.fatosDoDia) ? payload.fatosDoDia : [],
                abobrinhasDoDia: Array.isArray(payload.abobrinhasDoDia) ? payload.abobrinhasDoDia : [],
                perguntasCuriosas: Array.isArray(payload.perguntasCuriosas) ? payload.perguntasCuriosas : []
              };
              if (guiaDosCuriososLive.curiosidadesDoDia.length > 0) {
                curiosidadesItems = [
                  ...guiaDosCuriososLive.curiosidadesDoDia.map((t: string) =>
                    `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">CURIOSIDADE DO DIA:</strong> <span style="color:#ffffff; font-weight:600;">${t}</span></div>`
                  ),
                  ...curiosidadesDoDiaCompletas.map(c =>
                    `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">CURIOSIDADE DO DIA:</strong> <strong style="color:#ffffff; margin-right:6px;">${c.titulo} —</strong> <span style="color:#ffffff; font-weight:600;">${c.conteudo}</span></div>`
                  )
                ];
              }
            } else if (Array.isArray(payload) && payload.length > 0) {
              const fromApi = payload.filter((it: any) => it.texto && it.texto.length > 20).map((it: any) =>
                `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">CURIOSIDADE DO DIA:</strong> <span style="color:#ffffff; font-weight:600;">${it.texto}</span></div>`
              );
              curiosidadesItems = [
                ...curiosidadesDoDiaCompletas.map(c =>
                  `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">CURIOSIDADE DO DIA:</strong> <strong style="color:#ffffff; margin-right:6px;">${c.titulo} —</strong> <span style="color:#ffffff; font-weight:600;">${c.conteudo}</span></div>`
                ),
                ...fromApi
              ];
            }
          }
        } catch {}
      })()
    ]);
  }

  function carregarEfemeridesEAniversariantes() {
    const hoje = new Date();
    const dia = String(hoje.getDate()).padStart(2, '0');
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const chave = `${dia}/${mes}`;
    const mesNome = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'America/Sao_Paulo' }).format(hoje);
    dataDiaPool = [];
    dataNiverPool = [];
    const evs = efemeridesData[chave] || [
      `${dia} de ${mesNome} — Destaques e efemérides de hoje na Rádio Brasil Líder FM`
    ];
    const eventos = evs.join(" | ");
    dataDiaPool.push(`<div class="ticker-item"><span style="color:var(--green-glow); font-weight:900;">HOJE É DIA...</span> <span style="color:#ffffff; font-weight:600; margin-left:6px;">${eventos}</span></div>`);

    const nivers = (aniversariantesData && aniversariantesData[chave]) || [
      `${dia} de ${mesNome}: Parabéns a todos os aniversariantes de hoje ouvintes da Brasil Líder FM!`
    ];
    dataNiverPool = nivers.map(n => `<div class="ticker-item"><span style="color:var(--yellow); font-weight:900; margin-right:6px;">PARABÉNS HOJE:</span> <strong style="color:#ffffff;">${n}</strong></div>`);
  }

  function getDayOfYear() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  }

  let gospelNewsPool: string[] = [];
  let currentGospelNewsIndex = 0;
  let devocionalDoDia: { title: string; verse: string; reflection: string; source: string; date: string; audioUrl?: string; link?: string; author?: string } | null = null;
  let devocionalFilaHora: boolean = false;
  let ultimaHoraDevocional = -1;
  let currentCinemaDestaqueIndex = 0;

  let amomeupetNewsList: Array<{ id?: string; title: string; link?: string; date?: string; tag?: string }> = [
    {
      id: 'pet_1',
      title: '“Ele não era bravo, só estava com medo”: Protetores resgatam cão fila em situação extrema e descobrem sua verdadeira personalidade',
      link: 'https://www.amomeupet.org/noticias/17826/-ele-nao-era-bravo-so-estava-com-medo-protetores-resgatam-cao-fila-em-situacao-extrema-e-descobrem-sua-verdade',
      date: '12/10/2026'
    },
    {
      id: 'pet_2',
      title: '“Olha só isso, o que eu faço?”: Adestrador se surpreende ao descobrir onde periquito resolveu fazer ninho',
      link: 'https://www.amomeupet.org/noticias/17796/-olha-so-isso-o-que-eu-faco-adestrador-se-surpreende-ao-descobrir-onde-periquito-resolveu-fazer-ninho',
      date: '12/10/2026'
    },
    {
      id: 'pet_3',
      title: '“Ele só queria agradecer por um milagre”: Homem faz peregrinação de 318 km por seu cão e acaba salvando outras vidas',
      link: 'https://www.amomeupet.org/noticias/17843/-ele-so-queria-agradecer-por-um-milagre-homem-faz-peregrinacao-de-318-km-por-seu-cao-e-acaba-salvando-outras-v',
      date: '12/10/2026'
    },
    {
      id: 'pet_4',
      title: '“Ele não sabia o que era ter uma família”: Cão idoso resgatado das ruas aprende a confiar após ganhar amor',
      link: 'https://www.amomeupet.org/noticias/17846/-ele-nao-sabia-o-que-era-ter-uma-familia-cao-idoso-resgatado-das-ruas-aprende-a-confiar-apos-ganhar-amor',
      date: '12/10/2026'
    },
    {
      id: 'pet_5',
      title: '“Ela estava sozinha e assustada”: Casal enfrenta noite de chuva procurando cachorrinha e mobiliza cidade inteira para encontrá-la',
      link: 'https://www.amomeupet.org/noticias/17845/-ela-estava-sozinha-e-assustada-casal-enfrenta-noite-de-chuva-procurando-cachorrinha-e-mobiliza-cidade-inteira',
      date: '12/10/2026'
    }
  ];
  let currentAmomeupetIndex = 0;

  let brasil61NewsList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'b61_1', title: 'O TEMPO E A TEMPERATURA: Região Sudeste tem pancadas de chuva, alerta de tempestade e baixa umidade' },
    { id: 'b61_2', title: 'Custo do crédito segue como principal barreira para a indústria, aponta CNI' },
    { id: 'b61_3', title: 'Brasil leva 20 empresas de tecnologia a evento sobre inteligência artificial nos EUA' },
    { id: 'b61_4', title: 'Dengue: casos prováveis caem 70% no Brasil em 2026' }
  ];
  let currentBrasil61Index = 0;

  let ebcNewsList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'ebc_1', title: 'Fim da escala 6x1 volta ao debate no Senado nesta semana com votação agendada' },
    { id: 'ebc_2', title: 'Técnicos do TSE concluem análise e não encontram irregularidades em canais oficiais' },
    { id: 'ebc_3', title: 'Forças federais e estaduais intensificam ações contra queimadas na região amazônica' },
    { id: 'ebc_4', title: 'Com vitória em clássico, líderes avançam e mantêm disputa acirrada no topo do campeonato' },
    { id: 'ebc_5', title: 'Programas de saúde e assistência respiratória são reforçados em capitais do país' },
    { id: 'ebc_6', title: 'Radioagência Nacional: Ministério da Educação amplia vagas em cursos técnicos e profissionalizantes pelo país' }
  ];
  let currentEbcIndex = 0;

  let radiogovNewsList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'rgov_1', title: 'A Voz do Brasil: Confira os destaques das ações do Governo Federal, infraestrutura e investimentos sociais pelo país' },
    { id: 'rgov_2', title: 'Brasil em Dia: Balanço econômico aponta crescimento na geração de empregos formais e expansão do crédito produtivo' },
    { id: 'rgov_3', title: 'Café com o Presidente e Boletins Rádio Gov: Novas entregas de habitação, saúde pública e ensino integral nos estados' },
    { id: 'rgov_4', title: 'Rádio Gov Programas: Ministério dos Transportes acelera obras em rodovias federais e corredores logísticos de exportação' },
    { id: 'rgov_5', title: 'Boletim Especial Rádio Gov: Campanha nacional de vacinação e mutirões de atendimento especializado chegam a novos municípios' }
  ];
  let currentRadioGovIndex = 0;

  let autoesporteNewsList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'auto_1', title: 'Audi A3 usado: confira três versões luxuosas que custam até R$ 75 mil' },
    { id: 'auto_2', title: 'Hyundai Bayon é revelado e vem ao Brasil como rival de Tera, Avenger e Sonic' },
    { id: 'auto_3', title: 'Fiat Multiplay é conceito de picape que vira SUV e pode inspirar nova geração da Strada' },
    { id: 'auto_4', title: '6 sedãs usados que são confiáveis e econômicos por até R$ 35 mil' },
    { id: 'auto_5', title: 'Lubrificante adulterado: entenda o risco grave para a mecânica do seu motor' }
  ];
  let currentAutoesporteIndex = 0;

  let radio2NewsList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'r2_1', title: 'Governo Federal sanciona pacote de investimentos para ampliação de rodovias, ferrovias e portos em todo o país' },
    { id: 'r2_2', title: 'Banco Central estabelece novas regras de segurança no Pix para bloquear contas usadas em fraudes bancárias' },
    { id: 'r2_3', title: 'Exportações do agronegócio atingem recorde de 165 bilhões de dólares impulsionadas por soja e carnes' },
    { id: 'r2_4', title: 'Petrobras descobre nova reserva de petróleo de alta qualidade na camada pré-sal da Bacia de Santos' },
    { id: 'r2_5', title: 'Ministério da Saúde distribui doses atualizadas de vacinas contra dengue e gripe em todos os estados' },
    { id: 'r2_6', title: 'Tribunal Superior Eleitoral conclui homologação da nova biometria digital para votações em todo o Brasil' },
    { id: 'r2_7', title: 'Concursos públicos federais abrem mais de 10 mil vagas com remunerações iniciais de até 22 mil reais' }
  ];
  let currentRadio2Index = 0;

  // Billboard Brasil Notícias e Agendas - Rotação dinâmica contínua
  let billboardNewsList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'bb_1', title: 'Billboard Hot 100: Lady Gaga, Bruno Mars e Sabrina Carpenter lideram as paradas globais da semana' },
    { id: 'bb_2', title: 'Billboard Brasil Hot 100: Ludmilla, Liniker e novos hits nacionais batem recorde no streaming' },
    { id: 'bb_3', title: 'Billboard Brasil: Matuê bate recorde de reproduções no rap nacional com nova produção' },
    { id: 'bb_4', title: 'Billboard Brasil: Caetano Veloso e Maria Bethânia emocionam multidões em turnê histórica pelos estádios' },
    { id: 'bb_5', title: 'Billboard Brasil: Lançamentos do pop, sertanejo e MPB agitam o cenário musical da semana' },
    { id: 'bb_6', title: 'Billboard Brasil: Ivete Sangalo comemora 30 anos de carreira com megashow em arenas' },
    { id: 'bb_7', title: 'Billboard Brasil: Benson Boone, Teddy Swims e Dua Lipa dominam os rankings globais de streaming' },
    { id: 'bb_8', title: 'Billboard Brasil: Alok estreia espetáculo com novidades visuais e colaborações eletrônicas exclusivas' }
  ];
  let currentBillboardNewsIndex = Math.floor(Date.now() / 60000) % billboardNewsList.length;

  let billboardAgendasList: Array<{ id?: string; title: string; link?: string }> = [
    { id: 'bba_1', title: 'Agenda Billboard: Grandes turnês internacionais desembarcam nas arenas de São Paulo, Rio e Curitiba' },
    { id: 'bba_2', title: 'Agenda Billboard: Coldplay anuncia datas extras no Brasil em turnê com ingressos concorridos' },
    { id: 'bba_3', title: 'Agenda Billboard: Lollapalooza Brasil divulga programação oficial dos palcos e horários' },
    { id: 'bba_4', title: 'Agenda Billboard: Ivete Sangalo leva turnê comemorativa com superestrutura para arenas' },
    { id: 'bba_5', title: 'Agenda Billboard: Bruno Mars confirma apresentações históricas no Brasil após estrondoso sucesso' },
    { id: 'bba_6', title: 'Agenda Billboard: Rock in Rio e The Town movimentam o calendário de megafestivais no país' },
    { id: 'bba_7', title: 'Agenda Billboard: Turnês de Paul McCartney e Eric Clapton mobilizam fãs pelas capitais brasileiras' }
  ];
  let currentBillboardAgendasIndex = Math.floor(Date.now() / 60000) % billboardAgendasList.length;

  // Petlove Dicas & Bem-Estar Pet (https://www.petlove.com.br/dicas/bem-estar)
  let petloveNewsList: Array<{ id?: string; titulo: string; dica: string; tag?: string; link?: string }> = PETLOVE_DICAS_BEM_ESTAR;
  let currentPetloveIndex = 0;

  let wgospelSaudeList: Array<{ id?: string; title?: string; titulo?: string; summary?: string; resumo?: string; link?: string }> = [];
  let currentWgospelSaudeIdx = 0;
  let wgospelReflexaoList: Array<{ id?: string; title?: string; titulo?: string; summary?: string; resumo?: string; link?: string }> = [];
  let currentWgospelReflexaoIdx = 0;

  let segredosDesenhosList: Array<{ id?: string; titulo: string; ano?: string; descricao?: string; imagem?: string; estudio?: string }> = [];
  let tudogostosoLiveList: Array<{ id?: string; nome: string; tempoPreparo?: string; rendimento?: string; ingredientesResumo?: string; link?: string }> = [];

  let icarrosNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentIcarrosIdx = 0;
  let webmotorsCarrosList: Array<{ id?: string; titulo?: string; versao?: string; modelo?: string; preco?: string; ano?: string; km?: string; cidade?: string; imagem?: string; link?: string }> = [];
  let currentWebmotorsIdx = 0;

  let espnNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentEspnIdx = 0;
  let lanceNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentLanceIdx = 0;
  let soledadeNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentSoledadeIdx = 0;
  let correio24hNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentCorreio24hIdx = 0;
  let daznNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentDaznIdx = 0;
  let onefootballNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentOnefootballIdx = 0;
  let futebolNaTvList: Array<{ id?: string; ts?: number; utcTime?: string; status?: string; isLive?: boolean; isFinished?: boolean; league: string; time: string; homeName: string; homeLogo: string; awayName: string; awayLogo: string; ondeAssistir: string; link?: string }> = [];
  let currentFutebolNaTvIdx = 0;
  let bibliotecaPregacoesList: Array<{ id?: string; tema: string; link: string }> = [];
  let currentBibliotecaPregIdx = 0;
  let topGospelTracksList: Array<{ id: string; artist: string; title: string; audioUrl: string }> = [];
  let currentTopGospelIdx = 0;
  let sunoPlaylistTracksList: Array<{ id: string; clipId?: string; title: string; artist?: string; playlistName?: string; audioUrl: string }> = [];
  let currentSunoTrackIdx = 0;
  let osVigaristasList: Array<{ id?: string; quote: string; author?: string }> = [];
  let osVigaristasDeck: number[] = [];
  let lastOsVigaristasDeckIdx = -1;
  let noticiasTvTodasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentNoticiasTvTodasIdx = 0;
  let noticiasTvSeriesList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentNoticiasTvSeriesIdx = 0;
  let noticiasTvCelebridadesList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentNoticiasTvCelebridadesIdx = 0;
  let govSaudeNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentGovSaudeIdx = 0;
  let exameNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentExameIdx = 0;
  let wgospelOracoesList: Array<{ id: string; title: string; audioUrl: string; link?: string }> = [];
  let currentWgospelOracaoIdx = 0;
  let sbtSportsNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentSbtSportsIdx = 0;
  let gazetaPovoNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentGazetaPovoLiveIdx = 0;
  let otempoUltimasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentOTempoUltimasIdx = 0;
  let otempoSportsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentOTempoSportsIdx = 0;
  let bbcBrasilList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentBbcBrasilIdx = 0;
  let camaraNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentCamaraIdx = 0;
  let poder360List: Array<{ id?: string; title: string; link?: string }> = [];
  let currentPoder360Idx = 0;
  let educamaisBiologiaList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentEducamaisIdx = 0;
  let todamateriaBiologiaList: Array<{ id?: string; tema: string; title: string; summary?: string; link?: string }> = [];
  let currentTodaMateriaIdx = 0;
  let noticiasTvTelevisaoList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentNoticiasTvTelevisaoIdx = 0;
  let oplanetaTvNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentOPlanetaTvNoticiasIdx = 0;
  let oplanetaTvBastidoresList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentOPlanetaTvBastidoresIdx = 0;
  let petloveNoticiasList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentPetloveNoticiasIdx = 0;
  let ecoviasNewsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentEcoviasLiveIdx = 0;
  let brasilCaminhoneiroList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentBrasilCaminhoneiroIdx = 0;
  let artespTrafegoList: Array<{ id?: string; title: string; hasAlert?: boolean; link?: string }> = [];
  let currentArtespIdx = 0;
  let penaEstradaList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentPenaEstradaIdx = 0;
  let mobilidadeSampaList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentMobilidadeSampaIdx = 0;
  let ogolNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentOgolNoticiasIdx = 0;
  let ogolTransfersList: Array<{
    id?: string;
    playerName: string;
    playerPhoto?: string;
    fromClub: string;
    fromLogo?: string;
    toClub: string;
    toLogo?: string;
    position?: string;
    statusLabel?: string;
    feeText?: string;
    link?: string;
  }> = [];
  let currentOgolTransfersIdx = 0;

  let snbTurismoList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentSnbTurismoIdx = 0;
  let snbKidsList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentSnbKidsIdx = 0;
  let snbBoasAcoesList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentSnbBoasAcoesIdx = 0;
  let brasilParaleloList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentBrasilParaleloIdx = 0;
  let canalRuralNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentCanalRuralNoticiasIdx = 0;
  let canalRuralCotacoesList: Array<{ id?: string; name: string; price: string; trend: string; icon: string; link?: string }> = [];
  let currentCanalRuralCotacoesIdx = 0;
  let natgeoMundoAnimalList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentNatgeoMundoAnimalIdx = 0;
  let perdigaoReceitaDia: { id?: string; nome: string; tempoMinutos: string; porcoes: string; categoria?: string; imagem?: string; link?: string } | null = null;
  let perdigaoReceitasList: Array<{ id?: string; nome: string; tempoMinutos: string; porcoes: string; categoria?: string; imagem?: string; link?: string }> = [];
  let sadiaReceitaDia: { id?: string; nome: string; tempoMinutos: string; porcoes: string; categoria?: string; imagem?: string; link?: string } | null = null;
  let sadiaReceitasList: Array<{ id?: string; nome: string; tempoMinutos: string; porcoes: string; categoria?: string; imagem?: string; link?: string }> = [];
  let sadiaProdutosList: Array<{ id?: string; marca?: string; nome: string; categoria?: string; valor: string; precoDe?: string; ondeComprar: string; linkComprar?: string; imagem?: string; link?: string }> = [];
  let currentSadiaProdIdx = 0;
  let perdigaoProdutosList: Array<{ id?: string; marca?: string; nome: string; categoria?: string; valor: string; precoDe?: string; ondeComprar: string; linkComprar?: string; imagem?: string; link?: string }> = [];
  let currentPerdigaoProdIdx = 0;
  let offersCycleStage: 'atacadao' | 'giga' | 'friboi' | 'sadia' | 'perdigao' = 'atacadao';
  let friboiMaisList: Array<{ id?: string; nome?: string; titulo: string; descricao: string; valor?: string; categoria?: string; marca?: string; ondeComprar?: string; imagem?: string; link?: string }> = [];
  let currentFriboiMaisIdx = 0;
  let gigaOfertasList: Array<{ id?: string; nome: string; categoria?: string; precoDe?: string; precoPor: string; descontoBadge?: string; imagem?: string; linkCatalogo?: string; loja?: string }> = [];
  let currentGigaOfertasIdx = 0;
  let agrolinkNoticiasList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentAgrolinkIdx = 0;
  let paraibaHubList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentParaibaHubIdx = 0;
  let policiaCivilPbList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentPoliciaCivilPbIdx = 0;
  let enelNoticiasList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentEnelNoticiasIdx = 0;
  let fuxicoGospelList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentFuxicoGospelIdx = 0;
  let ntGospelList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentNtGospelIdx = 0;
  let senadoNoticiasList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentSenadoNoticiasIdx = 0;
  let vagalumeNewsList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentVagalumeNewsIdx = 0;
  let gospelSingersList: Array<{ pageid: number; name: string; summary: string; thumb?: string; url?: string }> = [];
  let currentGospelSingerIdx = 0;
  let goalMercadoList: Array<{ id?: string; title: string; summary?: string; image?: string; link?: string }> = [];
  let currentGoalMercadoIdx = 0;
  let revistaOesteList: Array<{ id?: string; title: string; summary?: string; link?: string }> = [];
  let currentRevistaOesteIdx = 0;
  let climatempoNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentClimatempoNoticiasIdx = 0;
  let estradasNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentEstradasNoticiasIdx = 0;
  let terraNoticiasList: Array<{ id?: string; title: string; link?: string }> = [];
  let currentTerraNoticiasIdx = 0;
  let googleNewsSaudeList: Array<{ id?: string; title: string; source?: string; link?: string; pubDate?: string }> = [];
  let currentGoogleNewsSaudeIdx = 0;
  let milhas123PromoData: {
    headline: string;
    minFlightValue?: string;
    minHotelValue?: string;
    minPackageValue?: string;
    updatedAt?: number;
    cards: Array<{ destination: string; badge: string; priceFrom?: string; priceTo: string; summary: string; link?: string }>;
  } | null = null;
  let currentMilhas123CardIdx = 0;
  let activePortalSearchQuery = '';
  let clickbusPromosList: Array<{ id?: string; trecho: string; preco: string; viacao: string; link?: string }> = [...CLICKBUS_PROMOCOES_DATA];
  let espnNbaGamesList: Array<{
    id: string;
    dateIso?: string;
    dayLabel?: string;
    timeLabel?: string;
    homeName: string;
    homeAbbr?: string;
    homeLogo?: string;
    homeScore?: string;
    awayName: string;
    awayAbbr?: string;
    awayLogo?: string;
    awayScore?: string;
    statusText?: string;
    state?: string;
    isLive?: boolean;
    isFinal?: boolean;
    isFinished?: boolean;
    leaders?: Array<{
      teamSide?: string;
      playerName?: string;
      headshot?: string;
      statShort?: string;
    }>;
    leaderName?: string;
    leaderTeam?: string;
    leaderPhoto?: string;
    leaderStats?: string;
    link?: string;
  }> = [];
  let currentEspnNbaIdx = 0;
  let espnNflGamesList: Array<{
    id: string;
    dateIso?: string;
    dayLabel?: string;
    timeLabel?: string;
    homeName: string;
    homeAbbr?: string;
    homeLogo?: string;
    homeScore?: string | null;
    awayName: string;
    awayAbbr?: string;
    awayLogo?: string;
    awayScore?: string | null;
    statusText?: string;
    state?: string;
    isLive?: boolean;
    isFinal?: boolean;
    link?: string;
  }> = [];
  let currentEspnNflIdx = 0;
  let espnMmaBoutsList: Array<{
    id: string;
    eventName?: string;
    dayLabel?: string;
    timeLabel?: string;
    fighter1Name: string;
    fighter1Logo?: string;
    fighter1Record?: string;
    fighter1Winner?: boolean;
    fighter2Name: string;
    fighter2Logo?: string;
    fighter2Record?: string;
    fighter2Winner?: boolean;
    weightClass?: string;
    statusText?: string;
    state?: string;
    isLive?: boolean;
    isFinal?: boolean;
    link?: string;
  }> = [];
  let currentEspnMmaIdx = 0;

  interface LiveRedeCanaisItem {
    id: string;
    categoria: string;
    categoriaLabel: string;
    categoriaCor: string;
    titulo: string;
    poster: string;
    sinopse: string;
    qualidade: string;
    audio: string;
    ano: string;
    url: string;
    embedUrl: string;
  }
  const liveRedeCanaisByCat: Record<string, LiveRedeCanaisItem[]> = {
    filme: [],
    serie: [],
    anime: [],
    desenho: [],
    novela: [],
    dorama: []
  };
  let liveRedeCanaisLoaded = false;
  let tickerRedeCanaisCursorByCat: Record<string, number> = { filme: 0, serie: 0, anime: 0, outros: 0 };
  const recentTickerDestaqueShownIds: string[] = [];

  function escapeTickerText(str: string): string {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let currentDesenhoRetroIndex = 0;
  let currentTop3Index = 0;
  let currentPedidosIndex = 0;
  let currentEnqueteIndex = 0;
  let currentClickbusIndex = 0;

  const TOPIC_ENDPOINT_MAP: Partial<Record<TickerTopicFilter, string>> = {
    brasil61: '/api/brasil61/noticias',
    agencia_brasil: '/api/ebc/noticias',
    radiogov: '/api/radiogov/noticias',
    carros: '/api/autoesporte/noticias',
    radio2: '/api/radio2/noticias',
    petlove_noticias: '/api/petlove/noticias',
    wgospel: '/api/wgospel',
    wgospel_oracao: '/api/wgospel/oracoes',
    desenhos: '/api/segredosdomundo/desenhos',
    receitas: '/api/tudogostoso/receitas',
    espn: '/api/espn/noticias',
    espn_nba: '/api/espn/nba-resultados',
    espn_nfl: '/api/espn/nfl',
    espn_mma: '/api/espn/mma-fightcenter',
    lance: '/api/lance/noticias',
    soledade: '/api/soledade/noticias',
    correio24h: '/api/correio24h/noticias',
    dazn: '/api/dazn/noticias',
    onefootball: '/api/onefootball/noticias',
    biblioteca_pregador: '/api/bibliotecadopregador/pregacoes',
    palcomp3_gospel: '/api/palcomp3/gospel',
    suno_hits: '/api/suno/playlists',
    vigaristas: '/api/osvigaristas/frases',
    noticias_tv: '/api/noticiasdatv/noticias',
    noticias_tv_series: '/api/noticiasdatv/noticias',
    noticias_tv_celebridades: '/api/noticiasdatv/noticias',
    noticias_tv_televisao: '/api/noticiasdatv/noticias',
    gov_saude: '/api/govsaude/noticias',
    exame: '/api/exame/noticias',
    sbt_sports: '/api/sbtsports/noticias',
    gazeta_povo: '/api/gazetadopovo/noticias',
    otempo_ultimas: '/api/otempo/noticias',
    otempo_sports: '/api/otempo/noticias',
    bbc_brasil: '/api/bbc/noticias',
    camara_noticias: '/api/camara/noticias',
    poder360: '/api/poder360/noticias',
    educamais_biologia: '/api/educamais/biologia',
    todamateria_biologia: '/api/todamateria/biologia',
    oplanetatv_noticias: '/api/oplanetatv/noticias',
    oplanetatv_bastidores: '/api/oplanetatv/noticias',
    ecovias: '/api/ecovias/noticias',
    brasil_caminhoneiro: '/api/brasilcaminhoneiro/noticias',
    artesp: '/api/artesp/trafego',
    penaestrada: '/api/penaestrada/noticias',
    mobilidade_sampa: '/api/mobilidadesampa/noticias',
    ogol_noticias: '/api/ogol/noticias',
    ogol_transfers: '/api/ogol/transfers',
    snb_turismo: '/api/sonoticiaboa/noticias',
    snb_kids: '/api/sonoticiaboa/noticias',
    snb_boas_acoes: '/api/sonoticiaboa/noticias',
    brasil_paralelo: '/api/brasilparalelo/noticias',
    canal_rural_noticias: '/api/canalrural/noticias',
    canal_rural_cotacoes: '/api/canalrural/cotacoes',
    natgeo_mundo_animal: '/api/natgeo/mundo-animal',
    perdigao_receitas: '/api/perdigao/receitas',
    sadia_receitas: '/api/sadia/receitas',
    sadia_produtos: '/api/sadia/produtos',
    perdigao_produtos: '/api/perdigao/produtos',
    presente_diario: '/api/presentediario',
    friboi_mais: '/api/friboi/friboi-mais',
    vagalume_news: '/api/vagalume/news',
    ofertas: '/api/giga/ofertas',
    cidades_aniversario: '/api/cidades-aniversario',
    agrolink_noticias: '/api/agrolink/noticias',
    paraibahub_ultimas: '/api/paraibahub/ultimas',
    policiacivilpb_noticias: '/api/policiacivilpb/noticias',
    enel_noticias: '/api/enel/noticias',
    fuxicogospel_noticias: '/api/fuxicogospel/noticias',
    ntgospel_noticias: '/api/ntgospel/noticias',
    senado_noticias: '/api/senado/noticias',
    cantores_gospel: '/api/gospel-singers',
    milhas123: '/api/promos/123milhas',
    goal_mercado: '/api/goal/mercado',
    revistaoeste_noticias: '/api/revistaoeste/noticias',
    climatempo_noticias: '/api/climatempo/noticias',
    estradas_noticias: '/api/estradas/noticias',
    terra_noticias: '/api/terra/noticias',
    horoscopo_dia: '/api/horoscopo',
    google_news_saude: '/api/google-news/saude'
  };

  function wakeTickerForLoadedTopics(topics: TickerTopicFilter[]) {
    if (!isCurrentTickerFallback && isTickerAnimating) return;
    const matchesCurrent =
      activeTickerTopicFilter === 'all' || topics.includes(activeTickerTopicFilter);
    if (!matchesCurrent && !isCurrentTickerFallback) return;

    const track = $('ticker-track');
    isTickerAnimating = false;
    activeFinalizeTickerPass = null;
    clearTimeout(waitTimeout);
    if (tickerWatchdogTimeout) {
      clearTimeout(tickerWatchdogTimeout);
      tickerWatchdogTimeout = null;
    }
    if (track) {
      track.onanimationend = null;
      track.style.animation = 'none';
      track.innerHTML = '';
    }
    processNextTickerItem();
  }

  function applyFeedPayloadByUrl(url: string, d: any) {
    if (!d) return;
    switch (url) {
      case '/api/brasil61/noticias':
        if (Array.isArray(d) && d.length > 0) {
          brasil61NewsList = d;
          wakeTickerForLoadedTopics(['brasil61']);
        }
        break;
      case '/api/ebc/noticias':
        if (Array.isArray(d) && d.length > 0) {
          ebcNewsList = d;
          wakeTickerForLoadedTopics(['agencia_brasil']);
        }
        break;
      case '/api/radiogov/noticias':
        if (Array.isArray(d) && d.length > 0) {
          radiogovNewsList = d;
          wakeTickerForLoadedTopics(['radiogov']);
        }
        break;
      case '/api/autoesporte/noticias':
        if (Array.isArray(d) && d.length > 0) {
          autoesporteNewsList = d;
          wakeTickerForLoadedTopics(['carros']);
        }
        break;
      case '/api/radio2/noticias':
        if (Array.isArray(d) && d.length > 0) {
          radio2NewsList = d;
          wakeTickerForLoadedTopics(['radio2']);
        }
        break;
      case '/api/billboard/noticias':
        if (Array.isArray(d) && d.length > 0) billboardNewsList = d;
        break;
      case '/api/billboard/agendas':
        if (Array.isArray(d) && d.length > 0) billboardAgendasList = d;
        break;
      case '/api/petlove/bemestar':
        if (Array.isArray(d) && d.length > 0) petloveNewsList = d;
        break;
      case '/api/portals/extras':
        if (d && typeof d === 'object') extraPortalsData = d;
        break;
      case '/api/cidades-aniversario':
        if (d && typeof d === 'object' && d.dateKey && Array.isArray(d.cities)) {
          cidadesAniversarioToday = {
            dateKey: String(d.dateKey),
            dateDisplay: String(d.dateDisplay || ''),
            sourceUrl: String(d.sourceUrl || ''),
            cities: d.cities.map((c: any) => String(c || '').trim()).filter(Boolean)
          };
          wakeTickerForLoadedTopics(['cidades_aniversario']);
        }
        break;
      case '/api/wgospel': {
        if (d && Array.isArray(d.saudeUrgente) && d.saudeUrgente.length > 0) wgospelSaudeList = d.saudeUrgente;
        const refArr = Array.isArray(d?.tempoDeRefletir) ? d.tempoDeRefletir : (Array.isArray(d?.tempoRefletir) ? d.tempoRefletir : []);
        if (refArr.length > 0) wgospelReflexaoList = refArr;
        wakeTickerForLoadedTopics(['wgospel']);
        break;
      }
      case '/api/segredosdomundo/desenhos':
        if (Array.isArray(d) && d.length > 0) {
          segredosDesenhosList = d;
          wakeTickerForLoadedTopics(['desenhos']);
        }
        break;
      case '/api/tudogostoso/receitas':
        if (Array.isArray(d) && d.length > 0) tudogostosoLiveList = d;
        else if (d && typeof d === 'object' && d.nome) tudogostosoLiveList = [d];
        wakeTickerForLoadedTopics(['receitas']);
        break;
      case '/api/icarros/noticias':
        if (Array.isArray(d) && d.length > 0) {
          icarrosNewsList = d;
          wakeTickerForLoadedTopics(['carros']);
        }
        break;
      case '/api/webmotors/carros':
        if (Array.isArray(d) && d.length > 0) {
          webmotorsCarrosList = d;
          wakeTickerForLoadedTopics(['carros']);
        }
        break;
      case '/api/espn/noticias':
        if (Array.isArray(d) && d.length > 0) {
          espnNewsList = d;
          processIncomingNewsForNotif('ESPN Futebol', d);
          wakeTickerForLoadedTopics(['espn']);
        }
        break;
      case '/api/lance/noticias':
        if (Array.isArray(d) && d.length > 0) {
          lanceNewsList = d;
          wakeTickerForLoadedTopics(['lance']);
        }
        break;
      case '/api/soledade/noticias':
        if (Array.isArray(d) && d.length > 0) {
          if (soledadeNewsList.length > 0 && d[0]?.title !== soledadeNewsList[0]?.title) currentSoledadeIdx = 0;
          soledadeNewsList = d;
          wakeTickerForLoadedTopics(['soledade']);
        }
        break;
      case '/api/correio24h/noticias':
        if (Array.isArray(d) && d.length > 0) {
          correio24hNewsList = d;
          wakeTickerForLoadedTopics(['correio24h']);
        }
        break;
      case '/api/dazn/noticias':
        if (Array.isArray(d) && d.length > 0) {
          daznNewsList = d;
          wakeTickerForLoadedTopics(['dazn']);
        }
        break;
      case '/api/onefootball/noticias':
        if (Array.isArray(d) && d.length > 0) {
          onefootballNewsList = d;
          wakeTickerForLoadedTopics(['onefootball']);
        }
        break;
      case '/api/futebolnatv/jogos':
        if (Array.isArray(d) && d.length > 0) {
          futebolNaTvList = d;
          verificarFutebolNaTvAlertaLetreiro();
        }
        break;
      case '/api/bibliotecadopregador/pregacoes':
        if (Array.isArray(d) && d.length > 0) {
          bibliotecaPregacoesList = d;
          wakeTickerForLoadedTopics(['biblioteca_pregador']);
        }
        break;
      case '/api/palcomp3/gospel':
        if (Array.isArray(d) && d.length > 0) {
          topGospelTracksList = d;
          for (const t of d) {
            if (t?.id && t?.audioUrl) {
              tickerSpecialTrackRegistry.set(t.id, { id: t.id, title: t.title || '', artist: t.artist || '', audioUrl: t.audioUrl, kind: 'gospel' });
            }
          }
          wakeTickerForLoadedTopics(['palcomp3_gospel']);
        }
        break;
      case '/api/suno/playlists':
        if (Array.isArray(d) && d.length > 0) {
          sunoPlaylistTracksList = d;
          for (const t of d) {
            if (t?.id && t?.audioUrl) {
              tickerSpecialTrackRegistry.set(t.id, { id: t.id, title: t.title || '', artist: t.artist || '', audioUrl: t.audioUrl, kind: 'suno' });
            }
          }
          wakeTickerForLoadedTopics(['suno_hits']);
        }
        break;
      case '/api/osvigaristas/frases':
        if (Array.isArray(d) && d.length > 0) {
          osVigaristasList = d;
          osVigaristasDeck = [];
          wakeTickerForLoadedTopics(['vigaristas']);
        }
        break;
      case '/api/noticiasdatv/noticias':
        if (d && Array.isArray(d.todas) && d.todas.length > 0) noticiasTvTodasList = d.todas;
        if (d && Array.isArray(d.series) && d.series.length > 0) noticiasTvSeriesList = d.series;
        if (d && Array.isArray(d.celebridades) && d.celebridades.length > 0) noticiasTvCelebridadesList = d.celebridades;
        if (d && Array.isArray(d.televisao) && d.televisao.length > 0) noticiasTvTelevisaoList = d.televisao;
        wakeTickerForLoadedTopics(['noticias_tv', 'noticias_tv_series', 'noticias_tv_celebridades', 'noticias_tv_televisao']);
        break;
      case '/api/govsaude/noticias':
        if (Array.isArray(d) && d.length > 0) {
          govSaudeNewsList = d;
          wakeTickerForLoadedTopics(['gov_saude']);
        }
        break;
      case '/api/exame/noticias':
        if (Array.isArray(d) && d.length > 0) {
          exameNewsList = d;
          wakeTickerForLoadedTopics(['exame']);
        }
        break;
      case '/api/wgospel/oracoes':
        if (Array.isArray(d) && d.length > 0) {
          wgospelOracoesList = d;
          for (const t of d) {
            if (t?.id && t?.audioUrl) {
              tickerSpecialTrackRegistry.set(t.id, { id: t.id, title: t.title || 'Oração do Dia', artist: 'WGospel Oro Por Você', audioUrl: t.audioUrl, kind: 'oracao' });
            }
          }
          wakeTickerForLoadedTopics(['wgospel_oracao', 'wgospel']);
        }
        break;
      case '/api/sbtsports/noticias':
        if (Array.isArray(d) && d.length > 0) {
          sbtSportsNewsList = d;
          wakeTickerForLoadedTopics(['sbt_sports']);
        }
        break;
      case '/api/gazetadopovo/noticias':
        if (Array.isArray(d) && d.length > 0) {
          gazetaPovoNewsList = d;
          wakeTickerForLoadedTopics(['gazeta_povo']);
        }
        break;
      case '/api/otempo/noticias':
        if (d && Array.isArray(d.ultimas) && d.ultimas.length > 0) {
          otempoUltimasList = d.ultimas;
          processIncomingNewsForNotif('O Tempo', d.ultimas);
        }
        if (d && Array.isArray(d.sports) && d.sports.length > 0) otempoSportsList = d.sports;
        wakeTickerForLoadedTopics(['otempo_ultimas', 'otempo_sports']);
        break;
      case '/api/bbc/noticias':
        if (Array.isArray(d) && d.length > 0) {
          bbcBrasilList = d;
          processIncomingNewsForNotif('BBC Brasil', d);
          wakeTickerForLoadedTopics(['bbc_brasil']);
        }
        break;
      case '/api/camara/noticias':
        if (Array.isArray(d) && d.length > 0) {
          camaraNoticiasList = d;
          wakeTickerForLoadedTopics(['camara_noticias']);
        }
        break;
      case '/api/poder360/noticias':
        if (Array.isArray(d) && d.length > 0) {
          poder360List = d;
          processIncomingNewsForNotif('Poder360', d);
          wakeTickerForLoadedTopics(['poder360']);
        }
        break;
      case '/api/educamais/biologia':
        if (Array.isArray(d) && d.length > 0) {
          educamaisBiologiaList = d;
          wakeTickerForLoadedTopics(['educamais_biologia']);
        }
        break;
      case '/api/todamateria/biologia':
        if (Array.isArray(d) && d.length > 0) {
          todamateriaBiologiaList = d;
          wakeTickerForLoadedTopics(['todamateria_biologia']);
        }
        break;
      case '/api/oplanetatv/noticias':
        if (d && Array.isArray(d.noticias) && d.noticias.length > 0) oplanetaTvNoticiasList = d.noticias;
        if (d && Array.isArray(d.bastidores) && d.bastidores.length > 0) oplanetaTvBastidoresList = d.bastidores;
        wakeTickerForLoadedTopics(['oplanetatv_noticias', 'oplanetatv_bastidores']);
        break;
      case '/api/petlove/noticias':
        if (Array.isArray(d) && d.length > 0) {
          petloveNoticiasList = d;
          wakeTickerForLoadedTopics(['petlove_noticias']);
        }
        break;
      case '/api/ecovias/noticias':
        if (Array.isArray(d) && d.length > 0) {
          ecoviasNewsList = d;
          wakeTickerForLoadedTopics(['ecovias']);
        }
        break;
      case '/api/brasilcaminhoneiro/noticias':
        if (Array.isArray(d) && d.length > 0) {
          brasilCaminhoneiroList = d;
          processIncomingNewsForNotif('Brasil Caminhoneiro', d);
          wakeTickerForLoadedTopics(['brasil_caminhoneiro']);
        }
        break;
      case '/api/artesp/trafego':
        if (Array.isArray(d) && d.length > 0) {
          artespTrafegoList = d;
          wakeTickerForLoadedTopics(['artesp']);
        }
        break;
      case '/api/penaestrada/noticias':
        if (Array.isArray(d) && d.length > 0) {
          penaEstradaList = d;
          wakeTickerForLoadedTopics(['penaestrada']);
        }
        break;
      case '/api/mobilidadesampa/noticias':
        if (Array.isArray(d) && d.length > 0) {
          mobilidadeSampaList = d;
          wakeTickerForLoadedTopics(['mobilidade_sampa']);
        }
        break;
      case '/api/ogol/noticias':
        if (Array.isArray(d) && d.length > 0) {
          ogolNoticiasList = d;
          processIncomingNewsForNotif('oGol Notícias', d);
          wakeTickerForLoadedTopics(['ogol_noticias']);
        }
        break;
      case '/api/ogol/transfers':
        if (Array.isArray(d) && d.length > 0) {
          ogolTransfersList = d;
          wakeTickerForLoadedTopics(['ogol_transfers']);
        }
        break;
      case '/api/sonoticiaboa/noticias':
        if (d && Array.isArray(d.turismoGastronomia) && d.turismoGastronomia.length > 0) snbTurismoList = d.turismoGastronomia;
        if (d && Array.isArray(d.kids) && d.kids.length > 0) snbKidsList = d.kids;
        if (d && Array.isArray(d.boasAcoes) && d.boasAcoes.length > 0) {
          snbBoasAcoesList = d.boasAcoes;
          processIncomingNewsForNotif('Só Notícia Boa', d.boasAcoes);
        }
        wakeTickerForLoadedTopics(['snb_turismo', 'snb_kids', 'snb_boas_acoes']);
        break;
      case '/api/brasilparalelo/noticias':
        if (Array.isArray(d) && d.length > 0) {
          brasilParaleloList = d;
          processIncomingNewsForNotif('Brasil Paralelo', d);
          wakeTickerForLoadedTopics(['brasil_paralelo']);
        }
        break;
      case '/api/canalrural/noticias':
        if (Array.isArray(d) && d.length > 0) {
          canalRuralNoticiasList = d;
          processIncomingNewsForNotif('Canal Rural', d);
          wakeTickerForLoadedTopics(['canal_rural_noticias']);
        }
        break;
      case '/api/canalrural/cotacoes':
        if (Array.isArray(d) && d.length > 0) {
          canalRuralCotacoesList = d;
          wakeTickerForLoadedTopics(['canal_rural_cotacoes']);
        }
        break;
      case '/api/natgeo/mundo-animal':
        if (Array.isArray(d) && d.length > 0) {
          natgeoMundoAnimalList = d;
          wakeTickerForLoadedTopics(['natgeo_mundo_animal']);
        }
        break;
      case '/api/espn/nba-resultados': {
        const gamesArr = Array.isArray(d) ? d : (Array.isArray(d?.games) ? d.games : []);
        if (gamesArr.length > 0) {
          espnNbaGamesList = gamesArr;
          renderEspnNbaCalendar(gamesArr);
          wakeTickerForLoadedTopics(['espn_nba']);
        }
        break;
      }
      case '/api/espn/nfl': {
        const gamesArr = Array.isArray(d) ? d : (Array.isArray(d?.games) ? d.games : []);
        if (gamesArr.length > 0) {
          espnNflGamesList = gamesArr;
          renderEspnNflCalendar(gamesArr);
          wakeTickerForLoadedTopics(['espn_nfl']);
        }
        break;
      }
      case '/api/espn/mma-fightcenter': {
        const boutsArr = Array.isArray(d) ? d : (Array.isArray(d?.bouts) ? d.bouts : []);
        if (boutsArr.length > 0) {
          espnMmaBoutsList = boutsArr;
          renderEspnMmaCalendar(boutsArr);
          wakeTickerForLoadedTopics(['espn_mma']);
        }
        break;
      }
      case '/api/perdigao/receitas':
        if (d?.daily?.nome) perdigaoReceitaDia = d.daily;
        if (Array.isArray(d?.recipes) && d.recipes.length > 0) perdigaoReceitasList = d.recipes;
        wakeTickerForLoadedTopics(['perdigao_receitas', 'receitas']);
        break;
      case '/api/sadia/receitas':
        if (d?.daily?.nome) sadiaReceitaDia = d.daily;
        if (Array.isArray(d?.recipes) && d.recipes.length > 0) sadiaReceitasList = d.recipes;
        wakeTickerForLoadedTopics(['sadia_receitas', 'receitas']);
        break;
      case '/api/sadia/produtos':
        if (Array.isArray(d) && d.length > 0) {
          sadiaProdutosList = d;
          renderRodapeOfertasMarquee();
          wakeTickerForLoadedTopics(['sadia_produtos', 'ofertas']);
        }
        break;
      case '/api/perdigao/produtos':
        if (Array.isArray(d) && d.length > 0) {
          perdigaoProdutosList = d;
          renderRodapeOfertasMarquee();
          wakeTickerForLoadedTopics(['perdigao_produtos', 'ofertas']);
        }
        break;
      case '/api/presentediario':
        if (d && d.title) {
          const spToday = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }).format(new Date());
          devocionalDoDia = {
            title: d.title,
            verse: d.reference ? `${d.reference} — "${d.keyVerse}"` : (d.keyVerse || ''),
            reflection: d.excerpt || '',
            source: 'Rádio Trans Mundial',
            date: d.date || spToday,
            audioUrl: d.audioUrl || '',
            link: d.link || 'https://presentediario.transmundial.org.br/',
            author: d.author || 'Rádio Trans Mundial'
          };
          if (d.audioUrl) {
            tickerSpecialTrackRegistry.set('presente_diario_hoje', {
              id: 'presente_diario_hoje',
              title: d.title || 'Presente Diário',
              artist: d.author || 'Rádio Trans Mundial',
              audioUrl: d.audioUrl,
              kind: 'devocional'
            });
          }
          devocionalFilaHora = true;
          wakeTickerForLoadedTopics(['presente_diario']);
        }
        break;
      case '/api/friboi/friboi-mais':
        if (Array.isArray(d) && d.length > 0) {
          friboiMaisList = d;
          renderRodapeOfertasMarquee();
          wakeTickerForLoadedTopics(['friboi_mais', 'ofertas']);
        }
        break;
      case '/api/giga/ofertas':
        if (Array.isArray(d) && d.length > 0) {
          gigaOfertasList = d;
          renderRodapeOfertasMarquee();
          wakeTickerForLoadedTopics(['ofertas']);
        }
        break;
      case '/api/agrolink/noticias':
        if (Array.isArray(d) && d.length > 0) {
          agrolinkNoticiasList = d;
          wakeTickerForLoadedTopics(['agrolink_noticias']);
        }
        break;
      case '/api/paraibahub/ultimas':
        if (Array.isArray(d) && d.length > 0) {
          paraibaHubList = d;
          wakeTickerForLoadedTopics(['paraibahub_ultimas']);
        }
        break;
      case '/api/policiacivilpb/noticias':
        if (Array.isArray(d) && d.length > 0) {
          policiaCivilPbList = d;
          wakeTickerForLoadedTopics(['policiacivilpb_noticias']);
        }
        break;
      case '/api/enel/noticias':
        if (Array.isArray(d) && d.length > 0) {
          enelNoticiasList = d;
          wakeTickerForLoadedTopics(['enel_noticias']);
        }
        break;
      case '/api/fuxicogospel/noticias':
        if (Array.isArray(d) && d.length > 0) {
          fuxicoGospelList = d;
          wakeTickerForLoadedTopics(['fuxicogospel_noticias']);
        }
        break;
      case '/api/ntgospel/noticias':
        if (Array.isArray(d) && d.length > 0) {
          ntGospelList = d;
          wakeTickerForLoadedTopics(['ntgospel_noticias']);
        }
        break;
      case '/api/senado/noticias':
        if (Array.isArray(d) && d.length > 0) {
          senadoNoticiasList = d;
          wakeTickerForLoadedTopics(['senado_noticias']);
        }
        break;
      case '/api/vagalume/news':
        if (Array.isArray(d) && d.length > 0) {
          vagalumeNewsList = d;
          processIncomingNewsForNotif('Vagalume News', d);
          wakeTickerForLoadedTopics(['vagalume_news']);
        }
        break;
      case '/api/clickbus/promocoes':
        if (Array.isArray(d) && d.length > 0) {
          clickbusPromosList = d;
          wakeTickerForLoadedTopics(['ofertas']);
        }
        break;
      case '/api/gospel-singers':
        if (d && Array.isArray(d.singers) && d.singers.length > 0) {
          gospelSingersList = d.singers;
          wakeTickerForLoadedTopics(['cantores_gospel']);
        }
        break;
      case '/api/promos/123milhas':
        if (d && Array.isArray(d.cards) && d.cards.length > 0) {
          milhas123PromoData = d;
          wakeTickerForLoadedTopics(['milhas123']);
        }
        break;
      case '/api/goal/mercado':
        if (d && Array.isArray(d.items) && d.items.length > 0) {
          goalMercadoList = d.items;
          d.items.slice(0, 8).forEach((it: any) => {
            if (it?.title) {
              allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge('Mercado da Bola')} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${escapeTickerText(it.title)}</span></div>`);
            }
          });
          wakeTickerForLoadedTopics(['goal_mercado']);
        }
        break;
      case '/api/revistaoeste/noticias':
        if (d && Array.isArray(d.items) && d.items.length > 0) {
          revistaOesteList = d.items;
          d.items.slice(0, 8).forEach((it: any) => {
            if (it?.title) {
              allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge('Revista Oeste')} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${escapeTickerText(it.title)}</span></div>`);
            }
          });
          wakeTickerForLoadedTopics(['revistaoeste_noticias']);
        }
        break;
      case '/api/climatempo/noticias':
        if (d && Array.isArray(d.items) && d.items.length > 0) {
          climatempoNoticiasList = d.items;
          d.items.slice(0, 8).forEach((it: any) => {
            if (it?.title) {
              allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge('Climatempo')} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${escapeTickerText(it.title)}</span></div>`);
            }
          });
          wakeTickerForLoadedTopics(['climatempo_noticias']);
        }
        break;
      case '/api/estradas/noticias': {
        const estItems = Array.isArray(d) ? d : (Array.isArray(d?.items) ? d.items : []);
        if (estItems.length > 0) {
          estradasNoticiasList = estItems;
          estItems.slice(0, 8).forEach((it: any) => {
            if (it?.title) {
              allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge('Estradas')} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${escapeTickerText(it.title)}</span></div>`);
            }
          });
          wakeTickerForLoadedTopics(['estradas_noticias']);
        }
        break;
      }
      case '/api/terra/noticias': {
        const terraItems = Array.isArray(d) ? d : (Array.isArray(d?.items) ? d.items : []);
        if (terraItems.length > 0) {
          terraNoticiasList = terraItems;
          terraItems.slice(0, 8).forEach((it: any) => {
            if (it?.title) {
              allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge('Terra Notícias')} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${escapeTickerText(it.title)}</span></div>`);
            }
          });
          wakeTickerForLoadedTopics(['terra_noticias']);
        }
        break;
      }
      case '/api/horoscopo':
        if (d && d.readingsBySign && typeof d.readingsBySign === 'object') {
          liveHoroscopeReadings = { ...liveHoroscopeReadings, ...d.readingsBySign };
          wakeTickerForLoadedTopics(['horoscopo_dia']);
        }
        break;
      case '/api/google-news/saude': {
        const gnsItems = Array.isArray(d) ? d : (Array.isArray(d?.items) ? d.items : []);
        if (gnsItems.length > 0) {
          googleNewsSaudeList = gnsItems;
          gnsItems.slice(0, 8).forEach((it: any) => {
            if (it?.title) {
              const srcTag = it.source ? ` (${escapeTickerText(it.source)})` : '';
              allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge('Google Notícias Saúde')} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${escapeTickerText(it.title)}${srcTag}</span></div>`);
            }
          });
          wakeTickerForLoadedTopics(['google_news_saude']);
        }
        break;
      }
    }
  }

  async function fetchSingleTickerTopic(topic: TickerTopicFilter) {
    const endpoint = TOPIC_ENDPOINT_MAP[topic];
    if (!endpoint) return;
    try {
      const resp = await fetch(endpoint, { signal: AbortSignal.timeout(6500) });
      if (resp.ok) {
        const payload = await resp.json();
        applyFeedPayloadByUrl(endpoint, payload);
      }
    } catch {}
  }

  let activeBulkFeedPromise: Promise<void> | null = null;
  async function carregarTodasAsNovasNoticias() {
    if (activeBulkFeedPromise) return activeBulkFeedPromise;
    activeBulkFeedPromise = (async () => {
      try {
        const feedUrls = [
          '/api/brasil61/noticias',
          '/api/ebc/noticias',
          '/api/radiogov/noticias',
          '/api/autoesporte/noticias',
          '/api/radio2/noticias',
          '/api/billboard/noticias',
          '/api/billboard/agendas',
          '/api/petlove/bemestar',
          '/api/portals/extras',
          '/api/wgospel',
          '/api/segredosdomundo/desenhos',
          '/api/tudogostoso/receitas',
          '/api/icarros/noticias',
          '/api/webmotors/carros',
          '/api/espn/noticias',
          '/api/lance/noticias',
          '/api/soledade/noticias',
          '/api/correio24h/noticias',
          '/api/dazn/noticias',
          '/api/onefootball/noticias',
          '/api/futebolnatv/jogos',
          '/api/bibliotecadopregador/pregacoes',
          '/api/palcomp3/gospel',
          '/api/suno/playlists',
          '/api/osvigaristas/frases',
          '/api/noticiasdatv/noticias',
          '/api/govsaude/noticias',
          '/api/exame/noticias',
          '/api/wgospel/oracoes',
          '/api/sbtsports/noticias',
          '/api/gazetadopovo/noticias',
          '/api/otempo/noticias',
          '/api/bbc/noticias',
          '/api/camara/noticias',
          '/api/poder360/noticias',
          '/api/educamais/biologia',
          '/api/todamateria/biologia',
          '/api/oplanetatv/noticias',
          '/api/petlove/noticias',
          '/api/ecovias/noticias',
          '/api/brasilcaminhoneiro/noticias',
          '/api/artesp/trafego',
          '/api/penaestrada/noticias',
          '/api/mobilidadesampa/noticias',
          '/api/ogol/noticias',
          '/api/ogol/transfers',
          '/api/sonoticiaboa/noticias',
          '/api/brasilparalelo/noticias',
          '/api/canalrural/noticias',
          '/api/canalrural/cotacoes',
          '/api/natgeo/mundo-animal',
          '/api/espn/nba-resultados',
          '/api/espn/nfl',
          '/api/espn/mma-fightcenter',
          '/api/perdigao/receitas',
          '/api/sadia/receitas',
          '/api/sadia/produtos',
          '/api/perdigao/produtos',
          '/api/presentediario',
          '/api/friboi/friboi-mais',
          '/api/giga/ofertas',
          '/api/agrolink/noticias',
          '/api/paraibahub/ultimas',
          '/api/policiacivilpb/noticias',
          '/api/enel/noticias',
          '/api/fuxicogospel/noticias',
          '/api/ntgospel/noticias',
          '/api/senado/noticias',
          '/api/vagalume/news',
          '/api/clickbus/promocoes',
          '/api/cidades-aniversario',
          '/api/gospel-singers',
          '/api/promos/123milhas',
          '/api/goal/mercado',
          '/api/revistaoeste/noticias',
          '/api/climatempo/noticias',
          '/api/estradas/noticias',
          '/api/terra/noticias',
          '/api/horoscopo',
          '/api/google-news/saude'
        ];
        let cursor = 0;
        const workerCount = 3;
        const workers = Array.from({ length: workerCount }, async () => {
          while (cursor < feedUrls.length) {
            const url = feedUrls[cursor++];
            try {
              const resp = await fetch(url, { signal: AbortSignal.timeout(7000) });
              if (resp.ok) {
                const payload = await resp.json();
                applyFeedPayloadByUrl(url, payload);
              }
            } catch {}
          }
        });
        await Promise.all(workers);
        newsNotifBootstrapped = true;
        maybeDispatchPeriodicNewsNotif(true);
      } catch {}
    })().finally(() => {
      activeBulkFeedPromise = null;
    });
    return activeBulkFeedPromise;
  }

  function renderEspnNbaCalendar(games: typeof espnNbaGamesList) {
    const container = $('espnNbaCalendarContainer');
    if (!container) return;
    if (!Array.isArray(games) || games.length === 0) {
      container.innerHTML = `
        <div style="grid-column:1 / -1; text-align:center; padding:26px 18px; color:var(--text-3); background:rgba(29,66,138,0.04); border:1.5px dashed rgba(29,66,138,0.18); border-radius:16px; font-size:13px; font-weight:700;">
          Carregando calendário oficial da NBA...
        </div>
      `;
      return;
    }

    const pFallback = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#0f172a"/><circle cx="12" cy="8" r="4" fill="#94a3b8"/><path d="M5 21c1-5 4-7 7-7s6 2 7 7" fill="#94a3b8"/></svg>')}`;

    container.innerHTML = games.map((g) => {
      const aLogo = g.awayLogo ? String(g.awayLogo) : getFallbackShieldSvg(g.awayName);
      const hLogo = g.homeLogo ? String(g.homeLogo) : getFallbackShieldSvg(g.homeName);
      const dayTxt = escapeTickerText(g.dayLabel || 'Hoje');
      const timeTxt = escapeTickerText(g.timeLabel || g.statusText || 'NBA');
      const isFin = Boolean(g.isFinal || g.isFinished || g.state === 'post');
      const hasScore = g.state !== 'pre' && g.awayScore !== null && g.homeScore !== null;
      const statusBadgeBg = g.isLive
        ? '#dc2626; color:#ffffff'
        : (isFin ? '#059669; color:#ffffff' : 'rgba(29,66,138,0.12); color:#1d428a');

      const leadersList = Array.isArray(g.leaders) ? g.leaders.slice(0, 2) : [];
      const leadersHtml = leadersList.length > 0
        ? `<div style="display:flex; flex-wrap:wrap; justify-content:center; gap:8px; border-top:1px solid rgba(29,66,138,0.08); padding-top:10px; margin-top:4px;">` +
          leadersList.map((ldr) => {
            const pName = escapeTickerText(ldr.playerName || '');
            if (!pName) return '';
            const pImg = ldr.headshot ? String(ldr.headshot) : pFallback;
            const pStat = ldr.statShort ? ` <span style="color:#1d428a;">(${escapeTickerText(ldr.statShort)})</span>` : '';
            return `<span style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:800; color:var(--blue-deep); background:rgba(29,66,138,0.05); padding:3px 8px; border-radius:99px;"><img referrerPolicy="no-referrer" src="${pImg}" alt="" style="width:18px; height:18px; border-radius:50%; object-fit:cover;" onerror="this.onerror=null;this.src='${pFallback}'" />${pName}${pStat}</span>`;
          }).filter(Boolean).join('') +
          `</div>`
        : '';

      return `
        <div style="background:#ffffff; border:1.5px solid rgba(29,66,138,0.14); border-radius:18px; padding:16px; box-shadow:0 6px 20px rgba(0,0,0,0.05); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4px; border-bottom:1px solid rgba(29,66,138,0.08); padding-bottom:8px;">
            <span style="font-size:10.5px; font-weight:900; color:#1d428a; letter-spacing:0.6px; text-transform:uppercase;">NBA • ${dayTxt}</span>
            <span style="background:${statusBadgeBg}; font-size:11px; font-weight:900; padding:2px 12px; border-radius:99px; text-transform:uppercase;">${g.isLive || isFin ? escapeTickerText(g.statusText || timeTxt) : `ÀS ${timeTxt}`}</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; flex-direction:column; align-items:center; text-align:center; flex:1 1 0; min-width:80px;">
              <img referrerPolicy="no-referrer" src="${aLogo}" alt="" style="width:44px; height:44px; object-fit:contain; margin-bottom:6px;" onerror="this.style.display='none'" />
              <span style="font-size:13px; font-weight:800; color:var(--blue-deep); line-height:1.25;">${escapeTickerText(g.awayName)}</span>
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; flex:0 0 auto; min-width:56px;">
              ${hasScore
                ? `<div style="font-size:21px; font-weight:900; color:var(--blue-deep); font-family:'Sora',sans-serif;">${escapeTickerText(String(g.awayScore))} - ${escapeTickerText(String(g.homeScore))}</div>`
                : `<div style="font-size:15px; font-weight:900; color:#1d428a;">x</div>`
              }
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; text-align:center; flex:1 1 0; min-width:80px;">
              <img referrerPolicy="no-referrer" src="${hLogo}" alt="" style="width:44px; height:44px; object-fit:contain; margin-bottom:6px;" onerror="this.style.display='none'" />
              <span style="font-size:13px; font-weight:800; color:var(--blue-deep); line-height:1.25;">${escapeTickerText(g.homeName)}</span>
            </div>
          </div>
          ${leadersHtml}
        </div>
      `;
    }).join('');
  }

  // Atualiza placar e calendário NBA em segundo plano sem interromper o texto que está correndo no letreiro
  async function carregarEspnNbaResultados() {
    try {
      const res = await fetch('/api/espn/nba-resultados');
      if (res.ok && (res.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
        const d = await res.json();
        const gamesArr = Array.isArray(d) ? d : (Array.isArray(d?.games) ? d.games : []);
        if (gamesArr.length > 0) {
          espnNbaGamesList = gamesArr;
          renderEspnNbaCalendar(gamesArr);
          syncNbaNflHomeFallbackIfNoSoccer();
          return;
        }
      }
    } catch {}
    // Fallback direto CORS na API oficial da ESPN NBA (funciona em deploy estático)
    try {
      const espnRes = await fetch('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard');
      if (espnRes.ok) {
        const espnJson: any = await espnRes.json();
        const evs = Array.isArray(espnJson?.events) ? espnJson.events : [];
        const mapped = evs.map((ev: any) => {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c: any) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c: any) => c.homeAway === 'home');
          if (!away || !home) return null;
          const st = ev.status?.type?.state || 'pre';
          let timeLabel = '';
          let dayLabel = 'Hoje';
          try {
            const dt = new Date(ev.date);
            if (!isNaN(dt.getTime())) {
              timeLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
              dayLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(dt);
            }
          } catch {}
          const leadersRaw = (comp?.leaders || []).slice(0, 2).map((l: any) => {
            const top = l?.leaders?.[0];
            return top?.athlete ? {
              playerName: top.athlete.displayName || top.athlete.shortName || '',
              headshot: top.athlete.headshot || '',
              statShort: top.displayValue || ''
            } : null;
          }).filter(Boolean);
          return {
            id: String(ev?.id || ''),
            dateIso: String(ev?.date || ''),
            awayName: away.team?.shortDisplayName || away.team?.displayName || 'Visitante',
            homeName: home.team?.shortDisplayName || home.team?.displayName || 'Mandante',
            awayLogo: away.team?.logo || '',
            homeLogo: home.team?.logo || '',
            awayScore: st === 'pre' ? null : (away.score ?? '0'),
            homeScore: st === 'pre' ? null : (home.score ?? '0'),
            state: st,
            isLive: st === 'in',
            isFinal: st === 'post',
            statusText: ev.status?.type?.shortDetail || ev.status?.type?.detail || '',
            dayLabel,
            timeLabel,
            leaders: leadersRaw
          };
        }).filter(Boolean);
        if (mapped.length > 0) {
          espnNbaGamesList = mapped;
          renderEspnNbaCalendar(mapped);
          syncNbaNflHomeFallbackIfNoSoccer();
        }
      }
    } catch {}
  }

  function renderEspnNflCalendar(games: typeof espnNflGamesList) {
    const container = $('espnNflCalendarContainer');
    if (!container) return;
    if (!Array.isArray(games) || games.length === 0) {
      container.innerHTML = `
        <div style="grid-column:1 / -1; text-align:center; padding:26px 18px; color:var(--text-3); background:rgba(1,51,105,0.04); border:1.5px dashed rgba(1,51,105,0.18); border-radius:16px; font-size:13px; font-weight:700;">
          Carregando calendário oficial da NFL...
        </div>
      `;
      return;
    }
    container.innerHTML = games.map((g) => {
      const aLogo = g.awayLogo ? String(g.awayLogo) : getFallbackShieldSvg(g.awayName);
      const hLogo = g.homeLogo ? String(g.homeLogo) : getFallbackShieldSvg(g.homeName);
      const dayTxt = escapeTickerText(g.dayLabel || 'Hoje');
      const timeTxt = escapeTickerText(g.timeLabel || g.statusText || 'NFL');
      const isFin = Boolean(g.isFinal || g.state === 'post');
      const hasScore = g.state !== 'pre' && g.awayScore !== null && g.homeScore !== null;
      const statusBadgeBg = g.isLive
        ? '#dc2626; color:#ffffff'
        : (isFin ? '#059669; color:#ffffff' : 'rgba(1,51,105,0.12); color:#013369');
      return `
        <div style="background:#ffffff; border:1.5px solid rgba(1,51,105,0.14); border-radius:18px; padding:16px; box-shadow:0 6px 20px rgba(0,0,0,0.05); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4px; border-bottom:1px solid rgba(1,51,105,0.08); padding-bottom:8px;">
            <span style="font-size:10.5px; font-weight:900; color:#013369; letter-spacing:0.6px; text-transform:uppercase;">NFL • ${dayTxt}</span>
            <span style="background:${statusBadgeBg}; font-size:11px; font-weight:900; padding:2px 12px; border-radius:99px; text-transform:uppercase;">${g.isLive || isFin ? escapeTickerText(g.statusText || timeTxt) : `ÀS ${timeTxt}`}</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; flex-direction:column; align-items:center; text-align:center; flex:1 1 0; min-width:80px;">
              <img referrerPolicy="no-referrer" src="${aLogo}" alt="" style="width:44px; height:44px; object-fit:contain; margin-bottom:6px;" onerror="this.style.display='none'" />
              <span style="font-size:13px; font-weight:800; color:var(--blue-deep); line-height:1.25;">${escapeTickerText(g.awayName)}</span>
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; flex:0 0 auto; min-width:56px;">
              ${hasScore
                ? `<div style="font-size:21px; font-weight:900; color:var(--blue-deep); font-family:'Sora',sans-serif;">${escapeTickerText(String(g.awayScore))} - ${escapeTickerText(String(g.homeScore))}</div>`
                : `<div style="font-size:15px; font-weight:900; color:#013369;">x</div>`
              }
            </div>
            <div style="display:flex; flex-direction:column; align-items:center; text-align:center; flex:1 1 0; min-width:80px;">
              <img referrerPolicy="no-referrer" src="${hLogo}" alt="" style="width:44px; height:44px; object-fit:contain; margin-bottom:6px;" onerror="this.style.display='none'" />
              <span style="font-size:13px; font-weight:800; color:var(--blue-deep); line-height:1.25;">${escapeTickerText(g.homeName)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  async function carregarEspnNflResultados() {
    try {
      const res = await fetch('/api/espn/nfl', { cache: 'no-store' });
      if (res.ok && (res.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
        const d = await res.json();
        const gamesArr = Array.isArray(d) ? d : (Array.isArray(d?.games) ? d.games : []);
        if (gamesArr.length > 0) {
          espnNflGamesList = gamesArr;
          renderEspnNflCalendar(gamesArr);
          syncNbaNflHomeFallbackIfNoSoccer();
          return;
        }
      }
    } catch {}
    try {
      const espnRes = await fetch('https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard');
      if (espnRes.ok) {
        const espnJson: any = await espnRes.json();
        const evs = Array.isArray(espnJson?.events) ? espnJson.events : [];
        const mapped = evs.map((ev: any) => {
          const comp = ev.competitions?.[0];
          const away = comp?.competitors?.find((c: any) => c.homeAway === 'away');
          const home = comp?.competitors?.find((c: any) => c.homeAway === 'home');
          if (!away || !home) return null;
          const st = ev.status?.type?.state || 'pre';
          let timeLabel = '';
          let dayLabel = 'Hoje';
          try {
            const dt = new Date(ev.date);
            if (!isNaN(dt.getTime())) {
              timeLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
              dayLabel = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(dt);
            }
          } catch {}
          return {
            id: String(ev.id || `${away.team?.shortDisplayName}_${home.team?.shortDisplayName}`),
            awayName: away.team?.shortDisplayName || away.team?.displayName || 'Visitante',
            homeName: home.team?.shortDisplayName || home.team?.displayName || 'Mandante',
            awayLogo: away.team?.logo || '',
            homeLogo: home.team?.logo || '',
            awayScore: st === 'pre' ? null : (away.score ?? '0'),
            homeScore: st === 'pre' ? null : (home.score ?? '0'),
            state: st,
            isLive: st === 'in',
            isFinal: st === 'post',
            statusText: ev.status?.type?.shortDetail || ev.status?.type?.detail || '',
            dayLabel,
            timeLabel
          };
        }).filter(Boolean);
        if (mapped.length > 0) {
          espnNflGamesList = mapped;
          renderEspnNflCalendar(mapped);
          syncNbaNflHomeFallbackIfNoSoccer();
        }
      }
    } catch {}
  }

  let lastProximoFutebolParaHome: any = null;
  let homeNbaCycleIndex = 0;
  let homeNbaRotateTimer: any = null;

  function ensureHomeNbaRotationStarted() {
    if (homeNbaRotateTimer) return;
    homeNbaRotateTimer = setInterval(() => {
      const mainCardInicio = $('mainMatchCard');
      if (!mainCardInicio) return;
      if (mainCardInicio.getAttribute('data-home-mode') !== 'nba-nfl') return;
      if (hasLiveSoccerNow()) return;
      if (espnNbaGamesList.length <= 1 && espnNflGamesList.length <= 1) return;
      homeNbaCycleIndex++;
      const html = buildNbaNflHomeBoardHtml(lastProximoFutebolParaHome, homeNbaCycleIndex);
      if (html) {
        mainCardInicio.innerHTML = html;
      }
    }, 9000);
  }

  function buildNbaNflHomeBoardHtml(proximoFutebol?: any, cursorOverride?: number): string {
    const cursor = typeof cursorOverride === 'number' ? cursorOverride : homeNbaCycleIndex;
    const nbaPick = selectHomeNbaGameForDisplay(espnNbaGamesList, cursor);
    const hasNba = Boolean(nbaPick.game);
    const nflGames = [...(Array.isArray(espnNflGamesList) ? espnNflGamesList : [])];
    if (!hasNba && nflGames.length === 0) return '';

    const leagueLabel = hasNba ? 'NBA' : 'NFL';
    const iconHtml = hasNba ? '🏀' : '🏈';
    const g: any = hasNba ? nbaPick.game : nflGames[cursor % nflGames.length];
    const totalGames = hasNba ? nbaPick.total : nflGames.length;
    const currentPos = hasNba ? (nbaPick.index + 1) : ((cursor % nflGames.length) + 1);

    const aLogo = g.awayLogo ? String(g.awayLogo) : getFallbackShieldSvg(g.awayName);
    const hLogo = g.homeLogo ? String(g.homeLogo) : getFallbackShieldSvg(g.homeName);
    const isLive = Boolean(g.isLive || g.state === 'in');
    const isFin = Boolean(g.isFinal || g.isFinished || g.state === 'post');
    const hasScore = g.state !== 'pre' && g.awayScore !== null && g.awayScore !== undefined && g.homeScore !== null && g.homeScore !== undefined;
    const statusCls = isLive ? 'is-live' : (isFin ? 'is-final' : 'is-pre');
    const dayTxt = escapeTickerText(g.dayLabel || 'Hoje');
    const timeTxt = escapeTickerText(g.timeLabel || leagueLabel);
    const statusTxt = isLive || isFin
      ? escapeTickerText(g.statusText || (isLive ? 'Ao Vivo' : 'Encerrado'))
      : `Às ${timeTxt}`;
    const scoreHtml = hasScore
      ? `${escapeTickerText(String(g.awayScore))} - ${escapeTickerText(String(g.homeScore))}`
      : 'x';

    const cardHtml = `
      <div class="home-nba-nfl-card">
        <div class="home-nba-nfl-card-top">
          <span style="color:var(--text-3);">${escapeTickerText(leagueLabel)} • ${dayTxt}${totalGames > 1 ? ` (${currentPos}/${totalGames})` : ''}</span>
          <span class="home-nba-nfl-status ${statusCls}">${statusTxt}</span>
        </div>
        <div class="home-nba-nfl-matchup">
          <div class="home-nba-nfl-team">
            <img referrerPolicy="no-referrer" src="${aLogo}" alt="${escapeTickerText(g.awayName)}" onerror="this.style.display='none'" />
            <span>${escapeTickerText(g.awayName)}</span>
          </div>
          <div class="home-nba-nfl-score">${scoreHtml}</div>
          <div class="home-nba-nfl-team">
            <img referrerPolicy="no-referrer" src="${hLogo}" alt="${escapeTickerText(g.homeName)}" onerror="this.style.display='none'" />
            <span>${escapeTickerText(g.homeName)}</span>
          </div>
        </div>
      </div>
    `;

    const nextSoccerHtml = proximoFutebol && proximoFutebol.homeName && proximoFutebol.awayName
      ? `<div class="home-nba-nfl-next-soccer">⚽ Próximo futebol: <strong>${escapeDailyHtml(proximoFutebol.homeName)} vs ${escapeDailyHtml(proximoFutebol.awayName)}</strong> às <strong>${escapeDailyHtml(proximoFutebol.time || 'Em breve')}</strong></div>`
      : '';

    ensureHomeNbaRotationStarted();

    return `
      <div class="home-nba-nfl-board">
        <div class="home-nba-nfl-head">
          <span class="home-nba-nfl-kicker">${iconHtml} Placar ${escapeTickerText(leagueLabel)}</span>
          <span class="home-nba-nfl-sub">Sem futebol ao vivo no momento — acompanhe um jogo por vez até o próximo futebol</span>
        </div>
        <div class="home-nba-nfl-leagues">
          <div class="home-nba-nfl-group">
            <div class="home-nba-nfl-grid">${cardHtml}</div>
          </div>
        </div>
        ${nextSoccerHtml}
      </div>
    `;
  }

  function syncNbaNflHomeFallbackIfNoSoccer() {
    const mainCardInicio = $('mainMatchCard');
    if (!mainCardInicio) return;
    if (mainCardInicio.getAttribute('data-home-mode') === 'soccer') return;
    const canShowNba = shouldShowNbaOnHome({
      hasCompletedInitialSoccerFetch,
      hasLiveSoccer: hasLiveSoccerNow(),
      hasNbaOrNflGames: (espnNbaGamesList.length + espnNflGamesList.length) > 0
    });
    if (!canShowNba) return;
    const nbaNflHtml = buildNbaNflHomeBoardHtml(lastProximoFutebolParaHome);
    if (nbaNflHtml) {
      mainCardInicio.setAttribute('data-home-mode', 'nba-nfl');
      mainCardInicio.removeAttribute('data-main-tv-sig');
      mainCardInicio.innerHTML = nbaNflHtml;
    }
  }

  function renderEspnMmaCalendar(bouts: typeof espnMmaBoutsList) {
    const container = $('espnMmaCalendarContainer');
    if (!container) return;
    if (!Array.isArray(bouts) || bouts.length === 0) {
      container.innerHTML = `
        <div style="grid-column:1 / -1; text-align:center; padding:26px 18px; color:var(--text-3); background:rgba(210,10,10,0.04); border:1.5px dashed rgba(210,10,10,0.18); border-radius:16px; font-size:13px; font-weight:700;">
          Carregando lutas oficiais do MMA Fightcenter...
        </div>
      `;
      return;
    }
    const fighterFallback = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#0f172a"/><circle cx="12" cy="8" r="4" fill="#94a3b8"/><path d="M5 21c1-5 4-7 7-7s6 2 7 7" fill="#94a3b8"/></svg>')}`;
    const proxyFighterImg = (rawUrl?: string) => {
      const u = String(rawUrl || '').trim();
      if (!u) return fighterFallback;
      if (u.startsWith('data:') || u.startsWith('/api/')) return u;
      return `/api/image-proxy?url=${encodeURIComponent(u)}`;
    };
    container.innerHTML = bouts.map((b) => {
      const f1Img = proxyFighterImg(b.fighter1Logo);
      const f2Img = proxyFighterImg(b.fighter2Logo);
      const evTxt = escapeTickerText(b.eventName || 'UFC / MMA');
      const timeTxt = escapeTickerText([b.dayLabel, b.timeLabel].filter(Boolean).join(' • ') || b.statusText || 'MMA');
      const statusBadgeBg = b.isLive
        ? '#dc2626; color:#ffffff'
        : (b.isFinal ? '#059669; color:#ffffff' : 'rgba(210,10,10,0.12); color:#b91c1c');
      return `
        <div style="background:#ffffff; border:1.5px solid rgba(210,10,10,0.14); border-radius:18px; padding:16px; box-shadow:0 6px 20px rgba(0,0,0,0.05); display:flex; flex-direction:column; gap:12px;">
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:4px; border-bottom:1px solid rgba(210,10,10,0.08); padding-bottom:8px;">
            <span style="font-size:10.5px; font-weight:900; color:#b91c1c; letter-spacing:0.5px; text-transform:uppercase;">${evTxt}</span>
            <span style="background:${statusBadgeBg}; font-size:11px; font-weight:900; padding:2px 12px; border-radius:99px; text-transform:uppercase;">${escapeTickerText(b.statusText || timeTxt)}</span>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <div style="display:flex; flex-direction:column; align-items:center; text-align:center; flex:1 1 0; min-width:80px;">
              <img referrerPolicy="no-referrer" src="${f1Img}" alt="" style="width:46px; height:46px; border-radius:50%; object-fit:cover; margin-bottom:6px; border:2px solid rgba(210,10,10,0.22);" onerror="this.onerror=null;this.src='${fighterFallback}'" />
              <span style="font-size:13px; font-weight:800; color:var(--blue-deep); line-height:1.25;">${escapeTickerText(b.fighter1Name)}</span>
              ${b.fighter1Record ? `<span style="font-size:10.5px; color:var(--text-3); font-weight:700;">${escapeTickerText(b.fighter1Record)}</span>` : ''}
            </div>
            <div style="font-size:15px; font-weight:900; color:#b91c1c; flex:0 0 auto;">VS</div>
            <div style="display:flex; flex-direction:column; align-items:center; text-align:center; flex:1 1 0; min-width:80px;">
              <img referrerPolicy="no-referrer" src="${f2Img}" alt="" style="width:46px; height:46px; border-radius:50%; object-fit:cover; margin-bottom:6px; border:2px solid rgba(210,10,10,0.22);" onerror="this.onerror=null;this.src='${fighterFallback}'" />
              <span style="font-size:13px; font-weight:800; color:var(--blue-deep); line-height:1.25;">${escapeTickerText(b.fighter2Name)}</span>
              ${b.fighter2Record ? `<span style="font-size:10.5px; color:var(--text-3); font-weight:700;">${escapeTickerText(b.fighter2Record)}</span>` : ''}
            </div>
          </div>
          ${b.weightClass ? `<div style="text-align:center; font-size:11px; font-weight:800; color:var(--text-3); text-transform:uppercase;">${escapeTickerText(b.weightClass)}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  async function carregarEspnMmaFightcenter() {
    try {
      const res = await fetch('/api/espn/mma-fightcenter', { cache: 'no-store' });
      if (res.ok && (res.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
        const d = await res.json();
        const boutsArr = Array.isArray(d) ? d : (Array.isArray(d?.bouts) ? d.bouts : []);
        if (boutsArr.length > 0) {
          espnMmaBoutsList = boutsArr;
          renderEspnMmaCalendar(boutsArr);
          return;
        }
      }
    } catch {}
    try {
      const espnRes = await fetch('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard');
      if (espnRes.ok) {
        const espnJson: any = await espnRes.json();
        const evs = Array.isArray(espnJson?.events) ? espnJson.events : [];
        const mapped: any[] = [];
        for (const ev of evs) {
          const eventName = ev.shortName || ev.name || 'UFC';
          const dt = new Date(ev.date);
          const timeLabel = !isNaN(dt.getTime()) ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt) : '';
          const dayLabel = !isNaN(dt.getTime()) ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(dt) : 'Hoje';
          for (const comp of (ev.competitions || [])) {
            const c1 = comp?.competitors?.[0];
            const c2 = comp?.competitors?.[1];
            if (!c1?.athlete || !c2?.athlete) continue;
            const st = comp.status?.type?.state || ev.status?.type?.state || 'pre';
            const cid1 = String(c1.athlete.id || c1.id || '');
            const cid2 = String(c2.athlete.id || c2.id || '');
            mapped.push({
              id: String(comp.id || `${cid1}_${cid2}`),
              eventName,
              dayLabel,
              timeLabel,
              fighter1Name: c1.athlete.displayName || c1.athlete.shortName || 'Lutador 1',
              fighter1Logo: c1.athlete.headshot || (cid1 ? `https://a.espncdn.com/i/headshots/mma/players/full/${cid1}.png` : ''),
              fighter1Record: c1.records?.[0]?.summary || '',
              fighter1Winner: Boolean(c1.winner),
              fighter2Name: c2.athlete.displayName || c2.athlete.shortName || 'Lutador 2',
              fighter2Logo: c2.athlete.headshot || (cid2 ? `https://a.espncdn.com/i/headshots/mma/players/full/${cid2}.png` : ''),
              fighter2Record: c2.records?.[0]?.summary || '',
              fighter2Winner: Boolean(c2.winner),
              weightClass: comp.type?.text || '',
              statusText: comp.status?.type?.shortDetail || ev.status?.type?.shortDetail || '',
              state: st,
              isLive: st === 'in',
              isFinal: st === 'post'
            });
          }
        }
        if (mapped.length > 0) {
          espnMmaBoutsList = mapped;
          renderEspnMmaCalendar(mapped);
        }
      }
    } catch {}
  }

  async function carregarNoticiasAmoMeuPet() {
    try {
      const res = await fetch('/api/amomeupet/noticias');
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          amomeupetNewsList = list;
        }
      }
    } catch {}
  }

  async function carregarPetloveDicas() {
    try {
      const res = await fetch('/api/petlove/bemestar');
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          petloveNewsList = list;
        }
      }
    } catch {}
  }

  const DEZEMBRO_DIAS_COMEMORATIVOS: Record<string, string[]> = {
    '01': ['Dia do Numismata', 'Dia Internacional da Luta contra a AIDS'],
    '02': ['Dia Internacional para a Abolição da Escravatura', 'Dia da Astronomia', 'Dia Nacional das Relações Públicas', 'Dia Nacional do Samba', 'Dia Pan-americano da Saúde'],
    '03': ['Dia Internacional do Portador de Deficiência'],
    '04': ['Dia da Propaganda', 'Dia do Orientador Educacional', 'Dia do Pedicuro'],
    '05': ['Dia Internacional dos Voluntários para o Desenvolvimento Econômico e Social'],
    '06': ['Dia do Neuropsicopedagogo', 'Dia da Extensão Rural no Brasil'],
    '07': ['Dia do Médico Cirurgião Plástico', 'Dia Internacional da Aviação Civil'],
    '08': ['Dia da Família', 'Dia da Justiça', 'Dia Mundial da Imaculada Conceição'],
    '09': ['Dia Internacional contra a Corrupção', 'Dia Internacional da Comemoração e Dignidade das Vítimas de Genocídio', 'Dia Internacional da Medicina Veterinária', 'Dia da Criança Especial', 'Dia do Alcoólico Recuperado', 'Dia do Fonoaudiólogo'],
    '10': ['Declaração Universal dos Direitos Humanos', 'Dia Internacional dos Direitos Animais', 'Dia do Palhaço'],
    '11': ['Dia Internacional das Montanhas', 'Dia do Arquiteto', 'Dia do Engenheiro', 'Dia do Agrônomo'],
    '12': ['Dia Internacional da Cobertura Universal de Saúde', 'Dia Internacional da Neutralidade'],
    '13': ['Dia do Marinheiro', 'Dia do Ótico', 'Dia Nacional do Forró', 'Dia de Santa Luzia', 'Dia Nacional do Cego'],
    '14': ['Dia Nacional do Ministério Público'],
    '15': ['Dia do Jardineiro', 'Dia Nacional da Economia Solidária'],
    '16': ['Dia do Reservista'],
    '17': ['Dia do Pastor Presbiteriano'],
    '18': ['Dia Internacional dos Migrantes', 'Dia do Museólogo'],
    '19': ['Dia da Emancipação Política do Paraná'],
    '20': ['Dia Internacional da Solidariedade Humana', 'Dia do Mecânico'],
    '21': ['Dia do Atleta', 'Início do Verão'],
    '23': ['Dia do Vizinho'],
    '24': ['Véspera de Natal', 'Dia do Órfão'],
    '25': ['Natal'],
    '26': ['Dia da Lembrança'],
    '27': ['Dia Internacional da Preparação para Epidemias'],
    '28': ['Dia do Salva-vidas', 'Dia da Marinha Mercante'],
    '30': ['Criação do Vale do Aço (1998)'],
    '31': ['Reveillon', 'Dia de São Silvestre']
  };

  const RAW_PORTALS_LIST: Array<{ topic: TickerTopicFilter; label: string; state: string }> = [
    { topic: 'clima', label: 'Clima Tempo', state: 'clima_sudeste' },
    { topic: 'estacao_ano', label: 'Estação do Ano', state: 'estacao_ano' },
    { topic: 'espn', label: 'ESPN Futebol', state: 'espn_noticias' },
    { topic: 'espn_nba', label: 'NBA Calendário', state: 'espn_nba' },
    { topic: 'espn_nfl', label: 'NFL Calendário', state: 'espn_nfl' },
    { topic: 'espn_mma', label: 'MMA Fightcenter', state: 'espn_mma' },
    { topic: 'lance', label: 'Lance!', state: 'lance_noticias' },
    { topic: 'dazn', label: 'DAZN News', state: 'dazn_noticias' },
    { topic: 'onefootball', label: 'OneFootball', state: 'onefootball_noticias' },
    { topic: 'ogol_noticias', label: 'oGol Notícias', state: 'ogol_noticias' },
    { topic: 'ogol_transfers', label: 'oGol Transferências', state: 'ogol_transfers' },
    { topic: 'sbt_sports', label: 'SBT Sports', state: 'sbt_sports_noticias' },
    { topic: 'natgeo_mundo_animal', label: 'Mundo Animal', state: 'natgeo_mundo_animal' },
    { topic: 'snb_turismo', label: 'Só Notícia Boa: Turismo', state: 'snb_turismo' },
    { topic: 'snb_kids', label: 'Só Notícia Boa: Kids', state: 'snb_kids' },
    { topic: 'snb_boas_acoes', label: 'Só Notícia Boa: Boas Ações', state: 'snb_boas_acoes' },
    { topic: 'brasil_paralelo', label: 'Brasil Paralelo', state: 'brasil_paralelo' },
    { topic: 'canal_rural_noticias', label: 'Canal Rural Notícias', state: 'canal_rural_noticias' },
    { topic: 'canal_rural_cotacoes', label: 'Canal Rural Cotações', state: 'canal_rural_cotacoes' },
    { topic: 'noticias_tv', label: 'Notícias da TV', state: 'noticias_tv_todas' },
    { topic: 'noticias_tv_series', label: 'Séries', state: 'noticias_tv_series' },
    { topic: 'noticias_tv_celebridades', label: 'Celebridades', state: 'noticias_tv_celebridades' },
    { topic: 'noticias_tv_televisao', label: 'Televisão', state: 'noticias_tv_televisao' },
    { topic: 'oplanetatv_noticias', label: 'O Planeta TV', state: 'oplanetatv_noticias' },
    { topic: 'oplanetatv_bastidores', label: 'Bastidores TV', state: 'oplanetatv_bastidores' },
    { topic: 'otempo_ultimas', label: 'O Tempo', state: 'otempo_ultimas' },
    { topic: 'otempo_sports', label: 'O Tempo Sports', state: 'otempo_sports' },
    { topic: 'bbc_brasil', label: 'BBC Brasil', state: 'bbc_brasil' },
    { topic: 'camara_noticias', label: 'Câmara Notícias', state: 'camara_noticias' },
    { topic: 'poder360', label: 'Poder360', state: 'poder360_noticias' },
    { topic: 'educamais_biologia', label: 'Educa+ Biologia', state: 'educamais_biologia' },
    { topic: 'todamateria_biologia', label: 'Toda Matéria Biologia', state: 'todamateria_biologia' },
    { topic: 'gov_saude', label: 'Ministério da Saúde', state: 'gov_saude_noticias' },
    { topic: 'exame', label: 'Exame', state: 'exame_noticias' },
    { topic: 'gazeta_povo', label: 'Gazeta do Povo', state: 'gazeta_povo' },
    { topic: 'agencia_brasil', label: 'Agência Brasil', state: 'ebc_noticias' },
    { topic: 'radiogov', label: 'Rádio Gov EBC', state: 'radiogov_noticias' },
    { topic: 'brasil61', label: 'Brasil 61', state: 'brasil61_noticias' },
    { topic: 'agenciasp', label: 'Agência SP', state: 'agenciasp_noticias' },
    { topic: 'soledade', label: 'Soledade Notícias', state: 'soledade_noticias' },
    { topic: 'correio24h', label: 'Correio 24 Horas', state: 'correio24h_noticias' },
    { topic: 'radio2', label: 'Rádio 2 Notícias', state: 'radio2_noticias' },
    { topic: 'cetsp', label: 'CET-SP Trânsito', state: 'cetsp_transito' },
    { topic: 'artesp', label: 'ARTESP Rodovias', state: 'artesp_trafego' },
    { topic: 'ecovias', label: 'Ecovias Imigrantes', state: 'ecovias_noticias' },
    { topic: 'brasil_caminhoneiro', label: 'Brasil Caminhoneiro', state: 'brasil_caminhoneiro' },
    { topic: 'penaestrada', label: 'Pé na Estrada', state: 'penaestrada_noticias' },
    { topic: 'mobilidade_sampa', label: 'Mobilidade Sampa', state: 'mobilidade_sampa' },
    { topic: 'petlove_noticias', label: 'Petlove Notícias', state: 'petlove_noticias' },
    { topic: 'podcast', label: 'Podcast', state: 'podcasts_destaque' },
    { topic: 'palcomp3_gospel', label: 'Top Gospel', state: 'palcomp3_gospel' },
    { topic: 'suno_hits', label: 'Sucessos Suno', state: 'suno_sucessos' },
    { topic: 'wgospel_oracao', label: 'Oro Por Você', state: 'wgospel_oracao' },
    { topic: 'presente_diario', label: 'Presente Diário', state: 'presente_diario' },
    { topic: 'biblioteca_pregador', label: 'Pregações', state: 'biblioteca_pregador' },
    { topic: 'wgospel', label: 'WGospel', state: 'wgospel_saude_urgente' },
    { topic: 'vigaristas', label: 'Os Vigaristas', state: 'os_vigaristas' },
    { topic: 'curiosos', label: 'Guia dos Curiosos', state: 'guia_curiosidade_dia' },
    { topic: 'cidades_aniversario', label: 'Aniversário de Cidades', state: 'cidades_aniversario' },
    { topic: 'desenhos', label: 'Desenhos Antigos', state: 'desenhos_retro' },
    { topic: 'receitas', label: 'Receita TudoGostoso', state: 'tudogostoso_receita' },
    { topic: 'perdigao_receitas', label: 'Perdigão Receitas', state: 'perdigao_receitas' },
    { topic: 'sadia_receitas', label: 'Sadia Receitas', state: 'sadia_receitas' },
    { topic: 'sadia_produtos', label: 'Sadia Produtos', state: 'sadia_produtos' },
    { topic: 'perdigao_produtos', label: 'Perdigão Produtos', state: 'perdigao_produtos' },
    { topic: 'friboi_mais', label: 'Friboi+', state: 'friboi_mais' },
    { topic: 'vagalume_news', label: 'Vagalume News', state: 'vagalume_news' },
    { topic: 'carros', label: 'Webmotors & iCarros', state: 'webmotors_carros' },
    { topic: 'tv_agora', label: 'Na TV Agora', state: 'programacao_tv_emissoras' },
    { topic: 'saimo_tv', label: 'Saimo TV', state: 'saimo_tv_destaque' },
    { topic: 'ofertas', label: 'Ofertas', state: 'oferta_atacadao' },
    { topic: 'agrolink_noticias', label: 'Agrolink', state: 'agrolink_noticias' },
    { topic: 'paraibahub_ultimas', label: 'Paraíba Hub', state: 'paraibahub_ultimas' },
    { topic: 'policiacivilpb_noticias', label: 'Polícia Civil PB', state: 'policiacivilpb_noticias' },
    { topic: 'enel_noticias', label: 'Enel Brasil', state: 'enel_noticias' },
    { topic: 'fuxicogospel_noticias', label: 'Fuxico Gospel', state: 'fuxicogospel_noticias' },
    { topic: 'ntgospel_noticias', label: 'NT Gospel', state: 'ntgospel_noticias' },
    { topic: 'senado_noticias', label: 'Senado Federal', state: 'senado_noticias' },
    { topic: 'cantores_gospel', label: 'Cantores Gospel A-Z', state: 'cantores_gospel' },
    { topic: 'milhas123', label: '123Milhas Promo', state: 'milhas123' },
    { topic: 'goal_mercado', label: 'Mercado da Bola', state: 'goal_mercado' },
    { topic: 'revistaoeste_noticias', label: 'Revista Oeste', state: 'revistaoeste_noticias' },
    { topic: 'climatempo_noticias', label: 'Climatempo Notícias', state: 'climatempo_noticias' },
    { topic: 'estradas_noticias', label: 'Estradas', state: 'estradas_noticias' },
    { topic: 'terra_noticias', label: 'Terra Notícias', state: 'terra_noticias' },
    { topic: 'horoscopo_dia', label: 'Signo de Hoje', state: 'horoscopo_dia' },
    { topic: 'google_news_saude', label: 'Google Notícias Saúde', state: 'google_news_saude' }
  ];
  const SORTED_PORTALS_LIST = [...RAW_PORTALS_LIST].sort((a, b) => a.label.localeCompare(b.label, 'pt-BR', { sensitivity: 'base' }));

  const PORTAL_LABEL_MAP: Partial<Record<TickerTopicFilter, string>> = {};
  const TICKER_TOPIC_NUMBER_MAP: Partial<Record<TickerTopicFilter, number>> = {};
  SORTED_PORTALS_LIST.forEach((p, idx) => {
    TICKER_TOPIC_NUMBER_MAP[p.topic] = idx + 1;
    PORTAL_LABEL_MAP[p.topic] = p.label;
  });

  const tickerStatesSequence = [
    // Sequência exata do 1 ao 80 em ordem alfabética:
    ...SORTED_PORTALS_LIST.map((p) => p.state),
    // Mensagens especiais e blocos complementares da rádio antes de reiniciar no #1:
    'boas_festas',
    'hora',                     'saudacao',                 'programacao_horario',      'no_ar',
    'tocou_as',                 'top3_musicas',             'clima_sul',                'clima_nordeste',
    'clima_centrooeste',        'clima_norte',              'cetsp_noticias',           'wgospel_tempo_refletir',
    'guia_fatos_dia',           'guia_hoje_dia',            'guia_abobrinhas',          'guia_pergunta_curiosa',
    'dia_comemorativo',         'curiosidades',             'noticias',                 'google_news',
    'fotmob_news',              'icarros_noticias',         'autoesporte_noticias',     'redecanais_destaque',
    'filmes_destaque',          'estados_brasil',           'generos_musicais',         'vendas',
    'clickbus_promocoes',       'gospel_news',              'petlove_bemestar',         'jornal_paraiba',
    'natgeo_brasil',            'meutimao_corinthians',     'spfc_noticias',            'palmeiras_noticias',
    'santos_noticias'
  ];
  // Sementes de rotação: MODA atualiza todo dia; OFERTA ATACADÃO, CLICKBUS, BOA CONVIVÊNCIA e demais notícias/informações atualizam a cada 1 hora!
  const getHourlyTickerSeed = () => Math.floor(Date.now() / 3600000);
  const initialHourSeed = getHourlyTickerSeed();
  const initialDaySeed = getDayOfYear();

  let tickerSequenceIndex = 0;
  let currentEstacaoIndex = (initialHourSeed + 1) % Math.max(1, ESTACOES_ANO_DATA.length);
  let currentSaudeIndex = (initialHourSeed + 1) % Math.max(1, SAUDE_PREVENCAO_EXERCICIOS.length);
  // MODA: atualiza todo dia (usa o dia do ano como índice principal para mudar diariamente)
  let currentModaIndex = (initialDaySeed + 1) % Math.max(1, ESTILO_E_MODA.length);
  let currentVendasIndex = (initialHourSeed + 1) % Math.max(1, PRODUTOS_VENDAS_DATA.length);
  // OFERTA ATACADÃO: atualiza e troca a cada 1 hora
  let currentAtacadaoIndex = (initialHourSeed + 2) % Math.max(1, ATACADAO_PROMOCOES_DATA.length);
  let currentViagensIndex = (initialHourSeed + 1) % Math.max(1, VIAGENS_PROMOCOES_DATA.length);
  let currentEstadosIndex = (initialHourSeed + 1) % Math.max(1, ESTADOS_BRASIL_ALFABETICO.length);
  let currentGenerosIndex = (initialHourSeed + 1) % Math.max(1, GENEROS_MUSICAIS_HISTORIA_DATA.length);
  // BOA CONVIVÊNCIA: atualiza a cada 1 hora
  let currentEtiquetaIndex = (initialHourSeed + 2) % Math.max(1, ETIQUETA_SOCIAL_DATA.length);
  let currentPodTickerIdx = initialHourSeed % 4;
  let currentGuiaCuriosidadeIdx = initialHourSeed % 8;
  let currentGuiaFatosIdx = initialHourSeed % 6;
  let currentGuiaHojeEDiaIdx = initialHourSeed % 5;
  let currentGuiaAbobrinhaIdx = initialHourSeed % 7;
  let currentGuiaPerguntaIdx = initialHourSeed % 5;
  let currentGuiaNiverIdx = initialHourSeed % 6;
  let currentCetTransitoIdx = initialHourSeed % 5;
  let currentAgenciaSpIdx = initialHourSeed % 4;
  // CLICKBUS: atualiza a cada 1 hora
  currentClickbusIndex = (initialHourSeed + 2) % Math.max(1, CLICKBUS_PROMOCOES_DATA.length);
  currentDesenhoRetroIndex = (initialHourSeed + 1) % Math.max(1, CLASSICOS_DESENHOS_DATA.length);
  currentPetloveIndex = (initialHourSeed + 1) % Math.max(1, PETLOVE_DICAS_BEM_ESTAR.length);
  currentAmomeupetIndex = (initialHourSeed + 1) % 5;
  currentBrasil61Index = (initialHourSeed + 1) % 4;
  currentEbcIndex = (initialHourSeed + 1) % 6;
  currentRadioGovIndex = (initialHourSeed + 1) % 5;
  currentAutoesporteIndex = (initialHourSeed + 1) % 5;
  currentRadio2Index = (initialHourSeed + 1) % 3;
  currentNewsIndex = (initialHourSeed * 3) % 20;

  let currentSaudacaoInfoIdx = 0;
  let currentGoogleNewsIdx = 0;
  let currentEcoviasIdx = 0;
  let currentSspSpIdx = 0;
  let currentBloombergIdx = 0;
  let currentAgroIdx = 0;
  let currentOmeleteIdx = 0;
  let currentAviacaoIdx = 0;
  let currentGazetaIdx = 0;
  let currentSenadoIdx = 0;
  let currentEstradasIdx = 0;
  let currentPolicia190Idx = 0;
  let currentCaminhoneiroIdx = 0;
  let currentAntena1Idx = 0;

  let currentTvEmissoraIndex = 0;
  let currentTvChannelGuideIndex = 0;

  // Guia de Programação Oficial da TV (espelho mi.tv/br/programacao)
  const DEFAULT_MITV_CHANNELS = [
    {
      name: 'Globo',
      logo: 'https://cdn.mitvstatic.com/channels/globo_s.jpg',
      programs: [
        { time: '08:30', title: 'Bom Dia Brasil', category: 'Jornalismo', synopsis: 'A cobertura das principais notícias do Brasil e do mundo com análises políticas e econômicas.', image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80', progress: 85, isOngoing: true, isLive: true },
        { time: '09:30', title: 'Encontro com Patrícia Poeta', category: 'Variedades', synopsis: 'Informação, entretenimento e atrações musicais ao vivo com convidados especiais.', image: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: false }
      ]
    },
    {
      name: 'Record',
      logo: 'https://cdn.mitvstatic.com/channels/record_s.jpg',
      programs: [
        { time: '10:00', title: 'Hoje em Dia', category: 'Revista', synopsis: 'Prestação de serviço, notícias das celebridades, culinária e informação matinal.', image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80', progress: 68, isOngoing: true, isLive: false },
        { time: '11:50', title: 'Balanço Geral SP', category: 'Jornalismo', synopsis: 'Jornalismo comunitário ao vivo com Reinaldo Gottino e o quadro A Hora da Venenosa.', image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: true }
      ]
    },
    {
      name: 'SBT',
      logo: 'https://cdn.mitvstatic.com/channels/sbt_s.jpg',
      programs: [
        { time: '08:30', title: 'Primeiro Impacto', category: 'Jornalismo', synopsis: 'Reportagens investigativas, trânsito e as notícias mais urgentes da manhã.', image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', progress: 80, isOngoing: true, isLive: true },
        { time: '11:15', title: 'Chega Mais', category: 'Entretenimento', synopsis: 'Dicas de saúde, bem-estar, prestação de serviços e receitas culinárias.', image: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: true }
      ]
    },
    {
      name: 'Band',
      logo: 'https://cdn.mitvstatic.com/channels/band_s.jpg',
      programs: [
        { time: '11:00', title: 'Jogo Aberto', category: 'Esportes', synopsis: 'Debates esportivos acalorados com Renata Fan, Denílson e a resenha dos clubes.', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', progress: 50, isOngoing: true, isLive: true },
        { time: '13:00', title: 'Os Donos da Bola', category: 'Futebol', synopsis: 'Comentários francos e bem-humorados do Craque Neto sobre o futebol brasileiro.', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: true }
      ]
    },
    {
      name: 'SporTV',
      logo: 'https://cdn.mitvstatic.com/channels/sportv_s.jpg',
      programs: [
        { time: '12:00', title: 'Seleção SporTV', category: 'Esportes', synopsis: 'Mesa redonda sobre a rodada do Brasileirão e análises táticas detalhadas.', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', progress: 40, isOngoing: true, isLive: true },
        { time: '14:00', title: 'Redação SporTV', category: 'Jornalismo', synopsis: 'Debate esportivo e leitura das manchetes dos principais jornais do mundo.', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: true }
      ]
    },
    {
      name: 'ESPN',
      logo: 'https://cdn.mitvstatic.com/channels/espn_s.jpg',
      programs: [
        { time: '13:00', title: 'Futebol 360', category: 'Esportes', synopsis: 'Gols da rodada internacional, transferências e novidades das grandes ligas.', image: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=600&q=80', progress: 35, isOngoing: true, isLive: true },
        { time: '15:30', title: 'ESPN FC', category: 'Debates', synopsis: 'Mesa redonda com os comentaristas debatendo a UEFA Champions League e Libertadores.', image: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: true }
      ]
    },
    {
      name: 'TV Cultura',
      logo: 'https://cdn.mitvstatic.com/channels/cultura_s.jpg',
      programs: [
        { time: '11:30', title: 'Jornal da Tarde', category: 'Jornalismo', synopsis: 'Jornalismo crítico e aprofundado com reportagens sobre cidadania e cultura.', image: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', progress: 60, isOngoing: true, isLive: true },
        { time: '12:30', title: 'Quintal da Cultura', category: 'Infantil', synopsis: 'Histórias educativas, brincadeiras tradicionais e desenhos consagrados para a família.', image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: false }
      ]
    },
    {
      name: 'RedeTV!',
      logo: 'https://cdn.mitvstatic.com/channels/redetv_s.jpg',
      programs: [
        { time: '09:00', title: 'Manhã com Você', category: 'Variedades', synopsis: 'Entrevistas intimistas, alta gastronomia, música e variedades.', image: 'https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=600&q=80', progress: 50, isOngoing: true, isLive: true },
        { time: '11:30', title: 'A Tarde É Sua', category: 'Entretenimento', synopsis: 'As notícias dos bastidores da televisão e do mundo artístico com Sonia Abrão.', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', progress: 0, isOngoing: false, isLive: true }
      ]
    }
  ];
  let mitvChannelsList: any[] = [...DEFAULT_MITV_CHANNELS];

  function renderEmissoraSymbol(channelName: string, logoUrl?: string): string {
    const norm = (channelName || '').toLowerCase().trim();
    let badgeBg = 'linear-gradient(135deg, #002776, #001233)';
    let badgeText = '#ffffff';
    let symbolIcon = '<i class="fa-solid fa-tv" style="font-size:10px;"></i>';

    if (norm.includes('globo')) {
      badgeBg = 'linear-gradient(135deg, #0057b8, #002244)';
      badgeText = '#ffffff';
      symbolIcon = '<span style="display:inline-block; width:13px; height:13px; border-radius:50%; background:#ffffff; border:3px solid #0057b8; box-sizing:border-box; vertical-align:middle;"></span>';
    } else if (norm.includes('sbt')) {
      badgeBg = 'linear-gradient(135deg, #002f6c, #0055a5)';
      badgeText = '#ffffff';
      symbolIcon = '<span style="display:inline-block; width:13px; height:13px; border-radius:50%; background:radial-gradient(circle, #ffcc00 35%, #0088cc 75%, #002f6c 100%); vertical-align:middle;"></span>';
    } else if (norm.includes('record')) {
      badgeBg = 'linear-gradient(135deg, #0f2b5c, #001f3f)';
      badgeText = '#ffffff';
      symbolIcon = '<span style="display:inline-block; width:13px; height:13px; border-radius:50%; background:radial-gradient(circle, #00d2ff 28%, #0f2b5c 90%); vertical-align:middle;"></span>';
    } else if (norm.includes('band')) {
      badgeBg = 'linear-gradient(135deg, #009c3b, #004d1c)';
      badgeText = '#ffdf00';
      symbolIcon = '<span style="display:inline-block; width:13px; height:13px; border-radius:3px; background:#ffdf00; border:2px solid #009c3b; vertical-align:middle;"></span>';
    } else if (norm.includes('sportv')) {
      badgeBg = 'linear-gradient(135deg, #0284c7, #0369a1)';
      badgeText = '#ffffff';
      symbolIcon = '<i class="fa-solid fa-trophy" style="font-size:10px; color:#38bdf8;"></i>';
    } else if (norm.includes('espn')) {
      badgeBg = 'linear-gradient(135deg, #dc2626, #991b1b)';
      badgeText = '#ffffff';
      symbolIcon = '<strong style="font-size:10px; font-weight:900; font-style:italic;">E</strong>';
    } else if (norm.includes('cultura')) {
      badgeBg = 'linear-gradient(135deg, #16a34a, #14532d)';
      badgeText = '#ffffff';
      symbolIcon = '<i class="fa-solid fa-leaf" style="font-size:10px; color:#86efac;"></i>';
    } else if (norm.includes('redetv')) {
      badgeBg = 'linear-gradient(135deg, #ea580c, #7c2d12)';
      badgeText = '#ffffff';
      symbolIcon = '<i class="fa-solid fa-satellite-dish" style="font-size:10px; color:#fdba74;"></i>';
    }

    const badgeSpan = `<span class="ticker-channel-badge" style="display:inline-flex; align-items:center; gap:4px; padding:2px 7px; border-radius:6px; background:${badgeBg}; color:${badgeText}; font-weight:900; font-size:10px; letter-spacing:0.4px; vertical-align:middle; box-shadow:0 1px 4px rgba(0,0,0,0.3);">${symbolIcon} <span>${channelName}</span></span>`;

    if (logoUrl) {
      return `<span class="ticker-channel-wrap" style="display:inline-flex; align-items:center; vertical-align:middle;">` +
        `<img src="${logoUrl}" alt="" class="ticker-channel-logo" style="width:19px; height:19px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain; vertical-align:middle; margin-right:4px; box-shadow:0 1px 4px rgba(0,0,0,0.25);" onerror="this.style.display='none';" />` +
        `${badgeSpan}` +
      `</span>`;
    }
    return badgeSpan;
  }

  let activeTickerTopicFilter: TickerTopicFilter = 'all';

  function normalizePortalSearchText(s: string): string {
    return (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  function doesTickerStateMatchFilter(state: string, topic: TickerTopicFilter): boolean {
    if (state === 'intervalo_radio' || state === 'retorno_programacao') return false;
    if (topic === 'all') {
      if (activePortalSearchQuery) {
        const mapped = mapTickerStateToTopic(state);
        if (!mapped) return false;
        const normLabel = normalizePortalSearchText(PORTAL_LABEL_MAP[mapped] || '');
        const normTopic = normalizePortalSearchText(mapped);
        return normLabel.includes(activePortalSearchQuery) || normTopic.includes(activePortalSearchQuery);
      }
      return true;
    }
    if (topic === 'clima') return state.startsWith('clima_');
    if (topic === 'estacao_ano') return state === 'estacao_ano';
    if (topic === 'espn_nba') return state === 'espn_nba';
    if (topic === 'espn_nfl') return state === 'espn_nfl';
    if (topic === 'espn_mma') return state === 'espn_mma';
    if (topic === 'natgeo_mundo_animal') return state === 'natgeo_mundo_animal';
    if (topic === 'espn') return state === 'espn_noticias';
    if (topic === 'lance') return state === 'lance_noticias';
    if (topic === 'dazn') return state === 'dazn_noticias';
    if (topic === 'onefootball') return state === 'onefootball_noticias';
    if (topic === 'ogol_noticias') return state === 'ogol_noticias';
    if (topic === 'ogol_transfers') return state === 'ogol_transfers';
    if (topic === 'sbt_sports') return state === 'sbt_sports_noticias';
    if (topic === 'snb_turismo') return state === 'snb_turismo';
    if (topic === 'snb_kids') return state === 'snb_kids';
    if (topic === 'snb_boas_acoes') return state === 'snb_boas_acoes';
    if (topic === 'brasil_paralelo') return state === 'brasil_paralelo';
    if (topic === 'canal_rural_noticias') return state === 'canal_rural_noticias';
    if (topic === 'canal_rural_cotacoes') return state === 'canal_rural_cotacoes';
    if (topic === 'noticias_tv') return state === 'noticias_tv_todas';
    if (topic === 'noticias_tv_series') return state === 'noticias_tv_series';
    if (topic === 'noticias_tv_celebridades') return state === 'noticias_tv_celebridades';
    if (topic === 'noticias_tv_televisao') return state === 'noticias_tv_televisao';
    if (topic === 'oplanetatv_noticias') return state === 'oplanetatv_noticias';
    if (topic === 'oplanetatv_bastidores') return state === 'oplanetatv_bastidores';
    if (topic === 'otempo_ultimas') return state === 'otempo_ultimas';
    if (topic === 'otempo_sports') return state === 'otempo_sports';
    if (topic === 'bbc_brasil') return state === 'bbc_brasil';
    if (topic === 'camara_noticias') return state === 'camara_noticias';
    if (topic === 'poder360') return state === 'poder360_noticias';
    if (topic === 'educamais_biologia') return state === 'educamais_biologia';
    if (topic === 'todamateria_biologia') return state === 'todamateria_biologia';
    if (topic === 'gov_saude') return state === 'gov_saude_noticias';
    if (topic === 'exame') return state === 'exame_noticias';
    if (topic === 'gazeta_povo') return state === 'gazeta_povo';
    if (topic === 'agencia_brasil') return state === 'ebc_noticias';
    if (topic === 'radiogov') return state === 'radiogov_noticias';
    if (topic === 'brasil61') return state === 'brasil61_noticias';
    if (topic === 'agenciasp') return state === 'agenciasp_noticias';
    if (topic === 'soledade') return state === 'soledade_noticias';
    if (topic === 'correio24h') return state === 'correio24h_noticias';
    if (topic === 'radio2') return state === 'radio2_noticias';
    if (topic === 'cetsp') return state === 'cetsp_transito' || state === 'cetsp_noticias';
    if (topic === 'artesp') return state === 'artesp_trafego';
    if (topic === 'ecovias') return state === 'ecovias_noticias';
    if (topic === 'brasil_caminhoneiro') return state === 'brasil_caminhoneiro';
    if (topic === 'penaestrada') return state === 'penaestrada_noticias';
    if (topic === 'mobilidade_sampa') return state === 'mobilidade_sampa';
    if (topic === 'petlove_noticias') return state === 'petlove_noticias';
    if (topic === 'podcast') return state === 'podcasts_destaque';
    if (topic === 'palcomp3_gospel') return state === 'palcomp3_gospel';
    if (topic === 'suno_hits') return state === 'suno_sucessos';
    if (topic === 'wgospel_oracao') return state === 'wgospel_oracao';
    if (topic === 'presente_diario') return state === 'presente_diario' || state === 'devocional';
    if (topic === 'biblioteca_pregador') return state === 'biblioteca_pregador';
    if (topic === 'wgospel') return state === 'wgospel_saude_urgente' || state === 'wgospel_tempo_refletir' || state === 'wgospel_oracao';
    if (topic === 'vigaristas') return state === 'os_vigaristas';
    if (topic === 'cidades_aniversario') return state === 'cidades_aniversario';
    if (topic === 'curiosos') return state.startsWith('guia_') || state === 'dia_comemorativo' || state === 'cidades_aniversario';
    if (topic === 'desenhos') return state === 'desenhos_retro';
    if (topic === 'receitas') return state === 'tudogostoso_receita' || state === 'perdigao_receitas' || state === 'sadia_receitas';
    if (topic === 'perdigao_receitas') return state === 'perdigao_receitas';
    if (topic === 'sadia_receitas') return state === 'sadia_receitas';
    if (topic === 'sadia_produtos') return state === 'sadia_produtos';
    if (topic === 'perdigao_produtos') return state === 'perdigao_produtos';
    if (topic === 'friboi_mais') return state === 'friboi_mais';
    if (topic === 'vagalume_news') return state === 'vagalume_news';
    if (topic === 'carros') return state === 'webmotors_carros' || state === 'icarros_noticias' || state === 'autoesporte_noticias';
    if (topic === 'tv_agora') return state === 'programacao_tv_emissoras';
    if (topic === 'saimo_tv') return state === 'saimo_tv_destaque' || state === 'redecanais_destaque' || state === 'filmes_destaque';
    if (topic === 'offers' as any || topic === 'ofertas') return state === 'oferta_atacadao' || state === 'sadia_produtos' || state === 'perdigao_produtos' || state === 'friboi_mais' || state === 'vendas' || state === 'viagens_promocoes' || state === 'clickbus_promocoes';
    if (topic === 'agrolink_noticias') return state === 'agrolink_noticias';
    if (topic === 'paraibahub_ultimas') return state === 'paraibahub_ultimas';
    if (topic === 'policiacivilpb_noticias') return state === 'policiacivilpb_noticias';
    if (topic === 'enel_noticias') return state === 'enel_noticias';
    if (topic === 'fuxicogospel_noticias') return state === 'fuxicogospel_noticias';
    if (topic === 'ntgospel_noticias') return state === 'ntgospel_noticias';
    if (topic === 'senado_noticias') return state === 'senado_noticias';
    if (topic === 'cantores_gospel') return state === 'cantores_gospel';
    if (topic === 'milhas123') return state === 'milhas123';
    if (topic === 'goal_mercado') return state === 'goal_mercado';
    if (topic === 'revistaoeste_noticias') return state === 'revistaoeste_noticias';
    if (topic === 'climatempo_noticias') return state === 'climatempo_noticias';
    if (topic === 'estradas_noticias') return state === 'estradas_noticias';
    if (topic === 'terra_noticias') return state === 'terra_noticias';
    if (topic === 'horoscopo_dia') return state === 'horoscopo_dia';
    if (topic === 'google_news_saude') return state === 'google_news_saude';
    return true;
  }

  function mapTickerStateToTopic(state: string): TickerTopicFilter | null {
    if (!state) return null;
    if (state.startsWith('clima_')) return 'clima';
    if (state === 'estacao_ano') return 'estacao_ano';
    if (state === 'espn_nba') return 'espn_nba';
    if (state === 'espn_nfl') return 'espn_nfl';
    if (state === 'espn_mma') return 'espn_mma';
    if (state === 'natgeo_mundo_animal') return 'natgeo_mundo_animal';
    if (state === 'espn_noticias') return 'espn';
    if (state === 'lance_noticias') return 'lance';
    if (state === 'dazn_noticias') return 'dazn';
    if (state === 'onefootball_noticias') return 'onefootball';
    if (state === 'ogol_noticias') return 'ogol_noticias';
    if (state === 'ogol_transfers') return 'ogol_transfers';
    if (state === 'sbt_sports_noticias') return 'sbt_sports';
    if (state === 'snb_turismo') return 'snb_turismo';
    if (state === 'snb_kids') return 'snb_kids';
    if (state === 'snb_boas_acoes') return 'snb_boas_acoes';
    if (state === 'brasil_paralelo') return 'brasil_paralelo';
    if (state === 'canal_rural_noticias') return 'canal_rural_noticias';
    if (state === 'canal_rural_cotacoes') return 'canal_rural_cotacoes';
    if (state === 'noticias_tv_todas') return 'noticias_tv';
    if (state === 'noticias_tv_series') return 'noticias_tv_series';
    if (state === 'noticias_tv_celebridades') return 'noticias_tv_celebridades';
    if (state === 'noticias_tv_televisao') return 'noticias_tv_televisao';
    if (state === 'oplanetatv_noticias') return 'oplanetatv_noticias';
    if (state === 'oplanetatv_bastidores') return 'oplanetatv_bastidores';
    if (state === 'otempo_ultimas') return 'otempo_ultimas';
    if (state === 'otempo_sports') return 'otempo_sports';
    if (state === 'bbc_brasil') return 'bbc_brasil';
    if (state === 'camara_noticias') return 'camara_noticias';
    if (state === 'poder360_noticias') return 'poder360';
    if (state === 'educamais_biologia') return 'educamais_biologia';
    if (state === 'todamateria_biologia') return 'todamateria_biologia';
    if (state === 'gov_saude_noticias') return 'gov_saude';
    if (state === 'exame_noticias') return 'exame';
    if (state === 'gazeta_povo') return 'gazeta_povo';
    if (state === 'ebc_noticias') return 'agencia_brasil';
    if (state === 'radiogov_noticias') return 'radiogov';
    if (state === 'brasil61_noticias') return 'brasil61';
    if (state === 'agenciasp_noticias') return 'agenciasp';
    if (state === 'soledade_noticias') return 'soledade';
    if (state === 'correio24h_noticias') return 'correio24h';
    if (state === 'radio2_noticias') return 'radio2';
    if (state === 'cetsp_transito' || state === 'cetsp_noticias') return 'cetsp';
    if (state === 'artesp_trafego') return 'artesp';
    if (state === 'ecovias_noticias') return 'ecovias';
    if (state === 'brasil_caminhoneiro') return 'brasil_caminhoneiro';
    if (state === 'penaestrada_noticias') return 'penaestrada';
    if (state === 'mobilidade_sampa') return 'mobilidade_sampa';
    if (state === 'petlove_noticias') return 'petlove_noticias';
    if (state === 'podcasts_destaque') return 'podcast';
    if (state === 'palcomp3_gospel') return 'palcomp3_gospel';
    if (state === 'suno_sucessos') return 'suno_hits';
    if (state === 'wgospel_oracao') return 'wgospel_oracao';
    if (state === 'presente_diario' || state === 'devocional') return 'presente_diario';
    if (state === 'biblioteca_pregador') return 'biblioteca_pregador';
    if (state === 'wgospel_saude_urgente' || state === 'wgospel_tempo_refletir') return 'wgospel';
    if (state === 'os_vigaristas') return 'vigaristas';
    if (state === 'cidades_aniversario') return 'cidades_aniversario';
    if (state.startsWith('guia_') || state === 'dia_comemorativo') return 'curiosos';
    if (state === 'desenhos_retro') return 'desenhos';
    if (state === 'tudogostoso_receita') return 'receitas';
    if (state === 'perdigao_receitas') return 'perdigao_receitas';
    if (state === 'sadia_receitas') return 'sadia_receitas';
    if (state === 'sadia_produtos') return 'sadia_produtos';
    if (state === 'perdigao_produtos') return 'perdigao_produtos';
    if (state === 'friboi_mais') return 'friboi_mais';
    if (state === 'vagalume_news') return 'vagalume_news';
    if (state === 'webmotors_carros' || state === 'icarros_noticias' || state === 'autoesporte_noticias') return 'carros';
    if (state === 'programacao_tv_emissoras') return 'tv_agora';
    if (state === 'saimo_tv_destaque' || state === 'redecanais_destaque' || state === 'filmes_destaque') return 'saimo_tv';
    if (state === 'oferta_atacadao' || state === 'vendas' || state === 'viagens_promocoes' || state === 'clickbus_promocoes') return 'ofertas';
    if (state === 'agrolink_noticias') return 'agrolink_noticias';
    if (state === 'paraibahub_ultimas') return 'paraibahub_ultimas';
    if (state === 'policiacivilpb_noticias') return 'policiacivilpb_noticias';
    if (state === 'enel_noticias') return 'enel_noticias';
    if (state === 'fuxicogospel_noticias') return 'fuxicogospel_noticias';
    if (state === 'ntgospel_noticias') return 'ntgospel_noticias';
    if (state === 'senado_noticias') return 'senado_noticias';
    if (state === 'cantores_gospel') return 'cantores_gospel';
    if (state === 'milhas123') return 'milhas123';
    if (state === 'goal_mercado') return 'goal_mercado';
    if (state === 'revistaoeste_noticias') return 'revistaoeste_noticias';
    if (state === 'climatempo_noticias') return 'climatempo_noticias';
    if (state === 'estradas_noticias') return 'estradas_noticias';
    if (state === 'terra_noticias') return 'terra_noticias';
    if (state === 'horoscopo_dia') return 'horoscopo_dia';
    if (state === 'google_news_saude') return 'google_news_saude';
    return null;
  }

  function getCombinedUpcomingMatchesForTicker(): any[] {
    const out: any[] = [];
    const seen = new Set<string>();
    const addGame = (g: any) => {
      if (!g || !g.homeName || !g.awayName) return;
      if (g.isFinished || g.status === 'ENCERRADO' || g.status === 'finished') return;
      const key = `${g.homeName.toLowerCase().trim()}_x_${g.awayName.toLowerCase().trim()}_${g.time || ''}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push(g);
    };
    (futebolNaTvList || []).forEach(addGame);
    (cachedTvGuideList || []).forEach(addGame);
    (window.todasAsPartidasParaBusca || []).forEach((ev: any) => {
      const st = ev?.status?.type?.state;
      if (st === 'post') return;
      const h = ev?.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'home');
      const a = ev?.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'away');
      if (!h || !a) return;
      addGame({
        league: ev.leagueName || 'Futebol',
        time: ev.horaInicio || '',
        utcTime: ev.date || undefined,
        status: st === 'in' ? 'AO VIVO' : 'HOJE',
        isLive: st === 'in',
        isFinished: false,
        homeName: h.team?.displayName || '',
        awayName: a.team?.displayName || '',
        homeLogo: h.team?.logo || '',
        awayLogo: a.team?.logo || '',
        ondeAssistir: ''
      });
    });
    return out;
  }

  function getMatchMinutesRemaining(g: any): number | null {
    if (!g || g.isLive || g.isIntervalo || g.isFinished || g.status === 'AO VIVO' || g.status === 'live' || g.status === 'ENCERRADO') return null;
    const nowMs = getSyncedScheduleNowMs();
    if (g.utcTime) {
      const ms = new Date(g.utcTime).getTime();
      if (!isNaN(ms)) {
        const diffMs = ms - nowMs;
        return Math.ceil(diffMs / 60000);
      }
    }
    if (g.ts && !isNaN(Number(g.ts))) {
      const diffMs = Number(g.ts) * 1000 - nowMs;
      return Math.ceil(diffMs / 60000);
    }
    if (g.time) {
      const cl = String(g.time).replace(/[^0-9:]/g, '').split(':');
      if (cl.length === 2) {
        const gMins = parseInt(cl[0], 10) * 60 + parseInt(cl[1], 10);
        if (!isNaN(gMins)) {
          let diffMins = gMins - getSaoPauloNowMinutes();
          if (diffMins < -720) diffMins += 1440;
          if (diffMins > 720) diffMins -= 1440;
          return diffMins;
        }
      }
    }
    return null;
  }

  function formatMatchStartTimeSaoPaulo(g: any): string {
    if (g?.time && /^\d{1,2}:\d{2}/.test(String(g.time).trim())) {
      return String(g.time).trim().slice(0, 5);
    }
    if (g?.utcTime) {
      const dt = new Date(g.utcTime);
      if (!isNaN(dt.getTime())) {
        try {
          return new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }).format(dt);
        } catch {}
      }
    }
    if (g?.ts && !isNaN(Number(g.ts))) {
      const dt = new Date(Number(g.ts) * 1000);
      if (!isNaN(dt.getTime())) {
        try {
          return new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }).format(dt);
        } catch {}
      }
    }
    return '';
  }

  function buildFiveMinuteCountdownItemHtml(g: any, diffMins: number, crestsOnly: boolean = false): string {
    const hLogo = resolveTeamLogo(g.homeName, g.homeLogo) || getFallbackShieldSvg(g.homeName);
    const aLogo = resolveTeamLogo(g.awayName, g.awayLogo) || getFallbackShieldSvg(g.awayName);
    const hEsc = escapeTickerText(g.homeName);
    const aEsc = escapeTickerText(g.awayName);
    const leagueEsc = escapeTickerText(g.league || 'FUTEBOL');
    if (crestsOnly) {
      return `<div class="ticker-item ticker-keep-markup jogos-5min-item" style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; text-align:center; width:100%;">` +
        `<span style="color:#ffffff; font-weight:900; font-size:11px; text-transform:uppercase; letter-spacing:0.4px;">${leagueEsc}</span>` +
        `<div style="display:flex; align-items:center; justify-content:center; gap:14px;">` +
          `<img class="ticker-team-shield" data-team="${hEsc}" src="${hLogo}" alt="" style="width:34px; height:34px; border-radius:50%; background:#ffffff; padding:2px; object-fit:contain;" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" />` +
          `<strong style="color:#ffffff; font-weight:900; font-size:15px;">x</strong>` +
          `<img class="ticker-team-shield" data-team="${aEsc}" src="${aLogo}" alt="" style="width:34px; height:34px; border-radius:50%; background:#ffffff; padding:2px; object-fit:contain;" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" />` +
        `</div>` +
      `</div>`;
    }
    const horaJogo = formatMatchStartTimeSaoPaulo(g) || g.time || 'HOJE';
    const horaText = `ÀS ${escapeTickerText(horaJogo)}`;
    const showTimeBadge = diffMins !== 0;
    const canalPart = g.ondeAssistir
      ? `<div style="color:#67e8f9; font-weight:800; font-size:11px; text-align:center;">Onde assistir: <span style="color:#ffffff;">${escapeTickerText(g.ondeAssistir)}</span></div>`
      : '';
    return `<div class="ticker-item ticker-keep-markup jogos-5min-item" style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; text-align:center; width:100%;">` +
      `<div style="display:flex; flex-direction:column; align-items:center; gap:3px;">` +
        `<span style="color:#ffdf00; font-weight:900; font-size:11px; text-transform:uppercase; letter-spacing:0.3px;">${leagueEsc}</span>` +
        (showTimeBadge ? `<span style="background:rgba(255,215,0,0.2); color:var(--yellow); font-weight:900; font-size:11px; padding:2px 10px; border-radius:99px; text-transform:uppercase; border:1px solid rgba(255,215,0,0.35);">${horaText}</span>` : '') +
      `</div>` +
      `<div style="display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:8px; margin-top:2px;">` +
        `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-team-shield" data-team="${hEsc}" src="${hLogo}" alt="" style="width:24px; height:24px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" /><strong style="color:#ffffff; font-size:12.5px;">${hEsc}</strong></span>` +
        `<strong style="color:var(--yellow); font-weight:900; font-size:13px;">x</strong>` +
        `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-team-shield" data-team="${aEsc}" src="${aLogo}" alt="" style="width:24px; height:24px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" /><strong style="color:#ffffff; font-size:12.5px;">${aEsc}</strong></span>` +
      `</div>` +
      canalPart +
    `</div>`;
  }

  function getNextValidTickerStateItems() {
    let attempts = 0;
    while (attempts < tickerStatesSequence.length) {
      const state = tickerStatesSequence[tickerSequenceIndex];
      tickerSequenceIndex = (tickerSequenceIndex + 1) % tickerStatesSequence.length;
      if (!doesTickerStateMatchFilter(state, activeTickerTopicFilter)) {
        attempts++;
        continue;
      }
      let label = "";
      let className = "";
      let items: string[] = [];

      switch (state) {
        case 'saudacao': {
          const agoraSaudacao = new Date();
          const horaBrasiliaNum = parseInt(
            new Intl.DateTimeFormat('pt-BR', {
              timeZone: 'America/Sao_Paulo',
              hour: '2-digit',
              hour12: false
            }).format(agoraSaudacao),
            10
          );
          const hora = isNaN(horaBrasiliaNum) ? agoraSaudacao.getHours() : horaBrasiliaNum;
          let saudacaoPeriodo = "BOM DIA!";
          let desejoPeriodo = "Desejamos a você um excelente dia na companhia da Rádio Brasil Líder FM!";
          if (hora >= 0 && hora < 5) {
            saudacaoPeriodo = "BOA MADRUGADA!";
            desejoPeriodo = "Boa madrugada! Seguimos ao vivo 24 horas na Rádio Brasil Líder FM!";
          } else if (hora >= 5 && hora < 12) {
            saudacaoPeriodo = "BOM DIA!";
            desejoPeriodo = "Bom dia! Comece a manhã com os maiores sucessos na Rádio Brasil Líder FM!";
          } else if (hora >= 12 && hora < 18) {
            saudacaoPeriodo = "BOA TARDE!";
            desejoPeriodo = "Boa tarde! Aproveite a melhor programação ao vivo na Rádio Brasil Líder FM!";
          } else {
            saudacaoPeriodo = "BOA NOITE!";
            desejoPeriodo = "Boa noite! Curta grandes sucessos e muita música boa na Rádio Brasil Líder FM!";
          }

          label = saudacaoPeriodo;
          className = "ticker-label lbl-data";

          const dataHojeFmt = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric'
          }).format(agoraSaudacao);
          const horaFmt = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }).format(agoraSaudacao);
          const progNoAr = GRADE_PROGRAMACAO_HORARIOS.find(p => hora >= p.startHour && hora < p.endHour) || GRADE_PROGRAMACAO_HORARIOS[0];
          const progDisplay = cleanProgramName(currentProgramName && currentProgramName !== 'Brasil Líder FM' ? currentProgramName : progNoAr.nome);

          const infoPool: string[] = [
            `${desejoPeriodo} Hoje é <strong style="color:var(--yellow);">${dataHojeFmt}</strong> • Brasília: <strong style="color:var(--green-glow);">${horaFmt}</strong> • No ar: <strong style="color:#ffffff;">${escapeDailyHtml(progDisplay)}</strong>.`,
            `Desejamos a todos os nossos ouvintes um <strong style="color:var(--yellow);">Feliz Natal</strong> e um próspero <strong style="color:var(--green-glow);">Ano Novo de 2027</strong> com muita paz, saúde, música boa e bênçãos!`,
            `Rádio Brasil Líder FM 24 horas no ar com os maiores sucessos, notícias em tempo real, previsão do tempo e futebol ao vivo — curta nossas músicas e compartilhe a rádio com os seus amigos e familiares!`,
            `Está gostando da nossa programação? Curta as músicas no player, envie seu pedido e compartilhe a Rádio Brasil Líder FM com seus amigos e familiares!`
          ];

          const infoSelecionada = infoPool[currentSaudacaoInfoIdx % infoPool.length];
          currentSaudacaoInfoIdx = (currentSaudacaoInfoIdx + 1) % infoPool.length;
          items = [
            `<div class="ticker-item"><span style="color:#ffffff; font-weight:700;">${infoSelecionada}</span></div>`
          ];
          break;
        }
        case 'intervalo_radio': {
          if (radioInInterval) {
            label = "INTERVALO";
            className = "ticker-label lbl-intervalo";
            items = [buildIntervalLetreiroItemHtml()];
          }
          break;
        }
        case 'no_ar':
        case 'tocou_as': {
          const trackItem = getNextHistoricoTocouAs();
          if (!trackItem) {
            // Regra do Usuário: se acabou de abrir o site e ainda não tocou músicas anteriores, exibe a música que está no ar agora
            label = "NO AR"; className = "ticker-label lbl-data";
            const curReal = getMusicaECantorAtualReal();
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:8px;">NO AR AGORA:</strong> <strong style="color:#ffffff;">${curReal.cantor}</strong> <span style="color:rgba(255,255,255,0.4); margin:0 6px;">—</span> <span style="color:#00ff88; font-weight:800;">${curReal.musica}</span></div>`
            ];
          } else {
            label = "TOCOU ÀS"; className = "ticker-label lbl-data";
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:8px;">ÀS ${trackItem.hora}:</strong> <strong style="color:#ffffff;">${trackItem.cantor}</strong> <span style="color:rgba(255,255,255,0.4); margin:0 6px;">—</span> <span style="color:#00ff88; font-weight:800;">${trackItem.musica}</span></div>`
            ];
          }
          break;
        }
        case 'programacao_tv_emissoras': {
          // Regra do Usuário: exibir Globo e todas as outras emissoras (Record, SBT, Band, SporTV, ESPN, TV Cultura, RedeTV!) sem repetir o nome
          label = "NA TV AGORA"; className = "ticker-label lbl-tv";
          const chList = (mitvChannelsList && mitvChannelsList.length > 0) ? mitvChannelsList : DEFAULT_MITV_CHANNELS;

          const defaultChannelPrograms: Record<string, any[]> = {
            'globo': [
              { time: '09:30', title: 'Encontro com Patrícia Poeta', synopsis: 'Informação, variedades e atrações musicais com convidados especiais.' },
              { time: '10:35', title: 'Mais Você', synopsis: 'Culinária, bem-estar e reportagens com Ana Maria Braga.' }
            ],
            'record': [
              { time: '10:00', title: 'Hoje em Dia', synopsis: 'Prestação de serviço, notícias das celebridades e informação matinal.' },
              { time: '11:50', title: 'Balanço Geral SP', synopsis: 'Jornalismo comunitário ao vivo com Reinaldo Gottino e A Hora da Venenosa.' }
            ],
            'sbt': [
              { time: '08:30', title: 'Primeiro Impacto', synopsis: 'Reportagens investigativas, trânsito e notícias urgentes do dia.' },
              { time: '11:15', title: 'Chega Mais', synopsis: 'Dicas de saúde, bem-estar e variedades ao vivo.' }
            ],
            'band': [
              { time: '11:00', title: 'Jogo Aberto', synopsis: 'Debates esportivos com Renata Fan e a resenha dos clubes.' },
              { time: '13:00', title: 'Os Donos da Bola', synopsis: 'Comentários e análises do Craque Neto sobre o futebol brasileiro.' }
            ],
            'sportv': [
              { time: '12:00', title: 'Seleção SporTV', synopsis: 'Mesa redonda sobre a rodada e análises táticas detalhadas.' },
              { time: '14:00', title: 'Redação SporTV', synopsis: 'Debate esportivo e manchetes dos jornais do mundo.' }
            ],
            'espn': [
              { time: '13:00', title: 'Futebol 360', synopsis: 'Gols da rodada internacional e novidades das grandes ligas.' },
              { time: '15:30', title: 'ESPN FC', synopsis: 'Debates sobre Champions League e Copa Libertadores.' }
            ],
            'cultura': [
              { time: '11:30', title: 'Jornal da Tarde', synopsis: 'Reportagens sobre cidadania, economia e cultura brasileira.' },
              { time: '12:30', title: 'Quintal da Cultura', synopsis: 'Histórias educativas e atrações para toda a família.' }
            ],
            'redetv': [
              { time: '09:00', title: 'Manhã com Você', synopsis: 'Entrevistas, gastronomia, música e prestação de serviço.' },
              { time: '11:30', title: 'A Tarde É Sua', synopsis: 'Bastidores da TV e mundo artístico com Sonia Abrão.' }
            ]
          };

          const buildChannelSegment = (channel: any) => {
            const chNorm = (channel?.name || '').toLowerCase();
            let matchedDefault = defaultChannelPrograms['globo'];
            for (const k of Object.keys(defaultChannelPrograms)) {
              if (chNorm.includes(k)) {
                matchedDefault = defaultChannelPrograms[k];
                break;
              }
            }
            const ongoingProg = channel.programs?.find((p: any) => p.isOngoing) || channel.programs?.[0] || matchedDefault[0];
            const ongoingIdx = channel.programs ? channel.programs.indexOf(ongoingProg) : 0;
            const nextProg = channel.programs?.[ongoingIdx + 1] || channel.programs?.[1] || matchedDefault[1];
            const symbolHtml = renderEmissoraSymbol(channel.name, channel.logo);
            return (
              `${symbolHtml}` +
              `<strong style="color:#ffffff; font-weight:800; font-size:12.5px;">${ongoingProg.title}</strong>` +
              (ongoingProg.synopsis ? `<span style="color:#e2e8f0; font-weight:600; font-size:12px;">— ${ongoingProg.synopsis}</span>` : '') +
              `<span style="background:rgba(255,255,255,0.18); color:var(--yellow); font-weight:900; padding:2px 7px; border-radius:4px; font-size:11px;">${ongoingProg.time || 'AO VIVO'}</span>` +
              `<span style="color:rgba(255,255,255,0.4); margin:0 6px;">•</span>` +
              `<span style="background:rgba(255,215,0,0.18); color:var(--yellow); font-weight:900; padding:2px 7px; border-radius:4px; font-size:10.5px;">A SEGUIR:</span>` +
              `<strong style="color:#38bdf8; font-weight:800; font-size:12.5px;">${nextProg.title}</strong>` +
              `<span style="background:rgba(255,255,255,0.18); color:var(--yellow); font-weight:900; padding:2px 7px; border-radius:4px; font-size:11px;">${nextProg.time || ''}</span>`
            );
          };

          const idx1 = currentTvChannelGuideIndex % chList.length;
          const idx2 = (currentTvChannelGuideIndex + 1) % chList.length;
          currentTvChannelGuideIndex = (currentTvChannelGuideIndex + 2) % chList.length;

          const ch1 = chList[idx1];
          const ch2 = chList.length > 1 ? chList[idx2] : null;
          const seg1 = buildChannelSegment(ch1);
          const seg2 = ch2 ? `<span style="color:var(--yellow); font-weight:900; margin:0 12px;">|</span>` + buildChannelSegment(ch2) : '';

          items = [
            `<div class="ticker-item tv-program-ticker-item" style="display:inline-flex; align-items:center; gap:8px;">${seg1}${seg2}</div>`
          ];
          break;
        }
        case 'amomeupet': {
          label = "AMO MEU PET"; className = "ticker-label lbl-data";
          if (amomeupetNewsList.length > 0) {
            const petNews = amomeupetNewsList[currentAmomeupetIndex % amomeupetNewsList.length];
            currentAmomeupetIndex = (currentAmomeupetIndex + 1) % amomeupetNewsList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${petNews.title}</strong></div>`
            ];
          }
          break;
        }
        case 'petlove_bemestar': {
          label = "MUNDO PET"; className = "ticker-label";
          if (petloveNewsList && petloveNewsList.length > 0) {
            const pItem = petloveNewsList[currentPetloveIndex % petloveNewsList.length];
            currentPetloveIndex = (currentPetloveIndex + 1) % petloveNewsList.length;
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow);">${pItem.titulo} —</strong> <span style="color:#ffffff; font-weight:600;">${pItem.dica}</span></div>`
            ];
          }
          break;
        }
        case 'desenhos_retro': {
          label = "DESENHOS ANTIGOS"; className = "ticker-label lbl-data";
          const desList = (segredosDesenhosList && segredosDesenhosList.length > 0)
            ? segredosDesenhosList
            : CLASSICOS_DESENHOS_DATA;
          if (desList && desList.length > 0) {
            const itemDes: any = desList[currentDesenhoRetroIndex % desList.length];
            currentDesenhoRetroIndex = (currentDesenhoRetroIndex + 1) % desList.length;
            const rawCoverUrl = itemDes.imagem || itemDes.capa || '';
            const resolvedCoverUrl = rawCoverUrl.startsWith('http')
              ? resolvePosterDisplayUrl(rawCoverUrl, itemDes.titulo || '', 'Desenho')
              : rawCoverUrl;
            const capaImgHtml = resolvedCoverUrl
              ? `<img src="${resolvedCoverUrl}" data-orig-src="${escapeTickerText(rawCoverUrl)}" data-poster-title="${escapeTickerText(itemDes.titulo || '')}" data-poster-cat="Desenho" alt="" class="ticker-cartoon-cover" style="width:24px; height:28px; border-radius:4px; object-fit:cover; vertical-align:middle; display:inline-block;" onerror="window.handlePosterImgError && window.handlePosterImgError(this)" />`
              : '';
            const anoSuffix = itemDes.ano ? ` (${itemDes.ano})` : '';
            const studioSuffix = itemDes.estudio ? ` — ${itemDes.estudio}` : '';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-cartoon-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                capaImgHtml +
                `<strong style="color:var(--yellow); font-weight:900;">${itemDes.titulo}${anoSuffix}${studioSuffix}:</strong> ` +
                `<span style="color:#ffffff; font-weight:600;">${itemDes.descricao || ''}</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'programacao_horario': {
          label = "PROGRAMAÇÃO"; className = "ticker-label lbl-data";
          let currentHour = new Date().getHours();
          try {
            currentHour = parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()), 10) % 24;
          } catch {}
          const progAtual = GRADE_PROGRAMACAO_HORARIOS.find(p => currentHour >= p.startHour && currentHour < p.endHour) || GRADE_PROGRAMACAO_HORARIOS[0];
          const nextIdx = (GRADE_PROGRAMACAO_HORARIOS.indexOf(progAtual) + 1) % GRADE_PROGRAMACAO_HORARIOS.length;
          const progProximo = GRADE_PROGRAMACAO_HORARIOS[nextIdx];
          items = [
            `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:8px;">NO AR AGORA (${progAtual.horaTexto}):</strong> <strong style="color:#ffffff;">${progAtual.nome}</strong> <span style="color:var(--green-glow); font-weight:700;">com ${progAtual.locutor}</span> — <span style="color:#ffffff; font-weight:600;">${progAtual.descricao}</span> <span style="color:rgba(255,255,255,0.4); margin:0 8px;">•</span> <span style="color:var(--yellow); font-weight:800;">A Seguir (${progProximo.horaTexto}): ${progProximo.nome}</span></div>`
          ];
          break;
        }
        case 'top3_musicas': {
          label = "TOP 3 LÍDER"; className = "ticker-label lbl-data";
          if (musicasTop3 && musicasTop3.length >= 3) {
            const sortedTop3 = [...musicasTop3].sort((a, b) => b.votes - a.votes);
            const t1 = sortedTop3[0];
            const t2 = sortedTop3[1];
            const t3 = sortedTop3[2];
            items = [
              `<div class="ticker-item"><span style="background:rgba(255,215,0,0.25); color:#ffd700; font-weight:900; padding:2px 7px; border-radius:4px; font-size:11px; margin-right:5px;">1º LUGAR:</span> <strong style="color:#ffffff;">${t1.artist} - ${t1.name}</strong> <span style="color:var(--yellow); font-size:11.5px; font-weight:700;">(${t1.votes} votos)</span> <span style="color:rgba(255,255,255,0.4); margin:0 8px;">•</span> <span style="background:rgba(226,232,240,0.2); color:#e2e8f0; font-weight:900; padding:2px 7px; border-radius:4px; font-size:11px; margin-right:5px;">2º LUGAR:</span> <strong style="color:#ffffff;">${t2.artist} - ${t2.name}</strong> <span style="color:var(--yellow); font-size:11.5px; font-weight:700;">(${t2.votes} votos)</span> <span style="color:rgba(255,255,255,0.4); margin:0 8px;">•</span> <span style="background:rgba(205,127,50,0.2); color:#cd7f32; font-weight:900; padding:2px 7px; border-radius:4px; font-size:11px; margin-right:5px;">3º LUGAR:</span> <strong style="color:#ffffff;">${t3.artist} - ${t3.name}</strong> <span style="color:var(--yellow); font-size:11.5px; font-weight:700;">(${t3.votes} votos)</span></div>`
            ];
          }
          break;
        }
        case 'redecanais_destaque': {
          label = "CINEMA & SÉRIES"; className = "ticker-label lbl-data";
          const destaque = getLiveRedeCanaisDestaqueAtual(true);
          const proxiedPoster = resolvePosterDisplayUrl(destaque.poster || '', destaque.titulo, destaque.categoriaLabel);
          const escPosterTitle = (destaque.titulo || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
          const escPosterCat = (destaque.categoriaLabel || '').replace(/'/g, "\\'");
          const escRawPoster = (destaque.poster || '').replace(/'/g, "\\'");
          items = [
            `<div class="ticker-item" style="display:inline-flex; align-items:center; gap:8px;">` +
            `<img src="${proxiedPoster}" referrerpolicy="no-referrer" alt="${escapeTickerText(destaque.titulo)}" class="ticker-redecanais-cover" style="width:24px; height:34px; object-fit:cover; border-radius:4px; border:1px solid #ffd700; vertical-align:middle; display:inline-block; margin-right:4px;" onerror="window.handlePosterImgError && window.handlePosterImgError(this, '${escPosterTitle}', '${escPosterCat}', '${escRawPoster}');" />` +
            `<span style="background:linear-gradient(135deg, #009c3b, #002776); color:#ffd700; font-weight:900; padding:2px 8px; border-radius:4px; font-size:11px; text-transform:uppercase; letter-spacing:0.5px;">PARA HOJE INDICAMOS ESSE GRANDE SUCESSO:</span> ` +
            `<strong style="color:#ffffff; font-size:13px;">${escapeTickerText(destaque.titulo.toUpperCase())}</strong> ` +
            `<span style="background:${destaque.categoriaCor}; color:#ffffff; font-weight:800; font-size:10px; padding:2px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(destaque.categoriaLabel)}</span> ` +
            `<span style="color:#e2e8f0; font-weight:600; font-size:12.5px;">— ${escapeTickerText(destaque.sinopse)}</span> ` +
            `<a href="${destaque.url}" target="_blank" rel="noopener noreferrer" style="color:var(--yellow); font-weight:700; text-decoration:underline; margin-left:4px;">[RedeCanais]</a>` +
            `</div>`
          ];
          break;
        }
        case 'brasil61_noticias': {
          label = "BRASIL 61"; className = "ticker-label";
          if (brasil61NewsList.length > 0) {
            const b61 = brasil61NewsList[currentBrasil61Index % brasil61NewsList.length];
            currentBrasil61Index = (currentBrasil61Index + 1) % brasil61NewsList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${b61.title}</strong></div>`
            ];
          }
          break;
        }
        case 'ebc_noticias': {
          label = "AGÊNCIA BRASIL"; className = "ticker-label";
          if (ebcNewsList.length > 0) {
            const ebcItem = ebcNewsList[currentEbcIndex % ebcNewsList.length];
            currentEbcIndex = (currentEbcIndex + 1) % ebcNewsList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${ebcItem.title}</strong></div>`
            ];
          }
          break;
        }
        case 'radiogov_noticias': {
          label = "RÁDIO GOV EBC"; className = "ticker-label";
          if (radiogovNewsList && radiogovNewsList.length > 0) {
            const rgItem = radiogovNewsList[currentRadioGovIndex % radiogovNewsList.length];
            currentRadioGovIndex = (currentRadioGovIndex + 1) % radiogovNewsList.length;
            const rgText = typeof rgItem === 'string' ? rgItem : (rgItem.title || '');
            if (rgText) {
              items = [
                `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${rgText}</strong></div>`
              ];
            }
          }
          break;
        }
        case 'autoesporte_noticias': {
          label = "CARROS & MOTOS"; className = "ticker-label";
          if (autoesporteNewsList.length > 0) {
            const autoItem = autoesporteNewsList[currentAutoesporteIndex % autoesporteNewsList.length];
            currentAutoesporteIndex = (currentAutoesporteIndex + 1) % autoesporteNewsList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${autoItem.title}</strong></div>`
            ];
          }
          break;
        }
        case 'radio2_noticias': {
          label = "RÁDIO 2 NOTÍCIAS"; className = "ticker-label";
          if (radio2NewsList.length > 0) {
            const r2Item = radio2NewsList[currentRadio2Index % radio2NewsList.length];
            currentRadio2Index = (currentRadio2Index + 1) % radio2NewsList.length;
            items = [
              `<div class="ticker-item"><span style="color:#ffffff; font-weight:700;">${r2Item.title}</span></div>`
            ];
          }
          break;
        }
        case 'clickbus_promocoes': {
          label = "CLICKBUS"; className = "ticker-label lbl-data";
          const cbList = (clickbusPromosList && clickbusPromosList.length > 0) ? clickbusPromosList : CLICKBUS_PROMOCOES_DATA;
          if (cbList && cbList.length > 0) {
            const cb = cbList[currentClickbusIndex % cbList.length];
            currentClickbusIndex = (currentClickbusIndex + 1) % cbList.length;
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow);">${escapeTickerText(cb.trecho)} — ${escapeTickerText(cb.preco)}</strong> <span style="color:#ffffff; font-weight:600;">(${escapeTickerText(cb.viacao)}) — Passagens promocionais saindo de São Paulo na ClickBus!</span></div>`
            ];
          }
          break;
        }
        case 'etiqueta_social': {
          label = "BOA CONVIVÊNCIA"; className = "ticker-label lbl-data";
          if (ETIQUETA_SOCIAL_DATA.length > 0) {
            const etiquetaItem = ETIQUETA_SOCIAL_DATA[currentEtiquetaIndex % ETIQUETA_SOCIAL_DATA.length];
            currentEtiquetaIndex = (currentEtiquetaIndex + 1) % ETIQUETA_SOCIAL_DATA.length;
            items = [
              `<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">${etiquetaItem}</span></div>`
            ];
          }
          break;
        }
        case 'gospel_news':
          label = "NOTÍCIAS GOSPEL"; className = "ticker-label";
          if (gospelNewsPool.length > 0) {
            items = [gospelNewsPool[currentGospelNewsIndex % gospelNewsPool.length]];
            currentGospelNewsIndex++;
          }
          break;
        case 'devocional':
          label = "DEVOCIONAL"; className = "ticker-label lbl-data";
          if (devocionalDoDia) {
            const cleanTitle = (devocionalDoDia.title || '')
              .replace(/^(?:DEVOCIONAL\s+DO\s+DIA|PRESENTE\s+DI[ÁA]RIO(?:\s*\([^)]*\))?)\s*[-—:]*\s*/i, '')
              .trim();
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:8px;">${cleanTitle || devocionalDoDia.title}:</strong> <span style="color:#ffffff; font-weight:700;">${devocionalDoDia.verse}</span> <span style="color:rgba(255,255,255,0.85); margin-left:6px; font-weight:600;">${devocionalDoDia.reflection}</span></div>`
            ];
          }
          break;
        case 'fotmob_news':
          label = "FUTEBOL"; className = "ticker-label lbl-placar";
          if (fotmobNewsList.length > 0) {
            const noticia = fotmobNewsList[fotmobNewsIndex % fotmobNewsList.length];
            fotmobNewsIndex = (fotmobNewsIndex + 1) % fotmobNewsList.length;
            const tituloFotmob = noticia.title || noticia.lead || '';
            items = [
              `<div class="ticker-item"><span class="portal-badge-fotmob" style="background:#009c3b; color:#fff; font-weight:900; padding:2px 7px; border-radius:4px; font-size:10px; margin-right:6px;">FUTEBOL</span> <span style="color:#ffffff; font-weight:600;">${tituloFotmob}</span></div>`
            ];
          }
          break;
        case 'estacao_ano': {
          label = "ESTAÇÃO DO ANO"; className = "ticker-label lbl-clima";
          const seasonInfo = getBrazilSeasonLedInfo();
          const sName = seasonInfo.seasonName;
          let seasonSvg = '';
          if (sName === 'VERÃO') {
            seasonSvg = '<svg class="ticker-season-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#ffd700" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="12" r="4" fill="#ffd700"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
          } else if (sName === 'OUTONO') {
            seasonSvg = '<svg class="ticker-season-icon" viewBox="0 0 24 24" width="18" height="18" fill="#fb923c" stroke="#fed7aa" stroke-width="1.5" style="flex-shrink:0;"><path d="M12 2c2 3 6 4 6 9a6 6 0 1 1-12 0c0-5 4-6 6-9z"/><path d="M12 22V10" stroke="#7c2d12" stroke-width="1.8"/></svg>';
          } else if (sName === 'INVERNO') {
            seasonSvg = '<svg class="ticker-season-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" style="flex-shrink:0;"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>';
          } else {
            seasonSvg = '<svg class="ticker-season-icon" viewBox="0 0 24 24" width="18" height="18" fill="#f472b6" stroke="#fde047" stroke-width="1.4" style="flex-shrink:0;"><circle cx="12" cy="6.5" r="3"/><circle cx="17.2" cy="10.5" r="3"/><circle cx="15.2" cy="16.5" r="3"/><circle cx="8.8" cy="16.5" r="3"/><circle cx="6.8" cy="10.5" r="3"/><circle cx="12" cy="12" r="2.6" fill="#ffd700"/></svg>';
          }
          items = [
            `<div class="ticker-item ticker-keep-markup ticker-season-item" style="display:inline-flex; align-items:center; gap:8px;">` +
              seasonSvg +
              `<strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(sName)}:</strong>` +
              `<span style="color:#ffffff; font-weight:700;">${escapeTickerText(seasonInfo.phrase)}</span>` +
            `</div>`
          ];
          break;
        }
        case 'saude': {
          label = "SAÚDE"; className = "ticker-label lbl-clima";
          if (SAUDE_PREVENCAO_EXERCICIOS.length > 0) {
            let saudeItem = SAUDE_PREVENCAO_EXERCICIOS[currentSaudeIndex % SAUDE_PREVENCAO_EXERCICIOS.length];
            currentSaudeIndex = (currentSaudeIndex + 1) % SAUDE_PREVENCAO_EXERCICIOS.length;
            saudeItem = saudeItem.replace(/^(?:SA[ÚU]DE\s*&\s*BEM[- ]ESTAR|PREVEN[ÇC][ÃA]O\s*&\s*SA[ÚU]DE)\s*:\s*/i, '').trim();
            items = [
              `<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">${saudeItem}</span></div>`
            ];
          }
          break;
        }
        case 'moda': {
          label = "MODA"; className = "ticker-label lbl-data";
          if (ESTILO_E_MODA.length > 0) {
            // Atualiza todo dia com base no dia do ano (evitando ficar preso no mesmo texto)
            const dailyModaIdx = (getDayOfYear() + 1) % ESTILO_E_MODA.length;
            let modaItem = ESTILO_E_MODA[dailyModaIdx];
            modaItem = modaItem.replace(/^MODA\s*&\s*ESTILO:\s*/i, '').trim();
            items = [
              `<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">${modaItem}</span></div>`
            ];
          }
          break;
        }
        case 'vendas': {
          label = "VENDAS"; className = "ticker-label lbl-data";
          if (PRODUTOS_VENDAS_DATA.length > 0) {
            const prod = PRODUTOS_VENDAS_DATA[currentVendasIndex % PRODUTOS_VENDAS_DATA.length];
            currentVendasIndex = (currentVendasIndex + 1) % PRODUTOS_VENDAS_DATA.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff;">${prod.nome}</strong> — <span style="color:var(--green-glow); font-weight:900; margin-right:6px;">${prod.precoPor}</span> <span style="color:#ffffff; font-weight:600;">(${prod.descontoBadge}) — ${prod.descricao}. Adquira agora pelo WhatsApp oficial!</span></div>`
            ];
          }
          break;
        }
        case 'oferta_atacadao': {
          const fallbackPromoImg = 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=400&q=80';
          const advanceFromAtacadao = () =>
            gigaOfertasList.length > 0 ? 'giga'
            : (friboiMaisList.length > 0 ? 'friboi'
            : (sadiaProdutosList.length > 0 ? 'sadia'
            : (perdigaoProdutosList.length > 0 ? 'perdigao' : 'atacadao')));

          if (offersCycleStage === 'giga' && gigaOfertasList.length > 0) {
            label = "GIGA ATACADO"; className = "ticker-label lbl-placar";
            const gItem = gigaOfertasList[currentGigaOfertasIdx % gigaOfertasList.length];
            const nextIdx = (currentGigaOfertasIdx + 1) % gigaOfertasList.length;
            currentGigaOfertasIdx = nextIdx;
            if (nextIdx === 0) {
              offersCycleStage = friboiMaisList.length > 0 ? 'friboi' : (sadiaProdutosList.length > 0 ? 'sadia' : (perdigaoProdutosList.length > 0 ? 'perdigao' : 'atacadao'));
            }
            const rawGigaImg = gItem.imagem && !gItem.imagem.endsWith('.vc/') ? gItem.imagem : '';
            const imgSrc = rawGigaImg
              ? (rawGigaImg.startsWith('http') ? `/api/image-proxy?url=${encodeURIComponent(rawGigaImg)}` : rawGigaImg)
              : fallbackPromoImg;
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0; vertical-align:middle;">` +
                  `<img src="${imgSrc}" alt="${escapeTickerText(gItem.nome)}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:contain; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackPromoImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${escapeTickerText(gItem.nome)}:</strong> ` +
                `<span style="color:var(--green-glow); font-weight:900; margin:0 4px;">${escapeTickerText(gItem.precoPor)}</span>` +
                (gItem.precoDe && gItem.precoDe !== gItem.precoPor ? `<span style="color:#cbd5e1; font-size:11.5px;">(De: ${escapeTickerText(gItem.precoDe)})</span> ` : '') +
                `<span style="color:#fde047; font-weight:700;">• Oferta Giga Atacado!</span>` +
              `</div>`
            ];
            break;
          }
          if (offersCycleStage === 'friboi' && friboiMaisList.length > 0) {
            label = "AÇOUGUE FRIBOI+"; className = "ticker-label lbl-placar";
            const fItem = friboiMaisList[currentFriboiMaisIdx % friboiMaisList.length];
            const nextIdx = (currentFriboiMaisIdx + 1) % friboiMaisList.length;
            currentFriboiMaisIdx = nextIdx;
            if (nextIdx === 0) {
              offersCycleStage = sadiaProdutosList.length > 0 ? 'sadia' : (perdigaoProdutosList.length > 0 ? 'perdigao' : 'atacadao');
            }
            const imgSrc = fItem.imagem
              ? (fItem.imagem.startsWith('http') ? `/api/image-proxy?url=${encodeURIComponent(fItem.imagem)}` : fItem.imagem)
              : fallbackPromoImg;
            const cutName = fItem.nome || fItem.titulo || 'Corte Friboi+';
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0; vertical-align:middle;">` +
                  `<img src="${imgSrc}" alt="${escapeTickerText(cutName)}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:cover; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackPromoImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${escapeTickerText(cutName)}:</strong> ` +
                (fItem.valor ? `<span style="color:var(--green-glow); font-weight:900; margin:0 4px;">${escapeTickerText(fItem.valor)}</span>` : '') +
                `<span style="color:#fde047; font-weight:700;">• Açougue Friboi+</span>` +
              `</div>`
            ];
            break;
          }
          if (offersCycleStage === 'sadia' && sadiaProdutosList.length > 0) {
            label = "PRODUTOS SADIA"; className = "ticker-label lbl-placar";
            const prod = sadiaProdutosList[currentSadiaProdIdx % sadiaProdutosList.length];
            const nextIdx = (currentSadiaProdIdx + 1) % sadiaProdutosList.length;
            currentSadiaProdIdx = nextIdx;
            if (nextIdx === 0) {
              offersCycleStage = perdigaoProdutosList.length > 0 ? 'perdigao' : 'atacadao';
            }
            const imgSrc = prod.imagem ? `/api/image-proxy?url=${encodeURIComponent(prod.imagem)}` : fallbackPromoImg;
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0; vertical-align:middle;">` +
                  `<img src="${imgSrc}" alt="${escapeTickerText(prod.nome)}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:contain; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackPromoImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${escapeTickerText(prod.nome)}:</strong> ` +
                `<span style="color:var(--green-glow); font-weight:900; margin:0 4px;">${escapeTickerText(prod.valor)}</span>` +
                `<span style="color:#fde047; font-weight:700;">• Onde comprar: ${escapeTickerText(prod.ondeComprar)}</span>` +
              `</div>`
            ];
            break;
          }
          if (offersCycleStage === 'perdigao' && perdigaoProdutosList.length > 0) {
            label = "PRODUTOS PERDIGÃO"; className = "ticker-label lbl-placar";
            const prod = perdigaoProdutosList[currentPerdigaoProdIdx % perdigaoProdutosList.length];
            const nextIdx = (currentPerdigaoProdIdx + 1) % perdigaoProdutosList.length;
            currentPerdigaoProdIdx = nextIdx;
            if (nextIdx === 0) {
              offersCycleStage = 'atacadao';
            }
            const imgSrc = prod.imagem ? `/api/image-proxy?url=${encodeURIComponent(prod.imagem)}` : fallbackPromoImg;
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0; vertical-align:middle;">` +
                  `<img src="${imgSrc}" alt="${escapeTickerText(prod.nome)}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:contain; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackPromoImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${escapeTickerText(prod.nome)}:</strong> ` +
                `<span style="color:var(--green-glow); font-weight:900; margin:0 4px;">${escapeTickerText(prod.valor)}</span>` +
                `<span style="color:#fde047; font-weight:700;">• Onde comprar: ${escapeTickerText(prod.ondeComprar)}</span>` +
              `</div>`
            ];
            break;
          }
          label = "OFERTA ATACADÃO"; className = "ticker-label lbl-placar";
          if (ATACADAO_PROMOCOES_DATA.length > 0) {
            const promo = ATACADAO_PROMOCOES_DATA[currentAtacadaoIndex % ATACADAO_PROMOCOES_DATA.length];
            const nextIdx = (currentAtacadaoIndex + 1) % ATACADAO_PROMOCOES_DATA.length;
            currentAtacadaoIndex = nextIdx;
            if (nextIdx === 0) {
              offersCycleStage = advanceFromAtacadao();
            }
            const precoDeTexto = (promo.precoDe && promo.precoDe !== 'undefined' && promo.precoDe !== promo.precoPor) ? ` (De: ${promo.precoDe})` : '';
            const promoImgSrc = promo.imagem || fallbackPromoImg;
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0; vertical-align:middle; margin-right:6px;">` +
                  `<img src="${promoImgSrc}" alt="${promo.nome}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:contain; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackPromoImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${promo.nome}:</strong> ` +
                `<span style="color:var(--green-glow); font-weight:900; margin:0 6px;">${promo.precoPor}</span>` +
                `<span style="color:#ffffff; font-weight:600;">${precoDeTexto}. Oferta imperdível no Atacadão!</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'viagens_promocoes':
          label = "VIAGENS"; className = "ticker-label lbl-data";
          if (viagensPromocoesList.length > 0) {
            const viagem = viagensPromocoesList[currentViagensIndex % viagensPromocoesList.length];
            currentViagensIndex = (currentViagensIndex + 1) % viagensPromocoesList.length;
            const detTexto = viagem.detalhe ? ` — ${viagem.detalhe}` : '';
            items = [
              `<div class="ticker-item"><span style="background:#0284c7; color:#fff; font-weight:900; padding:2px 7px; border-radius:4px; font-size:10.5px; margin-right:6px;">${viagem.tag || viagem.tempoAtras || 'OFERTA'}</span> <strong style="color:#ffffff;">${viagem.titulo}</strong><span style="color:#e2e8f0; font-weight:600;">${detTexto}</span> <span style="color:var(--yellow); font-weight:700; margin-left:6px;">Confira e garanta sua viagem!</span></div>`
            ];
          }
          break;
        case 'estados_brasil': {
          label = "ESTADO DO DIA"; className = "ticker-label lbl-data";
          if (ESTADOS_BRASIL_ALFABETICO.length > 0) {
            const est = ESTADOS_BRASIL_ALFABETICO[currentEstadosIndex % ESTADOS_BRASIL_ALFABETICO.length];
            currentEstadosIndex = (currentEstadosIndex + 1) % ESTADOS_BRASIL_ALFABETICO.length;
            const bandeiraUrl = BANDEIRAS_ESTADOS_BRASIL[est.uf] || `/estados/${est.uf}.png`;
            items = [
              `<div class="ticker-item ticker-escudo-estado" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<img src="${bandeiraUrl}" alt="Bandeira de ${est.nome}" class="ticker-bandeira-img" style="width:26px; height:18px; object-fit:cover; border-radius:3px; vertical-align:middle; display:inline-block; flex-shrink:0; border:1px solid rgba(255,255,255,0.4); box-shadow:0 1px 3px rgba(0,0,0,0.3);" /> ` +
                `<strong style="color:var(--yellow); font-weight:900;">${est.nome} (${est.uf || est.sigla}) — Capital: ${est.capital}</strong> ` +
                `<span style="color:#ffffff; font-weight:600;">— ${est.caracteristicas}</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'generos_musicais': {
          label = "MÚSICA & HISTÓRIA"; className = "ticker-label lbl-data";
          if (GENEROS_MUSICAIS_HISTORIA_DATA.length > 0) {
            const gItem = GENEROS_MUSICAIS_HISTORIA_DATA[currentGenerosIndex % GENEROS_MUSICAIS_HISTORIA_DATA.length];
            currentGenerosIndex = (currentGenerosIndex + 1) % GENEROS_MUSICAIS_HISTORIA_DATA.length;
            items = [
              `<div class="ticker-item"><span style="color:#ffffff; font-weight:600;">${gItem}</span></div>`
            ];
          }
          break;
        }
        case 'podcasts_destaque': {
          label = "COBERTURA NACIONAL"; className = "ticker-label lbl-placar";
          const podItems = (PODCASTS_ITEMS && PODCASTS_ITEMS.length > 0) ? PODCASTS_ITEMS : podcastDataList;
          if (podItems && podItems.length > 0) {
            const podItem = podItems[currentPodTickerIdx % podItems.length];
            currentPodTickerIdx = (currentPodTickerIdx + 1) % podItems.length;
            const catTag = podItem.categoria ? `<span style="background:rgba(255,215,0,0.2); color:var(--yellow); font-weight:900; padding:2px 7px; border-radius:4px; font-size:10.5px; margin-right:6px;">${podItem.categoria}</span>` : '';
            const metaSuffix = [podItem.autor, podItem.duracao].filter(Boolean).join(' • ');
            items = [
              `<div class="ticker-item">${catTag}<strong style="color:#ffffff;">${podItem.titulo}</strong>${metaSuffix ? ` <span style="color:#94a3b8; font-weight:700; margin-left:6px;">(${metaSuffix})</span>` : ''} <span style="color:var(--green-glow); font-weight:700; margin-left:6px;">— Ouça no menu Podcast!</span></div>`
            ];
          }
          break;
        }
        case 'filmes_destaque': {
          label = "CINEMA & SÉRIES"; className = "ticker-label lbl-data";
          const destaque = getLiveRedeCanaisDestaqueAtual(true);
          const proxiedPoster = `/api/image-proxy?url=${encodeURIComponent(destaque.poster || '')}&title=${encodeURIComponent(destaque.titulo)}&cat=${encodeURIComponent(destaque.categoriaLabel)}`;
          const svgFallback = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="120" viewBox="0 0 80 120"><rect width="80" height="120" rx="8" fill="#0f172a"/><text x="40" y="64" font-family="sans-serif" font-size="11" font-weight="bold" fill="#ffd700" text-anchor="middle">${(destaque.titulo || 'TV').slice(0, 10)}</text></svg>`)}`;
          items = [
            `<div class="ticker-item" style="display:inline-flex; align-items:center; gap:8px;">` +
            `<img src="${proxiedPoster}" alt="${escapeTickerText(destaque.titulo)}" class="ticker-redecanais-cover" style="width:24px; height:34px; object-fit:cover; border-radius:4px; border:1px solid #ffd700; vertical-align:middle; display:inline-block; margin-right:4px;" onerror="this.onerror=null; this.src='${svgFallback}';" />` +
            `<span style="background:linear-gradient(135deg, #009c3b, #002776); color:#ffd700; font-weight:900; padding:2px 8px; border-radius:4px; font-size:11px; text-transform:uppercase; letter-spacing:0.5px;">PARA HOJE INDICAMOS ESSE GRANDE SUCESSO:</span> ` +
            `<strong style="color:#ffffff; font-size:13px;">${escapeTickerText(destaque.titulo.toUpperCase())}</strong> ` +
            `<span style="background:${destaque.categoriaCor}; color:#ffffff; font-weight:800; font-size:10px; padding:2px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(destaque.categoriaLabel)}</span> ` +
            `<span style="color:#e2e8f0; font-weight:600; font-size:12.5px;">— ${escapeTickerText(destaque.sinopse)}</span> ` +
            `<a href="${destaque.url}" target="_blank" rel="noopener noreferrer" style="color:var(--yellow); font-weight:700; text-decoration:underline; margin-left:4px;">[RedeCanais]</a>` +
            `</div>`
          ];
          break;
        }
        case 'guia_curiosidade_dia': {
          label = "CURIOSIDADE DO DIA"; className = "ticker-label lbl-info";
          const list = (guiaDosCuriososLive?.curiosidadesDoDia && guiaDosCuriososLive.curiosidadesDoDia.length > 0)
            ? guiaDosCuriososLive.curiosidadesDoDia
            : GUIA_DOS_CURIOSOS_DATA.curiosidadesDoDia;
          if (list && list.length > 0) {
            const cur = list[currentGuiaCuriosidadeIdx % list.length];
            currentGuiaCuriosidadeIdx = (currentGuiaCuriosidadeIdx + 1) % list.length;
            items = [
              `<div class="ticker-item"><span style="color:#38bdf8; font-weight:900; margin-right:6px;">GUIA DOS CURIOSOS:</span> <span style="color:#ffffff; font-weight:600;">${cur}</span></div>`
            ];
          }
          break;
        }
        case 'guia_fatos_dia': {
          label = "FATOS DO DIA"; className = "ticker-label lbl-hora";
          const list = (guiaDosCuriososLive?.fatosDoDia && guiaDosCuriososLive.fatosDoDia.length > 0)
            ? guiaDosCuriososLive.fatosDoDia
            : GUIA_DOS_CURIOSOS_DATA.fatosDoDia;
          if (list && list.length > 0) {
            const rawFt = list[currentGuiaFatosIdx % list.length] || '';
            currentGuiaFatosIdx = (currentGuiaFatosIdx + 1) % list.length;
            const ft = rawFt
              .replace(/^HISTÓRIA\s*&\s*FATOS\s*:?\s*/i, '')
              .replace(/^FATOS\s+HISTÓRICOS\s+DE\s+HOJE\s*:?\s*/i, '')
              .trim();
            items = [
              `<div class="ticker-item"><span style="color:#ffffff; font-weight:700;">${ft}</span></div>`
            ];
          }
          break;
        }
        case 'guia_hoje_dia': {
          label = "HOJE É DIA..."; className = "ticker-label lbl-data";
          const hojeSP = new Date();
          const partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(hojeSP).split('/');
          const chaveHoje = partes.length === 2 ? `${partes[0]}/${partes[1]}` : `${String(hojeSP.getDate()).padStart(2, '0')}/${String(hojeSP.getMonth() + 1).padStart(2, '0')}`;
          const efemHoje = efemeridesData[chaveHoje];
          const liveHoje = guiaDosCuriososLive?.hojeEDia && guiaDosCuriososLive.hojeEDia.length > 0 ? guiaDosCuriososLive.hojeEDia : [];
          const list = liveHoje.length > 0 ? liveHoje : (efemHoje && efemHoje.length > 0 ? efemHoje : [`Hoje (${chaveHoje}) na Rádio Brasil Líder FM`]);
          const hd = list[currentGuiaHojeEDiaIdx % list.length];
          currentGuiaHojeEDiaIdx = (currentGuiaHojeEDiaIdx + 1) % list.length;
          items = [
            `<div class="ticker-item"><span style="color:var(--green-glow); font-weight:900; margin-right:6px;">COMEMORAÇÕES:</span> <span style="color:#ffffff; font-weight:700;">${hd}</span></div>`
          ];
          break;
        }
        case 'guia_abobrinhas': {
          label = "ABOBRINHAS DO DIA"; className = "ticker-label lbl-economia";
          const list = (guiaDosCuriososLive?.abobrinhasDoDia && guiaDosCuriososLive.abobrinhasDoDia.length > 0)
            ? guiaDosCuriososLive.abobrinhasDoDia
            : GUIA_DOS_CURIOSOS_DATA.abobrinhasDoDia;
          if (list && list.length > 0) {
            const ab = list[currentGuiaAbobrinhaIdx % list.length];
            currentGuiaAbobrinhaIdx = (currentGuiaAbobrinhaIdx + 1) % list.length;
            items = [
              `<div class="ticker-item"><span style="color:#fbbf24; font-weight:900; margin-right:6px;">VOCÊ SABIA?</span> <span style="color:#ffffff; font-weight:600;">${ab}</span></div>`
            ];
          }
          break;
        }
        case 'guia_pergunta_curiosa': {
          label = "PERGUNTA CURIOSA"; className = "ticker-label lbl-clima";
          const list = (guiaDosCuriososLive?.perguntasCuriosas && guiaDosCuriososLive.perguntasCuriosas.length > 0)
            ? guiaDosCuriososLive.perguntasCuriosas
            : GUIA_DOS_CURIOSOS_DATA.perguntasCuriosas;
          if (list && list.length > 0) {
            const pq = list[currentGuiaPerguntaIdx % list.length];
            currentGuiaPerguntaIdx = (currentGuiaPerguntaIdx + 1) % list.length;
            items = [
              `<div class="ticker-item"><span style="color:#67e8f9; font-weight:900; margin-right:6px;">RESPOSTA CURIOSA:</span> <span style="color:#ffffff; font-weight:600;">${pq}</span></div>`
            ];
          }
          break;
        }
        case 'guia_aniversarios': {
          label = "ANIVERSÁRIOS"; className = "ticker-label lbl-data";
          const hoje = new Date();
          const partes = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(hoje).split('/');
          const chave = partes.length === 2 ? `${partes[0]}/${partes[1]}` : `${String(hoje.getDate()).padStart(2, '0')}/${String(hoje.getMonth() + 1).padStart(2, '0')}`;
          const list = (aniversariantesData && aniversariantesData[chave]) || GUIA_DOS_CURIOSOS_DATA.aniversarios;
          if (list && list.length > 0) {
            const an = list[currentGuiaNiverIdx % list.length];
            currentGuiaNiverIdx = (currentGuiaNiverIdx + 1) % list.length;
            items = [
              `<div class="ticker-item"><span style="color:var(--yellow); font-weight:900; margin-right:6px;">PARABÉNS HOJE:</span> <strong style="color:#ffffff;">${an}</strong></div>`
            ];
          }
          break;
        }
        case 'fotmob_tv': {
          label = "FUTEBOL NA TV"; className = "ticker-label lbl-placar";
          const sourceTv = (cachedTvGuideList && cachedTvGuideList.length > 0)
            ? cachedTvGuideList
            : (window.todasAsPartidasParaBusca || []).map((ev: any) => {
                const h = ev.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'home');
                const a = ev.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'away');
                const st = ev.status?.type?.state;
                return h && a ? {
                  league: ev.leagueName || 'Futebol',
                  time: ev.horaInicio || '',
                  homeName: h.team?.displayName || '',
                  awayName: a.team?.displayName || '',
                  homeLogo: h.team?.logo || '',
                  awayLogo: a.team?.logo || '',
                  homeScore: parseInt(h.score || '0', 10) || 0,
                  awayScore: parseInt(a.score || '0', 10) || 0,
                  isLive: st === 'in',
                  isFinished: st === 'post',
                  status: st === 'in' ? 'AO VIVO' : (st === 'post' ? 'ENCERRADO' : 'HOJE'),
                  isIntervalo: false
                } : null;
              }).filter(Boolean);

          if (sourceTv && sourceTv.length > 0) {
            const nowMinutes = getSaoPauloNowMinutes();
            const parseTimeToMins = (t: string) => {
              if (!t) return 9999;
              const cl = t.replace(/[^0-9:]/g, '').split(':');
              return cl.length === 2 ? parseInt(cl[0], 10) * 60 + parseInt(cl[1], 10) : 9999;
            };

            let validTvMatches = sourceTv.filter((m: any) => {
              if (m.isFinished || m.status === 'ENCERRADO') return false;
              const isLive = Boolean(m.isLive || m.status === 'AO VIVO' || m.isIntervalo);
              if (!isLive) {
                const mMins = parseTimeToMins(m.time);
                if (mMins >= 0 && mMins < 9999 && nowMinutes > mMins) return false;
              }
              return true;
            });

            if (validTvMatches.length === 0) {
              validTvMatches = sourceTv.slice(0, 12);
            }

            const orderedList = [...validTvMatches].sort((a: any, b: any) => {
              const aLive = Boolean(a.isLive || a.status === 'AO VIVO' || a.isIntervalo);
              const bLive = Boolean(b.isLive || b.status === 'AO VIVO' || b.isIntervalo);
              if (aLive && !bLive) return -1;
              if (!aLive && bLive) return 1;
              return parseTimeToMins(a.time) - parseTimeToMins(b.time);
            });

            const g = orderedList[currentTvGuideIndex % orderedList.length];
            currentTvGuideIndex++;

            const isLiveMatch = Boolean(g.isLive || g.status === 'AO VIVO' || g.isIntervalo);
            const gMins = parseTimeToMins(g.time);
            const gDiff = gMins - nowMinutes;
            let avisoTempoHtml = '';
            if (isLiveMatch) {
              avisoTempoHtml = `<span style="background:#ff1744; color:#ffffff; font-weight:900; font-size:11px; padding:2px 8px; border-radius:4px; text-transform:uppercase; margin-right:4px;">AO VIVO</span>`;
            } else if (g.isFinished || g.status === 'ENCERRADO') {
              avisoTempoHtml = `<span style="background:rgba(255,255,255,0.2); color:#ffffff; font-weight:900; font-size:10.5px; padding:2px 8px; border-radius:4px; text-transform:uppercase; margin-right:4px;">FINAL</span>`;
            } else if (gDiff === 0) {
              avisoTempoHtml = `<span style="background:#ff1744; color:#ffffff; font-weight:900; font-size:11px; padding:2px 8px; border-radius:4px; text-transform:uppercase; border:1px solid #ffffff; margin-right:4px;">COMEÇOU AGORA</span>`;
            } else if (gDiff === 5) {
              avisoTempoHtml = `<span style="background:#ff1744; color:#ffffff; font-weight:900; font-size:11px; padding:2px 8px; border-radius:4px; text-transform:uppercase; border:1px solid rgba(255,255,255,0.4); margin-right:4px;">VAI COMEÇAR EM 5 MINUTOS</span>`;
            }

            const hLogo = resolveTeamLogo(g.homeName, g.homeLogo) || getFallbackShieldSvg(g.homeName);
            const aLogo = resolveTeamLogo(g.awayName, g.awayLogo) || getFallbackShieldSvg(g.awayName);
            const hEsc = escapeTickerText(g.homeName);
            const aEsc = escapeTickerText(g.awayName);
            const showScore = (isLiveMatch || g.isFinished || g.status === 'ENCERRADO') && g.homeScore !== null && g.homeScore !== undefined && g.awayScore !== null && g.awayScore !== undefined;
            const scoreMid = showScore
              ? `<strong style="color:var(--yellow); font-weight:900; font-size:13.5px; margin:0 6px;">${g.homeScore} x ${g.awayScore}</strong>`
              : `<strong style="color:var(--yellow); font-weight:900; font-size:12px; margin:0 6px;">${g.time || 'x'}</strong>`;

            items = [
              `<div class="ticker-item tv-guide-ticker-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                avisoTempoHtml +
                `<span style="background:rgba(0,156,59,0.25); color:var(--yellow); font-weight:900; font-size:11px; padding:2px 8px; border-radius:4px; text-transform:uppercase; border:1px solid rgba(255,215,0,0.3);">${g.league || 'FUTEBOL'}</span>` +
                `<span style="display:inline-flex; align-items:center; gap:6px;"><img class="ticker-team-shield" data-team="${hEsc}" src="${hLogo}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain; vertical-align:middle; display:inline-block;" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" /><strong style="color:#ffffff;">${hEsc}</strong></span>` +
                scoreMid +
                `<span style="display:inline-flex; align-items:center; gap:6px;"><img class="ticker-team-shield" data-team="${aEsc}" src="${aLogo}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain; vertical-align:middle; display:inline-block;" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" /><strong style="color:#ffffff;">${aEsc}</strong></span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'noticias':
          label = "NOTÍCIAS"; className = "ticker-label";
          if (allNewsPool.length > 0) {
            items = [allNewsPool[currentNewsIndex % allNewsPool.length]];
            currentNewsIndex = (currentNewsIndex + 1) % allNewsPool.length;
          }
          break;
        case 'billboard_noticias': {
          label = "BILLBOARD NOTÍCIAS"; className = "ticker-label lbl-musica";
          if (billboardNewsList.length > 0) {
            const bItem = billboardNewsList[currentBillboardNewsIndex % billboardNewsList.length];
            currentBillboardNewsIndex = (currentBillboardNewsIndex + 1) % billboardNewsList.length;
            const cleanBTitle = (bItem.title || '').replace(/^Billboard\s+Brasil:\s*/i, '');
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff;">${cleanBTitle}</strong></div>`
            ];
          }
          break;
        }
        case 'billboard_agendas': {
          label = "BILLBOARD AGENDAS"; className = "ticker-label lbl-data";
          if (billboardAgendasList.length > 0) {
            const aItem = billboardAgendasList[currentBillboardAgendasIndex % billboardAgendasList.length];
            currentBillboardAgendasIndex = (currentBillboardAgendasIndex + 1) % billboardAgendasList.length;
            const cleanATitle = (aItem.title || '').replace(/^Agenda\s+Billboard:\s*/i, '');
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff;">${cleanATitle}</strong></div>`
            ];
          }
          break;
        }
        case 'cetsp_transito':
          label = "TRÂNSITO SP"; className = "ticker-label lbl-clima";
          if (cetspTransitoItems.length > 0) {
            items = cetspTransitoItems;
          }
          break;
        case 'cetsp_noticias':
          label = "CET-SP"; className = "ticker-label lbl-placar";
          if (cetspNoticiasItems.length > 0) {
            items = [cetspNoticiasItems[currentCetNewsIndex % cetspNoticiasItems.length]];
            currentCetNewsIndex++;
          }
          break;
        case 'agenciasp_noticias':
          label = "NOTÍCIAS SP"; className = "ticker-label lbl-data";
          if (agenciaspNoticiasItems.length > 0) {
            const rawAg = agenciaspNoticiasItems[currentAgenciaSpIdx % agenciaspNoticiasItems.length];
            currentAgenciaSpIdx = (currentAgenciaSpIdx + 1) % agenciaspNoticiasItems.length;
            items = [rawAg.replace(/AGÊNCIA\s+SP\s*(\([^)]*\))?\s*:?\s*/gi, '')];
          }
          break;
        case 'curiosidades':
          label = "CURIOSIDADES"; className = "ticker-label lbl-data";
          if (curiosidadesItems.length > 0) {
            items = [curiosidadesItems[currentCuriosidadeIndex % curiosidadesItems.length]];
            currentCuriosidadeIndex++;
          }
          break;
        case 'clima_norte':
          label = "CLIMA TEMPO"; className = "ticker-label lbl-clima";
          items = weatherDataByRegion.norte || [];
          break;
        case 'clima_nordeste':
          label = "CLIMA TEMPO"; className = "ticker-label lbl-clima";
          items = weatherDataByRegion.nordeste || [];
          break;
        case 'clima_centrooeste':
          label = "CLIMA TEMPO"; className = "ticker-label lbl-clima";
          items = weatherDataByRegion.centrooeste || [];
          break;
        case 'clima_sudeste':
          label = "CLIMA TEMPO"; className = "ticker-label lbl-clima";
          items = weatherDataByRegion.sudeste || [];
          break;
        case 'clima_sul':
          label = "CLIMA TEMPO"; className = "ticker-label lbl-clima";
          items = weatherDataByRegion.sul || [];
          break;
        case 'jogos_penaltis':
          label = "PÊNALTIS"; className = "ticker-label lbl-intervalo";
          items = penaltisQueue; break;
        case 'data_dia':
          label = "HOJE DIA"; className = "ticker-label lbl-data";
          items = dataDiaPool; break;
        case 'dia_comemorativo': {
          // Regra do Usuário: exibir somente a partir de 01 de Dezembro (hoje 30/11 não exibe)
          let mesSp = 0;
          let diaSp = '';
          try {
            const spYmd = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date()).split('-');
            if (spYmd.length === 3) {
              mesSp = parseInt(spYmd[1], 10);
              diaSp = spYmd[2].padStart(2, '0');
            }
          } catch {}
          if (mesSp === 12 && diaSp && DEZEMBRO_DIAS_COMEMORATIVOS[diaSp]?.length) {
            label = "DIA COMEMORATIVO"; className = "ticker-label lbl-data";
            const lista = DEZEMBRO_DIAS_COMEMORATIVOS[diaSp];
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">${diaSp} DE DEZEMBRO:</strong> <span style="color:#ffffff; font-weight:700;">${lista.join(' • ')}</span></div>`
            ];
          }
          break;
        }
        case 'cidades_aniversario': {
          const todaySpKey = getSaoPauloDateKey();
          if (cidadesAniversarioToday.dateKey !== todaySpKey) {
            void fetchSingleTickerTopic('cidades_aniversario');
            break;
          }
          if (cidadesAniversarioToday.cities.length > 0) {
            label = "ANIVERSÁRIO DE CIDADES"; className = "ticker-label lbl-data";
            const dateLbl = escapeTickerText((cidadesAniversarioToday.dateDisplay || todaySpKey).toUpperCase());
            const citiesTxt = escapeTickerText(cidadesAniversarioToday.cities.join(' • '));
            const href = sanitizeExternalLink(cidadesAniversarioToday.sourceUrl, 'https://cidades.a77.com.br/');
            items = [
              `<div class="ticker-item"><a href="${href}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); font-weight:900; margin-right:6px;">${dateLbl}:</strong> <span style="color:#ffffff; font-weight:700;">Parabéns às cidades aniversariantes de hoje:</span> <strong style="color:#00ff88; font-weight:800;">${citiesTxt}</strong></a></div>`
            ];
          }
          break;
        }
        case 'hora': {
          // Regra do Usuário: "HORA CERTA NAO PASSOU QUAL FOI O ERRO ARRUMA NO LETREIRO"
          label = "HORA CERTA"; className = "ticker-label lbl-hora";
          const agoraHora = new Date();
          const horaBrasilia = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).format(agoraHora);
          items = [
            `<div class="ticker-item" id="tickerLiveClock"><strong style="color:var(--yellow);">HORÁRIO OFICIAL DE BRASÍLIA:</strong> <strong style="color:#ffffff; font-size:14px; margin:0 6px;">${horaBrasilia}</strong> — Sintonizado na <strong style="color:var(--green-glow);">Rádio Brasil Líder FM • Ao Vivo 24 Horas!</strong></div>`
          ];
          break;
        }
        case 'tudogostoso_receita': {
          label = "RECEITA DO DIA"; className = "ticker-label lbl-data";
          const recList = (tudogostosoLiveList && tudogostosoLiveList.length > 0) ? tudogostosoLiveList : null;
          const rec = recList
            ? recList[Math.abs(getDayOfYear() % recList.length)]
            : getReceitaTudoGostosoAtual();
          const detalhes = [
            rec.tempoPreparo ? `Preparo: ${rec.tempoPreparo}` : '',
            rec.rendimento ? `Rende: ${rec.rendimento}` : ''
          ].filter(Boolean).join(' • ');
          const extraDesc = [detalhes, rec.ingredientesResumo].filter(Boolean).join('. ');
          const recHref = rec.link || 'https://www.tudogostoso.com.br/receitas';
          items = [
            `<div class="ticker-item"><a href="${recHref}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); font-weight:800;">${rec.nome}</strong>${extraDesc ? ` — <span style="color:#ffffff; font-weight:600;">${extraDesc}</span>` : ''}</a></div>`
          ];
          break;
        }
        case 'wgospel_saude_urgente': {
          label = "SAÚDE URGENTE"; className = "ticker-label lbl-clima";
          if (wgospelSaudeList.length > 0) {
            const it = wgospelSaudeList[currentWgospelSaudeIdx % wgospelSaudeList.length];
            currentWgospelSaudeIdx = (currentWgospelSaudeIdx + 1) % wgospelSaudeList.length;
            const tit = it.title || it.titulo || '';
            const resTxt = it.summary || it.resumo || '';
            const resumoHtml = resTxt ? ` — <span style="color:#e2e8f0; font-weight:600;">${resTxt}</span>` : '';
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.wgospel.com/saudeurgente/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:800;">${tit}</strong>${resumoHtml}</a></div>`
            ];
          }
          break;
        }
        case 'wgospel_tempo_refletir': {
          label = "TEMPO DE REFLETIR"; className = "ticker-label lbl-data";
          if (wgospelReflexaoList.length > 0) {
            const it = wgospelReflexaoList[currentWgospelReflexaoIdx % wgospelReflexaoList.length];
            currentWgospelReflexaoIdx = (currentWgospelReflexaoIdx + 1) % wgospelReflexaoList.length;
            const tit = it.title || it.titulo || '';
            const resTxt = it.summary || it.resumo || '';
            const resumoHtml = resTxt ? ` — <span style="color:#e2e8f0; font-weight:600;">${resTxt}</span>` : '';
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.wgospel.com/tempoderefletir/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); font-weight:800;">${tit}</strong>${resumoHtml}</a></div>`
            ];
          }
          break;
        }
        case 'icarros_noticias': {
          label = "ICARROS"; className = "ticker-label";
          if (icarrosNewsList.length > 0) {
            const it = icarrosNewsList[currentIcarrosIdx % icarrosNewsList.length];
            currentIcarrosIdx = (currentIcarrosIdx + 1) % icarrosNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.icarros.com.br/noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${it.title}</strong></a></div>`
            ];
          }
          break;
        }
        case 'webmotors_carros': {
          label = "WEBMOTORS SP"; className = "ticker-label lbl-economia";
          if (webmotorsCarrosList.length > 0) {
            const car = webmotorsCarrosList[currentWebmotorsIdx % webmotorsCarrosList.length];
            currentWebmotorsIdx = (currentWebmotorsIdx + 1) % webmotorsCarrosList.length;
            const rawCarImg = String(car.imagem || '').trim();
            const carImgSrc = rawCarImg
              ? (rawCarImg.startsWith('http') ? `/api/image-proxy?url=${encodeURIComponent(rawCarImg)}` : rawCarImg)
              : '';
            const carImgHtml = carImgSrc
              ? `<img src="${carImgSrc}" alt="" class="ticker-car-img" referrerpolicy="no-referrer" onerror="this.style.display='none'" />`
              : '';
            const modeloFull = [car.titulo || car.modelo, car.versao].filter(Boolean).join(' ');
            const cidadeTxt = car.cidade
              ? (car.cidade.toUpperCase().includes('SP') ? car.cidade : `${car.cidade} - SP`)
              : 'São Paulo - SP';
            const detalhesCar = [car.ano, car.km, cidadeTxt].filter(Boolean).join(' • ');
            const carHref = car.link || 'https://www.webmotors.com.br/carros-usados/sp/precoate.150000';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-car-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                carImgHtml +
                `<a href="${carHref}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none; display:inline-flex; align-items:center; gap:6px;">` +
                  `<strong style="color:#ffffff; font-weight:800;">${modeloFull}</strong>` +
                  (car.preco ? `<span style="background:rgba(0,156,59,0.35); border:1px solid #00ff88; color:#00ff88; font-weight:900; padding:1px 7px; border-radius:4px; font-size:12px;">${car.preco}</span>` : '') +
                  (detalhesCar ? `<span style="color:#e2e8f0; font-weight:600;">(${detalhesCar})</span>` : '') +
                `</a>` +
              `</div>`
            ];
          }
          break;
        }
        case 'intervalo':
          label = "NO INTERVALO"; className = "ticker-label lbl-intervalo";
          if (placarIntervalo.length > 0) {
            items = placarIntervalo.map((ev: any) => {
              const m = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'home');
              const v = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'away');
              const msg = formatTickerMatchScore(m, v);
              return `<div class="ticker-item" style="display:flex;align-items:center;">${msg}</div>`;
            });
          }
          break;
        case 'presente_diario': {
          label = "PRESENTE DIÁRIO"; className = "ticker-label lbl-data";
          const spToday = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }).format(new Date());
          if (devocionalDoDia && devocionalDoDia.title) {
            const cleanTitle = (devocionalDoDia.title || '')
              .replace(/^(?:DEVOCIONAL\s+DO\s+DIA|PRESENTE\s+DI[ÁA]RIO(?:\s*\([^)]*\))?)\s*[-—:]*\s*/i, '')
              .trim();
            const isThisPlaying = activeTickerTrackId === 'presente_diario_hoje';
            const btnTxt = isThisPlaying ? 'Tocando... (Parar)' : 'Ouvir';
            const audioBtnHtml = devocionalDoDia.audioUrl
              ? `<button type="button" class="ticker-action-btn${isThisPlaying ? ' is-playing' : ''}" data-track-id="presente_diario_hoje" data-default-label="Ouvir" onclick="window.playTickerSpecialTrack && window.playTickerSpecialTrack('presente_diario_hoje', event)">${btnTxt}</button>`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-special-audio-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                audioBtnHtml +
                `<span style="background:rgba(255,215,0,0.2); color:var(--yellow); font-weight:900; padding:1px 6px; border-radius:4px; font-size:11px;">${escapeTickerText(devocionalDoDia.date || spToday)}</span>` +
                `<strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(cleanTitle || devocionalDoDia.title)}</strong>` +
                (devocionalDoDia.verse ? ` — <span style="color:#ffffff; font-weight:700;">${escapeTickerText(devocionalDoDia.verse)}</span>` : '') +
                (devocionalDoDia.reflection ? ` <span style="color:#e2e8f0; font-weight:600; margin-left:4px;">${escapeTickerText(devocionalDoDia.reflection)}</span>` : '') +
                (devocionalDoDia.author ? ` <span style="color:#94a3b8; font-weight:600; margin-left:6px;">(${escapeTickerText(devocionalDoDia.author)})</span>` : '') +
              `</div>`
            ];
          } else {
            const dev = getPresenteDiarioDoDia();
            items = [
              `<div class="ticker-item ticker-keep-markup"><span style="background:rgba(255,215,0,0.2); color:var(--yellow); font-weight:900; padding:1px 6px; border-radius:4px; font-size:11px; margin-right:6px;">${spToday}</span><strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(dev.titulo)}</strong> <span style="color:#ffffff; font-weight:700;">(${escapeTickerText(dev.leituraBiblica)}):</span> <span style="color:#ffffff; font-style:italic;">"${escapeTickerText(dev.versiculoChave)}"</span> — <span style="color:#ffffff; font-weight:600;">${escapeTickerText(dev.mensagem)}</span></div>`
            ];
          }
          break;
        }
        case 'biblioteca_pregador': {
          label = "PREGAÇÕES RECENTES"; className = "ticker-label lbl-data";
          if (bibliotecaPregacoesList.length > 0) {
            const preg = bibliotecaPregacoesList[currentBibliotecaPregIdx % bibliotecaPregacoesList.length];
            currentBibliotecaPregIdx = (currentBibliotecaPregIdx + 1) % bibliotecaPregacoesList.length;
            items = [
              `<div class="ticker-item ticker-keep-markup biblioteca-pregador-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(preg.tema)}</strong>` +
                `<a href="${preg.link}" target="_blank" rel="noopener noreferrer" class="ticker-action-btn" style="text-decoration:none;">Acessar Pregação</a>` +
              `</div>`
            ];
          } else {
            const esb = getBibliotecaPregadorEsbocoAtual();
            items = [
              `<div class="ticker-item ticker-keep-markup biblioteca-pregador-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(esb.titulo)}</strong>` +
                `<a href="${esb.link}" target="_blank" rel="noopener noreferrer" class="ticker-action-btn" style="text-decoration:none;">Acessar Pregação</a>` +
              `</div>`
            ];
          }
          break;
        }
        case 'jogos_faltando_5min':
        case 'futebol_natv_jogos': {
          // Movido do letreiro rolante para o letreiro fixo centralizado de 8 segundos abaixo do Principal
          break;
        }
        case 'espn_noticias': {
          label = "ESPN FUTEBOL"; className = "ticker-label lbl-placar";
          if (espnNewsList.length > 0) {
            const it = espnNewsList[currentEspnIdx % espnNewsList.length];
            currentEspnIdx = (currentEspnIdx + 1) % espnNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.espn.com.br/futebol/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'lance_noticias': {
          label = "LANCE!"; className = "ticker-label lbl-placar";
          if (lanceNewsList.length > 0) {
            const it = lanceNewsList[currentLanceIdx % lanceNewsList.length];
            currentLanceIdx = (currentLanceIdx + 1) % lanceNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.lance.com.br/mais-noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'dazn_noticias': {
          label = "DAZN NEWS"; className = "ticker-label lbl-placar";
          if (daznNewsList.length > 0) {
            const it = daznNewsList[currentDaznIdx % daznNewsList.length];
            currentDaznIdx = (currentDaznIdx + 1) % daznNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.dazn.com/pt-BR/news'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'onefootball_noticias': {
          label = "ONEFOOTBALL"; className = "ticker-label lbl-placar";
          if (onefootballNewsList.length > 0) {
            const it = onefootballNewsList[currentOnefootballIdx % onefootballNewsList.length];
            currentOnefootballIdx = (currentOnefootballIdx + 1) % onefootballNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://onefootball.com/pt-br/inicio'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'ogol_noticias': {
          label = "OGOL NOTÍCIAS"; className = "ticker-label lbl-placar";
          if (ogolNoticiasList.length > 0) {
            const it = ogolNoticiasList[currentOgolNoticiasIdx % ogolNoticiasList.length];
            currentOgolNoticiasIdx = (currentOgolNoticiasIdx + 1) % ogolNoticiasList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.ogol.com.br/noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'ogol_transfers': {
          label = "MERCADO • OGOL"; className = "ticker-label lbl-placar";
          if (ogolTransfersList.length > 0) {
            const tr = ogolTransfersList[currentOgolTransfersIdx % ogolTransfersList.length];
            currentOgolTransfersIdx = (currentOgolTransfersIdx + 1) % ogolTransfersList.length;
            const playerFallbackSvg = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#0f172a"/><circle cx="16" cy="11" r="5" fill="#94a3b8"/><path d="M6 28c1-6 5-9 10-9s9 3 10 9" fill="#94a3b8"/></svg>`)}`;
            const rawPlayerPhoto = tr.playerPhoto || '';
            const pPhotoSrc = rawPlayerPhoto.startsWith('http')
              ? `/api/image-proxy?url=${encodeURIComponent(rawPlayerPhoto)}&title=${encodeURIComponent(tr.playerName)}`
              : (rawPlayerPhoto || playerFallbackSvg);
            const fShieldSrc = tr.fromLogo || getFallbackShieldSvg(tr.fromClub);
            const tShieldSrc = tr.toLogo || getFallbackShieldSvg(tr.toClub);
            const statusTag = tr.feeText || tr.statusLabel || 'Transferência';
            const posBadge = tr.position ? `<span style="color:#93c5fd; font-size:10.5px; font-weight:800;">(${escapeTickerText(tr.position)})</span>` : '';
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:7px;">` +
                `<span style="display:inline-flex; align-items:center; gap:7px; color:inherit;">` +
                  `<img class="ticker-ogol-player-photo" referrerPolicy="no-referrer" src="${pPhotoSrc}" alt="${escapeTickerText(tr.playerName)}" style="width:24px; height:24px; border-radius:50%; object-fit:cover; background:#0f172a; border:1.5px solid #ffdf00;" onerror="this.onerror=null; this.src='${playerFallbackSvg}';" />` +
                  `<strong style="color:#ffffff; font-weight:900;">${escapeTickerText(tr.playerName)}</strong>` +
                  posBadge +
                  `<span style="display:inline-flex; align-items:center; gap:4px;"><img class="ticker-team-shield" src="${fShieldSrc}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="this.style.display='none'" /><span style="color:#cbd5e1; font-weight:700;">${escapeTickerText(tr.fromClub)}</span></span>` +
                  `<span style="color:#ffdf00; font-weight:900; font-size:13px;">➔</span>` +
                  `<span style="display:inline-flex; align-items:center; gap:4px;"><img class="ticker-team-shield" src="${tShieldSrc}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="this.style.display='none'" /><strong style="color:#00ff88; font-weight:800;">${escapeTickerText(tr.toClub)}</strong></span>` +
                  `<span style="background:rgba(255,223,0,0.18); color:#ffdf00; font-size:10px; font-weight:800; padding:1px 6px; border-radius:4px; border:1px solid rgba(255,223,0,0.4);">${escapeTickerText(statusTag)}</span>` +
                `</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'snb_turismo': {
          label = "TURISMO & GASTRONOMIA"; className = "ticker-label lbl-info";
          if (snbTurismoList.length > 0) {
            const it = snbTurismoList[currentSnbTurismoIdx % snbTurismoList.length];
            currentSnbTurismoIdx = (currentSnbTurismoIdx + 1) % snbTurismoList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.sonoticiaboa.com.br/turismo-gastronomia'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'snb_kids': {
          label = "SÓ NOTÍCIA BOA • KIDS"; className = "ticker-label lbl-data";
          if (snbKidsList.length > 0) {
            const it = snbKidsList[currentSnbKidsIdx % snbKidsList.length];
            currentSnbKidsIdx = (currentSnbKidsIdx + 1) % snbKidsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.sonoticiaboa.com.br/kids'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'snb_boas_acoes': {
          label = "BOAS AÇÕES"; className = "ticker-label lbl-clima";
          if (snbBoasAcoesList.length > 0) {
            const it = snbBoasAcoesList[currentSnbBoasAcoesIdx % snbBoasAcoesList.length];
            currentSnbBoasAcoesIdx = (currentSnbBoasAcoesIdx + 1) % snbBoasAcoesList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.sonoticiaboa.com.br/boas-acoes'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'brasil_paralelo': {
          label = "BRASIL PARALELO"; className = "ticker-label";
          if (brasilParaleloList.length > 0) {
            const it = brasilParaleloList[currentBrasilParaleloIdx % brasilParaleloList.length];
            currentBrasilParaleloIdx = (currentBrasilParaleloIdx + 1) % brasilParaleloList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.brasilparalelo.com.br/noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'canal_rural_noticias': {
          label = "CANAL RURAL"; className = "ticker-label lbl-clima";
          if (canalRuralNoticiasList.length > 0) {
            const it = canalRuralNoticiasList[currentCanalRuralNoticiasIdx % canalRuralNoticiasList.length];
            currentCanalRuralNoticiasIdx = (currentCanalRuralNoticiasIdx + 1) % canalRuralNoticiasList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.canalrural.com.br/ultimas-noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'canal_rural_cotacoes': {
          label = "COTAÇÕES AGRO"; className = "ticker-label lbl-economia";
          if (canalRuralCotacoesList.length > 0) {
            const batch: string[] = [];
            const takeCount = Math.min(3, canalRuralCotacoesList.length);
            for (let k = 0; k < takeCount; k++) {
              const q = canalRuralCotacoesList[(currentCanalRuralCotacoesIdx + k) % canalRuralCotacoesList.length];
              const trendLower = (q.trend || '').toLowerCase();
              const trendBg = trendLower.includes('alta')
                ? 'rgba(0,200,83,0.22); color:#00ff88; border:1px solid rgba(0,255,136,0.4)'
                : (trendLower.includes('baixa')
                  ? 'rgba(255,23,68,0.22); color:#ff6b81; border:1px solid rgba(255,23,68,0.45)'
                  : 'rgba(255,215,0,0.18); color:#ffdf00; border:1px solid rgba(255,215,0,0.4)');
              const iconUrl = q.icon ? `/api/image-proxy?url=${encodeURIComponent(q.icon)}` : '';
              const iconHtml = iconUrl
                ? `<span class="ticker-cotacao-icon-wrap" style="margin-right:6px;"><img src="${iconUrl}" alt="" class="ticker-cotacao-icon" onerror="this.parentElement.style.display='none'" /></span>`
                : '';
              batch.push(
                `<span class="ticker-cotacao-entry" style="display:inline-flex; align-items:center; gap:8px;">` +
                  iconHtml +
                  `<strong style="color:#ffffff; font-weight:800;">${escapeTickerText(q.name)}</strong>` +
                  `<strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(q.price)}</strong>` +
                  `<span style="background:${trendBg}; font-size:10px; font-weight:900; padding:1px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(q.trend)}</span>` +
                `</span>`
              );
            }
            currentCanalRuralCotacoesIdx = (currentCanalRuralCotacoesIdx + takeCount) % canalRuralCotacoesList.length;
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-cotacao-item" style="display:inline-flex; align-items:center; gap:14px;">${batch.join('<span style="color:rgba(255,255,255,0.35); font-weight:700;">•</span>')}</div>`
            ];
          }
          break;
        }
        case 'soledade_noticias': {
          label = "SOLEDADE NOTÍCIAS"; className = "ticker-label";
          if (soledadeNewsList.length > 0) {
            const it = soledadeNewsList[currentSoledadeIdx % soledadeNewsList.length];
            currentSoledadeIdx = (currentSoledadeIdx + 1) % soledadeNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.soledadenoticias.com.br/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'correio24h_noticias': {
          label = "CORREIO 24H"; className = "ticker-label";
          if (correio24hNewsList.length > 0) {
            const it = correio24hNewsList[currentCorreio24hIdx % correio24hNewsList.length];
            currentCorreio24hIdx = (currentCorreio24hIdx + 1) % correio24hNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.correio24horas.com.br/ultimas'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'palcomp3_gospel': {
          label = "TOP GOSPEL"; className = "ticker-label lbl-musica";
          if (topGospelTracksList.length > 0) {
            const t = topGospelTracksList[currentTopGospelIdx % topGospelTracksList.length];
            currentTopGospelIdx = (currentTopGospelIdx + 1) % topGospelTracksList.length;
            const isThisPlaying = activeTickerTrackId === t.id;
            const btnTxt = isThisPlaying ? 'Tocando... (Parar)' : 'Ouvir Agora';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-special-audio-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span style="color:var(--green-glow); font-weight:900;">Ouça esse grande sucesso gospel:</span> ` +
                `<strong style="color:#ffffff; font-weight:800;">${escapeTickerText(t.artist)}</strong>` +
                `<span style="color:rgba(255,255,255,0.45);">—</span>` +
                `<strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(t.title)}</strong>` +
                `<button type="button" class="ticker-action-btn${isThisPlaying ? ' is-playing' : ''}" data-track-id="${escapeTickerText(t.id)}" data-default-label="Ouvir Agora" onclick="window.playTickerSpecialTrack && window.playTickerSpecialTrack('${escapeTickerText(t.id)}', event)">${btnTxt}</button>` +
              `</div>`
            ];
          }
          break;
        }
        case 'suno_sucessos': {
          label = "SUCESSO ESPECIAL"; className = "ticker-label lbl-musica";
          if (sunoPlaylistTracksList.length > 0) {
            const t = sunoPlaylistTracksList[currentSunoTrackIdx % sunoPlaylistTracksList.length];
            currentSunoTrackIdx = (currentSunoTrackIdx + 1) % sunoPlaylistTracksList.length;
            const isThisPlaying = activeTickerTrackId === t.id;
            const btnTxt = isThisPlaying ? 'Tocando... (Parar)' : 'Ouvir Agora';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-special-audio-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span style="color:var(--green-glow); font-weight:900;">Ouça agora esse sucesso:</span> ` +
                `<strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(t.title)}</strong>` +
                `<button type="button" class="ticker-action-btn${isThisPlaying ? ' is-playing' : ''}" data-track-id="${escapeTickerText(t.id)}" data-default-label="Ouvir Agora" onclick="window.playTickerSpecialTrack && window.playTickerSpecialTrack('${escapeTickerText(t.id)}', event)">${btnTxt}</button>` +
              `</div>`
            ];
          }
          break;
        }
        case 'os_vigaristas': {
          label = "FRASES ENGRAÇADAS"; className = "ticker-label lbl-info";
          if (osVigaristasList.length > 0) {
            if (osVigaristasDeck.length === 0) {
              osVigaristasDeck = osVigaristasList.map((_, i) => i);
              for (let i = osVigaristasDeck.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = osVigaristasDeck[i];
                osVigaristasDeck[i] = osVigaristasDeck[j];
                osVigaristasDeck[j] = tmp;
              }
              if (osVigaristasDeck.length > 1 && osVigaristasDeck[osVigaristasDeck.length - 1] === lastOsVigaristasDeckIdx) {
                const swapTmp = osVigaristasDeck[0];
                osVigaristasDeck[0] = osVigaristasDeck[osVigaristasDeck.length - 1];
                osVigaristasDeck[osVigaristasDeck.length - 1] = swapTmp;
              }
            }
            const nextDeckIdx = osVigaristasDeck.pop()!;
            lastOsVigaristasDeckIdx = nextDeckIdx;
            const q = osVigaristasList[nextDeckIdx] || osVigaristasList[0];
            items = [
              `<div class="ticker-item ticker-keep-markup vigaristas-item"><span style="color:#ffffff; font-weight:700;">"${escapeTickerText(q.quote)}"</span></div>`
            ];
          }
          break;
        }
        case 'noticias_tv_todas': {
          label = "NOTÍCIAS DA TV"; className = "ticker-label lbl-tv";
          if (noticiasTvTodasList.length > 0) {
            const it = noticiasTvTodasList[currentNoticiasTvTodasIdx % noticiasTvTodasList.length];
            currentNoticiasTvTodasIdx = (currentNoticiasTvTodasIdx + 1) % noticiasTvTodasList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://noticiasdatv.uol.com.br/todas-as-noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'noticias_tv_series': {
          label = "SÉRIES • TV"; className = "ticker-label lbl-info";
          if (noticiasTvSeriesList.length > 0) {
            const it = noticiasTvSeriesList[currentNoticiasTvSeriesIdx % noticiasTvSeriesList.length];
            currentNoticiasTvSeriesIdx = (currentNoticiasTvSeriesIdx + 1) % noticiasTvSeriesList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://noticiasdatv.uol.com.br/canal/series-3'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'noticias_tv_celebridades': {
          label = "CELEBRIDADES"; className = "ticker-label lbl-data";
          if (noticiasTvCelebridadesList.length > 0) {
            const it = noticiasTvCelebridadesList[currentNoticiasTvCelebridadesIdx % noticiasTvCelebridadesList.length];
            currentNoticiasTvCelebridadesIdx = (currentNoticiasTvCelebridadesIdx + 1) % noticiasTvCelebridadesList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://noticiasdatv.uol.com.br/canal/celebridades-5'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'gov_saude_noticias': {
          label = "MINISTÉRIO DA SAÚDE"; className = "ticker-label lbl-clima";
          if (govSaudeNewsList.length > 0) {
            const it = govSaudeNewsList[currentGovSaudeIdx % govSaudeNewsList.length];
            currentGovSaudeIdx = (currentGovSaudeIdx + 1) % govSaudeNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.gov.br/saude/pt-br/assuntos/noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'exame_noticias': {
          label = "EXAME"; className = "ticker-label lbl-economia";
          if (exameNewsList.length > 0) {
            const it = exameNewsList[currentExameIdx % exameNewsList.length];
            currentExameIdx = (currentExameIdx + 1) % exameNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://exame.com/ultimas-noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'wgospel_oracao': {
          label = "ORO POR VOCÊ"; className = "ticker-label lbl-data";
          if (wgospelOracoesList.length > 0) {
            const t = wgospelOracoesList[currentWgospelOracaoIdx % wgospelOracoesList.length];
            currentWgospelOracaoIdx = (currentWgospelOracaoIdx + 1) % wgospelOracoesList.length;
            const isThisPlaying = activeTickerTrackId === t.id;
            const btnTxt = isThisPlaying ? 'Tocando... (Parar)' : 'Ouvir Agora';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-special-audio-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span style="color:var(--green-glow); font-weight:900;">Ouça essa linda oração:</span> ` +
                `<strong style="color:var(--yellow); font-weight:800;">${escapeTickerText(t.title)}</strong>` +
                `<button type="button" class="ticker-action-btn${isThisPlaying ? ' is-playing' : ''}" data-track-id="${escapeTickerText(t.id)}" data-default-label="Ouvir Agora" onclick="window.playTickerSpecialTrack && window.playTickerSpecialTrack('${escapeTickerText(t.id)}', event)">${btnTxt}</button>` +
              `</div>`
            ];
          }
          break;
        }
        case 'saimo_tv_destaque': {
          label = "CINEMA & SÉRIES"; className = "ticker-label lbl-info";
          const stv = getLiveRedeCanaisDestaqueAtual(true);
          const proxiedStvPoster = resolvePosterDisplayUrl(stv.poster || '', stv.titulo, stv.categoriaLabel);
          const escStvTitle = (stv.titulo || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
          const escStvCat = (stv.categoriaLabel || '').replace(/'/g, "\\'");
          const escStvRaw = (stv.poster || '').replace(/'/g, "\\'");
          items = [
            `<div class="ticker-item tv-program-ticker-item" style="display:inline-flex; align-items:center; gap:10px;">` +
              `<img src="${proxiedStvPoster}" referrerpolicy="no-referrer" alt="${escapeTickerText(stv.titulo)}" class="ticker-redecanais-cover" style="width:28px; height:38px; object-fit:cover; border-radius:4px; box-shadow:0 2px 8px rgba(0,0,0,0.5); vertical-align:middle; border:1px solid rgba(255,255,255,0.2);" onerror="window.handlePosterImgError && window.handlePosterImgError(this, '${escStvTitle}', '${escStvCat}', '${escStvRaw}');" />` +
              `<span style="background:${stv.categoriaCor}; color:#ffffff; font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(stv.categoriaLabel)}</span> ` +
              `<strong style="color:#ffffff; font-weight:800;">${escapeTickerText(stv.titulo)} (${escapeTickerText(stv.ano)}):</strong> ` +
              `<span style="color:#ffffff; font-weight:600;">${escapeTickerText(stv.sinopse)}</span> ` +
              `<a href="${stv.url}" target="_blank" rel="noopener noreferrer" style="color:var(--yellow); font-weight:700; text-decoration:underline; margin-left:6px;">[Assistir no RedeCanais]</a>` +
            `</div>`
          ];
          break;
        }
        case 'jornal_paraiba': {
          label = "JORNAL DA PARAÍBA"; className = "ticker-label";
          const list = extraPortalsData.jornaldaparaiba || [];
          if (list.length > 0) {
            const it = list[currentExtraPortalIdx.jornaldaparaiba % list.length];
            currentExtraPortalIdx.jornaldaparaiba++;
            items = [`<div class="ticker-item"><a href="${it.link || 'https://jornaldaparaiba.com.br/ultimas'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${it.title}</strong></a></div>`];
          } else {
            items = [`<div class="ticker-item"><a href="https://jornaldaparaiba.com.br/ultimas" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">Jornal da Paraíba — Acompanhe as últimas notícias da Paraíba, Brasil e mundo</strong></a></div>`];
          }
          break;
        }
        case 'natgeo_brasil': {
          label = "NATIONAL GEOGRAPHIC"; className = "ticker-label lbl-info";
          const list = extraPortalsData.natgeo || [];
          if (list.length > 0) {
            const it = list[currentExtraPortalIdx.natgeo % list.length];
            currentExtraPortalIdx.natgeo++;
            items = [`<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></div>`];
          } else {
            items = [`<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">Ciência, natureza, história e meio ambiente</strong></div>`];
          }
          break;
        }
        case 'natgeo_mundo_animal': {
          label = "MUNDO ANIMAL"; className = "ticker-label lbl-clima";
          if (natgeoMundoAnimalList.length > 0) {
            const it = natgeoMundoAnimalList[currentNatgeoMundoAnimalIdx % natgeoMundoAnimalList.length];
            currentNatgeoMundoAnimalIdx = (currentNatgeoMundoAnimalIdx + 1) % natgeoMundoAnimalList.length;
            items = [`<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></div>`];
          }
          break;
        }
        case 'espn_nba': {
          label = "NBA"; className = "ticker-label lbl-placar";
          if (espnNbaGamesList.length > 0) {
            const g = espnNbaGamesList[currentEspnNbaIdx % espnNbaGamesList.length];
            currentEspnNbaIdx = (currentEspnNbaIdx + 1) % espnNbaGamesList.length;
            const aLogo = g.awayLogo ? String(g.awayLogo) : getFallbackShieldSvg(g.awayName);
            const hLogo = g.homeLogo ? String(g.homeLogo) : getFallbackShieldSvg(g.homeName);
            const isFin = Boolean(g.isFinal || g.isFinished || g.state === 'post');
            const statusBg = g.isLive ? 'rgba(239,68,68,0.28); color:#fca5a5; border:1px solid rgba(239,68,68,0.5)' : (isFin ? 'rgba(0,200,83,0.22); color:#6ee7b7; border:1px solid rgba(0,200,83,0.4)' : 'rgba(255,215,0,0.2); color:#fde047; border:1px solid rgba(255,215,0,0.4)');
            const pFallback = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#0f172a"/><circle cx="12" cy="8" r="4" fill="#94a3b8"/><path d="M5 21c1-5 4-7 7-7s6 2 7 7" fill="#94a3b8"/></svg>')}`;

            const leadersList = Array.isArray(g.leaders) && g.leaders.length > 0
              ? g.leaders
              : (g.leaderName ? [{ playerName: g.leaderName, headshot: g.leaderPhoto, statShort: g.leaderStats }] : []);

            const leadersHtml = leadersList.slice(0, 2).map((ldr: any) => {
              const pName = escapeTickerText(ldr.playerName || '');
              if (!pName) return '';
              const pImg = ldr.headshot ? String(ldr.headshot) : pFallback;
              const pStat = ldr.statShort ? `<span style="color:#93c5fd; font-weight:800; font-size:11px;">(${escapeTickerText(ldr.statShort)})</span>` : '';
              return (
                `<span style="display:inline-flex; align-items:center; gap:5px;">` +
                  `<img class="ticker-nba-player-photo" referrerPolicy="no-referrer" src="${pImg}" alt="${pName}" style="width:22px; height:22px; border-radius:50%; object-fit:cover; background:#0f172a; border:1.5px solid #ffd700;" onerror="this.onerror=null; this.src='${pFallback}';" />` +
                  `<strong style="color:#fde047; font-weight:800;">${pName}</strong>` +
                  pStat +
                `</span>`
              );
            }).filter(Boolean).join('<span style="color:rgba(255,255,255,0.35); margin:0 4px;">|</span>');

            const nbaDateTag = [g.dayLabel, g.timeLabel].filter(Boolean).join(' • ');
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-nba-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                (nbaDateTag ? `<span style="background:rgba(29,66,138,0.55); color:#ffdf00; font-size:10px; font-weight:900; padding:1px 7px; border-radius:4px; border:1px solid rgba(255,223,0,0.4);">${escapeTickerText(nbaDateTag)}</span>` : '') +
                `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-team-shield" referrerPolicy="no-referrer" src="${aLogo}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="this.style.display='none'" /><strong style="color:#ffffff;">${escapeTickerText(g.awayName)}</strong></span>` +
                (g.state !== 'pre'
                  ? `<span style="background:rgba(255,255,255,0.14); color:#ffffff; font-weight:900; padding:1px 7px; border-radius:5px;">${escapeTickerText(g.awayScore ?? '0')} x ${escapeTickerText(g.homeScore ?? '0')}</span>`
                  : `<strong style="color:#ffdf00; font-weight:900;">x</strong>`) +
                `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-team-shield" referrerPolicy="no-referrer" src="${hLogo}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="this.style.display='none'" /><strong style="color:#ffffff;">${escapeTickerText(g.homeName)}</strong></span>` +
                `<span style="background:${statusBg}; font-size:10px; font-weight:900; padding:1px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(g.statusText || 'NBA')}</span>` +
                (leadersHtml ? `<span style="color:rgba(255,255,255,0.4); margin:0 4px;">•</span>${leadersHtml}` : '') +
              `</div>`
            ];
          }
          break;
        }
        case 'espn_nfl': {
          label = "NFL"; className = "ticker-label lbl-placar";
          if (espnNflGamesList.length > 0) {
            const g = espnNflGamesList[currentEspnNflIdx % espnNflGamesList.length];
            currentEspnNflIdx = (currentEspnNflIdx + 1) % espnNflGamesList.length;
            const aLogo = g.awayLogo ? String(g.awayLogo) : getFallbackShieldSvg(g.awayName);
            const hLogo = g.homeLogo ? String(g.homeLogo) : getFallbackShieldSvg(g.homeName);
            const isFin = Boolean(g.isFinal || g.state === 'post');
            const statusBg = g.isLive ? 'rgba(239,68,68,0.28); color:#fca5a5; border:1px solid rgba(239,68,68,0.5)' : (isFin ? 'rgba(0,200,83,0.22); color:#6ee7b7; border:1px solid rgba(0,200,83,0.4)' : 'rgba(255,215,0,0.2); color:#fde047; border:1px solid rgba(255,215,0,0.4)');
            const nflDateTag = [g.dayLabel, g.timeLabel].filter(Boolean).join(' • ');
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-nba-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                (nflDateTag ? `<span style="background:rgba(1,51,105,0.65); color:#ffdf00; font-size:10px; font-weight:900; padding:1px 7px; border-radius:4px; border:1px solid rgba(255,223,0,0.4);">${escapeTickerText(nflDateTag)}</span>` : '') +
                `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-team-shield" referrerPolicy="no-referrer" src="${aLogo}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="this.style.display='none'" /><strong style="color:#ffffff;">${escapeTickerText(g.awayName)}</strong></span>` +
                (g.state !== 'pre' && g.awayScore !== null && g.homeScore !== null
                  ? `<span style="background:rgba(255,255,255,0.14); color:#ffffff; font-weight:900; padding:1px 7px; border-radius:5px;">${escapeTickerText(String(g.awayScore))} x ${escapeTickerText(String(g.homeScore))}</span>`
                  : `<strong style="color:#ffdf00; font-weight:900;">x</strong>`) +
                `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-team-shield" referrerPolicy="no-referrer" src="${hLogo}" alt="" style="width:20px; height:20px; border-radius:50%; background:#ffffff; padding:1px; object-fit:contain;" onerror="this.style.display='none'" /><strong style="color:#ffffff;">${escapeTickerText(g.homeName)}</strong></span>` +
                `<span style="background:${statusBg}; font-size:10px; font-weight:900; padding:1px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(g.statusText || 'NFL')}</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'espn_mma': {
          label = "MMA FIGHTCENTER"; className = "ticker-label lbl-placar";
          if (espnMmaBoutsList.length > 0) {
            const b = espnMmaBoutsList[currentEspnMmaIdx % espnMmaBoutsList.length];
            currentEspnMmaIdx = (currentEspnMmaIdx + 1) % espnMmaBoutsList.length;
            const fighterFallback = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#0f172a"/><circle cx="12" cy="8" r="4" fill="#94a3b8"/><path d="M5 21c1-5 4-7 7-7s6 2 7 7" fill="#94a3b8"/></svg>')}`;
            const proxyFighterTicker = (raw?: string) => {
              const u = String(raw || '').trim();
              if (!u) return fighterFallback;
              if (u.startsWith('data:') || u.startsWith('/api/')) return u;
              return `/api/image-proxy?url=${encodeURIComponent(u)}`;
            };
            const f1Logo = proxyFighterTicker(b.fighter1Logo);
            const f2Logo = proxyFighterTicker(b.fighter2Logo);
            const mmaDateTag = [b.eventName, b.dayLabel, b.timeLabel].filter(Boolean).join(' • ');
            const statusBg = b.isLive ? 'rgba(239,68,68,0.28); color:#fca5a5; border:1px solid rgba(239,68,68,0.5)' : (b.isFinal ? 'rgba(0,200,83,0.22); color:#6ee7b7; border:1px solid rgba(0,200,83,0.4)' : 'rgba(255,215,0,0.2); color:#fde047; border:1px solid rgba(255,215,0,0.4)');
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-nba-item" style="display:inline-flex; align-items:center; gap:8px;">` +
                (mmaDateTag ? `<span style="background:rgba(153,27,27,0.65); color:#ffdf00; font-size:10px; font-weight:900; padding:1px 7px; border-radius:4px; border:1px solid rgba(255,223,0,0.4);">${escapeTickerText(mmaDateTag)}</span>` : '') +
                `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-nba-player-photo" referrerPolicy="no-referrer" src="${f1Logo}" alt="" style="width:22px; height:22px; border-radius:50%; object-fit:cover; background:#0f172a; border:1.5px solid #ffd700;" onerror="this.onerror=null;this.src='${fighterFallback}'" /><strong style="color:#ffffff;">${escapeTickerText(b.fighter1Name)}</strong></span>` +
                `<strong style="color:#ffdf00; font-weight:900;">VS</strong>` +
                `<span style="display:inline-flex; align-items:center; gap:5px;"><img class="ticker-nba-player-photo" referrerPolicy="no-referrer" src="${f2Logo}" alt="" style="width:22px; height:22px; border-radius:50%; object-fit:cover; background:#0f172a; border:1.5px solid #ffd700;" onerror="this.onerror=null;this.src='${fighterFallback}'" /><strong style="color:#ffffff;">${escapeTickerText(b.fighter2Name)}</strong></span>` +
                (b.statusText ? `<span style="background:${statusBg}; font-size:10px; font-weight:900; padding:1px 6px; border-radius:4px; text-transform:uppercase;">${escapeTickerText(b.statusText)}</span>` : '') +
              `</div>`
            ];
          }
          break;
        }
        case 'meutimao_corinthians': {
          label = "MEU TIMÃO"; className = "ticker-label lbl-placar";
          const list = extraPortalsData.meutimao || [];
          if (list.length > 0) {
            const it = list[currentExtraPortalIdx.meutimao % list.length];
            currentExtraPortalIdx.meutimao++;
            const href = sanitizeExternalLink(it.link, 'https://www.meutimao.com.br/noticias-do-corinthians/');
            items = [`<div class="ticker-item"><a href="${href}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`];
          } else {
            items = [`<div class="ticker-item"><a href="https://www.meutimao.com.br/noticias-do-corinthians/" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">Meu Timão — Últimas notícias, jogos e bastidores do Corinthians</strong></a></div>`];
          }
          break;
        }
        case 'spfc_noticias': {
          label = "SÃO PAULO FC"; className = "ticker-label lbl-placar";
          const list = extraPortalsData.spfc || [];
          if (list.length > 0) {
            const it = list[currentExtraPortalIdx.spfc % list.length];
            currentExtraPortalIdx.spfc++;
            const href = sanitizeExternalLink(it.link, 'https://www.saopaulofc.net/noticias/');
            items = [`<div class="ticker-item"><a href="${href}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`];
          } else {
            items = [`<div class="ticker-item"><a href="https://www.saopaulofc.net/noticias/" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">São Paulo FC — Notícias oficiais do Tricolor Paulista</strong></a></div>`];
          }
          break;
        }
        case 'palmeiras_noticias': {
          label = "PALMEIRAS"; className = "ticker-label lbl-placar";
          const list = extraPortalsData.palmeiras || [];
          if (list.length > 0) {
            const it = list[currentExtraPortalIdx.palmeiras % list.length];
            currentExtraPortalIdx.palmeiras++;
            const href = sanitizeExternalLink(it.link, 'https://palmeiras.com.br/central-de-midia/noticias/');
            items = [`<div class="ticker-item"><a href="${href}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`];
          } else {
            items = [`<div class="ticker-item"><a href="https://palmeiras.com.br/central-de-midia/noticias/" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">Palmeiras — Central de Mídia e notícias do Verdão</strong></a></div>`];
          }
          break;
        }
        case 'santos_noticias': {
          label = "SANTOS FC"; className = "ticker-label lbl-placar";
          const list = extraPortalsData.santos || [];
          if (list.length > 0) {
            const it = list[currentExtraPortalIdx.santos % list.length];
            currentExtraPortalIdx.santos++;
            const href = sanitizeExternalLink(it.link, 'https://www.diariodopeixe.com.br/ultimas-noticias/');
            items = [`<div class="ticker-item"><a href="${href}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`];
          } else {
            items = [`<div class="ticker-item"><a href="https://www.diariodopeixe.com.br/ultimas-noticias/" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">Diário do Peixe — Últimas notícias do Santos FC</strong></a></div>`];
          }
          break;
        }
        case 'google_news': {
          label = "ÚLTIMAS DE HOJE"; className = "ticker-label";
          if (noticiasHojeList.length > 0) {
            const gn = noticiasHojeList[currentGoogleNewsIdx % noticiasHojeList.length];
            currentGoogleNewsIdx = (currentGoogleNewsIdx + 1) % noticiasHojeList.length;
            const timeBadge = gn.hora ? `<span style="background:rgba(0,156,59,0.28); color:var(--green-glow); font-weight:900; font-size:10.5px; padding:1px 6px; border-radius:4px; margin-right:6px;">${escapeTickerText(gn.hora)}</span>` : '';
            items = [
              `<div class="ticker-item">${timeBadge}<strong style="color:var(--yellow); font-weight:800; margin-right:6px;">[${escapeTickerText(gn.portal || 'HOJE')}]</strong> <span style="color:#ffffff; font-weight:700;">${escapeTickerText(gn.title)}</span></div>`
            ];
          } else {
            const gn = GOOGLE_NEWS_HEADLINES[currentGoogleNewsIdx % GOOGLE_NEWS_HEADLINES.length];
            currentGoogleNewsIdx = (currentGoogleNewsIdx + 1) % GOOGLE_NEWS_HEADLINES.length;
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:800;">[Google News • ${gn.secao}]:</strong> <span style="color:#ffffff; font-weight:700;">${gn.titulo}</span></div>`
            ];
          }
          break;
        }
        case 'ecovias_noticias': {
          label = "ECOVIAS IMIGRANTES"; className = "ticker-label lbl-clima";
          if (ecoviasNewsList.length > 0) {
            const it = ecoviasNewsList[currentEcoviasLiveIdx % ecoviasNewsList.length];
            currentEcoviasLiveIdx = (currentEcoviasLiveIdx + 1) % ecoviasNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.ecoviasimigrantes.com.br/noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          } else {
            const ecoItem = ECOVIAS_NOTICIAS_ITEMS[currentEcoviasIdx % ECOVIAS_NOTICIAS_ITEMS.length];
            currentEcoviasIdx = (currentEcoviasIdx + 1) % ECOVIAS_NOTICIAS_ITEMS.length;
            items = [
              `<div class="ticker-item"><a href="https://www.ecoviasimigrantes.com.br/noticias" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${ecoItem}</strong></a></div>`
            ];
          }
          break;
        }
        case 'policia_ssp_sp': {
          label = "SSP-SP NOTÍCIAS"; className = "ticker-label lbl-placar";
          const sspItem = SSP_SP_NOTICIAS_ITEMS[currentSspSpIdx % SSP_SP_NOTICIAS_ITEMS.length];
          currentSspSpIdx = (currentSspSpIdx + 1) % SSP_SP_NOTICIAS_ITEMS.length;
          items = [
            `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${sspItem}</strong></div>`
          ];
          break;
        }
        case 'bloomberg_noticias': {
          label = "BLOOMBERG LÍNEA"; className = "ticker-label lbl-economia";
          const blItem = BLOOMBERG_LINEA_ITEMS[currentBloombergIdx % BLOOMBERG_LINEA_ITEMS.length];
          currentBloombergIdx = (currentBloombergIdx + 1) % BLOOMBERG_LINEA_ITEMS.length;
          items = [
            `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${blItem}</strong></div>`
          ];
          break;
        }
        case 'agro_noticias': {
          label = "AGRO NOTÍCIAS"; className = "ticker-label lbl-data";
          const agroItem = AGRO_NOTICIAS_ITEMS[currentAgroIdx % AGRO_NOTICIAS_ITEMS.length];
          currentAgroIdx = (currentAgroIdx + 1) % AGRO_NOTICIAS_ITEMS.length;
          items = [
            `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${agroItem}</strong></div>`
          ];
          break;
        }
        case 'omelete_cinema': {
          label = "OMELETE & CINEMA"; className = "ticker-label lbl-info";
          const omItem = OMELETE_CINEMA_ITEMS[currentOmeleteIdx % OMELETE_CINEMA_ITEMS.length];
          currentOmeleteIdx = (currentOmeleteIdx + 1) % OMELETE_CINEMA_ITEMS.length;
          items = [
            `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${omItem}</strong></div>`
          ];
          break;
        }
        case 'aviacao_viagens': {
          label = "AEROIN & VIAGENS"; className = "ticker-label lbl-clima";
          const avItem = AVIACAO_VIAGENS_ITEMS[currentAviacaoIdx % AVIACAO_VIAGENS_ITEMS.length];
          currentAviacaoIdx = (currentAviacaoIdx + 1) % AVIACAO_VIAGENS_ITEMS.length;
          items = [
            `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${avItem}</strong></div>`
          ];
          break;
        }
        case 'sbt_sports_noticias': {
          label = "SBT SPORTS"; className = "ticker-label lbl-placar";
          if (sbtSportsNewsList.length > 0) {
            const it = sbtSportsNewsList[currentSbtSportsIdx % sbtSportsNewsList.length];
            currentSbtSportsIdx = (currentSbtSportsIdx + 1) % sbtSportsNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://sports.sbt.com.br/noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'gazeta_povo': {
          label = "GAZETA DO POVO"; className = "ticker-label lbl-data";
          if (gazetaPovoNewsList.length > 0) {
            const it = gazetaPovoNewsList[currentGazetaPovoLiveIdx % gazetaPovoNewsList.length];
            currentGazetaPovoLiveIdx = (currentGazetaPovoLiveIdx + 1) % gazetaPovoNewsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.gazetadopovo.com.br/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          } else {
            const gpItem = GAZETA_DO_POVO_ITEMS[currentGazetaIdx % GAZETA_DO_POVO_ITEMS.length];
            currentGazetaIdx = (currentGazetaIdx + 1) % GAZETA_DO_POVO_ITEMS.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:700;">${gpItem}</strong></div>`
            ];
          }
          break;
        }
        case 'otempo_ultimas': {
          label = "O TEMPO"; className = "ticker-label";
          if (otempoUltimasList.length > 0) {
            const it = otempoUltimasList[currentOTempoUltimasIdx % otempoUltimasList.length];
            currentOTempoUltimasIdx = (currentOTempoUltimasIdx + 1) % otempoUltimasList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.otempo.com.br/ultimas'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'otempo_sports': {
          label = "O TEMPO SPORTS"; className = "ticker-label lbl-placar";
          if (otempoSportsList.length > 0) {
            const it = otempoSportsList[currentOTempoSportsIdx % otempoSportsList.length];
            currentOTempoSportsIdx = (currentOTempoSportsIdx + 1) % otempoSportsList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.otempo.com.br/sports'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'bbc_brasil': {
          label = "BBC NEWS BRASIL"; className = "ticker-label lbl-info";
          if (bbcBrasilList.length > 0) {
            const it = bbcBrasilList[currentBbcBrasilIdx % bbcBrasilList.length];
            currentBbcBrasilIdx = (currentBbcBrasilIdx + 1) % bbcBrasilList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.bbc.com/portuguese/topics/c340q430z4vt'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'camara_noticias': {
          label = "CÂMARA NOTÍCIAS"; className = "ticker-label lbl-economia";
          if (camaraNoticiasList.length > 0) {
            const it = camaraNoticiasList[currentCamaraIdx % camaraNoticiasList.length];
            currentCamaraIdx = (currentCamaraIdx + 1) % camaraNoticiasList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.camara.leg.br/noticias/ultimas'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'poder360_noticias': {
          label = "PODER360"; className = "ticker-label lbl-economia";
          if (poder360List.length > 0) {
            const it = poder360List[currentPoder360Idx % poder360List.length];
            currentPoder360Idx = (currentPoder360Idx + 1) % poder360List.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://www.poder360.com.br/poder-hoje/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'educamais_biologia': {
          label = "ENEM • BIOLOGIA"; className = "ticker-label lbl-data";
          if (educamaisBiologiaList.length > 0) {
            const it = educamaisBiologiaList[currentEducamaisIdx % educamaisBiologiaList.length];
            currentEducamaisIdx = (currentEducamaisIdx + 1) % educamaisBiologiaList.length;
            const resumoHtml = it.summary
              ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup"><a href="${it.link || 'https://www.educamaisbrasil.com.br/enem/biologia'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); font-weight:900;">[${escapeTickerText(it.title)}]:</strong> <span style="color:#ffffff; font-weight:800;">Biologia ENEM</span>${resumoHtml}</a></div>`
            ];
          }
          break;
        }
        case 'todamateria_biologia': {
          label = "TODA MATÉRIA BIOLOGIA"; className = "ticker-label lbl-clima";
          if (todamateriaBiologiaList.length > 0) {
            const it = todamateriaBiologiaList[currentTodaMateriaIdx % todamateriaBiologiaList.length];
            currentTodaMateriaIdx = (currentTodaMateriaIdx + 1) % todamateriaBiologiaList.length;
            const resumoHtml = it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : '';
            items = [
              `<div class="ticker-item ticker-keep-markup"><a href="${it.link || 'https://www.todamateria.com.br/biologia/zoologia/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:var(--yellow); font-weight:900;">[${escapeTickerText(it.tema)}]:</strong> <strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${resumoHtml}</a></div>`
            ];
          }
          break;
        }
        case 'noticias_tv_televisao': {
          label = "TELEVISÃO • TV"; className = "ticker-label lbl-tv";
          if (noticiasTvTelevisaoList.length > 0) {
            const it = noticiasTvTelevisaoList[currentNoticiasTvTelevisaoIdx % noticiasTvTelevisaoList.length];
            currentNoticiasTvTelevisaoIdx = (currentNoticiasTvTelevisaoIdx + 1) % noticiasTvTelevisaoList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://noticiasdatv.uol.com.br/canal/televisao-1'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'oplanetatv_noticias': {
          label = "O PLANETA TV"; className = "ticker-label lbl-tv";
          if (oplanetaTvNoticiasList.length > 0) {
            const it = oplanetaTvNoticiasList[currentOPlanetaTvNoticiasIdx % oplanetaTvNoticiasList.length];
            currentOPlanetaTvNoticiasIdx = (currentOPlanetaTvNoticiasIdx + 1) % oplanetaTvNoticiasList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://oplanetatv.clickgratis.com.br/noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'oplanetatv_bastidores': {
          label = "BASTIDORES TV"; className = "ticker-label lbl-data";
          if (oplanetaTvBastidoresList.length > 0) {
            const it = oplanetaTvBastidoresList[currentOPlanetaTvBastidoresIdx % oplanetaTvBastidoresList.length];
            currentOPlanetaTvBastidoresIdx = (currentOPlanetaTvBastidoresIdx + 1) % oplanetaTvBastidoresList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://oplanetatv.clickgratis.com.br/noticias/bastidores/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'petlove_noticias': {
          label = "PETLOVE NOTÍCIAS"; className = "ticker-label lbl-info";
          if (petloveNoticiasList.length > 0) {
            const it = petloveNoticiasList[currentPetloveNoticiasIdx % petloveNoticiasList.length];
            currentPetloveNoticiasIdx = (currentPetloveNoticiasIdx + 1) % petloveNoticiasList.length;
            const resumoHtml = it.summary
              ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup"><a href="${it.link || 'https://www.petlove.com.br/dicas/petlovers/noticias'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${resumoHtml}</a></div>`
            ];
          }
          break;
        }
        case 'brasil_caminhoneiro': {
          label = "BRASIL CAMINHONEIRO"; className = "ticker-label lbl-data";
          if (brasilCaminhoneiroList.length > 0) {
            const it = brasilCaminhoneiroList[currentBrasilCaminhoneiroIdx % brasilCaminhoneiroList.length];
            currentBrasilCaminhoneiroIdx = (currentBrasilCaminhoneiroIdx + 1) % brasilCaminhoneiroList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://brasilcaminhoneiro.com.br/category/noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'artesp_trafego': {
          label = "ARTESP RODOVIAS"; className = "ticker-label lbl-clima";
          if (artespTrafegoList.length > 0) {
            const it = artespTrafegoList[currentArtespIdx % artespTrafegoList.length];
            currentArtespIdx = (currentArtespIdx + 1) % artespTrafegoList.length;
            const alertTag = it.hasAlert
              ? `<span style="background:#ef4444; color:#ffffff; font-weight:900; font-size:10px; padding:1px 6px; border-radius:4px; margin-right:6px; text-transform:uppercase;">ATENÇÃO</span>`
              : `<span style="background:rgba(0,156,59,0.28); color:var(--yellow); font-weight:900; font-size:10px; padding:1px 6px; border-radius:4px; margin-right:6px; text-transform:uppercase;">RODOVIA SP</span>`;
            items = [
              `<div class="ticker-item ticker-keep-markup"><a href="${it.link || 'https://ccm.artesp.sp.gov.br/rodovias/trafego'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;">${alertTag}<strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'penaestrada_noticias': {
          label = "PÉ NA ESTRADA"; className = "ticker-label lbl-data";
          if (penaEstradaList.length > 0) {
            const it = penaEstradaList[currentPenaEstradaIdx % penaEstradaList.length];
            currentPenaEstradaIdx = (currentPenaEstradaIdx + 1) % penaEstradaList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://penaestrada.com.br/noticias/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'mobilidade_sampa': {
          label = "MOBILIDADE SAMPA"; className = "ticker-label lbl-clima";
          if (mobilidadeSampaList.length > 0) {
            const it = mobilidadeSampaList[currentMobilidadeSampaIdx % mobilidadeSampaList.length];
            currentMobilidadeSampaIdx = (currentMobilidadeSampaIdx + 1) % mobilidadeSampaList.length;
            items = [
              `<div class="ticker-item"><a href="${it.link || 'https://mobilidadesampa.com.br/'}" target="_blank" rel="noopener noreferrer" style="color:inherit; text-decoration:none;"><strong style="color:#ffffff; font-weight:700;">${escapeTickerText(it.title)}</strong></a></div>`
            ];
          }
          break;
        }
        case 'perdigao_receitas': {
          label = "PERDIGÃO RECEITAS"; className = "ticker-label lbl-data";
          const rec = perdigaoReceitaDia || (perdigaoReceitasList.length > 0 ? perdigaoReceitasList[Math.abs(getDayOfYear() % perdigaoReceitasList.length)] : null);
          if (rec && rec.nome) {
            const imgUrl = rec.imagem ? `/api/image-proxy?url=${encodeURIComponent(rec.imagem)}` : '';
            const imgHtml = imgUrl
              ? `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; flex-shrink:0;"><img src="${imgUrl}" alt="" class="ticker-oferta-img" style="width:100%; height:100%; object-fit:cover; border-radius:4px; display:block;" onerror="this.parentElement.style.display='none'" /></span>`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                imgHtml +
                `<strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(rec.nome)}</strong>` +
                `<span style="background:rgba(255,215,0,0.2); color:#fde047; font-size:10.5px; font-weight:900; padding:1px 7px; border-radius:4px;">${escapeTickerText(rec.tempoMinutos)}</span>` +
                `<span style="background:rgba(0,200,83,0.22); color:#6ee7b7; font-size:10.5px; font-weight:900; padding:1px 7px; border-radius:4px;">${escapeTickerText(rec.porcoes)}</span>` +
                (rec.categoria ? `<span style="color:#e2e8f0; font-weight:600;">— ${escapeTickerText(rec.categoria)}</span>` : '') +
              `</div>`
            ];
          }
          break;
        }
        case 'sadia_receitas': {
          label = "SADIA RECEITAS"; className = "ticker-label lbl-data";
          const rec = sadiaReceitaDia || (sadiaReceitasList.length > 0 ? sadiaReceitasList[Math.abs(getDayOfYear() % sadiaReceitasList.length)] : null);
          if (rec && rec.nome) {
            const imgUrl = rec.imagem ? `/api/image-proxy?url=${encodeURIComponent(rec.imagem)}` : '';
            const imgHtml = imgUrl
              ? `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; flex-shrink:0;"><img src="${imgUrl}" alt="" class="ticker-oferta-img" style="width:100%; height:100%; object-fit:cover; border-radius:4px; display:block;" onerror="this.parentElement.style.display='none'" /></span>`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                imgHtml +
                `<strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(rec.nome)}</strong>` +
                `<span style="background:rgba(255,215,0,0.2); color:#fde047; font-size:10.5px; font-weight:900; padding:1px 7px; border-radius:4px;">${escapeTickerText(rec.tempoMinutos)}</span>` +
                `<span style="background:rgba(0,200,83,0.22); color:#6ee7b7; font-size:10.5px; font-weight:900; padding:1px 7px; border-radius:4px;">${escapeTickerText(rec.porcoes)}</span>` +
                (rec.categoria ? `<span style="color:#e2e8f0; font-weight:600;">— ${escapeTickerText(rec.categoria)}</span>` : '') +
              `</div>`
            ];
          }
          break;
        }
        case 'sadia_produtos': {
          label = "PRODUTOS SADIA"; className = "ticker-label lbl-placar";
          if (sadiaProdutosList.length > 0) {
            const prod = sadiaProdutosList[currentSadiaProdIdx % sadiaProdutosList.length];
            currentSadiaProdIdx = (currentSadiaProdIdx + 1) % sadiaProdutosList.length;
            const fallbackImg = 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=400&q=80';
            const imgSrc = prod.imagem ? `/api/image-proxy?url=${encodeURIComponent(prod.imagem)}` : fallbackImg;
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0;">` +
                  `<img src="${imgSrc}" alt="${escapeTickerText(prod.nome)}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:contain; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${escapeTickerText(prod.nome)}:</strong> ` +
                `<span style="color:var(--green-glow); font-weight:900; margin:0 4px;">${escapeTickerText(prod.valor)}</span>` +
                `<span style="color:#fde047; font-weight:700;">• Onde comprar: ${escapeTickerText(prod.ondeComprar)}</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'perdigao_produtos': {
          label = "PRODUTOS PERDIGÃO"; className = "ticker-label lbl-placar";
          if (perdigaoProdutosList.length > 0) {
            const prod = perdigaoProdutosList[currentPerdigaoProdIdx % perdigaoProdutosList.length];
            currentPerdigaoProdIdx = (currentPerdigaoProdIdx + 1) % perdigaoProdutosList.length;
            const fallbackImg = 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=400&q=80';
            const imgSrc = prod.imagem ? `/api/image-proxy?url=${encodeURIComponent(prod.imagem)}` : fallbackImg;
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; box-shadow:0 1px 4px rgba(0,0,0,0.35); flex-shrink:0;">` +
                  `<img src="${imgSrc}" alt="${escapeTickerText(prod.nome)}" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:contain; border-radius:4px; display:block;" onerror="this.onerror=null; this.src='${fallbackImg}'" />` +
                `</span>` +
                `<strong style="color:#ffffff;">${escapeTickerText(prod.nome)}:</strong> ` +
                `<span style="color:var(--green-glow); font-weight:900; margin:0 4px;">${escapeTickerText(prod.valor)}</span>` +
                `<span style="color:#fde047; font-weight:700;">• Onde comprar: ${escapeTickerText(prod.ondeComprar)}</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'friboi_mais': {
          label = "AÇOUGUE FRIBOI+"; className = "ticker-label lbl-economia";
          if (friboiMaisList.length > 0) {
            const it = friboiMaisList[currentFriboiMaisIdx % friboiMaisList.length];
            currentFriboiMaisIdx = (currentFriboiMaisIdx + 1) % friboiMaisList.length;
            const imgUrl = it.imagem ? (it.imagem.startsWith('http') ? `/api/image-proxy?url=${encodeURIComponent(it.imagem)}` : it.imagem) : '';
            const imgHtml = imgUrl
              ? `<span class="ticker-oferta-img-wrap" style="display:inline-flex; align-items:center; justify-content:center; width:26px; height:26px; background:#ffffff; border-radius:6px; padding:2px; flex-shrink:0;"><img src="${imgUrl}" alt="" class="ticker-oferta-img" referrerpolicy="no-referrer" style="width:100%; height:100%; object-fit:cover; border-radius:4px; display:block;" onerror="this.parentElement.style.display='none'" /></span>`
              : '';
            const cutName = it.nome || it.titulo || 'Corte Friboi+';
            items = [
              `<div class="ticker-item ticker-keep-markup" style="display:inline-flex; align-items:center; gap:8px;">` +
                imgHtml +
                `<strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(cutName)}</strong>` +
                (it.valor ? `<span style="background:rgba(0,156,59,0.35); border:1px solid #00ff88; color:#00ff88; font-weight:900; padding:1px 7px; border-radius:4px; font-size:12px;">${escapeTickerText(it.valor)}</span>` : '') +
                (it.descricao ? ` — <span style="color:#ffffff; font-weight:600;">${escapeTickerText(it.descricao)}</span>` : '') +
              `</div>`
            ];
          }
          break;
        }
        case 'agrolink_noticias': {
          label = "AGROLINK"; className = "ticker-label lbl-data";
          if (agrolinkNoticiasList.length > 0) {
            const it = agrolinkNoticiasList[currentAgrolinkIdx % agrolinkNoticiasList.length];
            currentAgrolinkIdx = (currentAgrolinkIdx + 1) % agrolinkNoticiasList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'paraibahub_ultimas': {
          label = "PARAÍBA HUB"; className = "ticker-label";
          if (paraibaHubList.length > 0) {
            const it = paraibaHubList[currentParaibaHubIdx % paraibaHubList.length];
            currentParaibaHubIdx = (currentParaibaHubIdx + 1) % paraibaHubList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'policiacivilpb_noticias': {
          label = "POLÍCIA CIVIL PB"; className = "ticker-label lbl-placar";
          if (policiaCivilPbList.length > 0) {
            const it = policiaCivilPbList[currentPoliciaCivilPbIdx % policiaCivilPbList.length];
            currentPoliciaCivilPbIdx = (currentPoliciaCivilPbIdx + 1) % policiaCivilPbList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'enel_noticias': {
          label = "ENEL BRASIL"; className = "ticker-label lbl-economia";
          if (enelNoticiasList.length > 0) {
            const it = enelNoticiasList[currentEnelNoticiasIdx % enelNoticiasList.length];
            currentEnelNoticiasIdx = (currentEnelNoticiasIdx + 1) % enelNoticiasList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'fuxicogospel_noticias': {
          label = "FUXICO GOSPEL"; className = "ticker-label lbl-data";
          if (fuxicoGospelList.length > 0) {
            const it = fuxicoGospelList[currentFuxicoGospelIdx % fuxicoGospelList.length];
            currentFuxicoGospelIdx = (currentFuxicoGospelIdx + 1) % fuxicoGospelList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'ntgospel_noticias': {
          label = "NT GOSPEL"; className = "ticker-label lbl-data";
          if (ntGospelList.length > 0) {
            const it = ntGospelList[currentNtGospelIdx % ntGospelList.length];
            currentNtGospelIdx = (currentNtGospelIdx + 1) % ntGospelList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'senado_noticias': {
          label = "SENADO FEDERAL"; className = "ticker-label lbl-economia";
          if (senadoNoticiasList.length > 0) {
            const it = senadoNoticiasList[currentSenadoNoticiasIdx % senadoNoticiasList.length];
            currentSenadoNoticiasIdx = (currentSenadoNoticiasIdx + 1) % senadoNoticiasList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'vagalume_news': {
          label = "VAGALUME NEWS"; className = "ticker-label lbl-musica";
          if (vagalumeNewsList.length > 0) {
            const it = vagalumeNewsList[currentVagalumeNewsIdx % vagalumeNewsList.length];
            currentVagalumeNewsIdx = (currentVagalumeNewsIdx + 1) % vagalumeNewsList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${it.summary ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary)}</span>` : ''}</div>`
            ];
          }
          break;
        }
        case 'boas_festas': {
          label = "BOAS FESTAS 2027"; className = "ticker-label lbl-natal";
          const festMsgs = [
            `<strong style="color:var(--yellow); font-weight:900;">FELIZ NATAL E PRÓSPERO ANO NOVO DE 2027!</strong> <span style="color:#ffffff; font-weight:700;">A equipe da Rádio Brasil Líder FM 87,9 deseja a você e toda a sua família um Natal abençoado e um 2027 repleto de paz, saúde e grandes conquistas!</span>`,
            `<strong style="color:#4ade80; font-weight:900;">BOAS FESTAS NA BRASIL LÍDER FM 87,9!</strong> <span style="color:#ffffff; font-weight:700;">Desejamos um Feliz Natal iluminado e um Ano Novo de 2027 com muita alegria, fé e música boa 24 horas no ar com você!</span>`
          ];
          const festPick = festMsgs[Math.floor(Date.now() / 30000) % festMsgs.length];
          items = [`<div class="ticker-item">${festPick}</div>`];
          break;
        }
        case 'cantores_gospel': {
          label = "CANTORES GOSPEL A-Z"; className = "ticker-label lbl-gospel";
          if (gospelSingersList.length > 0) {
            const totalSingers = gospelSingersList.length;
            const sIdx = computeHourlySingerIndex(Date.now(), totalSingers);
            currentGospelSingerIdx = sIdx;
            const singer = gospelSingersList[sIdx];
            const thumbHtml = singer.thumb
              ? `<img src="${escapeTickerText(singer.thumb)}" alt="" referrerpolicy="no-referrer" style="width:22px;height:22px;border-radius:50%;object-fit:cover;margin-right:7px;vertical-align:middle;border:1px solid rgba(255,255,255,0.35);" onerror="this.style.display='none'" />`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-gospel-singer-item">${thumbHtml}<span style="background:rgba(16,185,129,0.22);border:1px solid rgba(16,185,129,0.5);color:#86efac;font-size:10px;font-weight:900;padding:1px 6px;border-radius:4px;margin-right:7px;">${sIdx + 1}/${totalSingers}</span><strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(singer.name)}:</strong> <span style="color:#f8fafc; font-weight:600; margin-left:4px;">${escapeTickerText(singer.summary || 'Artista da música cristã contemporânea do Brasil.')}</span></div>`
            ];
          }
          break;
        }
        case 'milhas123': {
          label = "123MILHAS PROMO"; className = "ticker-label lbl-oferta";
          const cards = milhas123PromoData?.cards || [];
          if (cards.length > 0) {
            const cIdx = currentMilhas123CardIdx % cards.length;
            currentMilhas123CardIdx = (currentMilhas123CardIdx + 1) % cards.length;
            const card = cards[cIdx];
            const headlineText = milhas123PromoData?.headline || 'VOOS COM ATÉ 50% DE DESCONTO';
            const badgeHtml = card.badge
              ? `<span style="background:#ef4444;color:#ffffff;font-size:10px;font-weight:900;padding:1px 6px;border-radius:4px;margin:0 6px;">${escapeTickerText(card.badge)}</span>`
              : '';
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-123milhas-item"><span style="background:rgba(250,204,21,0.2);border:1px solid rgba(250,204,21,0.5);color:#fde047;font-size:10px;font-weight:900;padding:1px 6px;border-radius:4px;margin-right:7px;">${escapeTickerText(headlineText)}</span><strong style="color:#ffffff;font-weight:900;">${escapeTickerText(card.destination)}</strong>${badgeHtml}<span style="color:#e2e8f0;font-weight:700;margin-left:4px;">${escapeTickerText(card.summary)}</span></div>`
            ];
          }
          break;
        }
        case 'goal_mercado': {
          label = "MERCADO DA BOLA"; className = "ticker-label lbl-placar";
          if (goalMercadoList.length > 0) {
            const it = goalMercadoList[currentGoalMercadoIdx % goalMercadoList.length];
            currentGoalMercadoIdx = (currentGoalMercadoIdx + 1) % goalMercadoList.length;
            const summaryHtml = it.summary
              ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary.slice(0, 150))}</span>`
              : '';
            items = [
              `<div class="ticker-item"><strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(it.title)}</strong>${summaryHtml}</div>`
            ];
          }
          break;
        }
        case 'revistaoeste_noticias': {
          label = "REVISTA OESTE"; className = "ticker-label lbl-data";
          if (revistaOesteList.length > 0) {
            const it = revistaOesteList[currentRevistaOesteIdx % revistaOesteList.length];
            currentRevistaOesteIdx = (currentRevistaOesteIdx + 1) % revistaOesteList.length;
            const summaryHtml = it.summary
              ? ` — <span style="color:#e2e8f0; font-weight:600;">${escapeTickerText(it.summary.slice(0, 140))}</span>`
              : '';
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong>${summaryHtml}</div>`
            ];
          }
          break;
        }
        case 'climatempo_noticias': {
          label = "CLIMATEMPO NOTÍCIAS"; className = "ticker-label lbl-clima";
          if (climatempoNoticiasList.length > 0) {
            const it = climatempoNoticiasList[currentClimatempoNoticiasIdx % climatempoNoticiasList.length];
            currentClimatempoNoticiasIdx = (currentClimatempoNoticiasIdx + 1) % climatempoNoticiasList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong></div>`
            ];
          }
          break;
        }
        case 'estradas_noticias': {
          label = "ESTRADAS"; className = "ticker-label lbl-transito";
          if (estradasNoticiasList.length > 0) {
            const it = estradasNoticiasList[currentEstradasNoticiasIdx % estradasNoticiasList.length];
            currentEstradasNoticiasIdx = (currentEstradasNoticiasIdx + 1) % estradasNoticiasList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong></div>`
            ];
          }
          break;
        }
        case 'terra_noticias': {
          label = "TERRA NOTÍCIAS"; className = "ticker-label lbl-data";
          if (terraNoticiasList.length > 0) {
            const it = terraNoticiasList[currentTerraNoticiasIdx % terraNoticiasList.length];
            currentTerraNoticiasIdx = (currentTerraNoticiasIdx + 1) % terraNoticiasList.length;
            items = [
              `<div class="ticker-item"><strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong></div>`
            ];
          }
          break;
        }
        case 'horoscopo_dia': {
          ensureDailyHoroscopeLoaded();
          const zodiacToday = getDailyZodiacSignInfo(new Date(), liveHoroscopeReadings);
          label = "SIGNO DE HOJE"; className = "ticker-label lbl-data";
          if (zodiacToday && zodiacToday.name && zodiacToday.reading) {
            items = [
              `<div class="ticker-item ticker-keep-markup ticker-signo-item" style="display:inline-flex; align-items:center; gap:7px;">` +
              `<img src="${zodiacToday.iconUrl}" alt="${escapeTickerText(zodiacToday.name)}" class="ticker-sign-img" />` +
              `<strong style="color:var(--yellow); font-weight:900;">${escapeTickerText(zodiacToday.name.toUpperCase())}:</strong> ` +
              `<span style="color:#ffffff; font-weight:700;">${escapeTickerText(zodiacToday.reading)}</span>` +
              `</div>`
            ];
          }
          break;
        }
        case 'google_news_saude': {
          label = "GOOGLE SAÚDE"; className = "ticker-label lbl-info";
          if (googleNewsSaudeList.length > 0) {
            const it = googleNewsSaudeList[currentGoogleNewsSaudeIdx % googleNewsSaudeList.length];
            currentGoogleNewsSaudeIdx = (currentGoogleNewsSaudeIdx + 1) % googleNewsSaudeList.length;
            const sourceBadge = it.source
              ? `<span style="background:rgba(0,156,59,0.28); color:var(--green-glow); font-weight:900; font-size:10.5px; padding:1px 6px; border-radius:4px; margin-right:6px;">${escapeTickerText(it.source)}</span>`
              : '';
            items = [
              `<div class="ticker-item">${sourceBadge}<strong style="color:#ffffff; font-weight:800;">${escapeTickerText(it.title)}</strong></div>`
            ];
          }
          break;
        }
      }
      if (items && items.length > 0) return { state, label, className, items, isFallback: false };
      attempts++;
    }
    if (allNewsPool.length > 0) {
      const fbNews = allNewsPool[currentNewsIndex % allNewsPool.length];
      currentNewsIndex = (currentNewsIndex + 1) % allNewsPool.length;
      return { state: 'noticias', label: "NOTÍCIAS", className: "ticker-label", items: [fbNews], isFallback: activeTickerTopicFilter !== 'all' };
    }
    const horaAgora = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());
    return {
      state: 'hora',
      label: "HORA CERTA",
      className: "ticker-label lbl-hora",
      items: [`<div class="ticker-item"><strong style="color:var(--yellow);">HORÁRIO OFICIAL DE BRASÍLIA:</strong> <strong style="color:#ffffff; font-size:14px; margin:0 6px;">${horaAgora}</strong> — <span style="color:var(--green-glow); font-weight:800;">Rádio Brasil Líder FM • Ao Vivo 24 Horas!</span></div>`],
      isFallback: true
    };
  }

  // Preserva os escudos, capas de desenhos, fotos de jogadores NBA/oGol, ícones de estação e remove links externos e prefixos redundantes
  function stripDuplicateTickerPrefix(html: string, label: string): string {
    if (!html || !label) return html;
    const normStr = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    const normLabel = normStr(label);
    if (!normLabel) return html;

    let out = html;
    const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const cleanLabelRaw = label.replace(/[•\-—]/g, ' ').replace(/\s+/g, ' ').trim();
    if (cleanLabelRaw.length >= 3) {
      const variants = [
        label.trim(),
        cleanLabelRaw,
        cleanLabelRaw.replace(/\s+/g, '\\s+')
      ];
      for (const v of variants) {
        const prefixRe = new RegExp(`^(\\s*(?:<[^>]+>\\s*)*)${escapeRe(v)}\\s*[:\\-–—•]+\\s*`, 'i');
        out = out.replace(prefixRe, '$1');
      }
    }

    // Remove badge inicial dentro do ticker-item somente quando for uma etiqueta curta idêntica ao rótulo fixo (#tickerLabelText)
    try {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = out;
      const rootItem = wrapper.querySelector('.ticker-item') || wrapper.firstElementChild;
      if (rootItem && rootItem.firstElementChild) {
        const firstEl = rootItem.firstElementChild as HTMLElement;
        const firstText = normStr(firstEl.textContent || '');
        const tag = firstEl.tagName.toLowerCase();
        if ((tag === 'span' || tag === 'strong' || tag === 'b') && firstText && firstText.length <= 32 && (firstText === normLabel || normLabel.includes(firstText) || firstText.includes(normLabel))) {
          if (!firstEl.querySelector('img, svg, button') && rootItem.children.length > 1) {
            firstEl.remove();
            out = wrapper.innerHTML;
          }
        }
      }
    } catch {}
    return out;
  }

  function cleanTickerItemHtml(html: string): string {
    if (!html) return '';
    // Nunca permite links clicáveis <a href> dentro do letreiro para impedir saída acidental da página no modo celular
    const withoutAnchors = html
      .replace(/<a\b[^>]*>/gi, '<span style="color:inherit;text-decoration:none;">')
      .replace(/<\/a>/gi, '</span>');

    if (
      withoutAnchors.includes('ticker-keep-markup') ||
      withoutAnchors.includes('ticker-special-audio-item') ||
      withoutAnchors.includes('ticker-action-btn') ||
      withoutAnchors.includes('biblioteca-pregador-item') ||
      withoutAnchors.includes('futebol-natv-item') ||
      withoutAnchors.includes('jogos-5min-item') ||
      withoutAnchors.includes('vigaristas-item') ||
      withoutAnchors.includes('ticker-weather-item') ||
      withoutAnchors.includes('weather-3d-icon-wrap') ||
      withoutAnchors.includes('ticker-escudo-estado') ||
      withoutAnchors.includes('ticker-bandeira-img') ||
      withoutAnchors.includes('ticker-cartoon-item') ||
      withoutAnchors.includes('ticker-cartoon-cover') ||
      withoutAnchors.includes('ticker-car-item') ||
      withoutAnchors.includes('ticker-car-img') ||
      withoutAnchors.includes('ticker-season-item') ||
      withoutAnchors.includes('ticker-season-icon') ||
      withoutAnchors.includes('ticker-nba-item') ||
      withoutAnchors.includes('ticker-nba-player-photo') ||
      withoutAnchors.includes('ticker-ogol-player-photo') ||
      withoutAnchors.includes('tv-guide-ticker-item') ||
      withoutAnchors.includes('tv-program-ticker-item') ||
      withoutAnchors.includes('ticker-team-shield') ||
      withoutAnchors.includes('ticker-team-logo') ||
      withoutAnchors.includes('ticker-oferta-img') ||
      withoutAnchors.includes('ticker-oferta-img-wrap') ||
      withoutAnchors.includes('ticker-cotacao-item') ||
      withoutAnchors.includes('ticker-cotacao-icon') ||
      withoutAnchors.includes('ticker-redecanais-cover') ||
      withoutAnchors.includes('ticker-gospel-singer-item') ||
      withoutAnchors.includes('ticker-123milhas-item') ||
      withoutAnchors.includes('ticker-signo-item') ||
      withoutAnchors.includes('ticker-sign-img') ||
      withoutAnchors.includes('redecanais') ||
      withoutAnchors.includes('oferta_atacadao') ||
      withoutAnchors.includes('Atacadão') ||
      withoutAnchors.includes('atacadao') ||
      withoutAnchors.includes('GUIA DOS CURIOSOS') ||
      withoutAnchors.includes('CURIOSIDADE DO DIA') ||
      withoutAnchors.includes('FATOS DO DIA') ||
      withoutAnchors.includes('HOJE É DIA') ||
      withoutAnchors.includes('ABOBRINHAS DO DIA') ||
      withoutAnchors.includes('PERGUNTA CURIOSA') ||
      withoutAnchors.includes('ANIVERSÁRIOS')
    ) {
      return withoutAnchors.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu, '');
    }
    let sanitized = withoutAnchors
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
      .replace(/<i\b[^>]*class="[^"]*fa-[^"]*"[^>]*>[\s\S]*?<\/i>/gi, '')
      .replace(/<i\b[^>]*>\s*<\/i>/gi, '');

    sanitized = sanitized
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu, '')
      .replace(/MODA\s*&\s*ESTILO\s*:?\s*/gi, '')
      .replace(/SAÚDE\s*&\s*BEM-ESTAR\s*:?\s*/gi, '')
      .replace(/ENQUETE\s+DO\s+DIA\s*:?\s*/gi, '')
      .replace(/PASSAGENS\s+PROMO\s*:?\s*/gi, '')
      .replace(/ETIQUETA\s+SOCIAL\s*:?\s*/gi, '')
      .replace(/RÁDIO\s+2\s+JORNALISMO\s*(\([^)]*\))?\s*:?\s*/gi, '')
      .replace(/ÁUDIO\s+NOTÍCIA\s*:?\s*/gi, '')
      .replace(/\bTEMA\s*:\s*/gi, '')
      .replace(/AGÊNCIA\s+SP\s*(\([^)]*\))?\s*:?\s*/gi, '')
      .replace(/PETLOVE\s+BEM-ESTAR\s*:?\s*/gi, '')
      .replace(/DESENHO\s+RETRÔ\s*:?\s*/gi, '')
      .replace(/BILLBOARD\s+BRASIL\s*:?\s*/gi, '')
      .replace(/SHOWS\s*&\s*TURNÊS\s*:?\s*/gi, '')
      .replace(/TOP\s+3\s+DA\s+SEMANA\s*:?\s*/gi, '')
      .replace(/PRODUTO\s+EM\s+DESTAQUE\s*:?\s*/gi, '')
      .replace(/AUTOESPORTE\s*:?\s*/gi, '')
      .replace(/RECEITA\s+DO\s+DIA\s*:?\s*/gi, '')
      .replace(/TUDOGOSTOSO\s*:?\s*/gi, '')
      .replace(/BOLETIM\s+RÁDIO\s+2\s*:?\s*/gi, '')
      .replace(/PORTAL\s+190\s+PM-SP\s*:?\s*/gi, '');
    return sanitized;
  }

  // Regra: Presente Diário atualizado exatamente para a data de hoje (com texto e áudio oficial)
  async function carregarPresenteDiarioTransMundial() {
    try {
      const res = await fetch('/api/presentediario');
      if (res.ok) {
        const d = await res.json();
        if (d && d.title) {
          const spToday = new Intl.DateTimeFormat('pt-BR', {
            timeZone: 'America/Sao_Paulo',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          }).format(new Date());
          devocionalDoDia = {
            title: d.title,
            verse: d.reference ? `${d.reference} — "${d.keyVerse}"` : (d.keyVerse || ''),
            reflection: d.excerpt || '',
            source: 'Rádio Trans Mundial',
            date: d.date || spToday,
            audioUrl: d.audioUrl || '',
            link: d.link || 'https://presentediario.transmundial.org.br/',
            author: d.author || 'Rádio Trans Mundial'
          };
          if (d.audioUrl) {
            tickerSpecialTrackRegistry.set('presente_diario_hoje', {
              id: 'presente_diario_hoje',
              title: d.title || 'Presente Diário',
              artist: d.author || 'Rádio Trans Mundial',
              audioUrl: d.audioUrl,
              kind: 'devocional'
            });
          }
          devocionalFilaHora = true;
          wakeTickerForLoadedTopics(['presente_diario']);
        }
      }
    } catch {}
  }

  const notifiedStarting5Min = new Set<string>();
  const notifiedStarting0Min = new Set<string>();

  function getSaoPauloNowMinutes(): number {
    const now = new Date(getSyncedScheduleNowMs());
    try {
      const spStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now);
      const parts = spStr.split(':');
      if (parts.length === 2) {
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      }
    } catch {}
    return now.getHours() * 60 + now.getMinutes();
  }

  // Alerta fixo centralizado de 8 segundos embaixo do Principal para Futebol na TV (quando faltam 5 min ou na hora do início)
  function verificarFutebolNaTvAlertaLetreiro() {
    const allUpcoming = getCombinedUpcomingMatchesForTicker();
    if (!allUpcoming || allUpcoming.length === 0) return;

    for (const g of allUpcoming) {
      const diff = getMatchMinutesRemaining(g);
      if (diff === null) continue;
      const matchKey = `${(g.homeName || '').toLowerCase()}_${(g.awayName || '').toLowerCase()}_${g.time || ''}`;

      if (diff > 0 && diff <= 5 && !notifiedStarting5Min.has(matchKey)) {
        notifiedStarting5Min.add(matchKey);
        enqueueFixedCenterAlertBanner('futebol_tv', '', buildFiveMinuteCountdownItemHtml(g, diff));
      }

      if (diff === 0 && !notifiedStarting0Min.has(matchKey)) {
        notifiedStarting0Min.add(matchKey);
        enqueueFixedCenterAlertBanner('futebol_tv', 'COMEÇOU', buildFiveMinuteCountdownItemHtml(g, 0, true), true);
      }
    }
  }

  const tickerHistory: Array<{ state?: string; label: string; className: string; html: string }> = [];
  let currentTickerHistoryIndex = -1;
  const recentTickerFingerprints: string[] = [];

  let tickerWatchdogTimeout: any = null;
  let tickerAnimStartTime = 0;
  let tickerRemainingMs = 0;
  let tickerCurrentSpeedPxPerSec = 46;
  let activeFinalizeTickerPass: (() => void) | null = null;

  function scheduleTickerWatchdog(delayMs: number) {
    if (tickerWatchdogTimeout) {
      clearTimeout(tickerWatchdogTimeout);
      tickerWatchdogTimeout = null;
    }
    tickerWatchdogTimeout = setTimeout(() => {
      if (!isTickerAnimating || !activeFinalizeTickerPass) return;
      // Nunca interrompe enquanto pausado ou com aba oculta
      if (isTickerPaused || document.hidden) {
        scheduleTickerWatchdog(1200);
        return;
      }
      const track = $('ticker-track');
      const container = track?.parentElement as HTMLElement | null;
      if (track && container) {
        const trackRect = track.getBoundingClientRect();
        const contRect = container.getBoundingClientRect();
        // Se a última letra ainda não saiu completamente pela esquerda da barra, aguarda finalizar 100%
        if (trackRect.right > contRect.left + 2) {
          const remainingPx = Math.max(20, trackRect.right - contRect.left);
          const extraWaitMs = Math.min(8000, Math.max(700, Math.ceil((remainingPx / tickerCurrentSpeedPxPerSec) * 1000) + 400));
          scheduleTickerWatchdog(extraWaitMs);
          return;
        }
      }
      activeFinalizeTickerPass();
    }, Math.max(500, delayMs));
  }

  // O letreiro corre livre e continuamente até finalizar 100% do texto sem pular ou cortar
  let tickerTrackClickGuardAttached = false;
  function renderizarItemDoLetreiro(item: { state?: string; label: string; className: string; html: string }) {
    const track = $('ticker-track');
    const labelBox = $('tickerLabelText');
    const labelWrapper = document.querySelector('.ticker-label') as HTMLElement;
    if (!track || !labelBox) return;

    const mappedTopic = item.state ? mapTickerStateToTopic(item.state) : null;
    const liveTopic = mappedTopic || (activeTickerTopicFilter !== 'all' ? activeTickerTopicFilter : null);
    document.querySelectorAll('.ticker-filter-dot-btn:not(.ticker-filter-pinned-btn)').forEach((btn) => {
      const btnTopic = btn.getAttribute('data-topic');
      if (liveTopic && btnTopic === liveTopic) {
        btn.classList.add('is-live-topic');
      } else {
        btn.classList.remove('is-live-topic');
      }
    });
    const principalBadge = $('tickerPrincipalActiveNum');
    if (principalBadge) {
      const topicNum = liveTopic ? TICKER_TOPIC_NUMBER_MAP[liveTopic] : undefined;
      principalBadge.textContent = topicNum ? String(topicNum) : '•';
    }

    if (!tickerTrackClickGuardAttached) {
      tickerTrackClickGuardAttached = true;
      track.addEventListener('click', (ev: Event) => {
        const tgt = ev.target as HTMLElement | null;
        if (!tgt || tgt.closest('.ticker-action-btn')) return;
        const anchor = tgt.closest('a');
        if (anchor) {
          ev.preventDefault();
          ev.stopPropagation();
        }
      }, true);
    }

    isTickerAnimating = true;
    clearTimeout(waitTimeout);
    if (tickerWatchdogTimeout) {
      clearTimeout(tickerWatchdogTimeout);
      tickerWatchdogTimeout = null;
    }

    track.style.animation = 'none';
    labelBox.innerText = item.label;
    if (labelWrapper) labelWrapper.className = item.className;
    // Sem espaço vazio no final e sem repetir no texto corrido o mesmo nome já exibido em #tickerLabelText
    track.innerHTML = stripDuplicateTickerPrefix(item.html, item.label);
    void track.offsetWidth;

    const container = track.parentElement as HTMLElement;
    const containerWidth = container ? Math.max(container.clientWidth, 300) : window.innerWidth;
    const totalTrackWidth = Math.max(track.scrollWidth, containerWidth + 10);
    const isMobileScreen = window.innerWidth <= 768;
    // Velocidade constante idêntica em px/s tanto no Principal (Tudo) quanto em qualquer filtro específico
    const speedPxPerSec = isMobileScreen ? 28 : 32;
    tickerCurrentSpeedPxPerSec = speedPxPerSec;
    const animDuration = totalTrackWidth / speedPxPerSec;

    const finalizeTickerPass = () => {
      if (!isTickerAnimating) return;
      isTickerAnimating = false;
      activeFinalizeTickerPass = null;
      if (tickerWatchdogTimeout) {
        clearTimeout(tickerWatchdogTimeout);
        tickerWatchdogTimeout = null;
      }
      track.onanimationend = null;
      track.innerHTML = '';
      clearTimeout(waitTimeout);
      waitTimeout = setTimeout(processNextTickerItem, 2000);
    };

    activeFinalizeTickerPass = finalizeTickerPass;
    tickerAnimStartTime = Date.now();
    tickerRemainingMs = Math.ceil(animDuration * 1000);

    track.onanimationend = (ev: AnimationEvent) => {
      // Ignora animationend de elementos filhos (ex: ícones SVG) que façam bubbling até #ticker-track
      if (ev.target !== track || (ev.animationName && ev.animationName !== 'tickerPass')) return;
      finalizeTickerPass();
    };
    track.style.animation = `tickerPass ${animDuration.toFixed(2)}s linear forwards`;
    track.style.animationPlayState = isTickerPaused ? 'paused' : 'running';

    if (!isTickerPaused) {
      scheduleTickerWatchdog(tickerRemainingMs + 3000);
    }
  }

  let lastShownTickerFingerprint = '';

  function processNextTickerItem() {
    // Nunca interrompe uma notícia/informação que está passando — sempre espera concluir 100%
    if (isTickerAnimating) return;

    const track = $('ticker-track');
    const labelBox = $('tickerLabelText');
    if (!track || !labelBox) return;

    let itemToShow: { state?: string; label: string; className: string; html: string; isFallback?: boolean } | null = null;

    // Intervalo e Retorno à programação passam exclusivamente no LED do player; na fila do letreiro seguem apenas outros alertas válidos
    while (tickerAlertQueue.length > 0 && !itemToShow) {
      const nextAlert: any = tickerAlertQueue.shift();
      if (!nextAlert) continue;
      if (nextAlert.type === 'intervalo_radio' || nextAlert.type === 'retorno_programacao' || nextAlert.type === 'var') {
        continue;
      }
      if (nextAlert.html && nextAlert.html.trim()) {
        let dynamicHtml = nextAlert.html;
        if (nextAlert.type === 'futebol_tv_5m' && nextAlert.match) {
          const liveDiff = getMatchMinutesRemaining(nextAlert.match);
          if (liveDiff === null || liveDiff <= 0 || liveDiff > 5) {
            continue;
          }
          dynamicHtml = buildFiveMinuteCountdownItemHtml(nextAlert.match, liveDiff);
        }
        const alertLabel = nextAlert.type === 'var'
          ? 'VAR AO VIVO'
          : (nextAlert.type === 'futebol_tv_5m'
            ? 'FUTEBOL NA TV'
            : (nextAlert.type === 'futebol_tv_0m' ? 'COMEÇOU AGORA' : 'ALERTA'));
        const alertClass = 'ticker-label lbl-placar';
        itemToShow = {
          state: nextAlert.type,
          label: alertLabel,
          className: alertClass,
          html: cleanTickerItemHtml(dynamicHtml)
        };
      }
    }

    // Percorre TODA a sequência do letreiro em ordem sem pular notícias nem informações
    if (!itemToShow) {
      for (let tryCount = 0; tryCount < tickerStatesSequence.length; tryCount++) {
        const stateData = getNextValidTickerStateItems();
        const uniqueItems: string[] = [];
        const seenInBatch = new Set<string>();
        for (const rawIt of stateData.items) {
          const cleaned = cleanTickerItemHtml(rawIt);
          const textOnly = cleaned.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
          if (textOnly && !seenInBatch.has(textOnly)) {
            seenInBatch.add(textOnly);
            uniqueItems.push(cleaned);
          }
        }
        if (uniqueItems.length === 0) continue;

        const joinedHtml = uniqueItems.join('<span style="color:rgba(255,255,255,0.35); margin:0 18px; font-weight:700;">•</span>');
        const fingerprint = `${stateData.label}::${joinedHtml.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase()}`;

        // Só evita repetir exatamente a mesma notícia/informação duas vezes seguidas
        if (fingerprint !== lastShownTickerFingerprint || tryCount >= tickerStatesSequence.length - 1) {
          lastShownTickerFingerprint = fingerprint;
          itemToShow = {
            state: stateData.state,
            label: stateData.label,
            className: stateData.className,
            html: joinedHtml,
            isFallback: Boolean((stateData as any).isFallback)
          };
          break;
        }
      }
    }

    if (itemToShow) {
      isCurrentTickerFallback = Boolean(itemToShow.isFallback);
      tickerHistory.push(itemToShow);
      if (tickerHistory.length > 50) tickerHistory.shift();
      currentTickerHistoryIndex = tickerHistory.length - 1;
      renderizarItemDoLetreiro(itemToShow);
    }
  }

  function restartTickerImmediatelyForFilter() {
    lastShownTickerFingerprint = '';
    tickerSequenceIndex = 0;

    const track = $('ticker-track');
    isTickerAnimating = false;
    activeFinalizeTickerPass = null;
    clearTimeout(waitTimeout);
    if (tickerWatchdogTimeout) {
      clearTimeout(tickerWatchdogTimeout);
      tickerWatchdogTimeout = null;
    }
    if (track) {
      track.onanimationend = null;
      track.style.animation = 'none';
      track.innerHTML = '';
    }
  }

  window.setTickerTopicFilter = (topic: TickerTopicFilter) => {
    activePortalSearchQuery = '';
    const searchInp = $('tickerPortalSearchInput') as HTMLInputElement | null;
    if (searchInp && topic === 'all') {
      searchInp.value = '';
      $('tickerPortalSearchWrap')?.classList.remove('is-open');
    }
    activeTickerTopicFilter = topic;
    document.querySelectorAll('.ticker-filter-dot-btn').forEach(btn => {
      const btnTopic = btn.getAttribute('data-topic');
      if (btnTopic === topic) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });
    const principalBadge = $('tickerPrincipalActiveNum');
    if (principalBadge) {
      const clickedNum = topic === 'all' ? 1 : TICKER_TOPIC_NUMBER_MAP[topic];
      principalBadge.textContent = clickedNum ? String(clickedNum) : '1';
    }

    restartTickerImmediatelyForFilter();
    if (topic === 'cetsp' || topic === 'artesp' || topic === 'ecovias') {
      void carregarServicosExternos();
    } else if (topic !== 'all') {
      void fetchSingleTickerTopic(topic);
      void carregarTodasAsNovasNoticias();
    }
    processNextTickerItem();
  };

  window.setTickerPortalSearch = (query: string) => {
    const norm = normalizePortalSearchText(query);
    activePortalSearchQuery = norm;
    activeTickerTopicFilter = 'all';

    const matchedPortals = norm
      ? SORTED_PORTALS_LIST.filter((p) => {
          const nLabel = normalizePortalSearchText(p.label);
          const nTopic = normalizePortalSearchText(p.topic);
          return nLabel.includes(norm) || nTopic.includes(norm);
        })
      : [];

    document.querySelectorAll('.ticker-filter-dot-btn').forEach((btn) => {
      const btnTopic = btn.getAttribute('data-topic') as TickerTopicFilter | null;
      if (!norm) {
        if (btnTopic === 'all') btn.classList.add('is-active');
        else btn.classList.remove('is-active');
      } else if (btnTopic && matchedPortals.some((m) => m.topic === btnTopic)) {
        btn.classList.add('is-active');
      } else {
        btn.classList.remove('is-active');
      }
    });

    const principalBadge = $('tickerPrincipalActiveNum');
    if (principalBadge) {
      if (!norm) {
        principalBadge.textContent = '1';
      } else if (matchedPortals.length > 0) {
        const firstNum = TICKER_TOPIC_NUMBER_MAP[matchedPortals[0].topic];
        principalBadge.textContent = firstNum ? String(firstNum) : '•';
      } else {
        principalBadge.textContent = '0';
      }
    }

    restartTickerImmediatelyForFilter();
    for (const m of matchedPortals.slice(0, 3)) {
      void fetchSingleTickerTopic(m.topic);
    }
    processNextTickerItem();
  };

  function renderNoticiasTicker() {
    carregarEfemeridesEAniversariantes();
    processNextTickerItem();
    if (noticiasHojeList.length === 0) {
      void loadHomeNews();
    }
    void carregarServicosExternos();
  }

  let vinhetaRecorrenteTimer: any = null;

  function animarLetrasLogoComBrilhoEZoom() {
    // Logotipo e texto permanecem estáveis sem piscar
  }

  let vinheta10Interval: any = null;

  function setLogotipoPiscando(_ativo: boolean) {
    document.querySelectorAll('.radio-logo-piscar').forEach(el => {
      el.classList.remove('radio-logo-piscar');
    });
  }

  function piscarLogotipoRadio(_duracaoMs = 8000) {
    // Regra do Usuário: "pelo amor de DEUS PARA DE PISCAR O LOGOTIPO ESTA ME DANDO DOR DE CABEÇA.ELE SÓ PISCA QUANDO A VINHETA DE TRANSIÇÃO TOCAR."
    // O logotipo só pisca enquanto a vinheta de transição/abertura estiver tocando
  }

  function initLogotipoVinhetaListeners() {
    const introAudio = $('introAudio') as HTMLAudioElement;
    const vinheta10Audio = $('vinheta10Audio') as HTMLAudioElement;
    const vinhetaTransicaoAudio = $('vinhetaTransicaoAudio') as HTMLAudioElement;
    const podcastVinhetaAudio = $('podcastVinhetaAudio') as HTMLAudioElement;
    const top3IntroAudio = $('top3IntroAudio') as HTMLAudioElement;

    [introAudio, vinheta10Audio, vinhetaTransicaoAudio, podcastVinhetaAudio, top3IntroAudio].forEach(audio => {
      if (audio) {
        audio.addEventListener('play', () => setLogotipoPiscando(true));
        audio.addEventListener('playing', () => setLogotipoPiscando(true));
        audio.addEventListener('pause', () => setLogotipoPiscando(false));
        audio.addEventListener('ended', () => setLogotipoPiscando(false));
        audio.addEventListener('error', () => setLogotipoPiscando(false));
      }
    });
    // Inicializa sem piscar
    setLogotipoPiscando(false);
  }

  function tocarVinheta10Minutos() {
    setLogotipoPiscando(false);
  }
  window.tocarVinheta10Minutos = tocarVinheta10Minutos;

  function tocarVinhetaAbertura() {
    setLogotipoPiscando(false);
    animarLetrasLogoComBrilhoEZoom();
  }
  window.tocarVinhetaAbertura = tocarVinhetaAbertura;

  let siteJaIniciado = false;

  function forcarTocarRadio() {
    userManuallyPaused = false;
    startStreamingVoxHD();
  }

  function hasPreviouslyEnteredSite(): boolean {
    try {
      if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) return true;
      if ((window as any).__radioSiteIniciado === true) return true;
      if (localStorage.getItem('radio_site_iniciado') === 'true') return true;
      if (sessionStorage.getItem('radio_site_iniciado') === 'true') return true;
      if (document.cookie && document.cookie.includes('radio_site_iniciado=true')) return true;
      if (typeof window.name === 'string' && window.name.includes('__BRASIL_LIDER_INICIADO__')) return true;
    } catch {}
    return false;
  }

  function persistSiteEnteredMarkers() {
    siteJaIniciado = true;
    try { (window as any).__radioSiteIniciado = true; } catch {}
    try { document.body.classList.add('site-iniciado'); } catch {}
    try { localStorage.setItem('radio_site_iniciado', 'true'); } catch {}
    try { sessionStorage.setItem('radio_site_iniciado', 'true'); } catch {}
    try { document.cookie = 'radio_site_iniciado=true; path=/; max-age=31536000; SameSite=Lax'; } catch {}
    try {
      if (typeof window.name === 'string' && !window.name.includes('__BRASIL_LIDER_INICIADO__')) {
        window.name = `${window.name} __BRASIL_LIDER_INICIADO__`.trim();
      }
    } catch {}
  }

  function iniciarSiteComAbertura() {
    persistSiteEnteredMarkers();

    unlockAllAudioElements();
    iniciarSite();
    if (typeof (window as any).ensureHomePlaylistMutedPlaying === 'function') {
      (window as any).ensureHomePlaylistMutedPlaying();
    }

    const overlay = $('siteAberturaOverlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      overlay.style.pointerEvents = 'none';
      setTimeout(() => {
        overlay.style.display = 'none';
      }, 150);
    }

    if (typeof (window as any).__marcarSiteIniciado === 'function') {
      (window as any).__marcarSiteIniciado();
    }

    // Inicia diretamente o streaming ao vivo em deck único sem sobrepor vinheta
    userManuallyPaused = false;
    hasSessionStartedStream = true;
    isSiteOpeningVinhetaPlaying = false;
    setLogotipoPiscando(false);
    setPlayerVinhetaMode(false);
    stopAllOtherMedia('radio');
    startStreamingVoxHD({ forceReload: false });
  }
  window.iniciarSiteComAbertura = iniciarSiteComAbertura;

  let listenerToastHideTimer: any = null;
  let listenerToastRepeatTimer: any = null;
  let listenerToastFirstTimer: any = null;

  let santaChoreographyStarted = false;
  let santaWaitTimer: any = null;
  let santaSyncTimer: any = null;
  let santaBubbleTimer: any = null;
  let santaActiveAnims: Animation[] = [];
  let santaIsResting = true;

  function initFlyingSantaChoreography() {
    if (santaChoreographyStarted) return;
    if (typeof window === 'undefined') return;

    const overlay = $('flyingSantaOverlay');
    const giftsLayer = $('santaGiftsLayer');
    const mover = overlay?.querySelector('.flying-santa-mover') as HTMLElement | null;
    const flipUnit = overlay?.querySelector('.flying-santa-flip-unit') as HTMLElement | null;
    const bubble = overlay?.querySelector('.flying-santa-bubble') as HTMLElement | null;
    if (!overlay || !mover || !flipUnit || !bubble) return;

    santaChoreographyStarted = true;
    try { document.body.classList.add('site-iniciado'); } catch {}
    overlay.style.display = 'block';
    overlay.style.visibility = 'visible';
    overlay.style.opacity = '1';

    const updateChristmasBubbleText = () => {
      const msg = getSantaChristmasBubbleText();
      if (bubble.textContent !== msg) {
        bubble.textContent = msg;
      }
    };
    updateChristmasBubbleText();
    if (santaBubbleTimer) clearInterval(santaBubbleTimer);
    santaBubbleTimer = setInterval(() => {
      updateChristmasBubbleText();
    }, 30000);

    const cancelActiveAnims = () => {
      if (santaSyncTimer) {
        clearInterval(santaSyncTimer);
        santaSyncTimer = null;
      }
      santaActiveAnims.forEach((a) => {
        try { a.cancel(); } catch {}
      });
      santaActiveAnims = [];
    };

    const getStageMetrics = () => {
      const vv = window.visualViewport;
      const vw = Math.max(320, Math.round(vv?.width || window.innerWidth || document.documentElement.clientWidth || 1024));
      const vh = Math.max(360, Math.round(vv?.height || window.innerHeight || document.documentElement.clientHeight || 720));
      const moverW = mover.offsetWidth || (vw <= 768 ? 160 : 236);
      const moverH = mover.offsetHeight || (vw <= 768 ? 51 : 75);

      const playerBar = $('radioPlayerBar');
      const playerRect = playerBar?.getBoundingClientRect();
      const playerTop = (playerRect && playerRect.height > 0 && playerRect.top > 20) ? playerRect.top : vh - (vw <= 768 ? 64 : 54);
      // Patins do trenó e cascos das 2 renas estão em y = 74/84 (~88.1% de moverH), pousando exatamente no chão do player
      const rawRestY = Math.round(playerTop - moverH * 0.881);
      const restY = Math.max(24, Math.min(vh - Math.round(moverH * 0.45), rawRestY));

      // Mantém o Papai Noel mais à frente (à direita) para deixar a bolinha 3D (#goal3DBall) e o play livres na esquerda
      const playBtnRect = $('playerPlay')?.getBoundingClientRect();
      const ballRect = $('goal3DBall')?.getBoundingClientRect();
      const ballRight = ballRect && ballRect.width > 0 ? ballRect.right : (vw <= 768 ? 36 : 46);
      const playRight = playBtnRect && playBtnRect.width > 0 ? playBtnRect.right : (vw <= 768 ? 50 : 68);
      const desiredRestX = vw <= 768
        ? Math.max(50, Math.round(Math.max(ballRight + 10, playRight + 2)))
        : Math.max(92, Math.round(Math.max(ballRight + 32, playRight + 18)));
      const restX = Math.max(vw <= 768 ? 48 : 88, Math.min(vw - moverW - (vw <= 768 ? 32 : 120), desiredRestX));

      const volDownBtn = $('volDownBtn');
      const volRect = volDownBtn?.getBoundingClientRect();
      const volTargetX = volRect && volRect.width > 0
        ? Math.max(restX + 28, Math.min(vw - moverW - 8, Math.round(volRect.left - moverW * 0.92)))
        : Math.max(restX + 36, Math.min(vw - moverW - 8, Math.round(vw * 0.62)));

      const navbar = document.querySelector('.navbar') as HTMLElement | null;
      const navBottom = navbar?.getBoundingClientRect().bottom || 110;
      const skyTop = Math.max(64, Math.min(restY - moverH - 36, Math.round(Math.max(0, navBottom) + 16)));
      const skySpan = Math.max(48, restY - moverH - skyTop);
      const skyHigh = Math.round(skyTop + skySpan * 0.10);
      const skyMid = Math.round(skyTop + skySpan * 0.44);
      const skyLow = Math.round(skyTop + skySpan * 0.74);

      return {
        vw,
        vh,
        playerTop,
        moverW,
        moverH,
        restX,
        restY,
        volTargetX,
        skyHigh,
        skyMid,
        skyLow,
        offRightX: vw + 56,
        offLeftX: -moverW - 56
      };
    };

    const spawnFallingGift = (sleighRect: DOMRect, facingLeft: boolean, targetFloorY: number) => {
      if (!giftsLayer) return;
      if (giftsLayer.childElementCount >= 18) return;

      const palettes = [
        { box: '#dc2626', ribbon: '#facc15', lid: '#b91c1c' },
        { box: '#16a34a', ribbon: '#fde047', lid: '#15803d' },
        { box: '#2563eb', ribbon: '#f8fafc', lid: '#1d4ed8' },
        { box: '#9333ea', ribbon: '#facc15', lid: '#7e22ce' }
      ];
      const pal = palettes[Math.floor(Math.random() * palettes.length)];
      const gift = document.createElement('div');
      gift.className = 'santa-falling-gift';

      const startX = Math.round(sleighRect.left + sleighRect.width * (facingLeft ? 0.72 : 0.28) + (Math.random() * 8 - 4));
      const startY = Math.round(sleighRect.top + sleighRect.height * 0.30);
      const dropY = Math.max(startY + 90, Math.round(targetFloorY - 14));
      const throwArcX = facingLeft ? -Math.round(14 + Math.random() * 24) : Math.round(14 + Math.random() * 24);
      const rotDeg = Math.round(Math.random() * 50 - 25);

      gift.innerHTML = `
        <svg viewBox="0 0 28 28" width="100%" height="100%">
          <rect x="4" y="9" width="20" height="16" rx="2.5" fill="${pal.box}" />
          <rect x="3" y="7" width="22" height="5" rx="1.5" fill="${pal.lid}" />
          <rect x="12.2" y="7" width="3.6" height="18" fill="${pal.ribbon}" />
          <rect x="4" y="15" width="20" height="3.2" fill="${pal.ribbon}" />
          <path d="M14 7 C10 2 6 4 8 7 C10 8 13 7 14 7 Z" fill="${pal.ribbon}" />
          <path d="M14 7 C18 2 22 4 20 7 C18 8 15 7 14 7 Z" fill="${pal.ribbon}" />
        </svg>
      `;

      giftsLayer.appendChild(gift);
      const anim = gift.animate(
        [
          { offset: 0.00, transform: `translate3d(${startX}px, ${startY}px, 0) scale(0.45) rotate(0deg)`, opacity: 0.95 },
          { offset: 0.14, transform: `translate3d(${startX + Math.round(throwArcX * 0.55)}px, ${startY - 12}px, 0) scale(1) rotate(${Math.round(rotDeg * 0.35)}deg)`, opacity: 1 },
          { offset: 0.85, transform: `translate3d(${startX + throwArcX}px, ${startY + Math.round((dropY - startY) * 0.88)}px, 0) scale(0.95) rotate(${Math.round(rotDeg * 0.85)}deg)`, opacity: 0.92 },
          { offset: 1.00, transform: `translate3d(${startX + Math.round(throwArcX * 1.15)}px, ${dropY}px, 0) scale(0.78) rotate(${rotDeg}deg)`, opacity: 0 }
        ],
        { duration: 3400 + Math.floor(Math.random() * 800), easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', fill: 'forwards' }
      );
      anim.onfinish = () => {
        try { gift.remove(); } catch {}
      };
    };

    const applyRestPose = () => {
      const m = getStageMetrics();
      santaIsResting = true;
      mover.classList.remove('is-flying', 'is-walking', 'is-airborne', 'is-facing-left');
      mover.style.transform = `translate3d(${m.restX}px, ${m.restY}px, 0)`;
      mover.style.opacity = '1';
      flipUnit.style.transform = 'scaleX(1)';
    };

    const scheduleNextFlight = () => {
      applyRestPose();
      if (santaWaitTimer) clearTimeout(santaWaitTimer);
      santaWaitTimer = setTimeout(() => {
        santaWaitTimer = null;
        if (document.hidden) {
          const onVis = () => {
            if (!document.hidden) {
              document.removeEventListener('visibilitychange', onVis);
              runSantaFlightPass();
            }
          };
          document.addEventListener('visibilitychange', onVis);
          return;
        }
        runSantaFlightPass();
      }, 30000);
    };

    const runSantaFlightPass = () => {
      cancelActiveAnims();
      const m = getStageMetrics();
      santaIsResting = false;
      mover.classList.add('is-flying', 'is-walking');
      mover.classList.remove('is-airborne', 'is-facing-left');

      const duration = 32000;
      const moverAnim = mover.animate(
        [
          // Fase 1 (0.00 -> 0.12): Corre no chão do player em direção ao volume "-"
          { offset: 0.00, transform: `translate3d(${m.restX}px, ${m.restY}px, 0)`, opacity: 1 },
          { offset: 0.12, transform: `translate3d(${m.volTargetX}px, ${m.restY}px, 0)`, opacity: 1 },
          // Fase 2 (0.12 -> 0.33): Decola suavemente e vai sumindo pelo player/lado direito
          { offset: 0.20, transform: `translate3d(${Math.round(m.volTargetX + (m.vw - m.volTargetX) * 0.45)}px, ${m.skyLow}px, 0)`, opacity: 1 },
          { offset: 0.27, transform: `translate3d(${Math.round(m.vw - m.moverW * 0.22)}px, ${m.skyMid}px, 0)`, opacity: 0.92 },
          { offset: 0.32, transform: `translate3d(${m.offRightX}px, ${m.skyHigh}px, 0)`, opacity: 0 },
          // Fase 3 (0.32 -> 0.36): Inverte fora da tela à direita (sem andar de ré!)
          { offset: 0.36, transform: `translate3d(${m.offRightX}px, ${m.skyHigh}px, 0)`, opacity: 0 },
          // Fase 4 (0.36 -> 0.68): Voa suavemente da direita para a esquerda pelo alto da tela
          { offset: 0.40, transform: `translate3d(${Math.round(m.vw - m.moverW * 0.45)}px, ${m.skyHigh}px, 0)`, opacity: 1 },
          { offset: 0.52, transform: `translate3d(${Math.round(m.vw * 0.44)}px, ${m.skyMid}px, 0)`, opacity: 1 },
          { offset: 0.63, transform: `translate3d(${Math.round(-m.moverW * 0.22)}px, ${m.skyLow}px, 0)`, opacity: 0.95 },
          { offset: 0.68, transform: `translate3d(${m.offLeftX}px, ${m.skyLow}px, 0)`, opacity: 0 },
          // Fase 5 (0.68 -> 0.72): Inverte fora da tela à esquerda para pousar sempre de frente
          { offset: 0.72, transform: `translate3d(${m.offLeftX}px, ${m.skyLow}px, 0)`, opacity: 0 },
          // Fase 6 (0.72 -> 1.00): Entra pela esquerda descendo suave até pousar direto em cima do player
          { offset: 0.78, transform: `translate3d(${Math.round(-m.moverW * 0.48)}px, ${Math.max(m.skyLow, m.restY - 58)}px, 0)`, opacity: 1 },
          { offset: 0.90, transform: `translate3d(${Math.round(m.restX - 18)}px, ${Math.max(m.skyLow, m.restY - 14)}px, 0)`, opacity: 1 },
          { offset: 0.96, transform: `translate3d(${m.restX}px, ${m.restY}px, 0)`, opacity: 1 },
          { offset: 1.00, transform: `translate3d(${m.restX}px, ${m.restY}px, 0)`, opacity: 1 }
        ],
        { duration, easing: 'linear', fill: 'forwards' }
      );

      const flipAnim = flipUnit.animate(
        [
          { offset: 0.00, transform: 'scaleX(1)' },
          { offset: 0.33, transform: 'scaleX(1)' },
          { offset: 0.35, transform: 'scaleX(-1)' },
          { offset: 0.69, transform: 'scaleX(-1)' },
          { offset: 0.71, transform: 'scaleX(1)' },
          { offset: 1.00, transform: 'scaleX(1)' }
        ],
        { duration, easing: 'linear', fill: 'forwards' }
      );

      santaActiveAnims = [moverAnim, flipAnim];

      let lastGiftSpawnAt = 0;
      santaSyncTimer = setInterval(() => {
        const curMs = typeof moverAnim.currentTime === 'number' ? moverAnim.currentTime : 0;
        const p = Math.max(0, Math.min(1, curMs / duration));
        const facingLeft = p >= 0.34 && p <= 0.70;
        const walkingOnBar = p < 0.12;
        const airborne = p >= 0.12 && p < 0.88;
        const landed = p >= 0.96;
        mover.classList.toggle('is-facing-left', facingLeft);
        mover.classList.toggle('is-walking', walkingOnBar);
        mover.classList.toggle('is-airborne', airborne);

        // Sempre recalcula o chão real do player durante o pouso caso o usuário tenha rolado/movido a tela
        const liveM = getStageMetrics();
        if (landed) {
          cancelActiveAnims();
          scheduleNextFlight();
          return;
        }

        const nowMs = Date.now();
        if (p >= 0.12 && p < 0.94 && nowMs - lastGiftSpawnAt >= 680) {
          const rect = mover.getBoundingClientRect();
          const op = parseFloat(window.getComputedStyle(mover).opacity || '1');
          if (op > 0.35 && rect.right > 24 && rect.left < liveM.vw - 24 && rect.top < liveM.restY - 8) {
            lastGiftSpawnAt = nowMs;
            spawnFallingGift(rect, facingLeft, liveM.playerTop);
          }
        }
      }, 80);

      const finishLandingCleanly = () => {
        cancelActiveAnims();
        scheduleNextFlight();
      };
      moverAnim.onfinish = finishLandingCleanly;
      moverAnim.oncancel = () => {
        if (!santaIsResting) {
          applyRestPose();
        }
      };
    };

    let santaSyncRaf = 0;
    const syncRestPoseOnScreenChange = () => {
      if (!santaIsResting) return;
      if (santaSyncRaf) cancelAnimationFrame(santaSyncRaf);
      santaSyncRaf = requestAnimationFrame(() => {
        santaSyncRaf = 0;
        if (santaIsResting) applyRestPose();
      });
    };

    window.addEventListener('resize', syncRestPoseOnScreenChange, { passive: true });
    window.addEventListener('scroll', syncRestPoseOnScreenChange, { passive: true });
    window.addEventListener('touchmove', syncRestPoseOnScreenChange, { passive: true });
    window.addEventListener('touchend', syncRestPoseOnScreenChange, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncRestPoseOnScreenChange, { passive: true });
      window.visualViewport.addEventListener('scroll', syncRestPoseOnScreenChange, { passive: true });
    }
    const playerBarEl = $('radioPlayerBar');
    if (playerBarEl && typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncRestPoseOnScreenChange());
      ro.observe(playerBarEl);
    }

    scheduleNextFlight();
    requestAnimationFrame(() => {
      if (santaIsResting) applyRestPose();
    });
    setTimeout(() => {
      if (santaIsResting) applyRestPose();
    }, 250);
  }

  let siteContentInitialized = false;
  function iniciarSite() {
    if (siteContentInitialized) return;
    siteContentInitialized = true;
    siteJaIniciado = true;

    renderNoticiasTicker();

    // Mantém navegação pelas abas
    try {
      const savedPage = sessionStorage.getItem('radio_active_page') || window.location.hash.replace('#', '');
      if (savedPage && $(savedPage)) {
        goTo(savedPage);
      }
    } catch {}

    setTimeout(() => {
      buscarPlacarGeral();
      dispararShowcaseBolinha3DEPlacarTvSeNecessario();
    }, 1200);

    initFlyingSantaChoreography();
  }
  window.iniciarSite = iniciarSite;

  let realConnectedVisitorsCount = 1;
  const getClientSessionId = (): string => {
    try {
      let sid = sessionStorage.getItem('radio_visitor_sid');
      if (!sid) {
        sid = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem('radio_visitor_sid', sid);
      }
      return sid;
    } catch {
      return `v_${Date.now().toString(36)}`;
    }
  };

  async function updateListeners() {
    const listenersEl = $('listenersCount');
    if (listenersEl) {
      listenersEl.textContent = 'AO VIVO 24H';
    }
    try {
      const sid = getClientSessionId();
      const resp = await fetch(`/api/listeners/ping?sid=${encodeURIComponent(sid)}`, { cache: 'no-store' });
      if (resp.ok) {
        const d: any = await resp.json();
        if (typeof d?.active === 'number' && d.active >= 1) {
          realConnectedVisitorsCount = d.active;
        }
      }
    } catch {}
  }
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void updateListeners();
  }, 60000);
  void updateListeners();

  // Notificação flutuante de "Mais um ouvinte conectado" removida conforme solicitado (agora exibida no LED do player)
  function refreshListenerToastIfVisible() {}
  function showListenerConnectedToast() {}
  function scheduleListenerToastOnSiteEntry() {}
  (window as any).showListenerConnectedToast = showListenerConnectedToast;

  // Regra 2: "enquete pode excluir governador ,centralizado presidente."
  function updateElections() {
    if (!$('votosFlavio')) return;
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const elapsedMins = (now.getTime() - startOfDay.getTime()) / 60000;
    const t = elapsedMins / 1440;
    const totalBase = Math.floor(t * 100);
    const pctAlvoLula1 = 50 + (15 * t);
    const lulaBase1 = Math.round(totalBase * (pctAlvoLula1 / 100));
    const uLula1 = parseInt(localStorage.getItem('vote_lula') || '0', 10);
    const lulaVotos1 = lulaBase1 + uLula1;
    const flavioVotos = lulaVotos1 + 10 + parseInt(localStorage.getItem('vote_flavio') || '0', 10);
    const total1 = flavioVotos + lulaVotos1;
    if (total1 > 0) {
      if ($('barFlavio')) $('barFlavio')!.style.width = ((flavioVotos / total1) * 100) + '%';
      if ($('barLula')) $('barLula')!.style.width = ((lulaVotos1 / total1) * 100) + '%';
      if ($('pctFlavio')) $('pctFlavio')!.innerText = ((flavioVotos / total1) * 100).toFixed(1) + '%';
      if ($('pctLula')) $('pctLula')!.innerText = ((lulaVotos1 / total1) * 100).toFixed(1) + '%';
    }
    if ($('votosFlavio')) $('votosFlavio')!.innerText = flavioVotos.toLocaleString('pt-BR') + ' votos';
    if ($('votosLula')) $('votosLula')!.innerText = lulaVotos1.toLocaleString('pt-BR') + ' votos';
  }
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    updateElections();
  }, 30000);
  updateElections();

  window.userVoteElections = (candidate: string) => {
    const isPresidente = candidate === 'flavio' || candidate === 'lula';
    const isGovernador = candidate === 'tarcisio' || candidate === 'haddad';
    const cooldownMs = 10 * 60 * 1000; // 10 minutos de cooldown

    if (isPresidente) {
      const lastVote = parseInt(localStorage.getItem('last_vote_pres') || '0', 10);
      const elapsed = Date.now() - lastVote;
      if (lastVote > 0 && elapsed < cooldownMs) {
        const remainingSec = Math.ceil((cooldownMs - elapsed) / 1000);
        const mins = Math.floor(remainingSec / 60);
        const secs = remainingSec % 60;
        const msgEl = $('eleicoesMsgPresidente');
        if (msgEl) {
          msgEl.style.color = '#ff1744';
          msgEl.innerText = `Você já votou! Aguarde ${mins}m ${secs}s para votar novamente para Presidente.`;
          setTimeout(() => { if (msgEl) msgEl.innerText = ''; }, 5000);
        }
        return;
      }
      localStorage.setItem('last_vote_pres', String(Date.now()));
      const key = 'vote_' + candidate;
      const v = parseInt(localStorage.getItem(key) || '0', 10);
      localStorage.setItem(key, String(v + 1));
      const msgEl = $('eleicoesMsgPresidente');
      if (msgEl) {
        msgEl.style.color = 'var(--green)';
        msgEl.innerText = 'Voto computado com sucesso! Você pode votar novamente em 10 minutos.';
        setTimeout(() => { if (msgEl) msgEl.innerText = ''; }, 5000);
      }
      updateElections();
    }
  };

  function getPortalBrandClass(nome: string): string {
    const norm = (nome || '').toLowerCase().trim();
    if (norm.includes('ge') || norm.includes('globo esporte')) return 'src-ge';
    if (norm.includes('g1')) return 'src-g1';
    if (norm.includes('cnn')) return 'src-cnn';
    if (norm.includes('uol')) return 'src-uol';
    if (norm.includes('metrópoles') || norm.includes('metropoles')) return 'src-metropoles';
    if (norm.includes('terra')) return 'src-terra';
    if (norm.includes('band')) return 'src-band';
    if (norm.includes('folha')) return 'src-folha';
    if (norm.includes('estadão') || norm.includes('estadao')) return 'src-estadao';
    if (norm.includes('bbc')) return 'src-bbc';
    if (norm.includes('jovem pan') || norm.includes('jp')) return 'src-jp';
    if (norm.includes('r7')) return 'src-r7';
    if (norm.includes('gazeta')) return 'src-gazeta';
    if (norm.includes('valor')) return 'src-valor';
    if (norm.includes('o globo') || norm.includes('oglobo')) return 'src-oglobo';
    if (norm.includes('lance')) return 'src-lance';
    if (norm.includes('espn')) return 'src-espn';
    if (norm.includes('agência sp') || norm.includes('agencia sp')) return 'src-agenciasp';
    if (norm.includes('agência brasil') || norm.includes('agencia brasil')) return 'src-agenciabrasil';
    if (norm.includes('carta capital') || norm.includes('cartacapital')) return 'src-cartacapital';
    if (norm.includes('techtudo')) return 'src-techtudo';
    if (norm.includes('olhar digital')) return 'src-olhardigital';
    if (norm.includes('canaltech')) return 'src-canaltech';
    if (norm.includes('tecmundo')) return 'src-tecmundo';
    if (norm.includes('jovem nerd')) return 'src-jovemnerd';
    if (norm.includes('omelete')) return 'src-omelete';
    if (norm.includes('antena 1') || norm.includes('antena1')) return 'src-antena1';
    if (norm.includes('brasileirão') || norm.includes('brasileirao')) return 'src-brasileirao';
    if (norm.includes('sbt')) return 'src-sbt';
    if (norm.includes('veja')) return 'src-veja';
    if (norm.includes('o tempo') || norm.includes('otempo')) return 'src-otempo';
    if (norm.includes('nsc')) return 'src-nsc';
    if (norm.includes('tribuna')) return 'src-tribuna';
    if (norm.includes('diário do nordeste') || norm.includes('diario do nordeste')) return 'src-diario';
    if (norm.includes('commercio')) return 'src-jc';
    if (norm.includes('a tarde')) return 'src-atarde';
    if (norm.includes('nd mais') || norm.includes('ndmais')) return 'src-ndmais';
    if (norm.includes('correio do povo')) return 'src-correiodopovo';
    if (norm.includes('poder360') || norm.includes('poder 360')) return 'src-poder360';
    if (norm.includes('exame')) return 'src-exame';
    if (norm.includes('infomoney')) return 'src-infomoney';
    if (norm.includes('canal rural')) return 'src-canalrural';
    if (norm.includes('correio braziliense')) return 'src-correio';
    if (norm.includes('gzh')) return 'src-gzh';
    if (norm.includes('google')) return 'src-googlenews';
    return '';
  }

  function renderPortalLogoBadge(nome: string): string {
    const norm = (nome || '').toLowerCase().trim();
    if (norm.includes('ge') || norm === 'globo esporte') {
      return `<span class="portal-badge-ge">ge</span>`;
    }
    if (norm.includes('g1')) {
      return `<span class="portal-badge-g1">g1</span>`;
    }
    if (norm.includes('cnn')) {
      return `<span class="portal-badge-cnn"><span class="portal-cnn-txt">CNN</span><span class="portal-cnn-sub">BRASIL</span></span>`;
    }
    if (norm.includes('uol')) {
      return `<span class="portal-badge-uol"><span class="portal-uol-dot"></span><span class="portal-uol-txt">UOL</span></span>`;
    }
    if (norm.includes('metrópoles') || norm.includes('metropoles')) {
      return `<span class="portal-badge-metropoles">METRÓPOLES</span>`;
    }
    if (norm.includes('terra')) {
      return `<span class="portal-badge-terra"><span class="portal-terra-txt">terra</span></span>`;
    }
    if (norm.includes('band')) {
      return `<span class="portal-badge-band">BAND</span>`;
    }
    if (norm.includes('folha')) {
      return `<span class="portal-badge-folha">FOLHA</span>`;
    }
    if (norm.includes('estadão') || norm.includes('estadao')) {
      return `<span class="portal-badge-estadao">ESTADÃO</span>`;
    }
    if (norm.includes('bbc')) {
      return `<span class="portal-badge-bbc"><span class="bbc-box">B</span><span class="bbc-box">B</span><span class="bbc-box">C</span><span class="bbc-br">BRASIL</span></span>`;
    }
    if (norm.includes('jovem pan') || norm.includes('jp')) {
      return `<span class="portal-badge-jp"><span class="jp-logo">JP</span><span class="jp-news">NEWS</span></span>`;
    }
    if (norm.includes('r7')) {
      return `<span class="portal-badge-r7">R7</span>`;
    }
    if (norm.includes('gazeta')) {
      return `<span class="portal-badge-gazeta">GAZETA</span>`;
    }
    if (norm.includes('valor')) {
      return `<span class="portal-badge-valor">VALOR</span>`;
    }
    if (norm.includes('o globo') || norm.includes('oglobo')) {
      return `<span class="portal-badge-oglobo">O GLOBO</span>`;
    }
    if (norm.includes('lance')) {
      return `<span class="portal-badge-lance">LANCE!</span>`;
    }
    if (norm.includes('espn')) {
      return `<span class="portal-badge-espn">ESPN</span>`;
    }
    if (norm.includes('agência sp') || norm.includes('agencia sp')) {
      return `<span class="portal-badge-agenciasp">GOV.SP</span>`;
    }
    if (norm.includes('agência brasil') || norm.includes('agencia brasil')) {
      return `<span class="portal-badge-agenciabrasil">AGÊNCIA BRASIL</span>`;
    }
    if (norm.includes('carta capital') || norm.includes('cartacapital')) {
      return `<span class="portal-badge-cartacapital">CARTA CAPITAL</span>`;
    }
    if (norm.includes('sbt')) {
      return `<span class="portal-badge-sbt">SBT NEWS</span>`;
    }
    if (norm.includes('veja')) {
      return `<span class="portal-badge-veja">VEJA</span>`;
    }
    if (norm.includes('o tempo') || norm.includes('otempo')) {
      return `<span class="portal-badge-otempo">O TEMPO</span>`;
    }
    if (norm.includes('gzh')) {
      return `<span class="portal-badge-gzh">GZH</span>`;
    }
    if (norm.includes('nsc')) {
      return `<span class="portal-badge-nsc">NSC TOTAL</span>`;
    }
    if (norm.includes('poder360') || norm.includes('poder 360')) {
      return `<span class="portal-badge-poder">PODER360</span>`;
    }
    if (norm.includes('exame')) {
      return `<span class="portal-badge-exame">EXAME</span>`;
    }
    if (norm.includes('infomoney')) {
      return `<span class="portal-badge-infomoney">INFOMONEY</span>`;
    }
    if (norm.includes('canal rural')) {
      return `<span class="portal-badge-rural">CANAL RURAL</span>`;
    }
    if (norm.includes('correio braziliense') || norm.includes('correio')) {
      return `<span class="portal-badge-correio">CORREIO</span>`;
    }
    if (norm.includes('techtudo')) {
      return `<span class="portal-badge-techtudo">techtudo</span>`;
    }
    if (norm.includes('olhar digital')) {
      return `<span class="portal-badge-olhardigital">olhar digital</span>`;
    }
    if (norm.includes('canaltech')) {
      return `<span class="portal-badge-canaltech">canaltech</span>`;
    }
    if (norm.includes('tecmundo')) {
      return `<span class="portal-badge-tecmundo">tecmundo</span>`;
    }
    if (norm.includes('jovem nerd')) {
      return `<span class="portal-badge-jovemnerd">JN</span>`;
    }
    if (norm.includes('omelete')) {
      return `<span class="portal-badge-omelete">OMELETE</span>`;
    }
    if (norm.includes('antena 1') || norm.includes('antena1')) {
      return `<span class="portal-badge-antena1">ANTENA 1</span>`;
    }
    if (norm.includes('brasileirão') || norm.includes('brasileirao')) {
      return `<span class="portal-badge-brasileirao">BRASILEIRÃO</span>`;
    }
    if (norm.includes('google')) {
      return `<span class="portal-badge-googlenews">Google News</span>`;
    }
    return `<span class="portal-badge-generic">${nome.toUpperCase()}</span>`;
  }

  function renderInitialNewsGrids() {
    // 1. Notícias de Futebol no menu Futebol na TV foram removidas conforme solicitado
    const futebolGrid = $('futebol-news-grid');
    if (futebolGrid) {
      futebolGrid.style.display = 'none';
    }

    // 2. Notícias de Música e Entretenimento (debaixo de Top 3)
    const entretenimentoGrid = $('entretenimento-news-grid');
    if (entretenimentoGrid && (!entretenimentoGrid.innerHTML || entretenimentoGrid.innerHTML.trim() === '')) {
      entretenimentoGrid.innerHTML = fallbackNoticiasEntretenimento.map(item => {
        const brandCls = getPortalBrandClass(item.fonte);
        return `
          <a href="#" onclick="event.preventDefault();" class="home-news-card">
            <span class="home-news-source ${brandCls}">${item.fonte}</span>
            <div class="home-news-title">${item.titulo}</div>
            <div style="font-size:10px; color:var(--text-3); margin-top:auto;">Portal ${item.fonte} &rarr;</div>
          </a>
        `;
      }).join('');
    }

    // 3. Notícias de Podcast e Tecnologia (debaixo de Podcast)
    const podcastGrid = $('podcast-news-grid');
    if (podcastGrid && (!podcastGrid.innerHTML || podcastGrid.innerHTML.trim() === '')) {
      const first = fallbackNoticiasPodcast[0];
      podcastGrid.innerHTML = `
        <a href="${first.link}" target="_blank" rel="noopener noreferrer" class="podcast-news-item podcast-news-large">
          <img src="${first.img}" alt="News">
          <div class="podcast-news-overlay">
            <span class="home-news-source ${getPortalBrandClass(first.source)}" style="margin-bottom:8px;">${first.source}</span>
            <div class="podcast-news-title">${first.title}</div>
          </div>
        </a>
        ${fallbackNoticiasPodcast.slice(1, 5).map(n => `
          <a href="${n.link}" target="_blank" rel="noopener noreferrer" class="podcast-news-item podcast-news-small">
            <img src="${n.img}" alt="News">
            <div class="podcast-news-overlay">
              <span class="home-news-source ${getPortalBrandClass(n.source)}" style="margin-bottom:4px; font-size:9px;">${n.source}</span>
              <div class="podcast-news-title">${n.title}</div>
            </div>
          </a>
        `).join('')}
      `;
    }

  }

  async function parseFeedToHTML(feedsArray: Array<{ nome: string; url: string }>, limit = 10, _icone = "📰 Notícia:") {
    const cards: string[] = [];
    const seenTitles = new Set<string>();

    // Limita requisições externas simultâneas ao rss2json (máx 4 por chamada) para não travar a rede do navegador
    const promises = feedsArray.map(async (p, idx) => {
      let portalAdded = false;

      if (idx < 4) {
        const feedUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(p.url)}`;
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2500);
          const res = await fetch(feedUrl, { signal: controller.signal });
          clearTimeout(timeoutId);
          const data = await res.json();
          if (data.status === 'ok' && data.items && data.items.length > 0) {
            data.items.slice(0, 2).forEach((item: any) => {
              const rawTitle = decodificarEntidades(item.title).split(' - ')[0].trim();
              const normalized = rawTitle.toLowerCase().replace(/[^a-z0-9]/g, '');
              if (!seenTitles.has(normalized) && rawTitle.length > 8) {
                seenTitles.add(normalized);
                portalAdded = true;
                const link = item.link;
                const brandCls = getPortalBrandClass(p.nome);
                cards.push(`
                  <a href="${link}" target="_blank" rel="noopener noreferrer" class="home-news-card">
                    <span class="home-news-source ${brandCls}">${p.nome}</span>
                    <div class="home-news-title">${rawTitle}</div>
                    <div style="font-size:10px; color:var(--text-3); margin-top:auto;">Ler matéria completa &rarr;</div>
                  </a>
                `);
                allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge(p.nome)} <span style="color:#ffffff; font-weight:600; margin-left:4px;">${rawTitle}</span></div>`);
              }
            });
          }
        } catch {}
      }

      // Fallback com notícias exclusivas e não repetidas para cada portal
      if (!portalAdded && fallbackNoticiasPortais) {
        const fb = fallbackNoticiasPortais.find(f => f.fonte.toLowerCase() === p.nome.toLowerCase());
        if (fb) {
          const norm = fb.titulo.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (!seenTitles.has(norm)) {
            seenTitles.add(norm);
            const brandCls = getPortalBrandClass(fb.fonte);
            cards.push(`
              <a href="#" onclick="event.preventDefault();" class="home-news-card">
                <span class="home-news-source ${brandCls}">${fb.fonte}</span>
                <div class="home-news-title">${fb.titulo}</div>
                <div style="font-size:10px; color:var(--text-3); margin-top:auto;">Portal ${fb.fonte} &rarr;</div>
              </a>
            `);
            allNewsPool.push(`<div class="ticker-item">${renderPortalLogoBadge(fb.fonte)} <span style="color:#ffffff; font-weight:600; margin-left:4px;">${fb.titulo}</span></div>`);
          }
        }
      }
    });

    await Promise.allSettled(promises);
    cards.sort(() => 0.5 - Math.random());
    return cards.slice(0, limit);
  }

  async function loadHomeNews() {
    try {
      const res = await fetch(`/api/noticias/hoje?_=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(6500) });
      if (res.ok) {
        const data = await res.json();
        const freshItems = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);
        if (freshItems.length > 0) {
          noticiasHojeList = freshItems;
          allNewsPool = freshItems.map((it: any) => {
            const portal = String(it.portal || 'Notícias').trim();
            const title = escapeTickerText(String(it.title || '').trim());
            const timeBadge = it.hora
              ? `<span style="background:rgba(0,156,59,0.28); color:var(--green-glow); font-weight:900; font-size:10.5px; padding:1px 6px; border-radius:4px; margin-left:6px;">${escapeTickerText(it.hora)}</span>`
              : '';
            return `<div class="ticker-item">${renderPortalLogoBadge(portal)}${timeBadge} <span style="color:#ffffff; font-weight:600; margin-left:6px;">${title}</span></div>`;
          });
          currentNewsIndex = 0;
          wakeTickerForLoadedTopics(['all']);
          return;
        }
      }
    } catch {}

    // Fallback para fontes ao vivo já carregadas pelo servidor antes de recorrer a texto genérico
    const liveCombined: Array<{ portal: string; title: string }> = [];
    const pushLive = (arr: any[], portal: string) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr.slice(0, 6)) {
        const t = String(item?.title || '').trim();
        if (t.length > 18) liveCombined.push({ portal, title: t });
      }
    };
    pushLive(bbcBrasilList, 'BBC Brasil');
    pushLive(ebcNewsList, 'Agência Brasil');
    pushLive(poder360List, 'Poder360');
    pushLive(otempoUltimasList, 'O Tempo');
    pushLive(exameNewsList, 'Exame');
    pushLive(brasil61NewsList, 'Brasil 61');
    pushLive(correio24hNewsList, 'Correio 24h');
    pushLive(soledadeNewsList, 'Soledade Notícias');
    pushLive(goalMercadoList, 'Mercado da Bola');
    pushLive(revistaOesteList, 'Revista Oeste');
    pushLive(climatempoNoticiasList, 'Climatempo');
    pushLive(estradasNoticiasList, 'Estradas');
    pushLive(terraNoticiasList, 'Terra Notícias');
    pushLive(googleNewsSaudeList, 'Google Notícias Saúde');

    if (liveCombined.length > 0) {
      allNewsPool = liveCombined.map(it =>
        `<div class="ticker-item">${renderPortalLogoBadge(it.portal)} <span style="color:#ffffff; font-weight:600; margin-left:4px;">${escapeTickerText(it.title)}</span></div>`
      );
      currentNewsIndex = 0;
      return;
    }

    allNewsPool = [];
    await parseFeedToHTML(mainFeeds, 10, "📰 Notícia:");
    currentNewsIndex = 0;
  }

  async function loadFutebolNews() {
    // Cards de notícias de futebol removidos do menu Futebol na TV
    const futebolGrid = $('futebol-news-grid');
    if (futebolGrid) futebolGrid.style.display = 'none';
  }

  async function loadEntretenimentoNews() {
    const htmlArray = await parseFeedToHTML(entretenimentoFeeds, 10);
    if (htmlArray.length < 5 && fallbackNoticiasEntretenimento) {
      fallbackNoticiasEntretenimento.forEach(item => {
        const brandCls = getPortalBrandClass(item.fonte);
        htmlArray.push(`
          <a href="#" onclick="event.preventDefault();" class="home-news-card">
            <span class="home-news-source ${brandCls}">${item.fonte}</span>
            <div class="home-news-title">${item.titulo}</div>
            <div style="font-size:10px; color:var(--text-3); margin-top:auto;">Portal ${item.fonte} &rarr;</div>
          </a>
        `);
      });
    }
    if (htmlArray.length > 0 && $('entretenimento-news-grid')) {
      $('entretenimento-news-grid')!.innerHTML = htmlArray.slice(0, 10).join('');
    }
  }

  async function loadPoliticaNews() {
    const htmlArray = await parseFeedToHTML(politicaFeeds, 10, "🏛️ Política:");
    const defaultPoliticaCards = [
      { fonte: "Eleições 2026", titulo: "TSE atualiza calendário eleitoral e regras para campanhas digitais e biometria." },
      { fonte: "Congresso", titulo: "Câmara e Senado debatem pautas econômicas e reformas tributárias para o novo semestre." },
      { fonte: "Pesquisa", titulo: "Novos levantamentos mostram empate técnico na disputa presidencial de 2026." },
      { fonte: "Governo SP", titulo: "Governo de São Paulo anuncia pacote de investimentos em infraestrutura e transporte." },
      { fonte: "STF", titulo: "Supremo Tribunal Federal pauta decisões cruciais sobre segurança jurídica e marcos legais." }
    ];
    while (htmlArray.length < 10) {
      const item = defaultPoliticaCards[htmlArray.length % defaultPoliticaCards.length];
      const brandCls = getPortalBrandClass(item.fonte);
      htmlArray.push(`
        <a href="#" onclick="event.preventDefault();" class="home-news-card">
          <span class="home-news-source ${brandCls}">${item.fonte}</span>
          <div class="home-news-title">${item.titulo}</div>
          <div style="font-size:10px; color:var(--text-3); margin-top:auto;">Acompanhe a cobertura &rarr;</div>
        </a>
      `);
    }
    if ($('politica-news-grid')) $('politica-news-grid')!.innerHTML = htmlArray.slice(0, 10).join('');
  }

  async function loadPodcastImagesNews() {
    const htmlArray: Array<{ title: string; link: string; img: string; source: string }> = [];
    const promises = podcastFeeds.map(async p => {
      const feedUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(p.url + '?t=' + Date.now())}`;
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3500);
        const res = await fetch(feedUrl, { signal: controller.signal });
        clearTimeout(timeoutId);
        const data = await res.json();
        if (data.status === 'ok' && data.items && data.items.length > 0) {
          data.items.forEach((item: any) => {
            const thumb = item.thumbnail || (item.enclosure && item.enclosure.link) || (item.description.match(/src="(https?:\/\/[^"]+)"/) || [])[1];
            if (thumb && htmlArray.length < 5) {
              const titulo = decodificarEntidades(item.title).split(' - ')[0];
              htmlArray.push({ title: titulo, link: item.link, img: thumb, source: p.nome });
            }
          });
        }
      } catch {}
    });

    await Promise.allSettled(promises);

    if (fallbackNoticiasPodcast) {
      fallbackNoticiasPodcast.forEach(fb => {
        if (!htmlArray.some(x => x.source === fb.source)) {
          htmlArray.push(fb);
        }
      });
    }

    const targetGrid = $('home-image-news-grid') || $('podcast-news-grid');
    if (htmlArray.length > 0 && targetGrid) {
      const first = htmlArray[0];
      targetGrid.innerHTML = `
        <a href="${first.link}" target="_blank" rel="noopener noreferrer" class="podcast-news-item podcast-news-large">
          <img src="${first.img}" alt="News" loading="lazy">
          <div class="podcast-news-overlay">
            <span class="home-news-source ${getPortalBrandClass(first.source)}" style="margin-bottom:8px;">${first.source}</span>
            <div class="podcast-news-title">${first.title}</div>
          </div>
        </a>
        ${htmlArray.slice(1, 16).map(n => `
          <a href="${n.link}" target="_blank" rel="noopener noreferrer" class="podcast-news-item podcast-news-small">
            <img src="${n.img}" alt="News" loading="lazy">
            <div class="podcast-news-overlay">
              <span class="home-news-source ${getPortalBrandClass(n.source)}" style="margin-bottom:4px; font-size:9px;">${n.source}</span>
              <div class="podcast-news-title">${n.title}</div>
            </div>
          </a>
        `).join('')}
      `;
    }
  }

  function getAvatarFromName(fullName: string) {
    if (!fullName) return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80';
    const first = fullName.trim().split(' ')[0].toLowerCase();
    const isFemale = /a$/i.test(first) || ['míriam', 'raquel', 'carmen', 'eliane', 'aline', 'iris', 'ruth', 'ester', 'beatriz', 'elis', 'taís', 'lilian', 'amanda', 'mariana', 'larissa', 'camila', 'fernanda'].includes(first);
    let hash = 0;
    for (let i = 0; i < fullName.length; i++) hash = fullName.charCodeAt(i) + ((hash << 5) - hash);
    const femaleAvatars = [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80'
    ];
    const maleAvatars = [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&h=150&q=80',
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=150&h=150&q=80'
    ];
    const list = isFemale ? femaleAvatars : maleAvatars;
    return list[Math.abs(hash) % list.length];
  }

  let pedidoShowcaseIndex = 0;
  let pedidoShowcaseTimer: any = null;

  function renderPedidos() {
    const container = $('listaPedidosOuvintes');
    if (!container) return;
    let saved = JSON.parse(localStorage.getItem('radio_custom_requests_v2') || '[]');
    saved = saved.filter((p: any) => 
      (Date.now() - p.time) < 86400000 && 
      !p.nome.toUpperCase().includes('ARTUR') && 
      !p.nome.toUpperCase().includes('GABRIEL') && 
      !(p.pedido && p.pedido.toUpperCase().includes('CRUEL SUMMER'))
    );
    localStorage.setItem('radio_custom_requests_v2', JSON.stringify(saved));

    // Regra 7: Calcula dinamicamente o dia da semana atual em português
    const diasSemana = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
    const hojeDiaSemana = diasSemana[new Date().getDay()];

    const bancoDePedidosBase = [
      { nome: "Beatriz Lima", pedido: "Die With A Smile - Lady Gaga & Bruno Mars", oferecimento: `para minha irmã Júlia em Curitiba neste ${hojeDiaSemana}.`, estado: "Paraná" },
      { nome: "Felipe Santos", pedido: "Me Leva Pra Casa - Israel & Rodolffo", oferecimento: `para todos os amigos na chácara em Goiânia neste ${hojeDiaSemana}.`, estado: "Goiás" },
      { nome: "Camila Duarte", pedido: "Birds of a Feather - Billie Eilish", oferecimento: `para a galera de Boa Viagem e Olinda ligada na Líder FM!`, estado: "Pernambuco" },
      { nome: "Thiago Moreira", pedido: "Save Your Tears - The Weeknd", oferecimento: `dedicado a todos os motoristas e ouvintes de Campinas neste ${hojeDiaSemana}.`, estado: "São Paulo" },
      { nome: "Larissa Ramos", pedido: "Beautiful Things - Benson Boone", oferecimento: `para meu namorado André em Fortaleza neste ${hojeDiaSemana}!`, estado: "Ceará" },
      { nome: "Rafael Costa", pedido: "Evidências - Chitãozinho & Xororó", oferecimento: `para os amigos do churrasco de domingo em Porto Alegre!`, estado: "Rio Grande do Sul" },
      { nome: "Mariana Souza", pedido: "A Gente Dá Certo - Lauana Prado", oferecimento: `para meu esposo Carlos em Belo Horizonte neste ${hojeDiaSemana}.`, estado: "Minas Gerais" },
      { nome: "Lucas Oliveira", pedido: "Várias Queixas - Gilsons", oferecimento: `para a turma do Pelourinho curtindo a Líder FM em Salvador!`, estado: "Bahia" },
      { nome: "Renan Matos", pedido: "PocPoc - Pedro Sampaio", oferecimento: `para a galera do treino no Parque da Cidade em Brasília!`, estado: "Distrito Federal" },
      { nome: "Isabela Freitas", pedido: "Voando pro Pará - Joelma", oferecimento: `dedicado aos ouvintes de Manaus e de todo o Norte!`, estado: "Amazonas" },
      { nome: "Bruno Nogueira", pedido: "Tempo Perdido - Legião Urbana", oferecimento: `para a galera da praia da Joaquina curtindo a melhor rádio!`, estado: "Santa Catarina" },
      { nome: "Aline Moreira", pedido: "Caju - Liniker", oferecimento: `para toda a família em Vitória curtindo o dia!`, estado: "Espírito Santo" },
      { nome: "Rodrigo Silveira", pedido: "Gostava Tanto de Você - Tim Maia", oferecimento: `para a galera de Copacabana e Niterói no Rio!`, estado: "Rio de Janeiro" },
      { nome: "Juliana Mendes", pedido: "Ai Preto - L7NNON & Biel do Furdunço", oferecimento: `para os amigos de Belém do Pará curtindo a rádio!`, estado: "Pará" },
      { nome: "Gustavo Rocha", pedido: "Balada Boa - Gusttavo Lima", oferecimento: `para a comitiva de Cuiabá ligada na Líder FM!`, estado: "Mato Grosso" },
      { nome: "Fernanda Ribeiro", pedido: "Anunciação - Alceu Valença", oferecimento: `para todos os conterrâneos de João Pessoa e Campina Grande!`, estado: "Paraíba" },
      { nome: "Cláudio Pires", pedido: "Ilha do Amor - Tribo de Jah", oferecimento: `para a família no Centro Histórico de São Luís!`, estado: "Maranhão" },
      { nome: "Débora Brandão", pedido: "Minha Mulher Não Deixa Não - Reginho", oferecimento: `para a galera de Maceió e da Praia do Francês!`, estado: "Alagoas" },
      { nome: "Marcio Fagundes", pedido: "Esperando na Janela - Gilberto Gil", oferecimento: `para todo o litoral de Natal e Ponta Negra!`, estado: "Rio Grande do Norte" },
      { nome: "Vanessa Cavalcante", pedido: "Chorei na Vaquejada - Eric Land", oferecimento: `para todos os ouvintes de Teresina e Parnaíba!`, estado: "Piauí" }
    ];

    const todosPedidos = [...saved, ...bancoDePedidosBase].slice(0, 50);
    const MAX_PEDIDOS_POR_LOTE = 10;
    const totalLotes = Math.ceil(todosPedidos.length / MAX_PEDIDOS_POR_LOTE);
    const loteIndex = pedidoShowcaseIndex % totalLotes;
    const start = loteIndex * MAX_PEDIDOS_POR_LOTE;
    const pedidosAtuais = todosPedidos.slice(start, start + MAX_PEDIDOS_POR_LOTE);

    container.innerHTML = `
      <div style="width:100%; display:flex; flex-direction:column; gap:12px;">
        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:12px; width:100%;">
          ${pedidosAtuais.map((p: any) => `
            <div class="pedido-card-item" style="background:#ffffff; border:1px solid var(--line); border-radius:14px; padding:14px 16px; box-shadow:0 4px 14px rgba(0,0,0,0.04); display:flex; flex-direction:column; gap:6px; transition:transform 0.2s ease;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:14px; font-weight:900; color:var(--blue-deep);">${p.nome}</span>
                <span style="background:rgba(0,156,59,0.12); color:var(--green); font-weight:900; padding:3px 10px; border-radius:99px; font-size:11px;">
                  ${p.estado}
                </span>
              </div>
              <div style="font-size:13px; color:var(--text-1);">
                <strong style="color:var(--green); font-weight:800;">Música:</strong> <span style="font-weight:700;">${p.pedido}</span>
              </div>
              <div style="font-size:12px; color:var(--text-2); font-style:italic;">
                "Ofereço: ${p.oferecimento}"
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    if (pedidoShowcaseTimer) clearInterval(pedidoShowcaseTimer);
    // Regra do Usuário: a cada 5 minutos troca no máximo 10 pessoas e estado
    pedidoShowcaseTimer = setInterval(() => {
      pedidoShowcaseIndex++;
      renderPedidos();
    }, 5 * 60 * 1000);
  }

  window.enviarPedido = (e: any) => {
    e.preventDefault();
    const nome = ($('reqNome') as HTMLInputElement).value;
    const estado = ($('reqEstado') as HTMLInputElement).value;
    const musica = ($('reqMusica') as HTMLInputElement).value;
    const oferecimento = ($('reqOferecimento') as HTMLInputElement).value;
    const novoPedido = { nome, estado, pedido: musica, oferecimento, time: Date.now() };
    const saved = JSON.parse(localStorage.getItem('radio_custom_requests_v2') || '[]');
    saved.unshift(novoPedido);
    localStorage.setItem('radio_custom_requests_v2', JSON.stringify(saved));
    e.target.reset();
    renderPedidos();
    alert("Seu pedido foi registrado na central!");
  };

  let lastScheduledProgHourKey = '';
  function updateProgramacao() {
    const now = new Date();
    let h = now.getHours();
    let m = now.getMinutes();
    let s = now.getSeconds();
    try {
      const spTimeParts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(now).split(':');
      if (spTimeParts.length === 3) {
        h = parseInt(spTimeParts[0], 10);
        m = parseInt(spTimeParts[1], 10);
        s = parseInt(spTimeParts[2], 10);
      }
    } catch {}
    const progNoAr = GRADE_PROGRAMACAO_HORARIOS.find(p => h >= p.startHour && h < p.endHour) || GRADE_PROGRAMACAO_HORARIOS[0];
    document.querySelectorAll('.prog-card').forEach(c => {
      const startAttr = c.getAttribute('data-start-hour');
      const endAttr = c.getAttribute('data-end-hour');
      const bar = c.querySelector('.prog-progress-bar') as HTMLElement;
      if (startAttr !== null && endAttr !== null) {
        const sh = parseInt(startAttr, 10);
        const eh = parseInt(endAttr, 10);
        const totalMin = Math.max(60, (eh - sh) * 60);
        const isCurrentMidnightSlot = sh === 23 && eh === 24 && h === 0;
        if ((h >= sh && h < eh) || isCurrentMidnightSlot) {
          const elapsedMin = isCurrentMidnightSlot ? (60 + m + (s / 60)) : (((h - sh) * 60) + m + (s / 60));
          const slotPct = Math.min(100, Math.max(0, (elapsedMin / totalMin) * 100));
          c.classList.add('current');
          if (bar) bar.style.width = slotPct.toFixed(1) + '%';
        } else {
          c.classList.remove('current');
          if (bar) bar.style.width = '0%';
        }
      }
    });

    if (progNoAr) {
      const hourSlotKey = `${progNoAr.startHour}_${progNoAr.endHour}_${progNoAr.nome}`;
      if (lastScheduledProgHourKey && lastScheduledProgHourKey !== hourSlotKey) {
        lastScheduledProgHourKey = hourSlotKey;
        if (!currentVoxhdIsOfficialProgram || !currentProgramName || currentProgramName === 'Brasil Líder FM') {
          const startHHMM = `${String(progNoAr.startHour).padStart(2, '0')}:00`;
          markProgramStartedNotice(progNoAr.nome, startHHMM);
          void notifyProgramStarted(progNoAr.nome);
          if (!radioInInterval) {
            startLedSequenceCycle(false, 'programa');
          }
        }
      } else if (!lastScheduledProgHourKey) {
        lastScheduledProgHourKey = hourSlotKey;
      }
    }
  }
  setInterval(updateProgramacao, 10000);

  let musicasTop3: any[] = [];
  let currentPreviewId: string | null = null;
  let currentTop3Genero = '';
  const top3Aberturas: Record<number, string> = {
    1: 'https://files.catbox.moe/iw1va1.mp3',
    2: 'https://files.catbox.moe/03w41b.mp3',
    3: 'https://files.catbox.moe/4e415w.mp3'
  };

  // Evita pré-carregar múltiplos arquivos MP3 no startup para não concorrer com o player principal

  // Regra 4: MÚSICAS QUE CURTIR: apenas músicas que o ouvinte curtir pelo player, persistente no localStorage
  let musicasCurtidasPool: string[] = [];
  try {
    const savedLiked = localStorage.getItem('radio_playlist_musicas_curtidas_persistente_v1');
    if (savedLiked) {
      const parsed = JSON.parse(savedLiked);
      if (Array.isArray(parsed)) {
        // Remove quaisquer músicas mocadas antigas que o usuário não curtiu
        const indesejadas = [
          "barulho do foguete",
          "canudinho",
          "todo seu",
          "pipoco",
          "escrito nas estrelas",
          "meio termo"
        ];
        musicasCurtidasPool = parsed.filter(m => !indesejadas.some(u => m.toLowerCase().includes(u)));
        localStorage.setItem('radio_playlist_musicas_curtidas_persistente_v1', JSON.stringify(musicasCurtidasPool));
      }
    }
  } catch {
    musicasCurtidasPool = [];
  }

  function renderLikedSongsTicker() {
    const bar = $('top3LikedTickerBar');
    const track = $('top3LikedTickerTrack');
    if (!track) return;
    if (bar) bar.style.display = 'flex';
    if (!musicasCurtidasPool || musicasCurtidasPool.length === 0) {
      track.innerHTML = `<span class="liked-song-empty" style="color:rgba(255,255,255,0.7); font-size:12px; font-weight:600; padding:0 8px;">Toque no botão 'Curtir' no player durante as músicas para salvar sua playlist favorita aqui!</span>`;
      return;
    }
    const items = musicasCurtidasPool.map(m => `
      <span class="liked-song-item" style="display:inline-flex; align-items:center; gap:6px;">
        <span style="color:var(--yellow); font-size:12px;">🎵</span>
        <span style="color:#ffffff; font-weight:700;">${m}</span>
      </span>
    `).join('<span class="liked-separator" style="color:rgba(255,255,255,0.35); margin:0 18px; font-weight:700;">•</span>');
    track.innerHTML = items;
  }

  function adicionarMusicaCurtida(musica: string) {
    if (!musica || musica.trim() === '' || musica.includes('Carregando') || musica.includes('Conectando')) return;
    const clean = musica.trim();
    if (!musicasCurtidasPool.includes(clean)) {
      musicasCurtidasPool.unshift(clean);
      if (musicasCurtidasPool.length > 50) musicasCurtidasPool.pop();
      try {
        localStorage.setItem('radio_playlist_musicas_curtidas_persistente_v1', JSON.stringify(musicasCurtidasPool));
      } catch {}
      renderLikedSongsTicker();
    }
  }

  function removerMusicaCurtida(musica: string) {
    if (!musica) return;
    const clean = musica.trim();
    musicasCurtidasPool = musicasCurtidasPool.filter(m => m.toLowerCase() !== clean.toLowerCase());
    try {
      localStorage.setItem('radio_playlist_musicas_curtidas_persistente_v1', JSON.stringify(musicasCurtidasPool));
    } catch {}
    renderLikedSongsTicker();
  }

  function getGeneroForEpoch(epoch: number): string {
    return top3Generos[epoch % top3Generos.length] || top3Generos[0];
  }

  function carregarMusicasDoGenero(genero: string) {
    currentTop3Genero = genero;
    const filtradas = bancoDeMusicas3.filter(m => m.genero === genero);
    if (filtradas.length >= 3) {
      return filtradas.slice(0, 3).map(t => ({ ...t, votes: 0, id: 'm_' + t.id }));
    }
    const outros = bancoDeMusicas3.filter(m => m.genero !== genero);
    return [...filtradas, ...outros].slice(0, 3).map(t => ({ ...t, votes: 0, id: 'm_' + t.id }));
  }

  // Regra 3: EXCLUIR ESSE TEXTO DEIXAR SEM Gênero da Hora: House & Club • Troca a cada 1 hora • Meta: 100 Votos
  function updateTop3HeaderBadge() {
    const badge = $('top3HourlyBadge');
    if (badge) {
      badge.innerHTML = '';
      badge.style.display = 'none';
    }
    renderLikedSongsTicker();
  }

  async function fetchCoversTop3() {
    for (let i = 0; i < musicasTop3.length; i++) {
      const m = musicasTop3[i];
      if (!m.cover || m.cover === '' || m.cover.includes('ui-avatars') || !m.album) {
        try {
          const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(m.name + ' ' + m.artist)}&entity=song&limit=1`);
          const d = await res.json();
          if (d.results && d.results.length > 0) {
            const item = d.results[0];
            if (item.artworkUrl100) m.cover = item.artworkUrl100.replace('100x100bb', '600x600bb');
            if (item.previewUrl) m.preview = item.previewUrl;
            if (item.collectionName && !m.album) m.album = item.collectionName;
          } else if (!m.cover) {
            m.cover = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.artist)}&background=random`;
          }
        } catch {
          if (!m.cover) m.cover = `https://ui-avatars.com/api/?name=${encodeURIComponent(m.artist)}&background=random`;
        }
      }
    }
    localStorage.setItem('radio_top3_disputa_v16', JSON.stringify(musicasTop3));
    renderCharts3();
  }

  function rotacionarTop3NovosDesafiantes() {
    const currentEpoch = Math.floor(Date.now() / 3600000);
    const proxEpoch = currentEpoch + 1;
    const proxGenero = getGeneroForEpoch(proxEpoch);
    musicasTop3 = carregarMusicasDoGenero(proxGenero);
    localStorage.setItem('radio_top3_disputa_v16', JSON.stringify(musicasTop3));
    localStorage.setItem('top3_epoch_v16', proxEpoch.toString());
    localStorage.setItem('top3_genero_v16', proxGenero);
    fetchCoversTop3();
    updateTop3HeaderBadge();
  }

  function simularSubidaDeVotosTop3() {
    if (!musicasTop3 || musicasTop3.length < 3) return;
    const now = new Date();
    const minAtual = now.getMinutes();
    const secAtual = now.getSeconds();

    // Calcula os votos subindo suavemente até atingir a meta
    const progressoHora = Math.min(1, Math.max(0.18, (minAtual * 60 + secAtual) / 3540));
    const metaLider = Math.min(100, Math.max(18, Math.round(progressoHora * 100)));

    musicasTop3.sort((a, b) => b.votes - a.votes);
    if (musicasTop3[0].votes < metaLider) {
      musicasTop3[0].votes = metaLider;
      musicasTop3[1].votes = Math.max(12, Math.round(metaLider * 0.88) - 4);
      musicasTop3[2].votes = Math.max(7, Math.round(metaLider * 0.76) - 8);
      localStorage.setItem('radio_top3_disputa_v16', JSON.stringify(musicasTop3));
      renderCharts3();
    }
  }

  let currentTop3Epoch1h = Math.floor(Date.now() / 3600000);
  let isFetchingBillboardTop3 = false;

  async function carregarBillboardHot100Top3(forceRefresh: boolean = false) {
    if (isFetchingBillboardTop3) return;
    isFetchingBillboardTop3 = true;
    try {
      const epoch1h = Math.floor(Date.now() / 3600000);
      currentTop3Epoch1h = epoch1h;
      const savedEpoch = parseInt(localStorage.getItem('top3_billboard_epoch1h_v3') || '0', 10);
      if (!forceRefresh && savedEpoch === epoch1h) {
        try {
          const cachedStr = localStorage.getItem('radio_top3_disputa_v16');
          if (cachedStr) {
            const parsed = JSON.parse(cachedStr);
            if (Array.isArray(parsed) && parsed.length >= 3 && String(parsed[0]?.id || '').startsWith(`bb_${epoch1h}_`)) {
              musicasTop3 = parsed.slice(0, 3);
              renderCharts3();
              fetchCoversTop3();
              return;
            }
          }
        } catch {}
      }

      const res = await fetch(`/api/billboard/hot-100-top3?epoch=${epoch1h}${forceRefresh ? '&refresh=1' : ''}`);
      if (res.ok) {
        const data: any = await res.json();
        const tracks = Array.isArray(data?.tracks) ? data.tracks : [];
        if (tracks.length >= 3) {
          musicasTop3 = tracks.slice(0, 3).map((t: any, idx: number) => ({
            id: t.id || `bb_${epoch1h}_${idx + 1}`,
            name: String(t.name || '').trim(),
            artist: String(t.artist || '').trim(),
            album: String(t.album || `${t.name} - Billboard Hot 100`),
            cover: String(t.cover || ''),
            preview: String(t.preview || ''),
            votes: 1250 - idx * 180,
            pct: 100 - idx * 15
          }));
          localStorage.setItem('radio_top3_disputa_v16', JSON.stringify(musicasTop3));
          localStorage.setItem('top3_billboard_epoch1h_v3', String(epoch1h));
          localStorage.setItem('top3_genero_v16', 'Billboard Hot 100');
          renderCharts3();
          fetchCoversTop3();
          return;
        }
      }
    } catch {
    } finally {
      isFetchingBillboardTop3 = false;
    }

    if (!musicasTop3 || musicasTop3.length < 3) {
      musicasTop3 = bancoDeMusicas3.map((m, idx) => ({
        ...m,
        votes: 1250 - idx * 180,
        pct: 100 - idx * 15
      }));
      localStorage.setItem('radio_top3_disputa_v16', JSON.stringify(musicasTop3));
      renderCharts3();
      fetchCoversTop3();
    }
  }

  function checkTop3Reset() {
    try {
      for (let v = 3; v <= 15; v++) {
        localStorage.removeItem(`radio_top3_disputa_v${v}`);
        localStorage.removeItem(`top3_genero_v${v}`);
        localStorage.removeItem(`top3_epoch_v${v}`);
      }
      localStorage.removeItem('top3_billboard_epoch3h_v1');
      localStorage.removeItem('top3_billboard_epoch1h_v2');
    } catch {}

    updateTop3HeaderBadge();
    void carregarBillboardHot100Top3(false);

    // Verifica a cada 60 segundos se completou nova hora para sortear 3 novas músicas do Billboard Hot 100 sem repetir
    setInterval(() => {
      const epochAgora = Math.floor(Date.now() / 3600000);
      if (epochAgora !== currentTop3Epoch1h) {
        currentTop3Epoch1h = epochAgora;
        void carregarBillboardHot100Top3(true);
      }
    }, 60000);
  }

  let previewTimer: any = null;

  function renderCharts3() {
    const list = $('chartsList');
    if (!list) return;
    updateTop3HeaderBadge();
    musicasTop3.sort((a, b) => b.votes - a.votes);
    const audioPreview = $('itunesPreview') as HTMLAudioElement;
    const top3IntroAudio = $('top3IntroAudio') as HTMLAudioElement;
    const isPlayingMusic = (audioPreview && !audioPreview.paused);
    const isPlayingVinheta = (top3IntroAudio && !top3IntroAudio.paused);

    const medals = ['🥇 TOP 1', '🥇 TOP 2', '🥇 TOP 3'];
    const rankTitles = ['Mais Pedida da Líder', 'Em Alta na Rádio', 'Desafiante da Semana'];

    let html = '';
    musicasTop3.slice(0, 3).forEach((s, i) => {
      // Regra do Usuário: Top 1, Top 2 e Top 3 todos com a mesma cor ouro do primeiro
      const matchedData = bancoDeMusicas3.find(b => b.name.toLowerCase() === (s.name || '').toLowerCase());
      const fallbackCover = matchedData?.cover || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80';
      const capaUrl = (s.cover && !s.cover.includes('ui-avatars')) ? s.cover : fallbackCover;
      const albumNome = s.album || matchedData?.album || `${s.name} - Single`;

      const isThisTrackCurrent = (currentPreviewId === s.id);
      const isThisVinhetaPlaying = isThisTrackCurrent && isPlayingVinheta;
      const isThisMusicPlaying = isThisTrackCurrent && isPlayingMusic;

      let btnText = '<i class="fa-solid fa-play"></i>';
      let btnClass = 'btn-play-chart';
      let btnTitle = 'Ouvir Abertura e Música';

      if (isThisVinhetaPlaying) {
        btnText = '<i class="fa-solid fa-play"></i>';
        btnClass = 'btn-play-chart vinheta-pulsing';
        btnTitle = 'Abertura oficial tocando';
      } else if (isThisMusicPlaying) {
        btnText = '<i class="fa-solid fa-pause"></i>';
        btnClass = 'btn-play-chart playing';
        btnTitle = 'Pausar música';
      }

      const pct = Math.min(100, Math.max(0, s.votes));

      html += `
        <div class="top3-player-card" data-rank="${i}">
          <div class="top3-card-header" style="display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; width:100%; margin:0 auto 4px auto; gap:4px;">
            <span class="top3-rank-badge" style="background:#ffd700; color:#000000; border:1.5px solid #d97706; box-shadow:0 4px 12px rgba(255,215,0,0.45); font-weight:900; margin:0 auto; text-align:center;">
              ${medals[i] || 'TOP ' + (i + 1)}
            </span>
            <span class="top3-status-pill" style="margin:0 auto; text-align:center; display:inline-block;">${rankTitles[i] || 'Top 3'}</span>
          </div>

          <div class="top3-cover-container">
            <img src="${capaUrl}" alt="${s.name}" class="top3-cover-img" onerror="this.onerror=null; this.src='${fallbackCover}'" />
          </div>

          <div class="top3-meta-info">
            <h4 class="top3-track-name" title="${s.name}">${s.name}</h4>
            <p class="top3-artist-name">${s.artist}</p>
            <div class="top3-album-badge" style="margin-top:6px; padding:3px 10px; background:rgba(0,156,59,0.08); border:1px solid rgba(0,156,59,0.18); border-radius:6px; font-size:11.5px; font-weight:700; color:var(--blue-deep); max-width:100%; box-sizing:border-box;">
              <i class="fa-solid fa-compact-disc" style="color:var(--green); font-size:13px;"></i>
              <span><strong style="color:var(--green); font-weight:800;">Álbum:</strong> ${albumNome}</span>
            </div>
          </div>

          <div class="top3-votes-box">
            <div class="top3-votes-row">
              <span>Votação do Ouvinte</span>
              <strong>${s.votes} votos</strong>
            </div>
            <div class="top3-votes-bar-track">
              <div class="top3-votes-bar-fill" style="width: ${pct}%;"></div>
            </div>
          </div>

          <div class="preview-progress" id="prog_${s.id}" style="width:100%; height:5px; background:#e2e8f0; border-radius:6px; margin-bottom:12px; overflow:hidden;">
            <div class="preview-bar" style="width:0%; height:100%; background:var(--green); transition: width 0.2s linear;"></div>
          </div>

          <div class="top3-card-actions">
            <button class="${btnClass}" id="btn_prev_${s.id}" title="${btnTitle}" onclick="playTop3Track('${s.preview}', '${s.id}', ${i + 1})">
              ${btnText}
            </button>
            <div class="top3-vote-buttons-row">
              <button class="btn-vote-chart up" title="Votar (+1)" onclick="voteSong3('${s.id}', 1)">
                <i class="fa-solid fa-thumbs-up"></i>
              </button>
              <button class="btn-vote-chart down" title="Descurtir (-1)" onclick="voteSong3('${s.id}', -1)">
                <i class="fa-solid fa-thumbs-down"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });
    list.innerHTML = html;
  }

  function executarMusicaPreview(previewUrl: string, trackId: string) {
    const audio = $('itunesPreview') as HTMLAudioElement;
    if (!audio || !previewUrl) {
      currentPreviewId = null;
      renderCharts3();
      return;
    }
    if (previewTimer) clearInterval(previewTimer);
    audio.src = previewUrl;
    audio.currentTime = 0;
    audio.play().then(() => {
      renderCharts3();
      previewTimer = setInterval(() => {
        const progContainer = $(`prog_${trackId}`);
        const bar = progContainer?.querySelector('.preview-bar') as HTMLElement;
        if (bar && audio.duration) {
          const maxSec = Math.min(45, audio.duration || 45);
          const pct = Math.min(100, (audio.currentTime / maxSec) * 100);
          bar.style.width = pct + '%';
        }
        if (audio.currentTime >= 45 || audio.paused || audio.ended) {
          clearInterval(previewTimer);
          if (audio.currentTime >= 45) {
            audio.pause();
            currentPreviewId = null;
            renderCharts3();
          }
        }
      }, 250);
    }).catch(() => {
      currentPreviewId = null;
      renderCharts3();
    });
    audio.onended = () => {
      if (previewTimer) clearInterval(previewTimer);
      currentPreviewId = null;
      renderCharts3();
    };
  }

  window.playTop3Track = (previewUrl: string, trackId: string, rankPosition: number) => {
    const audio = $('itunesPreview') as HTMLAudioElement;
    const introAudio = $('top3IntroAudio') as HTMLAudioElement;

    // Regra 2: "quando clicar na abertura enquanto esta tocando a vinheta o player toca imediatamente."
    if (currentPreviewId === trackId && introAudio && !introAudio.paused) {
      introAudio.pause();
      introAudio.currentTime = 0;
      executarMusicaPreview(previewUrl, trackId);
      return;
    }

    if (currentPreviewId === trackId && audio && !audio.paused) {
      audio.pause();
      currentPreviewId = null;
      renderCharts3();
      return;
    }

    stopAllOtherMedia('preview');
    currentPreviewId = trackId;
    const aberturaUrl = top3Aberturas[rankPosition];
    if (aberturaUrl && introAudio) {
      if (introAudio.src !== aberturaUrl) {
        introAudio.src = aberturaUrl;
      }
      introAudio.currentTime = 0;
      // Pre-carrega a música antecipadamente para tocar sem delay quando a vinheta acabar
      if (audio && previewUrl) {
        if (audio.src !== previewUrl) {
          audio.src = previewUrl;
        }
        audio.preload = 'auto';
        try { audio.load(); } catch {}
      }
      introAudio.play().then(() => {
        renderCharts3();
        introAudio.onended = () => executarMusicaPreview(previewUrl, trackId);
      }).catch(() => executarMusicaPreview(previewUrl, trackId));
      renderCharts3();
    } else {
      executarMusicaPreview(previewUrl, trackId);
    }
  };

  (window as any).executarMusicaPreviewDireto = (previewUrl: string, trackId: string) => {
    const introAudio = $('top3IntroAudio') as HTMLAudioElement;
    if (introAudio) { introAudio.pause(); introAudio.currentTime = 0; }
    stopAllOtherMedia('preview');
    currentPreviewId = trackId;
    executarMusicaPreview(previewUrl, trackId);
  };

  window.voteSong3 = (id: string, val: number) => {
    const track = musicasTop3.find(m => m.id === id);
    if (track) {
      track.votes += val;
      localStorage.setItem('radio_top3_disputa_v16', JSON.stringify(musicasTop3));
      if (val > 0) {
        adicionarMusicaCurtida(`${track.artist} - ${track.name}`);
      }
      renderCharts3();
    }
  };

  let podcastDataList = [...PODCASTS_ITEMS.slice(0, 4)];
  let podcastTracks = PODCASTS_ITEMS.slice(0, 4).map(p => p.url);
  let podcastTitles = PODCASTS_ITEMS.slice(0, 4).map(p => `${p.autor}: ${p.titulo}`);
  let podTrackIndex = 0;

  function initPodcastUI() {
    const podPlaylistDOM = $('podPlaylistDOM');
    const podAudio = $('podcastAudio') as HTMLAudioElement;
    if (!podPlaylistDOM) return;
    const dateToday = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
    const itemsHoje = PODCASTS_ITEMS.slice(0, 4);
    podPlaylistDOM.innerHTML = itemsHoje.map((item, i) => {
      const catBadge = item.categoria ? `<strong style="color:var(--green); font-size:10px; text-transform:uppercase; margin-right:6px;">[${escapeDailyHtml(item.categoria)}]</strong>` : '';
      const metaInfo = [item.autor, item.data || dateToday, item.duracao].filter(Boolean).join(' • ');
      const metaTag = metaInfo ? ` <strong style="color:#64748b; font-size:10px; margin-left:6px;">• ${escapeDailyHtml(metaInfo)}</strong>` : ` <strong style="color:var(--green); font-size:10.5px; margin-left:6px;">• HOJE (${dateToday})</strong>`;
      return `
        <div id="pod-t-${i}" class='pod-track ${i === podTrackIndex ? 'active' : ''}' onclick='selectPodcast(${i})'>
          <i class='fa-solid fa-circle-play' style='flex-shrink:0;'></i>
          <div class='pod-marquee'>
            <span class='pod-track-title' title='${escapeDailyHtml(item.titulo)}'>${catBadge}${escapeDailyHtml(item.titulo)}${metaTag}</span>
          </div>
        </div>
      `;
    }).join('');
    if (podTrackIndex >= itemsHoje.length) podTrackIndex = 0;
    if (podcastTracks.length > 0 && podAudio && podAudio.paused && !isPodcastPlayingVinheta) {
      podAudio.src = podcastTracks[podTrackIndex];
      podAudio.load();
    }
    const podBar = $('podProgressBar');
    if (podBar && !podBar.getAttribute('data-seek-init')) {
      podBar.setAttribute('data-seek-init', 'true');
      podBar.addEventListener('click', (e: MouseEvent) => {
        const podA = $('podcastAudio') as HTMLAudioElement;
        if (podA && podA.duration && isFinite(podA.duration)) {
          const rect = podBar.getBoundingClientRect();
          const clickX = e.clientX - rect.left;
          const ratio = Math.max(0, Math.min(1, clickX / rect.width));
          podA.currentTime = ratio * podA.duration;
        }
      });
    }
  }

  let lastPodcastListSig = '';
  // Notícias em Áudio — Radioagência Nacional (EBC) com rotação automática a cada 2 horas
  async function carregarAudiosNoticiasEmAudio() {
    try {
      const res = await fetch('/api/radioweb/audios');
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          const dateToday = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date());
          const novosItens = list.slice(0, 4).map((it: any, idx: number) => ({
            id: it.id || `ebc_audio_${idx}`,
            categoria: it.categoria || 'Radioagência',
            autor: it.autor || 'Radioagência Nacional',
            duracao: it.duracao || '',
            titulo: it.titulo,
            tamanho: it.tamanho || '',
            url: it.url,
            data: it.data || dateToday
          }));
          const sig = novosItens.map(p => `${p.url}|${p.titulo}|${p.data}`).join(';;');
          if (sig === lastPodcastListSig) return;
          lastPodcastListSig = sig;
          PODCASTS_ITEMS.splice(0, PODCASTS_ITEMS.length, ...novosItens);
          podcastDataList = [...novosItens];
          podcastTracks = PODCASTS_ITEMS.map(p => p.url);
          podcastTitles = PODCASTS_ITEMS.map(p => `${p.autor}: ${p.titulo}`);
          initPodcastUI();
        }
      }
    } catch {}
  }



  function renderRodapeOfertasMarquee() {
    const track = document.querySelector('.apoiadores-marquee-track');
    if (!track) return;

    const fallbackImg = 'https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=400&q=80';
    const buildAtacadaoCard = (promo: any, idx: number) => `
      <div class="sponsor-card" data-key="atc-${promo.id}-${idx}" style="width:250px; flex-shrink:0; padding:16px 12px;">
        <div class="sponsor-logo" style="background:#ffffff; border-radius:12px; padding:8px; height:115px; display:flex; align-items:center; justify-content:center;">
          <img src="${promo.imagem || fallbackImg}" alt="${escapeTickerText(promo.nome)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackImg}'" style="width:100%; height:100%; object-fit:contain;" />
        </div>
        <span style="background:#ff1744; color:#ffffff; font-size:9.5px; font-weight:900; padding:3px 12px; border-radius:99px; text-transform:uppercase; margin:0 auto 6px auto; align-self:center; text-align:center; box-shadow:0 2px 6px rgba(255,23,68,0.25);">
          ${escapeTickerText(promo.descontoBadge || 'OFERTA')}
        </span>
        <div style="font-size:10.5px; font-weight:800; color:var(--green); text-transform:uppercase; margin-bottom:3px;">
          ${escapeTickerText(promo.categoria || 'Oferta')} • Atacadão
        </div>
        <strong style="font-size:13px; color:var(--blue-deep); margin-bottom:6px; line-height:1.25; height:32px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">
          ${escapeTickerText(promo.nome)}
        </strong>
        <div style="font-size:16px; font-weight:900; color:var(--blue-deep); margin-bottom:10px;">
          ${escapeTickerText(promo.precoPor || '')}
        </div>
        <a class="sponsor-zap" href="${promo.linkCatalogo || 'https://www.atacadao.com.br/'}" target="_blank" rel="noopener noreferrer" style="background:var(--green); color:#ffffff; width:100%; justify-content:center; box-sizing:border-box;">
          <i class="fa-solid fa-bag-shopping"></i> Ver no Catálogo
        </a>
      </div>
    `;

    const buildBrandProdCard = (prod: any, brand: 'Sadia' | 'Perdigão', badgeColor: string, idx: number) => {
      const imgUrl = prod.imagem ? `/api/image-proxy?url=${encodeURIComponent(prod.imagem)}` : fallbackImg;
      const buyHref = prod.linkComprar || prod.link || 'https://www.mercatoemcasa.com.br/';
      return `
        <div class="sponsor-card" data-key="${brand.toLowerCase()}-${prod.id || idx}-${idx}" style="width:250px; flex-shrink:0; padding:16px 12px;">
          <div class="sponsor-logo" style="background:#ffffff; border-radius:12px; padding:8px; height:115px; display:flex; align-items:center; justify-content:center;">
            <img src="${imgUrl}" alt="${escapeTickerText(prod.nome)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackImg}'" style="width:100%; height:100%; object-fit:contain;" />
          </div>
          <span style="background:${badgeColor}; color:#ffffff; font-size:9.5px; font-weight:900; padding:3px 12px; border-radius:99px; text-transform:uppercase; margin:0 auto 6px auto; align-self:center; text-align:center; box-shadow:0 2px 6px rgba(0,0,0,0.2);">
            ${brand.toUpperCase()} • OFICIAL
          </span>
          <div style="font-size:10.5px; font-weight:800; color:var(--green); text-transform:uppercase; margin-bottom:3px;">
            Onde comprar: Mercato em Casa
          </div>
          <strong style="font-size:13px; color:var(--blue-deep); margin-bottom:6px; line-height:1.25; height:32px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">
            ${escapeTickerText(prod.nome)}
          </strong>
          <div style="font-size:16px; font-weight:900; color:var(--blue-deep); margin-bottom:10px;">
            ${escapeTickerText(prod.valor || 'Confira o valor')}
          </div>
          <a class="sponsor-zap" href="${buyHref}" target="_blank" rel="noopener noreferrer" style="background:${badgeColor}; color:#ffffff; width:100%; justify-content:center; box-sizing:border-box;">
            <i class="fa-solid fa-cart-shopping"></i> Comprar • Mercato em Casa
          </a>
        </div>
      `;
    };

    const buildGigaCard = (promo: any, idx: number) => {
      const rawImg = promo.imagem && !String(promo.imagem).endsWith('.vc/') ? String(promo.imagem) : '';
      const imgUrl = rawImg ? (rawImg.startsWith('http') ? `/api/image-proxy?url=${encodeURIComponent(rawImg)}` : rawImg) : fallbackImg;
      return `
        <div class="sponsor-card" data-key="giga-${promo.id || idx}-${idx}" style="width:250px; flex-shrink:0; padding:16px 12px;">
          <div class="sponsor-logo" style="background:#ffffff; border-radius:12px; padding:8px; height:115px; display:flex; align-items:center; justify-content:center;">
            <img src="${imgUrl}" alt="${escapeTickerText(promo.nome)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackImg}'" style="width:100%; height:100%; object-fit:contain;" />
          </div>
          <span style="background:#0284c7; color:#ffffff; font-size:9.5px; font-weight:900; padding:3px 12px; border-radius:99px; text-transform:uppercase; margin:0 auto 6px auto; align-self:center; text-align:center; box-shadow:0 2px 6px rgba(2,132,199,0.28);">
            ${escapeTickerText(promo.descontoBadge || 'GIGA ATACADO')}
          </span>
          <div style="font-size:10.5px; font-weight:800; color:var(--green); text-transform:uppercase; margin-bottom:3px;">
            ${escapeTickerText(promo.categoria || 'Oferta')} • Giga Atacado
          </div>
          <strong style="font-size:13px; color:var(--blue-deep); margin-bottom:6px; line-height:1.25; height:32px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">
            ${escapeTickerText(promo.nome)}
          </strong>
          <div style="font-size:16px; font-weight:900; color:var(--blue-deep); margin-bottom:10px;">
            ${escapeTickerText(promo.precoPor || '')}
          </div>
          <a class="sponsor-zap" href="${promo.linkCatalogo || 'https://www.giga.com.vc/'}" target="_blank" rel="noopener noreferrer" style="background:#0284c7; color:#ffffff; width:100%; justify-content:center; box-sizing:border-box;">
            <i class="fa-solid fa-bag-shopping"></i> Oferta Giga
          </a>
        </div>
      `;
    };

    const buildFriboiCard = (prod: any, idx: number) => {
      const cutImgFallback = 'https://painel-friboi-production.s3.us-east-1.amazonaws.com/friboi_mais_seu_acougue_nota_10_thumb_786d2dc927.jpg';
      const rawImg = prod.imagem ? String(prod.imagem) : cutImgFallback;
      const imgUrl = rawImg.startsWith('http') ? `/api/image-proxy?url=${encodeURIComponent(rawImg)}` : rawImg;
      const cutTitle = prod.nome || prod.titulo || 'Corte Friboi+';
      const cutHref = prod.link || 'https://www.friboi.com.br/friboi-mais/';
      return `
        <div class="sponsor-card" data-key="friboi-${prod.id || idx}-${idx}" style="width:250px; flex-shrink:0; padding:16px 12px;">
          <div class="sponsor-logo" style="background:#ffffff; border-radius:12px; padding:8px; height:115px; display:flex; align-items:center; justify-content:center;">
            <img src="${imgUrl}" alt="${escapeTickerText(cutTitle)}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${fallbackImg}'" style="width:100%; height:100%; object-fit:contain;" />
          </div>
          <span style="background:#b91c1c; color:#ffffff; font-size:9.5px; font-weight:900; padding:3px 12px; border-radius:99px; text-transform:uppercase; margin:0 auto 6px auto; align-self:center; text-align:center; box-shadow:0 2px 6px rgba(185,28,28,0.28);">
            AÇOUGUE FRIBOI+
          </span>
          <div style="font-size:10.5px; font-weight:800; color:var(--green); text-transform:uppercase; margin-bottom:3px;">
            ${escapeTickerText(prod.categoria || 'Carnes Selecionadas')}
          </div>
          <strong style="font-size:13px; color:var(--blue-deep); margin-bottom:6px; line-height:1.25; height:32px; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;">
            ${escapeTickerText(cutTitle)}
          </strong>
          <div style="font-size:16px; font-weight:900; color:var(--blue-deep); margin-bottom:10px;">
            ${escapeTickerText(prod.valor || 'Confira no Açougue')}
          </div>
          <a class="sponsor-zap" href="${cutHref}" target="_blank" rel="noopener noreferrer" style="background:#b91c1c; color:#ffffff; width:100%; justify-content:center; box-sizing:border-box;">
            <i class="fa-solid fa-drumstick-bite"></i> Ver Corte Friboi+
          </a>
        </div>
      `;
    };

    // Ordem: Atacadão -> Giga Atacado -> Açougue Friboi+ -> Sadia -> Perdigão (duplicado para rolagem contínua)
    const gigaSlice = gigaOfertasList.slice(0, 12);
    const friboiSlice = friboiMaisList.slice(0, 10);
    const sadiaSlice = sadiaProdutosList.slice(0, 12);
    const perdigaoSlice = perdigaoProdutosList.slice(0, 12);
    const sequenceHtml = [
      ...ATACADAO_PROMOCOES_DATA.map((p, i) => buildAtacadaoCard(p, i)),
      ...gigaSlice.map((p, i) => buildGigaCard(p, i)),
      ...friboiSlice.map((p, i) => buildFriboiCard(p, i)),
      ...sadiaSlice.map((p, i) => buildBrandProdCard(p, 'Sadia', '#e11d48', i)),
      ...perdigaoSlice.map((p, i) => buildBrandProdCard(p, 'Perdigão', '#d97706', i))
    ].join('');

    const totalCards = ATACADAO_PROMOCOES_DATA.length + gigaSlice.length + friboiSlice.length + sadiaSlice.length + perdigaoSlice.length;
    const durationSec = Math.max(165, Math.round(totalCards * 4.5));
    (track as HTMLElement).style.animationDuration = `${durationSec}s`;
    track.innerHTML = sequenceHtml + sequenceHtml;
  }

  // Ofertas Atacadão, Giga Atacado, Açougue Friboi+, Sadia e Perdigão
  async function carregarOfertasAtacadao() {
    try {
      const [resAtc, resGiga, resFriboi, resSad, resPerd] = await Promise.allSettled([
        fetch('/api/atacadao/ofertas'),
        fetch('/api/giga/ofertas'),
        fetch('/api/friboi/friboi-mais'),
        fetch('/api/sadia/produtos'),
        fetch('/api/perdigao/produtos')
      ]);
      if (resAtc.status === 'fulfilled' && resAtc.value.ok) {
        const ofertas = await resAtc.value.json();
        if (Array.isArray(ofertas) && ofertas.length > 0) {
          ATACADAO_PROMOCOES_DATA.splice(0, ATACADAO_PROMOCOES_DATA.length, ...ofertas);
        }
      }
      if (resGiga.status === 'fulfilled' && resGiga.value.ok) {
        const giga = await resGiga.value.json();
        if (Array.isArray(giga) && giga.length > 0) {
          gigaOfertasList = giga;
        }
      }
      if (resFriboi.status === 'fulfilled' && resFriboi.value.ok) {
        const friboi = await resFriboi.value.json();
        if (Array.isArray(friboi) && friboi.length > 0) {
          friboiMaisList = friboi;
        }
      }
      if (resSad.status === 'fulfilled' && resSad.value.ok) {
        const sadia = await resSad.value.json();
        if (Array.isArray(sadia) && sadia.length > 0) {
          sadiaProdutosList = sadia;
        }
      }
      if (resPerd.status === 'fulfilled' && resPerd.value.ok) {
        const perd = await resPerd.value.json();
        if (Array.isArray(perd) && perd.length > 0) {
          perdigaoProdutosList = perd;
        }
      }
      renderRodapeOfertasMarquee();
    } catch {}
  }

  function updatePodUI() {
    const podPlaylistDOM = $('podPlaylistDOM');
    if (!podPlaylistDOM) return;
    const tracks = podPlaylistDOM.querySelectorAll('.pod-track');
    const podPageActive = Boolean(document.getElementById('page-podcast')?.classList.contains('active-page'));
    tracks.forEach((el, idx) => {
      if (idx === podTrackIndex) {
        el.classList.add('active');
        if (podPageActive) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else {
        el.classList.remove('active');
      }
    });
  }

  let isPodcastPlayingVinheta = false;
  let isRadioDuckedForPodcast = false;

  function restoreRadioVolumeFromPodcast() {
    isRadioDuckedForPodcast = false;
    const activeRadio = getActiveAudio();
    if (activeRadio && !activeRadio.paused) {
      fadeInDeck(activeRadio, getUserVolume(), 1.1);
    }
  }

  function duckRadioVolumeForPodcast() {
    // Nunca sobrepõe streaming com podcast: pausa o streaming se o usuário iniciar áudio manual do podcast
    isRadioDuckedForPodcast = false;
    stopStreamingVoxHD(0);
  }

  function stopAllPodcastAudioElements() {
    const podAudio = $('podcastAudio') as HTMLAudioElement;
    if (podAudio) {
      try {
        podAudio.pause();
        podAudio.onended = null;
        podAudio.onerror = null;
      } catch {}
    }
    const vinhetaAudio = ($('podcastVinhetaAudio') || $('introAudio')) as HTMLAudioElement;
    if (vinhetaAudio) {
      try {
        vinhetaAudio.pause();
        vinhetaAudio.onended = null;
        vinhetaAudio.onerror = null;
      } catch {}
    }
    isPodcastPlayingVinheta = false;
  }

  function loadPodcastTrack(autoplay = true, _comVinheta = false) {
    const podAudio = $('podcastAudio') as HTMLAudioElement;
    const podPlayIcon = $('podPlayIcon');
    if (podcastTracks.length === 0 || !podAudio) return;

    stopAllPodcastAudioElements();
    updatePodUI();

    if (autoplay) {
      const raNow = getActiveAudio();
      if (isPlaying || (raNow && !raNow.paused) || (hasSessionStartedStream && !userManuallyPaused)) {
        wasRadioPlayingBeforePodcast = true;
      }
      stopStreamingVoxHD(0);
      stopAllOtherMedia('podcast');

      const targetSrc = podcastTracks[podTrackIndex] || PODCASTS_ITEMS[0]?.url || '';
      if (podPlayIcon) podPlayIcon.className = 'fa-solid fa-pause';
      const progressBarReset = ($('podProgress') || document.querySelector('.phone-bar-progress')) as HTMLElement;
      if (progressBarReset) progressBarReset.style.width = '0%';
      setLogotipoPiscando(true);

      const iniciarAudioDoPodcast = () => {
        isPodcastPlayingVinheta = false;
        let retriedWithProxy = false;
        podAudio.src = targetSrc;
        podAudio.currentTime = 0;
        podAudio.muted = false;
        podAudio.volume = 1.0;
        setLogotipoPiscando(true);

        const resumeLiveRadioAfterPodcast = () => {
          stopAllPodcastAudioElements();
          if (podPlayIcon) podPlayIcon.className = 'fa-solid fa-play';
          if (progressBarReset) progressBarReset.style.width = '0%';
          setLogotipoPiscando(false);
          wasRadioPlayingBeforePodcast = false;
          startStreamingVoxHD({ forceReload: true });
        };

        const tryFallbackProxyOrNext = () => {
          if (!retriedWithProxy && targetSrc && !targetSrc.includes('/api/audio-proxy')) {
            retriedWithProxy = true;
            podAudio.src = `/api/audio-proxy?url=${encodeURIComponent(targetSrc)}`;
            podAudio.currentTime = 0;
            podAudio.muted = false;
            podAudio.volume = 1.0;
            podAudio.play().catch(() => {
              if (podTrackIndex < podcastTracks.length - 1) {
                podTrackIndex++;
                loadPodcastTrack(true, false);
              } else {
                resumeLiveRadioAfterPodcast();
              }
            });
            return;
          }
          if (podTrackIndex < podcastTracks.length - 1) {
            podTrackIndex++;
            loadPodcastTrack(true, false);
          } else {
            resumeLiveRadioAfterPodcast();
          }
        };

        podAudio.onerror = () => {
          tryFallbackProxyOrNext();
        };

        podAudio.onended = () => {
          if (podTrackIndex < podcastTracks.length - 1) {
            podTrackIndex++;
            loadPodcastTrack(true, false);
          } else {
            resumeLiveRadioAfterPodcast();
          }
        };

        podAudio.ontimeupdate = () => {
          const progressBar = ($('podProgress') || document.querySelector('.phone-bar-progress')) as HTMLElement;
          if (progressBar && podAudio.duration && isFinite(podAudio.duration) && podAudio.duration > 0) {
            const pct = (podAudio.currentTime / podAudio.duration) * 100;
            progressBar.style.width = `${pct}%`;
          }
        };

        const playPromise = podAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn('Direct podcast play failed, retrying via proxy:', err);
            tryFallbackProxyOrNext();
          });
        }
      };

      iniciarAudioDoPodcast();
    } else {
      podAudio.src = podcastTracks[podTrackIndex] || PODCASTS_ITEMS[0]?.url || '';
      podAudio.load();
    }
  }

  // Regra do Usuário: "no podcast quando passo para outro áudio aquele para e vai para o que cliquei não fica acavalando os audios do podcast."
  window.selectPodcast = (index: number) => {
    unlockAllAudioElements();
    podTrackIndex = index;
    // Ao clicar em uma faixa, para a anterior imediatamente e toca a clicada sem vinheta e sem acavalar!
    loadPodcastTrack(true, false);
  };

  window.togglePodcast = () => {
    unlockAllAudioElements();
    const podAudio = $('podcastAudio') as HTMLAudioElement;
    const podPlayIcon = $('podPlayIcon');
    if (podcastTracks.length === 0 || !podAudio) return;
    if (podAudio.paused && !isPodcastPlayingVinheta) {
      loadPodcastTrack(true, false);
    } else {
      stopAllPodcastAudioElements();
      setLogotipoPiscando(false);
      if (podPlayIcon) podPlayIcon.className = 'fa-solid fa-play';
      if (wasRadioPlayingBeforePodcast || hasSessionStartedStream) {
        wasRadioPlayingBeforePodcast = false;
        startStreamingVoxHD({ forceReload: true });
      } else {
        restoreRadioVolumeFromPodcast();
      }
    }
  };

  window.nextPodcast = () => {
    unlockAllAudioElements();
    if (podcastTracks.length === 0 || podTrackIndex >= podcastTracks.length - 1) return;
    podTrackIndex++;
    loadPodcastTrack(true, false);
  };

  window.prevPodcast = () => {
    unlockAllAudioElements();
    if (podcastTracks.length === 0 || podTrackIndex === 0) return;
    podTrackIndex--;
    loadPodcastTrack(true, false);
  };

  let placarAndamento: any[] = [];
  let placarIntervalo: any[] = [];
  let placarEncerrados: any[] = [];
  let placarAgendados: any[] = [];
  let placarScoresAnteriores: Record<string, Record<string, number>> = {};
  let goalTimestamps: Record<string, any> = {};

  function formatBRSafeDate(dateObj: Date) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(dateObj);
    } catch {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`;
    }
  }

  function isMatchInPast(ev: any): boolean {
    if (!ev) return true;
    if (ev.status?.type?.state === 'post') return true;

    const hojeYMD = formatBRSafeDate(new Date());
    let matchYMD = '';
    const link = ev.matchDetailUrl || '';
    const dateMatch = link.match(/(\d{2})-(\d{2})-(\d{4})/);
    if (dateMatch) {
      matchYMD = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
    } else if (ev.date) {
      try {
        const d = new Date(ev.date);
        if (!isNaN(d.getTime())) {
          matchYMD = formatBRSafeDate(d);
        }
      } catch {}
    }

    // Se a data for anterior a hoje (ex: 29/08, 04/09, 12/09, 19/09, 25/09, 26/09):
    if (matchYMD && matchYMD < hojeYMD) {
      return true;
    }

    // Se for do dia de hoje e o horário já passou há mais de 20 minutos sem iniciar:
    if (matchYMD === hojeYMD && ev.horaInicioMinutos !== undefined) {
      const nowSP = new Date();
      const spTime = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(nowSP);
      const [h, m] = spTime.split(':').map(Number);
      const currentHoraMinutos = h * 60 + m;
      if (ev.horaInicioMinutos < currentHoraMinutos - 20) {
        return true;
      }
    }

    return false;
  }

  function isJogoDoDiaAtual(ev: any): boolean {
    if (!ev) return false;
    const hojeYMD = formatBRSafeDate(new Date());

    // 1. Link do placar de futebol com /DD-MM-YYYY-
    const link = ev.matchDetailUrl || '';
    const dateMatch = link.match(/(\d{2})-(\d{2})-(\d{4})/);
    if (dateMatch) {
      const linkYMD = `${dateMatch[3]}-${dateMatch[2]}-${dateMatch[1]}`;
      return linkYMD === hojeYMD;
    }

    // 2. Data do evento (ISO ou objeto Date)
    if (ev.date) {
      try {
        const d = new Date(ev.date);
        if (!isNaN(d.getTime())) {
          return formatBRSafeDate(d) === hojeYMD;
        }
      } catch {}
    }

    return false;
  }

  function formatTickerMatchScore(mandante: any, visitante: any): string {
    const sHome = parseInt(mandante?.score ?? '0', 10);
    const sAway = parseInt(visitante?.score ?? '0', 10);

    let homeColor = '#ffffff';
    let homeScoreColor = '#ffffff';
    let awayColor = '#ffffff';
    let awayScoreColor = '#ffffff';
    let xColor = '#718096';

    if (!isNaN(sHome) && !isNaN(sAway)) {
      if (sHome > sAway) {
        // Time mandante ganhou: fica branco. Time visitante perdeu: fica em cinza com o número de gol
        homeColor = '#ffffff';
        homeScoreColor = '#ffffff';
        awayColor = '#8e9aa8';
        awayScoreColor = '#8e9aa8';
      } else if (sAway > sHome) {
        // Time visitante ganhou: fica branco. Time mandante perdeu: fica em cinza com o número de gol
        homeColor = '#8e9aa8';
        homeScoreColor = '#8e9aa8';
        awayColor = '#ffffff';
        awayScoreColor = '#ffffff';
      } else {
        // Empate: ambos brancos
        homeColor = '#ffffff';
        homeScoreColor = '#ffffff';
        awayColor = '#ffffff';
        awayScoreColor = '#ffffff';
        xColor = 'var(--yellow)';
      }
    }

    return `<span style="color:${homeColor}; font-weight:800;">${mandante?.team?.displayName || ''}</span> ` +
      `<span style="color:${homeScoreColor}; margin:0 4px; font-weight:900;">${mandante?.score ?? '0'}</span> ` +
      `<span style="color:${xColor}; margin:0 4px; font-weight:700;">X</span> ` +
      `<span style="color:${awayScoreColor}; margin:0 4px; font-weight:900;">${visitante?.score ?? '0'}</span> ` +
      `<span style="color:${awayColor}; font-weight:800;">${visitante?.team?.displayName || ''}</span>`;
  }

  function formatarDataHora(dataString: string) {
    try {
      const dataEvento = new Date(dataString);
      const formatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
      return formatter.format(dataEvento).replace(',', ' às ');
    } catch {
      return '';
    }
  }

  function formatarHoraInicio(dataString: string) {
    try {
      const dataEvento = new Date(dataString);
      const formatter = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
      return formatter.format(dataEvento);
    } catch {
      return '';
    }
  }

  function formatarDataHoraProximoJogo(ev: any): string {
    try {
      let dia = '';
      let mes = '';
      let horaMin = ev.horaInicio || '';

      if (ev.matchDetailUrl) {
        const dm = ev.matchDetailUrl.match(/(\d{2})-(\d{2})-(\d{4})/);
        if (dm) {
          dia = dm[1];
          mes = dm[2];
        }
      }

      let dObj: Date | null = null;
      if (ev.date) {
        const d = new Date(ev.date);
        if (!isNaN(d.getTime())) dObj = d;
      }

      if (dObj) {
        const dayFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(dObj);
        const parts = dayFmt.split('/');
        dia = parts[0];
        mes = parts[1];
        if (!horaMin) {
          horaMin = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }).format(dObj);
        }
      }

      const agora = new Date();
      const hojeStr = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(agora);
      const amanhaObj = new Date(agora.getTime() + 86400000);
      const amanhaStr = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' }).format(amanhaObj);

      const matchDateStr = `${dia}/${mes}`;
      let prefixoData = dia && mes ? `${dia}/${mes}` : 'Em breve';
      if (dia && mes) {
        if (matchDateStr === hojeStr) {
          prefixoData = 'HOJE';
        } else if (matchDateStr === amanhaStr) {
          prefixoData = `AMANHÃ (${dia}/${mes})`;
        } else {
          prefixoData = `${dia}/${mes}`;
        }
      }

      if (horaMin && horaMin.includes(':')) {
        return `${prefixoData} às ${horaMin}`;
      }
      return prefixoData;
    } catch {
      return ev.horaInicio ? `às ${ev.horaInicio}` : 'Em breve';
    }
  }

  async function carregarDetalhesPartida(evento: any) {
    if (!evento) return;
    const id = evento.id;
    const isLive = evento.status?.type?.state === 'in' || evento.status?.type?.state === '2';
    const homeCompetitor = evento.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'home');
    const awayCompetitor = evento.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'away');
    const homeScore = parseInt(homeCompetitor?.score || '0');
    const awayScore = parseInt(awayCompetitor?.score || '0');
    const totalGoalsExpected = homeScore + awayScore;

    if (window.matchDetailsCache && window.matchDetailsCache[id]) {
      const cached = window.matchDetailsCache[id];
      const cachedGoalsCount = (cached.details || []).filter((d: any) => d.isGoal && !d.isAnulado).length;
      const now = Date.now();
      const age = now - (cached.timestamp || 0);

      // Se a partida não está ao vivo e já temos todos os detalhes ou o cache é recente (< 60s)
      if (!isLive && cachedGoalsCount >= totalGoalsExpected && age < 60000) {
        if (cached.details && cached.details.length > 0) {
          evento.competitions[0].details = cached.details;
        }
        if (cached.horaInicio) {
          evento.horaInicio = cached.horaInicio;
        }
        return;
      }
      // Se está ao vivo e o cache é extremamente recente (< 10s) e já contém todos os gols
      if (isLive && cachedGoalsCount >= totalGoalsExpected && age < 10000) {
        if (cached.details && cached.details.length > 0) {
          evento.competitions[0].details = cached.details;
        }
        if (cached.horaInicio) {
          evento.horaInicio = cached.horaInicio;
        }
        return;
      }
    }

    if (evento.rawId || evento.id?.startsWith('fotmob_') || evento.id?.startsWith('goal_')) {
      try {
        const rawGid = evento.rawId || String(evento.id).replace(/^fotmob_/, '');
        await fetchFotmobMatchDetails(rawGid, evento.id, false, {
          home: homeCompetitor?.team?.displayName || '',
          away: awayCompetitor?.team?.displayName || '',
          slug: evento.goalSlug || '',
          buildId: evento.goalBuildId || ''
        });
        if (window.matchDetailsCache?.[evento.id]?.details) {
          evento.competitions[0].details = window.matchDetailsCache[evento.id].details;
          evento.detailsFetched = true;
        }
      } catch {}
      return;
    }
  }

  function isIntervalo(ev: any): boolean {
    if (!ev) return false;
    if (ev.isIntervalo === true) return true;
    if (!ev.status) return false;
    const type = ev.status.type || {};
    const detail = String(type.detail || '').toLowerCase().trim();
    const shortDetail = String(type.shortDetail || '').toLowerCase().trim();
    const description = String(type.description || '').toLowerCase().trim();
    const name = String(type.name || '').toLowerCase().trim();

    if (name.includes('halftime') || name.includes('status_halftime')) {
      return true;
    }

    const keywords = ['intervalo', 'halftime', 'half-time', 'half time', 'ht', 'fim do 1', 'entretiempo', 'medio tiempo', 'int.', 'int'];
    if (keywords.some(k => detail === k || detail.includes(k) || shortDetail === k || description.includes(k) || name.includes(k))) {
      return true;
    }

    if (detail === 'int' || detail.startsWith('int ') || shortDetail === 'int') {
      return true;
    }

    return false;
  }

  function isShootoutMatch(ev: any): boolean {
    if (!ev) return false;
    if (ev.isShootout === true || ev.isPenalties === true || ev.isPenaltis === true) return true;
    const detailStr = String(ev.status?.type?.detail || ev.status?.type?.description || ev.status?.type?.shortDetail || ev.statusText || '').toLowerCase();
    const nameStr = String(ev.status?.type?.name || '').toLowerCase();
    return detailStr.includes('penal') || detailStr.includes('pênal') || detailStr.includes('shootout') || detailStr.includes('disputa') || nameStr.includes('shootout') || ev.status?.period === 5;
  }

  function getTeamColor(name: string) {
    const colors = ['#002776', '#ffdf00', '#009c3b', '#ff1744', '#8e24aa', '#d50000', '#0288d1', '#f7931a', '#000000', '#1a2a40'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  // Regra do Usuário: "nomes dos times no placar da TV são apenas as siglas dos times, aumentando mais o escudo sem quebrar as barras do placar da TV."
  const TEAM_SIGLAS_MAP: Record<string, string> = {
    // Série A & B Brasil
    'flamengo': 'FLA',
    'palmeiras': 'PAL',
    'corinthians': 'COR',
    'sao paulo': 'SAO',
    'são paulo': 'SAO',
    'santos': 'SAN',
    'gremio': 'GRE',
    'grêmio': 'GRE',
    'internacional': 'INT',
    'cruzeiro': 'CRU',
    'atletico-mg': 'CAM',
    'atletico mineiro': 'CAM',
    'atlético mineiro': 'CAM',
    'atlético-mg': 'CAM',
    'botafogo': 'BOT',
    'botafogo-rj': 'BOT',
    'fluminense': 'FLU',
    'vasco': 'VAS',
    'vasco da gama': 'VAS',
    'bahia': 'BAH',
    'fortaleza': 'FOR',
    'athletico-pr': 'CAP',
    'athletico paranaense': 'CAP',
    'atlético paranaense': 'CAP',
    'coritiba': 'CFC',
    'criciuma': 'CRI',
    'criciúma': 'CRI',
    'cuiaba': 'CUI',
    'cuiabá': 'CUI',
    'atletico-go': 'ACG',
    'atlético-go': 'ACG',
    'vitoria': 'VIT',
    'vitória': 'VIT',
    'juventude': 'JUV',
    'red bull bragantino': 'RBB',
    'bragantino': 'RBB',
    'sport': 'SPO',
    'sport recife': 'SPO',
    'ceara': 'CEA',
    'ceará': 'CEA',
    'goias': 'GOI',
    'goiás': 'GOI',
    'chapecoense': 'CHA',
    'paysandu': 'PAY',
    'avai': 'AVA',
    'avaí': 'AVA',
    'novorizontino': 'NOV',
    'gremio novorizontino': 'NOV',
    'mirassol': 'MIR',
    'guarani': 'GUA',
    'ponte preta': 'PON',
    'america-mg': 'AME',
    'américa mineiro': 'AME',
    'vila nova': 'VIL',
    'crb': 'CRB',
    'ituano': 'ITU',
    'operario-pr': 'OPE',
    'operário-pr': 'OPE',
    'operario ferroviario': 'OPE',
    'remo': 'REM',
    'nautico': 'NAU',
    'náutico': 'NAU',
    'csa': 'CSA',
    'confianca': 'CON',
    'confiança': 'CON',
    'figueirense': 'FIG',
    'sampaio correa': 'SAM',
    'sampaio corrêa': 'SAM',
    'volta redonda': 'VOL',
    'ypiranga': 'YPI',
    'ypiranga-rs': 'YPI',
    'ferroviaria': 'FER',
    'ferroviária': 'FER',
    'sao bernardo': 'SBO',
    'são bernardo': 'SBO',
    'londrina': 'LON',
    'athletic club': 'ATH',
    'athletic-mg': 'ATH',
    'amazonas': 'AMA',
    'amazonas fc': 'AMA',
    'brusque': 'BRU',
    'botafogo-sp': 'BSP',

    // Argentina / Conmebol
    'boca juniors': 'BOC',
    'boca': 'BOC',
    'river plate': 'RIV',
    'river': 'RIV',
    'racing club': 'RAC',
    'racing': 'RAC',
    'independiente': 'IND',
    'san lorenzo': 'SLO',
    'velez sarsfield': 'VEL',
    'velez': 'VEL',
    'estudiantes': 'EST',
    'estudiantes de la plata': 'EST',
    'rosario central': 'ROS',
    'newells old boys': 'NEW',
    'newells': 'NEW',
    'talleres': 'TAL',
    'lanus': 'LAN',
    'lanús': 'LAN',
    'argentinos juniors': 'ARG',
    'huracan': 'HUR',
    'huracán': 'HUR',
    'banfield': 'BAN',
    'defensa y justicia': 'DEF',
    'godoy cruz': 'GOD',
    'platense': 'PLA',
    'colo-colo': 'COL',
    'universidad de chile': 'UCH',
    'universidad catolica': 'UCA',
    'penarol': 'PEN',
    'peñarol': 'PEN',
    'nacional-uru': 'NAC',
    'nacional': 'NAC',
    'olimpia': 'OLI',
    'cerro porteno': 'CER',
    'cerro porteño': 'CER',
    'libertad': 'LIB',
    'sporting cristal': 'CRI',
    'alianza lima': 'ALI',
    'universitario': 'UNI',
    'melgar': 'MEL',
    'liga de quito': 'LDU',
    'barcelona-equ': 'BSC',
    'independiente del valle': 'IDV',

    // Europa
    'real madrid': 'RMA',
    'barcelona': 'BAR',
    'atletico madrid': 'ATM',
    'atlético de madrid': 'ATM',
    'manchester city': 'MCI',
    'manchester united': 'MUN',
    'liverpool': 'LIV',
    'arsenal': 'ARS',
    'chelsea': 'CHE',
    'tottenham': 'TOT',
    'newcastle': 'NEW',
    'aston villa': 'AST',
    'bayern munich': 'BAY',
    'bayern munchen': 'BAY',
    'bayern de munique': 'BAY',
    'borussia dortmund': 'DOR',
    'bayer leverkusen': 'LEV',
    'rb leipzig': 'LEI',
    'psg': 'PSG',
    'paris saint-germain': 'PSG',
    'marseille': 'MAR',
    'olympique de marseille': 'MAR',
    'monaco': 'MON',
    'juventus': 'JUV',
    'milan': 'MIL',
    'ac milan': 'MIL',
    'inter': 'INT',
    'inter milan': 'INT',
    'inter de milão': 'INT',
    'napoli': 'NAP',
    'roma': 'ROM',
    'lazio': 'LAZ',
    'atalanta': 'ATA',
    'benfica': 'BEN',
    'porto': 'POR',
    'sporting cp': 'SPO',
    'ajax': 'AJA',
    'feyenoord': 'FEY',
    'psv': 'PSV',

    // Seleções
    'brasil': 'BRA',
    'argentina': 'ARG',
    'uruguai': 'URU',
    'colombia': 'COL',
    'colômbia': 'COL',
    'chile': 'CHI',
    'paraguai': 'PAR',
    'equador': 'EQU',
    'peru': 'PER',
    'venezuela': 'VEN',
    'bolivia': 'BOL',
    'bolívia': 'BOL',
    'alemanha': 'ALE',
    'franca': 'FRA',
    'frança': 'FRA',
    'inglaterra': 'ING',
    'espanha': 'ESP',
    'italia': 'ITA',
    'itália': 'ITA',
    'portugal': 'POR',
    'holanda': 'HOL',
    'paises baixos': 'HOL',
    'belgica': 'BEL',
    'bélgica': 'BEL',
    'croacia': 'CRO',
    'croácia': 'CRO',
    'estados unidos': 'EUA',
    'eua': 'EUA',
    'mexico': 'MEX',
    'méxico': 'MEX',
    'japao': 'JAP',
    'japão': 'JAP'
  };

  function getTeamSigla(rawName: string): string {
    if (!rawName) return 'TIM';
    const trimmed = rawName.trim();
    const clean = trimmed.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (TEAM_SIGLAS_MAP[clean]) return TEAM_SIGLAS_MAP[clean];
    if (TEAM_SIGLAS_MAP[trimmed.toLowerCase()]) return TEAM_SIGLAS_MAP[trimmed.toLowerCase()];
    for (const [k, v] of Object.entries(TEAM_SIGLAS_MAP)) {
      if (clean === k || clean.includes(k) || k.includes(clean)) return v;
    }
    const words = trimmed.split(/\s+/).filter(w => w.length > 2 && !['dos', 'das', 'del', 'the', 'club', 'clube', 'futebol', 'ec', 'fc'].includes(w.toLowerCase()));
    if (words.length >= 3) {
      return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
    }
    const alphaOnly = trimmed.replace(/[^A-Za-z0-9]/g, '');
    return (alphaOnly.substring(0, 3) || 'TIM').toUpperCase();
  }

  // Regra do Usuário: "Liga MX Femenil Apertura Playoff esse campeonato é femenino a bola de notificação tem que ser rosa eo placar da tv tambem rosa."
  function isWomensCompetition(text?: string | null): boolean {
    if (!text) return false;
    const t = String(text).toLowerCase();
    return (
      /\(\s*w\s*\)/i.test(t) ||
      /\bwomen'?s\b/i.test(t) ||
      /\bfem\.?\b/i.test(t) ||
      t.includes('femenil') ||
      t.includes('feminin') ||
      t.includes('women') ||
      t.includes('frauen') ||
      t.includes('dames') ||
      t.includes('femenin') ||
      t.includes('féminin') ||
      t.includes('feminina') ||
      t.includes('feminino') ||
      t.includes('w-league') ||
      t.includes('nwsl') ||
      t.includes('damallsvenskan') ||
      t.includes('liga mx femenil')
    );
  }

  let hide3DBallTimer: any = null;
  function show3DBall(isWomens: boolean, durationMs: number = 5000) {
    const ball = $('goal3DBall');
    const tag = $('goal3DBallTag');
    if (tag) {
      tag.textContent = '';
      tag.style.display = 'none';
    }
    if (!ball) return;
    if (hide3DBallTimer) {
      clearTimeout(hide3DBallTimer);
      hide3DBallTimer = null;
    }
    ball.classList.remove('hide', 'mens', 'womens');
    ball.classList.add(isWomens ? 'womens' : 'mens');
    ball.style.display = 'flex';
    // força reflow para reiniciar animação de escala
    void ball.offsetWidth;
    ball.classList.add('show');
    hide3DBallTimer = setTimeout(() => {
      hide3DBall();
    }, Math.max(1000, durationMs));
  }

  function hide3DBall() {
    if (hide3DBallTimer) {
      clearTimeout(hide3DBallTimer);
      hide3DBallTimer = null;
    }
    const ball = $('goal3DBall');
    if (!ball) return;
    ball.classList.remove('show');
    ball.classList.add('hide');
    setTimeout(() => {
      if (!ball.classList.contains('show')) {
        ball.style.display = 'none';
      }
    }, 320);
  }

  const teamLogoClientCache = new Map<string, string>();

  function normalizeTeamName(name: string): string {
    if (!name) return 'Time';
    const clean = name.trim();
    if (clean.toLowerCase() === 'clube de corridas') return 'Racing Club';
    return clean;
  }

  function getFallbackShieldSvg(teamName: string): string {
    const initial = (teamName || 'T').trim().charAt(0).toUpperCase();
    const color = getTeamColor(teamName) || '#002776';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
      `<defs><linearGradient id="g_${initial}" x1="0%" y1="0%" x2="100%" y2="100%">` +
      `<stop offset="0%" stop-color="${color}"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs>` +
      `<path d="M50 6 L88 18 C88 58 50 92 50 92 C50 92 12 58 12 18 Z" fill="url(#g_${initial})" stroke="#ffffff" stroke-width="4"/>` +
      `<path d="M50 14 L80 24 C80 54 50 82 50 82 C50 82 20 54 20 24 Z" fill="none" stroke="#fbbf24" stroke-width="2"/>` +
      `<text x="50" y="58" font-family="'Sora', sans-serif" font-size="34" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="middle">${initial}</text>` +
      `</svg>`;
    try {
      return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
    } catch {
      return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }
  }



  function wrapCrestUrl(url?: string): string {
    if (!url || typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/api/image-proxy') || trimmed.startsWith('data:')) return trimmed;
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      // Apenas sites que bloqueiam hotlink externo passam pelo proxy; CDNs públicos carregam diretamente inclusive em deploy estático
      const needsProxy =
        trimmed.includes('futebolnatv.com.br') ||
        trimmed.includes('placardefutebol');
      if (needsProxy) {
        return `/api/image-proxy?url=${encodeURIComponent(trimmed)}&cat=crest`;
      }
    }
    return trimmed;
  }

  function resolveTeamLogo(name: string, externalLogoUrl?: string): string {
    if (!name) return '';

    const wrappedExternal = wrapCrestUrl(externalLogoUrl);
    // Prioridade máxima: URL de origem autêntica (FotMob, ESPN, TheSportsDB, etc.), nunca escudo genérico
    if (
      externalLogoUrl &&
      typeof externalLogoUrl === 'string' &&
      externalLogoUrl.startsWith('http') &&
      !externalLogoUrl.endsWith('.html') &&
      !externalLogoUrl.includes('default-team-logo') &&
      !knownBrokenLogosSet.has(externalLogoUrl) &&
      !knownBrokenLogosSet.has(wrappedExternal)
    ) {
      return wrappedExternal;
    }

    const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    let clean = name.trim().toLowerCase()
      .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
      .replace(/\s+f\.?c\.?$/i, '')
      .replace(/\s+e\.?c\.?$/i, '')
      .trim();

    const cleanNorm = norm(name)
      .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
      .replace(/\s+f\.?c\.?$/i, '')
      .replace(/\s+e\.?c\.?$/i, '')
      .trim();

    if (clean === 'clube de corridas' || cleanNorm === 'clube de corridas') clean = 'racing club';

    if (clean === 'hong kong' || cleanNorm === 'hong kong' || clean === 'hong kong china' || cleanNorm === 'hong kong china') {
      return 'https://a.espncdn.com/i/teamlogos/countries/500/hkg.png';
    }

    // Correspondência estrita por chave exata no mapa estático (sem substring solto para evitar escudo de outro clube)
    if (TEAM_SHIELDS_MAP[clean] && !knownBrokenLogosSet.has(TEAM_SHIELDS_MAP[clean])) {
      return TEAM_SHIELDS_MAP[clean];
    }
    if (TEAM_SHIELDS_MAP[cleanNorm] && !knownBrokenLogosSet.has(TEAM_SHIELDS_MAP[cleanNorm])) {
      return TEAM_SHIELDS_MAP[cleanNorm];
    }
    const rawLower = name.trim().toLowerCase();
    if (TEAM_SHIELDS_MAP[rawLower] && !knownBrokenLogosSet.has(TEAM_SHIELDS_MAP[rawLower])) {
      return TEAM_SHIELDS_MAP[rawLower];
    }

    let base = clean
      .replace(/\s*(sub[-\s]?\d+|u[-\s]?\d+|feminino|fem\b|women|femenino)/gi, '')
      .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
      .replace(/\s+f\.?c\.?$/i, '')
      .replace(/\s+e\.?c\.?$/i, '')
      .trim();

    let baseNorm = cleanNorm
      .replace(/\s*(sub[-\s]?\d+|u[-\s]?\d+|feminino|fem\b|women|femenino)/gi, '')
      .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
      .replace(/\s+f\.?c\.?$/i, '')
      .replace(/\s+e\.?c\.?$/i, '')
      .trim();

    if (base && TEAM_SHIELDS_MAP[base] && !knownBrokenLogosSet.has(TEAM_SHIELDS_MAP[base])) {
      return TEAM_SHIELDS_MAP[base];
    }
    if (baseNorm && TEAM_SHIELDS_MAP[baseNorm] && !knownBrokenLogosSet.has(TEAM_SHIELDS_MAP[baseNorm])) {
      return TEAM_SHIELDS_MAP[baseNorm];
    }

    // Cache de escudos reais verificados (nunca SVG genérico)
    const cacheKey = (baseNorm || cleanNorm || clean).trim();
    if (teamLogoClientCache.has(cacheKey)) {
      const cached = teamLogoClientCache.get(cacheKey)!;
      if (cached && !cached.startsWith('data:image/svg') && !knownBrokenLogosSet.has(cached)) {
        return cached;
      }
    }

    const targetNameForSlug = base || name;
    const slugKey = targetNameForSlug.toLowerCase().trim();
    if (!pendingCrestFetches.has(slugKey)) {
      pendingCrestFetches.add(slugKey);
      fetch(`/api/team-crest?team=${encodeURIComponent(name.trim() || slugKey)}`)
        .then(r => r.json())
        .then(d => {
          if (d && d.logoUrl && !d.logoUrl.includes('placeholder') && !knownBrokenLogosSet.has(d.logoUrl)) {
            const safeUrl = wrapCrestUrl(d.logoUrl);
            const pre = new Image();
            pre.onload = () => {
              teamLogoClientCache.set(cacheKey, safeUrl);
              const normTarget = norm(name);
              document.querySelectorAll('img[data-team]').forEach((el: any) => {
                const attr = (el.getAttribute('data-team') || '').trim();
                if (attr === name || norm(attr) === normTarget) {
                  el.src = safeUrl;
                }
              });
            };
            pre.onerror = () => {
              knownBrokenLogosSet.add(d.logoUrl);
              knownBrokenLogosSet.add(safeUrl);
            };
            pre.src = safeUrl;
          }
        })
        .catch(() => {});
    }

    return getFallbackShieldSvg(name);
  }

  function getTeamInitials(name: string): string {
    if (!name) return 'FC';
    const clean = name.replace(/[-_]/g, ' ').trim();
    const words = clean.split(/\s+/).filter(w => !['de', 'da', 'do', 'dos', 'das', 'e', 'fc', 'ec', 'sc', 'sp', 'rj', 'mg', 'rs', 'pr'].includes(w.toLowerCase()));
    if (words.length >= 2) {
      return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
    }
    return clean.slice(0, Math.min(3, clean.length)).toUpperCase();
  }

  const brokenLogosSet = new Set<string>();
  const brokenMatchesSet = new Set<string>();
  (window as any).brokenLogosSet = brokenLogosSet;
  (window as any).brokenMatchesSet = brokenMatchesSet;

  function cleanScorerNameAndMinute(rawName: string, minuteStr?: string): string {
    let text = (rawName || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    text = text.replace(/^(Gol|Goal|GOL)\s*[-:]?\s*/i, '').replace(/\s*\(Gol\)/i, '').trim();

    let extraTag = '';
    if (text.toLowerCase().includes('(pênalti)') || text.toLowerCase().includes('(penalti)')) extraTag = ' (pênalti)';
    else if (text.toLowerCase().includes('(contra)')) extraTag = ' (contra)';
    text = text.replace(/\s*\(pênalti\)/gi, '').replace(/\s*\(penalti\)/gi, '').replace(/\s*\(contra\)/gi, '').trim();

    // Extrai qualquer minuto embutido (ex: 3', 45'+2, 1°T 27', 1°T 45'+3', 2°T 58', 2°T 90'+4')
    let embeddedMin = '';
    const minM = text.match(/(?:[12]°\s*T\s*\d+(?:['\+]+\d+)?['\+]*|\d+(?:['\+]+\d+)?['\+]*)/i);
    if (minM) {
      embeddedMin = minM[0];
      text = text.replace(/(?:[12]°\s*T\s*\d+(?:['\+]+\d+)?['\+]*|\d+(?:['\+]+\d+)?['\+]*)/gi, ' ').replace(/\s+/g, ' ').trim();
    }
    const rawFinalMin = (minuteStr && minuteStr.trim()) || embeddedMin;

    // Remove pontuação nas bordas
    text = text.replace(/^[,;.\-\s]+|[,;.\-\s]+$/g, '').trim();

    // Se o nome completo estiver duplicado em metades (ex: "Vanderson Vanderson" ou "Gabriel Barbosa Gabriel Barbosa")
    let words = text.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && words.length % 2 === 0) {
      const half = words.length / 2;
      const part1 = words.slice(0, half).join(' ').toLowerCase();
      const part2 = words.slice(half).join(' ').toLowerCase();
      if (part1 === part2) {
        words = words.slice(0, half);
      }
    }

    // Remove palavras idênticas consecutivas
    const deduped: string[] = [];
    for (const w of words) {
      if (deduped.length === 0 || deduped[deduped.length - 1].toLowerCase() !== w.toLowerCase()) {
        deduped.push(w);
      }
    }

    let clean = deduped.join(' ').trim().toUpperCase();

    if (rawFinalMin) {
      let minFmt = rawFinalMin.replace(/['′]/g, '').trim();
      // Se não tiver período especificado, calcula 1°T ou 2°T
      if (!minFmt.includes('1°T') && !minFmt.includes('2°T') && !minFmt.toLowerCase().includes('prorr')) {
        const num = parseInt(minFmt.split('+')[0], 10);
        if (!isNaN(num)) {
          if (num <= 45) minFmt = `1°T ${minFmt}`;
          else minFmt = `2°T ${minFmt}`;
        }
      }
      clean = `${clean} ${minFmt}`;
    }
    if (extraTag) {
      clean = `${clean}${extraTag}`;
    }
    return clean.trim();
  }

  // Regra do Usuário: "Nao precisa repetir assim Gol contra MASOUD (contra)69' deixa apenas Masoud (contra) 2°T 69'."
  function formatarNomeJogadorComContra(rawName: string, isOwn?: boolean): string {
    if (!rawName) return '';
    let clean = rawName.replace(/^Gol contra\s+/i, '').replace(/<[^>]+>/g, '').trim();
    const isContra = Boolean(isOwn || /\((?:contra|og|gc|c|own\s*goal)\)/i.test(clean) || /\bgol\s+contra\b/i.test(clean));
    clean = clean.replace(/\s*\((?:pênalti|penalti|contra|og|gc|c|own\s*goal)\)/gi, '')
                 .replace(/\b(?:gol\s+contra|own\s+goal)\b/gi, '')
                 .trim();
    if (clean.length > 1 && clean === clean.toUpperCase()) {
      clean = clean.charAt(0) + clean.slice(1).toLowerCase();
    }
    return isContra ? `${clean} (contra)` : clean;
  }

  function formatarMinutosComPeriodo(rawMin: string): string {
    if (!rawMin) return '';
    const clean = rawMin.trim();
    if (clean.includes('1°T') || clean.includes('2°T') || clean.toLowerCase().includes('prorr')) {
      return clean;
    }
    const parts = clean.split(',').map(p => p.trim()).filter(Boolean);
    const formatted = parts.map(pt => {
      if (pt.includes('1°T') || pt.includes('2°T')) return pt;
      const numMatch = pt.match(/(\d+)/);
      if (!numMatch) return pt;
      const num = parseInt(numMatch[1], 10);
      const mStr = pt.includes("'") ? pt : `${pt}'`;
      if (num <= 45) {
        return `1°T ${mStr}`;
      } else {
        return `2°T ${mStr}`;
      }
    });
    return formatted.join(', ');
  }

  function parseMinuteNumber(minStr: string | number): number {
    if (!minStr) return 0;
    if (typeof minStr === 'number') return minStr;
    const clean = String(minStr).replace(/['\s]/g, '');
    if (clean.includes('Prorr') || clean.includes('ET')) {
      const numPart = clean.replace(/.*(?:Prorr|ET)/i, '');
      const num = parseInt(numPart, 10) || 90;
      return num >= 90 ? num : 90 + num;
    }
    if (clean.includes('2°T') || clean.includes('2T')) {
      const numPart = clean.replace(/.*2°?T/i, '');
      if (numPart.includes('+')) {
        const p = numPart.split('+');
        const b = parseInt(p[0], 10) || 45;
        const base = b >= 45 ? b : 45 + b;
        return base + (parseInt(p[1], 10) || 0);
      }
      const val = parseInt(numPart, 10);
      if (isNaN(val)) return 46;
      return val >= 45 ? val : 45 + val;
    }
    if (clean.includes('1°T') || clean.includes('1T')) {
      const numPart = clean.replace(/.*1°?T/i, '');
      if (numPart.includes('+')) {
        const p = numPart.split('+');
        return (parseInt(p[0], 10) || 45) + (parseInt(p[1], 10) || 0);
      }
      return parseInt(numPart, 10) || 0;
    }
    if (clean.includes('+')) {
      const p = clean.split('+');
      return (parseInt(p[0], 10) || 0) + (parseInt(p[1], 10) || 0);
    }
    const match = clean.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  const knownBrokenLogosSet = (window as any).knownBrokenLogosSet || ((window as any).knownBrokenLogosSet = new Set<string>());
  const pendingCrestFetches = (window as any).pendingCrestFetches || ((window as any).pendingCrestFetches = new Set<string>());

  (window as any).handleBrokenShield = (img: HTMLImageElement, teamName: string, _matchId?: string) => {
    if (!img) return;
    img.onerror = null;
    if (img.src) knownBrokenLogosSet.add(img.src);

    let base = (teamName || '')
      .toLowerCase()
      .replace(/\s*(sub[-\s]?\d+|u[-\s]?\d+|feminino|fem\b|women|femenino)/gi, '')
      .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
      .replace(/\s+f\.?c\.?$/i, '')
      .replace(/\s+e\.?c\.?$/i, '')
      .trim();

    let baseNorm = (teamName || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s*(sub[-\s]?\d+|u[-\s]?\d+|feminino|fem\b|women|femenino)/gi, '')
      .replace(/-(mg|sp|rj|rs|pr|ba|pe|ce|sc|go)$/i, '')
      .replace(/\s+f\.?c\.?$/i, '')
      .replace(/\s+e\.?c\.?$/i, '')
      .trim();

    // Hong Kong
    if (base.includes('hong kong') || baseNorm.includes('hong kong') || base.includes('hongkong')) {
      img.src = 'https://a.espncdn.com/i/teamlogos/countries/500/hkg.png';
      teamLogoClientCache.set(base, img.src);
      return;
    }

    if (base && TEAM_SHIELDS_MAP[base]) {
      img.src = TEAM_SHIELDS_MAP[base];
      teamLogoClientCache.set(base, img.src);
      return;
    }
    if (baseNorm && TEAM_SHIELDS_MAP[baseNorm]) {
      img.src = TEAM_SHIELDS_MAP[baseNorm];
      teamLogoClientCache.set(baseNorm, img.src);
      return;
    }

    const fetchLookupName = (teamName || img.getAttribute('alt') || img.getAttribute('data-team') || '').trim();
    const targetKey = (baseNorm || base || fetchLookupName).toLowerCase().trim();
    const fallbackSvg = getFallbackShieldSvg(fetchLookupName || teamName);
    img.src = fallbackSvg;

    if (pendingCrestFetches.has(targetKey)) return;
    pendingCrestFetches.add(targetKey);

    fetch(`/api/team-crest?team=${encodeURIComponent(fetchLookupName || targetKey)}`)
      .then(r => r.json())
      .then(d => {
        if (d && d.logoUrl && !d.logoUrl.includes('placeholder') && !knownBrokenLogosSet.has(d.logoUrl)) {
          const safeUrl = wrapCrestUrl(d.logoUrl);
          const pre = new Image();
          pre.onload = () => {
            teamLogoClientCache.set(targetKey, safeUrl);
            const normTarget = (fetchLookupName || targetKey).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            document.querySelectorAll('img[data-team]').forEach((el: any) => {
              const attr = (el.getAttribute('data-team') || '').trim();
              const normAttr = attr.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
              if (attr === fetchLookupName || normAttr === normTarget) {
                el.src = safeUrl;
              }
            });
          };
          pre.onerror = () => {
            knownBrokenLogosSet.add(d.logoUrl);
            knownBrokenLogosSet.add(safeUrl);
          };
          pre.src = safeUrl;
        }
      })
      .catch(() => {});
  };

  function gerarEscudoHtml(team: any, size = 56, extraClass = '', matchId = '', _isHome = true): string {
    let name = team?.displayName || team?.name || 'Time';
    if (name === 'Clube de Corridas') name = 'Racing Club';

    // Escudos permanecem sempre fixos (nunca trocam por bola girando)
    let logoUrl = resolveTeamLogo(name, team?.logo);
    if (!logoUrl) {
      logoUrl = getFallbackShieldSvg(name);
    }
    const escTeam = escapeDailyHtml(name);
    const escMatchId = escapeDailyHtml(String(matchId || ''));

    // ESCUDOS EM 3D AUTÊNTICOS SEM CORTE E SEM FUNDO QUADRADO
    return `
      <div class="time-escudo-wrapper escudo-3d-box ${extraClass}" style="width:${size}px; height:${size}px; position:relative; flex-shrink:0; display:flex; align-items:center; justify-content:center; background:transparent !important; overflow:visible !important;">
        <img
          src="${logoUrl}"
          alt="${escTeam}"
          data-team="${escTeam}"
          onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '', '${escMatchId}')"
          class="escudo-3d-img"
          style="width:100%; height:100%; max-width:100%; max-height:100%; object-fit:contain; display:block; background:transparent !important; border:none !important; border-radius:0 !important; mix-blend-mode:multiply;"
        />
      </div>
    `;
  }

  function contarGolsDoJogador(details: any[], nomeJogador: string): number {
    if (!details || details.length === 0 || !nomeJogador) return 1;
    const cleanTarget = nomeJogador
      .replace(/^(Gol|Goal|GOL)\s*[-:]?\s*/i, '')
      .replace(/[\d+'′\s,]+/g, ' ')
      .replace(/\(.*?\)/g, '')
      .trim()
      .toLowerCase();

    if (!cleanTarget || cleanTarget.length < 2) return 1;
    const tokens = cleanTarget.split(/\s+/).filter(t => t.length > 2);

    const golsDoJogador = details.filter((d: any) => {
      if (d.isAnulado || d.disallowed) return false;
      const isGoal = d.isGoal === true || d.scoringPlay === true || d.type?.id === '17' || d.type?.id === '70' || (d.type?.text && d.type.text.toLowerCase().includes('goal'));
      if (!isGoal) return false;
      const rawP = (d.player || d.participants?.[0]?.athlete?.displayName || d.participants?.[0]?.athlete?.shortName || d.athlete?.shortName || '').replace(/^(Gol|Goal|GOL)\s*[-:]?\s*/i, '').trim().toLowerCase();
      if (!rawP) return false;
      if (rawP.includes(cleanTarget) || cleanTarget.includes(rawP)) return true;
      return tokens.length > 0 && tokens.some(t => rawP.includes(t));
    });
    return Math.max(1, golsDoJogador.length);
  }

  function extrairAutorDoGol(details: any[], isHomeGoal: boolean): string | null {
    if (!details || details.length === 0) return null;
    const targetSide = isHomeGoal ? 'home' : 'away';
    const gols = details.filter((d: any) => 
      (d.teamSide ? d.teamSide === targetSide : true) && 
      (d.isGoal === true || d.scoringPlay === true || d.type?.id === '17' || d.type?.id === '70') &&
      !d.isAnulado && !d.disallowed
    );
    if (gols.length > 0) {
      const lastG = gols[gols.length - 1];
      let nome = (lastG.player || lastG.participants?.[0]?.athlete?.shortName || lastG.participants?.[0]?.athlete?.displayName || '').trim();
      nome = nome.replace(/^(Gol|Goal|GOL)\s*[-:]?\s*/i, '').replace(/\s*\(Gol\)/i, '').trim();
      if (isValidPlayerName(nome)) {
        return cleanScorerPlayerNameOnly(nome);
      }
    }
    return null;
  }

  async function obterNomeAutorDoGolComEspera(evento: any, isHomeGoal: boolean, maxWaitMs = 25000): Promise<string | null> {
    if (!evento) return null;
    const startTime = Date.now();
    let currentDetails = evento.competitions?.[0]?.details || window.matchDetailsCache?.[evento.id]?.details;
    let autor = extrairAutorDoGol(currentDetails, isHomeGoal);
    if (isValidPlayerName(autor)) return autor;

    while (Date.now() - startTime < maxWaitMs) {
      if (window.matchDetailsCache) {
        delete window.matchDetailsCache[evento.id];
      }
      await carregarDetalhesPartida(evento);
      currentDetails = evento.competitions?.[0]?.details || window.matchDetailsCache?.[evento.id]?.details;
      autor = extrairAutorDoGol(currentDetails, isHomeGoal);
      if (isValidPlayerName(autor)) return autor;
      await new Promise(resolve => setTimeout(resolve, 1200));
    }
    return null;
  }

  let hudGoalTimer: any = null;
  let hudScoreFlipTimer: any = null;
  let activeScorerPollId = 0;
  let bottomGoalRotatorTimer: any = null;
  let last3DBallShownTimestamp = 0;

  window.closeGoalPopup = () => {
    if (hudGoalTimer) {
      clearTimeout(hudGoalTimer);
      hudGoalTimer = null;
    }
    if (hudScoreFlipTimer) {
      clearTimeout(hudScoreFlipTimer);
      hudScoreFlipTimer = null;
    }
    if (bottomGoalRotatorTimer) {
      clearTimeout(bottomGoalRotatorTimer);
      bottomGoalRotatorTimer = null;
    }
    const popup = $('goalPopupCard');
    if (popup) {
      popup.classList.remove('show', 'active');
      popup.style.display = 'none';
      popup.style.visibility = 'hidden';
      popup.style.opacity = '0';
      popup.style.pointerEvents = 'none';
    }
    const subBar = $('tvVarSubBar');
    if (subBar) subBar.style.display = 'none';

    const scoreCenter = document.querySelector('.tv-score-center');
    if (scoreCenter) scoreCenter.classList.remove('tv-score-var-anulado');
    const scoreH = $('tvScoreHome');
    const scoreA = $('tvScoreAway');
    if (scoreH) scoreH.classList.remove('score-blinking', 'score-flip');
    if (scoreA) scoreA.classList.remove('score-blinking', 'score-flip');
    const divider = document.querySelector('.tv-score-divider') as HTMLElement;
    if (divider) divider.style.visibility = 'visible';
    const tvTimeEl = $('tvTime');
    if (tvTimeEl) {
      tvTimeEl.classList.remove('var-anulado-bar', 'tv-time-var-anulado');
      tvTimeEl.innerText = '';
      tvTimeEl.style.display = 'none';
    }
    const evH = $('tvEventsHome');
    const evA = $('tvEventsAway');
    if (evH) evH.innerHTML = '';
    if (evA) evA.innerHTML = '';
    const goalsBottom = $('tvGoalsBottomBar');
    if (goalsBottom) goalsBottom.innerHTML = '';
    isTvScoreboardOrBallActive = false;
  };

  const anuladosNotifiedSet = (window as any).anuladosNotifiedSet || ((window as any).anuladosNotifiedSet = new Set<string>());
  try {
    const savedAnulados = sessionStorage.getItem('radio_var_anulados_v3');
    if (savedAnulados) {
      JSON.parse(savedAnulados).forEach((k: string) => anuladosNotifiedSet.add(k));
    }
  } catch {}

  function dispararAlertaVarAnulado(dadosVar: {
    timeNome: string;
    evento?: any;
    homeScore: number;
    awayScore: number;
    oldHomeScore?: number;
    oldAwayScore?: number;
    isHomeVar?: boolean;
    logoH?: string;
    logoA?: string;
    homeName?: string;
    awayName?: string;
    liga?: string;
    isWomens?: boolean;
    jogadorAnulado?: string;
    cronometroAnulado?: string;
  }) {
    const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const cleanHome = normalizeTeamName(dadosVar.homeName || 'Time');
    const cleanAway = normalizeTeamName(dadosVar.awayName || 'Time');
    const normHome = norm(cleanHome);
    const normAway = norm(cleanAway);
    const normTeamVar = norm(dadosVar.timeNome || '');

    let isHomeVarResolved = dadosVar.isHomeVar !== false;
    if (dadosVar.oldAwayScore !== undefined && dadosVar.awayScore < dadosVar.oldAwayScore) {
      isHomeVarResolved = false;
    } else if (dadosVar.oldHomeScore !== undefined && dadosVar.homeScore < dadosVar.oldHomeScore) {
      isHomeVarResolved = true;
    } else if (normTeamVar && normAway && (normTeamVar.includes(normAway) || normAway.includes(normTeamVar)) && !(normHome && normTeamVar.includes(normHome))) {
      isHomeVarResolved = false;
    } else if (normTeamVar && normHome && (normTeamVar.includes(normHome) || normHome.includes(normTeamVar)) && !(normAway && normTeamVar.includes(normAway))) {
      isHomeVarResolved = true;
    }

    let revertedHome = Number(dadosVar.homeScore ?? 0);
    let revertedAway = Number(dadosVar.awayScore ?? 0);
    if (isHomeVarResolved && dadosVar.oldHomeScore !== undefined && revertedHome >= dadosVar.oldHomeScore) {
      revertedHome = Math.max(0, dadosVar.oldHomeScore - 1);
    } else if (!isHomeVarResolved && dadosVar.oldAwayScore !== undefined && revertedAway >= dadosVar.oldAwayScore) {
      revertedAway = Math.max(0, dadosVar.oldAwayScore - 1);
    }

    // Registra o gol anulado pelo VAR no placar com X em vermelho, escrito "VAR anulou", nome do jogador e cronômetro!
    if (!(window as any).varCancelledGoalsByMatch) (window as any).varCancelledGoalsByMatch = {};
    const side = isHomeVarResolved ? 'home' : 'away';
    const rawPlayer = dadosVar.jogadorAnulado || dadosVar.timeNome || (side === 'home' ? cleanHome : cleanAway);
    const cleanPlayer = cleanScorerPlayerNameOnly(rawPlayer) || normalizeTeamName(dadosVar.timeNome || 'Jogador');
    let minuteStr = dadosVar.cronometroAnulado || '';
    if (!minuteStr && rawPlayer) {
      const mMatch = String(rawPlayer).match(/(\d+(?:\+\d+)?'?)/);
      if (mMatch) minuteStr = mMatch[1].endsWith("'") ? mMatch[1] : `${mMatch[1]}'`;
    }
    if (!minuteStr && dadosVar.evento?.status?.displayClock) {
      const dc = String(dadosVar.evento.status.displayClock).replace(/'/g, '').trim();
      if (dc) minuteStr = `${dc}'`;
    }
    if (!minuteStr) minuteStr = "VAR";

    const varRecord = {
      teamSide: side,
      isAnulado: true,
      player: cleanPlayer,
      minute: minuteStr,
      minNum: parseMinuteNumber(minuteStr) || 45
    };

    const matchKeysForVar = [
      dadosVar.evento?.id,
      dadosVar.evento?.rawId ? String(dadosVar.evento.rawId) : '',
      dadosVar.evento?.rawId ? `fotmob_${dadosVar.evento.rawId}` : '',
      `${normHome}_vs_${normAway}`
    ].filter(Boolean);

    matchKeysForVar.forEach(mk => {
      if (!(window as any).varCancelledGoalsByMatch[mk]) {
        (window as any).varCancelledGoalsByMatch[mk] = [];
      }
      const list = (window as any).varCancelledGoalsByMatch[mk];
      if (!list.some((x: any) => x.teamSide === varRecord.teamSide && x.player === varRecord.player && x.minute === varRecord.minute)) {
        list.push(varRecord);
      }
    });

    // Se o placar da TV estiver exibindo essa partida no momento, atualiza o placar revertido e faz o dígito do time anulado piscar
    const popupCardEl = $('goalPopupCard');
    if (popupCardEl && popupCardEl.classList.contains('show')) {
      const tvNameH = norm($('tvNameHome')?.innerText || '');
      const tvNameA = norm($('tvNameAway')?.innerText || '');
      if (tvNameH && tvNameA && (tvNameH.includes(normHome.slice(0, 4)) || normHome.includes(tvNameH.slice(0, 4)))) {
        const scoreHEl = $('tvScoreHome');
        const scoreAEl = $('tvScoreAway');
        if (scoreHEl) {
          scoreHEl.innerText = String(revertedHome);
          scoreHEl.classList.toggle('score-blinking', isHomeVarResolved);
        }
        if (scoreAEl) {
          scoreAEl.innerText = String(revertedAway);
          scoreAEl.classList.toggle('score-blinking', !isHomeVarResolved);
        }
      }
    }

    renderPlacares();
    if (cachedTvGuideList && cachedTvGuideList.length > 0) {
      renderTvGuideCards(cachedTvGuideList);
    }

    const teamKey = `${norm(dadosVar.timeNome)}_anulado_${revertedHome}_${revertedAway}`;
    const varKey = `${normHome}_vs_${normAway}_${revertedHome}_${revertedAway}`;
    if (anuladosNotifiedSet.has(varKey) || anuladosNotifiedSet.has(teamKey)) {
      return;
    }
    anuladosNotifiedSet.add(varKey);
    anuladosNotifiedSet.add(teamKey);
    try {
      sessionStorage.setItem('radio_var_anulados_v3', JSON.stringify(Array.from(anuladosNotifiedSet)));
    } catch {}

    // Notificação de gol anulado abaixo do letreiro removida conforme solicitado pelo usuário
    hide3DBall();
  }

  // Fila de notificações de gol para anunciar TODOS os gols sequencialmente com Bolinha 3D + Placar da TV
  const goalNotificationsQueue: any[] = [];
  let isProcessingGoalNotification = false;

  const notifiedGoalsSet = (window as any).notifiedGoalsSet || ((window as any).notifiedGoalsSet = new Set<string>());
  const shownTVScoreboardResultsSet = (window as any).shownTVScoreboardResultsSet || ((window as any).shownTVScoreboardResultsSet = new Set<string>());
  try {
    const savedGoals = sessionStorage.getItem('radio_notified_goals_v5');
    if (savedGoals) {
      JSON.parse(savedGoals).forEach((k: string) => notifiedGoalsSet.add(k));
    }
  } catch {}

  function isVideoPlayingWithSound(): boolean {
    const movieModal = $('moviePlayerModal');
    if (movieModal && movieModal.style.display !== 'none') {
      return true;
    }
    const videos = Array.from(document.querySelectorAll('video')) as HTMLVideoElement[];
    if (videos.some(v => !v.paused && !v.muted && v.volume > 0.05)) {
      return true;
    }
    return false;
  }

  function dispararNotificacaoGol(dadosGol: any) {
    if (!siteJaIniciado) {
      return;
    }
    const overlay = $('siteAberturaOverlay');
    if (overlay && overlay.style.display !== 'none' && !overlay.classList.contains('fade-out')) {
      return;
    }
    if (isVideoPlayingWithSound()) {
      return;
    }
    const canonicalKey = (dadosGol.homeName && dadosGol.awayName ? `${normalizeTeamName(dadosGol.homeName)}_${normalizeTeamName(dadosGol.awayName)}` : '') || dadosGol.matchKeyCanonical || String(dadosGol.evento?.id || '');
    const goalDedupKey = `${canonicalKey}_H${dadosGol.homeScore}_A${dadosGol.awayScore}`;
    if (!dadosGol.isTest && notifiedGoalsSet.has(goalDedupKey)) {
      return;
    }
    if (!dadosGol.isTest) {
      notifiedGoalsSet.add(goalDedupKey);
      try {
        sessionStorage.setItem('radio_notified_goals_v5', JSON.stringify(Array.from(notifiedGoalsSet)));
      } catch {}
    }

    goalNotificationsQueue.push(dadosGol);

    // Pisca o dígito do placar por 5 segundos mantendo os escudos sempre intactos
    const evId = String(dadosGol.evento?.id || '');
    const rawId = dadosGol.evento?.rawId ? String(dadosGol.evento.rawId) : String(evId).replace('fotmob_', '');
    const canon = String(canonicalKey || '');
    const gSide = dadosGol.isHomeGoal ? 'home' : 'away';

    if (!(window as any).goalScoreFlashingTimestamps) (window as any).goalScoreFlashingTimestamps = {};
    const nowTime = Date.now();
    const keysToRegister: string[] = [];
    if (evId) keysToRegister.push(`${evId}_${gSide}`);
    if (rawId) {
      keysToRegister.push(`${rawId}_${gSide}`);
      keysToRegister.push(`fotmob_${rawId}_${gSide}`);
    }
    if (canon) keysToRegister.push(`${canon}_${gSide}`);

    keysToRegister.forEach(k => {
      (window as any).goalScoreFlashingTimestamps[k] = nowTime;
    });

    renderPlacares();

    setTimeout(() => {
      if ((window as any).goalScoreFlashingTimestamps) {
        keysToRegister.forEach(k => {
          delete (window as any).goalScoreFlashingTimestamps[k];
        });
      }
      renderPlacares();
    }, 5000);

    processNextGoalNotification();
  }

  let lastGoalNotificationFinishedAt = 0;

  async function processNextGoalNotification() {
    if (isProcessingGoalNotification || goalNotificationsQueue.length === 0) return;
    isProcessingGoalNotification = true;

    while (goalNotificationsQueue.length > 0) {
      const elapsedSinceLast = Date.now() - lastGoalNotificationFinishedAt;
      if (lastGoalNotificationFinishedAt > 0 && elapsedSinceLast < 10000) {
        await new Promise(resolve => setTimeout(resolve, 10000 - elapsedSinceLast));
      }

      const dadosGol = goalNotificationsQueue.shift();
      if (!dadosGol) break;

      const ballBefore = last3DBallShownTimestamp;
      try {
        await executarNotificacaoGol(dadosGol);
      } catch (e) {
        console.error('Erro ao executar notificação de gol:', e);
      }
      if (last3DBallShownTimestamp !== ballBefore) {
        lastGoalNotificationFinishedAt = Date.now();
        // Aguarda o placar da TV finalizar sua exibição antes de iniciar a próxima bolinha 3D
        const waitStart = Date.now();
        while (isTvScoreboardOrBallActive && Date.now() - waitStart < 12000) {
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      }

      if (goalNotificationsQueue.length > 0) {
        await new Promise(resolve => setTimeout(resolve, 2500));
      }
    }

    isProcessingGoalNotification = false;
  }

  const pendingGoalsToCheck = new Map<string, any>();
  function schedulePendingGoalCheck(matchId: string, dadosGol: any) {
    const rawId = String(matchId || '').replace('fotmob_', '').trim();
    if (!rawId || pendingGoalsToCheck.has(rawId)) return;
    pendingGoalsToCheck.set(rawId, dadosGol);
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      if (attempts > 35 || !pendingGoalsToCheck.has(rawId)) {
        clearInterval(interval);
        pendingGoalsToCheck.delete(rawId);
        return;
      }
      try {
        await fetchFotmobMatchDetails(rawId, `fotmob_${rawId}`, true);
        const dets = window.matchDetailsCache?.[`fotmob_${rawId}`]?.details || window.matchDetailsCache?.[rawId]?.details;
        if (Array.isArray(dets)) {
          const sideGols = dets.filter((d: any) => d.isGoal && !d.isAnulado && (d.teamSide ? d.teamSide === (dadosGol.isHomeGoal ? 'home' : 'away') : true));
          if (sideGols.length > 0) {
            const lastG = sideGols[sideGols.length - 1];
            const rawName = lastG.player || lastG.nameStr || lastG.playerName || '';
            const candidate = cleanScorerPlayerNameOnly(rawName);
            if (candidate && isValidPlayerName(candidate) && !candidate.startsWith('GOL •') && !candidate.toLowerCase().includes('analisando') && !candidate.toLowerCase().includes('verificando')) {
              clearInterval(interval);
              pendingGoalsToCheck.delete(rawId);
              dadosGol.scorer = candidate;
              dadosGol.minute = lastG.minute || lastG.clock?.displayValue || lastG.minNum || dadosGol.minute || '';
              renderPlacares();
              if (cachedTvGuideList && cachedTvGuideList.length > 0) {
                renderTvGuideCards(cachedTvGuideList);
              }
              goalNotificationsQueue.push(dadosGol);
              processNextGoalNotification();
            }
          }
        }
      } catch {}
    }, 2500);
  }

  let isTvScoreboardOrBallActive = false;
  let cicloBolinhaExecutando = false;

  function isTeamNameMatchPlayer(pName: string, tHome: string, tAway: string): boolean {
    const normStr = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\d+'′\s,\(\)\-\.\:–—]+/g, '').replace(/[^a-z0-9]/g, '');
    const cleanP = normStr(pName);
    const cleanH = normStr(tHome);
    const cleanA = normStr(tAway);
    const sigH = normStr(getTeamSigla(tHome || ''));
    const sigA = normStr(getTeamSigla(tAway || ''));
    if (!cleanP || cleanP.length < 2) return true;
    if (cleanH && (cleanH === cleanP || cleanH.includes(cleanP) || cleanP.includes(cleanH))) return true;
    if (cleanA && (cleanA === cleanP || cleanA.includes(cleanP) || cleanP.includes(cleanA))) return true;
    if (sigH && cleanP === sigH) return true;
    if (sigA && cleanP === sigA) return true;
    return false;
  }

  function formatGoalClockStrict(rawMinute: string | number | undefined, periodHint?: number): string {
    const str = String(rawMinute ?? '').trim();
    if (!str) return '';
    // Rejeita status genéricos da partida (HT, FT, AO VIVO, ENCERRADO, INTERVALO)
    if (/^(ht|ft|ao vivo|encerrado|intervalo|live|halftime|fulltime)$/i.test(str)) return '';

    const has1T = /1°?\s*t/i.test(str);
    const has2T = /2°?\s*t/i.test(str);
    const hasET = /prorr|\bet\b/i.test(str);
    const minMatch = str.match(/(\d{1,3}(?:\+\d{1,2})?)/);
    if (!minMatch) return '';

    const minToken = minMatch[1];
    const baseNum = parseInt(minToken.split('+')[0], 10) || 0;
    if (baseNum <= 0) return '';

    let prefix = '';
    if (has1T) prefix = '1°T';
    else if (has2T) prefix = '2°T';
    else if (hasET) prefix = 'PRORR';
    else if (periodHint === 1) prefix = '1°T';
    else if (periodHint === 2) prefix = '2°T';
    else prefix = baseNum <= 45 ? '1°T' : '2°T';

    return `${prefix} ${minToken}''`;
  }

  function resolveStrictGoalEventInfo(
    rawScorer: string | undefined,
    rawMinute: string | number | undefined,
    periodHint: number | undefined,
    homeTeam: string,
    awayTeam: string
  ): { playerName: string; goalClock: string } | null {
    const rawStr = String(rawScorer || '').trim();
    if (!rawStr) return null;
    if (/\b(?:checando|analisando|verificando)\b/i.test(rawStr)) return null;

    const cleanedPlayer = cleanScorerPlayerNameOnly(rawStr);
    if (!cleanedPlayer || !isValidPlayerName(cleanedPlayer)) return null;
    if (isTeamNameMatchPlayer(cleanedPlayer, homeTeam, awayTeam)) return null;

    const minCandidate = (rawMinute !== undefined && rawMinute !== null && String(rawMinute).trim() !== '')
      ? rawMinute
      : (rawStr.match(/(?:[12]°?\s*T\s*)?\d{1,3}(?:\+\d{1,2})?['′]*/i)?.[0] || '');
    const goalClock = formatGoalClockStrict(minCandidate, periodHint);
    return { playerName: cleanedPlayer, goalClock };
  }

  function renderTvScoreboardPopup(opts: {
    homeName: string;
    awayName: string;
    homeLogo?: string;
    awayLogo?: string;
    homeScore: number;
    awayScore: number;
    oldHomeScore?: number;
    oldAwayScore?: number;
    isHomeGoal?: boolean;
    liga?: string;
    tempo?: string;
    scorer?: string;
    isWomens?: boolean;
    durationMs?: number;
    noBlink?: boolean;
  }) {
    const popup = $('goalPopupCard');
    if (!popup) return;

    const cleanHome = normalizeTeamName(opts.homeName || 'Time Casa');
    const cleanAway = normalizeTeamName(opts.awayName || 'Time Fora');
    const singleRawScorer = sanitizeSingleGoalScorerName(opts.scorer || '');
    const validatedPlayer = sanitizeSingleGoalScorerName(cleanScorerPlayerNameOnly(singleRawScorer));
    if (!validatedPlayer || !isValidPlayerName(validatedPlayer) || isTeamNameMatchPlayer(validatedPlayer, cleanHome, cleanAway)) {
      isTvScoreboardOrBallActive = false;
      return;
    }

    if (hudGoalTimer) {
      clearTimeout(hudGoalTimer);
      hudGoalTimer = null;
    }
    if (hudScoreFlipTimer) {
      clearTimeout(hudScoreFlipTimer);
      hudScoreFlipTimer = null;
    }

    const isWomens = Boolean(opts.isWomens);

    const tvBoard = $('tvScoreboard');
    const tvChamps = $('tvChamps');
    popup.classList.toggle('womens-match', isWomens);
    if (tvBoard) tvBoard.classList.toggle('womens-match', isWomens);
    if (tvChamps) {
      tvChamps.classList.toggle('womens-match', isWomens);
      tvChamps.innerText = (opts.liga || 'AO VIVO').toUpperCase();
    }

    const applyTeamShield = (imgId: string, fbId: string, teamName: string, logoCandidate?: string) => {
      const imgEl = $(imgId) as HTMLImageElement | null;
      const fbEl = $(fbId);
      const sigla = getTeamSigla(teamName);
      if (fbEl) fbEl.textContent = sigla.slice(0, 3);
      const fallbackSvg = getFallbackShieldSvg(teamName);
      const resolved = resolveTeamLogo(teamName, logoCandidate) || fallbackSvg;
      if (imgEl) {
        const prevTimer = Number(imgEl.dataset.shieldTimeoutId || 0);
        if (prevTimer) clearTimeout(prevTimer);
        imgEl.alt = '';
        const applySvgFallback = () => {
          imgEl.onerror = null;
          imgEl.onload = null;
          imgEl.src = fallbackSvg;
          imgEl.style.display = 'block';
          if (fbEl) fbEl.style.display = 'none';
        };
        imgEl.onload = () => {
          const tId = Number(imgEl.dataset.shieldTimeoutId || 0);
          if (tId) clearTimeout(tId);
          if (imgEl.naturalWidth > 0) {
            imgEl.style.display = 'block';
            if (fbEl) fbEl.style.display = 'none';
          } else {
            applySvgFallback();
          }
        };
        imgEl.onerror = applySvgFallback;
        if (resolved.startsWith('data:')) {
          imgEl.style.display = 'block';
          if (fbEl) fbEl.style.display = 'none';
          imgEl.src = resolved;
        } else {
          if (fbEl) fbEl.style.display = 'flex';
          imgEl.style.display = 'none';
          if (imgEl.getAttribute('src') === resolved && imgEl.complete && imgEl.naturalWidth > 0) {
            imgEl.style.display = 'block';
            if (fbEl) fbEl.style.display = 'none';
          } else {
            imgEl.src = resolved;
            if (imgEl.complete && imgEl.naturalWidth > 0) {
              imgEl.style.display = 'block';
              if (fbEl) fbEl.style.display = 'none';
            } else {
              const tId = window.setTimeout(() => {
                if (!imgEl.complete || imgEl.naturalWidth === 0) {
                  applySvgFallback();
                }
              }, 2500);
              imgEl.dataset.shieldTimeoutId = String(tId);
            }
          }
        }
      } else if (fbEl) {
        fbEl.style.display = 'flex';
      }
    };

    applyTeamShield('tvLogoHome', 'tvFallbackHome', cleanHome, opts.homeLogo);
    applyTeamShield('tvLogoAway', 'tvFallbackAway', cleanAway, opts.awayLogo);

    const nameH = $('tvNameHome');
    const nameA = $('tvNameAway');
    if (nameH) nameH.innerText = getTeamSigla(cleanHome);
    if (nameA) nameA.innerText = getTeamSigla(cleanAway);

    const colorH = $('tvColorHome');
    const colorA = $('tvColorAway');
    if (colorH) colorH.style.background = getTeamColor(cleanHome);
    if (colorA) colorA.style.background = getTeamColor(cleanAway);

    const scoreCenter = document.querySelector('.tv-score-center');
    if (scoreCenter) scoreCenter.classList.remove('tv-score-var-anulado');
    const subBar = $('tvVarSubBar');
    if (subBar) subBar.style.display = 'none';
    const divider = document.querySelector('.tv-score-divider') as HTMLElement | null;
    if (divider) divider.style.visibility = 'visible';

    const newH = Number(opts.homeScore ?? 0);
    const newA = Number(opts.awayScore ?? 0);
    const oldH = opts.noBlink
      ? newH
      : (typeof opts.oldHomeScore === 'number'
        ? opts.oldHomeScore
        : (opts.isHomeGoal === true ? Math.max(0, newH - 1) : newH));
    const oldA = opts.noBlink
      ? newA
      : (typeof opts.oldAwayScore === 'number'
        ? opts.oldAwayScore
        : (opts.isHomeGoal === false ? Math.max(0, newA - 1) : newA));
    const shouldFlipAfterDelay = !opts.noBlink && (oldH !== newH || oldA !== newA);

    const scoreH = $('tvScoreHome');
    const scoreA = $('tvScoreAway');
    if (scoreH) {
      scoreH.innerText = String(shouldFlipAfterDelay ? oldH : newH);
      scoreH.classList.remove('score-flip', 'score-blinking');
    }
    if (scoreA) {
      scoreA.innerText = String(shouldFlipAfterDelay ? oldA : newA);
      scoreA.classList.remove('score-flip', 'score-blinking');
    }

    const triggerScoreFlip = () => {
      if (scoreH) {
        scoreH.innerText = String(newH);
        if (!opts.noBlink && (opts.isHomeGoal === true || newH !== oldH)) {
          scoreH.classList.remove('score-flip', 'score-blinking');
          void scoreH.offsetWidth;
          scoreH.classList.add('score-flip', 'score-blinking');
          setTimeout(() => scoreH.classList.remove('score-blinking'), 5000);
        }
      }
      if (scoreA) {
        scoreA.innerText = String(newA);
        if (!opts.noBlink && (opts.isHomeGoal === false || newA !== oldA)) {
          scoreA.classList.remove('score-flip', 'score-blinking');
          void scoreA.offsetWidth;
          scoreA.classList.add('score-flip', 'score-blinking');
          setTimeout(() => scoreA.classList.remove('score-blinking'), 5000);
        }
      }
    };

    if (shouldFlipAfterDelay) {
      hudScoreFlipTimer = setTimeout(() => {
        hudScoreFlipTimer = null;
        triggerScoreFlip();
      }, 2000);
    } else {
      triggerScoreFlip();
    }

    const tvTimeEl = $('tvTime');
    if (tvTimeEl) {
      tvTimeEl.classList.remove('var-anulado-bar', 'tv-time-var-anulado');
      const cleanGoalClock = (opts.tempo || '').trim().toUpperCase();
      if (cleanGoalClock && !/^(AO VIVO|HT|FT|ENCERRADO|INTERVALO|GOL!?)$/i.test(cleanGoalClock)) {
        tvTimeEl.innerText = cleanGoalClock;
        tvTimeEl.style.display = '';
      } else {
        tvTimeEl.innerText = '';
        tvTimeEl.style.display = 'none';
      }
    }

    const evH = $('tvEventsHome');
    const evA = $('tvEventsAway');
    if (evH) evH.innerHTML = '';
    if (evA) evA.innerHTML = '';

    const goalsBottom = $('tvGoalsBottomBar');
    if (goalsBottom) {
      goalsBottom.innerHTML = `
        <div class="tv-bottom-goal-slide tv-bottom-goal-scorer">
          <span class="tv-bottom-goal-balls">⚽</span>
          <span class="tv-bottom-goal-player tv-scorer-player-text">${escapeDailyHtml(validatedPlayer)}</span>
        </div>
      `;
    }

    isTvScoreboardOrBallActive = true;
    popup.classList.remove('hide');
    popup.style.display = 'flex';
    popup.style.visibility = 'visible';
    popup.style.opacity = '1';
    popup.style.pointerEvents = 'auto';
    void popup.offsetWidth;
    popup.classList.add('show', 'active');

    const stayMs = Math.max(8500, opts.durationMs || 9500);
    hudGoalTimer = setTimeout(() => {
      window.closeGoalPopup?.();
    }, stayMs);
  }

  async function executarNotificacaoGol(dadosGol: any) {
    // Regra do Usuário: o placar da TV aparece quando o jogador fizer gol, NUNCA com 0x0
    if (!dadosGol.isTest && (dadosGol.homeScore === 0 && dadosGol.awayScore === 0)) {
      return;
    }

    const cleanHome = normalizeTeamName(dadosGol.homeName || 'Time');
    const cleanAway = normalizeTeamName(dadosGol.awayName || 'Time');

    const tvMatch = (cachedTvGuideList || []).find((m: any) =>
      (m.id === dadosGol.evento?.id || m.id === dadosGol.evento?.rawId || `fotmob_${m.id}` === dadosGol.evento?.id) ||
      (normalizeTeamName(m.homeName) === cleanHome && normalizeTeamName(m.awayName) === cleanAway)
    );
    if (tvMatch) {
      if (tvMatch.homeLogo) dadosGol.logoH = tvMatch.homeLogo;
      if (tvMatch.awayLogo) dadosGol.logoA = tvMatch.awayLogo;
      if (!dadosGol.isTest && tvMatch.homeScore !== null && tvMatch.homeScore !== undefined) dadosGol.homeScore = tvMatch.homeScore;
      if (!dadosGol.isTest && tvMatch.awayScore !== null && tvMatch.awayScore !== undefined) dadosGol.awayScore = tvMatch.awayScore;
      if (tvMatch.league) dadosGol.liga = tvMatch.league;
    }

    if (isVideoPlayingWithSound()) {
      return;
    }

    const extractLatestGoalEvent = (dets: any[]): { player: string; minute: string } | null => {
      if (!dets || !Array.isArray(dets)) return null;
      const sideGols = dets.filter((d: any) => d.isGoal && !d.isAnulado && (d.teamSide ? d.teamSide === (dadosGol.isHomeGoal ? 'home' : 'away') : true));
      if (sideGols.length === 0) return null;
      const lastG = sideGols[sideGols.length - 1];
      const rawName = lastG.player || lastG.nameStr || lastG.playerName || lastG.participants?.[0]?.athlete?.shortName || lastG.participants?.[0]?.athlete?.displayName || '';
      const rawMin = String(lastG.minute || lastG.clock?.displayValue || lastG.minNum || '').trim();
      return { player: rawName, minute: rawMin };
    };

    let rawScorerCandidate = String(dadosGol.scorer || '').trim();
    let rawMinuteCandidate = String(dadosGol.minute || dadosGol.minuto || '').trim();

    if (tvMatch) {
      const matchDets = tvMatch.details || window.matchDetailsCache?.[tvMatch.id]?.details || window.matchDetailsCache?.[`fotmob_${tvMatch.id}`]?.details;
      const latestEv = extractLatestGoalEvent(matchDets);
      if (latestEv) {
        if (!rawScorerCandidate) rawScorerCandidate = latestEv.player;
        if (!rawMinuteCandidate) rawMinuteCandidate = latestEv.minute;
      }
    }
    if ((!rawScorerCandidate || !rawMinuteCandidate) && dadosGol.evento) {
      const matchDets = dadosGol.evento.competitions?.[0]?.details || window.matchDetailsCache?.[dadosGol.evento.id]?.details;
      const latestEv = extractLatestGoalEvent(matchDets);
      if (latestEv) {
        if (!rawScorerCandidate) rawScorerCandidate = latestEv.player;
        if (!rawMinuteCandidate) rawMinuteCandidate = latestEv.minute;
      }
    }
    if (!dadosGol.isTest && !rawScorerCandidate && dadosGol.evento) {
      const awaitedScorer = await obterNomeAutorDoGolComEspera(dadosGol.evento, Boolean(dadosGol.isHomeGoal), 3500);
      if (awaitedScorer && isValidPlayerName(awaitedScorer)) {
        rawScorerCandidate = awaitedScorer;
        const matchDets = dadosGol.evento.competitions?.[0]?.details || window.matchDetailsCache?.[dadosGol.evento.id]?.details;
        const latestEv = extractLatestGoalEvent(matchDets);
        if (latestEv && !rawMinuteCandidate) rawMinuteCandidate = latestEv.minute;
      }
    }

    if (isVideoPlayingWithSound()) {
      return;
    }

    // Garante que é APENAS UM jogador válido e nunca um termo genérico ou nome de time
    rawScorerCandidate = sanitizeSingleGoalScorerName(rawScorerCandidate);

    const periodHint = dadosGol.evento?.status?.period;
    const goalInfo = resolveStrictGoalEventInfo(rawScorerCandidate, rawMinuteCandidate, periodHint, cleanHome, cleanAway);

    renderPlacares();
    if (cachedTvGuideList && cachedTvGuideList.length > 0) {
      renderTvGuideCards(cachedTvGuideList);
    }

    if (!goalInfo) {
      if (!dadosGol.isTest && dadosGol.evento?.id && !dadosGol._fromPendingCheck) {
        schedulePendingGoalCheck(String(dadosGol.evento.id), { ...dadosGol, _fromPendingCheck: true });
      }
      return;
    }

    const isFemininoGol = Boolean(
      dadosGol.isWomens ||
      isWomensCompetition(`${dadosGol.liga || ''} ${cleanHome} ${cleanAway}`)
    );

    isTvScoreboardOrBallActive = true;
    show3DBall(isFemininoGol, 7000);
    last3DBallShownTimestamp = Date.now();

    await new Promise(resolve => setTimeout(resolve, 7000));
    hide3DBall();
    await new Promise(resolve => setTimeout(resolve, 340));

    if (isVideoPlayingWithSound()) {
      isTvScoreboardOrBallActive = false;
      return;
    }

    const finalH = Number(dadosGol.homeScore ?? 0);
    const finalA = Number(dadosGol.awayScore ?? 0);
    const prevH = typeof dadosGol.oldHomeScore === 'number'
      ? dadosGol.oldHomeScore
      : (dadosGol.isHomeGoal === true ? Math.max(0, finalH - 1) : finalH);
    const prevA = typeof dadosGol.oldAwayScore === 'number'
      ? dadosGol.oldAwayScore
      : (dadosGol.isHomeGoal === false ? Math.max(0, finalA - 1) : finalA);

    renderTvScoreboardPopup({
      homeName: cleanHome,
      awayName: cleanAway,
      homeLogo: dadosGol.logoH,
      awayLogo: dadosGol.logoA,
      homeScore: finalH,
      awayScore: finalA,
      oldHomeScore: prevH,
      oldAwayScore: prevA,
      isHomeGoal: dadosGol.isHomeGoal,
      liga: dadosGol.liga || 'AO VIVO',
      tempo: goalInfo.goalClock,
      scorer: goalInfo.playerName,
      isWomens: isFemininoGol,
      durationMs: 9500
    });
  }

  async function exibirResultadoNoPlacarTv(m: any, durationMs = 8000) {
    if (!m || !siteJaIniciado || isVideoPlayingWithSound() || isTvScoreboardOrBallActive) return;
    const overlay = $('siteAberturaOverlay');
    if (overlay && overlay.style.display !== 'none' && !overlay.classList.contains('fade-out')) return;

    const comp = m.competitions?.[0];
    const homeComp = comp?.competitors?.find((c: any) => c.homeAway === 'home');
    const awayComp = comp?.competitors?.find((c: any) => c.homeAway === 'away');
    if (!homeComp || !awayComp) return;

    const homeScore = Number(homeComp.score ?? 0);
    const awayScore = Number(awayComp.score ?? 0);
    if (homeScore + awayScore <= 0) return;

    const homeName = normalizeTeamName(homeComp.team?.displayName || 'CASA');
    const awayName = normalizeTeamName(awayComp.team?.displayName || 'FORA');
    const details = comp?.details || window.matchDetailsCache?.[m.id]?.details || [];
    const goalsList = Array.isArray(details)
      ? details.filter((d: any) => (d.isGoal || d.scoringPlay) && !d.isAnulado && !d.disallowed)
      : [];
    if (goalsList.length === 0) return;

    const lastGoal = goalsList[goalsList.length - 1];
    const rawScorer = lastGoal.player || lastGoal.nameStr || lastGoal.playerName || '';
    const rawMin = lastGoal.minute || lastGoal.clock?.displayValue || lastGoal.minNum || '';
    const goalInfo = resolveStrictGoalEventInfo(rawScorer, rawMin, m.status?.period, homeName, awayName);
    if (!goalInfo) return;

    const normPart = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
    const resultKey = `${normPart(homeName)}_vs_${normPart(awayName)}_H${homeScore}_A${awayScore}`;
    if (shownTVScoreboardResultsSet.has(resultKey)) return;
    shownTVScoreboardResultsSet.add(resultKey);

    const isWomens = Boolean(
      m.isWomens ||
      isWomensCompetition(`${m.leagueName || ''} ${homeName} ${awayName}`)
    );

    if (isVideoPlayingWithSound()) {
      isTvScoreboardOrBallActive = false;
      return;
    }

    // Primeiro exibe a bola 3D por 7 segundos; depois ela some e entra o placar da TV
    isTvScoreboardOrBallActive = true;
    show3DBall(isWomens, 7000);
    last3DBallShownTimestamp = Date.now();

    await new Promise(resolve => setTimeout(resolve, 7000));
    hide3DBall();
    await new Promise(resolve => setTimeout(resolve, 340));

    if (!siteJaIniciado || isVideoPlayingWithSound()) {
      isTvScoreboardOrBallActive = false;
      return;
    }

    renderTvScoreboardPopup({
      homeName,
      awayName,
      homeLogo: homeComp.team?.logo,
      awayLogo: awayComp.team?.logo,
      homeScore,
      awayScore,
      oldHomeScore: homeScore,
      oldAwayScore: awayScore,
      isHomeGoal: undefined,
      noBlink: true,
      liga: m.leagueName || 'AO VIVO',
      tempo: goalInfo.goalClock,
      scorer: goalInfo.playerName,
      isWomens,
      durationMs: Math.max(8500, durationMs)
    });
  }

  let initial3DBallShown = false;
  async function executarCicloBolinhaEPlacar() {
    if (cicloBolinhaExecutando || !siteJaIniciado || isTvScoreboardOrBallActive || isProcessingGoalNotification) return;
    const overlay = $('siteAberturaOverlay');
    if (overlay && overlay.style.display !== 'none' && !overlay.classList.contains('fade-out')) return;
    if (isVideoPlayingWithSound()) return;

    cicloBolinhaExecutando = true;
    try {
      const liveCandidates = [...(placarAndamento || []), ...(placarIntervalo || [])].filter((m: any) => {
        const comp = m?.competitions?.[0];
        const h = Number(comp?.competitors?.find((c: any) => c.homeAway === 'home')?.score ?? 0);
        const a = Number(comp?.competitors?.find((c: any) => c.homeAway === 'away')?.score ?? 0);
        return h + a > 0;
      });
      const finishedCandidates = liveCandidates.length > 0
        ? []
        : (placarEncerrados || []).filter((m: any) => {
            const comp = m?.competitions?.[0];
            const h = Number(comp?.competitors?.find((c: any) => c.homeAway === 'home')?.score ?? 0);
            const a = Number(comp?.competitors?.find((c: any) => c.homeAway === 'away')?.score ?? 0);
            return h + a > 0;
          }).slice(0, 1);
      const candidates = [...liveCandidates, ...finishedCandidates];
      for (const m of candidates) {
        if (isTvScoreboardOrBallActive || isProcessingGoalNotification) break;
        await exibirResultadoNoPlacarTv(m, 8500);
        if (isTvScoreboardOrBallActive) {
          initial3DBallShown = true;
          break;
        }
      }
      if (!isTvScoreboardOrBallActive && !initial3DBallShown && (placarAndamento.length + placarIntervalo.length + placarEncerrados.length + placarAgendados.length) > 0) {
        initial3DBallShown = true;
        show3DBall(false, 7000);
      }
    } finally {
      cicloBolinhaExecutando = false;
    }
  }

  (window as any).halftimeClocks = (window as any).halftimeClocks || {};

  function getOrInitHalftimeClock(matchId: string) {
    if (!(window as any).halftimeClocks[matchId]) {
      (window as any).halftimeClocks[matchId] = {
        startMs: Date.now(),
        durationMs: 15 * 60 * 1000 // 15 minutos regressivos
      };
    }
    return (window as any).halftimeClocks[matchId];
  }

  // Regra do Usuário: "NO MENU INICIO E NOS OUTROS TAMBEM POR INTERVALO E FAZER UM CRONOMETRO PARA VOLTAR DO INTERVALO 15 MINUTOS ATE ZERAR AI PÕE JÁ VAI COMEÇAR O SEGUNDO TEMPO AI TIRA E POE O CRONOMETRO DO 2°T"
  function renderIntervaloBadgeHtml(matchId: string): string {
    const htClock = getOrInitHalftimeClock(matchId);
    const elapsedMs = Date.now() - htClock.startMs;
    const totalDurationMs = 15 * 60 * 1000;
    const remainingSecs = Math.max(0, Math.ceil((totalDurationMs - elapsedMs) / 1000));

    if (remainingSecs > 0) {
      const rMins = Math.floor(remainingSecs / 60);
      const rSecs = remainingSecs % 60;
      const displayCountdown = `${String(rMins).padStart(2, '0')}:${String(rSecs).padStart(2, '0')}`;
      return `
        <div class="match-intervalo-live" data-match-id="${matchId}" style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
          <div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:900; color:#ff8f00; text-transform:uppercase; letter-spacing:0.5px;">
            <span>INTERVALO</span>
          </div>
          <div class="match-intervalo-digits" style="font-size:18px; font-weight:900; color:var(--blue-deep); margin-top:2px; font-family:'Sora',sans-serif; letter-spacing:0.5px;">${displayCountdown}</div>
          <div style="margin-top:4px;">
            <span class="jogo-status intervalo" style="background:#ff8f00; color:#fff; font-weight:900; padding:4px 14px; border-radius:6px; font-size:11px; letter-spacing:0.8px; text-transform:uppercase; box-shadow:0 2px 8px rgba(255,143,0,0.35); display:inline-block;">RETORNO DO INTERVALO</span>
          </div>
        </div>
      `;
    } else if (elapsedMs < totalDurationMs + 20000) {
      return `
        <div class="match-intervalo-live" data-match-id="${matchId}" style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
          <span class="jogo-status" style="background:#009c3b; color:#fff; font-weight:900; padding:6px 14px; border-radius:6px; font-size:11px; letter-spacing:0.8px; text-transform:uppercase; box-shadow:0 2px 8px rgba(0,156,59,0.35); display:inline-block; animation:pulseIntervalo 1.5s infinite;">JÁ VAI COMEÇAR O SEGUNDO TEMPO</span>
        </div>
      `;
    } else {
      const secondHalfSecs = 45 * 60 + Math.floor((elapsedMs - totalDurationMs - 20000) / 1000);
      const sMins = Math.floor(secondHalfSecs / 60);
      const sSecs = secondHalfSecs % 60;
      const display2T = `${String(sMins).padStart(2, '0')}:${String(sSecs).padStart(2, '0')}`;
      return `
        <div class="match-intervalo-live" data-match-id="${matchId}" style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
          <div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:900; color:var(--green); text-transform:uppercase; letter-spacing:0.5px;">
            <span class="match-clock-period-text">2°T</span>
          </div>
          <div class="match-intervalo-digits" style="font-size:18px; font-weight:900; color:var(--blue-deep); margin-top:2px; font-family:'Sora',sans-serif; letter-spacing:0.5px;">${display2T}</div>
          <div style="margin-top:4px;">
            <span class="jogo-status" style="background:var(--green); color:#fff; font-weight:900; padding:4px 12px; border-radius:6px; font-size:11px; letter-spacing:0.8px; text-transform:uppercase; display:inline-block;">EM ANDAMENTO</span>
          </div>
        </div>
      `;
    }
  }

  function getRemainingMs(evento: any): number {
    if (!evento) return 0;
    const now = getSyncedScheduleNowMs();
    if (evento.date) {
      const t = new Date(evento.date).getTime();
      if (!isNaN(t)) return t - now;
    }
    if (typeof evento.horaInicioMinutos === 'number') {
      const d = new Date();
      const matchD = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(evento.horaInicioMinutos / 60), evento.horaInicioMinutos % 60, 0);
      return matchD.getTime() - now;
    }
    return 0;
  }

  function formatCountdownRemaining(evento: any): string {
    const diff = getRemainingMs(evento);
    if (diff <= 0) return 'Começando agora';
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);

    if (days > 0) {
      const dText = days === 1 ? '1 dia' : `${days} dias`;
      const hText = hours > 0 ? ` ${hours}h` : '';
      return `Começa em ${dText}${hText}`;
    }

    if (hours > 0) {
      const hText = hours === 1 ? '1h' : `${hours}h`;
      const mText = mins > 0 ? ` ${mins}min` : '';
      return `Começa em ${hText}${mText}`;
    }

    if (mins > 0) {
      return `Começa em ${mins} min`;
    }

    return `Começa em ${totalSec}s`;
  }

  function gerarHtmlDoJogo(evento: any, isFixedMainMatch: boolean = false, isMainCard: boolean = false) {
    if (isFixedMainMatch) isMainCard = true;
    const comp = evento.competitions[0];
    const mandante = comp.competitors.find((c: any) => c.homeAway === 'home');
    const visitante = comp.competitors.find((c: any) => c.homeAway === 'away');

    mandante.team.displayName = normalizeTeamName(mandante.team.displayName);
    visitante.team.displayName = normalizeTeamName(visitante.team.displayName);

    let horaInicioDoJogo = evento.horaInicio;
    if (!horaInicioDoJogo || horaInicioDoJogo === 'Ao Vivo' || !horaInicioDoJogo.includes(':')) {
      if (evento.date) {
        try {
          const d = new Date(evento.date);
          if (!isNaN(d.getTime())) {
            horaInicioDoJogo = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
          }
        } catch {}
      }
    }
    if (!horaInicioDoJogo || !horaInicioDoJogo.includes(':')) {
      horaInicioDoJogo = formatarDataHora(evento.date)?.split(' às ')?.[1] || '';
    }
    if (!horaInicioDoJogo || !horaInicioDoJogo.includes(':')) {
      horaInicioDoJogo = '10:00';
    }

    let statusText = evento.status.type.detail;
    let tipo = 'agendado';
    let cronometroHtml = '';
    let colorMandante = 'var(--blue-deep)';
    let colorVisitante = 'var(--blue-deep)';

    if (evento.status.type.state === 'post') {
      tipo = 'encerrado'; statusText = "Encerrado";
      if (parseInt(mandante.score) > parseInt(visitante.score)) colorVisitante = 'var(--cinza)';
      else if (parseInt(visitante.score) > parseInt(mandante.score)) colorMandante = 'var(--cinza)';
    } else if (evento.status.type.state === 'in') {
      if (isIntervalo(evento)) {
        tipo = 'intervalo'; statusText = 'Intervalo';
        (window as any).matchInInterval = (window as any).matchInInterval || {};
        (window as any).matchInInterval[evento.id] = true;
      } else {
        tipo = 'aovivo';
        const wasInInterval = (window as any).matchInInterval?.[evento.id];
        if (wasInInterval) {
          delete (window as any).matchInInterval[evento.id];
        }

        const clockStr = evento.status.displayClock ? evento.status.displayClock.split("+")[0].replace("'", "").trim() : "00:00";
        const parts = clockStr.split(":");
        let apiSeconds = 0;
        if (parts.length === 2) apiSeconds = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        else if (parts.length === 1) apiSeconds = parseInt(parts[0], 10) * 60;

        let periodNum = evento.status.period || (apiSeconds > 45 * 60 ? 2 : 1);
        if (periodNum === 2 && apiSeconds <= 45 * 60) {
          apiSeconds = 45 * 60 + (apiSeconds > 0 ? apiSeconds : 0);
        }

        const detailStr = String(evento.status?.type?.detail || evento.status?.type?.description || evento.status?.type?.shortDetail || '').toLowerCase();
        const isShootout = detailStr.includes('penal') || detailStr.includes('shootout') || evento.status?.period === 5;
        const isExtraTime = detailStr.includes('prorr') || detailStr.includes('extra') || detailStr.includes('aet') || evento.status?.period === 3 || evento.status?.period === 4;

        let periodText = "Ao Vivo";
        if (isShootout) periodText = "Pênaltis";
        else if (evento.status?.period === 3 || (isExtraTime && apiSeconds <= 105 * 60)) periodText = "1°T Prorr.";
        else if (evento.status?.period === 4 || (isExtraTime && apiSeconds > 105 * 60)) periodText = "2°T Prorr.";
        else if (periodNum === 1) periodText = "1°T";
        else if (periodNum === 2) periodText = "2°T";

        const addedTimeVal = evento.status.addedClock ? (evento.status.addedClock.startsWith('+') ? evento.status.addedClock : `+${evento.status.addedClock}`) : "";

        // Regra 8: "quando o time que sair do intervalo ja vim fazendo contagem no cronometro nao é pra ficar parado."
        if (wasInInterval || !window.liveMatchClocks[evento.id] || Math.abs(apiSeconds - window.liveMatchClocks[evento.id].baseSecs) > 120) {
          window.liveMatchClocks[evento.id] = { baseSecs: Math.max(periodNum === 2 ? 45 * 60 : 0, apiSeconds), lastUpdate: Date.now() };
        } else if (apiSeconds > window.liveMatchClocks[evento.id].baseSecs) {
          window.liveMatchClocks[evento.id].baseSecs = apiSeconds;
          window.liveMatchClocks[evento.id].lastUpdate = Date.now();
        }

        let currentClockSecs = 0;
        if (window.liveMatchClocks[evento.id]) {
          currentClockSecs = window.liveMatchClocks[evento.id].baseSecs + Math.floor((Date.now() - window.liveMatchClocks[evento.id].lastUpdate) / 1000);
        } else {
          currentClockSecs = apiSeconds;
        }
        const cMins = Math.floor(currentClockSecs / 60);
        const cSecs = currentClockSecs % 60;
        const initialDigits = `${String(cMins).padStart(2, '0')}:${String(cSecs).padStart(2, '0')}`;

        if (isShootout) {
          cronometroHtml = `
            <div class="match-clock-live" data-match-id="${evento.id}" data-period="Pênaltis">
              <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
                <span class="jogo-status" style="background:#8e24aa; color:#fff; font-weight:900; padding:4px 10px; border-radius:8px; font-size:11px; letter-spacing:0.5px;">DISPUTA DE PÊNALTIS</span>
              </div>
            </div>
          `;
        } else {
          // Regra 3: Não inventar acréscimos se não vier do site (apenas se addedTimeVal existir)
          let addedTimeDisplay = '';
          if (addedTimeVal) {
            addedTimeDisplay = addedTimeVal.replace(/['\s]/g, '');
          }

          const isFimPrimeiroTempo = (periodNum === 1 && (apiSeconds >= 45 * 60 || initialDigits === '45:00' || clockStr === '45:00' || clockStr.startsWith('45:')));

          if (isFimPrimeiroTempo || isIntervalo(evento)) {
            cronometroHtml = renderIntervaloBadgeHtml(evento.id);
          } else {
            cronometroHtml = `
              <div class="match-clock-live" data-match-id="${evento.id}" data-period="${periodText}">
                <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
                  <div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:900; color:var(--green); text-transform:uppercase; letter-spacing:0.5px;">
                    <span class="match-clock-period-text">${periodText}</span>
                    ${addedTimeDisplay ? `<span class="match-clock-added" style="color:#ff1744; font-weight:900; font-size:11px; background:rgba(255,23,68,0.1); padding:1px 5px; border-radius:4px;" title="Acréscimos">(${addedTimeDisplay})</span>` : ''}
                  </div>
                  <div class="match-clock-digits" style="font-size:18px; font-weight:900; color:var(--blue-deep); margin-top:2px; font-family:'Sora',sans-serif; letter-spacing:0.5px;">${initialDigits}</div>
                </div>
              </div>
            `;
          }
        }
      }
    } else if (evento.status.type.state === 'pre') {
      statusText = evento.isGuiaDeTV ? evento.status.type.detail : formatarDataHoraProximoJogo(evento);
    }

    const golsMandante: { icon: string; text: string; minNum: number; isAnulado?: boolean; isOwnGoal?: boolean; minute?: string; playerName?: string }[] = [];
    const golsVisitante: { icon: string; text: string; minNum: number; isAnulado?: boolean; isOwnGoal?: boolean; minute?: string; playerName?: string }[] = [];
    const cartoesMandante: { icon: string; text: string; minNum: number }[] = [];
    const cartoesVisitante: { icon: string; text: string; minNum: number }[] = [];

    let lastGoalTeamId: any = null;

    // Integração: No placar onde fica o nome do jogador que fez o gol, pega do "Programação de Futebol na TV" (cachedTvGuideList)
    let tvMatchForGoals: any = null;
    if (cachedTvGuideList && cachedTvGuideList.length > 0) {
      const cleanH = normalizeTeamName(mandante.team.displayName || '');
      const cleanA = normalizeTeamName(visitante.team.displayName || '');
      const evId = String(evento.id || evento.rawId || '');
      tvMatchForGoals = cachedTvGuideList.find((t: any) => {
        const tId = String(t.id || '');
        if (evId && (tId === evId || `fotmob_${tId}` === evId || evId.replace('fotmob_', '') === tId)) return true;
        if (cleanH && cleanA) {
          const th = normalizeTeamName(t.homeName || '');
          const ta = normalizeTeamName(t.awayName || '');
          if (th === cleanH && ta === cleanA) return true;
          if ((th.includes(cleanH) || cleanH.includes(th)) && (ta.includes(cleanA) || cleanA.includes(ta))) return true;
        }
        return false;
      });
    }

    const tvGuideDetails = tvMatchForGoals ? (tvMatchForGoals.details || window.matchDetailsCache?.[tvMatchForGoals.id]?.details || window.matchDetailsCache?.[`fotmob_${tvMatchForGoals.id}`]?.details) : null;
    const compDetails = comp.details || window.matchDetailsCache?.[evento.id]?.details || tvGuideDetails;

    const totalScoreNow = (parseInt(mandante.score || '0', 10) || 0) + (parseInt(visitante.score || '0', 10) || 0);
    const confirmedGoalsNow = Array.isArray(compDetails)
      ? compDetails.filter((d: any) => (d.isGoal === true || d.scoringPlay === true || d.type?.text === 'Goal' || d.type?.text === 'Own Goal') && !d.isAnulado && !d.disallowed).length
      : 0;
    const needsGoalDetails = (totalScoreNow > 0 && confirmedGoalsNow < totalScoreNow) || !compDetails || compDetails.length === 0;
    if (needsGoalDetails && (evento.status?.type?.state === 'in' || evento.status?.type?.state === 'post' || totalScoreNow > 0)) {
      const targetRawId = tvMatchForGoals?.id || evento.rawId || String(evento.id || '').replace(/^fotmob_/, '');
      if (targetRawId) {
        fetchFotmobMatchDetails(targetRawId, evento.id, totalScoreNow > 0 && confirmedGoalsNow < totalScoreNow, {
          home: mandante.team?.displayName || '',
          away: visitante.team?.displayName || ''
        });
      }
    }
    const seenEventKeys = new Set<string>();
    if ((tipo === 'aovivo' || tipo === 'encerrado' || tipo === 'intervalo') && compDetails) {
      if (!comp.details) comp.details = compDetails;
      compDetails.forEach((d: any) => {
        const isHome = d.teamSide ? d.teamSide === 'home' : (d.team?.id === mandante.team.id);
        const rawPlayer = d.player || d.participants?.[0]?.athlete?.displayName || d.athletesInvolved?.[0]?.displayName || d.athlete?.displayName || d.participants?.[0]?.athlete?.shortName || d.athletesInvolved?.[0]?.shortName || d.athlete?.shortName || '';
        if (!rawPlayer) return;
        let player = rawPlayer.replace(/\.{2,}/g, '').trim();
        const isOwnGoal = Boolean(
          d.ownGoal === true ||
          d.isOwnGoal === true ||
          d.type?.id === '97' ||
          (d.type?.text && d.type.text.toLowerCase().includes('own goal')) ||
          /\((?:og|gc|c|contra|own\s*goal)\)/i.test(player)
        );
        player = player.replace(/\s*\((?:og|gc|c|own\s*goal)\)/gi, ' (contra)');
        if (isOwnGoal && !player.toLowerCase().includes('(contra)')) {
          player = `${player} (contra)`;
        }
        const min = d.minute || (d.clock?.displayValue ? d.clock.displayValue + "'" : '');

        const isAnulado = d.isAnulado === true || d.disallowed === true ||
          (d.type?.text && (d.type.text.toLowerCase().includes('disallow') || d.type.text.toLowerCase().includes('anulado'))) ||
          (d.text && (d.text.toLowerCase().includes('disallow') || d.text.toLowerCase().includes('anulado')));

        const isGoal = (d.isGoal === true || d.scoringPlay === true || d.type?.text === 'Goal' || d.type?.text === 'Own Goal' || d.type?.id === '17' || d.type?.id === '70' || d.type?.id === '97' || isOwnGoal) && !isAnulado;
        const isYellow = d.isYellow === true || d.yellowCard === true || d.type?.text === 'Yellow Card' || d.type?.id === '94' || d.type?.id === '3';
        const isRed = d.isRed === true || d.redCard === true || d.type?.text === 'Red Card' || d.type?.id === '4';

        let scorerClean = cleanScorerPlayerNameOnly(player);
        if (isOwnGoal && !scorerClean.toLowerCase().includes('(contra)')) {
          scorerClean = `${scorerClean.replace(/\s*\(pênalti\)/gi, '')} (contra)`;
        }
        if (!isValidPlayerName(scorerClean)) return;
        const minNum = typeof d.minNum === 'number' ? d.minNum : parseMinuteNumber(min || player);

        // Deduplicação estrita para evitar repetir o mesmo gol no mesmo minuto
        const dedupKey = `${isHome ? 'H' : 'A'}_${scorerClean.toLowerCase().trim()}_${minNum}_${isAnulado ? 'V' : (isGoal ? 'G' : (isRed ? 'R' : (isYellow ? 'Y' : 'O')))}`;
        if (seenEventKeys.has(dedupKey)) return;
        seenEventKeys.add(dedupKey);

        const minClean = String(min || '').replace(/'/g, '').trim();
        const minFormatted = minClean ? formatarMinutosComPeriodo(minClean) : (minNum > 0 ? formatarMinutosComPeriodo(String(minNum)) : '');

        if (isAnulado) {
          const playerLabel = scorerClean && scorerClean !== 'Jogador' ? `: ${scorerClean}` : '';
          const item = { icon: '✖', text: `VAR anulou${playerLabel}${minFormatted ? ' ' + minFormatted : ''}`, minNum, isAnulado: true, minute: minFormatted, playerName: scorerClean || 'VAR anulou' };
          if (isHome) golsMandante.push(item);
          else golsVisitante.push(item);
        } else if (isGoal) {
          const formattedPlayer = formatarNomeJogadorComContra(scorerClean, isOwnGoal);
          const goalText = formattedPlayer;
          const item = { icon: '⚽', text: goalText, minNum, isAnulado: false, isOwnGoal, minute: minFormatted, playerName: formattedPlayer };
          if (isHome) {
            golsMandante.push(item);
          } else {
            golsVisitante.push(item);
          }
          lastGoalTeamId = isHome ? mandante.team.id : visitante.team.id;
        } else if (isYellow || isRed) {
          const item = { icon: isRed ? '🟥' : '🟨', text: `${scorerClean}${minFormatted ? ' ' + minFormatted : ''}`, minNum, minute: minFormatted, playerName: scorerClean };
          if (isHome) cartoesMandante.push(item);
          else cartoesVisitante.push(item);
        }
      });
    }

    // Inclui gols anulados pelo VAR registrados em tempo real para esta partida
    const normM = (mandante.team.displayName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const normV = (visitante.team.displayName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const extraVars = [
      ...((window as any).varCancelledGoalsByMatch?.[evento.id] || []),
      ...((window as any).varCancelledGoalsByMatch?.[`${normM}_vs_${normV}`] || [])
    ];
    extraVars.forEach((vr: any) => {
      const mFmt = vr.minute ? formatarMinutosComPeriodo(vr.minute) : '';
      const txt = `VAR anulou ${vr.player || 'Jogador'}${mFmt ? ' ' + mFmt : ''}`;
      const targetArr = vr.teamSide === 'home' ? golsMandante : golsVisitante;
      if (!targetArr.some(x => x.isAnulado && x.text === txt)) {
        targetArr.push({ icon: '✖', text: txt, minNum: vr.minNum || 45, isAnulado: true });
      }
    });

    // Regra 1: Ordem cronológica de quem fez o gol primeiro para o último (ordem crescente por minuto)
    golsMandante.sort((a, b) => a.minNum - b.minNum);
    golsVisitante.sort((a, b) => a.minNum - b.minNum);
    cartoesMandante.sort((a, b) => a.minNum - b.minNum);
    cartoesVisitante.sort((a, b) => a.minNum - b.minNum);

    // Regra do Usuário: "No placar se o jogador fizer dois gols põe duas bolas, se for gol contra ponha o nome do jogador e (contra)" + cronômetro bem perto do nome do jogador
    const agruparGolsPorJogador = (listaGols: { icon: string; text: string; minNum: number; isAnulado?: boolean; isOwnGoal?: boolean; minute?: string; playerName?: string }[]) => {
      const agrupados: { icon: string; text: string; minNum: number; isAnulado?: boolean; isOwnGoal?: boolean; count: number; minutesList: string[]; baseName: string }[] = [];
      for (const g of listaGols) {
        if (g.isAnulado) {
          agrupados.push({ ...g, count: 1, minutesList: g.minute ? [g.minute] : [], baseName: g.playerName || g.text });
          continue;
        }
        const baseName = (g.playerName || g.text).trim();
        const key = baseName.toLowerCase();
        const existente = agrupados.find(item => !item.isAnulado && item.baseName.toLowerCase() === key);
        if (existente) {
          existente.count += 1;
          existente.icon = '⚽'.repeat(existente.count);
          if (g.minute && !existente.minutesList.includes(g.minute)) {
            existente.minutesList.push(g.minute);
          }
          const formattedMinutes = existente.minutesList.map(m => formatarMinutosComPeriodo(m)).join(', ');
          existente.text = formattedMinutes ? `${existente.baseName} ${formattedMinutes}` : existente.baseName;
        } else {
          const mList = g.minute ? [g.minute] : [];
          const formattedMinutes = mList.map(m => formatarMinutosComPeriodo(m)).join(', ');
          agrupados.push({
            ...g,
            icon: '⚽',
            count: 1,
            minutesList: mList,
            baseName,
            text: formattedMinutes ? `${baseName} ${formattedMinutes}` : baseName
          });
        }
      }
      return agrupados;
    };

    const golsMandanteAgrupados = agruparGolsPorJogador(golsMandante);
    const golsVisitanteAgrupados = agruparGolsPorJogador(golsVisitante);

    // Regra do Usuário: "nos placares de jogos da tv nao pedi para por checando em gol que ainda nao saiu apenas quando o time fizer gol e ainda nao tiver o nome do jogador ai sim voce poe checando quando souber o nome do jogador que fez o gol ai voce tira checando e poe o nome dele."
    const isMatchLive = Boolean(evento.status?.type?.state === 'in' || (evento as any).isLive || (evento as any).status === 'AO VIVO');
    const countHomeGoalsConfirmed = golsMandanteAgrupados.reduce((s, g) => s + (g.isAnulado ? 0 : (g.count || 1)), 0);
    const countAwayGoalsConfirmed = golsVisitanteAgrupados.reduce((s, g) => s + (g.isAnulado ? 0 : (g.count || 1)), 0);
    const homeScoreNum = parseInt(String(mandante.score || 0), 10) || 0;
    const awayScoreNum = parseInt(String(visitante.score || 0), 10) || 0;

    const isRecentGoalH = Boolean(
      ((window as any).goalTeamTimestamps?.[`${evento.id}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`${evento.id}_home`] < 35000)) ||
      ((window as any).goalTeamTimestamps?.[`${evento.rawId}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`${evento.rawId}_home`] < 35000))
    );
    const isRecentGoalA = Boolean(
      ((window as any).goalTeamTimestamps?.[`${evento.id}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`${evento.id}_away`] < 35000)) ||
      ((window as any).goalTeamTimestamps?.[`${evento.rawId}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`${evento.rawId}_away`] < 35000))
    );

    if (isMatchLive && isRecentGoalH && homeScoreNum > countHomeGoalsConfirmed) {
      const diffH = homeScoreNum - countHomeGoalsConfirmed;
      for (let i = 0; i < diffH; i++) {
        golsMandanteAgrupados.push({
          icon: '⚽',
          text: 'Checando',
          minNum: 999,
          isAnulado: false,
          count: 1,
          minutesList: [],
          baseName: 'Checando'
        });
      }
    }

    if (isMatchLive && isRecentGoalA && awayScoreNum > countAwayGoalsConfirmed) {
      const diffA = awayScoreNum - countAwayGoalsConfirmed;
      for (let i = 0; i < diffA; i++) {
        golsVisitanteAgrupados.push({
          icon: '⚽',
          text: 'Checando',
          minNum: 999,
          isAnulado: false,
          count: 1,
          minutesList: [],
          baseName: 'Checando'
        });
      }
    }

    const rotatorEventsMandante = golsMandanteAgrupados.length > 0 ? golsMandanteAgrupados : cartoesMandante;
    const rotatorEventsVisitante = golsVisitanteAgrupados.length > 0 ? golsVisitanteAgrupados : cartoesVisitante;

    const formatGoalTextRedContra = (txt: string, isOwn?: boolean): string => {
      const escaped = escapeDailyHtml(txt || '');
      if (isOwn || /\(contra\)/i.test(escaped)) {
        const replaced = escaped.replace(/(\(contra\))/gi, '<span class="own-goal-red">$1</span>');
        return replaced.includes('own-goal-red') ? replaced : `${replaced} <span class="own-goal-red">(contra)</span>`;
      }
      return escaped;
    };

    // Regra 6: Aumenta mais os painéis para mostrar os nomes dos jogadores que fizerem gols
    const renderTeamEventsRotator = (events: { icon: string; text: string; isAnulado?: boolean; isOwnGoal?: boolean }[], side: 'home' | 'away') => {
      if (!events || events.length === 0) return '';
      if (events.length === 1) {
        const ev = events[0];
        const iconPart = ev.icon ? `<span style="font-size:12px; margin-right:4px; letter-spacing:1px;">${ev.icon}</span>` : '';
        return `
          <div class="time-events-rotator time-events-${side}" data-current-index="0" data-total-slides="1">
            <div class="event-slide active-slide ${ev.isAnulado ? 'anulado' : ''}" data-slide-index="0">
              ${iconPart}
              <span class="player-tv-text" style="font-size:12px; font-weight:800; color:var(--blue-deep); line-height:1.35; text-align:center; max-width:100%; word-break:break-word; white-space:normal; background:rgba(0,156,59,0.08); padding:4px 10px; border-radius:6px; border:1px solid rgba(0,156,59,0.2);">${formatGoalTextRedContra(ev.text, ev.isOwnGoal)}</span>
            </div>
          </div>
        `;
      }
      const slidesHtml = events.map((ev, i) => {
        const iconPart = ev.icon ? `<span style="font-size:12px; margin-right:4px; letter-spacing:1px;">${ev.icon}</span>` : '';
        return `
          <div class="event-slide ${i === 0 ? 'active-slide' : ''} ${ev.isAnulado ? 'anulado' : ''}" data-slide-index="${i}">
            ${iconPart}
            <span class="player-tv-text" style="font-size:12px; font-weight:800; color:var(--blue-deep); line-height:1.35; text-align:center; max-width:100%; word-break:break-word; white-space:normal; background:rgba(0,156,59,0.08); padding:4px 10px; border-radius:6px; border:1px solid rgba(0,156,59,0.2);">${formatGoalTextRedContra(ev.text, ev.isOwnGoal)}</span>
          </div>
        `;
      }).join('');
      return `<div class="time-events-rotator time-events-${side}" data-current-index="0" data-total-slides="${events.length}">${slidesHtml}</div>`;
    };

    // Regra 3: Nos painéis mantenha apenas essa parte ⚽ GOLS ⚽ ... com duas bolas se o jogador fez 2 gols e (contra) em vermelho se foi gol contra
    let eventsBoardHtml = '';
    const temGols = golsMandanteAgrupados.length > 0 || golsVisitanteAgrupados.length > 0;
    if (temGols) {
      eventsBoardHtml = `
        <div class="match-events-board">
          <div class="match-events-section goals-section">
            <div class="match-events-section-header goals-hdr">
              <span>⚽</span> GOLS
            </div>
            <div class="match-events-grid">
              <div class="match-events-side home-side">
                ${golsMandanteAgrupados.map(g => `<span class="match-event-pill goal-pill"><span>${g.icon}</span> <span>${formatGoalTextRedContra(g.text, g.isOwnGoal)}</span></span>`).join('')}
              </div>
              <div class="match-events-side away-side">
                ${golsVisitanteAgrupados.map(g => `<span class="match-event-pill goal-pill"><span>${formatGoalTextRedContra(g.text, g.isOwnGoal)}</span> <span>${g.icon}</span></span>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Regra 12: Excluir " - JOGO PRINCIPAL" dos títulos
    const labelJogoPrincipal = "";
    let placar = 'vs';
    let centralBadge = '';
    if (evento.status.type.state !== 'pre') {
      const isHGoalActive = Boolean((window as any).activeGoalTeamMatches?.[`${evento.id}_home`] && (Date.now() - (window as any).activeGoalTeamMatches[`${evento.id}_home`] < 10000));
      const isAGoalActive = Boolean((window as any).activeGoalTeamMatches?.[`${evento.id}_away`] && (Date.now() - (window as any).activeGoalTeamMatches[`${evento.id}_away`] < 10000));
      const isCenterSpinning = isHGoalActive || isAGoalActive;
      const scH = `<span style="color:${isHGoalActive ? '#ff1744' : '#000000'} !important;">${mandante.score}</span>`;
      const scA = `<span style="color:${isAGoalActive ? '#ff1744' : '#000000'} !important;">${visitante.score}</span>`;
      const centerBallHtml = `<span class="placar-ball ${isCenterSpinning ? 'spinning-ball' : ''}" style="width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; vertical-align:middle; margin:0 4px;"><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Soccer%20Ball.png" alt="⚽" style="width:20px; height:20px; object-fit:contain; filter:drop-shadow(0 2px 5px rgba(0,0,0,0.28));" /></span>`;
      placar = `${scH} ${centerBallHtml} ${scA}`;
      if (tipo === 'encerrado') {
        if (evento.isAdiado) {
          centralBadge = `<div style="display:flex; flex-direction:column; align-items:center; gap:3px;"><span class="jogo-status encerrado" style="background:#ff1744; color:#fff; font-weight:900; padding:4px 10px; border-radius:6px; font-size:11px;">ENCERRADO</span><span style="color:#ff1744; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.5px;">ADIADO</span></div>`;
        } else {
          centralBadge = `<div style="display:flex; flex-direction:column; align-items:center; gap:3px;"><span class="jogo-status encerrado" style="background:#ff1744; color:#fff; font-weight:900; padding:4px 10px; border-radius:6px; font-size:11px;">ENCERRADO</span></div>`;
        }
      } else if (tipo === 'intervalo') {
        centralBadge = renderIntervaloBadgeHtml(evento.id);
      }
    }

    let countdownBadge = '';
    if (evento.status.type.state === 'pre') {
      const diffRemaining = getRemainingMs(evento);
      const textRemaining = diffRemaining > 0 ? formatCountdownRemaining(evento) : 'Começando em breve';
      countdownBadge = `<div class="match-countdown-live" data-match-id="${evento.id}" style="display:inline-flex; align-items:center; gap:6px; font-size:11px; font-weight:800; color:#0369a1; margin-top:6px; background:rgba(3,105,161,0.08); padding:4px 10px; border-radius:8px; border:1px solid rgba(3,105,161,0.25);"><span class="countdown-text">${textRemaining}</span></div>`;
    }

    const glowHome = lastGoalTeamId === mandante.team.id && tipo === 'aovivo' ? 'glow-escudo' : '';
    const glowAway = lastGoalTeamId === visitante.team.id && tipo === 'aovivo' ? 'glow-escudo' : '';
    const escM = gerarEscudoHtml(mandante.team, 56, glowHome, evento.id, true);
    const escV = gerarEscudoHtml(visitante.team, 56, glowAway, evento.id, false);

    let tituloLiga = mapLigasNomes[evento.ligaOrigem] || mapSlugToLeagueName[evento.ligaOrigem] || evento.leagueName || '';
    if (!tituloLiga || tituloLiga.trim() === '' || tituloLiga === 'Futebol') {
      if (evento.ligaOrigem && evento.ligaOrigem !== 'jogos_de_hoje') {
        tituloLiga = evento.ligaOrigem.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      } else {
        tituloLiga = 'Campeonato Oficial';
      }
    }
    const ondeAssistirHtml = '';

    // Regra 10: Placar azul de homens e rosa de mulheres SEM o texto "♂ MASCULINO" ou "♀ FEMININO"
    const isWomensMatch = Boolean(
      evento.isWomens ||
      isWomensCompetition(tituloLiga) ||
      isWomensCompetition(evento.leagueName) ||
      isWomensCompetition(mandante.team?.displayName) ||
      isWomensCompetition(visitante.team?.displayName)
    );
    const genderThemeColor = isWomensMatch ? '#ff2d95' : '#0088e8';
    const genderBorderColor = isWomensMatch ? 'rgba(255, 45, 149, 0.45)' : 'rgba(0, 136, 232, 0.45)';
    const genderShadow = isWomensMatch ? '0 4px 20px rgba(255, 45, 149, 0.16)' : '0 4px 20px rgba(0, 136, 232, 0.16)';

    const cardClass = `jogo-card ${isWomensMatch ? 'placar-womens' : 'placar-mens'}`;
    const detailsCount = (compDetails || []).length;

    const cardLeagueLogo = evento.leagueLogo ? wrapCrestUrl(evento.leagueLogo) : '';

    const generatedHtml = `
      <div class="${cardClass}" data-match-id="${evento.id}" data-details-count="${detailsCount}" style="display: flex; flex-direction: column; align-items: stretch; padding: 12px 16px; border: 1.5px solid ${genderBorderColor}; box-shadow: ${genderShadow};">
        <div class="jogo-card-header ${isWomensMatch ? 'womens' : 'mens'} league-center-header" style="font-size: 11.5px; color: ${genderThemeColor}; text-transform: uppercase; letter-spacing: 1px; text-align: center; margin-bottom: 12px; font-weight: 800; border-bottom: 2px solid ${genderThemeColor}; padding-bottom: 8px;">
          ${cardLeagueLogo ? `<img src="${escapeDailyHtml(cardLeagueLogo)}" alt="${escapeDailyHtml(tituloLiga)}" class="league-center-logo" onerror="this.style.display='none'" />` : ''}
          <span class="league-title-highlight">${cardLeagueLogo ? '' : '🏆 '}${tituloLiga}${labelJogoPrincipal}</span>
        </div>
        <div class="jogo-grid-placar">
          <div class="time-col">
            <span class="time-nome" style="color:${colorMandante}">${mandante.team.displayName}</span>
            <div class="time-info-vert">
              ${escM}
            </div>
            ${(golsMandanteAgrupados.length > 0 || cartoesMandante.length > 0) ? `
              <div class="time-gols-embaixo" style="margin-top:6px; display:flex; flex-direction:column; align-items:center; gap:3px; width:100%;">
                ${golsMandanteAgrupados.map(g => g.isAnulado
                  ? `<span style="font-size:11px; font-weight:800; color:#dc2626; background:rgba(220,38,38,0.08); padding:3px 8px; border-radius:6px; border:1px solid rgba(220,38,38,0.28); text-align:center; max-width:100%; word-break:break-word;"><span style="color:#ff1744; font-weight:900;">✖</span> ${g.text}</span>`
                  : (g.baseName.toLowerCase().includes('analisando') || g.baseName.toLowerCase().includes('checando')
                    ? `<span style="font-size:11px; font-weight:900; color:#b45309; background:rgba(245,158,11,0.12); padding:3px 8px; border-radius:6px; border:1px solid rgba(245,158,11,0.35); text-align:center; max-width:100%; word-break:normal; text-transform:uppercase;"><span style="margin-right:4px;">⚽</span> Checando</span>`
                    : `<span style="font-size:11px; font-weight:800; color:${g.isOwnGoal ? '#dc2626' : 'var(--blue-deep)'}; background:${g.isOwnGoal ? 'rgba(220,38,38,0.08)' : 'rgba(0,156,59,0.08)'}; padding:3px 8px; border-radius:6px; border:1px solid ${g.isOwnGoal ? 'rgba(220,38,38,0.28)' : 'rgba(0,156,59,0.2)'}; text-align:center; max-width:100%; word-break:normal;">${g.icon} ${formatGoalTextRedContra(g.text, g.isOwnGoal)}</span>`)
                ).join('')}
                ${cartoesMandante.map(c => `<span style="font-size:11px; font-weight:800; color:var(--blue-deep); background:rgba(234,179,8,0.08); padding:3px 8px; border-radius:6px; border:1px solid rgba(234,179,8,0.25); text-align:center; max-width:100%; word-break:normal;">${c.icon} ${c.text}</span>`).join('')}
              </div>
            ` : ''}
          </div>
          <div class="jogo-centro" style="padding-top:16px;">
            <div class="jogo-placar" style="color:#000000 !important; margin-bottom:6px;">${placar}</div>
            ${tipo === 'intervalo' ? centralBadge : (isMainCard ? (cronometroHtml !== '' ? cronometroHtml : (centralBadge !== '' ? centralBadge : `<span class="jogo-status ${tipo}">${statusText}</span>`)) : (centralBadge !== '' ? centralBadge : (cronometroHtml !== '' ? cronometroHtml : `<span class="jogo-status ${tipo}">${statusText}</span>`)))}
            ${countdownBadge}
          </div>
          <div class="time-col">
            <span class="time-nome" style="color:${colorVisitante}">${visitante.team.displayName}</span>
            <div class="time-info-vert">
              ${escV}
            </div>
            ${(golsVisitanteAgrupados.length > 0 || cartoesVisitante.length > 0) ? `
              <div class="time-gols-embaixo" style="margin-top:6px; display:flex; flex-direction:column; align-items:center; gap:3px; width:100%;">
                ${golsVisitanteAgrupados.map(g => g.isAnulado
                  ? `<span style="font-size:11px; font-weight:800; color:#dc2626; background:rgba(220,38,38,0.08); padding:3px 8px; border-radius:6px; border:1px solid rgba(220,38,38,0.28); text-align:center; max-width:100%; word-break:normal;"><span style="color:#ff1744; font-weight:900;">✖</span> ${g.text}</span>`
                  : (g.baseName.toLowerCase().includes('analisando') || g.baseName.toLowerCase().includes('checando')
                    ? `<span style="font-size:11px; font-weight:900; color:#b45309; background:rgba(245,158,11,0.12); padding:3px 8px; border-radius:6px; border:1px solid rgba(245,158,11,0.35); text-align:center; max-width:100%; word-break:normal; text-transform:uppercase;"><span style="margin-right:4px;">⚽</span> Checando</span>`
                    : `<span style="font-size:11px; font-weight:800; color:${g.isOwnGoal ? '#dc2626' : 'var(--blue-deep)'}; background:${g.isOwnGoal ? 'rgba(220,38,38,0.08)' : 'rgba(0,156,59,0.08)'}; padding:3px 8px; border-radius:6px; border:1px solid ${g.isOwnGoal ? 'rgba(220,38,38,0.28)' : 'rgba(0,156,59,0.2)'}; text-align:center; max-width:100%; word-break:normal;">${g.icon} ${formatGoalTextRedContra(g.text, g.isOwnGoal)}</span>`)
                ).join('')}
                ${cartoesVisitante.map(c => `<span style="font-size:11px; font-weight:800; color:var(--blue-deep); background:rgba(234,179,8,0.08); padding:3px 8px; border-radius:6px; border:1px solid rgba(234,179,8,0.25); text-align:center; max-width:100%; word-break:break-word;">${c.icon} ${c.text}</span>`).join('')}
              </div>
            ` : ''}
          </div>
        </div>
        ${ondeAssistirHtml}
      </div>
    `;
    return generatedHtml;
  }

  function gerarPontosPaginacao(total: number, atual: number, fnName: string) {
    if (total <= 1) return '';
    let html = '<div class="placar-dots">';
    for (let i = 0; i < total; i++) {
      html += `<div class="placar-dot ${i === atual ? 'active' : ''}" onclick="window.${fnName}(${i}, event)">${i + 1}</div>`;
    }
    html += '</div>';
    return html;
  }

  let indexAndamento = 0;
  let indexIntervalo = 0;
  let indexEncerrados = 0;
  let indexAgendados = 0;

  let userPinnedAndamentoIndex: number | null = null;
  let userPinnedIntervaloIndex: number | null = null;
  let userPinnedEncerradosIndex: number | null = null;
  let userPinnedAgendadosIndex: number | null = null;

  let pinnedAndamentoMatchId: string | null = null;
  let pinnedIntervaloMatchId: string | null = null;
  let pinnedEncerradosMatchId: string | null = null;
  let pinnedAgendadosMatchId: string | null = null;

  // Regra 8: Quando clica na bolinha verde (ex: 2), fixa a seleção permanentemente sem pular 2,1 2,1 2,1
  window.setIndexAndamento = (i: number, ev?: any) => {
    if (ev && ev.stopPropagation) {
      ev.stopPropagation();
      ev.preventDefault();
    }
    if (i < 0) return;
    userPinnedAndamentoIndex = i;
    indexAndamento = i;
    if (placarAndamento[i]) pinnedAndamentoMatchId = placarAndamento[i].id;
    renderPlacares();
  };
  window.setIndexIntervalo = (i: number, ev?: any) => {
    if (ev && ev.stopPropagation) {
      ev.stopPropagation();
      ev.preventDefault();
    }
    if (i < 0) return;
    userPinnedIntervaloIndex = i;
    indexIntervalo = i;
    if (placarIntervalo[i]) pinnedIntervaloMatchId = placarIntervalo[i].id;
    renderPlacares();
  };
  window.setIndexEncerrados = (i: number, ev?: any) => {
    if (ev && ev.stopPropagation) {
      ev.stopPropagation();
      ev.preventDefault();
    }
    if (i < 0) return;
    userPinnedEncerradosIndex = i;
    indexEncerrados = i;
    if (placarEncerrados[i]) pinnedEncerradosMatchId = placarEncerrados[i].id;
    renderPlacares();
  };
  window.setIndexAgendados = (i: number, ev?: any) => {
    if (ev && ev.stopPropagation) {
      ev.stopPropagation();
      ev.preventDefault();
    }
    if (i < 0) return;
    userPinnedAgendadosIndex = i;
    indexAgendados = i;
    if (placarAgendados[i]) pinnedAgendadosMatchId = placarAgendados[i].id;
    renderPlacares();
  };

  let matchAtualEventosModal: any = null;
  let abaEventosAtiva: 'todos' | 'gols' | 'cartoes' = 'todos';

  function renderizarListaEventosModal(events: any[]) {
    const listEl = $('matchEventsList');
    if (!listEl) return;
    let filtered = events || [];
    if (abaEventosAtiva === 'gols') {
      filtered = filtered.filter(e => e.type === 'Goal' || e.isGoal);
    } else if (abaEventosAtiva === 'cartoes') {
      filtered = filtered.filter(e => e.type === 'Card' || e.isCard || e.isYellow || e.isRed);
    }

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div style="text-align:center; padding:32px 16px; color:#94a3b8; font-size:13px; font-weight:700;">
          Nenhum evento registrado nesta categoria até o momento.
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered.map(ev => {
      const timeStr = ev.timeStr || (ev.minute ? ev.minute.replace("'", "") : '0');
      return `
        <div class="timeline-event-card" style="display:flex; gap:14px; padding:12px 16px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08); border-radius:12px; align-items:flex-start;">
          <div style="display:flex; flex-direction:column; align-items:center; min-width:65px; border-right:1px solid rgba(255,255,255,0.1); padding-right:12px;">
            <span style="font-size:11px; font-weight:700; color:#94a3b8;">${timeStr} minutos</span>
            <span style="background:rgba(0,156,59,0.2); color:#4ade80; font-size:11px; font-weight:900; padding:1px 6px; border-radius:4px; margin-top:2px;">${timeStr}'</span>
          </div>
          <div style="flex:1;">
            ${ev.type === 'Substitution' ? `
              <div style="font-weight:900; color:#38bdf8; font-size:12px; text-transform:uppercase; margin-bottom:4px;">Substituição:</div>
              <div style="font-weight:700; color:#4ade80; font-size:13.5px; display:flex; align-items:center; gap:6px;">
                <i class="fa-solid fa-arrow-up" style="font-size:11px;"></i> ${ev.playerIn} Ativado.
              </div>
              <div style="font-weight:700; color:#f87171; font-size:13.5px; display:flex; align-items:center; gap:6px; margin-top:3px;">
                <i class="fa-solid fa-arrow-down" style="font-size:11px;"></i> ${ev.playerOut} Desativado.
              </div>
            ` : (ev.type === 'Goal' || ev.isGoal) ? `
              <div style="font-weight:900; color:var(--yellow); font-size:12px; text-transform:uppercase; margin-bottom:4px;">⚽ Gol.</div>
              <div style="font-weight:800; color:#ffffff; font-size:14px;">${ev.playerName || ev.player} <span style="color:var(--yellow); font-weight:900;">${ev.scoreStr || ''}</span></div>
            ` : (ev.type === 'Card' || ev.isCard || ev.isYellow || ev.isRed) ? `
              <div style="font-weight:900; color:${ev.isRed || ev.cardType === 'red' ? '#ff1744' : '#eab308'}; font-size:12px; text-transform:uppercase; margin-bottom:4px;">
                ${ev.isRed || ev.cardType === 'red' ? '🟥 Cartão Vermelho.' : '🟨 Cartão Amarelo.'}
              </div>
              <div style="font-weight:800; color:#ffffff; font-size:13px;">${ev.playerName || ev.player}</div>
            ` : (ev.type === 'Half') ? `
              <div style="font-weight:900; color:#38bdf8; font-size:12px; text-transform:uppercase; margin-bottom:4px;">Intervalo</div>
              <div style="font-weight:800; color:#ffffff; font-size:13px;">${ev.score || 'INT 0 - 0'}</div>
            ` : `
              <div style="font-weight:700; color:#ffffff; font-size:13px;">${ev.text}</div>
            `}
          </div>
        </div>
      `;
    }).join('');
  }

  window.abrirEventosPartida = (eventId: string, ev?: any) => {
    if (ev && ev.stopPropagation) {
      ev.stopPropagation();
      ev.preventDefault();
    }
    const modal = $('matchEventsModal');
    const headerEl = $('matchEventsHeader');
    if (!modal) return;

    const allMatches = [
      ...placarAndamento,
      ...placarIntervalo,
      ...placarEncerrados,
      ...placarAgendados,
      ...(window.todasAsPartidasParaBusca || [])
    ];
    const match = allMatches.find(m => m.id === eventId) || placarAndamento[0];
    if (!match) return;
    matchAtualEventosModal = match;

    const mandante = match.competitions[0].competitors.find((c: any) => c.homeAway === 'home');
    const visitante = match.competitions[0].competitors.find((c: any) => c.homeAway === 'away');
    const mName = mandante?.team?.displayName || 'Casa';
    const vName = visitante?.team?.displayName || 'Fora';
    const mLogo = resolveTeamLogo(mName, mandante?.team?.logo);
    const vLogo = resolveTeamLogo(vName, visitante?.team?.logo);
    const hScore = mandante?.score || '0';
    const aScore = visitante?.score || '0';
    const stDetail = match.status?.type?.detail || (match.status?.type?.state === 'in' ? 'Ao Vivo' : (match.status?.type?.state === 'post' ? 'Encerrado' : 'Agendado'));

    if (headerEl) {
      headerEl.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; width:100%;">
          <div style="display:flex; align-items:center; gap:10px; flex:1; justify-content:flex-end;">
            <span style="font-size:14px; font-weight:800; color:#fff; text-align:right;">${mName}</span>
            <img src="${mLogo}" alt="${mName}" style="width:38px; height:38px; object-fit:contain; border-radius:50%; flex-shrink:0;" onerror="this.src='https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/default-team-logo-500.png&w=48&h=48'" />
          </div>
          <div style="display:flex; flex-direction:column; align-items:center; min-width:85px; flex-shrink:0;">
            <div style="font-size:22px; font-weight:900; color:#fff; font-family:'Sora',sans-serif; letter-spacing:1px;">
              ${match.status.type.state !== 'pre' ? `${hScore} - ${aScore}` : 'vs'}
            </div>
            <span style="font-size:11px; font-weight:800; color:var(--green); text-transform:uppercase; margin-top:2px;">${stDetail}</span>
          </div>
          <div style="display:flex; align-items:center; gap:10px; flex:1; justify-content:flex-start;">
            <img src="${vLogo}" alt="${vName}" style="width:38px; height:38px; object-fit:contain; border-radius:50%; flex-shrink:0;" onerror="this.src='https://a.espncdn.com/combiner/i?img=/i/teamlogos/soccer/500/default-team-logo-500.png&w=48&h=48'" />
            <span style="font-size:14px; font-weight:800; color:#fff; text-align:left;">${vName}</span>
          </div>
        </div>
      `;
    }

    abaEventosAtiva = 'todos';
    document.querySelectorAll('.tab-evento').forEach(b => {
      b.classList.remove('active');
      (b as HTMLElement).style.background = 'transparent';
      (b as HTMLElement).style.color = '#cbd5e1';
      (b as HTMLElement).style.border = '1px solid rgba(255,255,255,0.15)';
    });
    const tabTodos = $('tabEventosTodos');
    if (tabTodos) {
      tabTodos.classList.add('active');
      tabTodos.style.background = 'var(--green)';
      tabTodos.style.color = '#ffffff';
      tabTodos.style.border = 'none';
    }

    const cachedTimeline = (window as any).matchFullTimelineCache?.[match.id] || (window as any).matchFullTimelineCache?.[match.rawId];
    if (cachedTimeline && cachedTimeline.length > 0) {
      renderizarListaEventosModal(cachedTimeline);
    } else {
      const details = match.competitions[0]?.details || window.matchDetailsCache?.[match.id]?.details || [];
      renderizarListaEventosModal(details);
      if (match.rawId || match.id.startsWith('fotmob_')) {
        const rawGid = match.rawId || match.id.replace('fotmob_', '');
        fetchFotmobMatchDetails(rawGid, match.id);
      }
    }

    modal.style.display = 'flex';
  };

  window.fecharEventosPartida = () => {
    const modal = $('matchEventsModal');
    if (modal) modal.style.display = 'none';
  };

  window.filtrarEventosAba = (aba: 'todos' | 'gols' | 'cartoes') => {
    abaEventosAtiva = aba;
    document.querySelectorAll('.tab-evento').forEach(b => {
      b.classList.remove('active');
      (b as HTMLElement).style.background = 'transparent';
      (b as HTMLElement).style.color = '#cbd5e1';
      (b as HTMLElement).style.border = '1px solid rgba(255,255,255,0.15)';
    });
    const activeBtn = $('tabEventos' + aba.charAt(0).toUpperCase() + aba.slice(1));
    if (activeBtn) {
      activeBtn.classList.add('active');
      activeBtn.style.background = 'var(--green)';
      activeBtn.style.color = '#ffffff';
      activeBtn.style.border = 'none';
    }
    const cachedTimeline = (window as any).matchFullTimelineCache?.[matchAtualEventosModal?.id] || (matchAtualEventosModal?.competitions?.[0]?.details) || [];
    renderizarListaEventosModal(cachedTimeline);
  };

  window.testGoalPopup = (isWomens = false, isSecondGoal = true) => {
    dispararNotificacaoGol({
      isTest: true,
      matchKeyCanonical: 'test_' + Date.now(),
      evento: {
        id: 'test_demo_' + Date.now(),
        status: { type: { state: 'in', detail: isSecondGoal ? "68'" : "39'" }, displayClock: isSecondGoal ? '68' : '39', addedClock: '2' },
        competitions: [{
          details: [
            { teamSide: 'home', isYellow: true, yellowCard: true, player: 'Alison', minute: "14'" },
            { teamSide: 'home', isGoal: true, player: 'Matheus Costa', minute: "1° T 39'" },
            ...(isSecondGoal ? [
              { teamSide: 'away', isYellow: true, yellowCard: true, player: 'Fagner', minute: "2° T 52'" },
              { teamSide: 'home', isGoal: true, player: 'Gustavo', minute: "2° T 68'" },
              { teamSide: 'away', isRed: true, redCard: true, player: 'Romero', minute: "2° T 74'" }
            ] : [])
          ]
        }]
      },
      logoH: 'https://a.espncdn.com/i/teamlogos/soccer/500/1043.png',
      logoA: 'https://a.espncdn.com/i/teamlogos/soccer/500/2022.png',
      homeName: 'Santos',
      awayName: 'Corinthians',
      homeScore: isSecondGoal ? 2 : 1,
      awayScore: 0,
      oldHomeScore: isSecondGoal ? 1 : 0,
      oldAwayScore: 0,
      isHomeGoal: true,
      scorer: isSecondGoal ? "Gustavo 2° T 68'" : "Matheus Costa 1° T 39'",
      liga: isWomens ? 'LIGA MX FEMENIL APERTURA PLAYOFF' : 'BRASILEIRÃO SÉRIE A',
      isWomens
    });
  };

  window.testVarPopup = (teamName = 'ELDENSE') => {
    dispararAlertaVarAnulado({
      timeNome: teamName,
      homeName: teamName,
      awayName: 'Hércules',
      homeScore: 2,
      awayScore: 1,
      oldHomeScore: 3,
      oldAwayScore: 1,
      isHomeVar: true,
      jogadorAnulado: "Iván Chapela 54'",
      logoH: 'https://a.espncdn.com/i/teamlogos/soccer/500/17498.png',
      logoA: 'https://a.espncdn.com/i/teamlogos/soccer/500/2674.png',
      liga: 'LALIGA HYPERMOTION',
      isWomens: false
    });
  };

  window.testIntervaloMatch = () => {
    const demoInt = {
      id: 'demo_intervalo',
      date: new Date().toISOString(),
      horaInicio: '10:00',
      leagueName: 'Brasileirão Série B',
      ligaOrigem: 'bra.2',
      isWomens: false,
      status: {
        type: { id: '2', state: 'in', detail: 'Intervalo', shortDetail: 'HT', description: 'Halftime' }
      },
      competitions: [{
        competitors: [
          { homeAway: 'home', team: { displayName: 'Santos', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/2674.png' }, score: '1' },
          { homeAway: 'away', team: { displayName: 'Novorizontino', logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/17498.png' }, score: '0' }
        ],
        details: [
          { teamSide: 'home', isGoal: true, player: 'Guilherme 32\'', minute: "32'" },
          { teamSide: 'away', isYellow: true, player: 'Marlon 41\'', minute: "41'" }
        ]
      }]
    };
    placarIntervalo = [demoInt, ...placarIntervalo.filter(e => e.id !== 'demo_intervalo')];
    renderPlacares();
  };

  const getElapsedMatchSeconds = (ev: any): number => {
    if (!ev) return 0;
    const clock = window.liveMatchClocks[ev.id];
    if (clock && typeof clock.baseSecs === 'number') {
      return clock.baseSecs;
    }
    if (ev.status?.displayClock) {
      const raw = String(ev.status.displayClock).split('+')[0].replace("'", "").trim();
      const parts = raw.split(':');
      let m = parseInt(parts[0], 10) || 0;
      if (ev.status?.period === 2 && m <= 45 && m > 0) m += 45;
      return m * 60 + (parts[1] ? (parseInt(parts[1], 10) || 0) : 0);
    }
    if (ev.status?.type?.detail) {
      const mMatch = ev.status.type.detail.match(/(\d+)/);
      if (mMatch) {
        let m = parseInt(mMatch[1], 10);
        if (ev.status?.period === 2 && m <= 45 && m > 0) m += 45;
        return m * 60;
      }
    }
    if (ev.horaInicioMinutos !== undefined) {
      return (24 * 60 - ev.horaInicioMinutos) * 60;
    }
    const t = new Date(ev.date).getTime();
    if (!isNaN(t)) {
      return Math.floor((Date.now() - t) / 1000);
    }
    return 0;
  };

  const isOver100Minutes = (ev: any): boolean => {
    if (!ev) return false;
    const elapsedSecs = getElapsedMatchSeconds(ev);
    return elapsedSecs >= 100 * 60;
  };

  // Regra do Usuário: ao chegar aos 90 minutos, muda o placar do início para o próximo jogo,
  // EXCETO se for Final, se tiver Pênaltis, ou se for jogo de Corinthians, Palmeiras, Santos ou São Paulo (esses ficam até o fim)
  const isFinalMatchForScoreboardLock = (ev: any): boolean => {
    if (!ev) return false;
    const rawStage = [
      ev.league,
      ev.leagueName,
      ev.round,
      ev.stage,
      ev.phase,
      ev.tournamentRound,
      ev.status?.type?.detail
    ]
      .filter(Boolean)
      .join(' ')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    if (!rawStage) return false;
    const withoutNonFinal = rawStage
      .replace(/\b(?:semi[\s\-]*finais?|semifinal|quartas?(?:\s+de\s+final)?|oitavas?(?:\s+de\s+final)?|quarter[\s\-]*finals?|round\s+of\s+\d+|16[\s\-]*avos|32[\s\-]*avos)\b/gi, ' ');
    return /\b(?:grande\s+)?fina(?:l|is|ls)\b|\bdecisao\b/i.test(withoutNonFinal);
  };

  const isMatchPassadoDe92Minutos = (ev: any): boolean => {
    if (!ev) return false;
    if (ev.isFinished || ev.status === 'ENCERRADO' || ev.status === 'FIM DE JOGO' || ev.status?.type?.state === 'post') {
      return true;
    }
    const rawClock = String(ev.liveClock || ev.statusText || ev.status?.type?.detail || ev.status?.displayClock || ev.time || '').toLowerCase();
    const isPenalOrShootout = Boolean(
      ev.isPenalties ||
      isShootoutMatch(ev) ||
      /p[eê]nalt|shootout|penalties/i.test(rawClock)
    );
    const isBigFourSpClub = getClubDisplayPriority(ev) < 4;
    const isFinal = isFinalMatchForScoreboardLock(ev);
    if (isPenalOrShootout || isBigFourSpClub || isFinal) {
      return false;
    }
    const minNum = parseMinuteNumber(rawClock);
    const isSecondHalf = rawClock.includes('2°t') || rawClock.includes('2t') || rawClock.includes('2º') || ev.status?.period === 2 || (minNum > 45 && !rawClock.includes('1°t'));
    if (isSecondHalf && minNum >= 90) return true;
    if (minNum >= 90) return true;
    return false;
  };

  function normalizeTeamKey(name: string): string {
    return (name || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .trim();
  }

  // Converte um item da Programação de Futebol na TV (cachedTvGuideList) em objeto de partida completo para espelhar no Placar do Início (#mainMatchCard)
  function converterItemTvGuideParaPlacarInicio(g: any): any {
    if (!g) return null;
    const matchId = g.id || `fotmob_${g.rawId || (g.homeName + '_' + g.awayName)}`;
    const existingList = [...placarAndamento, ...placarIntervalo, ...placarAgendados];
    const baseMatch = existingList.find((m: any) =>
      m.id === matchId ||
      (g.rawId && String(m.rawId) === String(g.rawId)) ||
      (normalizeTeamKey(m.competitions?.[0]?.competitors?.[0]?.team?.displayName || '') === normalizeTeamKey(g.homeName) &&
       normalizeTeamKey(m.competitions?.[0]?.competitors?.[1]?.team?.displayName || '') === normalizeTeamKey(g.awayName))
    );

    const combinedDetails: any[] = [];
    if (Array.isArray(g.goals)) {
      g.goals.forEach((gl: any) => {
        combinedDetails.push({
          teamSide: gl.teamSide || 'home',
          isGoal: true,
          player: gl.player || 'Gol',
          minute: gl.minute || ''
        });
      });
    }
    if (Array.isArray(g.yellowCards)) {
      g.yellowCards.forEach((yc: any) => {
        combinedDetails.push({
          teamSide: yc.teamSide || 'home',
          isYellow: true,
          yellowCard: true,
          player: yc.player || 'Cartão Amarelo',
          minute: yc.minute || ''
        });
      });
    }
    if (Array.isArray(g.redCards)) {
      g.redCards.forEach((rc: any) => {
        combinedDetails.push({
          teamSide: rc.teamSide || 'home',
          isRed: true,
          redCard: true,
          player: rc.player || 'Cartão Vermelho',
          minute: rc.minute || ''
        });
      });
    }

    const cachedDet =
      window.matchDetailsCache?.[matchId]?.details ||
      window.matchDetailsCache?.[g.id]?.details ||
      window.matchDetailsCache?.[`fotmob_${g.id}`]?.details ||
      (baseMatch?.id ? window.matchDetailsCache?.[baseMatch.id]?.details : null) ||
      baseMatch?.competitions?.[0]?.details ||
      g.details ||
      [];
    const finalDetails = combinedDetails.length > cachedDet.length ? combinedDetails : cachedDet;

    const isInt = Boolean(g.isIntervalo || g.status === 'INTERVALO');
    const isLv = Boolean(g.isLive || g.status === 'AO VIVO' || isInt);
    const isFin = Boolean(g.isFinished || g.status === 'ENCERRADO' || g.status === 'FIM DE JOGO');
    const stateStr = isFin ? 'post' : (isLv ? 'in' : 'pre');
    const detailStr = isInt ? 'Intervalo' : (isLv ? (g.statusText || 'Ao Vivo') : (isFin ? 'Fim de Jogo' : (g.time || 'Agendado')));

    const hScoreStr = g.homeScore !== null && g.homeScore !== undefined && g.homeScore !== ''
      ? String(g.homeScore)
      : (baseMatch?.competitions?.[0]?.competitors?.[0]?.score ?? '0');
    const aScoreStr = g.awayScore !== null && g.awayScore !== undefined && g.awayScore !== ''
      ? String(g.awayScore)
      : (baseMatch?.competitions?.[0]?.competitors?.[1]?.score ?? '0');

    return {
      ...(baseMatch || {}),
      id: matchId,
      rawId: g.rawId || g.id || baseMatch?.rawId,
      date: g.utcTime || baseMatch?.date || new Date().toISOString(),
      horaInicio: g.time || baseMatch?.horaInicio || '',
      leagueName: g.league || baseMatch?.leagueName || 'Futebol na TV',
      broadcast: g.broadcast || baseMatch?.broadcast || '',
      isWomens: Boolean(g.isWomens ?? baseMatch?.isWomens),
      aggregateStr: g.aggregatedStr || g.aggregateStr || baseMatch?.aggregatedStr || baseMatch?.aggregateStr || '',
      aggregatedStr: g.aggregatedStr || g.aggregateStr || baseMatch?.aggregatedStr || baseMatch?.aggregateStr || '',
      isPenalties: Boolean(g.isPenalties ?? baseMatch?.isPenalties),
      penHomeScore: g.penHomeScore ?? baseMatch?.competitions?.[0]?.shootoutScore?.home ?? null,
      penAwayScore: g.penAwayScore ?? baseMatch?.competitions?.[0]?.shootoutScore?.away ?? null,
      penaltyStr: g.penaltyStr || baseMatch?.penaltyStr || '',
      isFinished: isFin,
      status: {
        ...(baseMatch?.status || {}),
        displayClock: isLv && !isInt ? (g.statusText || baseMatch?.status?.displayClock || '') : '',
        type: {
          id: isInt ? '2' : (isLv ? '1' : '0'),
          state: stateStr,
          detail: detailStr,
          shortDetail: isInt ? 'HT' : detailStr,
          description: isInt ? 'Halftime' : detailStr
        }
      },
      competitions: [{
        competitors: [
          {
            homeAway: 'home',
            team: {
              displayName: g.homeName,
              logo: resolveTeamLogo(g.homeName, g.homeLogo) || getFallbackShieldSvg(g.homeName)
            },
            score: hScoreStr
          },
          {
            homeAway: 'away',
            team: {
              displayName: g.awayName,
              logo: resolveTeamLogo(g.awayName, g.awayLogo) || getFallbackShieldSvg(g.awayName)
            },
            score: aScoreStr
          }
        ],
        details: finalDetails,
        shootoutScore: (g.isPenalties || baseMatch?.isPenalties) ? {
          home: g.penHomeScore ?? baseMatch?.competitions?.[0]?.shootoutScore?.home ?? 0,
          away: g.penAwayScore ?? baseMatch?.competitions?.[0]?.shootoutScore?.away ?? 0
        } : undefined
      }]
    };
  }

  // Prioridade na página inicial e cards: 1º Corinthians, 2º Palmeiras, 3º São Paulo, 4º Santos, depois demais clubes
  function getClubDisplayPriority(matchOrItem: any): number {
    if (!matchOrItem) return 4;
    const comp = matchOrItem.competitions?.[0];
    const hName = comp?.competitors?.find((c: any) => c.homeAway === 'home')?.team?.displayName || matchOrItem.homeName || '';
    const aName = comp?.competitors?.find((c: any) => c.homeAway === 'away')?.team?.displayName || matchOrItem.awayName || '';
    const norm = (s: string) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const h = norm(hName);
    const a = norm(aName);
    const hasClub = (fn: (t: string) => boolean) => fn(h) || fn(a);
    if (hasClub(t => t.includes('corinthians'))) return 0;
    if (hasClub(t => t.includes('palmeiras'))) return 1;
    if (hasClub(t => t === 'sao paulo' || t === 'sao paulo fc' || t.startsWith('sao paulo '))) return 2;
    if (hasClub(t => t === 'santos' || t === 'santos fc' || t === 'santos futebol clube')) return 3;
    return 4;
  }

  // Regra do Usuário: "O PLACAR NO INICIO TEM QUE SER PUXADO DO Programação de Futebol na TV PARA ESPELHAR O QUE ESTA ACONTECENDO LÁ PASSA NO PLACAR DE INICIO FIXO LÁ SE TERMINAR PASSA PARA O PROXIMO. SE FIZER GOL POR O NOME SE FIZER CARTÃO POR."
  function getJogosAtivosHoje(): any[] {
    if (cachedTvGuideList && cachedTvGuideList.length > 0) {
      const parseMins = (it: any): number => {
        if (it.utcTime) {
          try {
            const dt = new Date(it.utcTime);
            if (!isNaN(dt.getTime())) {
              const parts = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt).split(':');
              const m = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
              if (!isNaN(m)) return m;
            }
          } catch {}
        }
        const t = it.time || '';
        if (!t || t === 'AO VIVO') return -1;
        const cl = t.replace(/[^0-9:]/g, '').split(':');
        return cl.length === 2 ? parseInt(cl[0], 10) * 60 + parseInt(cl[1], 10) : 9999;
      };

      const nowForCheck = new Date();
      const spTimeStr = nowForCheck.toLocaleTimeString('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
      const [spH, spM] = spTimeStr.split(':').map(Number);
      const spNowMins = spH * 60 + spM;

      const ativosTv = cachedTvGuideList.filter((g: any) => {
        if (g.isFinished || g.status === 'ENCERRADO' || g.status === 'FIM DE JOGO') return false;
        const isLive = Boolean(g.isLive || g.status === 'AO VIVO' || g.isIntervalo || g.status === 'INTERVALO');
        if (!isLive) {
          const itMins = parseMins(g);
          if (itMins >= 0 && itMins < 9999) {
            let diff = spNowMins - itMins;
            if (diff < -720) diff += 1440;
            if (diff > 115) return false;
          }
        }
        return true;
      });

      if (ativosTv.length > 0) {
        const sortedTv = [...ativosTv].sort((a: any, b: any) => {
          const aLive = a.isLive || a.isIntervalo || a.status === 'AO VIVO' || a.status === 'INTERVALO' ? 0 : 1;
          const bLive = b.isLive || b.isIntervalo || b.status === 'AO VIVO' || b.status === 'INTERVALO' ? 0 : 1;
          if (aLive !== bLive) return aLive - bLive;
          const aPrio = getClubDisplayPriority(a);
          const bPrio = getClubDisplayPriority(b);
          if (aPrio !== bPrio) return aPrio - bPrio;
          const tDiff = parseMins(a) - parseMins(b);
          if (tDiff !== 0) return tDiff;
          const hDiff = String(a.homeName || '').localeCompare(String(b.homeName || ''));
          if (hDiff !== 0) return hDiff;
          return String(a.id || '').localeCompare(String(b.id || ''));
        });
        return sortedTv.map(converterItemTvGuideParaPlacarInicio).filter(Boolean);
      }
    }

    const list = [...placarAndamento, ...placarIntervalo, ...placarAgendados];
    return list.filter(e => {
      if (!isJogoDoDiaAtual(e)) return false;
      if (e.status?.type?.state === 'post' || e.isFinished) return false;
      if (isOver100Minutes(e)) return false;
      return true;
    }).sort((a, b) => {
      const pDiff = getClubDisplayPriority(a) - getClubDisplayPriority(b);
      if (pDiff !== 0) return pDiff;
      return String(a.id || '').localeCompare(String(b.id || ''));
    });
  }

  function atualizarJogoPrincipal(): any {
    const jogosHoje = getJogosAtivosHoje();
    if (jogosHoje.length === 0) {
      window.fixedMainMatchId = null;
      return null;
    }

    const melhorPrioridadeAtivo = jogosHoje.find(m => !isMatchPassadoDe92Minutos(m));

    if (window.fixedMainMatchId) {
      const matchAtual = jogosHoje.find(m => m.id === window.fixedMainMatchId);
      if (matchAtual && !isMatchPassadoDe92Minutos(matchAtual)) {
        // Se existir jogo com prioridade superior (Corinthians -> Palmeiras -> São Paulo -> Santos) no mesmo estado ou ao vivo, prioriza imediatamente
        if (melhorPrioridadeAtivo && melhorPrioridadeAtivo.id !== matchAtual.id) {
          const curPrio = getClubDisplayPriority(matchAtual);
          const bestPrio = getClubDisplayPriority(melhorPrioridadeAtivo);
          if (bestPrio < curPrio || (matchAtual.status?.type?.state === 'pre' && melhorPrioridadeAtivo.status?.type?.state === 'in')) {
            window.fixedMainMatchId = melhorPrioridadeAtivo.id;
            return melhorPrioridadeAtivo;
          }
        }
        return matchAtual;
      }
      window.fixedMainMatchId = null;
    }

    const proximo = melhorPrioridadeAtivo || jogosHoje[0];
    if (proximo) {
      window.fixedMainMatchId = proximo.id;
    }
    return proximo;
  }

  function renderPlacares() {
    const c1 = $('placarAndamento'), cInt = $('placarIntervalo'), c2 = $('placarEncerrados'), c3 = $('placarAgendados');
    const d1 = $('dotsAndamento'), dInt = $('dotsIntervalo'), d2 = $('dotsEncerrados'), d3 = $('dotsAgendados');

    // Regra 8: Fixação estável sem re-ordenar durante cliques para não pular 2,1 2,1 2,1
    if (pinnedAndamentoMatchId && placarAndamento.length > 0) {
      const idx = placarAndamento.findIndex(m => m.id === pinnedAndamentoMatchId);
      if (idx !== -1) {
        indexAndamento = idx;
      } else if (userPinnedAndamentoIndex !== null) {
        indexAndamento = Math.max(0, Math.min(userPinnedAndamentoIndex, placarAndamento.length - 1));
      } else {
        indexAndamento = Math.max(0, Math.min(indexAndamento, placarAndamento.length - 1));
      }
    } else if (userPinnedAndamentoIndex !== null && placarAndamento.length > 0) {
      indexAndamento = Math.max(0, Math.min(userPinnedAndamentoIndex, placarAndamento.length - 1));
    } else if (placarAndamento.length > 0) {
      indexAndamento = Math.max(0, Math.min(indexAndamento, placarAndamento.length - 1));
    }

    if (pinnedIntervaloMatchId && placarIntervalo.length > 0) {
      const idx = placarIntervalo.findIndex(m => m.id === pinnedIntervaloMatchId);
      if (idx !== -1) {
        indexIntervalo = idx;
      } else if (userPinnedIntervaloIndex !== null) {
        indexIntervalo = Math.max(0, Math.min(userPinnedIntervaloIndex, placarIntervalo.length - 1));
      } else {
        indexIntervalo = Math.max(0, Math.min(indexIntervalo, placarIntervalo.length - 1));
      }
    } else if (userPinnedIntervaloIndex !== null && placarIntervalo.length > 0) {
      indexIntervalo = Math.max(0, Math.min(userPinnedIntervaloIndex, placarIntervalo.length - 1));
    } else if (placarIntervalo.length > 0) {
      indexIntervalo = Math.max(0, Math.min(indexIntervalo, placarIntervalo.length - 1));
    }

    if (pinnedAgendadosMatchId && placarAgendados.length > 0) {
      const idx = placarAgendados.findIndex(m => m.id === pinnedAgendadosMatchId);
      if (idx !== -1) {
        indexAgendados = idx;
      } else if (userPinnedAgendadosIndex !== null) {
        indexAgendados = Math.max(0, Math.min(userPinnedAgendadosIndex, placarAgendados.length - 1));
      } else {
        indexAgendados = Math.max(0, Math.min(indexAgendados, placarAgendados.length - 1));
      }
    } else if (userPinnedAgendadosIndex !== null && placarAgendados.length > 0) {
      indexAgendados = Math.max(0, Math.min(userPinnedAgendadosIndex, placarAgendados.length - 1));
    } else if (placarAgendados.length > 0) {
      indexAgendados = Math.max(0, Math.min(indexAgendados, placarAgendados.length - 1));
    }

    if (pinnedEncerradosMatchId && placarEncerrados.length > 0) {
      const idx = placarEncerrados.findIndex(m => m.id === pinnedEncerradosMatchId);
      if (idx !== -1) {
        indexEncerrados = idx;
      } else if (userPinnedEncerradosIndex !== null) {
        indexEncerrados = Math.max(0, Math.min(userPinnedEncerradosIndex, placarEncerrados.length - 1));
      } else {
        indexEncerrados = Math.max(0, Math.min(indexEncerrados, placarEncerrados.length - 1));
      }
    } else if (userPinnedEncerradosIndex !== null && placarEncerrados.length > 0) {
      indexEncerrados = Math.max(0, Math.min(userPinnedEncerradosIndex, placarEncerrados.length - 1));
    } else if (placarEncerrados.length > 0) {
      indexEncerrados = Math.max(0, Math.min(indexEncerrados, placarEncerrados.length - 1));
    }

    // Função de renderização inteligente sem reconstruir DOM desnecessariamente (elimina piscar do cronômetro)
    const renderCardContainer = (container: HTMLElement | null, dotsContainer: HTMLElement | null, list: any[], currentIndex: number, fnName: string, emptyMsg: string, isLiveSection: boolean) => {
      if (!container) return;
      if (list.length === 0) {
        container.innerHTML = `<div style="text-align:center;font-size:12px;color:var(--text-3);padding:10px;">${emptyMsg}</div>`;
        if (dotsContainer) dotsContainer.innerHTML = '';
        return;
      }
      const validIndex = (currentIndex >= 0 && currentIndex < list.length) ? currentIndex : (currentIndex % list.length);
      const match = list[validIndex];
      const existingCard = container.querySelector('.jogo-card') as HTMLElement;
      const currentMatchId = existingCard?.getAttribute('data-match-id');
      const detailsList = match.competitions?.[0]?.details || window.matchDetailsCache?.[match.id]?.details || [];
      const detailsSig = detailsList.map((d: any) => `${d.teamSide}_${d.player}_${d.minute}_${d.isGoal ? 'G' : (d.isRed ? 'R' : 'Y')}`).join('|');
      const isGoalHActive = Boolean((window as any).activeGoalTeamMatches?.[`${match.id}_home`] && (Date.now() - (window as any).activeGoalTeamMatches[`${match.id}_home`] < 10000));
      const isGoalAActive = Boolean((window as any).activeGoalTeamMatches?.[`${match.id}_away`] && (Date.now() - (window as any).activeGoalTeamMatches[`${match.id}_away`] < 10000));
      const stateSig = `${match.id}_${match.status?.type?.state}_${match.competitions?.[0]?.competitors?.[0]?.score}_${match.competitions?.[0]?.competitors?.[1]?.score}_${detailsSig}_${isGoalHActive ? 'GH1' : 'GH0'}_${isGoalAActive ? 'GA1' : 'GA0'}`;
      const currentSig = existingCard?.getAttribute('data-state-sig');

      if (!existingCard || currentMatchId !== match.id || currentSig !== stateSig) {
        container.innerHTML = gerarHtmlDoJogo(match, isLiveSection && validIndex === 0);
        const newCard = container.querySelector('.jogo-card') as HTMLElement;
        if (newCard) newCard.setAttribute('data-state-sig', stateSig);
      } else {
        const placarEl = container.querySelector('.jogo-placar');
        const mandante = match.competitions[0].competitors.find((c: any) => c.homeAway === 'home');
        const visitante = match.competitions[0].competitors.find((c: any) => c.homeAway === 'away');
        if (placarEl && match.status.type.state !== 'pre') {
          const isHFlash = Boolean(
            ((window as any).goalScoreFlashingTimestamps?.[match.id + '_home'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[match.id + '_home'] < 5000)) ||
            ((window as any).goalScoreFlashingTimestamps?.[match.rawId + '_home'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[match.rawId + '_home'] < 5000))
          );
          const isAFlash = Boolean(
            ((window as any).goalScoreFlashingTimestamps?.[match.id + '_away'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[match.id + '_away'] < 5000)) ||
            ((window as any).goalScoreFlashingTimestamps?.[match.rawId + '_away'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[match.rawId + '_away'] < 5000))
          );
          const isSpin = isGoalHActive || isGoalAActive || isHFlash || isAFlash;
          const ballCenter = `<span class="placar-ball ${isSpin ? 'spinning-ball' : ''}" style="width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; vertical-align:middle; margin:0 4px;"><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Soccer%20Ball.png" alt="⚽" style="width:20px; height:20px; object-fit:contain; filter:drop-shadow(0 2px 5px rgba(0,0,0,0.28));" /></span>`;
          placarEl.innerHTML = `<span class="${isHFlash ? 'score-goal-flashing' : ''}" style="color:${isHFlash ? '#ff1744' : '#000000'} !important;">${mandante.score}</span> ${ballCenter} <span class="${isAFlash ? 'score-goal-flashing' : ''}" style="color:${isAFlash ? '#ff1744' : '#000000'} !important;">${visitante.score}</span>`;
        }
      }

      if (dotsContainer) {
        const dotsHtml = gerarPontosPaginacao(list.length, validIndex, fnName);
        if (dotsContainer.innerHTML !== dotsHtml) {
          dotsContainer.innerHTML = dotsHtml;
        }
      }
    };

    renderCardContainer(c1, d1, placarAndamento, indexAndamento, 'setIndexAndamento', 'Nenhum jogo em andamento.', true);
    renderCardContainer(cInt, dInt, placarIntervalo, indexIntervalo, 'setIndexIntervalo', 'Nenhum jogo no intervalo.', false);
    renderCardContainer(c3, d3, placarAgendados, indexAgendados, 'setIndexAgendados', 'Sem próximos jogos agendados para hoje.', false);
    renderCardContainer(c2, d2, placarEncerrados, indexEncerrados, 'setIndexEncerrados', 'Sem jogos encerrados hoje.', false);

    const card = $('mainMatchCard');
    if (card) {
      if (cachedTvGuideList && cachedTvGuideList.length > 0) {
        renderTvGuideCards(cachedTvGuideList);
      } else {
        const match = atualizarJogoPrincipal();
        if (match) {
          const hScore = parseInt(match.competitions?.[0]?.competitors?.[0]?.score || '0', 10);
          const aScore = parseInt(match.competitions?.[0]?.competitors?.[1]?.score || '0', 10);
          const rawGid = match.rawId || String(match.id).replace(/^fotmob_/, '').replace(/^365_/, '');
          const cachedEntry = window.matchDetailsCache?.[match.id];
          const recentlyChecked = cachedEntry?.timestamp && (Date.now() - cachedEntry.timestamp < 25000);
          if ((hScore > 0 || aScore > 0 || match.status?.type?.state === 'in') && !recentlyChecked && rawGid && (String(rawGid).startsWith('goal_') || /^\d+$/.test(String(rawGid)))) {
            fetchFotmobMatchDetails(rawGid, match.id, false, {
              home: match.competitions?.[0]?.competitors?.[0]?.team?.displayName || '',
              away: match.competitions?.[0]?.competitors?.[1]?.team?.displayName || '',
              slug: match.goalSlug || '',
              buildId: match.goalBuildId || ''
            });
          }
          card.setAttribute('data-home-mode', 'soccer');
          card.innerHTML = gerarHtmlDoJogo(match, true);
        } else {
          const canShowNba = shouldShowNbaOnHome({
            hasCompletedInitialSoccerFetch,
            hasLiveSoccer: hasLiveSoccerNow(),
            hasNbaOrNflGames: (espnNbaGamesList.length + espnNflGamesList.length) > 0
          });
          if (canShowNba) {
            const nbaNflHtml = buildNbaNflHomeBoardHtml(lastProximoFutebolParaHome);
            if (nbaNflHtml) {
              card.setAttribute('data-home-mode', 'nba-nfl');
              card.removeAttribute('data-main-tv-sig');
              card.innerHTML = nbaNflHtml;
            } else {
              card.setAttribute('data-home-mode', 'empty-soccer');
            }
          } else {
            card.setAttribute('data-home-mode', 'empty-soccer');
          }
        }
      }
    }
  }

  function getBroadcastChannelForLeague(league: string, home: string, away: string): string {
    const l = (league || '').toLowerCase();
    const h = (home || '').toLowerCase();
    const a = (away || '').toLowerCase();

    if ((h.includes('all boys') && a.includes('godoy')) || (h.includes('godoy') && a.includes('all boys'))) {
      return '';
    }
    if ((h.includes('novorizontino') && a.includes('ponte preta')) || (h.includes('ponte preta') && a.includes('novorizontino'))) {
      return '';
    }
    if ((h.includes('flamengo') && a.includes('fluminense')) || (h.includes('palmeiras') && a.includes('corinthians'))) {
      return 'Premiere • Rede Globo';
    }
    if (h.includes('grêmio') && a.includes('internacional')) {
      return 'Premiere • Rede Globo';
    }
    if (h.includes('bahia') && a.includes('mirassol')) {
      return 'Premiere';
    }
    if (l.includes('brasileir') && (l.includes('série a') || !l.includes('série'))) {
      return 'Premiere • SporTV • Rede Globo';
    }
    if (l.includes('libertadores') || l.includes('sul-americana')) {
      return 'ESPN • Disney+ • Paramount+';
    }
    if (l.includes('champions')) {
      return 'TNT • Max';
    }
    if (l.includes('premier league') || l.includes('laliga') || (l.includes('serie a') && l.includes('itália'))) {
      return 'ESPN • Disney+';
    }
    // Quando não houver canal oficial confirmado para a partida, retorna vazio para omitir "Onde Assistir"
    return '';
  }

  function atualizarCardPrincipalUnico() {
    if (cachedTvGuideList && cachedTvGuideList.length > 0) {
      renderTvGuideCards(cachedTvGuideList);
    } else {
      renderPlacares();
    }
  }

  function renderFotmobTvGuide(tvGuide: any[]) {
    const container = $('fotmobTvGuideContainer');
    if (!container || !Array.isArray(tvGuide)) return;
    cachedTvGuideList = tvGuide;
    if (tvGuide.length > 0) {
      hasCompletedInitialSoccerFetch = true;
    }
    verificarFutebolNaTvAlertaLetreiro();

    const rawSearch = (($('searchFutebol') as HTMLInputElement)?.value || '').trim();
    if (rawSearch) {
      atualizarCardPrincipalUnico();
      window.filterFutebol();
      return;
    }

    renderTvGuideCards(tvGuide);
  }

  (window as any).activeCommentaryMatchId = null;

  window.toggleAudioComentario = (matchId: string, homeName: string, awayName: string, ev?: Event) => {
    if (ev) {
      ev.stopPropagation();
      ev.preventDefault();
    }
    const cAudio = $('futebolComentarioAudio') as HTMLAudioElement;
    const bar = $('futebolComentarioPlayerBar');
    const title = $('comentarioMatchTitle');
    const icon = $('iconToggleComentario');
    if (!cAudio) return;

    if ((window as any).activeCommentaryMatchId === String(matchId) && !cAudio.paused) {
      cAudio.pause();
      (window as any).activeCommentaryMatchId = null;
      if (bar) bar.style.display = 'none';
      if (cachedTvGuideList) renderTvGuideCards(cachedTvGuideList);
      return;
    }

    // Pausa a rádio principal para o áudio de narração/comentários sair com clareza
    const rAudio = getActiveAudio();
    if (rAudio && !rAudio.paused) {
      rAudio.pause();
      const rPlayIcon = $('playerIcon');
      if (rPlayIcon) rPlayIcon.className = 'fa-solid fa-play';
    }

    (window as any).activeCommentaryMatchId = String(matchId);
    // Transmissão oficial de narração e comentários em áudio
    cAudio.src = 'https://files.catbox.moe/1qe4w3.mp3';
    cAudio.currentTime = 0;
    cAudio.volume = 1.0;
    cAudio.play().catch(() => {});

    if (title) title.innerText = `${homeName} x ${awayName}`;
    if (icon) icon.className = 'fa-solid fa-pause';
    if (bar) bar.style.display = 'flex';

    if (cachedTvGuideList) renderTvGuideCards(cachedTvGuideList);
    // IMPORTANTE: NÃO dispara nenhuma notificação! Apenas reproduz o áudio na barra dedicada.
  };

  window.togglePlayPauseComentarioAudio = () => {
    const cAudio = $('futebolComentarioAudio') as HTMLAudioElement;
    const icon = $('iconToggleComentario');
    if (!cAudio) return;
    if (cAudio.paused) {
      cAudio.play().catch(() => {});
      if (icon) icon.className = 'fa-solid fa-pause';
    } else {
      cAudio.pause();
      if (icon) icon.className = 'fa-solid fa-play';
    }
    if (cachedTvGuideList) renderTvGuideCards(cachedTvGuideList);
  };

  window.fecharComentariosAudio = () => {
    const cAudio = $('futebolComentarioAudio') as HTMLAudioElement;
    const bar = $('futebolComentarioPlayerBar');
    if (cAudio) {
      cAudio.pause();
      cAudio.currentTime = 0;
    }
    (window as any).activeCommentaryMatchId = null;
    if (bar) bar.style.display = 'none';
    if (cachedTvGuideList) renderTvGuideCards(cachedTvGuideList);
  };

  (window as any).testarGolTvScoreboard = () => {
    const tvMatch = (cachedTvGuideList && cachedTvGuideList.length > 0) ? cachedTvGuideList[0] : null;
    const homeName = tvMatch ? tvMatch.homeName : 'Flamengo';
    const awayName = tvMatch ? tvMatch.awayName : 'Corinthians';
    const hLogo = tvMatch ? wrapCrestUrl(tvMatch.homeLogo) : resolveTeamLogo('Flamengo');
    const aLogo = tvMatch ? wrapCrestUrl(tvMatch.awayLogo) : resolveTeamLogo('Corinthians');
    const homeScore = tvMatch && tvMatch.homeScore !== null ? tvMatch.homeScore + 1 : 1;
    const awayScore = tvMatch && tvMatch.awayScore !== null ? tvMatch.awayScore : 0;
    const league = tvMatch ? tvMatch.league : 'Brasileirão Série A';

    dispararNotificacaoGol({
      isTest: true,
      homeName,
      awayName,
      logoH: hLogo,
      logoA: aLogo,
      homeScore,
      awayScore,
      oldHomeScore: homeScore - 1,
      oldAwayScore: awayScore,
      isHomeGoal: true,
      scorer: 'Pedro',
      minute: "1°T 34'",
      liga: league,
      isWomens: false
    });
  };

  // Regra do Usuário: "no placar do inicio o time que fizer gol o numero do time que fez gol fica piscando 5 segundos e depois para."
  (window as any).testarPiscarGolPlacar = (isHome: boolean = true) => {
    const mainMatch = atualizarJogoPrincipal() || (placarAndamento[0] || placarAgendados[0] || (cachedTvGuideList && cachedTvGuideList[0]));
    if (!mainMatch) return;
    const side = isHome ? 'home' : 'away';
    if (!(window as any).goalScoreFlashingTimestamps) (window as any).goalScoreFlashingTimestamps = {};
    const nowTime = Date.now();
    const mId = String(mainMatch.id || 'main');
    (window as any).goalScoreFlashingTimestamps[`${mId}_${side}`] = nowTime;
    if (mainMatch.rawId) (window as any).goalScoreFlashingTimestamps[`${mainMatch.rawId}_${side}`] = nowTime;
    renderPlacares();
    setTimeout(() => {
      if ((window as any).goalScoreFlashingTimestamps) {
        delete (window as any).goalScoreFlashingTimestamps[`${mId}_${side}`];
        if (mainMatch.rawId) delete (window as any).goalScoreFlashingTimestamps[`${mainMatch.rawId}_${side}`];
      }
      renderPlacares();
    }, 5000);
  };

  function renderTvGuideCards(items: any[]) {
    const container = $('fotmobTvGuideContainer');
    const mainCardInicio = $('mainMatchCard');
    if (!container && !mainCardInicio) return;

    const badgeData = $('futebolTvBadgeData');
    if (badgeData) {
      try {
        const d = new Date();
        const dateStr = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
        badgeData.innerText = `JOGOS DE HOJE • ${dateStr}`;
      } catch {}
    }

    const parseMinutes = (it: any): number => {
      if (it.utcTime) {
        try {
          const dt = new Date(it.utcTime);
          if (!isNaN(dt.getTime())) {
            const parts = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt).split(':');
            const m = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
            if (!isNaN(m)) return m;
          }
        } catch {}
      }
      const t = it.time || '';
      if (!t || t === 'AO VIVO') return -1;
      const clean = t.replace(/[^0-9:]/g, '');
      const p = clean.split(':');
      if (p.length === 2) {
        const h = parseInt(p[0], 10);
        const m = parseInt(p[1], 10);
        if (!isNaN(h) && !isNaN(m)) return h * 60 + m;
      }
      return 9999;
    };

    // Regra do Usuário: "no menu futebol na tv ponha jogos que estao em andamento e jogo que vai começar daqui a 2 horas sempre duas hora nao quero mais tudo isso que tem Programação de Futebol na TV"
    const nowForCheck = new Date();
    const spTimeStr = nowForCheck.toLocaleTimeString('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
    const [spH, spM] = spTimeStr.split(':').map(Number);
    const spNowMins = spH * 60 + spM;

    const isIrMatchEntry = (it: any): boolean => {
      if (!it) return false;
      if (it.isCancelled || it.status?.cancelled) return true;
      const fields = [
        it.liveClock,
        it.status,
        it.statusText,
        it.status?.liveTime?.short,
        it.status?.liveTime?.long,
        it.status?.reason?.short,
        it.status?.type?.shortDetail,
        it.status?.type?.detail,
        it.status?.displayClock
      ].map((v) => String(v || '').trim()).filter(Boolean);
      return fields.some((f) =>
        /^ir$/i.test(f) ||
        /\bir\b/i.test(f) ||
        /interrompid|interrupted|abandonad|abandoned|cancelad|cancelled|adiad|postponed|suspens/i.test(f)
      );
    };

    const activeItems = (items || []).filter(it => {
      if (isIrMatchEntry(it)) return false;
      if (it.isFinished || it.status === 'ENCERRADO' || it.status === 'FIM DE JOGO') return false;

      // Exclui placares com gols marcados que já foram consultados e continuam sem nome do jogador que fez o gol
      const cachedDet = window.matchDetailsCache?.[it.id] || window.matchDetailsCache?.[`fotmob_${it.id}`];
      const knownDets = cachedDet?.details || it.details || [];
      const confirmedGoalCount = knownDets.filter((d: any) => d && d.isGoal && !d.isAnulado && !d.isAnalisando && isValidPlayerName(cleanScorerPlayerNameOnly(String(d.player || '')))).length;
      const detailsChecked = Boolean(it.detailsFetched || cachedDet?.detailsFetched);
      const hasRecentGoalGrace = Boolean(
        ((window as any).goalTeamTimestamps?.[`${it.id}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`${it.id}_home`] < 35000)) ||
        ((window as any).goalTeamTimestamps?.[`${it.id}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`${it.id}_away`] < 35000))
      );
      if (!shouldKeepMatchWithScorers({
        homeScore: Number(it.homeScore) || 0,
        awayScore: Number(it.awayScore) || 0,
        confirmedGoalScorersCount: confirmedGoalCount,
        hasDetailsFetched: detailsChecked,
        isRecentLiveGoal: hasRecentGoalGrace
      })) {
        return false;
      }

      const isLive = Boolean(it.isLive || it.status === 'AO VIVO' || it.isIntervalo || it.status === 'in');
      if (isLive) return true;

      const itMins = parseMinutes(it);
      if (itMins >= 0 && itMins < 9999) {
        let diffToStart = itMins - spNowMins;
        if (diffToStart < -720) diffToStart += 1440;
        if (diffToStart > 720) diffToStart -= 1440;

        // Jogo que vai começar daqui a até 2 horas (sempre até 120 minutos):
        if (diffToStart > 0 && diffToStart <= 120) {
          return true;
        }

        // Jogo que começou recentemente e está em andamento (até 115 min):
        if (diffToStart <= 0 && diffToStart >= -115) {
          return true;
        }
      }
      return false;
    });

    // Se não houver partidas ao vivo ou nas próximas 2 horas, busca o próximo jogo do dia para o card informativo
    let proximoJogoDoDia: any = null;
    let minutosAteProximo = Infinity;
    for (const it of (items || [])) {
      if (isIrMatchEntry(it)) continue;
      if (it.isFinished || it.status === 'ENCERRADO' || it.status === 'FIM DE JOGO') continue;
      const itMins = parseMinutes(it);
      if (itMins >= 0 && itMins < 9999) {
        let diff = itMins - spNowMins;
        if (diff < -720) diff += 1440;
        if (diff > 0 && diff < minutosAteProximo) {
          minutosAteProximo = diff;
          proximoJogoDoDia = it;
        }
      }
    }

    const emptyHtml = proximoJogoDoDia ? `
      <div style="grid-column: 1 / -1; max-width: 680px; margin: 0 auto; width: 100%; background: rgba(0,39,118,0.04); border: 1.5px solid rgba(0,39,118,0.18); border-radius: 20px; padding: 28px 20px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.04);">
        <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(0,156,59,0.12); color: var(--green); font-size: 11px; font-weight: 900; padding: 4px 14px; border-radius: 99px; text-transform: uppercase; margin-bottom: 12px; letter-spacing: 0.5px;">
          <span>⚽ PRÓXIMO JOGO PROGRAMADO</span>
        </div>
        <h4 style="font-size: 20px; font-weight: 900; color: var(--blue-deep); margin: 0 0 8px 0;">
          ${proximoJogoDoDia.homeName} vs ${proximoJogoDoDia.awayName}
        </h4>
        <div style="font-size: 15px; font-weight: 800; color: var(--green); margin-bottom: 6px;">
          Horário: ${proximoJogoDoDia.time || 'Em breve'} ${minutosAteProximo < 1440 ? `(começa em aprox. ${Math.floor(minutosAteProximo / 60)}h ${minutosAteProximo % 60}min)` : ''}
        </div>
        ${proximoJogoDoDia.channels ? `<div style="font-size: 12.5px; font-weight: 700; color: var(--text-2); margin-top: 4px;">Onde Assistir: <strong>${proximoJogoDoDia.channels}</strong></div>` : ''}
        <p style="font-size: 12.5px; font-weight: 600; color: var(--text-3); margin: 14px auto 0 auto; max-width: 480px; line-height: 1.5;">
          No momento não há partidas em andamento ou iniciando nas próximas 2 horas. A lista atualizará automaticamente assim que a próxima partida entrar na janela de 2 horas.
        </p>
      </div>
    ` : `
      <div style="grid-column: 1 / -1; text-align: center; padding: 48px 20px; color: var(--text-2); background: rgba(0,39,118,0.03); border-radius: 18px; border: 1.5px dashed rgba(0,39,118,0.15);">
        <i class="fa-solid fa-futbol" style="font-size: 38px; margin-bottom: 14px; color: var(--blue); opacity: 0.7;"></i>
        <h4 style="font-size: 17px; font-weight: 800; color: var(--blue-deep); margin-bottom: 6px;">Nenhum Jogo ao Vivo ou nas Próximas 2 Horas</h4>
        <p style="font-size: 14px; font-weight: 600; color: var(--text-3); margin: 0; max-width: 500px; margin: 0 auto; line-height: 1.5;">Não há jogos em andamento ou agendados para as próximas 2 horas. Fique conectado na transmissão!</p>
      </div>
    `;

    if (!items || items === cachedTvGuideList) {
      lastProximoFutebolParaHome = proximoJogoDoDia || null;
    }

    if (!activeItems || activeItems.length === 0) {
      if (container) container.innerHTML = emptyHtml;
      if (mainCardInicio && (!items || items === cachedTvGuideList)) {
        const fallbackLiveSoccer = placarAndamento.length > 0 ? atualizarJogoPrincipal() : null;
        if (fallbackLiveSoccer) {
          mainCardInicio.setAttribute('data-home-mode', 'soccer');
          mainCardInicio.removeAttribute('data-main-tv-sig');
          mainCardInicio.innerHTML = gerarHtmlDoJogo(fallbackLiveSoccer, true);
        } else {
          const canShowNba = shouldShowNbaOnHome({
            hasCompletedInitialSoccerFetch,
            hasLiveSoccer: hasLiveSoccerNow(),
            hasNbaOrNflGames: (espnNbaGamesList.length + espnNflGamesList.length) > 0
          });
          const nbaNflHtml = canShowNba ? buildNbaNflHomeBoardHtml(proximoJogoDoDia) : '';
          if (nbaNflHtml) {
            mainCardInicio.setAttribute('data-home-mode', 'nba-nfl');
            mainCardInicio.removeAttribute('data-main-tv-sig');
            mainCardInicio.innerHTML = nbaNflHtml;
          } else {
            mainCardInicio.setAttribute('data-home-mode', 'empty-soccer');
            mainCardInicio.removeAttribute('data-main-tv-sig');
            mainCardInicio.innerHTML = emptyHtml;
          }
        }
      }
      return;
    }

    // Ao vivo no topo; prioridade de clubes e ordem determinística estável para nenhum time ficar pulando
    const sortedItems = [...activeItems].sort((a, b) => {
      const aLive = Boolean(a.isLive || a.status === 'AO VIVO' || a.isIntervalo);
      const bLive = Boolean(b.isLive || b.status === 'AO VIVO' || b.isIntervalo);
      if (aLive && !bLive) return -1;
      if (!aLive && bLive) return 1;

      const aPrio = getClubDisplayPriority(a);
      const bPrio = getClubDisplayPriority(b);
      if (aPrio !== bPrio) return aPrio - bPrio;

      const tDiff = parseMinutes(a) - parseMinutes(b);
      if (tDiff !== 0) return tDiff;

      const hDiff = String(a.homeName || '').localeCompare(String(b.homeName || ''));
      if (hDiff !== 0) return hDiff;

      return String(a.id || '').localeCompare(String(b.id || ''));
    });

    // Deduplicação estrita: "se tiver jogo repetido pode excluir e deixar apenas um"
    const seenMatchKeys = new Set<string>();
    const deduplicatedItems: any[] = [];
    for (const it of sortedItems) {
      if (it.utcTime) {
        try {
          const dt = new Date(it.utcTime);
          if (!isNaN(dt.getTime())) {
            it.time = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
          }
        } catch {}
      }
      const normTeamKeyStr = (name: string) => normalizeTeamName(String(name || ''))
        .replace(/[’‘`ʼ]/g, "'")
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]/g, '');
      const normH = normTeamKeyStr(it.homeName || '');
      const normA = normTeamKeyStr(it.awayName || '');
      const keyPair = [normH, normA].sort().join('_vs_');
      const rawId = String(it.id || it.rawId || '');

      if (rawId && seenMatchKeys.has(`id_${rawId}`)) continue;
      if (keyPair && seenMatchKeys.has(`teams_${keyPair}`)) continue;

      if (rawId) seenMatchKeys.add(`id_${rawId}`);
      if (keyPair) seenMatchKeys.add(`teams_${keyPair}`);
      deduplicatedItems.push(it);
    }

    const cardsHtmlList = deduplicatedItems.map((item, idx) => {
      const normKeyItem = (name: string) => normalizeTeamName(String(name || ''))
        .replace(/[’‘`ʼ]/g, "'")
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]/g, '');
      const normItemH = normKeyItem(item.homeName || '');
      const normItemA = normKeyItem(item.awayName || '');

      // Busca partida correspondente nos arrays gerais (por ID ou nomes dos times) para sincronizar placar, agregado, pênaltis e detalhes
      const allKnownMatches = [
        placarAndamento,
        placarIntervalo,
        placarEncerrados,
        placarAgendados,
        (window as any).todasAsPartidasParaBusca || []
      ].flat();

      const matchFound = allKnownMatches.find((m: any) => {
        if (!m) return false;
        if (m.id === item.id || m.rawId === item.id || m.id === `fotmob_${item.id}`) return true;
        const comp = m.competitions?.[0];
        const cH = comp?.competitors?.find((c: any) => c.homeAway === 'home');
        const cA = comp?.competitors?.find((c: any) => c.homeAway === 'away');
        if (cH && cA) {
          const nH = normKeyItem(cH.team?.displayName || '');
          const nA = normKeyItem(cA.team?.displayName || '');
          const exactPair = nH === normItemH && nA === normItemA;
          const longMatchPair = Math.min(nH.length, normItemH.length) >= 6 && Math.min(nA.length, normItemA.length) >= 6 &&
            (nH.includes(normItemH) || normItemH.includes(nH)) &&
            (nA.includes(normItemA) || normItemA.includes(nA));
          if (nH && nA && (exactPair || longMatchPair)) return true;
        }
        return false;
      });

      const cacheEntry = window.matchDetailsCache?.[item.id] || window.matchDetailsCache?.[`fotmob_${item.id}`] || (matchFound?.id ? window.matchDetailsCache?.[matchFound.id] : null);
      const rawMatchDets = matchFound?.competitions?.[0]?.details || cacheEntry?.details || item.details || [];
      const normVarH = (item.homeName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const normVarA = (item.awayName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const runtimeVarDets = [
        ...((window as any).varCancelledGoalsByMatch?.[item.id] || []),
        ...((window as any).varCancelledGoalsByMatch?.[`fotmob_${item.id}`] || []),
        ...((window as any).varCancelledGoalsByMatch?.[`${normVarH}_vs_${normVarA}`] || [])
      ];
      const matchDets = [...rawMatchDets, ...runtimeVarDets];

      const rawHomeGoals = matchDets.filter((d: any) => d.isGoal && !d.isAnulado && d.teamSide === 'home');
      const rawAwayGoals = matchDets.filter((d: any) => d.isGoal && !d.isAnulado && d.teamSide === 'away');
      const rawHomeAnulados = matchDets.filter((d: any) => d.isAnulado && d.teamSide === 'home');
      const rawAwayAnulados = matchDets.filter((d: any) => d.isAnulado && d.teamSide === 'away');
      const rawHomeCards = matchDets.filter((d: any) => (d.isYellow || d.isRed) && d.teamSide === 'home');
      const rawAwayCards = matchDets.filter((d: any) => (d.isYellow || d.isRed) && d.teamSide === 'away');

      const homeEvents: any[] = [];
      const awayEvents: any[] = [];

      rawHomeGoals.forEach((g: any) => {
        const isOwn = Boolean(g.isOwnGoal || g.ownGoal || /\((?:og|gc|c|contra|own\s*goal)\)/i.test(String(g.player || '')));
        const pName = formatarNomeJogadorComContra(cleanScorerPlayerNameOnly(g.player), isOwn);
        if (isValidPlayerName(pName)) {
          const rawM = String(g.minute || '').replace(/'/g, '').trim();
          const mText = rawM ? formatarMinutosComPeriodo(rawM) : '';
          const existingGoal = homeEvents.find(ev => ev.isGoal && !ev.isAnulado && ev.playerName.toLowerCase() === pName.toLowerCase());
          if (existingGoal) {
            existingGoal.count = (existingGoal.count || 1) + 1;
            existingGoal.icon = '⚽'.repeat(existingGoal.count);
            if (mText) {
              existingGoal.minute = existingGoal.minute ? `${existingGoal.minute}, ${mText}` : mText;
            }
          } else {
            homeEvents.push({
              playerName: pName,
              minute: mText,
              isGoal: true,
              isOwnGoal: isOwn,
              count: 1,
              icon: '⚽'
            });
          }
        }
      });

      rawHomeAnulados.forEach((v: any) => {
        const pName = formatarNomeJogadorComContra(cleanScorerPlayerNameOnly(v.player || 'Jogador'), false) || 'Jogador';
        const rawM = String(v.minute || '').replace(/'/g, '').trim();
        const fmtMin = rawM ? formatarMinutosComPeriodo(rawM) : '';
        if (!homeEvents.some(ev => ev.isAnulado && ev.playerName.toLowerCase() === pName.toLowerCase() && ev.minute === fmtMin)) {
          homeEvents.push({
            playerName: pName,
            minute: fmtMin,
            isAnulado: true,
            icon: '✖'
          });
        }
      });

      rawHomeCards.forEach((c: any) => {
        const pName = formatarNomeJogadorComContra(cleanScorerPlayerNameOnly(c.player), false);
        if (isValidPlayerName(pName)) {
          const rawM = String(c.minute || '').replace(/'/g, '').trim();
          const mText = rawM ? formatarMinutosComPeriodo(rawM) : '';
          homeEvents.push({
            playerName: pName,
            minute: mText,
            isCard: true,
            isRed: Boolean(c.isRed),
            icon: c.isRed ? '🟥' : '🟨'
          });
        }
      });

      rawAwayGoals.forEach((g: any) => {
        const isOwn = Boolean(g.isOwnGoal || g.ownGoal || /\((?:og|gc|c|contra|own\s*goal)\)/i.test(String(g.player || '')));
        const pName = formatarNomeJogadorComContra(cleanScorerPlayerNameOnly(g.player), isOwn);
        if (isValidPlayerName(pName)) {
          const rawM = String(g.minute || '').replace(/'/g, '').trim();
          const mText = rawM ? formatarMinutosComPeriodo(rawM) : '';
          const existingGoal = awayEvents.find(ev => ev.isGoal && !ev.isAnulado && ev.playerName.toLowerCase() === pName.toLowerCase());
          if (existingGoal) {
            existingGoal.count = (existingGoal.count || 1) + 1;
            existingGoal.icon = '⚽'.repeat(existingGoal.count);
            if (mText) {
              existingGoal.minute = existingGoal.minute ? `${existingGoal.minute}, ${mText}` : mText;
            }
          } else {
            awayEvents.push({
              playerName: pName,
              minute: mText,
              isGoal: true,
              isOwnGoal: isOwn,
              count: 1,
              icon: '⚽'
            });
          }
        }
      });

      rawAwayAnulados.forEach((v: any) => {
        const pName = formatarNomeJogadorComContra(cleanScorerPlayerNameOnly(v.player || 'Jogador'), false) || 'Jogador';
        const rawM = String(v.minute || '').replace(/'/g, '').trim();
        const fmtMin = rawM ? formatarMinutosComPeriodo(rawM) : '';
        if (!awayEvents.some(ev => ev.isAnulado && ev.playerName.toLowerCase() === pName.toLowerCase() && ev.minute === fmtMin)) {
          awayEvents.push({
            playerName: pName,
            minute: fmtMin,
            isAnulado: true,
            icon: '✖'
          });
        }
      });

      rawAwayCards.forEach((c: any) => {
        const pName = formatarNomeJogadorComContra(cleanScorerPlayerNameOnly(c.player), false);
        if (isValidPlayerName(pName)) {
          const rawM = String(c.minute || '').replace(/'/g, '').trim();
          const mText = rawM ? formatarMinutosComPeriodo(rawM) : '';
          awayEvents.push({
            playerName: pName,
            minute: mText,
            isCard: true,
            isRed: Boolean(c.isRed),
            icon: c.isRed ? '🟥' : '🟨'
          });
        }
      });

      const anyCacheEntry = cacheEntry as any;
      const rawClockProbe = String(item.liveClock || matchFound?.status?.displayClock || anyCacheEntry?.liveClock || '').trim().toLowerCase();
      const clockSaysFinished = Boolean(
        rawClockProbe && /(encerrad|fim de jogo|^fim$|^ft$|^aet$|^ap$|finalizad)/i.test(rawClockProbe)
      );
      const isFinished = Boolean(
        item.isFinished ||
        item.status === 'ENCERRADO' ||
        matchFound?.status?.type?.state === 'post' ||
        anyCacheEntry?.isFinished ||
        clockSaysFinished
      );
      const isIntervalo = !isFinished && Boolean(item.isIntervalo || (item.liveClock && item.liveClock.toLowerCase().includes('int')) || matchFound?.status?.type?.detail?.toLowerCase()?.includes('intervalo'));
      const isLive = !isFinished && Boolean(item.isLive || item.status === 'AO VIVO' || matchFound?.status?.type?.state === 'in' || anyCacheEntry?.isLive || item.isPenalties || (matchFound && isShootoutMatch(matchFound)));

      const compH = matchFound?.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'home');
      const compA = matchFound?.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'away');

      const parsedMatchH = compH?.score !== undefined && compH?.score !== null && compH?.score !== '' ? parseInt(String(compH.score), 10) : null;
      const parsedMatchA = compA?.score !== undefined && compA?.score !== null && compA?.score !== '' ? parseInt(String(compA.score), 10) : null;
      const cachedScoreH = anyCacheEntry?.homeScore !== undefined && anyCacheEntry?.homeScore !== null ? parseInt(String(anyCacheEntry.homeScore), 10) : null;
      const cachedScoreA = anyCacheEntry?.awayScore !== undefined && anyCacheEntry?.awayScore !== null ? parseInt(String(anyCacheEntry.awayScore), 10) : null;

      const bestMatchH = parsedMatchH !== null && !isNaN(parsedMatchH) ? parsedMatchH : (cachedScoreH !== null && !isNaN(cachedScoreH) ? cachedScoreH : null);
      const bestMatchA = parsedMatchA !== null && !isNaN(parsedMatchA) ? parsedMatchA : (cachedScoreA !== null && !isNaN(cachedScoreA) ? cachedScoreA : null);

      const hScore = (bestMatchH !== null && (item.homeScore === null || item.homeScore === undefined || (Number(item.homeScore) === 0 && bestMatchH > 0)))
        ? bestMatchH
        : (item.homeScore !== null && item.homeScore !== undefined
          ? item.homeScore
          : (bestMatchH !== null ? bestMatchH : (isLive || isFinished || isIntervalo ? 0 : null)));
      const aScore = (bestMatchA !== null && (item.awayScore === null || item.awayScore === undefined || (Number(item.awayScore) === 0 && bestMatchA > 0)))
        ? bestMatchA
        : (item.awayScore !== null && item.awayScore !== undefined
          ? item.awayScore
          : (bestMatchA !== null ? bestMatchA : (isLive || isFinished || isIntervalo ? 0 : null)));

      const countHomeEventsGoalsNow = homeEvents.reduce((sum, ev) => sum + (ev.isGoal && !ev.isAnulado && !ev.isAnalisando ? (ev.count || 1) : 0), 0);
      const countAwayEventsGoalsNow = awayEvents.reduce((sum, ev) => sum + (ev.isGoal && !ev.isAnulado && !ev.isAnalisando ? (ev.count || 1) : 0), 0);
      const totalGoalsInMatch = (Number(hScore) || 0) + (Number(aScore) || 0);
      const missingScorersInCard = totalGoalsInMatch > (countHomeEventsGoalsNow + countAwayEventsGoalsNow);

      // Prioridade máxima para buscar os nomes dos jogadores quando há gol ou partida ao vivo/encerrada
      if ((isLive || isIntervalo || isFinished || totalGoalsInMatch > 0) && (missingScorersInCard || rawMatchDets.length === 0) && (item.id || matchFound?.rawId)) {
        const rId = item.id || matchFound?.rawId;
        const evId = matchFound?.id || `fotmob_${rId}`;
        fetchFotmobMatchDetails(rId, evId, missingScorersInCard, {
          home: item.homeName || '',
          away: item.awayName || ''
        });
      }

      // Regra do Usuário: "nos placares de jogos da tv nao pedi para por checando em gol que ainda nao saiu apenas quando o time fizer gol e ainda nao tiver o nome do jogador ai sim voce poe checando quando souber o nome do jogador que fez o gol ai voce tira checando e poe o nome dele."
      const countHomeEventsGoals = homeEvents.reduce((sum, ev) => sum + (ev.isGoal && !ev.isAnulado && !ev.isAnalisando ? (ev.count || 1) : 0), 0);
      const countAwayEventsGoals = awayEvents.reduce((sum, ev) => sum + (ev.isGoal && !ev.isAnulado && !ev.isAnalisando ? (ev.count || 1) : 0), 0);
      const numHScore = typeof hScore === 'number' ? hScore : parseInt(String(hScore || 0), 10);
      const numAScore = typeof aScore === 'number' ? aScore : parseInt(String(aScore || 0), 10);

      const hasRecentTvGoalH = Boolean(
        ((window as any).goalTeamTimestamps?.[`${item.id}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`${item.id}_home`] < 35000)) ||
        ((window as any).goalTeamTimestamps?.[`fotmob_${item.id}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`fotmob_${item.id}_home`] < 35000))
      );
      const hasRecentTvGoalA = Boolean(
        ((window as any).goalTeamTimestamps?.[`${item.id}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`${item.id}_away`] < 35000)) ||
        ((window as any).goalTeamTimestamps?.[`fotmob_${item.id}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`fotmob_${item.id}_away`] < 35000))
      );

      // Apenas exibe 'Checando' durante a checagem imediata de um gol recém-marcado ao vivo
      if (isLive && hasRecentTvGoalH && !isNaN(numHScore) && numHScore > countHomeEventsGoals) {
        for (let i = 0; i < (numHScore - countHomeEventsGoals); i++) {
          homeEvents.push({
            playerName: 'Checando',
            minute: '',
            isGoal: true,
            isAnalisando: true,
            count: 1,
            icon: '⚽'
          });
        }
      }

      if (isLive && hasRecentTvGoalA && !isNaN(numAScore) && numAScore > countAwayEventsGoals) {
        for (let i = 0; i < (numAScore - countAwayEventsGoals); i++) {
          awayEvents.push({
            playerName: 'Checando',
            minute: '',
            isGoal: true,
            isAnalisando: true,
            count: 1,
            icon: '⚽'
          });
        }
      }

      // Resultado Agregado (em pequeno)
      const aggregatedStr = item.aggregatedStr || matchFound?.aggregatedStr || anyCacheEntry?.aggregatedStr || '';

      // Disputa de Pênaltis (vai acrescentando sem notificar no Placar da TV)
      const isPenalties = Boolean(
        item.isPenalties ||
        (matchFound && isShootoutMatch(matchFound)) ||
        anyCacheEntry?.isPenalties ||
        (item.penHomeScore !== null && item.penHomeScore !== undefined) ||
        (anyCacheEntry?.penHomeScore !== null && anyCacheEntry?.penHomeScore !== undefined)
      );
      const penH = anyCacheEntry?.penHomeScore ?? item.penHomeScore ?? compH?.shootoutScore ?? matchFound?.competitions?.[0]?.shootoutScore?.home ?? null;
      const penA = anyCacheEntry?.penAwayScore ?? item.penAwayScore ?? compA?.shootoutScore ?? matchFound?.competitions?.[0]?.shootoutScore?.away ?? null;

      // Regra: Hora faltando 15 minutos e faltando 5 minutos
      let tempoRestanteTexto = '';
      let isFaltando5 = false;
      let isFaltando15 = false;

      if (!isLive && !isFinished && !isIntervalo && item.time) {
        const cleanT = item.time.replace(/[^0-9:]/g, '');
        const p = cleanT.split(':');
        if (p.length === 2) {
          const matchMins = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
          const nowMins = getSaoPauloNowMinutes();
          let diff = matchMins - nowMins;
          if (diff < -720) diff += 1440;

          if (diff > 0 && diff <= 15) {
            if (diff === 1) {
              isFaltando5 = true;
              tempoRestanteTexto = 'Faltando 1 minuto';
            } else if (diff <= 5) {
              isFaltando5 = true;
              tempoRestanteTexto = `Faltando ${diff} minutos`;
            } else {
              isFaltando15 = true;
              tempoRestanteTexto = `Faltando ${diff} minutos`;
            }
          } else if (diff === 0) {
            isFaltando5 = true;
            tempoRestanteTexto = 'Começa agora!';
          }
        }
      }

      // Sempre exibe o placar numérico quando disponível ou em andamento (nunca esconde placar de time!)
      const hasNumericScore = hScore !== null && aScore !== null && !isNaN(Number(hScore)) && !isNaN(Number(aScore));

      const isHomeGoalRecent = Boolean(
        ((window as any).activeGoalTeamMatches?.[item.id + '_home'] && (Date.now() - (window as any).activeGoalTeamMatches[item.id + '_home'] < 10000)) ||
        ((window as any).activeGoalTeamMatches?.['fotmob_' + item.id + '_home'] && (Date.now() - (window as any).activeGoalTeamMatches['fotmob_' + item.id + '_home'] < 10000)) ||
        ((window as any).goalTeamTimestamps?.[item.id + '_home'] && (Date.now() - (window as any).goalTeamTimestamps[item.id + '_home'] < 10000))
      );
      const isAwayGoalRecent = Boolean(
        ((window as any).activeGoalTeamMatches?.[item.id + '_away'] && (Date.now() - (window as any).activeGoalTeamMatches[item.id + '_away'] < 10000)) ||
        ((window as any).activeGoalTeamMatches?.['fotmob_' + item.id + '_away'] && (Date.now() - (window as any).activeGoalTeamMatches['fotmob_' + item.id + '_away'] < 10000)) ||
        ((window as any).goalTeamTimestamps?.[item.id + '_away'] && (Date.now() - (window as any).goalTeamTimestamps[item.id + '_away'] < 10000))
      );
      const isHomeScoreFlashing = Boolean(
        ((window as any).goalScoreFlashingTimestamps?.[item.id + '_home'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[item.id + '_home'] < 5000)) ||
        ((window as any).goalScoreFlashingTimestamps?.['fotmob_' + item.id + '_home'] && (Date.now() - (window as any).goalScoreFlashingTimestamps['fotmob_' + item.id + '_home'] < 5000)) ||
        ((window as any).goalScoreFlashingTimestamps?.[item.rawId + '_home'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[item.rawId + '_home'] < 5000))
      );
      const isAwayScoreFlashing = Boolean(
        ((window as any).goalScoreFlashingTimestamps?.[item.id + '_away'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[item.id + '_away'] < 5000)) ||
        ((window as any).goalScoreFlashingTimestamps?.['fotmob_' + item.id + '_away'] && (Date.now() - (window as any).goalScoreFlashingTimestamps['fotmob_' + item.id + '_away'] < 5000)) ||
        ((window as any).goalScoreFlashingTimestamps?.[item.rawId + '_away'] && (Date.now() - (window as any).goalScoreFlashingTimestamps[item.rawId + '_away'] < 5000))
      );
      const isSpinningBall = Boolean(isHomeGoalRecent || isAwayGoalRecent || item.isSpinningBall || (isLive && ((hScore || 0) > 0 || (aScore || 0) > 0) && item.lastGoalTimestamp && (Date.now() - item.lastGoalTimestamp < 45000)) || window.goalTimeout);

      const hLogoCard = resolveTeamLogo(item.homeName, item.homeLogo) || getFallbackShieldSvg(item.homeName);
      const aLogoCard = resolveTeamLogo(item.awayName, item.awayLogo) || getFallbackShieldSvg(item.awayName);
      const hNameEsc = escapeDailyHtml(item.homeName || '');
      const aNameEsc = escapeDailyHtml(item.awayName || '');
      const cardLeagueLogo = wrapCrestUrl(item.leagueLogo || matchFound?.leagueLogo || '');

      return `
        <div class="tv-guide-card" data-match-id="${item.id}" style="background:#ffffff; border:1.5px solid rgba(0,39,118,0.1); border-radius:20px; padding:22px 18px; box-shadow:0 6px 22px rgba(0,0,0,0.06); display:flex; flex-direction:column; gap:16px; position:relative; overflow:hidden; min-height:260px; width:100%; transition:transform 0.2s, box-shadow 0.2s;">
          
          <!-- TOPO CENTRALIZADO: imagem do campeonato no centro, nome do campeonato e hora -->
          <div class="league-center-header" style="border-bottom:1px solid rgba(0,39,118,0.08); padding-bottom:10px; margin-bottom:0;">
            ${cardLeagueLogo ? `<img src="${escapeDailyHtml(cardLeagueLogo)}" alt="${escapeDailyHtml(item.league || '')}" class="league-center-logo" onerror="this.style.display='none'" />` : ''}
            <span class="league-title-highlight">
              ${item.league}
            </span>
            ${!tempoRestanteTexto ? `
              <span style="font-size:12px; font-weight:900; background:rgba(0,156,59,0.1); color:var(--green); padding:3px 14px; border-radius:99px; letter-spacing:0.5px; display:inline-block; margin-top:2px;">
                ÀS ${item.time}
              </span>
            ` : ''}
          </div>

          <!-- CENTRO: Escudos e nomes adaptados responsivamente, placar no centro -->
          <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:10px; width:100%;">
            
            <!-- TIME MANDANTE (Escudo com nome centralizado embaixo, adaptado para caber nomes longos sem cortar) -->
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-start; text-align:center; flex:1 1 0; min-width:80px;">
              <div style="width:52px; height:52px; display:flex; align-items:center; justify-content:center; margin-bottom:8px; border-radius:12px; background:rgba(0,0,0,0.02); padding:4px;">
                <img src="${hLogoCard}" alt="${hNameEsc}" data-team="${hNameEsc}" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" style="max-width:46px; max-height:46px; object-fit:contain;" />
              </div>
              <span style="font-size:clamp(12px, 3.4vw, 14px); font-weight:800; color:var(--blue-deep); line-height:1.25; white-space:normal; overflow-wrap:normal; word-break:normal; hyphens:none; width:100%; display:block; text-align:center;">
                ${item.homeName}
              </span>
            </div>

            <!-- NO CENTRO O PLACAR (com a bolinha 3D no meio onde fica o - do placar, girando quando for sair gol) -->
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center; flex:1; padding-top:6px;">
              <div style="display:flex; align-items:center; justify-content:center; gap:8px;">
                <span class="${isHomeScoreFlashing ? 'score-goal-flashing' : ''}" style="font-size:27px; font-weight:900; color:${isHomeScoreFlashing ? '#ff1744' : 'var(--blue-deep)'}; min-width:24px; text-align:center; font-family:'Sora',sans-serif;">
                  ${hasNumericScore ? hScore : (isLive || isIntervalo || isFinished ? '0' : '0')}
                </span>
                <span class="placar-ball ${isSpinningBall ? 'spinning-ball' : ''}" style="width:24px; height:24px; display:inline-flex; align-items:center; justify-content:center; user-select:none;">
                  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Soccer%20Ball.png" alt="⚽" style="width:22px; height:22px; object-fit:contain; filter:drop-shadow(0 2px 5px rgba(0,0,0,0.28));" />
                </span>
                <span class="${isAwayScoreFlashing ? 'score-goal-flashing' : ''}" style="font-size:27px; font-weight:900; color:${isAwayScoreFlashing ? '#ff1744' : 'var(--blue-deep)'}; min-width:24px; text-align:center; font-family:'Sora',sans-serif;">
                  ${hasNumericScore ? aScore : (isLive || isIntervalo || isFinished ? '0' : '0')}
                </span>
              </div>

              ${aggregatedStr ? `
                <div style="font-size:10px; font-weight:800; color:var(--text-3); margin-top:2px; letter-spacing:0.3px; background:rgba(0,39,118,0.05); padding:1px 8px; border-radius:6px;">
                  Agr: ${aggregatedStr}
                </div>
              ` : ''}

              ${isPenalties ? `
                <div style="font-size:11px; font-weight:900; color:#7c3aed; margin-top:3px; letter-spacing:0.4px; background:rgba(124,58,237,0.1); padding:2px 9px; border-radius:6px;">
                  Pên: ${penH ?? 0} - ${penA ?? 0}
                </div>
              ` : ''}

              <!-- STATUS -->
              <div style="margin-top:6px;">
                ${isPenalties ? `
                  <span style="background:#7c3aed; color:#ffffff; font-size:10.5px; font-weight:900; padding:3px 12px; border-radius:99px; text-transform:uppercase; letter-spacing:0.6px; display:inline-block;">
                    PÊNALTIS
                  </span>
                ` : isIntervalo ? `
                  <span style="background:#ff8f00; color:#ffffff; font-size:11px; font-weight:900; padding:3px 14px; border-radius:99px; text-transform:uppercase; letter-spacing:0.8px; display:inline-block; box-shadow:0 2px 6px rgba(255,143,0,0.3);">
                    INTERVALO
                  </span>
                ` : isFinished ? `
                  <span style="background:#dc2626; color:#ffffff; font-size:10.5px; font-weight:900; padding:3px 12px; border-radius:99px; text-transform:uppercase; letter-spacing:0.6px; display:inline-block;">
                    ENCERRADO
                  </span>
                ` : (isLive ? (() => {
                  const rawClock = String(item.liveClock || matchFound?.status?.displayClock || anyCacheEntry?.liveClock || '').trim();
                  let displayPeriodClock = '1°T • Ao Vivo';
                  if (rawClock) {
                    const cleanClock = rawClock.replace(/[()]/g, '').trim();
                    const lcClock = cleanClock.toLowerCase();
                    if (lcClock.includes('intervalo') || lcClock === 'int' || lcClock === 'ht') {
                      displayPeriodClock = 'INTERVALO';
                    } else if (lcClock.includes('pênalt') || lcClock.includes('penalt')) {
                      displayPeriodClock = 'PÊNALTIS';
                    } else if (lcClock.includes('encerrad') || lcClock === 'fim' || lcClock === 'ft') {
                      displayPeriodClock = 'ENCERRADO';
                    } else if (lcClock.includes('1°t') || lcClock.includes('2°t') || lcClock.includes('prorr')) {
                      displayPeriodClock = cleanClock;
                    } else {
                      const numMatch = cleanClock.match(/(\d+)['\s]?/);
                      if (numMatch) {
                        const minVal = parseInt(numMatch[1], 10);
                        if (minVal <= 45) {
                          displayPeriodClock = `1°T • ${minVal}'`;
                        } else {
                          displayPeriodClock = `2°T • ${minVal}'`;
                        }
                      } else {
                        displayPeriodClock = cleanClock;
                      }
                    }
                  }
                  return `
                    <span style="background:rgba(0,156,59,0.12); color:var(--green); font-size:10px; font-weight:900; padding:2px 10px; border-radius:99px; text-transform:uppercase; letter-spacing:0.5px; display:inline-flex; align-items:center; gap:4px;">
                      <span style="width:6px; height:6px; border-radius:50%; background:var(--green); display:inline-block;"></span> ${displayPeriodClock}
                    </span>
                  `;
                })() : (tempoRestanteTexto ? `
                  <span style="background:${isFaltando5 ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)'}; color:${isFaltando5 ? '#dc2626' : '#b45309'}; font-size:10.5px; font-weight:900; padding:2px 10px; border-radius:99px; text-transform:uppercase; letter-spacing:0.5px; display:inline-flex; align-items:center; gap:4px;">
                    <span style="width:6px; height:6px; border-radius:50%; background:${isFaltando5 ? '#dc2626' : '#b45309'}; display:inline-block;"></span> ${tempoRestanteTexto}
                  </span>
                ` : `
                  <span style="background:rgba(0,39,118,0.06); color:var(--blue-deep); font-size:10.5px; font-weight:800; padding:2px 10px; border-radius:99px;">
                    A Começar
                  </span>
                `))}
              </div>
            </div>

            <!-- TIME VISITANTE (Escudo com nome centralizado embaixo, adaptado para caber nomes longos) -->
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:flex-start; text-align:center; flex:1 1 0; min-width:80px;">
              <div style="width:52px; height:52px; display:flex; align-items:center; justify-content:center; margin-bottom:8px; border-radius:12px; background:rgba(0,0,0,0.02); padding:4px;">
                <img src="${aLogoCard}" alt="${aNameEsc}" data-team="${aNameEsc}" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')" style="max-width:46px; max-height:46px; object-fit:contain;" />
              </div>
              <span style="font-size:clamp(12px, 3.4vw, 14px); font-weight:800; color:var(--blue-deep); line-height:1.25; white-space:normal; overflow-wrap:normal; word-break:normal; hyphens:none; width:100%; display:block; text-align:center;">
                ${item.awayName}
              </span>
            </div>

          </div>

          <!-- EMBAIXO: Gols (⚽), Cartões (🟨/🟥) e Gol Anulado pelo VAR (✖ VAR anulou) com nomes reduzidos e compactos -->
          ${(homeEvents.length > 0 || awayEvents.length > 0) ? `
            <div style="display:flex; justify-content:space-between; gap:12px; border-top:1px solid rgba(0,39,118,0.06); padding-top:10px; font-size:9.5px; line-height:1.25;">
              <!-- Mandante -->
              <div style="display:flex; flex-direction:column; gap:3px; flex:1; align-items:flex-start; min-width:0;">
                ${homeEvents.map(ev => ev.isAnulado ? `
                  <div style="display:inline-flex; align-items:center; gap:3px; font-weight:800; color:#dc2626; background:rgba(220,38,38,0.08); padding:1.5px 6px; border-radius:5px; border:1px solid rgba(220,38,38,0.25); font-size:9px; max-width:100%;">
                    <span style="color:#ff1744; font-weight:900; font-size:10px; flex-shrink:0;">✖</span>
                    <span style="color:#ff1744; font-weight:900;">VAR anulou${ev.playerName && ev.playerName !== 'Jogador' && ev.playerName !== 'VAR anulou' ? `: ${escapeDailyHtml(ev.playerName)}` : ''}</span>${ev.minute ? ` <strong style="color:#dc2626; font-weight:900; margin-left:2px;">${ev.minute}</strong>` : ''}
                  </div>
                ` : (ev.isAnalisando || ev.playerName.toLowerCase().includes('analisando') || ev.playerName.toLowerCase().includes('checando') ? `
                  <div style="display:inline-flex; align-items:center; gap:3px; font-weight:900; color:#b45309; background:rgba(245,158,11,0.12); padding:1.5px 6px; border-radius:5px; border:1px solid rgba(245,158,11,0.35); text-transform:uppercase; font-size:9px;">
                    <span style="font-size:10px; flex-shrink:0;">⚽</span>
                    <span>Checando</span>
                  </div>
                ` : `
                  <div style="display:inline-flex; align-items:center; gap:3px; font-weight:700; color:${ev.isCard ? (ev.isRed ? '#dc2626' : '#d97706') : (ev.isOwnGoal ? '#dc2626' : 'var(--green)')}; font-size:9.5px; max-width:100%; text-align:left;">
                    <span style="font-size:10px; flex-shrink:0;">${ev.icon}</span>
                    <span style="font-size:9.5px;">${formatarNomeJogadorComContra(ev.playerName, ev.isOwnGoal).replace(/(\(contra\))/gi, '<span class="own-goal-red">$1</span>')}${ev.minute ? ` <strong style="font-size:9px; font-weight:900; color:var(--blue-deep); margin-left:2.5px;">${formatarMinutosComPeriodo(ev.minute)}</strong>` : ''}</span>
                  </div>
                `)).join('')}
              </div>

              <!-- Visitante -->
              <div style="display:flex; flex-direction:column; gap:3px; flex:1; align-items:flex-end; text-align:right; min-width:0;">
                ${awayEvents.map(ev => ev.isAnulado ? `
                  <div style="display:inline-flex; align-items:center; justify-content:flex-end; gap:3px; font-weight:800; color:#dc2626; background:rgba(220,38,38,0.08); padding:1.5px 6px; border-radius:5px; border:1px solid rgba(220,38,38,0.25); font-size:9px; max-width:100%;">
                    <span style="color:#ff1744; font-weight:900; font-size:10px; flex-shrink:0;">✖</span>
                    <span style="color:#ff1744; font-weight:900;">VAR anulou${ev.playerName && ev.playerName !== 'Jogador' && ev.playerName !== 'VAR anulou' ? `: ${escapeDailyHtml(ev.playerName)}` : ''}</span>${ev.minute ? ` <strong style="color:#dc2626; font-weight:900; margin-left:2px;">${formatarMinutosComPeriodo(ev.minute)}</strong>` : ''}
                  </div>
                ` : (ev.isAnalisando || ev.playerName.toLowerCase().includes('analisando') || ev.playerName.toLowerCase().includes('checando') ? `
                  <div style="display:inline-flex; align-items:center; justify-content:flex-end; gap:3px; font-weight:900; color:#b45309; background:rgba(245,158,11,0.12); padding:1.5px 6px; border-radius:5px; border:1px solid rgba(245,158,11,0.35); text-transform:uppercase; font-size:9px;">
                    <span>Checando</span>
                    <span style="font-size:10px; flex-shrink:0;">⚽</span>
                  </div>
                ` : `
                  <div style="display:inline-flex; align-items:center; justify-content:flex-end; gap:3px; font-weight:700; color:${ev.isCard ? (ev.isRed ? '#dc2626' : '#d97706') : (ev.isOwnGoal ? '#dc2626' : 'var(--green)')}; font-size:9.5px; max-width:100%; text-align:right;">
                    <span style="font-size:10px; flex-shrink:0;">${ev.icon}</span>
                    <span style="font-size:9.5px;">${formatarNomeJogadorComContra(ev.playerName, ev.isOwnGoal).replace(/(\(contra\))/gi, '<span class="own-goal-red">$1</span>')}${ev.minute ? ` <strong style="font-size:9px; font-weight:900; color:var(--blue-deep); margin-left:2.5px;">${formatarMinutosComPeriodo(ev.minute)}</strong>` : ''}</span>
                  </div>
                `)).join('')}
              </div>
            </div>
          ` : ''}

        </div>
      `;
    });

    const getItemDetailsSigCount = (it: any): number => {
      if (!it) return 0;
      const rawId = String(it.rawId || it.id || '').replace(/^fotmob_/, '').replace(/^365_/, '');
      const detA = window.matchDetailsCache?.[it.id]?.details?.length || 0;
      const detB = rawId ? (window.matchDetailsCache?.[`fotmob_${rawId}`]?.details?.length || window.matchDetailsCache?.[rawId]?.details?.length || 0) : 0;
      const normVarH = (it.homeName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const normVarA = (it.awayName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
      const varLen =
        ((window as any).varCancelledGoalsByMatch?.[it.id]?.length || 0) +
        (rawId ? ((window as any).varCancelledGoalsByMatch?.[`fotmob_${rawId}`]?.length || 0) : 0) +
        ((window as any).varCancelledGoalsByMatch?.[`${normVarH}_vs_${normVarA}`]?.length || 0);
      return detA + detB + varLen;
    };

    if (container) {
      const nextGridHtml = cardsHtmlList.join('');
      const gridSig = `${spNowMins}|` + deduplicatedItems.map((it) => `${it.id}:${it.homeScore ?? ''}:${it.awayScore ?? ''}:${it.liveClock || ''}:${it.status || ''}:${getItemDetailsSigCount(it)}`).join('|');
      if (container.getAttribute('data-tv-sig') !== gridSig) {
        container.setAttribute('data-tv-sig', gridSig);
        container.innerHTML = nextGridHtml;
      }
    }

    // Regra do Usuário: trava o jogo principal (#mainMatchCard) no ID atual até encerrar ou passar de 92', sem pular de um time para outro
    if (cardsHtmlList.length > 0 && (!items || items === cachedTvGuideList)) {
      let chosenCardIdx = -1;
      const fixedIdRaw = window.fixedMainMatchId ? String(window.fixedMainMatchId).replace(/^fotmob_/, '') : '';

      const firstEligibleIdx = deduplicatedItems.findIndex((it) => !isMatchPassadoDe92Minutos(it) && !it.isFinished && it.status !== 'ENCERRADO');

      if (fixedIdRaw) {
        const lockedIdx = deduplicatedItems.findIndex((it) => String(it.id || '').replace(/^fotmob_/, '') === fixedIdRaw);
        if (lockedIdx >= 0 && !isMatchPassadoDe92Minutos(deduplicatedItems[lockedIdx]) && !deduplicatedItems[lockedIdx].isFinished && deduplicatedItems[lockedIdx].status !== 'ENCERRADO') {
          chosenCardIdx = lockedIdx;
          if (firstEligibleIdx >= 0 && firstEligibleIdx !== lockedIdx) {
            const curPrio = getClubDisplayPriority(deduplicatedItems[lockedIdx]);
            const bestPrio = getClubDisplayPriority(deduplicatedItems[firstEligibleIdx]);
            if (bestPrio < curPrio && bestPrio < 4) {
              chosenCardIdx = firstEligibleIdx;
            }
          }
        }
      }

      if (chosenCardIdx < 0) {
        chosenCardIdx = firstEligibleIdx >= 0 ? firstEligibleIdx : 0;
      }

      const activeMatchItem = deduplicatedItems[chosenCardIdx] || deduplicatedItems[0];
      const activeCardHtml = cardsHtmlList[chosenCardIdx] || cardsHtmlList[0];

      if (activeMatchItem) {
        const isGoalId = String(activeMatchItem.id || '').startsWith('goal_');
        window.fixedMainMatchId = isGoalId
          ? String(activeMatchItem.id)
          : `fotmob_${String(activeMatchItem.id || '').replace(/^fotmob_/, '')}`;
        const rawGid = String(activeMatchItem.rawId || activeMatchItem.id || '').replace(/^fotmob_/, '').replace(/^365_/, '');
        const evId = isGoalId ? String(activeMatchItem.id) : `fotmob_${rawGid}`;
        const cachedEntry = window.matchDetailsCache?.[evId] || window.matchDetailsCache?.[rawGid];
        const hasZeroDetails = !cachedEntry?.details || cachedEntry.details.length === 0;
        const ttlWindow = hasZeroDetails ? 7000 : 22000;
        const recentlyChecked = cachedEntry?.timestamp && (Date.now() - cachedEntry.timestamp < ttlWindow);
        if ((activeMatchItem.isLive || activeMatchItem.status === 'AO VIVO' || (activeMatchItem.homeScore || 0) > 0 || (activeMatchItem.awayScore || 0) > 0) && !recentlyChecked && rawGid && (String(rawGid).startsWith('goal_') || /^\d+$/.test(rawGid))) {
          fetchFotmobMatchDetails(rawGid, evId, hasZeroDetails, {
            home: activeMatchItem.homeName || '',
            away: activeMatchItem.awayName || '',
            slug: activeMatchItem.goalSlug || '',
            buildId: activeMatchItem.goalBuildId || ''
          });
        }
      }
      if (mainCardInicio && activeMatchItem) {
        const mainSig = `${spNowMins}:${activeMatchItem.id}:${activeMatchItem.homeScore ?? ''}:${activeMatchItem.awayScore ?? ''}:${activeMatchItem.liveClock || ''}:${activeMatchItem.status || ''}:${getItemDetailsSigCount(activeMatchItem)}`;
        mainCardInicio.setAttribute('data-home-mode', 'soccer');
        if (mainCardInicio.getAttribute('data-main-tv-sig') !== mainSig) {
          mainCardInicio.setAttribute('data-main-tv-sig', mainSig);
          mainCardInicio.innerHTML = activeCardHtml;
        }
      }
      try {
        localStorage.setItem('last_known_tv_main_card_html', activeCardHtml);
        localStorage.setItem('last_known_tv_main_card_date', getSaoPauloDateKey());
      } catch {}
    }
  }

  const inFlightMatchDetails = new Set<string>();
  let renderPlacaresDebounceTimer: any = null;

  function scheduleRenderPlacares() {
    if (renderPlacaresDebounceTimer) return;
    renderPlacaresDebounceTimer = setTimeout(() => {
      renderPlacaresDebounceTimer = null;
      renderPlacares();
    }, 180);
  }

  async function fetchFotmobMatchDetails(
    rawId: any,
    eventId: string,
    forceRefresh: boolean = false,
    teamHint?: { home?: string; away?: string; slug?: string; buildId?: string }
  ) {
    if (!rawId || !eventId) return;
    if (!forceRefresh && inFlightMatchDetails.has(eventId)) return;

    if (!window.matchDetailsCache) window.matchDetailsCache = {};
    const existingCache = window.matchDetailsCache[eventId];
    const existingEmpty = !existingCache?.details || existingCache.details.length === 0;
    const minCooldown = existingEmpty ? 8000 : 15000;
    if (existingCache?.timestamp && Date.now() - existingCache.timestamp < minCooldown && !forceRefresh) {
      return;
    }
    if (forceRefresh && existingCache?.timestamp && Date.now() - existingCache.timestamp < 5000) {
      return;
    }

    inFlightMatchDetails.add(eventId);
    window.matchDetailsCache[eventId] = {
      ...(existingCache || {}),
      details: existingCache?.details || [],
      timestamp: Date.now()
    };

    try {
      const hintQuery = (teamHint?.home && teamHint?.away)
        ? `&home=${encodeURIComponent(teamHint.home)}&away=${encodeURIComponent(teamHint.away)}`
        : '';
      const slugQuery = teamHint?.slug ? `&slug=${encodeURIComponent(teamHint.slug)}` : '';
      const buildQuery = teamHint?.buildId ? `&buildId=${encodeURIComponent(teamHint.buildId)}` : '';
      const isGoalMatch = String(rawId).startsWith('goal_') || String(eventId).startsWith('goal_');
      let data: any = null;
      try {
        const endpointUrl = isGoalMatch
          ? `/api/goal/matchDetails?matchId=${encodeURIComponent(String(rawId))}${hintQuery}${slugQuery}${buildQuery}`
          : `/api/fotmob/matchDetails?matchId=${rawId}${forceRefresh ? '&force=1' : ''}${hintQuery}`;
        const res = await fetch(endpointUrl);
        if (res.ok && (res.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
          data = await res.json();
        }
      } catch {}

      if (!data && /^\d+$/.test(String(rawId))) {
        try {
          const r365 = await fetch(`https://webws.365scores.com/web/game/?appTypeId=5&langId=31&gameId=${encodeURIComponent(String(rawId))}`);
          if (r365.ok) {
            const gJson: any = await r365.json();
            const g = gJson?.game || gJson;
            if (g && Array.isArray(g.events)) {
              const mappedEvents = g.events.map((ev: any) => {
                const isHome = Number(ev.competitorId) === Number(g.homeCompetitor?.id);
                const tId = Number(ev.eventType?.id || 0);
                const tName = String(ev.eventType?.name || '').toLowerCase();
                const isGoal = tId === 1 || tName.includes('gol') || tName.includes('goal');
                const isYellow = tId === 2 || tName.includes('amarelo') || tName.includes('yellow');
                const isRed = tId === 3 || tName.includes('vermelho') || tName.includes('red');
                const isOwn = tName.includes('contra') || tName.includes('own');
                if (!isGoal && !isYellow && !isRed) return null;
                return {
                  type: isGoal ? (isOwn ? 'OwnGoal' : 'Goal') : 'Card',
                  cardType: isRed ? 'red' : 'yellow',
                  timeStr: String(ev.gameTimeDisplay || ev.gameTime || 1),
                  nameStr: String(ev.playerName || 'Jogador'),
                  isHome,
                  ownGoal: isOwn
                };
              }).filter(Boolean);
              data = {
                header: {
                  teams: [
                    { score: g.homeCompetitor?.score, penScore: g.homeCompetitor?.penaltyScore },
                    { score: g.awayCompetitor?.score, penScore: g.awayCompetitor?.penaltyScore }
                  ],
                  status: {
                    finished: g.statusGroup === 4,
                    ongoing: g.statusGroup === 3,
                    liveTime: { short: g.gameTimeDisplay ? `${g.gameTimeDisplay}'` : '' }
                  }
                },
                content: { matchFacts: { events: { events: mappedEvents } } }
              };
            }
          }
        } catch {}
      }

      if (!data) return;
      const details: any[] = [];
      const timelineEvents: any[] = [];

      const rawEvents = data.content?.matchFacts?.events?.events;
      const hasTimelineEvents = Array.isArray(rawEvents) && rawEvents.length > 0;

      if (hasTimelineEvents) {
        rawEvents.forEach((ev: any) => {
          const timeStr = String(ev.timeStr || ev.time || 1);
          const minNum = parseMinuteNumber(timeStr);
          const evTypeLower = String(ev.type || '').toLowerCase();
          const varTextLower = String(ev.varDecision || ev.text || ev.type || '').toLowerCase();
          const isDisallowedVar = Boolean(
            ev.isDisallowed ||
            ev.disallowed ||
            evTypeLower === 'var' ||
            evTypeLower.includes('disallow') ||
            varTextLower.includes('disallow') ||
            varTextLower.includes('anulado') ||
            varTextLower.includes('no goal') ||
            varTextLower.includes('cancelled')
          );

          if (isDisallowedVar) {
            const rawPlayerName = ev.nameStr || ev.player?.name || 'Jogador';
            const basePlayerName = String(rawPlayerName).replace(/\s*\((?:og|gc|c|contra|own\s*goal)\)/gi, '').trim();
            timelineEvents.push({
              type: 'Var',
              timeStr,
              minNum,
              playerName: basePlayerName,
              isAnulado: true,
              isHome: Boolean(ev.isHome),
              teamSide: ev.isHome ? 'home' : 'away',
              text: `✖ VAR anulou: ${basePlayerName} (${timeStr}')`
            });
            details.push({
              teamSide: ev.isHome ? 'home' : 'away',
              isAnulado: true,
              player: basePlayerName,
              minute: `${timeStr}'`,
              minNum
            });
          } else if (ev.type === 'Goal' || ev.type === 'OwnGoal' || ev.ownGoal) {
            const rawPlayerName = ev.nameStr || ev.player?.name || 'Jogador';
            const isOwnGoal = Boolean(
              ev.ownGoal ||
              ev.isOwnGoal ||
              ev.type === 'OwnGoal' ||
              /\((?:og|gc|c|contra|own\s*goal)\)/i.test(String(rawPlayerName)) ||
              /\((?:og|gc|c|contra|own\s*goal)\)/i.test(String(ev.overloadTimeStr || ''))
            );
            const basePlayerName = String(rawPlayerName).replace(/\s*\((?:og|gc|c|contra|own\s*goal)\)/gi, '').trim();
            const playerName = isOwnGoal ? `${basePlayerName} (contra)` : basePlayerName;
            const scoreStr = Array.isArray(ev.newScore) ? `(${ev.newScore[0]} - ${ev.newScore[1]})` : '';
            timelineEvents.push({
              type: 'Goal',
              timeStr,
              minNum,
              playerName,
              isOwnGoal,
              scoreStr,
              isHome: Boolean(ev.isHome),
              teamSide: ev.isHome ? 'home' : 'away',
              text: `Gol. ${playerName} ${scoreStr}`
            });
            details.push({
              teamSide: ev.isHome ? 'home' : 'away',
              isGoal: true,
              isOwnGoal,
              ownGoal: isOwnGoal,
              player: playerName,
              minute: `${timeStr}'`,
              minNum
            });
          } else if (ev.type === 'Substitution') {
            const playerIn = ev.swap?.[0]?.name || ev.newPlayer || 'Jogador';
            const playerOut = ev.swap?.[1]?.name || ev.oldPlayer || 'Jogador';
            timelineEvents.push({
              type: 'Substitution',
              timeStr,
              minNum,
              playerIn,
              playerOut,
              isHome: Boolean(ev.isHome),
              teamSide: ev.isHome ? 'home' : 'away',
              text: `Substituição: ${playerIn} Ativado. / ${playerOut} Desativado.`
            });
          } else if (ev.type === 'Card') {
            const isRed = ev.card === 'Red' || ev.cardType === 'red';
            const playerName = ev.nameStr || ev.player?.name || 'Jogador';
            timelineEvents.push({
              type: 'Card',
              cardType: isRed ? 'red' : 'yellow',
              timeStr,
              minNum,
              playerName,
              isHome: Boolean(ev.isHome),
              teamSide: ev.isHome ? 'home' : 'away',
              text: `${isRed ? 'Cartão Vermelho' : 'Cartão Amarelo'}: ${playerName}`
            });
            details.push({
              teamSide: ev.isHome ? 'home' : 'away',
              [isRed ? 'isRed' : 'isYellow']: true,
              player: playerName,
              minute: `${timeStr}'`,
              minNum
            });
          } else if (ev.type === 'Half') {
            const hScore = ev.homeScore ?? 0;
            const aScore = ev.awayScore ?? 0;
            timelineEvents.push({
              type: 'Half',
              timeStr,
              minNum,
              score: `INT ${hScore} - ${aScore}`,
              text: `INT ${hScore} - ${aScore}`
            });
          }
        });
      } else {
        // Fallback apenas se não houver matchFacts.events
        const homeGoals = data.header?.events?.homeTeamGoals || {};
        const awayGoals = data.header?.events?.awayTeamGoals || {};
        Object.values(homeGoals).forEach((arr: any) => {
          if (Array.isArray(arr)) {
            arr.forEach(g => {
              const minStr = `${g.timeStr || g.time || 1}'`;
              const rawName = g.nameStr || g.player?.name || 'Gol';
              const isOwnGoal = Boolean(
                g.ownGoal ||
                g.isOwnGoal ||
                /\((?:og|gc|c|contra|own\s*goal)\)/i.test(String(rawName))
              );
              const baseName = String(rawName).replace(/\s*\((?:og|gc|c|contra|own\s*goal)\)/gi, '').trim();
              details.push({
                teamSide: 'home',
                isGoal: true,
                isOwnGoal,
                ownGoal: isOwnGoal,
                player: isOwnGoal ? `${baseName} (contra)` : baseName,
                minute: minStr,
                minNum: parseMinuteNumber(minStr)
              });
            });
          }
        });
        Object.values(awayGoals).forEach((arr: any) => {
          if (Array.isArray(arr)) {
            arr.forEach(g => {
              const minStr = `${g.timeStr || g.time || 1}'`;
              const rawName = g.nameStr || g.player?.name || 'Gol';
              const isOwnGoal = Boolean(
                g.ownGoal ||
                g.isOwnGoal ||
                /\((?:og|gc|c|contra|own\s*goal)\)/i.test(String(rawName))
              );
              const baseName = String(rawName).replace(/\s*\((?:og|gc|c|contra|own\s*goal)\)/gi, '').trim();
              details.push({
                teamSide: 'away',
                isGoal: true,
                isOwnGoal,
                ownGoal: isOwnGoal,
                player: isOwnGoal ? `${baseName} (contra)` : baseName,
                minute: minStr,
                minNum: parseMinuteNumber(minStr)
              });
            });
          }
        });
      }

      // Deduplicação estrita para garantir 0 gols ou eventos duplicados
      const seenDetails = new Set<string>();
      const uniqueDetails: any[] = [];
      for (const d of details) {
        const key = `${d.teamSide}_${(d.player || '').trim().toLowerCase()}_${d.minNum || 0}_${d.isGoal ? 'G' : (d.isRed ? 'R' : 'Y')}`;
        if (!seenDetails.has(key)) {
          seenDetails.add(key);
          uniqueDetails.push(d);
        }
      }

      const seenTimeline = new Set<string>();
      const uniqueTimeline: any[] = [];
      for (const te of timelineEvents) {
        const key = `${te.type}_${te.teamSide}_${(te.playerName || te.text || '').trim().toLowerCase()}_${te.minNum || te.timeStr}`;
        if (!seenTimeline.has(key)) {
          seenTimeline.add(key);
          uniqueTimeline.push(te);
        }
      }

      // Ordem cronológica decrescente dos eventos
      uniqueTimeline.sort((a, b) => (b.minNum || 0) - (a.minNum || 0));
      uniqueDetails.sort((a, b) => (a.minNum || 0) - (b.minNum || 0));

      if (!(window as any).matchFullTimelineCache) (window as any).matchFullTimelineCache = {};
      (window as any).matchFullTimelineCache[eventId] = uniqueTimeline;
      if (rawId) (window as any).matchFullTimelineCache[String(rawId)] = uniqueTimeline;

      // Extrai placar agregado e disputa de pênaltis em tempo real dos detalhes da partida
      const aggFromHeader = data.header?.status?.aggregatedStr || '';
      const penEvents = data.content?.matchFacts?.events?.penaltyShootoutEvents || [];
      let penHomeScore: number | null = data.header?.teams?.[0]?.penScore ?? null;
      let penAwayScore: number | null = data.header?.teams?.[1]?.penScore ?? null;
      if (Array.isArray(penEvents) && penEvents.length > 0 && (penHomeScore === null || penAwayScore === null)) {
        let pH = 0;
        let pA = 0;
        penEvents.forEach((pe: any) => {
          const scored = pe.type === 'Goal' || pe.isGoal || pe.outcome === 'Scored' || pe.shotOutcome === 'Goal';
          if (scored) {
            if (pe.isHome) pH++;
            else pA++;
          }
        });
        penHomeScore = pH;
        penAwayScore = pA;
      }
      const isPen = Boolean(
        (penHomeScore !== null && penAwayScore !== null) ||
        (Array.isArray(penEvents) && penEvents.length > 0) ||
        String(data.header?.status?.reason?.short || data.header?.status?.liveTime?.short || '').toLowerCase().includes('pen')
      );

      const hdrTeams = Array.isArray(data.header?.teams) ? data.header.teams : [];
      const hdrHomeScore = hdrTeams[0]?.score !== undefined && hdrTeams[0]?.score !== null ? Number(hdrTeams[0].score) : null;
      const hdrAwayScore = hdrTeams[1]?.score !== undefined && hdrTeams[1]?.score !== null ? Number(hdrTeams[1].score) : null;
      const hdrFinished = Boolean(data.header?.status?.finished);
      const hdrOngoing = Boolean(data.header?.status?.ongoing);
      const hdrClock = String(data.header?.status?.liveTime?.short || '').trim();

      const cachePayload = {
        details: uniqueDetails,
        detailsFetched: true,
        aggregatedStr: aggFromHeader || undefined,
        isPenalties: isPen,
        penHomeScore,
        penAwayScore,
        homeScore: hdrHomeScore !== null && !isNaN(hdrHomeScore) ? hdrHomeScore : undefined,
        awayScore: hdrAwayScore !== null && !isNaN(hdrAwayScore) ? hdrAwayScore : undefined,
        isFinished: hdrFinished || undefined,
        isLive: (!hdrFinished && hdrOngoing) ? true : undefined,
        liveClock: hdrClock || undefined,
        timestamp: Date.now()
      };
      window.matchDetailsCache[eventId] = cachePayload;
      if (rawId) window.matchDetailsCache[String(rawId)] = cachePayload;

      if (cachedTvGuideList && Array.isArray(cachedTvGuideList)) {
        const tvItem = cachedTvGuideList.find((t: any) => String(t.id) === String(rawId) || String(t.id) === String(eventId));
        if (tvItem) {
          if (aggFromHeader) tvItem.aggregatedStr = aggFromHeader;
          if (cachePayload.homeScore !== undefined) tvItem.homeScore = cachePayload.homeScore;
          if (cachePayload.awayScore !== undefined) tvItem.awayScore = cachePayload.awayScore;
          if (hdrFinished) {
            tvItem.isFinished = true;
            tvItem.isLive = false;
            tvItem.status = 'ENCERRADO';
          } else if (hdrOngoing) {
            tvItem.isLive = true;
            if (hdrClock) tvItem.liveClock = hdrClock;
          }
          if (isPen) {
            tvItem.isPenalties = true;
            if (penHomeScore !== null) tvItem.penHomeScore = penHomeScore;
            if (penAwayScore !== null) tvItem.penAwayScore = penAwayScore;
          }
        }
      }

      [placarAndamento, placarIntervalo, placarEncerrados, placarAgendados].forEach(list => {
        const found = list.find(m => m.id === eventId);
        if (found && found.competitions && found.competitions[0]) {
          found.competitions[0].details = uniqueDetails;
          if (aggFromHeader) found.aggregatedStr = aggFromHeader;
          if (isPen) {
            found.isPenalties = true;
            found.competitions[0].shootoutScore = { home: penHomeScore ?? 0, away: penAwayScore ?? 0 };
          }
        }
      });

      scheduleRenderPlacares();
      if (cachedTvGuideList && cachedTvGuideList.length > 0) {
        const rawSearch = (($('searchFutebol') as HTMLInputElement)?.value || '').trim();
        if (rawSearch) window.filterFutebol();
        else renderTvGuideCards(cachedTvGuideList);
      }
    } catch {} finally {
      inFlightMatchDetails.delete(eventId);
    }
  }

  async function fetchFotmobGames(): Promise<{ matches: any[], tvGuide: any[] }> {
    const matches: any[] = [];
    const tvGuide: any[] = [];
    try {
      const hojeBR = formatBRSafeDate(new Date());
      const todayYMD = hojeBR.replace(/-/g, '');

      // Fonte primária solicitada pelo usuário: Goal.com Tempo Real (https://www.goal.com/br/resultados-tempo-real)
      let allLeagues: any[] = [];
      let goalBuildIdGlobal = '';
      try {
        const resGoal = await fetch(`/api/goal/live?date=${encodeURIComponent(hojeBR)}`);
        if (resGoal.ok && (resGoal.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
          const dGoal = await resGoal.json();
          if (dGoal?.buildId) goalBuildIdGlobal = String(dGoal.buildId);
          if (dGoal && Array.isArray(dGoal.leagues)) {
            allLeagues.push(...dGoal.leagues);
          }
        }
      } catch {}

      // Backup FotMob somente se Goal não retornar campeonatos
      if (allLeagues.length === 0) {
        const [resDaily, resOngoing] = await Promise.allSettled([
          fetch(`/api/fotmob/matches?date=${todayYMD}`),
          fetch(`/api/fotmob/matches?date=${todayYMD}&show=ongoing`)
        ]);
        if (resDaily.status === 'fulfilled' && resDaily.value.ok && (resDaily.value.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
          try {
            const d = await resDaily.value.json();
            if (d && Array.isArray(d.leagues)) allLeagues.push(...d.leagues);
          } catch {}
        }
        if (resOngoing.status === 'fulfilled' && resOngoing.value.ok && (resOngoing.value.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
          try {
            const d = await resOngoing.value.json();
            if (d && Array.isArray(d.leagues)) {
              d.leagues.forEach((lg: any) => {
                const existing = allLeagues.find((l: any) => l.id === lg.id || l.name === lg.name);
                if (!existing) {
                  allLeagues.unshift(lg);
                } else if (Array.isArray(lg.matches)) {
                  lg.matches.forEach((om: any) => {
                    const mIdx = (existing.matches || []).findIndex((em: any) => em.id === om.id);
                    if (mIdx >= 0) existing.matches[mIdx] = om;
                    else existing.matches.unshift(om);
                  });
                }
              });
            }
          } catch {}
        }
      }

      // Fallback CORS direto em tempo real para 365scores + ESPN Soccer (funciona em Vercel estático e se /api/fotmob estiver indisponível)
      if (allLeagues.length === 0) {
        try {
          const brParts = hojeBR.split('-');
          const brDateSlash = brParts.length === 3 ? `${brParts[2]}/${brParts[1]}/${brParts[0]}` : '';
          const url365 = `https://webws.365scores.com/web/games/allscores/?appTypeId=5&langId=31&timezoneName=America/Sao_Paulo&userCountryId=21&sports=1&startDate=${encodeURIComponent(brDateSlash)}&endDate=${encodeURIComponent(brDateSlash)}`;
          const [r365, rEspn] = await Promise.allSettled([
            fetch(url365),
            fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard?dates=${todayYMD}`)
          ]);
          const lgMap = new Map<string, any>();
          if (r365.status === 'fulfilled' && r365.value.ok) {
            const d365: any = await r365.value.json();
            const rawGames: any[] = Array.isArray(d365?.games) ? d365.games.filter((g: any) => g && g.sportId === 1) : [];
            for (const g of rawGames) {
              const stRaw = String(g.statusText || '').trim();
              const shortRaw = String(g.shortStatusText || '').trim();
              const isCancelled = g.statusGroup === 5 || g.statusGroup === 6 ||
                /^ir$/i.test(stRaw) || /^ir$/i.test(shortRaw) ||
                /adiado|cancelado|suspenso|interrompido|interrupted|abandonado|abandoned/i.test(`${stRaw} ${shortRaw}`);
              if (isCancelled) continue;
              const isOngoing = g.statusGroup === 3;
              const isFinished = g.statusGroup === 4;
              const compId = String(g.competitionId || g.competitionDisplayName || '0');
              const compName = String(g.competitionDisplayName || 'Futebol').trim();
              if (!lgMap.has(compId)) {
                lgMap.set(compId, { id: Number(g.competitionId) || 0, name: compName, matches: [] });
              }
              const hComp = g.homeCompetitor || {};
              const aComp = g.awayCompetitor || {};
              const isIntervalo = /intervalo|int\b|ht\b/i.test(stRaw);
              const gTimeDisp = String(g.gameTimeDisplay || '').trim();
              const liveShort = isIntervalo ? 'INT' : (gTimeDisp ? (gTimeDisp.includes("'") ? gTimeDisp : `${gTimeDisp}'`) : (stRaw || 'AO VIVO'));
              const channelsList = Array.isArray(g.tvNetworks) ? g.tvNetworks.map((t: any) => ({ name: String(t?.name || '').trim() })).filter((t: any) => t.name) : [];
              lgMap.get(compId).matches.push({
                id: g.id,
                time: g.startTime,
                timeTS: g.startTime ? new Date(g.startTime).getTime() : Date.now(),
                channels: channelsList,
                home: {
                  id: hComp.id || 0,
                  name: String(hComp.name || 'Mandante').trim(),
                  score: hComp.score !== undefined && hComp.score !== null && Number(hComp.score) >= 0 ? Number(hComp.score) : 0,
                  logo: hComp.id ? `https://imagecache.365scores.com/image/upload/f_png,w_64,h_64,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v1/Competitors/${hComp.id}` : ''
                },
                away: {
                  id: aComp.id || 0,
                  name: String(aComp.name || 'Visitante').trim(),
                  score: aComp.score !== undefined && aComp.score !== null && Number(aComp.score) >= 0 ? Number(aComp.score) : 0,
                  logo: aComp.id ? `https://imagecache.365scores.com/image/upload/f_png,w_64,h_64,c_limit,q_auto:eco,dpr_2,d_Competitors:default1.png/v1/Competitors/${aComp.id}` : ''
                },
                status: {
                  utcTime: g.startTime,
                  started: isOngoing || isFinished,
                  finished: isFinished,
                  ongoing: isOngoing,
                  cancelled: false,
                  liveTime: { short: isOngoing ? liveShort : (isFinished ? 'FIM' : ''), long: isOngoing ? (stRaw || liveShort) : '' },
                  reason: { short: isFinished ? 'FT' : '' }
                }
              });
            }
          }
          if (lgMap.size === 0 && rEspn.status === 'fulfilled' && rEspn.value.ok) {
            const dEspn: any = await rEspn.value.json();
            const evs: any[] = Array.isArray(dEspn?.events) ? dEspn.events : [];
            for (const ev of evs) {
              const comp = ev.competitions?.[0];
              const h = comp?.competitors?.find((c: any) => c.homeAway === 'home');
              const a = comp?.competitors?.find((c: any) => c.homeAway === 'away');
              if (!h || !a) continue;
              const lgName = ev.league?.name || ev.season?.slug || 'Futebol';
              const st = ev.status?.type?.state || 'pre';
              if (!lgMap.has(lgName)) lgMap.set(lgName, { id: ev.league?.id || lgName, name: lgName, matches: [] });
              lgMap.get(lgName).matches.push({
                id: ev.id,
                time: ev.date,
                timeTS: ev.date ? new Date(ev.date).getTime() : Date.now(),
                home: { id: h.id, name: h.team?.displayName || 'Mandante', score: Number(h.score || 0), logo: h.team?.logo || '' },
                away: { id: a.id, name: a.team?.displayName || 'Visitante', score: Number(a.score || 0), logo: a.team?.logo || '' },
                status: {
                  utcTime: ev.date,
                  started: st !== 'pre',
                  finished: st === 'post',
                  ongoing: st === 'in',
                  cancelled: false,
                  liveTime: { short: ev.status?.displayClock || ev.status?.type?.shortDetail || '', long: ev.status?.type?.detail || '' }
                }
              });
            }
          }
          allLeagues.push(...Array.from(lgMap.values()));
        } catch {}
      }

      // Puxa diretamente a Programação de Futebol na TV oficial exclusivamente via FotMob (FotMob TV Guide BR: https://www.fotmob.com/pt-BR/tv-guide/br?sort=time)
      let fotmobTvData: any = null;
      try {
        const tvRes = await fetch('/api/fotmob/tvguide');
        if (tvRes.ok && (tvRes.headers.get('content-type') || '').toLowerCase().includes('application/json')) {
          fotmobTvData = await tvRes.json();
        }
      } catch {}

      const resolveTbdName = (name: string, _opponentName?: string): string => {
        const n = (name || '').trim();
        if (!n || n.toLowerCase().includes('tbd') || n.toLowerCase().includes('definir') || n.toLowerCase().includes('por definir')) {
          return 'A Definir';
        }
        return normalizeTeamName(n);
      };

      if (allLeagues.length === 0 && !fotmobTvData) return { matches, tvGuide };

      for (const lg of allLeagues) {
        const lgName = lg.name || 'Futebol';

        for (const m of (lg.matches || [])) {
          if (!m.home || !m.away) continue;
          const isWomens = isWomensCompetition(lgName) || isWomensCompetition(m.home.name) || isWomensCompetition(m.away.name);

          // Regra 3: Na programação de futebol na TV em Brasil ponha apenas de hoje e NÃO de ontem!
          let matchDateBR = hojeBR;
          if (m.status?.utcTime) {
            try {
              matchDateBR = formatBRSafeDate(new Date(m.status.utcTime));
            } catch {}
          } else if (m.timeTS) {
            try {
              matchDateBR = formatBRSafeDate(new Date(m.timeTS));
            } catch {}
          }
          const isOngoing = Boolean(m.status?.ongoing || (m.status?.started && !m.status?.finished && !m.status?.cancelled));
          const isFinished = Boolean(m.status?.finished);
          const isCancelled = Boolean(m.status?.cancelled);
          const irTokens = [
            m.status?.liveTime?.short,
            m.status?.liveTime?.long,
            m.status?.reason?.short,
            m.status?.reason?.long,
            m.status?.type?.shortDetail,
            m.status?.type?.detail
          ].map((v) => String(v || '').trim()).filter(Boolean);
          const isInterruptedIr = irTokens.some((tok) =>
            /^ir$/i.test(tok) ||
            /\bir\b/i.test(tok) ||
            /interrompid|interrupted|abandonad|abandoned|cancelad|cancelled|adiad|postponed|suspens/i.test(tok)
          );
          if (isCancelled || isInterruptedIr) continue;

          if (matchDateBR !== hojeBR && !isOngoing) {
            continue; // Pula jogos encerrados/agendados que não sejam de hoje, mantendo os que estão ao vivo!
          }

          const rawHome = m.home.name || 'Mandante';
          const rawAway = m.away.name || 'Visitante';
          const homeName = resolveTbdName(rawHome, rawAway);
          const awayName = resolveTbdName(rawAway, rawHome);
          const homeScore = parseInt(m.home.score ?? '0', 10) || 0;
          const awayScore = parseInt(m.away.score ?? '0', 10) || 0;

          let state = isOngoing ? 'in' : (isFinished ? 'post' : 'pre');
          let detail = isOngoing ? (m.status?.liveTime?.short || 'Ao Vivo') : (isFinished ? 'Encerrado' : 'Agendado');

          let timeStr = '';
          const utcRaw = m.status?.utcTime || m.timeTS;
          if (utcRaw) {
            try {
              const dt = new Date(utcRaw);
              if (!isNaN(dt.getTime())) {
                timeStr = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
              }
            } catch {}
          }
          if (!timeStr && m.time) {
            let rawT = m.time;
            if (rawT.includes('.')) {
              const parts = rawT.split(' ');
              if (parts.length > 1) rawT = parts[1];
            }
            timeStr = rawT;
          }
          if (!timeStr || !timeStr.includes(':')) {
            timeStr = '15:00';
          }

          const aggregatedStr = m.status?.aggregatedStr || '';
          const shortReason = String(m.status?.reason?.short || m.status?.liveTime?.short || '').toLowerCase();
          const isPenalties = shortReason.includes('pen') || shortReason.includes('pên') || (m.home?.penScore !== undefined && m.home?.penScore !== null);
          const penHomeScore = m.home?.penScore !== undefined ? parseInt(String(m.home.penScore), 10) : null;
          const penAwayScore = m.away?.penScore !== undefined ? parseInt(String(m.away.penScore), 10) : null;

          const isGoalEntry = String(m.id || '').startsWith('goal_');
          const matchEventId = isGoalEntry ? String(m.id) : `fotmob_${m.id}`;
          const leagueLogoUrl = String(m.leagueLogo || lg.leagueLogo || '').trim();

          // Mapeia eventos já vindos do /api/goal/live (autores dos gols, cartões amarelos/vermelhos e VAR anulado)
          const mappedGoalDetails: any[] = [];
          if (Array.isArray(m.events) && m.events.length > 0) {
            m.events.forEach((ev: any) => {
              const timeStrEv = String(ev.timeStr || ev.time || '');
              const minNum = parseMinuteNumber(timeStrEv);
              const evTypeLower = String(ev.type || '').toLowerCase();
              if (ev.isDisallowed || evTypeLower === 'var') {
                mappedGoalDetails.push({
                  teamSide: ev.isHome ? 'home' : 'away',
                  isAnulado: true,
                  player: String(ev.nameStr || ev.player?.name || 'VAR').trim(),
                  minute: timeStrEv ? (timeStrEv.includes("'") ? timeStrEv : `${timeStrEv}'`) : '',
                  minNum
                });
              } else if (ev.type === 'Goal' || ev.type === 'OwnGoal' || ev.ownGoal) {
                const rawN = String(ev.nameStr || ev.player?.name || '').trim();
                if (!rawN) return;
                mappedGoalDetails.push({
                  teamSide: ev.isHome ? 'home' : 'away',
                  isGoal: true,
                  isOwnGoal: Boolean(ev.ownGoal),
                  ownGoal: Boolean(ev.ownGoal),
                  player: ev.ownGoal ? `${rawN} (contra)` : rawN,
                  minute: timeStrEv ? (timeStrEv.includes("'") ? timeStrEv : `${timeStrEv}'`) : '',
                  minNum
                });
              } else if (ev.type === 'Card') {
                const rawN = String(ev.nameStr || ev.player?.name || '').trim();
                if (!rawN) return;
                const isRed = ev.card === 'Red' || ev.cardType === 'red';
                mappedGoalDetails.push({
                  teamSide: ev.isHome ? 'home' : 'away',
                  [isRed ? 'isRed' : 'isYellow']: true,
                  player: rawN,
                  minute: timeStrEv ? (timeStrEv.includes("'") ? timeStrEv : `${timeStrEv}'`) : '',
                  minNum
                });
              }
            });
          }

          if (mappedGoalDetails.length > 0 || m.detailsFetched) {
            if (!window.matchDetailsCache) window.matchDetailsCache = {};
            const existingDets = window.matchDetailsCache[matchEventId]?.details || [];
            const finalDets = mappedGoalDetails.length > 0 ? mappedGoalDetails : existingDets;
            window.matchDetailsCache[matchEventId] = {
              details: finalDets,
              detailsFetched: Boolean(m.detailsFetched || finalDets.length > 0),
              homeScore,
              awayScore,
              isFinished,
              isLive: isOngoing,
              liveClock: m.status?.liveTime?.short || '',
              timestamp: Date.now()
            };
          }

          // Exclui placar com gol marcado sem nome do jogador que fez o gol (exceto na janela imediata de Checando ao vivo)
          const confirmedGoalScorerCount = (window.matchDetailsCache?.[matchEventId]?.details || mappedGoalDetails)
            .filter((d: any) => d && d.isGoal && !d.isAnulado && !d.isAnalisando && isValidPlayerName(cleanScorerPlayerNameOnly(String(d.player || '')))).length;
          const detailsCheckedNow = Boolean(m.detailsFetched || window.matchDetailsCache?.[matchEventId]?.detailsFetched);
          const hasGraceGoal = Boolean(
            ((window as any).goalTeamTimestamps?.[`${matchEventId}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`${matchEventId}_home`] < 35000)) ||
            ((window as any).goalTeamTimestamps?.[`${matchEventId}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`${matchEventId}_away`] < 35000))
          );
          if (!shouldKeepMatchWithScorers({
            homeScore: (isOngoing || isFinished) ? homeScore : 0,
            awayScore: (isOngoing || isFinished) ? awayScore : 0,
            confirmedGoalScorersCount: confirmedGoalScorerCount,
            hasDetailsFetched: detailsCheckedNow,
            isRecentLiveGoal: hasGraceGoal
          })) {
            continue;
          }

          const mObj: any = {
            id: matchEventId,
            rawId: m.id,
            goalId: m.goalId || '',
            goalSlug: m.goalSlug || '',
            goalBuildId: m.goalBuildId || goalBuildIdGlobal || '',
            leagueLogo: leagueLogoUrl || undefined,
            detailsFetched: detailsCheckedNow,
            date: utcRaw || new Date().toISOString(),
            utcTime: utcRaw || undefined,
            horaInicio: timeStr,
            leagueName: lgName,
            ligaOrigem: isGoalEntry ? 'goal' : 'fotmob',
            isWomens,
            aggregatedStr: aggregatedStr || undefined,
            isPenalties,
            status: {
              type: {
                id: isOngoing ? '2' : (isFinished ? '3' : '1'),
                state,
                detail: isPenalties ? 'Pênaltis' : detail,
                shortDetail: m.status?.liveTime?.short || (isFinished ? 'FT' : 'Pre')
              },
              displayClock: m.status?.liveTime?.long || m.status?.liveTime?.short || '',
              period: isPenalties ? 5 : ((m.status?.liveTime?.basePeriod && m.status.liveTime.basePeriod > 45) ? 2 : 1)
            },
            competitions: [{
              shootoutScore: isPenalties ? { home: penHomeScore ?? 0, away: penAwayScore ?? 0 } : undefined,
              competitors: [
                {
                  homeAway: 'home',
                  id: m.home.id,
                  shootoutScore: penHomeScore !== null && !isNaN(penHomeScore) ? penHomeScore : undefined,
                  team: {
                    id: m.home.id,
                    displayName: homeName,
                    logo: m.home.logo || (!isGoalEntry ? `https://images.fotmob.com/image_resources/logo/teamlogo/${m.home.id}_small.png` : '')
                  },
                  score: String(homeScore)
                },
                {
                  homeAway: 'away',
                  id: m.away.id,
                  shootoutScore: penAwayScore !== null && !isNaN(penAwayScore) ? penAwayScore : undefined,
                  team: {
                    id: m.away.id,
                    displayName: awayName,
                    logo: m.away.logo || (!isGoalEntry ? `https://images.fotmob.com/image_resources/logo/teamlogo/${m.away.id}_small.png` : '')
                  },
                  score: String(awayScore)
                }
              ],
              details: mappedGoalDetails.length > 0 ? mappedGoalDetails : (window.matchDetailsCache?.[matchEventId]?.details || [])
            }]
          };

          matches.push(mObj);

          const mChannels = Array.isArray(m.channels) && m.channels.length > 0
            ? m.channels.map((c: any) => c.name).filter(Boolean).join(' • ')
            : getBroadcastChannelForLeague(lgName, homeName, awayName);

          tvGuide.push({
            id: m.id,
            goalSlug: m.goalSlug || '',
            goalBuildId: m.goalBuildId || goalBuildIdGlobal || '',
            leagueLogo: leagueLogoUrl || undefined,
            details: mObj.competitions[0].details,
            detailsFetched: detailsCheckedNow,
            time: timeStr,
            utcTime: utcRaw || undefined,
            league: lgName,
            homeName,
            awayName,
            homeScore: isOngoing || isFinished ? homeScore : 0,
            awayScore: isOngoing || isFinished ? awayScore : 0,
            aggregatedStr: aggregatedStr || undefined,
            isPenalties,
            penHomeScore: penHomeScore !== null && !isNaN(penHomeScore) ? penHomeScore : null,
            penAwayScore: penAwayScore !== null && !isNaN(penAwayScore) ? penAwayScore : null,
            homeLogo: m.home.logo || (!isGoalEntry ? `https://images.fotmob.com/image_resources/logo/teamlogo/${m.home.id}_small.png` : ''),
            awayLogo: m.away.logo || (!isGoalEntry ? `https://images.fotmob.com/image_resources/logo/teamlogo/${m.away.id}_small.png` : ''),
            status: isOngoing ? 'AO VIVO' : (isFinished ? 'ENCERRADO' : 'HOJE'),
            isLive: isOngoing,
            isFinished,
            isWomens,
            isIntervalo: Boolean(detail && (detail.toLowerCase().includes('intervalo') || detail === 'INT')),
            liveClock: m.status?.liveTime?.short || '',
            scoreStr: isOngoing || isFinished ? `${homeScore} - ${awayScore}` : '0 - 0',
            broadcast: mChannels,
            hasAudio: false
          });
        }
      }

      // Se obtivemos dados do TV Guide oficial do FotMob, enriquece canais de transmissão sem sobrescrever campeonatos/logos do Goal.com
      const hasGoalPrimary = allLeagues.some((lg: any) => Array.isArray(lg?.matches) && lg.matches.some((m: any) => String(m?.id || '').startsWith('goal_')));
      if (fotmobTvData && typeof fotmobTvData === 'object') {
        const dateKeys = Object.keys(fotmobTvData);
        if (dateKeys.length > 0) {
          const targetKey = fotmobTvData[todayYMD] ? todayYMD : dateKeys[0];
          const officialGroups = fotmobTvData[targetKey] || [];
          if (Array.isArray(officialGroups) && officialGroups.length > 0) {
            officialGroups.forEach((grp: any) => {
              const grpLeague = grp.leagueName || 'Futebol';
              (grp.matches || []).forEach((tvm: any) => {
                if (!tvm.home || !tvm.away) return;
                if (tvm.status?.cancelled) return;
                const tvIrTokens = [
                  tvm.status?.liveTime?.short,
                  tvm.status?.liveTime?.long,
                  tvm.status?.reason?.short,
                  tvm.status?.type?.shortDetail
                ].map((v) => String(v || '').trim()).filter(Boolean);
                if (tvIrTokens.some((tok) => /^ir$/i.test(tok) || /\bir\b/i.test(tok) || /interrompid|interrupted|abandonad|abandoned|cancelad|adiad|suspens/i.test(tok))) {
                  return;
                }
                const hName = resolveTbdName(tvm.home.name, tvm.away.name);
                const aName = resolveTbdName(tvm.away.name, tvm.home.name);

                let formattedTime = '';
                if (tvm.utcTime) {
                  try {
                    const dt = new Date(tvm.utcTime);
                    if (!isNaN(dt.getTime())) {
                      formattedTime = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(dt);
                    }
                  } catch {}
                }
                if (!formattedTime && tvm.time) {
                  formattedTime = tvm.time;
                }
                if (!formattedTime || !formattedTime.includes(':')) {
                  formattedTime = '16:00';
                }

                const normTvPair = (name: string) => String(name || '')
                  .replace(/[’‘`ʼ]/g, "'")
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .toLowerCase()
                  .replace(/[^a-z0-9]/g, '');
                const nTvH = normTvPair(hName);
                const nTvA = normTvPair(aName);

                // Verifica se já está em tvGuide pelo ID ou nomes dos times (unificando apóstrofos e acentos)
                const existingIdx = tvGuide.findIndex(t => {
                  if (String(t.id) === String(tvm.id)) return true;
                  const tH = normTvPair(t.homeName);
                  const tA = normTvPair(t.awayName);
                  const exactPair = tH === nTvH && tA === nTvA;
                  const longPair = Math.min(tH.length, nTvH.length) >= 6 && Math.min(tA.length, nTvA.length) >= 6 &&
                    (tH.includes(nTvH) || nTvH.includes(tH)) && (tA.includes(nTvA) || nTvA.includes(tA));
                  return Boolean(tH && tA && nTvH && nTvA && (exactPair || longPair));
                });

                const channelsStr = (tvm.channels || []).map((c: any) => c.name).filter(Boolean).join(' • ') || getBroadcastChannelForLeague(grpLeague, hName, aName);

                if (existingIdx >= 0) {
                  if (channelsStr && channelsStr !== 'SporTV • Premiere • CazéTV') {
                    tvGuide[existingIdx].broadcast = channelsStr;
                  }
                  if (formattedTime) tvGuide[existingIdx].time = formattedTime;
                  if (tvm.utcTime) tvGuide[existingIdx].utcTime = tvm.utcTime;
                  if (grpLeague && !tvGuide[existingIdx].league) tvGuide[existingIdx].league = grpLeague;
                } else if (!hasGoalPrimary) {
                  // Procura se o jogo está nos matches gerais para pegar placar, agregado, pênaltis e status
                  const matchRef = matches.find(m => {
                    if (m.id === `fotmob_${tvm.id}` || m.rawId === tvm.id) return true;
                    const mH = normTvPair(m.competitions?.[0]?.competitors?.[0]?.team?.displayName || '');
                    const mA = normTvPair(m.competitions?.[0]?.competitors?.[1]?.team?.displayName || '');
                    const exactPair = mH === nTvH && mA === nTvA;
                    const longPair = Math.min(mH.length, nTvH.length) >= 6 && Math.min(mA.length, nTvA.length) >= 6 &&
                      (mH.includes(nTvH) || nTvH.includes(mH)) && (mA.includes(nTvA) || nTvA.includes(mA));
                    return Boolean(mH && mA && nTvH && nTvA && (exactPair || longPair));
                  });
                  const tvmHScore = tvm.home?.score !== undefined && tvm.home?.score !== null ? parseInt(String(tvm.home.score), 10) : null;
                  const tvmAScore = tvm.away?.score !== undefined && tvm.away?.score !== null ? parseInt(String(tvm.away.score), 10) : null;
                  const hScore = matchRef ? parseInt(matchRef.competitions[0].competitors[0].score || '0', 10) : (tvmHScore !== null && !isNaN(tvmHScore) ? tvmHScore : null);
                  const aScore = matchRef ? parseInt(matchRef.competitions[0].competitors[1].score || '0', 10) : (tvmAScore !== null && !isNaN(tvmAScore) ? tvmAScore : null);
                  const isFinished = Boolean(matchRef?.status?.type?.state === 'post');
                  const isOngoing = !isFinished && Boolean(tvm.isLive || matchRef?.status?.type?.state === 'in');

                  tvGuide.push({
                    id: tvm.id,
                    time: formattedTime,
                    utcTime: tvm.utcTime || undefined,
                    league: grpLeague,
                    homeName: hName,
                    awayName: aName,
                    homeScore: hScore,
                    awayScore: aScore,
                    aggregatedStr: matchRef?.aggregatedStr || tvm.status?.aggregatedStr || undefined,
                    isPenalties: Boolean(matchRef?.isPenalties),
                    penHomeScore: matchRef?.competitions?.[0]?.shootoutScore?.home ?? null,
                    penAwayScore: matchRef?.competitions?.[0]?.shootoutScore?.away ?? null,
                    homeLogo: `https://images.fotmob.com/image_resources/logo/teamlogo/${tvm.home.id}_small.png`,
                    awayLogo: `https://images.fotmob.com/image_resources/logo/teamlogo/${tvm.away.id}_small.png`,
                    status: isFinished ? 'ENCERRADO' : (isOngoing ? 'AO VIVO' : 'HOJE'),
                    isLive: isOngoing,
                    isFinished,
                    isWomens: Boolean(matchRef?.isWomens || isWomensCompetition(grpLeague) || isWomensCompetition(hName) || isWomensCompetition(aName)),
                    isIntervalo: !isFinished && Boolean(matchRef?.status?.type?.detail?.toLowerCase()?.includes('intervalo')),
                    liveClock: matchRef?.status?.displayClock || '',
                    scoreStr: `${hScore ?? 0} - ${aScore ?? 0}`,
                    broadcast: channelsStr,
                    hasAudio: false
                  });
                }
              });
            });
          }
        }
      }
    } catch {}
    return { matches, tvGuide };
  }

  // 365scores removido - Apenas FotMob é mantido
  async function fetch365ScoresGames(): Promise<any[]> {
    return [];
  }


  function renderCachedMatch() {
    try {
      const savedDate = localStorage.getItem('last_known_tv_main_card_date');
      const savedHtml = localStorage.getItem('last_known_tv_main_card_html');
      const mainCardInicio = $('mainMatchCard');
      if (savedDate === getSaoPauloDateKey() && savedHtml && mainCardInicio) {
        mainCardInicio.setAttribute('data-home-mode', 'soccer');
        mainCardInicio.innerHTML = savedHtml
          .replace(/score-goal-flashing/g, '')
          .replace(/spinning-ball/g, '')
          .replace(/color:#ff1744/g, 'color:var(--blue-deep)');
      } else {
        localStorage.removeItem('last_known_tv_main_card_html');
        localStorage.removeItem('last_known_tv_main_card_date');
      }
    } catch {}
  }

  let isBuscandoPlacarGeral = false;

  async function buscarPlacarGeral() {
    if (isBuscandoPlacarGeral) return;
    isBuscandoPlacarGeral = true;
    try {
      const getNormalizedMatchKey = (homeName: string, awayName: string, _dateStr?: string) => {
        const norm = (s: string) => (s || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/\s+(fc|ec|sc|sp|rj|mg|rs|pr|ba|pe|ce|sc|go)$/i, '')
          .replace(/[^a-z0-9]/g, '')
          .slice(0, 8);
        const normH = norm(homeName);
        const normA = norm(awayName);
        return [normH, normA].sort().join('_vs_');
      };

      const isExcludedLeague = (_lName: string, _lSlug: string) => {
        return false;
      };

      let todosEventos: any[] = [];
      const timesProcessados = new Set();

      // 1. FONTE OFICIAL: FotMob (https://www.fotmob.com/pt-BR?show=&filter=time)
      // Jogos em andamento, próximos jogos e programação de futebol na TV
      try {
        const { matches: fotmobMatches, tvGuide } = await fetchFotmobGames();
        if (tvGuide && tvGuide.length > 0) {
          renderFotmobTvGuide(tvGuide);
        }
        fotmobMatches.forEach((ev: any) => {
          const homeCompetitor = ev.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'home');
          const awayCompetitor = ev.competitions?.[0]?.competitors?.find((c: any) => c.homeAway === 'away');
          if (!homeCompetitor || !awayCompetitor) return;

          const keyUnique = getNormalizedMatchKey(homeCompetitor.team?.displayName, awayCompetitor.team?.displayName, ev.date);
          const revKey = getNormalizedMatchKey(awayCompetitor.team?.displayName, homeCompetitor.team?.displayName, ev.date);
          if (timesProcessados.has(keyUnique) || timesProcessados.has(revKey)) return;
          timesProcessados.add(keyUnique);
          timesProcessados.add(revKey);

          todosEventos.push(ev);
        });
      } catch {}

      // Calcula hora de início e minutos para todos os eventos
      todosEventos.forEach(ev => {
        if (!ev.horaInicio && ev.date) {
          try {
            ev.horaInicio = formatarHoraInicio(ev.date);
          } catch {}
        }
        if (ev.horaInicio && ev.horaInicio.includes(':') && ev.horaInicioMinutos === undefined) {
          const p = ev.horaInicio.split(':');
          ev.horaInicioMinutos = parseInt(p[0]) * 60 + parseInt(p[1]);
        }
      });

      todosEventos.forEach(ev => {
        // Regra: "SE FOR PARA OS PENALTIS VAI ACRECENTENDO MAIS NAO PRECISA NOTIFICAR COM O PLACAR DA TV"
        if (ev.status?.type?.state === 'in' && !isShootoutMatch(ev) && !ev.isPenalties) {
          const homeCompetitor = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'home');
          const awayCompetitor = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'away');
          if (!homeCompetitor || !awayCompetitor) return;
          const tituloLiga = mapLigasNomes[ev.ligaOrigem] || ev.leagueName || 'Futebol';
          const homeScore = parseInt(homeCompetitor.score) || 0;
          const awayScore = parseInt(awayCompetitor.score) || 0;

          const normH = (homeCompetitor.team?.displayName || '').toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
          const normA = (awayCompetitor.team?.displayName || '').toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
          const matchKeyCanonical = getNormalizedMatchKey(homeCompetitor.team?.displayName, awayCompetitor.team?.displayName);

          if (placarScoresAnteriores[matchKeyCanonical]) {
            const prev = placarScoresAnteriores[matchKeyCanonical];
            let homeScorer: string | undefined = undefined;
            let awayScorer: string | undefined = undefined;
            const matchDetails = ev.competitions[0].details || window.matchDetailsCache?.[ev.id]?.details;
            if (matchDetails) {
              const autorH = extrairAutorDoGol(matchDetails, true);
              if (autorH) homeScorer = autorH;
              const autorA = extrairAutorDoGol(matchDetails, false);
              if (autorA) awayScorer = autorA;
            }

            const prevH = prev.homeScore !== undefined ? prev.homeScore : prev[normH];
            const prevA = prev.awayScore !== undefined ? prev.awayScore : prev[normA];

            // Regra: "no placar o resultado de alguns jogos estao pulando mostra 1x1 ai quando vai mudar 1x3 arruma isso quero real se fizer gol ja mostrar no placar nao ficar segurando placar"
            // Dispara cada gol individualmente na sequência correta sem pular resultados
            if (prevH !== undefined && homeScore > prevH) {
              const diffH = homeScore - prevH;
              for (let step = 1; step <= diffH; step++) {
                const stepScore = prevH + step;
                dispararNotificacaoGol({
                  matchKeyCanonical,
                  evento: ev,
                  logoH: homeCompetitor.team?.logo || '', logoA: awayCompetitor.team?.logo || '',
                  homeName: homeCompetitor.team?.displayName || 'CASA', awayName: awayCompetitor.team?.displayName || 'FORA',
                  homeScore: stepScore, awayScore, oldHomeScore: stepScore - 1, oldAwayScore: awayScore,
                  isHomeGoal: true, scorer: homeScorer, liga: tituloLiga, isWomens: Boolean(ev.isWomens || isWomensCompetition(tituloLiga) || isWomensCompetition(ev.leagueName) || isWomensCompetition(homeCompetitor.team?.displayName) || isWomensCompetition(awayCompetitor.team?.displayName))
                });
              }
            } else if (prevA !== undefined && awayScore > prevA) {
              const diffA = awayScore - prevA;
              for (let step = 1; step <= diffA; step++) {
                const stepScore = prevA + step;
                dispararNotificacaoGol({
                  matchKeyCanonical,
                  evento: ev,
                  logoH: homeCompetitor.team?.logo || '', logoA: awayCompetitor.team?.logo || '',
                  homeName: homeCompetitor.team?.displayName || 'CASA', awayName: awayCompetitor.team?.displayName || 'FORA',
                  homeScore, awayScore: stepScore, oldHomeScore: homeScore, oldAwayScore: stepScore - 1,
                  isHomeGoal: false, scorer: awayScorer, liga: tituloLiga, isWomens: Boolean(ev.isWomens || isWomensCompetition(tituloLiga) || isWomensCompetition(ev.leagueName) || isWomensCompetition(homeCompetitor.team?.displayName) || isWomensCompetition(awayCompetitor.team?.displayName))
                });
              }
            }
            if ((prevH !== undefined && homeScore < prevH) || (prevA !== undefined && awayScore < prevA)) {
              const isHomeVar = (prevH !== undefined && homeScore < prevH);
              const nmTeam = isHomeVar ? (homeCompetitor.team.displayName || 'MANDANTE') : (awayCompetitor.team.displayName || 'VISITANTE');
              const varSideStr = isHomeVar ? 'home' : 'away';
              const matchDetailsList = Array.isArray(matchDetails) ? matchDetails : [];
              const varEvMatch = [...matchDetailsList].reverse().find((d: any) => d?.isAnulado && d?.teamSide === varSideStr)
                || [...matchDetailsList].reverse().find((d: any) => d?.isAnulado);
              const varPlayerCandidate = varEvMatch?.player || (isHomeVar ? homeScorer : awayScorer);
              const varClockCandidate = varEvMatch?.minute || (ev.status?.displayClock ? String(ev.status.displayClock) : '');
              dispararAlertaVarAnulado({
                timeNome: nmTeam,
                evento: ev,
                homeScore,
                awayScore,
                oldHomeScore: prevH,
                oldAwayScore: prevA,
                isHomeVar,
                logoH: homeCompetitor.team?.logo || '',
                logoA: awayCompetitor.team?.logo || '',
                homeName: homeCompetitor.team?.displayName || 'CASA',
                awayName: awayCompetitor.team?.displayName || 'FORA',
                liga: tituloLiga,
                isWomens: Boolean(ev.isWomens || isWomensCompetition(tituloLiga) || isWomensCompetition(ev.leagueName) || isWomensCompetition(homeCompetitor.team?.displayName) || isWomensCompetition(awayCompetitor.team?.displayName)),
                jogadorAnulado: varPlayerCandidate,
                cronometroAnulado: varClockCandidate
              });
            }
          }
          placarScoresAnteriores[matchKeyCanonical] = { homeScore, awayScore, [normH]: homeScore, [normA]: awayScore };
        }
      });

      // Filtra partidas com escudos quebrados, status IR/interrompido e regra 8: Placar de Futebol apenas feminino
      todosEventos = todosEventos.filter(ev => {
        if (brokenMatchesSet.has(ev.id)) return false;
        const evIrTokens = [
          ev.status?.displayClock,
          ev.status?.type?.shortDetail,
          ev.status?.type?.detail,
          ev.statusText
        ].map((v) => String(v || '').trim()).filter(Boolean);
        if (evIrTokens.some((tok) => /^ir$/i.test(tok) || /\bir\b/i.test(tok) || /interrompid|interrupted|abandonad|abandoned|cancelad|cancelled|adiad|postponed|suspens/i.test(tok))) {
          return false;
        }

        // Regra 8: "pode excluir Placar de Futebol qualquer jogo vindo daqui menos futebol feminino e woman."
        const isFromPlacar = ev.id?.startsWith('placar_') || ev.ligaOrigem?.includes('placar') || (ev.leagueName || '').toLowerCase().includes('placar de futebol');
        if (isFromPlacar) {
          const isWomens = ev.isWomens === true || isWomensCompetition(ev.leagueName) || isWomensCompetition(ev.tournament);
          if (!isWomens) return false;
        }

        const comp = ev.competitions?.[0];
        const m = comp?.competitors?.find((c: any) => c.homeAway === 'home');
        const v = comp?.competitors?.find((c: any) => c.homeAway === 'away');
        if (!m || !v) return false;
        const mName = (m.team?.displayName || '').toLowerCase();
        const vName = (v.team?.displayName || '').toLowerCase();
        if (brokenLogosSet.has(mName) || brokenLogosSet.has(vName)) return false;

        const evDets = comp?.details || window.matchDetailsCache?.[ev.id]?.details || [];
        const scorerCnt = evDets.filter((d: any) => d && d.isGoal && !d.isAnulado && !d.isAnalisando && isValidPlayerName(cleanScorerPlayerNameOnly(String(d.player || '')))).length;
        const detFetched = Boolean(ev.detailsFetched || window.matchDetailsCache?.[ev.id]?.detailsFetched);
        const evGrace = Boolean(
          ((window as any).goalTeamTimestamps?.[`${ev.id}_home`] && (Date.now() - (window as any).goalTeamTimestamps[`${ev.id}_home`] < 35000)) ||
          ((window as any).goalTeamTimestamps?.[`${ev.id}_away`] && (Date.now() - (window as any).goalTeamTimestamps[`${ev.id}_away`] < 35000))
        );
        if (!shouldKeepMatchWithScorers({
          homeScore: parseInt(String(m.score ?? '0'), 10) || 0,
          awayScore: parseInt(String(v.score ?? '0'), 10) || 0,
          confirmedGoalScorersCount: scorerCnt,
          hasDetailsFetched: detFetched,
          isRecentLiveGoal: evGrace
        })) {
          return false;
        }
        return true;
      });

      window.todasAsPartidasParaBusca = todosEventos;

      // Item 9: Merge estável que preserva as posições exatas dos jogos nos arrays
      const mergePreservandoOrdem = (existentes: any[], novos: any[]) => {
        const resultado: any[] = [];
        const processados = new Set<string>();

        // 1. Mantém jogos já existentes em sua ordem original e atualiza os dados
        existentes.forEach(antigo => {
          const atualizado = novos.find(n => n.id === antigo.id);
          if (atualizado) {
            resultado.push(atualizado);
            processados.add(atualizado.id);
          } else {
            resultado.push(antigo);
            processados.add(antigo.id);
          }
        });

        // 2. Adiciona novos jogos descobertos ao final da lista
        novos.forEach(novo => {
          if (!processados.has(novo.id)) {
            resultado.push(novo);
            processados.add(novo.id);
          }
        });

        return resultado;
      };

      const getSaoPauloDateYMD = (d: Date) => {
        try {
          return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
        } catch {
          return d.toISOString().split('T')[0];
        }
      };
      const nowSP = new Date();
      const todayYMD = getSaoPauloDateYMD(nowSP);

      const isJogoDoDiaAtual = (ev: any) => {
        if (!ev) return false;
        if (ev.dateYMD) return ev.dateYMD === todayYMD;
        if (ev.date) {
          try {
            const evYMD = getSaoPauloDateYMD(new Date(ev.date));
            return evYMD === todayYMD;
          } catch {
            return false;
          }
        }
        return false;
      };

      // Regra 1: Não ponha jogos adiados!
      // Regra 2: Apenas dois painéis: Jogos em Andamento e Próximos Jogos. Quando for para o intervalo escreve INTERVALO no centro dos escudos no painel Jogos em Andamento.
      const novosAoVivo = todosEventos.filter(ev => 
        (ev.status?.type?.state === 'in' || isIntervalo(ev)) && 
        ev.status?.type?.state !== 'post' && 
        !isShootoutMatch(ev) && 
        !ev.isAdiado && 
        !(ev.statusText && ev.statusText.toLowerCase().includes('adiado'))
      );
      const novosEncerrados = todosEventos.filter(ev => 
        (ev.status?.type?.state === 'post' || ev.status?.type?.completed === true) && 
        !isIntervalo(ev) && 
        isJogoDoDiaAtual(ev) && 
        !ev.isAdiado && 
        !(ev.statusText && ev.statusText.toLowerCase().includes('adiado')) && 
        !isShootoutMatch(ev)
      );
      const novosAgendados = todosEventos.filter(ev => 
        ev.status?.type?.state === 'pre' && 
        !isIntervalo(ev) && 
        !isMatchInPast(ev) && 
        isJogoDoDiaAtual(ev) && 
        !ev.isAdiado && 
        !(ev.statusText && ev.statusText.toLowerCase().includes('adiado')) && 
        !isShootoutMatch(ev)
      );

      const encerradosIds = new Set(novosEncerrados.map(e => e.id));

      // Mantém a ordem estável dos jogos ao vivo sem re-ordenar a cada 12 segundos para não bugar nem pular as bolinhas
      placarAndamento = mergePreservandoOrdem(placarAndamento, novosAoVivo).filter(e => 
        (isJogoDoDiaAtual(e) || e.status?.type?.state === 'in' || isIntervalo(e)) &&
        !encerradosIds.has(e.id) && 
        !isShootoutMatch(e) && 
        !e.isAdiado && 
        !(e.statusText && e.statusText.toLowerCase().includes('adiado'))
      );
      placarIntervalo = novosAoVivo.filter(ev => (isJogoDoDiaAtual(ev) || ev.status?.type?.state === 'in' || isIntervalo(ev)) && isIntervalo(ev));
      // Regra 9: "EM FUTEBOL OS JOGOS FIM DE JOGO PODE EXCLUIR SÓ PERMANECE OS AO VIVO E QUE VÃO COMEÇAR, APENAS OS JOGOS DE HOJE E NAO DE ONTEM"
      placarEncerrados = [];
      placarAgendados = mergePreservandoOrdem(placarAgendados, novosAgendados).filter(e => 
        !encerradosIds.has(e.id) && 
        isJogoDoDiaAtual(e) && 
        !e.isAdiado && 
        !(e.statusText && e.statusText.toLowerCase().includes('adiado')) && 
        !isShootoutMatch(e)
      );

      // Regra 1: "Próximos Jogos quero os jogos em ordem crescente de horario."
      placarAgendados.sort((a, b) => {
        const getFullTimestamp = (ev: any) => {
          if (ev.date) {
            const t = new Date(ev.date).getTime();
            if (!isNaN(t)) return t;
          }
          if (typeof ev.horaInicioMinutos === 'number' && !isNaN(ev.horaInicioMinutos)) {
            return Date.now() + ev.horaInicioMinutos * 60000;
          }
          if (ev.horaInicio && ev.horaInicio.includes(':')) {
            const p = ev.horaInicio.split(':');
            const h = parseInt(p[0], 10);
            const m = parseInt(p[1], 10);
            if (!isNaN(h) && !isNaN(m)) return Date.now() + (h * 60 + m) * 60000;
          }
          return 9999999999999;
        };
        const diff = getFullTimestamp(a) - getFullTimestamp(b);
        if (diff !== 0) return diff;
        return (a.id || '').localeCompare(b.id || '');
      });

      // Atualiza a seleção do jogo principal seguindo a regra solicitada:
      atualizarJogoPrincipal();

      endedMatchesQueue = [];
      placarEncerrados.slice(0, 15).forEach(ev => {
        const mandante = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'home');
        const visitante = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'away');
        const msg = formatTickerMatchScore(mandante, visitante);
        endedMatchesQueue.push(`<div class="ticker-item" style="display:flex;align-items:center;">${msg}</div>`);
      });

      // Regra 1: Não ponha jogos adiados (limpo completamente)
      adiadosQueue = [];

      // Regra 3: "nos penaltis no letreiro ponha o resultado dos penaltis exemplo o resultado que levou ao penalti e o resultado do lado quem ganhou nos penaltis um fica em cinza que perdeu o outro em branco."
      penaltisQueue = [];
      const jogosPenaltis = todosEventos.filter(ev => isShootoutMatch(ev) && !ev.isAdiado);
      jogosPenaltis.forEach(ev => {
        const comp = ev.competitions?.[0];
        const mandante = comp?.competitors?.find((c: any) => c.homeAway === 'home');
        const visitante = comp?.competitors?.find((c: any) => c.homeAway === 'away');
        if (!mandante || !visitante) return;
        const mName = mandante.team?.displayName || 'Casa';
        const vName = visitante.team?.displayName || 'Fora';
        const mEsc = escapeTickerText(mName);
        const vEsc = escapeTickerText(vName);
        const mLogoSrc = resolveTeamLogo(mName, mandante.team?.logo) || getFallbackShieldSvg(mName);
        const vLogoSrc = resolveTeamLogo(vName, visitante.team?.logo) || getFallbackShieldSvg(vName);
        const mLogo = `<img src="${mLogoSrc}" class="ticker-team-logo" data-team="${mEsc}" alt="" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')"/>`;
        const vLogo = `<img src="${vLogoSrc}" class="ticker-team-logo" data-team="${vEsc}" alt="" onerror="window.handleBrokenShield && window.handleBrokenShield(this, this.getAttribute('data-team') || '')"/>`;
        const hScore = mandante.score ?? '1';
        const aScore = visitante.score ?? '1';

        const penHRaw = mandante.shootoutScore ?? comp?.shootoutScore?.home ?? 0;
        const penARaw = visitante.shootoutScore ?? comp?.shootoutScore?.away ?? 0;
        let penH = parseInt(String(penHRaw), 10);
        let penA = parseInt(String(penARaw), 10);
        if (isNaN(penH) || isNaN(penA) || (penH === 0 && penA === 0)) {
          penH = 5;
          penA = 4;
        }
        const homeWon = penH > penA;
        const homeColor = homeWon ? '#ffffff' : '#94a3b8';
        const awayColor = !homeWon ? '#ffffff' : '#94a3b8';

        penaltisQueue.push(`
          <div class="ticker-item" style="display:flex;align-items:center;gap:6px;">
            <span style="color:#38bdf8;font-weight:900;letter-spacing:0.5px;">PÊNALTIS:</span>
            <strong style="color:${homeColor};font-size:14px;font-weight:800;">${mName}</strong>
            <span style="color:#ffffff;font-weight:900;font-size:14px;">${hScore}</span>
            <span style="color:#94a3b8;font-weight:800;margin:0 2px;">-</span>
            <span style="color:#ffffff;font-weight:900;font-size:14px;">${aScore}</span>
            <strong style="color:${awayColor};font-size:14px;font-weight:800;">${vName}</strong>
            <span style="font-size:13px;font-weight:900;margin-left:8px;padding:2px 8px;border-radius:6px;background:rgba(255,255,255,0.08);">
              (Pên: <strong style="color:${homeColor};">${penH}</strong> - <strong style="color:${awayColor};">${penA}</strong>)
            </span>
          </div>
        `);
      });

      // Item 5: "DAQUI A POUCO ponha no maximo duas horas depois exemplo se agora é 10:00 mostrar os campeonatos ate 12:00 se o jogo for as 10:00 em diante não deixar o letreiro mostrar que o jogo vai ser as 10:00"
      // Item 3: "remove isso ... ⚽ PRÓXIMO JOGO:"
      pmNewsQueue = [];
      const agora = new Date();
      let currentHoraMinutos = agora.getHours() * 60 + agora.getMinutes();
      try {
        const timeParts = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(agora).split(':');
        currentHoraMinutos = parseInt(timeParts[0], 10) * 60 + parseInt(timeParts[1], 10);
      } catch {}
      const maxHoraMinutos = currentHoraMinutos + 120; // máximo 2 horas depois

      placarAgendados.forEach(ev => {
        if (!isJogoDoDiaAtual(ev)) return;
        if (isMatchInPast(ev)) return;

        let gameMinutes: number | undefined = ev.horaInicioMinutos;
        if (gameMinutes === undefined && ev.horaInicio && ev.horaInicio.includes(':')) {
          const p = ev.horaInicio.split(':');
          gameMinutes = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
        } else if (gameMinutes === undefined && ev.date) {
          const d = new Date(ev.date);
          if (!isNaN(d.getTime())) {
            const hFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
            const p = hFmt.split(':');
            gameMinutes = parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
          }
        }

        // Se o jogo for às 10:00 ou anterior, NÃO mostrar! Mostrar apenas estritamente no futuro até +2h
        if (gameMinutes === undefined || gameMinutes <= currentHoraMinutos || gameMinutes > maxHoraMinutos) {
          return;
        }

        const mandante = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'home');
        const visitante = ev.competitions[0].competitors.find((c: any) => c.homeAway === 'away');
        if (!mandante?.team?.displayName || !visitante?.team?.displayName) return;

        const dataHoraJogo = formatarDataHoraProximoJogo(ev);
        const msg = `<span style="color:#fff; font-weight:800;">${mandante.team.displayName}</span> <span style="color:var(--text-3); margin:0 6px; font-weight:800;">X</span> ` +
                    `<span style="color:#fff; font-weight:800;">${visitante.team.displayName}</span> <span style="color:var(--yellow); margin-left:8px; font-weight:700;">- ${dataHoraJogo}.</span>`;
        pmNewsQueue.push(`<div class="ticker-item" style="display:flex;align-items:center;">${msg}</div>`);
      });

      // Carrega os detalhes apenas das partidas atualmente visíveis na tela para não sobrecarregar a rede
      const visibleMatches = [
        placarAndamento[indexAndamento] || placarAndamento[0],
        placarIntervalo[indexIntervalo] || placarIntervalo[0],
        atualizarJogoPrincipal()
      ].filter(Boolean);

      renderPlacares();
      Promise.all(visibleMatches.map(m => carregarDetalhesPartida(m))).then(() => {
        scheduleRenderPlacares();
        dispararShowcaseBolinha3DEPlacarTvSeNecessario();
      }).catch(() => {
        dispararShowcaseBolinha3DEPlacarTvSeNecessario();
      });
    } catch {} finally {
      isBuscandoPlacarGeral = false;
      hasCompletedInitialSoccerFetch = true;
      syncNbaNflHomeFallbackIfNoSoccer();
    }
  }

  function dispararShowcaseBolinha3DEPlacarTvSeNecessario() {
    void executarCicloBolinhaEPlacar();
  }

  window.filterFutebol = () => {
    const rawVal = (($('searchFutebol') as HTMLInputElement)?.value || '').trim();
    if (!cachedTvGuideList || cachedTvGuideList.length === 0) return;
    const normalizeText = (s: string) => {
      return (s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
    };
    const q = normalizeText(rawVal);
    if (!q) {
      renderTvGuideCards(cachedTvGuideList);
      return;
    }
    const filtrados = cachedTvGuideList.filter(item => {
      const h = normalizeText(item.homeName);
      const a = normalizeText(item.awayName);
      const l = normalizeText(item.league);
      const b = normalizeText(item.broadcast);
      return h.includes(q) || a.includes(q) || l.includes(q) || b.includes(q);
    });
    renderTvGuideCards(filtrados);
  };

  const dateOpts: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  let dataCompleta = new Date().toLocaleDateString('pt-BR', dateOpts);
  dataCompleta = dataCompleta.charAt(0).toUpperCase() + dataCompleta.slice(1);
  if ($('dataTopBar')) $('dataTopBar')!.textContent = "São Paulo, " + dataCompleta;

  const logoStrong = $('brandTextStrong');
  if (logoStrong) {
    logoStrong.innerHTML =
      '<span class="sel-nav-verde">Brasil</span> ' +
      '<span class="sel-nav-amarelo">Líder</span> ' +
      '<span class="sel-nav-azul">FM</span> ' +
      '<span class="sel-nav-verde">87,9</span>';
  }

  // Clocks update every second (pausa quando aba oculta)
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    document.querySelectorAll('.match-clock-live').forEach(timer => {
      const matchId = timer.getAttribute('data-match-id') || '';
      const periodText = timer.getAttribute('data-period') || '';
      const addedTime = timer.getAttribute('data-added') || '';
      const clockData = window.liveMatchClocks[matchId];
      if (clockData) {
        let diffSecs = clockData.baseSecs + Math.floor((Date.now() - clockData.lastUpdate) / 1000);

        let stoppageMins = 0;
        if (addedTime) {
          const parsed = parseInt(addedTime.replace(/[^0-9]/g, ''), 10);
          if (!isNaN(parsed)) stoppageMins = parsed;
        }

        // Limita o tempo do primeiro tempo para nunca passar de 45:00 (+ acréscimos reais se houver)
        if (periodText.includes('1°')) {
          const maxSecs = (45 + stoppageMins) * 60;
          if (diffSecs > maxSecs) {
            diffSecs = maxSecs;
          }
        } else if (periodText.includes('2°')) {
          const maxSecs = (90 + stoppageMins) * 60;
          if (diffSecs > maxSecs && stoppageMins > 0) {
            diffSecs = maxSecs;
          } else if (diffSecs > 105 * 60) {
            diffSecs = 105 * 60;
          }
        }

        const mins = Math.floor(diffSecs / 60);
        const secs = diffSecs % 60;
        const displayTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

        let timeDisplayEl = timer.querySelector('.match-clock-digits');
        let periodDisplayEl = timer.querySelector('.match-clock-period-text');
        let addedDisplayEl = timer.querySelector('.match-clock-added-text');

        if (!timeDisplayEl) {
          timer.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
              <div style="display:inline-flex; align-items:center; font-size:11px; font-weight:900; color:var(--green); text-transform:uppercase; letter-spacing:0.5px;">
                <span class="match-clock-period-text">${periodText}</span>
              </div>
              <div class="match-clock-digits" style="font-size:18px; font-weight:900; color:var(--blue-deep); margin-top:2px; font-family:'Sora',sans-serif; letter-spacing:0.5px;">${displayTime}</div>
            </div>
          `;
        } else {
          // Atualiza suavemente SEM re-renderizar nem piscar
          if (timeDisplayEl.textContent !== displayTime) {
            timeDisplayEl.textContent = displayTime;
          }
          if (periodDisplayEl && periodDisplayEl.textContent !== periodText) {
            periodDisplayEl.textContent = periodText;
          }
        }
      }
    });

    document.querySelectorAll('.match-intervalo-live').forEach((timer: any) => {
      const matchId = timer.getAttribute('data-match-id') || '';
      if (!matchId) return;
      const htClock = (window as any).halftimeClocks?.[matchId];
      if (!htClock) return;
      const elapsedMs = Date.now() - htClock.startMs;
      const totalDurationMs = 15 * 60 * 1000;
      const remainingSecs = Math.max(0, Math.ceil((totalDurationMs - elapsedMs) / 1000));

      if (remainingSecs > 0) {
        const rMins = Math.floor(remainingSecs / 60);
        const rSecs = remainingSecs % 60;
        const displayCountdown = `${String(rMins).padStart(2, '0')}:${String(rSecs).padStart(2, '0')}`;
        const digitsEl = timer.querySelector('.match-intervalo-digits');
        if (digitsEl) {
          if (digitsEl.textContent !== displayCountdown) digitsEl.textContent = displayCountdown;
        } else {
          timer.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
              <div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:900; color:#ff8f00; text-transform:uppercase; letter-spacing:0.5px;">
                <span>INTERVALO</span>
              </div>
              <div class="match-intervalo-digits" style="font-size:18px; font-weight:900; color:var(--blue-deep); margin-top:2px; font-family:'Sora',sans-serif; letter-spacing:0.5px;">${displayCountdown}</div>
              <div style="margin-top:4px;">
                <span class="jogo-status intervalo" style="background:#ff8f00; color:#fff; font-weight:900; padding:4px 14px; border-radius:6px; font-size:11px; letter-spacing:0.8px; text-transform:uppercase; box-shadow:0 2px 8px rgba(255,143,0,0.35); display:inline-block;">RETORNO DO INTERVALO</span>
              </div>
            </div>
          `;
        }
      } else if (elapsedMs < totalDurationMs + 20000) {
        // Regra do Usuário: "AI PÕE JÁ VAI COMEÇAR O SEGUNDO TEMPO"
        if (timer.getAttribute('data-ht-state') !== 'starting') {
          timer.setAttribute('data-ht-state', 'starting');
          timer.innerHTML = `
          <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
            <span class="jogo-status" style="background:#009c3b; color:#fff; font-weight:900; padding:6px 14px; border-radius:6px; font-size:11px; letter-spacing:0.8px; text-transform:uppercase; box-shadow:0 2px 8px rgba(0,156,59,0.35); display:inline-block; animation:pulseIntervalo 1.5s infinite;">JÁ VAI COMEÇAR O SEGUNDO TEMPO</span>
          </div>
        `;
        }
      } else {
        // Regra do Usuário: "AI TIRA E POE O CRONOMETRO DO 2°T"
        const secondHalfSecs = 45 * 60 + Math.floor((elapsedMs - totalDurationMs - 20000) / 1000);
        const sMins = Math.floor(secondHalfSecs / 60);
        const sSecs = secondHalfSecs % 60;
        const display2T = `${String(sMins).padStart(2, '0')}:${String(sSecs).padStart(2, '0')}`;
        const digitsEl = timer.querySelector('.match-intervalo-digits');
        const periodEl = timer.querySelector('.match-clock-period-text');
        if (digitsEl && periodEl && periodEl.textContent === '2°T') {
          if (digitsEl.textContent !== display2T) digitsEl.textContent = display2T;
        } else {
          timer.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; justify-content:center;">
              <div style="display:inline-flex; align-items:center; gap:5px; font-size:11px; font-weight:900; color:var(--green); text-transform:uppercase; letter-spacing:0.5px;">
                <span class="match-clock-period-text">2°T</span>
              </div>
              <div class="match-intervalo-digits" style="font-size:18px; font-weight:900; color:var(--blue-deep); margin-top:2px; font-family:'Sora',sans-serif; letter-spacing:0.5px;">${display2T}</div>
              <div style="margin-top:4px;">
                <span class="jogo-status" style="background:var(--green); color:#fff; font-weight:900; padding:4px 12px; border-radius:6px; font-size:11px; letter-spacing:0.8px; text-transform:uppercase; display:inline-block;">EM ANDAMENTO</span>
              </div>
            </div>
          `;
        }
      }
    });

    const tickerClock = $('tickerLiveClock');
    if (tickerClock) {
      const now = new Date();
      const h = now.getHours();
      let msg1 = "Bom dia", msg2 = "Que o seu dia seja maravilhoso!";
      if (h >= 12 && h < 18) { msg1 = "Boa tarde"; msg2 = "Uma excelente tarde para você!"; }
      else if (h >= 18 && h <= 23) { msg1 = "Boa noite"; msg2 = "Uma noite abençoada para você!"; }
      else if (h < 6) { msg1 = "Boa madrugada"; msg2 = "Aproveite a tranquilidade!"; }
      tickerClock.innerHTML = `<span style="color:#fff; font-weight:800;">${msg1}, agora são exatamente</span> <span style="color:var(--yellow); font-weight:900; margin:0 6px; font-size:16px;">${String(h).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}</span> <span style="color:#fff; font-weight:800;"> ${msg2}</span>`;
    }
  }, 1000);

  // Volume control & audio progress
  $('volume')?.addEventListener('input', (e: any) => {
    const v = parseFloat(e.target.value);
    const curr = getActiveAudio();
    const other = getInactiveAudio();
    if (curr && !isFadingOutTrack) curr.volume = v;
    if (other && !isFadingOutTrack) other.volume = v;
  });

  const previewAudio = $('itunesPreview') as HTMLAudioElement;
  if (previewAudio) {
    previewAudio.addEventListener('timeupdate', () => {
      document.querySelectorAll('.preview-bar').forEach((b: any) => b.style.width = '0%');
      if (currentPreviewId && previewAudio.duration) {
        const bar = document.querySelector(`#prog_${currentPreviewId} .preview-bar`) as HTMLElement;
        if (bar) bar.style.width = (previewAudio.currentTime / previewAudio.duration * 100) + '%';
      }
    });
  }

  const podAudio = $('podcastAudio') as HTMLAudioElement;
  const podProgress = $('podProgress') as HTMLElement;
  const podProgressBar = $('podProgressBar');
  if (podAudio && podProgress) {
    podAudio.addEventListener('timeupdate', () => {
      if (podAudio.duration && isFinite(podAudio.duration) && podAudio.duration > 0) {
        podProgress.style.width = `${(podAudio.currentTime / podAudio.duration) * 100}%`;
      }
    });
    podAudio.addEventListener('play', () => {
      stopStreamingVoxHD(0);
      stopAllOtherMedia('podcast');
      const icon = $('podPlayIcon');
      if (icon) icon.className = 'fa-solid fa-pause';
      setLogotipoPiscando(true);
      isRadioDuckedForPodcast = false;
      podAudio.volume = 1.0;
    });
    podAudio.addEventListener('pause', () => {
      if (podAudio.ended || isPodcastPlayingVinheta) return;
      const icon = $('podPlayIcon');
      if (icon) icon.className = 'fa-solid fa-play';
      setLogotipoPiscando(false);
      isRadioDuckedForPodcast = false;
    });
  }
  if (podProgressBar && podAudio) {
    podProgressBar.addEventListener('click', (e: any) => {
      const rect = podProgressBar.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      podAudio.currentTime = pos * podAudio.duration;
    });
  }

  // =========================================================================
  // JANELA DE URGENTE: NOTÍCIAS DE ONTEM E DE HOJE A CADA 5 MINUTOS
  // "aparecer a cada 5 minutos com uma noticia urgente passando a noticia e
  //  quando terminar a primeira noticia urgente ele some e espera mais 5 minutos para aparecer,
  //  pode manter hoje e a hora"
  // =========================================================================
  let urgentNewsIndex = 0;
  let urgentCycleTimeout: any = null;
  let urgentAnimationTimeout: any = null;

  const urgentNewsItems: Array<{ data: string; hora: string; fonte: string; titulo: string }> = [
    // APENAS NOTÍCIAS DE HOJE CONFORME SOLICITADO
    { data: 'HOJE', hora: '', fonte: 'GE • AO VIVO', titulo: 'CBF homologa escala especial de arbitragem e confirma uso de tecnologia avançada de linha de impedimento no Brasileirão Série A e Série B.' },
    { data: 'HOJE', hora: '', fonte: 'UOL ESPORTE', titulo: 'Conmebol anuncia premiação recorde e confirma regulamento das próximas fases da Libertadores e Copa Sul-Americana.' },
    { data: 'HOJE', hora: '', fonte: 'ESPN BRASIL', titulo: 'Janela de transferências entra na reta decisiva e clubes do futebol brasileiro aceleram registros oficiais no BID.' },
    { data: 'HOJE', hora: '', fonte: 'LANCE!', titulo: 'Flamengo, Palmeiras e Botafogo finalizam preparação tática com força máxima para rodada eletrizante no fim de semana.' },
    { data: 'HOJE', hora: '', fonte: 'CNN BRASIL', titulo: 'Seleção Brasileira: Comissão técnica monitora atletas no Brasil e na Europa para a nova convocação das Eliminatórias.' },
    { data: 'HOJE', hora: '', fonte: 'GE • SÉRIE B', titulo: 'Brasileirão Série B: Disputa pelo acesso pega fogo com Santos, Novorizontino, Sport e Mirassol separados por poucos pontos.' },
    { data: 'HOJE', hora: '', fonte: 'GAZETA ESPORTIVA', titulo: 'Corinthians e São Paulo definem esquemas táticos e contam com o apoio de arenas lotadas para os clássicos.' },
    { data: 'HOJE', hora: '', fonte: 'BAND ESPORTE', titulo: 'Copa do Brasil: CBF realiza vistoria técnica nas arenas e define plano de operação das semifinais.' },
    { data: 'HOJE', hora: '', fonte: 'G1 • ESPORTE', titulo: 'STJD julga recursos da rodada e publica acórdão unânime com novas diretrizes de conduta esportiva e integridade nos estádios.' },
    { data: 'HOJE', hora: '', fonte: 'ESTADÃO ESPORTES', titulo: 'Clubes do futebol brasileiro assinam acordo estratégico para modernização da gestão e ampliação das transmissões ao vivo.' }
  ];

  function fecharUrgentNews() {
    const bar = $('urgentNewsBar');
    if (bar) bar.classList.remove('active');

    if (urgentAnimationTimeout) {
      clearTimeout(urgentAnimationTimeout);
      urgentAnimationTimeout = null;
    }

    // Avança para a próxima notícia e programa para surgir após exatamente 5 minutos (300 segundos)
    if (urgentCycleTimeout) clearTimeout(urgentCycleTimeout);
    urgentNewsIndex = (urgentNewsIndex + 1) % urgentNewsItems.length;
    urgentCycleTimeout = setTimeout(exibirNoticiaUrgente, 5 * 60 * 1000); // 5 minutos
  }
  window.fecharUrgentNews = fecharUrgentNews;

  function exibirNoticiaUrgente() {
    if (urgentNewsItems.length === 0) return;
    const item = urgentNewsItems[urgentNewsIndex % urgentNewsItems.length];
    const bar = $('urgentNewsBar');
    const dateEl = $('urgentDateBadge');
    const timeEl = $('urgentTimeBadge');
    const headlineEl = $('urgentHeadlineText');

    if (!bar) return;

    // Regra 3: "outra coisa esta falando hoje as 11 se agora aonde é 7 horas arruma isso, veja se a noticia é de hoje quero noticias de hoje e nao de ontem"
    const now = new Date();
    // Gera horário realista baseado no horário atual da pessoa (ex: 5 a 25 minutos atrás no dia de hoje)
    const offsetMin = (urgentNewsIndex * 6) % 35;
    const itemDate = new Date(now.getTime() - offsetMin * 60 * 1000);
    const horaFormatada = `${String(itemDate.getHours()).padStart(2, '0')}:${String(itemDate.getMinutes()).padStart(2, '0')}`;
    
    if (timeEl) timeEl.innerText = horaFormatada;
    if (dateEl) {
      dateEl.innerText = 'HOJE';
      dateEl.className = 'urgent-date-badge urgent-today';
    }

    if (headlineEl) {
      // Reinicia animação da notícia passando
      headlineEl.style.animation = 'none';
      void headlineEl.offsetWidth; // reflow
      headlineEl.innerText = item.titulo;

      // Regra 3: "a noticias esta passando muito rapido quero lento e quando terminar a ultima letra espere 2 segundos e some"
      const passSecs = Math.max(34, Math.round(item.titulo.length * 0.28));
      headlineEl.style.animation = `urgentCrawlPass ${passSecs}s linear forwards`;

      // Quando terminar a última letra de passar, espera exatamente 2 segundos e some:
      headlineEl.onanimationend = () => {
        setTimeout(() => {
          fecharUrgentNews();
        }, 2000);
      };

      if (urgentAnimationTimeout) clearTimeout(urgentAnimationTimeout);
      urgentAnimationTimeout = setTimeout(() => {
        fecharUrgentNews();
      }, (passSecs + 3.5) * 1000);
    }

    // Surge a janela elegante de urgente
    bar.classList.add('active');
  }

  window.triggerUrgentNews = () => {
    if (urgentCycleTimeout) clearTimeout(urgentCycleTimeout);
    exibirNoticiaUrgente();
  };

  function initUrgentNewsWindow() {
    const closeBtn = $('urgentCloseBtn');
    if (closeBtn) closeBtn.onclick = () => fecharUrgentNews();

    // Surge a primeira notícia urgente 2 segundos após abertura, passa a notícia, some e espera 5 minutos para a próxima
    setTimeout(() => {
      exibirNoticiaUrgente();
    }, 2000);
  }

  let mitvCurrentPageIndex = 0;
  const MITV_CHANNELS_PER_PAGE = 4;

  async function fetchMiTvGuide() {
    try {
      const res = await fetch('/api/mitv/programacao');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          mitvChannelsList = data;
          renderMiTvChannels();
        }
      }
    } catch {}
  }

  function renderMiTvChannels() {
    if (!mitvChannelsList || mitvChannelsList.length === 0) return;

    const renderChannelCardHtml = (ch: any) => {
      const ongoing = ch.programs?.find((p: any) => p.isOngoing) || ch.programs?.[0] || {
        time: '10:00',
        title: 'Programação ao Vivo',
        category: 'Variedades',
        synopsis: 'Acompanhe as reportagens e o conteúdo exclusivo da emissora.',
        image: 'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=600&q=80',
        progress: 50,
        isLive: false
      };

      const fallbackTvImg = 'https://images.unsplash.com/photo-1526470608268-f674ce90ebd4?auto=format&fit=crop&w=600&q=80';
      const progImg = ongoing.image || fallbackTvImg;
      const progTime = ongoing.time || '10:00';
      const isLive = ongoing.isLive === true;
      const chNameEsc = escapeDailyHtml(ch.name || 'TV');
      const chInitial = escapeDailyHtml((ch.name || 'T').trim().charAt(0).toUpperCase());
      const chBadgeSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#002776" stroke="#ffdf00" stroke-width="2"/><text x="20" y="21" font-family="sans-serif" font-size="18" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="central">${chInitial}</text></svg>`
      )}`;
      const logoProxySrc = ch.logo ? `/api/image-proxy?url=${encodeURIComponent(ch.logo)}` : chBadgeSvg;
      const progProxySrc = `/api/image-proxy?url=${encodeURIComponent(progImg)}`;
      const logoHtml = ch.logo
        ? `<img class="mitv-channel-logo" src="${ch.logo}" alt="${chNameEsc}" referrerpolicy="no-referrer" onerror="if(!this.dataset.pxy){this.dataset.pxy='1';this.src='${logoProxySrc}';}else{this.onerror=null;this.src='${chBadgeSvg}';}" />`
        : `<img class="mitv-channel-logo" src="${chBadgeSvg}" alt="${chNameEsc}" />`;

      return `
        <div class="mitv-channel-card">
          <div class="mitv-channel-top">
            ${logoHtml}
            <span class="mitv-channel-name">${chNameEsc}</span>
          </div>
          <div class="mitv-banner-wrapper">
            <img class="mitv-banner-img" src="${progImg}" alt="${escapeDailyHtml(ongoing.title || '')}" referrerpolicy="no-referrer" onerror="if(!this.dataset.pxy){this.dataset.pxy='1';this.src='${progProxySrc}';}else{this.onerror=null;this.src='${fallbackTvImg}';}" />
          </div>
          <div class="mitv-progress-track">
            <div class="mitv-progress-bar" style="width: ${ongoing.progress || 50}%"></div>
          </div>
          <div class="mitv-details-box">
            <div class="mitv-title-row">
              <span class="mitv-time-orange">${progTime}</span>
              ${isLive ? `<span class="mitv-vivo-badge">VIVO</span>` : ''}
              <span class="mitv-title-text" title="${escapeDailyHtml(ongoing.title || '')}">${escapeDailyHtml(ongoing.title || '')}</span>
            </div>
            ${ongoing.category ? `<div class="mitv-category-text">${escapeDailyHtml(ongoing.category)}</div>` : ''}
            ${ongoing.synopsis ? `<div class="mitv-synopsis-text">${escapeDailyHtml(ongoing.synopsis)}</div>` : ''}
          </div>
        </div>
      `;
    };

    const pageGrid = $('mitvPageChannelsGrid');
    if (pageGrid) {
      pageGrid.innerHTML = mitvChannelsList.map(renderChannelCardHtml).join('');
    }

    const grid = $('mitvChannelsGrid');
    const indicator = $('mitvPageIndicator');
    if (grid) {
      const totalPages = Math.ceil(mitvChannelsList.length / MITV_CHANNELS_PER_PAGE);
      if (mitvCurrentPageIndex >= totalPages) mitvCurrentPageIndex = 0;
      if (mitvCurrentPageIndex < 0) mitvCurrentPageIndex = Math.max(0, totalPages - 1);

      const start = mitvCurrentPageIndex * MITV_CHANNELS_PER_PAGE;
      const end = Math.min(start + MITV_CHANNELS_PER_PAGE, mitvChannelsList.length);
      const visible = mitvChannelsList.slice(start, end);

      if (indicator) {
        indicator.innerText = `Canais ${start + 1}-${end} de ${mitvChannelsList.length}`;
      }
      grid.innerHTML = visible.map(renderChannelCardHtml).join('');
    }
  }

  (window as any).nextMiTvPage = () => {
    mitvCurrentPageIndex++;
    renderMiTvChannels();
  };

  (window as any).prevMiTvPage = () => {
    mitvCurrentPageIndex--;
    renderMiTvChannels();
  };

  function initMiTvGuide() {
    renderMiTvChannels();
    fetchMiTvGuide();
    // Regra 2: A cada 2 minutos troca a programação / avança para os próximos 4 canais e busca atualizações do mi.tv
    setInterval(() => {
      mitvCurrentPageIndex++;
      fetchMiTvGuide();
    }, 2 * 60 * 1000);
  }

  // Regra 1: "OS NOMES DO JOGADORES QUE FIZERAM OS GOLS DEBAIXO DO ESCUDO DOS TIMES TROCAM A CADA 4 SEGUNDOS EXEMPLO JOAO 1°T 30 DEPOIS DE 4 SEGUNDOS ARTUR 1°T 39 DEPOIS DE 4 SEGUNDOS LUCAS 1°T 46 AI 4 SEGUNDOS VOLTA PARA O INICIO ATE O ULTIMO NOME."
  function startEventsRotator() {
    setInterval(() => {
      const rotators = document.querySelectorAll('.time-events-rotator');
      rotators.forEach((rotatorEl: Element) => {
        const total = parseInt(rotatorEl.getAttribute('data-total-slides') || '0', 10);
        if (total <= 1) return;
        const curIdx = parseInt(rotatorEl.getAttribute('data-current-index') || '0', 10);
        const nextIdx = (curIdx + 1) % total;

        const currentSlide = rotatorEl.querySelector(`.event-slide[data-slide-index="${curIdx}"]`) as HTMLElement;
        const nextSlide = rotatorEl.querySelector(`.event-slide[data-slide-index="${nextIdx}"]`) as HTMLElement;

        if (currentSlide) {
          currentSlide.classList.remove('active-slide');
        }
        if (nextSlide) {
          nextSlide.classList.add('active-slide');
        }

        rotatorEl.setAttribute('data-current-index', String(nextIdx));
      });
    }, 4000);
  }

  // Regra 9: Catálogo de Filmes, Séries e Desenhos espelhando RedeCanais
  let catalogoFilmes: any[] = [...CATALOGO_COMPLETO_FILMES_DATA];
  let filmesFiltrados: any[] = [];
  let generoSelecionado = 'todos';
  let termoBuscaFilmes = '';

  async function carregarFilmesRedeCanais() {
    const container = $('listaFilmesContainer');
    if (!container) return;
    aplicarFiltrosFilmes();
    try {
      const res = await fetch('/api/redecanais/filmes?type=all&page=1');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.movies) && data.movies.length > 0) {
        const liveSeen = new Set<string>();
        const liveMovies: any[] = [];
        data.movies.forEach((m: any) => {
          const key = (m.title || '').toLowerCase();
          if (key && !liveSeen.has(key)) {
            liveSeen.add(key);
            liveMovies.push(m);
          }
        });
        const remainingFallback = catalogoFilmes.filter(m => !liveSeen.has((m.title || '').toLowerCase()));
        catalogoFilmes = [...liveMovies, ...remainingFallback];
        aplicarFiltrosFilmes();
      }
    } catch {}
  }

  function aplicarFiltrosFilmes() {
    const container = $('listaFilmesContainer');
    if (!container) return;

    let resultado = [...catalogoFilmes];
    if (termoBuscaFilmes.trim()) {
      const t = termoBuscaFilmes.toLowerCase().trim();
      resultado = resultado.filter(f => (f.title || '').toLowerCase().includes(t));
    }

    if (generoSelecionado !== 'todos') {
      if (generoSelecionado === 'filmes') {
        resultado = resultado.filter(f => f.category === 'filme' || (!f.category && !(f.title || '').toLowerCase().includes('temporada')));
      } else if (generoSelecionado === 'series') {
        resultado = resultado.filter(f => f.category === 'serie' || (f.title || '').toLowerCase().includes('temporada') || (f.title || '').toLowerCase().includes('episódio') || (f.title || '').toLowerCase().includes('serie'));
      } else if (generoSelecionado === 'desenho' || generoSelecionado === 'desenhos') {
        resultado = resultado.filter(f => f.category === 'desenho' || f.category === 'anime' || (f.title || '').toLowerCase().includes('desenho') || (f.title || '').toLowerCase().includes('animação') || (f.title || '').toLowerCase().includes('animacao'));
      } else if (generoSelecionado === '2026') {
        resultado = resultado.filter(f => (f.title || '').includes('2026'));
      } else if (generoSelecionado === '1080p') {
        resultado = resultado.filter(f => (f.quality === '1080p' || (f.title || '').includes('1080p')));
      } else if (generoSelecionado === 'dublado') {
        resultado = resultado.filter(f => (f.audio === 'Dublado' || (f.title || '').toLowerCase().includes('dublado')));
      } else if (generoSelecionado === 'acao') {
        resultado = resultado.filter(f => {
          const s = (f.title || '').toLowerCase();
          return s.includes('ação') || s.includes('acao') || s.includes('guerra') || s.includes('fúria') || s.includes('missão') || s.includes('jogo');
        });
      } else if (generoSelecionado === 'ficcao') {
        resultado = resultado.filter(f => {
          const s = (f.title || '').toLowerCase();
          return s.includes('ficção') || s.includes('ficcao') || s.includes('alien') || s.includes('planeta') || s.includes('mundo') || s.includes('futuro');
        });
      }
    }

    filmesFiltrados = resultado;
    renderizarGridFilmes();
  }

  function renderizarGridFilmes() {
    const container = $('listaFilmesContainer');
    if (!container) return;
    if (filmesFiltrados.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: var(--text-3);">
          <i class="fa-solid fa-film" style="font-size: 32px; margin-bottom: 12px; opacity: 0.4;"></i>
          <p style="font-size: 15px; font-weight: 700;">Nenhum título encontrado para este filtro.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filmesFiltrados.slice(0, 48).map((filme) => {
      const escapedTitle = (filme.title || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
      const escapedEmbed = (filme.embedUrl || filme.url || '').replace(/'/g, "\\'");
      const escapedUrl = (filme.url || '').replace(/'/g, "\\'");
      const catLabel = filme.category === 'serie' ? 'Série' : (filme.category === 'desenho' || filme.category === 'anime' ? 'Desenho' : 'Filme');
      const catBg = filme.category === 'serie' ? '#8b5cf6' : (filme.category === 'desenho' || filme.category === 'anime' ? '#f59e0b' : 'var(--blue)');

      const posterSrc = resolvePosterDisplayUrl(filme.poster || '', filme.title || '', catLabel);
      const escFTitle = (filme.title || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
      const escFCat = (catLabel || '').replace(/'/g, "\\'");
      const escFRawPoster = (filme.poster || '').replace(/'/g, "\\'");

      return `
        <div class="filme-card">
          <div class="filme-poster-wrap" onclick="window.abrirPlayerFilme('${escapedUrl}', '${escapedTitle}', '${escapedEmbed}')">
            <span style="position:absolute; top:8px; left:8px; background:${catBg}; color:#fff; font-size:10px; font-weight:900; padding:2px 8px; border-radius:6px; text-transform:uppercase; z-index:3; box-shadow:0 2px 6px rgba(0,0,0,0.4);">${catLabel}</span>
            <span class="filme-badge-quality">${filme.quality || 'HD'}</span>
            <span class="filme-badge-audio">${filme.audio || 'Dublado'}</span>
            <img src="${posterSrc}" alt="${escapedTitle}" class="filme-poster-img" loading="lazy" referrerpolicy="no-referrer" onerror="window.handlePosterImgError && window.handlePosterImgError(this, '${escFTitle}', '${escFCat}', '${escFRawPoster}');" />
            <div class="filme-overlay-play">
              <div class="filme-play-icon"><i class="fa-solid fa-play"></i></div>
            </div>
          </div>
          <div class="filme-info-wrap">
            <h4 class="filme-title-text" title="${escapedTitle}">${filme.title}</h4>
            <button class="filme-btn-watch" onclick="window.abrirPlayerFilme('${escapedUrl}', '${escapedTitle}', '${escapedEmbed}')">
              <i class="fa-solid fa-circle-play"></i> Assistir Agora
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  window.filtrarFilmes = (termo: string) => {
    termoBuscaFilmes = termo || '';
    aplicarFiltrosFilmes();
  };

  window.filtrarFilmesGenero = (genero: string, btn?: HTMLElement) => {
    generoSelecionado = genero || 'todos';
    if (btn) {
      document.querySelectorAll('.filme-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }
    aplicarFiltrosFilmes();
  };

  window.abrirPlayerFilme = (url: string, title: string, embedUrl: string, sinopse?: string) => {
    const modal = $('moviePlayerModal');
    const iframe = $('moviePlayerIframe') as HTMLIFrameElement;
    const titleEl = $('moviePlayerTitle');
    const extLink = $('moviePlayerExternalLink') as HTMLAnchorElement;
    const sinopseWrap = $('moviePlayerSinopseWrap');
    const sinopseText = $('moviePlayerSinopseText');
    if (!modal) return;
    if (titleEl) titleEl.textContent = title || 'Assistir Filme';
    if (extLink) extLink.href = url || embedUrl || '#';
    if (iframe) iframe.src = embedUrl || url;
    if (sinopseWrap && sinopseText) {
      if (sinopse) {
        sinopseText.textContent = sinopse;
        sinopseWrap.style.display = 'block';
      } else {
        sinopseWrap.style.display = 'none';
      }
    }
    modal.style.display = 'flex';
  };

  window.fecharPlayerFilme = () => {
    const modal = $('moviePlayerModal');
    const iframe = $('moviePlayerIframe') as HTMLIFrameElement;
    if (modal) modal.style.display = 'none';
    if (iframe) iframe.src = 'about:blank';
  };

  function getBrasiliaHourMinuteNow(): { hour: number; minute: number; dayOfYear: number } {
    const now = new Date();
    let hour = now.getHours();
    let minute = now.getMinutes();
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(now).split(':');
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (!isNaN(h)) hour = h % 24;
      if (!isNaN(m)) minute = m % 60;
    } catch {}
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
    return { hour, minute, dayOfYear };
  }

  function getLiveRedeCanaisDestaqueAtual(advanceTickerCursor: boolean = false): LiveRedeCanaisItem {
    const { hour, minute, dayOfYear } = getBrasiliaHourMinuteNow();
    // Horários por gênero conforme programado:
    // 00:00-05:59 = Filmes | 06:00-11:59 = Séries | 12:00-17:59 = Animes | 18:00-23:59 = Desenhos / Novelas / Doramas
    const slot6h = Math.floor(hour / 6);
    const slotKey = slot6h === 0 ? 'filme' : (slot6h === 1 ? 'serie' : (slot6h === 2 ? 'anime' : 'outros'));

    let livePool: LiveRedeCanaisItem[] = [];
    if (slotKey === 'filme') {
      livePool = liveRedeCanaisByCat.filme;
    } else if (slotKey === 'serie') {
      livePool = liveRedeCanaisByCat.serie;
    } else if (slotKey === 'anime') {
      livePool = liveRedeCanaisByCat.anime;
    } else {
      // Intercala Desenhos, Novelas e Doramas sem repetir
      const maxLen = Math.max(liveRedeCanaisByCat.desenho.length, liveRedeCanaisByCat.novela.length, liveRedeCanaisByCat.dorama.length);
      for (let i = 0; i < maxLen; i++) {
        if (liveRedeCanaisByCat.desenho[i]) livePool.push(liveRedeCanaisByCat.desenho[i]);
        if (liveRedeCanaisByCat.novela[i]) livePool.push(liveRedeCanaisByCat.novela[i]);
        if (liveRedeCanaisByCat.dorama[i]) livePool.push(liveRedeCanaisByCat.dorama[i]);
      }
    }

    if (livePool.length > 0) {
      if (advanceTickerCursor) {
        const startIdx = tickerRedeCanaisCursorByCat[slotKey] || 0;
        let chosen = livePool[startIdx % livePool.length];
        for (let offset = 0; offset < livePool.length; offset++) {
          const cand = livePool[(startIdx + offset) % livePool.length];
          if (!recentTickerDestaqueShownIds.includes(cand.id)) {
            chosen = cand;
            tickerRedeCanaisCursorByCat[slotKey] = (startIdx + offset + 1) % livePool.length;
            break;
          }
        }
        recentTickerDestaqueShownIds.push(chosen.id);
        if (recentTickerDestaqueShownIds.length > Math.max(8, Math.floor(livePool.length * 0.7))) {
          recentTickerDestaqueShownIds.shift();
        }
        return chosen;
      }

      // No card principal: muda a cada 30 minutos com rotação única por dia + slot de 30min dentro do gênero do horário
      const slot30MinOfDay = hour * 2 + (minute >= 30 ? 1 : 0);
      const uniqueIndex = ((dayOfYear * 48) + slot30MinOfDay) % livePool.length;
      return livePool[uniqueIndex];
    }

    const fb = getDestaqueRedeCanaisAtual();
    return {
      id: fb.id,
      categoria: fb.categoria,
      categoriaLabel: fb.categoriaLabel,
      categoriaCor: fb.categoriaCor,
      titulo: fb.titulo,
      poster: fb.poster,
      sinopse: fb.sinopse,
      qualidade: fb.qualidade,
      audio: fb.audio,
      ano: fb.ano,
      url: fb.url,
      embedUrl: fb.embedUrl
    };
  }

  async function carregarCatalogoLiveRedeCanaisHome() {
    try {
      const res = await fetch('/api/redecanais/filmes?type=all');
      if (!res.ok) return;
      const data = await res.json();
      const movies = Array.isArray(data?.movies) ? data.movies : [];
      if (movies.length === 0) return;

      const byCat: Record<string, LiveRedeCanaisItem[]> = {
        filme: [], serie: [], anime: [], desenho: [], novela: [], dorama: []
      };
      const colorMap: Record<string, string> = {
        filme: '#3b82f6',
        serie: '#8b5cf6',
        anime: '#ec4899',
        desenho: '#f59e0b',
        novela: '#10b981',
        dorama: '#06b6d4'
      };
      const labelMap: Record<string, string> = {
        filme: 'Filme',
        serie: 'Série',
        anime: 'Anime',
        desenho: 'Desenho',
        novela: 'Novela',
        dorama: 'Dorama'
      };
      const seenTitles = new Set<string>();
      for (const m of movies) {
        const cat = String(m?.category || 'filme').toLowerCase();
        if (!byCat[cat]) continue;
        const cleanTitle = String(m?.title || '').trim();
        if (!cleanTitle || seenTitles.has(cleanTitle.toLowerCase())) continue;
        seenTitles.add(cleanTitle.toLowerCase());
        byCat[cat].push({
          id: String(m.id || `rc_${cat}_${byCat[cat].length}`),
          categoria: cat,
          categoriaLabel: m.categoriaLabel || labelMap[cat] || 'Destaque',
          categoriaCor: colorMap[cat] || '#3b82f6',
          titulo: cleanTitle,
          poster: String(m.poster || ''),
          sinopse: String(m.sinopse || `Assista ${cleanTitle} completo em alta qualidade no catálogo RedeCanais.`),
          qualidade: String(m.quality || 'Full HD'),
          audio: String(m.audio || 'Dublado'),
          ano: String(m.ano || 'Lançamento'),
          url: String(m.url || 'https://redecanais.by/'),
          embedUrl: String(m.embedUrl || m.url || 'https://redecanais.by/')
        });
      }
      if (byCat.filme.length > 0 || byCat.serie.length > 0 || byCat.anime.length > 0 || byCat.desenho.length > 0 || byCat.novela.length > 0) {
        liveRedeCanaisByCat.filme = byCat.filme;
        liveRedeCanaisByCat.serie = byCat.serie;
        liveRedeCanaisByCat.anime = byCat.anime;
        liveRedeCanaisByCat.desenho = byCat.desenho;
        liveRedeCanaisByCat.novela = byCat.novela;
        liveRedeCanaisByCat.dorama = byCat.dorama;
        liveRedeCanaisLoaded = true;
        // Atualiza o catálogo da aba Filmes caso esteja aberta e força atualização imediata do card da Home
        const cardEl = $('redecanaisDestaqueCard');
        if (cardEl) cardEl.removeAttribute('data-destaque-id');
        renderDestaqueRedeCanaisHome();
      }
    } catch {}
  }

  function renderDestaqueRedeCanaisHome() {
    const cardEl = $('redecanaisDestaqueCard');
    if (!cardEl) return;

    // A cada 30 minutos rotaciona automaticamente entre Filmes, Séries, Animes, Desenhos e Novelas direto do site original sem repetir
    const destaque = getLiveRedeCanaisDestaqueAtual(false);
    if (!destaque) return;

    const currentCardId = cardEl.getAttribute('data-destaque-id');
    const targetCardId = `${destaque.id}_${liveRedeCanaisLoaded ? 'live' : 'init'}`;
    if (currentCardId === targetCardId) {
      return;
    }
    cardEl.setAttribute('data-destaque-id', targetCardId);

    const escapedTitle = (destaque.titulo || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
    const escapedCat = (destaque.categoriaLabel || '').replace(/'/g, "\\'");
    const escapedRawPoster = (destaque.poster || '').replace(/'/g, "\\'");
    const escapedEmbed = (destaque.embedUrl || destaque.url || 'https://redecanais.by/').replace(/'/g, "\\'");
    const escapedUrl = (destaque.url || 'https://redecanais.by/').replace(/'/g, "\\'");
    const proxiedHomePoster = resolvePosterDisplayUrl(destaque.poster || '', destaque.titulo, destaque.categoriaLabel);

    cardEl.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px; align-items:center; justify-content:center; text-align:center; margin:0 auto; width:100%; max-width:680px;">
        <div style="position:relative; width:150px; min-width:150px; height:220px; border-radius:14px; overflow:hidden; box-shadow:0 8px 24px rgba(0,0,0,0.18); border:2.5px solid ${destaque.categoriaCor}; flex-shrink:0; margin:0 auto; background:rgba(0,39,118,0.08);">
          <img src="${proxiedHomePoster}" referrerpolicy="no-referrer" alt="${escapedTitle}" style="width:100%; height:100%; object-fit:cover; display:block;" onerror="window.handlePosterImgError && window.handlePosterImgError(this, '${escapedTitle}', '${escapedCat}', '${escapedRawPoster}');" />
          <span style="position:absolute; top:8px; left:8px; background:${destaque.categoriaCor}; color:#ffffff; font-size:10px; font-weight:900; padding:3px 8px; border-radius:6px; text-transform:uppercase; box-shadow:0 2px 6px rgba(0,0,0,0.4);">
            ${destaque.categoriaLabel}
          </span>
        </div>
        <div style="width:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; gap:8px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:6px;">
            <span style="background:rgba(0,156,59,0.12); color:var(--green); font-size:10.5px; font-weight:800; padding:2px 8px; border-radius:6px; border:1px solid rgba(0,156,59,0.25);">
              ${destaque.qualidade}
            </span>
            <span style="background:rgba(0,39,118,0.1); color:var(--blue-deep); font-size:10.5px; font-weight:800; padding:2px 8px; border-radius:6px; border:1px solid rgba(0,39,118,0.2);">
              ${destaque.audio}
            </span>
            <span style="font-size:11px; font-weight:700; color:var(--text-3);">
              ${destaque.ano}
            </span>
          </div>
          <h4 style="font-size:clamp(16px, 3vw, 20px); font-weight:900; color:var(--blue-deep); margin:0 auto; line-height:1.25; text-align:center;">
            ${destaque.titulo}
          </h4>
          <p style="font-size:13px; line-height:1.5; color:var(--text-2); margin:0 auto; font-weight:500; text-align:center; max-width:580px;">
            ${destaque.sinopse}
          </p>
          <div style="display:flex; justify-content:center; align-items:center; gap:10px; margin-top:8px;">
            <button onclick="window.abrirPlayerFilme('${escapedUrl}', '${escapedTitle}', '${escapedEmbed}')" style="background:linear-gradient(135deg, var(--green), #007a2e); color:#ffffff; border:none; padding:10px 24px; border-radius:99px; font-size:12.5px; font-weight:900; cursor:pointer; display:inline-flex; align-items:center; gap:8px; box-shadow:0 4px 14px rgba(0,156,59,0.35); text-transform:uppercase; letter-spacing:0.5px; margin:0 auto;">
              <i class="fa-solid fa-circle-play"></i> Assistir Agora
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Interatividade do Carrossel do Atacadão (se passar o mouse para direita ou arrastar no celular ele volta)
  function initApoiadoresMarqueeInteractivity() {
    const container = document.querySelector('.apoiadores-marquee-container') as HTMLElement;
    const track = document.querySelector('.apoiadores-marquee-track') as HTMLElement;
    if (!container || !track) return;

    let touchStartX = 0;
    let restoreTimeout: any = null;

    const setDirection = (reverse: boolean) => {
      clearTimeout(restoreTimeout);
      track.style.animationDirection = reverse ? 'reverse' : 'normal';
      track.style.animationPlayState = 'running';
      if (reverse) {
        restoreTimeout = setTimeout(() => {
          track.style.animationDirection = 'normal';
        }, 3500);
      }
    };

    container.addEventListener('mousemove', (e: MouseEvent) => {
      if (e.movementX > 2) {
        setDirection(true); // mouse movendo para a direita: volta!
      } else if (e.movementX < -2) {
        setDirection(false); // mouse movendo para a esquerda: normal
      }
    });

    container.addEventListener('touchstart', (e: TouchEvent) => {
      if (e.touches && e.touches[0]) {
        touchStartX = e.touches[0].clientX;
      }
    }, { passive: true });

    container.addEventListener('touchmove', (e: TouchEvent) => {
      if (e.touches && e.touches[0]) {
        const currentX = e.touches[0].clientX;
        const diffX = currentX - touchStartX;
        if (diffX > 15) {
          setDirection(true); // dedo passando para a direita no celular: volta!
        } else if (diffX < -15) {
          setDirection(false);
        }
      }
    }, { passive: true });

    container.addEventListener('touchend', () => {
      clearTimeout(restoreTimeout);
      restoreTimeout = setTimeout(() => {
        track.style.animationDirection = 'normal';
      }, 3500);
    }, { passive: true });
  }

  window.selecionarCategoriaDestaque = () => {
    const cardEl = $('redecanaisDestaqueCard');
    if (cardEl) cardEl.removeAttribute('data-destaque-id');
    renderDestaqueRedeCanaisHome();
  };

  // Loader hide
  const loader = $('loader');
  if (loader) {
    loader.classList.add('hidden');
    setTimeout(() => { loader.style.display = 'none'; }, 400);
  }

  // Startup UI síncrona imediata + requisições de rede escalonadas após load para carregamento instantâneo em links compartilhados
  renderDestaqueRedeCanaisHome();
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    renderDestaqueRedeCanaisHome();
  }, 30000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarCatalogoLiveRedeCanaisHome();
  }, 10 * 60 * 1000);
  renderInitialNewsGrids();
  renderCachedMatch();
  renderPedidos();
  updateProgramacao();
  checkTop3Reset();
  renderLikedSongsTicker();
  initPodcastUI();
  initUrgentNewsWindow();
  initLogotipoVinhetaListeners();
  startEventsRotator();
  initApoiadoresMarqueeInteractivity();

  scheduleAfterPageLoad(50, () => {
    void loadHomeNews();
    void carregarServicosExternos();
  });
  scheduleAfterPageLoad(250, () => {
    void carregarAudiosNoticiasEmAudio();
  });
  setInterval(() => {
    void carregarAudiosNoticiasEmAudio();
  }, 5 * 60 * 1000);
  scheduleAfterPageLoad(900, () => {
    void carregarCatalogoLiveRedeCanaisHome();
  });

  // VÍDEO DA PÁGINA INÍCIO (3 playlists em sequência contínua 24h): TIMELINE CONTÍNUA 24H SILENCIOSA NO AR MESMO SEM NINGUÉM NA PÁGINA
  function initHomePlaylistVideoStrip() {
    const hostEl = $('homePlaylistYtHost');
    if (!hostEl) return;

    const HOME_PLAYLIST_IDS = [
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
    const HOME_ANCHOR_VIDEO_IDS = [
      'k6M5C-oKw9k', '0habxsuXW4g', 's1ysoohV_zA',
      'umMIcZODm2k', 'KnKL6lM1q40', 'IhZo29wScUs', 'KQ6zr6kCPj8', 'TIy3n2b7V9k',
      'v7rXgogsqs0', 'apgVoAfDELc', 'Tqdi6BZUWr4', 'kNJPalON82E', 'LYsaKn8FRhc',
      'L3b2gRB7YVc', 'ZBlFB8_nelU', 'OH6mv_pCZFU', 'inI4ifVJ0NU', 't8FLEIFIAfQ',
      'v26bo3dX08Y', 'i_hHtddroyk', 'v9mGFXaL5z4', 'GdiWYvwh86c', 'Tw6vosUnGdc',
      '8XNaPX6MKlU', 'EDxR5OzuKgE', 'DyGNfbKkMVE'
    ];
    const HOME_INITIAL_VIDEO_ID = HOME_ANCHOR_VIDEO_IDS[0];
    const isMobileViewport = () => typeof window !== 'undefined' && window.innerWidth <= 768;

    let ytPlayer: any = null;
    let homeVideoUserUnmuted = false;
    let timelineClockOffsetMs = 0;
    let timelineEpochSec = 1700000000;
    let timelineVideos: Array<{ videoId: string; title: string; durationSec: number }> = [
      { videoId: 'k6M5C-oKw9k', title: 'Ne-Yo - Miss Independent', durationSec: 240 },
      { videoId: '0habxsuXW4g', title: 'Mariah Carey - We Belong Together', durationSec: 205 },
      { videoId: 's1ysoohV_zA', title: 'The Human League - Human', durationSec: 225 },
      ...HOME_ANCHOR_VIDEO_IDS.slice(3).map((videoId, i) => ({
        videoId,
        title: `Clipe Musical ${i + 4}`,
        durationSec: 240
      }))
    ];
    let currentPlayingIdx = 0;
    let activeLoadedVideoId = '';
    let timelineDataLoaded = false;

    const computeContinuousPosition = () => {
      const list = timelineVideos;
      const total = list.reduce((acc, v) => acc + Math.max(45, Number(v.durationSec) || 240), 0) || 240;
      const nowSec = Math.floor((Date.now() + timelineClockOffsetMs) / 1000);
      let pos = ((nowSec - timelineEpochSec) % total + total) % total;
      for (let i = 0; i < list.length; i++) {
        const dur = Math.max(45, Number(list[i].durationSec) || 240);
        if (pos < dur) {
          return { index: i, videoId: list[i].videoId, startSeconds: Math.max(0, Math.floor(pos)) };
        }
        pos -= dur;
      }
      return { index: 0, videoId: list[0]?.videoId || HOME_INITIAL_VIDEO_ID, startSeconds: 0 };
    };

    const syncFullscreenIcon = () => {
      const wrap = $('homePlaylistVideoWrap');
      const icon = $('homeVideoFullscreenIcon');
      const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      const isExpanded = Boolean(fsEl || wrap?.classList.contains('is-expanded-fullscreen'));
      if (icon) icon.className = isExpanded ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
    };

    document.addEventListener('fullscreenchange', () => {
      const wrap = $('homePlaylistVideoWrap');
      const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (!fsEl && wrap) wrap.classList.remove('is-expanded-fullscreen');
      syncFullscreenIcon();
    });

    window.toggleHomeVideoFullscreen = () => {
      const wrap = $('homePlaylistVideoWrap') as any;
      if (!wrap) return;
      const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen();
        }
        wrap.classList.remove('is-expanded-fullscreen');
        syncFullscreenIcon();
        return;
      }
      if (wrap.classList.contains('is-expanded-fullscreen')) {
        wrap.classList.remove('is-expanded-fullscreen');
        syncFullscreenIcon();
        return;
      }
      if (wrap.requestFullscreen) {
        wrap.requestFullscreen().then(() => {
          syncFullscreenIcon();
        }).catch(() => {
          wrap.classList.add('is-expanded-fullscreen');
          syncFullscreenIcon();
        });
      } else if (wrap.webkitRequestFullscreen) {
        try {
          wrap.webkitRequestFullscreen();
          syncFullscreenIcon();
        } catch {
          wrap.classList.add('is-expanded-fullscreen');
          syncFullscreenIcon();
        }
      } else {
        wrap.classList.add('is-expanded-fullscreen');
        syncFullscreenIcon();
      }
    };

    const updateSoundBtnUi = () => {
      const btn = $('homeVideoSoundToggleBtn');
      const icon = $('homeVideoSoundIcon');
      const label = $('homeVideoSoundLabel');
      if (!btn || !icon || !label) return;
      btn.classList.toggle('is-unmuted', homeVideoUserUnmuted);
      icon.className = homeVideoUserUnmuted ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
      label.textContent = homeVideoUserUnmuted ? 'Mudo' : 'Som';
      btn.setAttribute('aria-label', homeVideoUserUnmuted ? 'Silenciar vídeo e voltar rádio 100%' : 'Ativar som do vídeo');
    };

    const applyVideoSoundState = (enableSound: boolean) => {
      homeVideoUserUnmuted = enableSound;
      setRadioSilencedForHomeVideo(enableSound);
      updateSoundBtnUi();
    };

    const soundBtn = $('homeVideoSoundToggleBtn');
    if (soundBtn && !(soundBtn as any).__soundToggleBound) {
      (soundBtn as any).__soundToggleBound = true;
      soundBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!ytPlayer) return;
        try {
          if (!homeVideoUserUnmuted) {
            ytPlayer.unMute?.();
            ytPlayer.setVolume?.(100);
            ytPlayer.playVideo?.();
            applyVideoSoundState(true);
          } else {
            ytPlayer.mute?.();
            applyVideoSoundState(false);
          }
        } catch {}
      });
    }

    const loadVideoAtTimelinePos = (targetIdx: number, startSeconds: number) => {
      if (!ytPlayer || !timelineVideos.length) return;
      const safeIdx = ((targetIdx % timelineVideos.length) + timelineVideos.length) % timelineVideos.length;
      const item = timelineVideos[safeIdx];
      currentPlayingIdx = safeIdx;
      activeLoadedVideoId = item.videoId;
      try {
        ytPlayer.loadVideoById?.({
          videoId: item.videoId,
          startSeconds: Math.max(0, startSeconds),
          suggestedQuality: isMobileViewport() ? 'small' : 'medium'
        });
        ytPlayer.unloadModule?.('captions');
        ytPlayer.unloadModule?.('cc');
        if (homeVideoUserUnmuted) {
          ytPlayer.unMute?.();
          ytPlayer.setVolume?.(100);
        } else {
          ytPlayer.mute?.();
        }
        ytPlayer.playVideo?.();
      } catch {}
    };

    const mountYtPlayer = () => {
      const YTGlobal = (window as any).YT;
      if (!YTGlobal || !YTGlobal.Player || ytPlayer) return;
      const initialPos = computeContinuousPosition();
      currentPlayingIdx = initialPos.index;
      activeLoadedVideoId = initialPos.videoId;

      try {
        ytPlayer = new YTGlobal.Player('homePlaylistYtHost', {
          videoId: initialPos.videoId,
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            start: initialPos.startSeconds,
            cc_load_policy: 0,
            cc_lang_pref: 'none',
            hl: 'pt',
            iv_load_policy: 3,
            modestbranding: 1,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin
          },
          events: {
            onReady: (ev: any) => {
              try {
                ev.target.setPlaybackQuality?.(isMobileViewport() ? 'small' : 'medium');
                ev.target.unloadModule?.('captions');
                ev.target.unloadModule?.('cc');
                const freshPos = computeContinuousPosition();
                currentPlayingIdx = freshPos.index;
                if (freshPos.videoId !== activeLoadedVideoId || freshPos.startSeconds > 8) {
                  loadVideoAtTimelinePos(freshPos.index, freshPos.startSeconds);
                } else {
                  ev.target.mute?.();
                  ev.target.seekTo?.(freshPos.startSeconds, true);
                  ev.target.playVideo?.();
                }
                homeVideoUserUnmuted = false;
                setRadioSilencedForHomeVideo(false);
                updateSoundBtnUi();
              } catch {}
            },
            onStateChange: (ev: any) => {
              if (ev.data === 0) {
                const nextIdx = (currentPlayingIdx + 1) % Math.max(1, timelineVideos.length);
                loadVideoAtTimelinePos(nextIdx, 0);
              } else if (ev.data === -1 || ev.data === 1 || ev.data === 3) {
                try {
                  ev.target.unloadModule?.('captions');
                  ev.target.unloadModule?.('cc');
                  if (homeVideoUserUnmuted) {
                    ev.target.unMute?.();
                    ev.target.setVolume?.(100);
                  } else {
                    ev.target.mute?.();
                  }
                } catch {}
              }
            },
            onError: () => {
              setTimeout(() => {
                const nextIdx = (currentPlayingIdx + 1) % Math.max(1, timelineVideos.length);
                loadVideoAtTimelinePos(nextIdx, 0);
              }, 1000);
            }
          }
        });
      } catch {}
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && ytPlayer) {
        const pos = computeContinuousPosition();
        try {
          const playerState = ytPlayer.getPlayerState?.();
          if (pos.videoId !== activeLoadedVideoId || playerState !== 1) {
            loadVideoAtTimelinePos(pos.index, pos.startSeconds);
          }
        } catch {}
      }
    });

    (window as any).ensureHomePlaylistMutedPlaying = () => {
      if (ytPlayer) {
        try {
          if (!homeVideoUserUnmuted) ytPlayer.mute?.();
          const playerState = ytPlayer.getPlayerState?.();
          if (playerState !== 1) {
            const pos = computeContinuousPosition();
            loadVideoAtTimelinePos(pos.index, pos.startSeconds);
          } else {
            ytPlayer.playVideo?.();
          }
        } catch {}
      }
    };

    const ensureYouTubeApiLoaded = () => {
      if ((window as any).YT && (window as any).YT.Player) {
        mountYtPlayer();
        return;
      }
      const prevReady = (window as any).onYouTubeIframeAPIReady;
      (window as any).onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') {
          try { prevReady(); } catch {}
        }
        mountYtPlayer();
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    };

    const fetchTimelineAndBoot = async () => {
      try {
        const resp = await fetch(
          `/api/youtube/playlist-timeline?lists=${encodeURIComponent(HOME_PLAYLIST_IDS.join(','))}&anchors=${encodeURIComponent(HOME_ANCHOR_VIDEO_IDS.join(','))}`,
          { cache: 'no-store' }
        );
        if (resp.ok) {
          const data: any = await resp.json();
          if (data && Array.isArray(data.videos) && data.videos.length > 0) {
            timelineVideos = data.videos;
            if (typeof data.epochStartSec === 'number') timelineEpochSec = data.epochStartSec;
            if (typeof data.serverNowMs === 'number' && data.serverNowMs > 0) {
              timelineClockOffsetMs = data.serverNowMs - Date.now();
            }
            timelineDataLoaded = true;
            if (ytPlayer) {
              const pos = computeContinuousPosition();
              if (pos.videoId !== activeLoadedVideoId) {
                loadVideoAtTimelinePos(pos.index, pos.startSeconds);
              }
            }
          }
        }
      } catch {}
      if (!timelineDataLoaded || !ytPlayer) {
        ensureYouTubeApiLoaded();
      }
    };

    updateSoundBtnUi();
    syncFullscreenIcon();
    void fetchTimelineAndBoot();
    ensureYouTubeApiLoaded();
  }

  let oTempoNewsVideosList: Array<{ id: string; title: string; link: string; youtubeId: string; thumbnail: string; embedUrl: string }> = [];
  let activeOTempoVideoIndex: number | null = null;

  function renderOTempoNewsVideos() {
    const grid = $('oTempoNewsVideosGrid');
    if (!grid || oTempoNewsVideosList.length === 0) return;

    const newSignature = oTempoNewsVideosList.map(v => `${v.youtubeId}:${v.title}`).join('|');
    const prevSignature = grid.getAttribute('data-videos-sig') || '';
    if (prevSignature === newSignature) {
      return;
    }
    grid.setAttribute('data-videos-sig', newSignature);
    activeOTempoVideoIndex = null;

    grid.innerHTML = oTempoNewsVideosList.slice(0, 4).map((v, idx) => `
      <div class="otempo-video-card" onclick="window.playOTempoNewsVideo && window.playOTempoNewsVideo(${idx}, event)">
        <div class="otempo-video-thumb-box" id="otempoVideoBox_${idx}">
          <img src="${escapeTickerText(v.thumbnail)}" alt="${escapeTickerText(v.title)}" loading="lazy" />
          <div class="otempo-video-play-overlay">
            <div class="otempo-video-play-circle">
              <i class="fa-solid fa-play"></i>
            </div>
          </div>
        </div>
        <div class="otempo-video-card-body">
          <h4 class="otempo-video-title">${escapeTickerText(v.title)}</h4>
        </div>
      </div>
    `).join('');
  }

  window.playOTempoNewsVideo = (idx: number, ev?: any) => {
    if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
    const v = oTempoNewsVideosList[idx];
    if (!v) return;
    if (activeOTempoVideoIndex === idx) return;

    if (activeOTempoVideoIndex !== null && oTempoNewsVideosList[activeOTempoVideoIndex]) {
      const oldBox = $(`otempoVideoBox_${activeOTempoVideoIndex}`);
      const oldV = oTempoNewsVideosList[activeOTempoVideoIndex];
      if (oldBox && oldV) {
        oldBox.innerHTML = `
          <img src="${escapeTickerText(oldV.thumbnail)}" alt="${escapeTickerText(oldV.title)}" loading="lazy" />
          <div class="otempo-video-play-overlay">
            <div class="otempo-video-play-circle"><i class="fa-solid fa-play"></i></div>
          </div>
        `;
      }
    }

    const box = $(`otempoVideoBox_${idx}`);
    if (!box) return;
    activeOTempoVideoIndex = idx;
    box.innerHTML = `<iframe src="${escapeTickerText(v.embedUrl)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen title="${escapeTickerText(v.title)}"></iframe>`;
  };

  let lastOTempoVideosFetchAt = 0;
  async function carregarOTempoNewsVideos(force = false) {
    const now = Date.now();
    if (!force && lastOTempoVideosFetchAt > 0 && now - lastOTempoVideosFetchAt < 90000) return;
    lastOTempoVideosFetchAt = now;
    try {
      const r = await fetch(`/api/otempo/videos?_=${now}`, { cache: 'no-store' });
      if (r.ok) {
        const list = await r.json();
        if (Array.isArray(list) && list.length > 0) {
          oTempoNewsVideosList = list.slice(0, 4);
          renderOTempoNewsVideos();
        }
      }
    } catch {}
  }

  function initHomeApoiadoresRotator() {
    const stage = $('homeApoiadorRotativoCard');
    if (!stage || !APOIADORES_DATA || APOIADORES_DATA.length === 0) return;
    let homeApoiadorIdx = 0;

    const renderCurrentHomeApoiador = () => {
      const ap = APOIADORES_DATA[homeApoiadorIdx % APOIADORES_DATA.length];
      homeApoiadorIdx = (homeApoiadorIdx + 1) % APOIADORES_DATA.length;
      stage.innerHTML = `
        <div class="home-apoiador-rotativo-card" key="${escapeTickerText(ap.id)}">
          <div class="home-apoiador-logo-wrap">
            <img src="${escapeTickerText(ap.logo)}" alt="${escapeTickerText(ap.nome)}" />
          </div>
          ${ap.badge ? `<span style="background: rgba(0,156,59,0.1); color: var(--green); font-size: 10px; font-weight: 900; padding: 3px 10px; border-radius: 99px; text-transform: uppercase;">${escapeTickerText(ap.badge)}</span>` : ''}
          <div style="font-size: 11px; font-weight: 800; color: var(--green); text-transform: uppercase;">
            ${escapeTickerText(ap.categoria)}
          </div>
          <strong style="font-family: 'Sora', sans-serif; font-size: 17px; color: var(--blue-deep); line-height: 1.25;">
            ${escapeTickerText(ap.nome)}
          </strong>
          <p style="font-size: 13px; color: var(--text-2); line-height: 1.5; max-width: 560px; margin: 0 0 6px 0;">
            ${escapeTickerText(ap.descricao)}
          </p>
          <a
            class="sponsor-zap"
            href="${escapeTickerText(ap.whatsappUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            style="justify-content: center; padding: 9px 22px; font-size: 12.5px;"
          >
            <i class="fa-brands fa-whatsapp"></i> Falar no WhatsApp
          </a>
        </div>
      `;
    };

    renderCurrentHomeApoiador();
    setInterval(renderCurrentHomeApoiador, 5000);
  }

  renderDailyPlayedSongsPanel();
  initHomeApoiadoresRotator();

  scheduleAfterPageLoad(150, () => {
    pollVoxHDStreamMetadata();
    initHomePlaylistVideoStrip();
  });
  scheduleAfterPageLoad(450, () => {
    buscarPlacarGeral();
    pollAudioRecognitionNowPlaying();
    void carregarEspnNbaResultados();
    void carregarEspnNflResultados();
  });
  scheduleAfterPageLoad(1000, () => {
    void syncDailyPlayedSongsFromServer();
    void ensureNotifServiceWorker();
  });
  scheduleAfterPageLoad(1500, () => {
    void carregarOTempoNewsVideos();
    void carregarEspnNbaResultados();
    void carregarEspnNflResultados();
    void carregarEspnMmaFightcenter();
  });

  setInterval(checkDailySongsRollover, 30000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void syncDailyPlayedSongsFromServer();
  }, 30000);
  window.addEventListener('focus', () => {
    void carregarOTempoNewsVideos();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkDailySongsRollover();
      void syncDailyPlayedSongsFromServer();
      void carregarOTempoNewsVideos();
    }
  });

  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    buscarPlacarGeral();
  }, 30000);

  let lastTvGuideMinuteKey = getSaoPauloNowMinutes();
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const curSpMin = getSaoPauloNowMinutes();
    if (curSpMin !== lastTvGuideMinuteKey) {
      lastTvGuideMinuteKey = curSpMin;
      if (cachedTvGuideList && cachedTvGuideList.length > 0) {
        renderTvGuideCards(cachedTvGuideList);
      }
    }
    const countdownEls = document.querySelectorAll('.match-countdown-live');
    if (countdownEls.length === 0) return;
    countdownEls.forEach(el => {
      const matchId = el.getAttribute('data-match-id');
      if (!matchId) return;
      const match = placarAgendados.find(m => m.id === matchId) || 
                    placarAndamento.find(m => m.id === matchId) || 
                    placarIntervalo.find(m => m.id === matchId);
      if (match) {
        const textSpan = el.querySelector('.countdown-text');
        if (textSpan) {
          textSpan.textContent = formatCountdownRemaining(match);
        }
      }
    });
  }, 1000);

  setInterval(carregarAudiosNoticiasEmAudio, 10 * 60 * 1000); // Verifica e alterna Notícias em Áudio (rotação a cada 2 horas)
  setInterval(carregarOfertasAtacadao, 30 * 60 * 1000);

  // O placar da TV e a Bolinha 3D aparecem exclusivamente quando houver gol real (dispararNotificacaoGol)

  scheduleAfterPageLoad(80, () => {
    if (noticiasHojeList.length === 0) void loadHomeNews();
  });

  scheduleAfterPageLoad(1200, () => {
    initMiTvGuide();
    carregarPresenteDiarioTransMundial();
  });

  scheduleAfterPageLoad(3200, () => {
    loadFutebolNews();
    loadEntretenimentoNews();
    loadPoliticaNews();
    loadPodcastImagesNews();
  });

  scheduleAfterPageLoad(4200, () => {
    carregarOfertasAtacadao();
    carregarNoticiasAmoMeuPet();
    carregarAudiosNoticiasEmAudio();
    fetchAllStatesWeather().then(w => { weatherDataByRegion = w; });
    verificarFutebolNaTvAlertaLetreiro();
  });

  // Regra do Usuário: "no letreiro noticias e informações e tudo a cada 1 hora é para atualizar tudo."
  let ultimoHourSeedLetreiro = getHourlyTickerSeed();
  function atualizarTudoDoLetreiroACadaUmaHora() {
    const novoSeed = getHourlyTickerSeed();
    ultimoHourSeedLetreiro = novoSeed;
    recentTickerFingerprints.length = 0;

    // Avança e atualiza todas as seções horárias (OFERTA ATACADÃO, CLICKBUS, BOA CONVIVÊNCIA, notícias, clima e dicas)
    currentAtacadaoIndex = (currentAtacadaoIndex + 1) % Math.max(1, ATACADAO_PROMOCOES_DATA.length);
    currentClickbusIndex = (currentClickbusIndex + 1) % Math.max(1, clickbusPromosList.length || CLICKBUS_PROMOCOES_DATA.length);
    currentEtiquetaIndex = (currentEtiquetaIndex + 1) % Math.max(1, ETIQUETA_SOCIAL_DATA.length);
    currentSaudeIndex = (currentSaudeIndex + 1) % Math.max(1, SAUDE_PREVENCAO_EXERCICIOS.length);
    currentVendasIndex = (currentVendasIndex + 1) % Math.max(1, PRODUTOS_VENDAS_DATA.length);
    currentViagensIndex = (currentViagensIndex + 1) % Math.max(1, viagensPromocoesList.length || 1);
    currentModaIndex = (getDayOfYear() + 1) % Math.max(1, ESTILO_E_MODA.length);

    loadHomeNews();
    loadFutebolNews();
    loadEntretenimentoNews();
    loadPoliticaNews();
    carregarServicosExternos();
    carregarOfertasAtacadao();
    carregarNoticiasAmoMeuPet();
    carregarAudiosNoticiasEmAudio();
    carregarPresenteDiarioTransMundial();
    carregarEfemeridesEAniversariantes();
    carregarTodasAsNovasNoticias();
    carregarOTempoNewsVideos();
    updateProgramacao();
    fetchAllStatesWeather().then(w => { weatherDataByRegion = w; });
  }

  // Verifica a virada de cada hora e também executa a atualização completa a cada 1 hora
  setInterval(() => {
    const seedAgora = getHourlyTickerSeed();
    if (seedAgora !== ultimoHourSeedLetreiro) {
      atualizarTudoDoLetreiroACadaUmaHora();
    }
  }, 60 * 1000);

  setInterval(carregarOfertasAtacadao, 15 * 60 * 1000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarServicosExternos();
  }, 180000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarTodasAsNovasNoticias();
    void loadHomeNews();
  }, 8 * 60 * 1000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarEspnNbaResultados();
  }, 90 * 1000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarEspnNflResultados();
  }, 120 * 1000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarEspnMmaFightcenter();
  }, 120 * 1000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    void carregarOTempoNewsVideos();
  }, 5 * 60 * 1000);
  setInterval(carregarPresenteDiarioTransMundial, 60 * 60 * 1000);
  setInterval(carregarNoticiasAmoMeuPet, 15 * 60 * 1000);
  setInterval(() => {
    if (typeof document !== 'undefined' && document.hidden) return;
    verificarFutebolNaTvAlertaLetreiro();
  }, 60 * 1000);

  function fecharPopupApoiador() {
    const modal = $('apoiadorPopupModal');
    if (modal) modal.style.display = 'none';
  }

  function exibirPopupApoiador() {
    // Pop-ups na tela removidos a pedido do usuário
  }

  window.fecharPopupApoiador = fecharPopupApoiador;
  window.exibirPopupApoiador = exibirPopupApoiador;

  updatePlayerLed('Brasil Líder FM 87,9', 'Ao Vivo 24h');
  updateListeners();

  syncVolumeUI();
  renderPedidoMusicalTicker();

  // Session handling — nunca voltar à tela de abertura depois de entrar e manter a rádio tocando
  if (hasPreviouslyEnteredSite()) {
    persistSiteEnteredMarkers();
    const overlay = $('siteAberturaOverlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      overlay.style.display = 'none';
      overlay.style.pointerEvents = 'none';
    }
    iniciarSite();
    hasSessionStartedStream = true;
    userManuallyPaused = false;
    setTimeout(() => {
      if (!userManuallyPaused && hasSessionStartedStream) {
        startStreamingVoxHD();
      }
    }, 150);
  } else {
    siteJaIniciado = false;
  }

  // Proteção para bloqueio de tela (Lock Screen / Background Audio) no celular
  document.addEventListener('visibilitychange', () => {
    const ra = getActiveAudio();
    if (document.visibilityState === 'hidden') {
      // 1. Pausa o vídeo de desenhos para o iOS/Android não suspender a aba por causa do vídeo
      const vid = $('retroCartoonVideo') as HTMLVideoElement;
      if (vid && !vid.paused) {
        vid.pause();
      }
      // 2. Se a rádio estava tocando, garante que o volume esteja correto e continue sem interrupção
      if (ra && (isPlaying || hasSessionStartedStream) && !userManuallyPaused && !isStartingVoxhdStream) {
        clearRadioFade();
        try { ra.volume = getUserVolume(); } catch {}
        if (ra.paused) {
          ra.play().catch(() => {});
        }
      }
      configMediaSession();
    } else if (document.visibilityState === 'visible') {
      // Tela destravada pelo usuário
      if (hasPreviouslyEnteredSite()) {
        persistSiteEnteredMarkers();
      }
      const overlay = $('siteAberturaOverlay');
      if (siteJaIniciado && overlay) {
        overlay.classList.add('fade-out');
        overlay.style.display = 'none';
        overlay.style.pointerEvents = 'none';
      }
      if (hasSessionStartedStream && !userManuallyPaused && !isStartingVoxhdStream && (pausedByExternalFocus || !ra || ra.paused || ra.ended)) {
        pausedByExternalFocus = false;
        startStreamingVoxHD({ forceReload: true });
      }
      const curPage = sessionStorage.getItem('radio_active_page');
      if (curPage === 'page-desenhos') {
        const vid = $('retroCartoonVideo') as HTMLVideoElement;
        if (vid && vid.paused) {
          vid.play().catch(() => {});
        }
      }
      configMediaSession();
    }
  });

  window.addEventListener('pageshow', () => {
    if (hasPreviouslyEnteredSite()) {
      persistSiteEnteredMarkers();
    }
    if (siteJaIniciado) {
      document.body.classList.add('site-iniciado');
      const overlay = $('siteAberturaOverlay');
      if (overlay) {
        overlay.classList.add('fade-out');
        overlay.style.display = 'none';
        overlay.style.pointerEvents = 'none';
      }
    }
    const ra = getActiveAudio();
    if (hasSessionStartedStream && !userManuallyPaused && !isStartingVoxhdStream && (pausedByExternalFocus || !ra || ra.paused || ra.ended)) {
      pausedByExternalFocus = false;
      startStreamingVoxHD({ forceReload: true });
    }
  });
}
