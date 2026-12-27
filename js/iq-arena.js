// Timed aptitude practice. Scores and progress are local to the browser.
const QUESTIONS_PER_LEVEL = 20;
const PASS_REQUIRED_COUNT = 10; // At least 10 out of 20 required to clear level
const STORAGE_KEY_PREFIX = 'er_iq_arena_v4_';

const LEVEL_RULES = [
  { level: 1, name: "Cadet Warmup", questions: 20, timeLimit: 300, passScore: 10 },
  { level: 2, name: "Speed Aspirant", questions: 20, timeLimit: 290, passScore: 10 },
  { level: 3, name: "Officer Sprint", questions: 20, timeLimit: 280, passScore: 10 },
  { level: 4, name: "Commander Drill", questions: 20, timeLimit: 270, passScore: 10 },
  { level: 5, name: "Apex Challenge", questions: 20, timeLimit: 260, passScore: 10 }
];

const MASTER_ENGLISH_BANK = [
  {"q": "Synonym of \"PERSPICACIOUS\":", "o": ["Dull-witted", "Astute & insightful", "Hesitant", "Verbose"], "a": 1, "why": "A perspicacious reader notices a hidden assumption in a question. Astute describes that ability to understand something quickly and accurately."},
  {"q": "Antonym of \"EPHEMERAL\":", "o": ["Transient", "Fleeting", "Perpetual", "Momentary"], "a": 2, "why": "An ephemeral puddle might disappear by noon. Perpetual means continuing indefinitely. Transient and fleeting point in the same direction as ephemeral."},
  {"q": "Which spelling means close observation of a location?", "o": ["Surveillance", "Surveilance", "Surveillence", "Survaillance"], "a": 0, "why": "Surveillance means close observation. Look for the sequence “eill” followed by “ance” in surveillance."},
  {"q": "Synonym of \"OBSEQUIOUS\":", "o": ["Defiant", "Servile & sycophantic", "Candid", "Indifferent"], "a": 1, "why": "An obsequious assistant agrees with every suggestion to please the manager. Servile describes that excessive eagerness to please."},
  {"q": "Antonym of \"PRODIGAL\":", "o": ["Extravagant", "Lavish", "Parsimonious", "Generous"], "a": 2, "why": "A prodigal spender wastes money freely. A parsimonious one is extremely reluctant to spend it. Lavish and extravagant reinforce the original sense."},
  {"q": "Which adjective describes a person who takes great care over their duties?", "o": ["Conscientious", "Consciencious", "Conscientous", "Consceintious"], "a": 0, "why": "Conscientious describes someone who takes care over a duty. Track the middle “scien” and finish with “tious”."},
  {"q": "Synonym of \"RECALCITRANT\":", "o": ["Compliant", "Obstinately defiant", "Docile", "Submissive"], "a": 1, "why": "A recalcitrant group resists instructions even after several reminders. Obstinate defiance fits that behaviour. Docile suggests a willingness to comply."},
  {"q": "Antonym of \"PUSILLANIMOUS\":", "o": ["Timid", "Cowardly", "Courageous", "Fearful"], "a": 2, "why": "A pusillanimous response shows a lack of courage. A courageous response faces the danger despite it. Timid and fearful describe the original response."},
  {"q": "Choose the correctly spelt description of a smooth, sweet voice.", "o": ["Mellifluous", "Melifluous", "Mellifluus", "Mellifluos"], "a": 0, "why": "Mellifluous describes a smooth, pleasant sound. Divide it into melli and fluous to see both l’s and the final vowel sequence."},
  {"q": "Synonym of \"INTRANSIGENT\":", "o": ["Flexible", "Uncompromising", "Amiable", "Pliant"], "a": 1, "why": "An intransigent negotiator refuses to change a position. Uncompromising keeps that meaning, while flexible allows a change."},
  {"q": "Antonym of \"IGNOMINIOUS\":", "o": ["Disgraceful", "Shameful", "Glorious", "Inglorious"], "a": 2, "why": "An ignominious retreat brings shame. A glorious achievement brings credit. Disgraceful and inglorious would preserve the negative judgement."},
  {"q": "Which verb means to take the place of an older rule?", "o": ["Supersede", "Supercede", "Superseed", "Supersceed"], "a": 0, "why": "To supersede a rule is to replace it. Write super followed by sede. The familiar ending of precede is a tempting distraction."},
  {"q": "Synonym of \"PEJORATIVE\":", "o": ["Complimentary", "Derogatory", "Laudatory", "Benign"], "a": 1, "why": "A pejorative label expresses disapproval. Replacing a neutral job title with an insult is an example of derogatory language."},
  {"q": "Antonym of \"LOQUACIOUS\":", "o": ["Talkative", "Garrulous", "Taciturn", "Voluble"], "a": 2, "why": "A loquacious guest talks at length. A taciturn guest says very little. Garrulous and voluble both describe someone who talks readily."},
  {"q": "Which noun means a feeling of friendship among teammates?", "o": ["Camaraderie", "Camaradarie", "Camraderie", "Camaradery"], "a": 0, "why": "Camaraderie is the friendliness of people who work or travel together. Read the word as camarade followed by rie to keep the vowels in order."},
  {"q": "Synonym of \"ESOTERIC\":", "o": ["Commonplace", "Obscure & specialized", "Overt", "Public"], "a": 1, "why": "An esoteric technical joke may be understood only by a small group of specialists. Commonplace would suggest something widely familiar."},
  {"q": "Antonym of \"PERFIDIOUS\":", "o": ["Treacherous", "Disloyal", "Steadfast & loyal", "Deceitful"], "a": 2, "why": "A perfidious ally betrays a promise. A steadfast and loyal ally keeps it. Deceitful and treacherous describe the betrayal."},
  {"q": "Which spelling describes the use of unusually long words?", "o": ["Sesquipedalian", "Sesquipidelian", "Sesquipedallian", "Sesquepedalian"], "a": 0, "why": "Sesquipedalian describes a long word or a fondness for long words. Break the spelling into sesqui, pedal and ian."},
  {"q": "Synonym of \"SYCOPHANT\":", "o": ["Critic", "Obsequious flatterer", "Rival", "Stoic"], "a": 1, "why": "A sycophant praises someone powerful to gain favour. An obsequious flatterer has this motive. A rival competes for the same position."},
  {"q": "Antonym of \"INVETERATE\":", "o": ["Habitual", "Chronic", "Occasional", "Entrenched"], "a": 2, "why": "An inveterate traveller has a long-established habit of travelling. An occasional traveller makes trips only from time to time."},
  {"q": "Choose the correctly spelt title of an ancient Egyptian ruler.", "o": ["Pharaoh", "Pharoah", "Pharao", "Pharraoh"], "a": 0, "why": "The title is pharaoh. Remember that the second a comes before o, with h at the end. The common reversal pharoah switches those two vowels."},
  {"q": "Synonym of \"CONTUMACIOUS\":", "o": ["Obedient", "Rebellious & stubborn", "Meek", "Biddable"], "a": 1, "why": "Someone who is contumacious openly resists authority. Rebellious describes that resistance, whereas obedient and biddable imply compliance."},
  {"q": "Antonym of \"PELLUCID\":", "o": ["Limpid", "Lucid", "Turbid & opaque", "Transparent"], "a": 2, "why": "Pellucid water is clear enough to see through. Turbid water is cloudy. Limpid, lucid and transparent all suggest clarity."},
  {"q": "Which word names the use of sound-imitating words such as “buzz”?", "o": ["Onomatopoeia", "Onomatopeia", "Onomatepoeia", "Onomatopoesia"], "a": 0, "why": "Onomatopoeia refers to a word that imitates a sound, such as hiss. Check the sequence onomato followed by poeia."},
  {"q": "Synonym of \"VERISIMILITUDE\":", "o": ["Fabrication", "Appearance of truth", "Absurdity", "Fallacy"], "a": 1, "why": "Verisimilitude is the quality that makes a story seem real. A fictional diary can create this impression even when every event is invented."},
  {"q": "Antonym of \"ACRIMONIOUS\":", "o": ["Bitter", "Caustic", "Cordial & conciliatory", "Acerbic"], "a": 2, "why": "An acrimonious exchange is full of bitterness. A cordial response is friendly and a conciliatory one tries to settle the disagreement."},
  {"q": "Which spelling names a temporary camp in the open?", "o": ["Bivouac", "Bivouack", "Bivouaq", "Bivoauc"], "a": 0, "why": "A bivouac is a temporary camp. Spell it with the ending ouac and a single final c."},
  {"q": "Synonym of \"PROPITIOUS\":", "o": ["Ominous", "Auspicious & favorable", "Sinister", "Dire"], "a": 1, "why": "Propitious weather increases the likelihood that a launch will go well. Auspicious and favourable both convey promising conditions."},
  {"q": "Antonym of \"INIMICAL\":", "o": ["Adverse", "Hostile", "Conducive & friendly", "Antagonistic"], "a": 2, "why": "Conditions inimical to learning work against it. Conditions conducive to learning help it happen. Adverse and hostile describe obstacles."},
  {"q": "Which adjective correctly describes a drink that gives off bubbles?", "o": ["Effervescent", "Efervescent", "Effervesent", "Efforvescent"], "a": 0, "why": "Effervescent water gives off bubbles. Look for a double f at the beginning and the ending escent."},
  {"q": "Synonym of \"IMPECUNIOUS\":", "o": ["Affluent", "Penniless / destitute", "Opulent", "Flush"], "a": 1, "why": "An impecunious student has very little money. Penniless fits that situation. Affluent, opulent and flush all suggest available wealth."},
  {"q": "Antonym of \"NEFARIOUS\":", "o": ["Vile", "Atrocious", "Virtuous & honorable", "Heinous"], "a": 2, "why": "A nefarious scheme is wicked or deeply dishonest. Virtuous conduct is morally good. Vile and heinous both reinforce the original judgement."},
  {"q": "The committee deferred its decision until June. What did it do?", "o": ["Postponed it", "Approved it", "Delegated it", "Announced it"], "a": 0, "why": "Until June supplies a later time. To defer a decision is to put it off. Delegating it would give the decision to someone else."},
  {"q": "Which word completes “The second report will ___ the first by adding missing evidence”?", "o": ["complement", "compliment", "implement", "complicate"], "a": 0, "why": "Complement means to supply a useful addition. Compliment would express praise. The missing evidence tells you what the second report contributes."},
  {"q": "In “Asha was reticent about the result”, what does reticent suggest?", "o": ["Reluctant to speak", "Eager to celebrate", "Certain of success", "Unable to remember"], "a": 0, "why": "A reticent person holds back from speaking. The sentence tells us about her willingness to talk, so it gives no basis for deciding whether she succeeded."},
  {"q": "A proposed shortcut is feasible but expensive. Which claim follows?", "o": ["It can be done", "It is the cheapest option", "It has been tested", "It has been approved"], "a": 0, "why": "Feasible describes practical possibility. The contrast with expensive leaves cost as a disadvantage and says nothing about prior tests or approval."},
  {"q": "Choose the right word for “Check the ___ of the measuring instrument before recording the result.”", "o": ["accuracy", "accurate", "accurately", "inaccurately"], "a": 0, "why": "The article the and the following phrase of the measuring instrument require a noun here. Accuracy names the quality of the measurement."},
  {"q": "The new drain should mitigate flooding. What is the intended effect?", "o": ["Reduce its severity", "Predict its arrival", "Measure its frequency", "Guarantee its elimination"], "a": 0, "why": "To mitigate a problem is to make its effects less severe. The drain can reduce the damage without preventing every flood."},
  {"q": "Which sentence uses “stationery” in its usual sense?", "o": ["The clerk ordered stationery.", "The train remained stationery.", "The wheel was stationery.", "The pointer stood stationery."], "a": 0, "why": "Stationery means writing supplies. Stationary with an a describes something that stays still, such as a stopped train."},
  {"q": "“Only the first conclusion is warranted by the data.” What does warranted mean here?", "o": ["Justified", "Guaranteed to recur", "Unexpected", "Described in detail"], "a": 0, "why": "The phrase by the data asks whether evidence supports the conclusion. A justified inference need not predict every future case."}
];

