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

test('LED greetings match time of day across morning, afternoon, evening, and dawn', () => {
  assert.equal(getLedGreetingByHour(8, 0).greeting, 'BOM DIA!');
  assert.equal(getLedGreetingByHour(14, 0).greeting, 'BOA TARDE!');
  assert.equal(getLedGreetingByHour(20, 0).greeting, 'BOA NOITE!');
  assert.equal(getLedGreetingByHour(2, 0).greeting, 'BOA MADRUGADA!');
});

test('LED sequence includes Toca Tudo Lider, optional Tocando Agora, greeting phrase, and Sao Paulo HH:MM time', () => {
  // 15:30 UTC -> 12:30 in America/Sao_Paulo (UTC-3)
  const sampleDate = new Date('2026-12-17T15:30:00Z');
  const spTime = getSaoPauloHourMinute(sampleDate);
  assert.equal(spTime.hhmm, '12:30');

  const withoutMusic = buildLedDisplaySequence({ hasValidMusic: false, now: sampleDate, phraseIndex: 0 });
  assert.deepEqual(withoutMusic, [
    { phase: 'toca_tudo_lider', label: '', text: 'TOCA TUDO LÍDER' },
    { phase: 'saudacao', label: 'BOA TARDE!', text: 'A RÁDIO BRASIL LÍDER DESEJA PARA VOCÊ UMA ÓTIMA TARDE!' },
    { phase: 'hora_certa', label: 'HORA CERTA:', text: '12:30' },
  ]);

  const withMusic = buildLedDisplaySequence({
    hasValidMusic: true,
    artist: 'Bruno Mars',
    song: 'Locked Out of Heaven',
    now: sampleDate,
    phraseIndex: 1,
  });
  assert.deepEqual(withMusic, [
    { phase: 'toca_tudo_lider', label: '', text: 'TOCA TUDO LÍDER' },
    { phase: 'tocando', label: 'TOCANDO AGORA:', text: 'BRUNO MARS - LOCKED OUT OF HEAVEN' },
    { phase: 'saudacao', label: 'BOA TARDE!', text: 'MÚSICA BOA E INFORMAÇÃO AO VIVO NA RÁDIO BRASIL LÍDER FM!' },
    { phase: 'hora_certa', label: 'HORA CERTA:', text: '12:30' },
  ]);
});
