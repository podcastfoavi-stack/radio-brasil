import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSantaChristmasBubbleText,
  computeHourlySingerIndex,
  sanitizeSingleGoalScorerName,
  shouldShowNbaOnHome,
  buildLedDisplaySequence,
  getLedGreetingByHour,
  getSaoPauloHourMinute,
  shouldKeepMatchWithScorers,
  cleanScorerPlayerNameOnly,
  isValidPlayerName,
  getDailyZodiacSignInfo,
  selectHomeNbaGameForDisplay,
  stripPermittedLiveTagsFromTitle,
  isGenericAoVivoPlaceholder,
  splitCastHostArtistSong,
  decodeHtmlEntities,
  parseGoogleNewsRssItems,
} from './radio-rules';

test('Santa Christmas countdown shows exact days remaining until Dec 25 in Sao Paulo', () => {
  // 2026-12-16 noon SP (15:00 UTC) -> 9 days
  assert.equal(
    getSantaChristmasBubbleText(new Date('2026-12-16T15:00:00Z')),
    'Faltam 9 dias para o Natal!'
  );
  // 2026-12-17 -> 8 days
  assert.equal(
    getSantaChristmasBubbleText(new Date('2026-12-17T15:00:00Z')),
    'Faltam 8 dias para o Natal!'
  );
  // 2026-12-24 -> 1 day
  assert.equal(
    getSantaChristmasBubbleText(new Date('2026-12-24T15:00:00Z')),
    'Falta 1 dia para o Natal!'
  );
  // 2026-12-25 -> Feliz Natal!
  assert.equal(
    getSantaChristmasBubbleText(new Date('2026-12-25T15:00:00Z')),
    'Feliz Natal!'
  );
});

test('Gospel singers A-Z advances deterministically every 1 hour (60 minutes)', () => {
  const hourMs = 60 * 60 * 1000;
  const baseSlot = 1000 * hourMs;
  assert.equal(computeHourlySingerIndex(baseSlot, 10), 0);
  assert.equal(computeHourlySingerIndex(baseSlot + hourMs - 1000, 10), 0);
  assert.equal(computeHourlySingerIndex(baseSlot + hourMs, 10), 1);
  assert.equal(computeHourlySingerIndex(baseSlot + 2 * hourMs + 5000, 10), 2);
  assert.equal(computeHourlySingerIndex(baseSlot + 10 * hourMs, 10), 0);
  assert.equal(computeHourlySingerIndex(baseSlot, 0), 0);
});

test('TV scoreboard scorer sanitizer keeps strictly one single goal scorer', () => {
  assert.equal(sanitizeSingleGoalScorerName('Pedro'), 'Pedro');
  assert.equal(sanitizeSingleGoalScorerName('Arrascaeta, Pedro 34\''), 'Pedro');
  assert.equal(sanitizeSingleGoalScorerName('⚽ Gabigol • Pedro'), 'Pedro');
  assert.equal(sanitizeSingleGoalScorerName(''), '');
});

test('Goal.com Initial. Surname scorer names and own-goals are preserved intact and validated', () => {
  assert.equal(cleanScorerPlayerNameOnly('M. Martins'), 'M. Martins');
  assert.equal(cleanScorerPlayerNameOnly('D. Queiroz'), 'D. Queiroz');
  assert.equal(cleanScorerPlayerNameOnly('D. Truong (contra)'), 'D. Truong (contra)');
  assert.equal(cleanScorerPlayerNameOnly('De Bruyne'), 'De Bruyne');
  assert.equal(cleanScorerPlayerNameOnly('GABRIEL BARBOSA'), 'Gabriel');
  assert.equal(isValidPlayerName('M. Martins'), true);
  assert.equal(isValidPlayerName('D. Queiroz'), true);
  assert.equal(isValidPlayerName('D. Truong (contra)'), true);
  assert.equal(isValidPlayerName('M.'), false);
  assert.equal(isValidPlayerName('D. (contra)'), false);
});

test('Scored matches without confirmed goal scorers are excluded once details are fetched', () => {
  assert.equal(
    shouldKeepMatchWithScorers({
      homeScore: 0,
      awayScore: 0,
      confirmedGoalScorersCount: 0,
      hasDetailsFetched: true,
    }),
    true
  );
  assert.equal(
    shouldKeepMatchWithScorers({
      homeScore: 2,
      awayScore: 1,
      confirmedGoalScorersCount: 0,
      hasDetailsFetched: true,
      isRecentLiveGoal: false,
    }),
    false
  );
  assert.equal(
    shouldKeepMatchWithScorers({
      homeScore: 1,
      awayScore: 0,
      confirmedGoalScorersCount: 0,
      hasDetailsFetched: true,
      isRecentLiveGoal: true,
    }),
    true
  );
  assert.equal(
    shouldKeepMatchWithScorers({
      homeScore: 2,
      awayScore: 1,
      confirmedGoalScorersCount: 2,
      hasDetailsFetched: true,
    }),
    true
  );
});