const MIXED_ARITHMETIC = [
  {"display": "√(1444) + ∛(17576) - 18 = ?", "answer": "46", "why": "38² = 1,444 and 26³ = 17,576. Substitute the roots to get 38 + 26 − 18 = 46."},
  {"display": "24 × 19 - 14² + 125 = ?", "answer": "385", "why": "Compute 24 × (20 − 1) = 456 and 14² = 196. The balance is 456 − 196 + 125 = 385."},
  {"display": "18³ ÷ 36 + 27 × 14 = ?", "answer": "540", "why": "Cancel a factor of 18 from 18³ ÷ 36 to get 18² ÷ 2 = 162. The other product is 378, giving 540."},
  {"display": "35% of 840 + 45% of 620 = ?", "answer": "573", "why": "Take 35% as 30% + 5% to get 252 + 42 = 294. Then 45% of 620 is 310 − 31 = 279. Add to get 573."},
  {"display": "19² + 23² - 17² = ?", "answer": "601", "why": "Pair 19² with −17². Their difference is (19 − 17)(19 + 17) = 72. Add 23² = 529 to obtain 601."},
  {"display": "∛(32768) × 26 - 198 = ?", "answer": "634", "why": "32³ = 32 × 1,024 = 32,768. The product 32 × 26 is 832. Subtracting 200 and adding back 2 gives 634."},
  {"display": "42 × 18 - (15² - 85) = ?", "answer": "616", "why": "Inside the brackets, 225 − 85 = 140. The product outside is 42 × 18 = 756, so the result is 616."},
  {"display": "√(2916) + 16³ ÷ 64 - 44 = ?", "answer": "74", "why": "54² = 2,916. Divide 16³ by 64 to get 64, then compute 54 + 64 − 44 = 74."},
  {"display": "28 × 25 - 17 × 18 + 94 = ?", "answer": "488", "why": "Four lots of 25 make 100, so 28 lots make 700. The second product is 306. This leaves 700 − 306 + 94 = 488."},
  {"display": "75% of 1200 - 28² + 250 = ?", "answer": "366", "why": "Three quarters of 1,200 is 900. Subtract 28² = 784 and add 250 to get 366."},
  {"display": "14³ - 19 × 16 × 7 + 820 = ?", "answer": "1436", "why": "Group 16 × 7 = 112. Multiplying by 19 gives 2,128. With 14³ = 2,744, the result is 2,744 − 2,128 + 820 = 1,436."},
  {"display": "√(4096) + ∛(19683) + 15² = ?", "answer": "316", "why": "64² = 4,096 and 27³ = 19,683. Add the roots to 15² = 225 to get 316."},
  {"display": "36 × 24 - 18 × 19 + 110 = ?", "answer": "632", "why": "36 × 24 = 864 and 18 × 19 = 342. Their difference is 522, which becomes 632 after adding 110."},
  {"display": "125% of 480 + 21² - 185 = ?", "answer": "856", "why": "125% is five quarters. That gives 600, then 600 + 441 − 185 = 856."},
  {"display": "27 × 18 + ∛(13824) - 146 = ?", "answer": "364", "why": "The cube root is 24 because 24 × 576 = 13,824. Add 24 to 27 × 18 = 486 and subtract 146 to get 364."},
  {"display": "31² - 29² + 18 × 15 = ?", "answer": "390", "why": "Factor the difference of squares as 2 × 60 = 120. Add 18 × 15 = 270 for a total of 390."},
  {"display": "√(2304) × 15 - 26 × 14 = ?", "answer": "356", "why": "48² = 2,304. Then 48 × 15 = 720 and 26 × 14 = 364. Subtract to get 356."},
  {"display": "17³ - 24 × 19 × 9 + 120 = ?", "answer": "929", "why": "17³ = 4,913. The product 24 × 19 × 9 is 456 × 9 = 4,104. Subtract first, then add 120 to get 929."},
  {"display": "64% of 750 + 25³ ÷ 125 - 115 = ?", "answer": "490", "why": "64% of 750 is 480. Since 125 = 5³, the quotient 25³ ÷ 125 is 5³ = 125. Add 125 and subtract 115 to get 490."},
  {"display": "29 × 17 + 16² - ∛(2197) = ?", "answer": "736", "why": "29 × 17 = 510 − 17 = 493. Add 256 and subtract 13 because 13³ = 2,197. The result is 736."},
  {"display": "√(3600) + 22 × 19 - 138 = ?", "answer": "340", "why": "The square root is 60. Multiply 22 by 20 and subtract 22 to obtain 418. Then 60 + 418 − 138 = 340."},
  {"display": "45 × 16 - ∛(15625) + 195 = ?", "answer": "890", "why": "45 × 16 is 720. Since 25³ = 15,625, subtract 25 and add 195 to get 890."},
  {"display": "26² - 24² + 38 × 12 = ?", "answer": "556", "why": "The difference of squares is (26 − 24)(26 + 24) = 100. Add 38 × 12 = 456 for a total of 556."},
  {"display": "80% of 950 - √(1024) + 148 = ?", "answer": "876", "why": "Four fifths of 950 is 760. The square root is 32, so the calculation becomes 760 − 32 + 148 = 876."}
];

window.arenaSession = {
  gameId: 'tables',
  gameTitle: 'Multiplication',
  currentLevelIdx: 0,
  levelNumber: 1,
  levelQuestions: [],
  qIndex: 0,
  timerSeconds: 300,
  timerInterval: null,
  correct: 0,
  wrong: 0,
  score: 0,
  coinsEarnedInLevel: 0,
  streak: 0,
  bestStreak: 0,
  isLocked: false,
  usedKeysByGame: {}
};

function getLevelRule(levelNum) {
  const safeLevel = Math.max(1, parseInt(levelNum, 10) || 1);
  // 300s on Level 1, decreases by 10s per level, floored at 120s (2 minutes)
  const timeLimit = Math.max(120, 300 - (safeLevel - 1) * 10);
  const preset = LEVEL_RULES[Math.min(safeLevel - 1, LEVEL_RULES.length - 1)];
  return {
    level: safeLevel,
    name: preset ? preset.name : (timeLimit === 120 ? `Apex Blitz Lv.${safeLevel}` : `Rank Stage Lv.${safeLevel}`),
    questions: QUESTIONS_PER_LEVEL,
    timeLimit,
    passScore: PASS_REQUIRED_COUNT
  };
}

function loadGameProgress(gameId) {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${gameId}`);
    if (!raw) {
      return { highestCompletedLevel: 0, totalCoins: 0, totalScore: 0 };
    }
    const parsed = JSON.parse(raw);
    return {
      highestCompletedLevel: Math.max(0, parseInt(parsed.highestCompletedLevel, 10) || 0),
      totalCoins: Math.max(0, parseInt(parsed.totalCoins, 10) || 0),
      totalScore: Math.max(0, parseInt(parsed.totalScore, 10) || 0)
    };
  } catch (_) {
    return { highestCompletedLevel: 0, totalCoins: 0, totalScore: 0 };
  }
}

function saveGameProgress(gameId, progress) {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${gameId}`, JSON.stringify(progress));
  } catch (_) {
    // Ignore storage quota errors
  }
}