test('Home NBA fallback never shows before initial soccer fetch or while live soccer exists', () => {
  assert.equal(
    shouldShowNbaOnHome({ hasCompletedInitialSoccerFetch: false, hasLiveSoccer: false, hasNbaOrNflGames: true }),
    false
  );
  assert.equal(
    shouldShowNbaOnHome({ hasCompletedInitialSoccerFetch: true, hasLiveSoccer: true, hasNbaOrNflGames: true }),
    false
  );
  assert.equal(
    shouldShowNbaOnHome({ hasCompletedInitialSoccerFetch: true, hasLiveSoccer: false, hasNbaOrNflGames: true }),
    true
  );
  assert.equal(
    shouldShowNbaOnHome({ hasCompletedInitialSoccerFetch: true, hasLiveSoccer: false, hasNbaOrNflGames: false }),
    false
  );
});

test('Home NBA selector starts with the earliest started live game and cycles sequentially', () => {
  const games = [
    { id: 'pre_later', homeName: 'Celtics', awayName: 'Heat', state: 'pre', isLive: false, dateIso: '2026-12-18T23:30:00Z' },
    { id: 'live_second', homeName: 'Suns', awayName: 'Nuggets', state: 'in', isLive: true, dateIso: '2026-12-18T21:30:00Z' },
    { id: 'live_first', homeName: 'Lakers', awayName: 'Warriors', state: 'in', isLive: true, dateIso: '2026-12-18T20:00:00Z' },
    { id: 'final_old', homeName: 'Bulls', awayName: 'Knicks', state: 'post', isFinal: true, dateIso: '2026-12-18T18:00:00Z' },
  ];
  const firstPick = selectHomeNbaGameForDisplay(games, 0);
  assert.equal(firstPick.total, 4);
  assert.equal(firstPick.game?.id, 'live_first');

  const secondPick = selectHomeNbaGameForDisplay(games, 1);
  assert.equal(secondPick.game?.id, 'live_second');

  const thirdPick = selectHomeNbaGameForDisplay(games, 2);
  assert.equal(thirdPick.game?.id, 'pre_later');

  const fourthPick = selectHomeNbaGameForDisplay(games, 3);
  assert.equal(fourthPick.game?.id, 'final_old');
});

test('Daily zodiac sign rotates cleanly per Sao Paulo day with image and prediction', () => {
  const day1 = new Date('2026-12-18T15:00:00Z');
  const day2 = new Date('2026-12-19T15:00:00Z');
  const z1 = getDailyZodiacSignInfo(day1);
  const z2 = getDailyZodiacSignInfo(day2);
  assert.notEqual(z1.key, z2.key);
  assert.ok(z1.iconUrl.startsWith('data:image/svg+xml'));
  assert.ok(z1.reading.length >= 15);

  const zCustom = getDailyZodiacSignInfo(day1, { [z1.key]: 'Previsão ao vivo especial de hoje para você.' });
  assert.equal(zCustom.reading, 'Previsão ao vivo especial de hoje para você.');
});

test('LED greetings match time of day across morning, afternoon, evening, and dawn', () => {
  assert.equal(getLedGreetingByHour(8, 0).greeting, 'BOM DIA!');
  assert.equal(getLedGreetingByHour(14, 0).greeting, 'BOA TARDE!');
  assert.equal(getLedGreetingByHour(20, 0).greeting, 'BOA NOITE!');
  assert.equal(getLedGreetingByHour(2, 0).greeting, 'BOA MADRUGADA!');
});