function getSeenStorageKey(gameId) {
  return `${STORAGE_KEY_PREFIX}seen_qs_${gameId}`;
}

function loadSeenQuestionSet(gameId) {
  try {
    const raw = localStorage.getItem(getSeenStorageKey(gameId));
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (_) {
    return new Set();
  }
}

function saveSeenQuestionSet(gameId, seenSet) {
  try {
    localStorage.setItem(getSeenStorageKey(gameId), JSON.stringify(Array.from(seenSet)));
  } catch (_) {
    // Ignore storage quota issues
  }
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function markUsedAndFilter(gameId, candidates, count) {
  const seenSet = loadSeenQuestionSet(gameId);

  const uniqueCandidates = [];
  const seenInBatch = new Set();
  for (const item of candidates) {
    const key = String(item.display || item.q || '').trim();
    if (!key || seenInBatch.has(key)) continue;
    seenInBatch.add(key);
    uniqueCandidates.push(item);
  }

  const unseenPool = uniqueCandidates.filter((item) => {
    const key = String(item.display || item.q || '').trim();
    return !seenSet.has(key);
  });

  const picked = shuffleArray(unseenPool).slice(0, count);
  if (picked.length < count) {
    // Finish the current cycle before drawing any repeats.
    const repeats = uniqueCandidates.filter(item => seenSet.has(item.display || item.q));
    picked.push(...shuffleArray(repeats).slice(0, count - picked.length));
    seenSet.clear();
  }
  picked.forEach((item) => {
    const key = String(item.display || item.q || '').trim();
    if (key) seenSet.add(key);
  });

  saveSeenQuestionSet(gameId, seenSet);
  return picked;
}

// Each level uses the current pool and favours prompts not yet seen on this device.
function getLevelQuestions(gameId, levelNum) {
  const count = QUESTIONS_PER_LEVEL;
  const lvl = Math.max(1, levelNum);
  const candidates = [];

  if (gameId === 'tables') {
    const startT = Math.min(20, 11 + ((lvl - 1) % 10));
    const endT = startT + 6;
    for (let t = startT; t <= endT; t++) {
      for (let m = 6; m <= 24; m++) {
        candidates.push({
          display: `${t} × ${m} = ?`,
          answer: String(t * m),
          why: `Split ${t} into 10 and ${t-10}. The partial products are ${10*m} and ${(t-10)*m}. Add them to get ${t*m}.`
        });
        const addTerm = 13 + ((t * 5 + m * 3 + lvl * 7) % 47);
        candidates.push({
          display: `${t} × ${m} + ${addTerm} = ?`,
          answer: String(t * m + addTerm),
          why: `Multiply first. ${t} × ${m} = ${t*m}. Now add ${addTerm} to get ${t*m+addTerm}.`
        });
      }
    }
    return markUsedAndFilter(gameId, candidates, count);
  }

  if (gameId === 'squares') {
    const baseN = Math.min(55, 18 + ((lvl - 1) * 3) % 38);
    for (let n = baseN; n <= baseN + 22; n++) {
      candidates.push({
        display: `${n}² = ?`,
        answer: String(n * n),
        why: `Square means multiply by itself. Split the second ${n} into 10 and ${n-10}. Add ${n*10} and ${n*(n-10)} to get ${n*n}.`
      });
      const offset = 17 + ((n * 11 + lvl * 13) % 89);
      candidates.push({
        display: `${n}² - ${offset} = ?`,
        answer: String(n * n - offset),
        why: `The subtraction is outside the square. Work out ${n} × ${n} = ${n*n}, then ${n*n} − ${offset} = ${n*n-offset}.`
      });
      candidates.push({
        display: `${n}² + ${offset} = ?`,
        answer: String(n * n + offset),
        why: `Work out ${n} × ${n} = ${n*n} before adding ${offset}. The sum is ${n*n+offset}.`
      });
    }
    return markUsedAndFilter(gameId, candidates, count);
  }

  if (gameId === 'roots') {
    const sqBase = Math.min(65, 16 + ((lvl - 1) * 3) % 45);
    for (let n = sqBase; n <= sqBase + 20; n++) {
      candidates.push({
        display: `√${n * n} = ?`,
        answer: String(n),
        why: `The square root symbol asks for the non-negative root. Check by squaring ${n}. ${n} × ${n} = ${n*n}.`
      });
    }
    const cbBase = Math.min(35, 11 + ((lvl - 1) * 2) % 24);
    for (let c = cbBase; c <= cbBase + 16; c++) {
      candidates.push({
        display: `∛${c * c * c} = ?`,
        answer: String(c),
        why: `Check by cubing ${c}. The first two factors give ${c*c}, and ${c*c} × ${c} = ${c*c*c}.`
      });
      const partnerSq = sqBase + ((c * 3 + lvl) % 18);
      candidates.push({
        display: `√${partnerSq * partnerSq} + ∛${c * c * c} = ?`,
        answer: String(partnerSq + c),
        why: `Evaluate each root separately. ${partnerSq}² = ${partnerSq*partnerSq} and ${c}³ = ${c*c*c}. Add the roots, ${partnerSq} + ${c} = ${partnerSq+c}.`
      });
    }
    return markUsedAndFilter(gameId, candidates, count);
  }

  if (gameId === 'cubes') {
    const cStart = Math.min(32, 11 + ((lvl - 1) * 2) % 22);
    for (let c = cStart; c <= cStart + 14; c++) {
      candidates.push({
        display: `${c}³ = ?`,
        answer: String(c * c * c),
        why: `First square ${c} to get ${c*c}. Multiply once more by ${c} to get ${c*c*c}.`
      });
      const delta = 29 + ((c * 13 + lvl * 17) % 140);
      candidates.push({
        display: `${c}³ - ${delta} = ?`,
        answer: String(c * c * c - delta),
        why: `Evaluate the cube first. ${c}² × ${c} = ${c*c} × ${c} = ${c*c*c}. Subtract ${delta} to get ${c*c*c-delta}.`
      });
      candidates.push({
        display: `${c}³ + ${delta} = ?`,
        answer: String(c * c * c + delta),
        why: `The cube is ${c*c} × ${c} = ${c*c*c}. Add ${delta} just once for a total of ${c*c*c+delta}.`
      });
    }
    return markUsedAndFilter(gameId, candidates, count);
  }

  if (gameId === 'bodmas') {
    MIXED_ARITHMETIC.forEach((item) => candidates.push(item));

    for (let idx = 0; idx < 60; idx++) {
      const a = 15 + ((lvl * 7 + idx * 5) % 26);
      const b = 9 + ((lvl * 3 + idx * 4) % 15);
      const c = 6 + ((lvl * 2 + idx * 3) % 14);
      const d = 19 + ((lvl * 11 + idx * 9) % 95);
      candidates.push({
        display: `${a} × ${b} + ${c}² - ${d} = ?`,
        answer: String(a * b + c * c - d),
        why: `The square gives ${c*c} and the product gives ${a*b}. Add these to get ${a*b+c*c}, then subtract ${d} to get ${a*b+c*c-d}.`
      });

      const pctList = [10, 20, 25, 30, 40, 50, 75];
      const pct = pctList[(lvl + idx) % pctList.length];
      const base = (10 + ((lvl * 5 + idx * 3) % 25)) * 100;
      const rootN = 14 + ((lvl * 3 + idx * 2) % 28);
      const ansVal = Math.round((pct * base) / 100) + rootN;
      candidates.push({
        display: `${pct}% of ${base} + √${rootN * rootN} = ?`,
        answer: String(ansVal),
        why: `One per cent of ${base} is ${base/100}. Multiply by ${pct} to get ${pct*base/100}. Since ${rootN}² = ${rootN*rootN}, add ${rootN} to obtain ${ansVal}.`
      });
    }
    return markUsedAndFilter(gameId, candidates, count);
  }

  if (gameId === 'english') {
    return markUsedAndFilter(gameId, MASTER_ENGLISH_BANK, count).map(item => {
      const o = shuffleArray(item.o);
      return { ...item, o, a: o.indexOf(item.o[item.a]) };
    });
  }

  return markUsedAndFilter(gameId, MIXED_ARITHMETIC, count);
}

function updateArenaHudStats() {
  const streakBadge = document.getElementById('arena-streak-badge');
  const progText = document.getElementById('arena-progress-text');
  const totalQ = window.arenaSession.levelQuestions.length || QUESTIONS_PER_LEVEL;

  if (progText) {
    progText.innerText = `Q ${Math.min(window.arenaSession.qIndex + 1, totalQ)} / ${totalQ}`;
  }

  if (streakBadge) {
    streakBadge.innerHTML =
      `🔥 Streak: ${window.arenaSession.streak} • ⭐ Score: ${window.arenaSession.score} • 🪙 Coins: ${window.arenaSession.coinsEarnedInLevel}`;
  }
}

function showSingleGameFullPage() {
  const hubScreen = document.getElementById('iq-hub-screen');
  const scorecardScreen = document.getElementById('iq-scorecard-screen');
  const arenaScreen = document.getElementById('iq-arena-screen');
  const iqZone = document.getElementById('iq-zone');

  if (iqZone) {
    iqZone.classList.remove('hidden');
    iqZone.classList.add('block');
  }
  if (hubScreen) hubScreen.classList.add('hidden');
  if (scorecardScreen) scorecardScreen.classList.add('hidden');
  if (arenaScreen) {
    arenaScreen.classList.remove('hidden');
    arenaScreen.classList.remove('max-w-xl', 'mx-auto');
    arenaScreen.classList.add('w-full', 'max-w-none');
  }
}

window.returnToIQHub = function () {
  stopTimer();
  window.arenaSession.finished = true;
  window.arenaSession.responses = [];
  document.getElementById('round-review').replaceChildren();
  const arenaScreen = document.getElementById('iq-arena-screen');
  const scorecardScreen = document.getElementById('iq-scorecard-screen');
  const hubScreen = document.getElementById('iq-hub-screen');

  if (arenaScreen) arenaScreen.classList.add('hidden');
  if (scorecardScreen) scorecardScreen.classList.add('hidden');
  if (hubScreen) hubScreen.classList.remove('hidden');

  const iqZone = document.getElementById('iq-zone');
  if (iqZone) {
    iqZone.classList.remove('hidden');
    iqZone.classList.add('block');
  }

  window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
};

window.startIQGame = function (gameId, title, levelIdx = 0, forceFreshStart = false) {
  stopTimer();

  const resolvedGameId = gameId || window.arenaSession.gameId || 'tables';
  const resolvedTitle = title || window.arenaSession.gameTitle || 'Speed Drill';
  const saved = loadGameProgress(resolvedGameId);

  let targetLevelNum = 1;
  if (forceFreshStart) {
    targetLevelNum = 1;
    window.arenaSession.usedKeysByGame[resolvedGameId] = new Set();
  } else if (typeof levelIdx === 'number' && levelIdx > 0) {
    targetLevelNum = levelIdx;
  } else if (saved.highestCompletedLevel > 0) {
    targetLevelNum = saved.highestCompletedLevel + 1;
  } else {
    targetLevelNum = 1;
  }

  const currentRule = getLevelRule(targetLevelNum);

  window.arenaSession.gameId = resolvedGameId;
  window.arenaSession.gameTitle = resolvedTitle;
  window.arenaSession.levelNumber = currentRule.level;
  window.arenaSession.currentLevelIdx = currentRule.level - 1;
  window.arenaSession.responses = [];
  window.arenaSession.finished = false;
  document.getElementById('round-review').replaceChildren();
  document.getElementById('arena-feedback-indicator').textContent = '';
  document.getElementById('arena-math-input').classList.remove('border-emerald-500', 'border-rose-500', 'bg-emerald-500/10', 'bg-rose-500/10');
  window.arenaSession.correct = 0;
  window.arenaSession.wrong = 0;
  window.arenaSession.score = 0;
  window.arenaSession.coinsEarnedInLevel = 0;
  window.arenaSession.qIndex = 0;
  window.arenaSession.streak = 0;
  window.arenaSession.bestStreak = 0;
  window.arenaSession.isLocked = false;
  window.arenaSession.timerSeconds = currentRule.timeLimit;
  window.arenaSession.levelQuestions = getLevelQuestions(resolvedGameId, currentRule.level);

  showSingleGameFullPage();

  const titleEl = document.getElementById('arena-game-title');
  if (titleEl) {
    titleEl.innerText =
      `${resolvedTitle} • Lv.${currentRule.level} (${currentRule.name}) • Pass: ${currentRule.passScore}/${currentRule.questions} • Saved Coins: ${saved.totalCoins}`;
  }

  startTimer();
  renderQuestion();
  setupScrollWheel();
  window.scrollTo({ top: 0, behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
};

function startTimer() {
  stopTimer();
  const session = window.arenaSession;
  session.startedAt = Date.now();
  session.deadline = session.startedAt + session.timerSeconds * 1000;
  updateTimerUI();
  session.timerInterval = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
    if (session.timerSeconds !== remaining) {
      session.timerSeconds = remaining;
      updateTimerUI();
    }
    if (!remaining) finishLevel();
  }, 250);
}

let feedbackDelay, focusDelay;
function stopTimer() {
  clearTimeout(feedbackDelay);
  clearTimeout(focusDelay);
  if (window.arenaSession.timerInterval) {
    clearInterval(window.arenaSession.timerInterval);
    window.arenaSession.timerInterval = null;
  }
}

function updateTimerUI() {
  const currentRule = getLevelRule(window.arenaSession.levelNumber);
  const sec = Math.max(0, window.arenaSession.timerSeconds);
  const timerText = document.getElementById('arena-timer-text');
  const timerBar = document.getElementById('arena-timer-bar');

  if (timerText) timerText.innerText = `${String(sec).padStart(2, '0')}s`;
  if (timerBar) {
    const pct = Math.min(100, Math.max(0, (sec / currentRule.timeLimit) * 100));
    timerBar.style.width = `${pct}%`;

    if (sec <= 15) {
      if (timerText) timerText.className = 'text-rose-500 font-mono font-black text-2xl';
      timerBar.className = 'h-full bg-rose-500 transition-all duration-200';
    } else if (sec <= 45) {
      if (timerText) timerText.className = 'text-amber-400 font-mono font-black text-2xl';
      timerBar.className = 'h-full bg-amber-500 transition-all duration-200';
    } else {
      if (timerText) timerText.className = 'text-emerald-400 font-mono font-black text-2xl';
      timerBar.className = 'h-full bg-emerald-500 transition-all duration-200';
    }
  }
}

function renderQuestion() {
  const totalQ = window.arenaSession.levelQuestions.length;
  if (window.arenaSession.qIndex >= totalQ) {
    finishLevel();
    return;
  }

  const q = window.arenaSession.levelQuestions[window.arenaSession.qIndex];
  updateArenaHudStats();

  const mathBox = document.getElementById('arena-math-interface');
  const engBox = document.getElementById('arena-english-interface');
  const input = document.getElementById('arena-math-input');

  if (window.arenaSession.gameId === 'english') {
    if (mathBox) mathBox.classList.add('hidden');
    if (engBox) engBox.classList.remove('hidden');

    const engQ = document.getElementById('arena-english-question');
    if (engQ) engQ.innerText = q.q;

    const optBox = document.getElementById('arena-english-options');
    if (optBox) {
      optBox.innerHTML = '';
      q.o.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className =
          'w-full py-3 px-4 rounded-xl bg-black/60 border border-white/10 text-white font-bold text-sm hover:border-amber-400 active:scale-95 transition text-left flex justify-between';
        btn.textContent = opt;
        btn.onclick = () => submitAnswer(idx === q.a, opt);
        optBox.appendChild(btn);
      });
      engQ?.focus({preventScroll:true});
    }
  } else {
    if (engBox) engBox.classList.add('hidden');
    if (mathBox) mathBox.classList.remove('hidden');

    const mathQ = document.getElementById('arena-math-question');
    if (mathQ) mathQ.innerText = q.display;

    if (input) {
      input.value = '';
      input.oninput = null;
      input.onkeydown = null;
      focusDelay = setTimeout(() => input.focus(), 30);

      input.oninput = (e) => {
        if (e.target.value.trim() === q.answer) {
          submitAnswer(true);
        }
      };
      input.onkeydown = (e) => {
        if (e.key === 'Enter') {
          submitAnswer(input.value.trim() === q.answer);
        }
      };
    }
  }
}

function setupScrollWheel() {
  const input = document.getElementById('arena-math-input');
  if (!input) return;

  input.onwheel = (e) => {
    e.preventDefault();
    if (window.arenaSession.isLocked || window.arenaSession.gameId === 'english') return;

    let currentVal = parseInt(input.value || '0', 10);
    if (isNaN(currentVal)) currentVal = 0;

    const step = e.shiftKey ? 10 : 1;
    currentVal =
      e.deltaY < 0
        ? currentVal + step
        : Math.max(0, currentVal - step);
    input.value = currentVal;

    const currentQ = window.arenaSession.levelQuestions[window.arenaSession.qIndex];
    if (currentQ && String(currentVal) === currentQ.answer) {
      submitAnswer(true);
    }
  };
}

function submitAnswer(isCorrect, selection) {
  const session = window.arenaSession;
  if (session.isLocked || session.finished) return;
  if (Date.now() >= session.deadline) {
    finishLevel();
    return;
  }
  window.arenaSession.isLocked = true;

  const fb = document.getElementById('arena-feedback-indicator');
  const input = document.getElementById('arena-math-input');
  const currentQ = window.arenaSession.levelQuestions[window.arenaSession.qIndex];

  session.responses.push({
    correct: isCorrect,
    answer: selection ?? input.value.trim(),
    time: Date.now()
  });
  recordDaily(1, Number(isCorrect));
  if (isCorrect) {
    window.arenaSession.correct++;
    window.arenaSession.streak++;
    if (window.arenaSession.streak > window.arenaSession.bestStreak) {
      window.arenaSession.bestStreak = window.arenaSession.streak;
    }

    const streakBonusCoins = window.arenaSession.streak % 5 === 0 ? 15 : 0;
    const gainedCoins = 10 + streakBonusCoins;
    window.arenaSession.coinsEarnedInLevel += gainedCoins;
    window.arenaSession.score += 10 + streakBonusCoins;

    updateArenaHudStats();

    if (fb) {
      fb.innerText =
        streakBonusCoins > 0
          ? `🎯 +${gainedCoins} Gold Coins (Streak Bonus!)`
          : `🎯 +10 Gold Coins!`;
      fb.className = 'h-6 text-xs font-bold text-emerald-400 opacity-100 transition-opacity';
    }
    if (input) input.classList.add('border-emerald-500', 'bg-emerald-500/10');
  } else {
    window.arenaSession.wrong++;
    window.arenaSession.streak = 0;
    updateArenaHudStats();

    const expectedAns = currentQ ? (currentQ.answer || (currentQ.o ? currentQ.o[currentQ.a] : '')) : '';
    if (fb) {
      fb.innerText = expectedAns ? `❌ Wrong! Ans: ${expectedAns}` : '❌ Wrong Answer!';
      fb.className = 'h-6 text-xs font-bold text-rose-400 opacity-100 transition-opacity';
    }
    if (input) input.classList.add('border-rose-500', 'bg-rose-500/10');
  }

  feedbackDelay = setTimeout(() => {
    if (input) {
      input.classList.remove('border-emerald-500', 'border-rose-500', 'bg-emerald-500/10', 'bg-rose-500/10');
    }
    if (fb) fb.className = 'h-6 text-xs font-bold opacity-0 transition-opacity';
    window.arenaSession.qIndex++;
    window.arenaSession.isLocked = false;
    renderQuestion();
  }, isCorrect ? 220 : 650);
}