test('LED sequence excludes daily horoscope while keeping Toca Tudo Lider, listener greeting, music, greeting phrase, and Sao Paulo time', () => {
  // 15:30 UTC -> 12:30 in America/Sao_Paulo (UTC-3)
  const sampleDate = new Date('2026-12-17T15:30:00Z');
  const spTime = getSaoPauloHourMinute(sampleDate);
  assert.equal(spTime.hhmm, '12:30');
  const expectedZodiac = getDailyZodiacSignInfo(sampleDate);
  assert.ok(expectedZodiac.name.length > 0);
  assert.ok(expectedZodiac.iconUrl.startsWith('data:image/svg+xml'));
  assert.ok(expectedZodiac.reading.length >= 12);

  const withoutMusic = buildLedDisplaySequence({ hasValidMusic: false, now: sampleDate, phraseIndex: 0 });
  assert.deepEqual(withoutMusic, [
    { phase: 'toca_tudo_lider', label: '', text: 'TOCA TUDO LÍDER' },
    { phase: 'ouvinte_conectado', label: '', text: 'MAIS UM OUVINTE CONECTADO! SEJA BEM-VINDO!' },
    { phase: 'saudacao', label: 'BOA TARDE!', text: 'A RÁDIO BRASIL LÍDER DESEJA PARA VOCÊ UMA ÓTIMA TARDE!' },
    { phase: 'hora_certa', label: 'HORA CERTA:', text: '12:30' },
  ]);
  assert.equal(withoutMusic.some((s) => (s as any).phase === 'horoscopo_dia'), false);

  const withMusic = buildLedDisplaySequence({
    hasValidMusic: true,
    artist: 'Bruno Mars',
    song: 'Locked Out of Heaven',
    now: sampleDate,
    phraseIndex: 1,
  });
  assert.equal(withMusic.length, 5);
  assert.equal(withMusic[2]?.phase, 'tocando');
  assert.equal(withMusic[2]?.text, 'BRUNO MARS - LOCKED OUT OF HEAVEN');
  assert.equal(withMusic[3]?.phase, 'saudacao');
  assert.equal(withMusic[4]?.text, '12:30');
});

test('CastHost (Ao Vivo) songs pass validation while standalone Ao Vivo placeholders are rejected', () => {
  const parsed = splitCastHostArtistSong('Asa De Águia - Porto Seguro/Sabor Legal (Ao Vivo)');
  assert.deepEqual(parsed, {
    artist: 'Asa De Águia',
    song: 'Porto Seguro/Sabor Legal (Ao Vivo)',
  });
  assert.equal(
    isGenericAoVivoPlaceholder('Asa De Águia', 'Porto Seguro/Sabor Legal (Ao Vivo)'),
    false
  );
  assert.equal(
    stripPermittedLiveTagsFromTitle('Porto Seguro/Sabor Legal (Ao Vivo)'),
    'Porto Seguro/Sabor Legal'
  );
  assert.equal(isGenericAoVivoPlaceholder('Brasil Líder FM', 'Ao Vivo'), true);
  assert.equal(isGenericAoVivoPlaceholder('Programação', 'Ao Vivo 24h'), true);
  assert.equal(isGenericAoVivoPlaceholder('Asa De Águia', '(Ao Vivo)'), true);

  const withProgram = buildLedDisplaySequence({
    hasValidMusic: false,
    program: 'Diante do Altar',
    now: new Date('2026-12-18T15:30:00Z'),
  });
  assert.equal(withProgram[2]?.phase, 'tocando');
  assert.equal(withProgram[2]?.label, 'TOCANDO AGORA:');
  assert.equal(withProgram[2]?.text, 'DIANTE DO ALTAR');
});

test('decodeHtmlEntities and parseGoogleNewsRssItems clean CDATA, entities, source suffixes, and duplicates', () => {
  assert.equal(
    decodeHtmlEntities('<p>Sa&uacute;de &ndash; &ldquo;Nova vacina&rdquo; &#8211; 100% segura</p>'),
    'Saúde – “Nova vacina” – 100% segura'
  );
  const sampleXml = `
    <rss version="2.0"><channel>
      <item>
        <title><![CDATA[São Paulo bate 1 mil casos de Mpox; filas para vacinação - CNN Brasil]]></title>
        <link>https://news.google.com/rss/articles/abc123</link>
        <pubDate>Mon, 21 Dec 2026 19:45:58 GMT</pubDate>
        <source url="https://www.cnnbrasil.com.br">CNN Brasil</source>
      </item>
      <item>
        <title>São Paulo bate 1 mil casos de Mpox; filas para vacinação - CNN Brasil</title>
        <link>https://news.google.com/rss/articles/dup</link>
        <source>CNN Brasil</source>
      </item>
      <item>
        <title>Nova campanha de preven&ccedil;&atilde;o refor&ccedil;a atendimento nos postos - G1</title>
        <link>javascript:alert(1)</link>
        <pubDate>Tue, 22 Dec 2026 10:00:00 GMT</pubDate>
      </item>
      <item>
        <title>Curto</title>
        <link>https://example.com</link>
      </item>
    </channel></rss>
  `;
  const parsed = parseGoogleNewsRssItems(sampleXml, 10);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].title, 'São Paulo bate 1 mil casos de Mpox; filas para vacinação');
  assert.equal(parsed[0].source, 'CNN Brasil');
  assert.equal(parsed[0].link, 'https://news.google.com/rss/articles/abc123');
  assert.equal(parsed[1].source, 'G1');
  assert.equal(parsed[1].link, '');
});