// Only the score and the daily counters survive leaving the round.
function renderRoundReview() {
  const list = document.getElementById('round-review');
  const { levelQuestions, responses } = window.arenaSession;
  list.replaceChildren();
  const add = (parent, tag, text, cls) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  };
  const missed = levelQuestions.length - window.arenaSession.correct;
  const intro = document.getElementById('review-intro');
  intro.textContent = missed
    ? 'Try missed questions without a timer before opening each solution. Practice here leaves your score and daily count unchanged.'
    : 'All correct. Open a question to compare your method with the worked solution.';
  const filter = document.getElementById('review-filter');
  filter.hidden = missed === 0 || missed === levelQuestions.length;
  filter.checked = !filter.hidden;
  filter.onchange = () => {
    for (const row of list.querySelectorAll('.solved')) row.hidden = filter.checked;
  };
  levelQuestions.forEach((q, i) => {
    const attempt = responses[i];
    const key = q.o ? q.o[q.a] : q.answer;
    const status = !attempt ? 'Unanswered' : attempt.correct ? 'Correct' : 'Incorrect';
    const row = add(list, 'details', undefined, attempt?.correct ? 'solved' : 'missed');
    const heading = add(row, 'summary');
    add(heading, 'span', 'Q' + (i + 1) + ' · ' + status);
    add(heading, 'strong', q.q || q.display);
    if (attempt) add(row, 'p', 'Your answer: ' + (attempt.answer || 'Blank'));
    if (!attempt?.correct) {
      const practice = add(row, 'form', undefined, 'practice-again');
      const feedback = add(row, 'p', '');
      feedback.setAttribute('role', 'status');
      const check = value => {
        feedback.textContent = value === key
          ? 'Correct on retry. Check the reasoning below.'
          : 'Try again or open the solution for a hint.';
      };
      if (q.o) {
        for (const option of q.o) {
          const button = add(practice, 'button', option);
          button.type = 'button';
          button.onclick = () => check(option);
        }
      } else {
        const label = add(practice, 'label', 'Try again');
        const field = add(label, 'input');
        field.type = 'text';
        field.inputMode = 'numeric';
        field.autocomplete = 'off';
        field.required = true;
        add(practice, 'button', 'Check').type = 'submit';
        practice.onsubmit = event => {
          event.preventDefault();
          check(field.value.trim());
        };
      }
    }
    const solution = add(row, 'details', undefined, 'solution');
    add(solution, 'summary', 'Show solution');
    add(solution, 'strong', 'Correct answer: ' + key);
    add(solution, 'p', q.why);
  });
  filter.onchange();
}

function finishLevel() {
  const session = window.arenaSession;
  if (session.finished) return;
  session.finished = true;
  stopTimer();
  const arenaScreen = document.getElementById('iq-arena-screen');
  const scorecardScreen = document.getElementById('iq-scorecard-screen');

  if (arenaScreen) arenaScreen.classList.add('hidden');
  if (scorecardScreen) scorecardScreen.classList.remove('hidden');

  const rule = getLevelRule(window.arenaSession.levelNumber);
  const totalQ = window.arenaSession.levelQuestions.length || QUESTIONS_PER_LEVEL;
  const attempted = session.responses.length;
  const isPassed = attempted === totalQ && session.correct >= rule.passScore;

  const progress = loadGameProgress(window.arenaSession.gameId);
  let levelClearBonus = 0;

  if (isPassed) {
    levelClearBonus = 50;
    window.arenaSession.coinsEarnedInLevel += levelClearBonus;
    window.arenaSession.score += levelClearBonus;

    if (rule.level > progress.highestCompletedLevel) {
      progress.highestCompletedLevel = rule.level;
    }
  }

  progress.totalCoins += window.arenaSession.coinsEarnedInLevel;
  progress.totalScore += window.arenaSession.score;
  saveGameProgress(window.arenaSession.gameId, progress);

  const titleEl = document.getElementById('score-game-name');
  if (titleEl) {
    titleEl.innerText =
      `${window.arenaSession.gameTitle} • Level ${rule.level} • Score: ${window.arenaSession.score} • Coins: +${window.arenaSession.coinsEarnedInLevel} (Wallet: ${progress.totalCoins})`;
  }

  const attEl = document.getElementById('score-attempted');
  if (attEl) attEl.innerText = `${window.arenaSession.correct + window.arenaSession.wrong} / ${totalQ}`;

  const corrEl = document.getElementById('score-correct');
  if (corrEl) corrEl.innerText = window.arenaSession.correct;

  const wrgEl = document.getElementById('score-wrong');
  if (wrgEl) wrgEl.innerText = window.arenaSession.wrong;

  const accEl = document.getElementById('score-accuracy');
  if (accEl) accEl.innerText = attempted ? Math.round(100 * session.correct / attempted) + '%' : '—';

  const end = attempted === totalQ ? session.responses[attempted - 1].time : session.deadline;
  const timeUsed = Math.max(0, end - session.startedAt) / 1000;
  const spdEl = document.getElementById('score-speed');
  if (spdEl) spdEl.innerText = attempted ? (timeUsed / attempted).toFixed(1) + 's / Q' : '—';

  const strkEl = document.getElementById('score-streak');
  if (strkEl) {
    strkEl.innerText = `${window.arenaSession.bestStreak} Streak • Cleared Lv.${progress.highestCompletedLevel}`;
  }

  const badge = document.getElementById('score-rank-badge');
  const actionsContainer = document.getElementById('scorecard-dynamic-actions');

  renderRoundReview();
  document.getElementById('round-results-title').focus();
  if (!actionsContainer) return;

  if (isPassed) {
    const nextLevelNum = rule.level + 1;
    if (badge) {
      badge.innerText = `🎉 LEVEL ${rule.level} CLEARED (${window.arenaSession.correct}/${totalQ})! +${levelClearBonus} BONUS COINS • NEXT: LV.${nextLevelNum}`;
      badge.className =
        'inline-block px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-xs font-black';
    }
    actionsContainer.innerHTML = `
      <button type="button" onclick="window.startIQGame(window.arenaSession.gameId, window.arenaSession.gameTitle, ${nextLevelNum}, false)" class="flex-1 py-3 px-4 rounded-xl luxury-action-btn text-black font-black text-xs transition shadow-lg">
        Continue to Level ${nextLevelNum} ➔
      </button>
      <button type="button" onclick="window.startIQGame(window.arenaSession.gameId, window.arenaSession.gameTitle, 1, true)" class="py-3 px-4 rounded-xl bg-white/10 text-amber-300 font-bold text-xs transition">
        Start New (Lv.1)
      </button>
      <button type="button" onclick="window.returnToIQHub()" class="py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs transition">
        ← All games
      </button>
    `;
  } else {
    const resumeLevelNum = Math.max(1, progress.highestCompletedLevel + 1);
    if (badge) {
      badge.innerText = attempted < totalQ
        ? `Time up. Complete all ${totalQ} questions with ${rule.passScore} or more correct to advance.`
        : `You got ${session.correct}/${totalQ}. Aim for ${rule.passScore} correct to advance.`;
      badge.className =
        'inline-block px-4 py-1.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 text-xs font-black';
    }
    actionsContainer.innerHTML = `
      <button type="button" onclick="window.startIQGame(window.arenaSession.gameId, window.arenaSession.gameTitle, ${rule.level}, false)" class="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-rose-600 hover:brightness-110 text-white font-black text-xs transition shadow-lg">
        Retry Level ${rule.level} 🔁
      </button>
      <button type="button" onclick="window.startIQGame(window.arenaSession.gameId, window.arenaSession.gameTitle, 1, true)" class="py-3 px-4 rounded-xl bg-white/10 text-amber-300 font-bold text-xs transition">
        Start New (Lv.1 • From Lv.${resumeLevelNum} saved)
      </button>
      <button type="button" onclick="window.returnToIQHub()" class="py-3 px-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-xs transition">
        ← All games
      </button>
    `;
  }
}

// Count submitted responses on the user's local calendar day.
let todayProgress;
function recordDaily(count=0,correct=0,reset=false) {
  const day = new Date().toDateString();
  if (!todayProgress) {
    try { todayProgress=JSON.parse(localStorage.getItem('er.daily')); } catch {}
  }
  if (reset || todayProgress?.day!==day) todayProgress={day,count:0,correct:0};
  todayProgress.count+=count;
  todayProgress.correct+=correct;
  if (count || reset) {
    try { localStorage.setItem('er.daily',JSON.stringify(todayProgress)); } catch {}
  }
  document.getElementById('dailyCount').textContent=day+' · '+todayProgress.correct+' correct from '+todayProgress.count+' attempts';
}
const dailyOptions=document.querySelectorAll('#iq-hub-screen [role=button]');
const suggested=dailyOptions[Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())/86400000)%dailyOptions.length];
const dailyStart=document.getElementById('dailyStart');
dailyStart.textContent='Practise '+suggested.querySelector('h3').textContent;
dailyStart.onclick=()=>suggested.click();
document.getElementById('dailyClear').onclick=()=>recordDaily(0,0,true);
recordDaily();

// A challenge link highlights the corresponding game without starting its clock.
const requestedGame = new URLSearchParams(location.search).get('game');
if (requestedGame) {
  const game = [...dailyOptions].find(el =>
    el.getAttribute('onclick')?.includes("startIQGame('"+requestedGame+"',"));
  if (game) {
    game.classList.add('suggested-game');
    game.focus({preventScroll:true});
    game.scrollIntoView({block:'center'});
  }
}
