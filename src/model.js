// Vibecoding Simulator v2: rule-based estimation model.
// Every constant is tagged with a source id (see SOURCES) or marked as an assumption (A).
const SOURCES = {
  s1: ['Claude API pricing (Anthropic docs)', 'https://platform.claude.com/docs/en/about-claude/pricing'],
  s2: ['Claude plans and pricing (Anthropic)', 'https://claude.com/pricing'],
  s3: ['Manage costs effectively, Claude Code docs (Anthropic)', 'https://code.claude.com/docs/en/costs'],
  s4: ['Estimating AI productivity gains from Claude conversations (Anthropic research)', 'https://www.anthropic.com/research/estimating-productivity-gains'],
  s5: ['Agentic coding and persistent returns to expertise (Anthropic research)', 'https://www.anthropic.com/research/claude-code-expertise'],
  s6: ['How AI assistance impacts the formation of coding skills (Anthropic research)', 'https://www.anthropic.com/research/AI-assistance-coding-skills'],
  s7: ['Effective context engineering for AI agents (Anthropic)', 'https://www.anthropic.com/research/effective-context-engineering-for-ai-agents'],
  s8: ['Models overview: context windows (Anthropic docs)', 'https://platform.claude.com/docs/en/models/overview'],
  s9: ['Claude Opus 5.5 System Card, SWE-bench Pro (Anthropic)', 'https://www-cdn.anthropic.com/fc1b44717c85dc068bc6ba5024219938094694bd/Claude%20Opus%205.5%20System%20Card.pdf'],
  s10: ['Claude Sonnet 5.5 System Card, SWE-bench Pro (Anthropic)', 'https://assets.claude.com/870c8f525702625d2c62fc6dd04c857e3250bec1.pdf'],
  s11: ['Claude Haiku 5.5 System Card, SWE-bench Pro (Anthropic)', 'https://assets.claude.com/e1080d6bf5ae2018ea3c2f414064be03232f5be5.pdf'],
  s12: ['GPT-5.5 model page: price and context window (OpenAI docs)', 'https://developers.openai.com/api/docs/models/gpt-5.5'],
  s13: ['Introducing GPT-5.5: SWE-Bench Pro (OpenAI)', 'https://openai.com/index/introducing-gpt-5-5/'],
  s14: ['What are tokens and how to count them (OpenAI Help)', 'https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them'],
  s15: ['ChatGPT and Codex pricing: Plus, Pro 5x / 20x (OpenAI)', 'https://learn.chatgpt.com/docs/pricing'],
  s17: ['Steam Direct Fee (Steamworks documentation)', 'https://partner.steamgames.com/doc/gettingstarted/appfee'],
  s18: ['Steam AI disclosure focuses on content consumed by players (PC Gamer, Jan 2026)', 'https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/'],
  s19: ['Apple Developer Program: 99 USD per year (Apple)', 'https://developer.apple.com/programs/enroll/'],
  s20: ['Play Console: 25 USD one-time registration (Google)', 'https://support.google.com/googleplay/android-developer/answer/6112435?hl=en'],
  s21: ['2025 Steam releases: 47.4% sold under 100 copies (Yahoo Tech, third-party estimate)', 'https://tech.yahoo.com/gaming/articles/over-5-000-games-released-152604830.html'],
  s23: ['OpenAI announces $100 Pro tier with 5x the Codex usage of Plus (OpenAI Developer Community, Apr 2026)', 'https://community.openai.com/t/introducing-new-100-month-pro-tier/1378752'],
  s22: ['How many copies does the average Steam game sell? (Steam Page Analyzer, third-party)', 'https://www.steampageanalyzer.com/blog/average-steam-game-sales'],
  g1: ['Flappy Bird (Wikipedia)', 'https://en.wikipedia.org/wiki/Flappy_Bird'],
  g2: ['Vampire Survivors (Wikipedia)', 'https://en.wikipedia.org/wiki/Vampire_Survivors'],
  g2b: ['Vampire Survivors passes 27 million players (VGC, 2026)', 'https://www.videogameschronicle.com/news/vampire-survivors-developer-is-working-on-over-15-games-including-working-with-famous-franchises/'],
  g3: ['Undertale (Wikipedia)', 'https://en.wikipedia.org/wiki/Undertale'],
  g4: ['Balatro dev history and 5M sales (PocketGamer.biz)', 'https://www.pocketgamer.biz/i-dont-think-i-would-have-rated-balatro-higher-than-an-8-and-i-made-the-damn-thing'],
  g1b: ['Flappy Bird ad revenue reports, and doubts about them (eWeek)', 'https://www.eweek.com/mobile/flappy-bird-s-demise-10-things-to-know-about-the-game-s-rise-fall/'],
  g4b: ['Balatro took a little over two years as a hobby (AV Club)', 'https://www.avclub.com/balatro-roguelike-deckbuilder-one-million-sales'],
  g5: ['Celeste (Wikipedia)', 'https://en.wikipedia.org/wiki/Celeste_(video_game)'],
  g5b: ['Celeste sells over 500,000 copies in under a year (Notebookcheck)', 'https://www.notebookcheck.net/Smash-hit-game-Celeste-sells-over-500-000-copies.386136.0.html'],
  g6: ['Hollow Knight has sold almost 15 million copies (Nintendo Life, 2025)', 'https://www.nintendolife.com/news/2025/08/hollow-knight-has-now-sold-almost-15-million-copies'],
  g6b: ['Hollow Knight (Wikipedia): Kickstarter Nov 2014, released Feb 2017, team and sales', 'https://en.wikipedia.org/wiki/Hollow_Knight'],
  g7: ['Stardew Valley sales grew to over 41 million (Game Developer)', 'https://gamedeveloper.com/business/stardew-valley-sales-grew-to-over-41-million-by-2024-s-end'],
  g7b: ['The one-man Stardew Valley, four years in development (Destructoid)', 'https://destructoid.com/?p=204027']
};

const M = {
  D: ['design', 'code', 'art', 'audio', 'writing', 'qa'],
  names: { design: 'Game design', code: 'Programming', art: 'Art', audio: 'Audio', writing: 'Writing', qa: 'Testing / QA' },
  // Relative weight of each job in a typical 2D game (A). Only the proportions matter:
  // total hours come from the reference game.
  base: { design: 120, code: 400, art: 350, audio: 80, writing: 40, qa: 100 },
  genre: {
    arcade: { label: 'Arcade / casual', m: { code: 0.5, art: 0.3, writing: 0.1, design: 0.6, qa: 0.5 }, demand: 0.6 },
    platformer: { label: 'Platformer / metroidvania', m: {}, demand: 0.8 },
    roguelike: { label: 'Roguelike / deckbuilder', m: { code: 1.3, art: 0.7, design: 1.3, qa: 1.2 }, demand: 1.4 },
    rpg: { label: 'RPG', m: { code: 1.2, art: 1.2, writing: 2.5, design: 1.3, qa: 1.2 }, demand: 1.2 },
    sim: { label: 'Simulation / farming', m: { code: 1.4, art: 1.2, writing: 1.5, design: 1.4, qa: 1.2 }, demand: 1.3 },
    shooter: { label: 'Shooter', m: { code: 1.5, art: 1.4, design: 1.1, qa: 1.2 }, demand: 1.0 },
    vn: { label: 'Visual novel', m: { code: 0.3, art: 1.2, writing: 3, design: 0.8, qa: 0.6 }, demand: 0.7 }
  },
  art: {
    min: { label: 'Minimal / vector 2D', m: { art: 0.6 } },
    pixel: { label: 'Pixel art 2D', m: {} },
    hand: { label: 'Hand-drawn 2D', m: { art: 1.6 } },
    lowpoly: { label: 'Low-poly 3D', m: { art: 1.7, code: 1.2 } },
    real: { label: 'Realistic 3D', m: { art: 3.5, code: 1.4, qa: 1.2 } }
  },
  platform: {
    web: { label: 'Web browser', m: { code: 0.9 }, fee: 0, reach: 0.3 },
    pc: { label: 'PC (Steam)', m: {}, fee: 100, feeSrc: 's17', reach: 1 },
    mobile: { label: 'Mobile (iOS + Android)', m: { code: 1.15, qa: 1.2 }, fee: 124, feeSrc: 's19,s20', reach: 0.8 },
    console: { label: 'Console', m: { code: 1.35, qa: 1.5 }, fee: 2500, reach: 1.3 }
  },
  mp: {
    none: { label: 'Single-player', m: {} },
    local: { label: 'Local multiplayer', m: { code: 1.2, design: 1.1, qa: 1.2 } },
    online: { label: 'Online multiplayer', m: { code: 1.9, design: 1.2, qa: 1.6 } }
  },
  // Famous games as quality and scope references. hours = estimated real person-hours:
  // reported development time x assumed hours per week (A), shown on the page.
  refs: {
    flappy: { name: 'Flappy Bird', year: 2013, team: 1, teamTxt: '1 developer', time: '2–3 days', hours: 30, hoursNote: '2–3 days at about 10–15 h a day assumed', genre: 'arcade', art: 'pixel', platform: 'mobile', play: '', price: 0, sales: 'Free with ads; reported up to $50k a day at its peak (disputed)', src: ['g1', 'g1b'], hue: '#5cbf4a' },
    balatro: { name: 'Balatro', year: 2024, team: 1, teamTxt: 'solo (LocalThunk)', time: '26 months, as a hobby', hours: 1700, hoursNote: 'Dec 2021 to Feb 2024, about 15 h/week assumed', genre: 'roguelike', art: 'pixel', platform: 'pc', play: '', price: 15, sales: '5M+ copies in its first year', src: ['g4', 'g4b'], hue: '#3d7be0' },
    vampire: { name: 'Vampire Survivors', year: 2022, team: 1, teamTxt: 'solo, freelancers from Mar 2022', time: '2020 to 1.0 in Oct 2022', hours: 2500, hoursNote: 'solo for most of it; about 25 h/week over ~2 years assumed', genre: 'roguelike', art: 'pixel', platform: 'pc', play: '', price: 5, sales: '1M+ copies in 2–3 months; 27M+ players by 2026', src: ['g2', 'g2b'], hue: '#b0263a' },
    undertale: { name: 'Undertale', year: 2015, team: 1, teamTxt: 'solo, plus a main artist', time: '32 months', hours: 3900, hoursNote: '32 months at about 28 h/week assumed', genre: 'rpg', art: 'pixel', platform: 'pc', play: '', price: 10, sales: '1M+ copies by Feb 2016; 5M+ overall', src: ['g3'], hue: '#d4a017' },
    stardew: { name: 'Stardew Valley', year: 2016, team: 1, teamTxt: 'solo (ConcernedApe)', time: 'about 4 years', hours: 10400, hoursNote: '4 years at about 50 h/week assumed (he described it as self-imposed crunch)', genre: 'sim', art: 'pixel', platform: 'pc', play: '', price: 15, sales: '41M+ copies by Dec 2024', src: ['g7', 'g7b'], hue: '#4f9a4f' },
    celeste: { name: 'Celeste', year: 2018, team: 5, teamTxt: '2 leads plus artists, composer, sound', time: 'Aug 2015 jam to Jan 2018 release', hours: 11000, hoursNote: '2 full-time leads for ~2.4 years plus part-time art, music and sound assumed', genre: 'platformer', art: 'pixel', platform: 'pc', play: '', price: 20, sales: '500k+ copies in 2018; 1.7M by Jan 2025', src: ['g5', 'g5b'], hue: '#c2408f' },
    hollow: { name: 'Hollow Knight', year: 2017, team: 3, teamTxt: '2 directors plus programmers', time: 'Kickstarter Nov 2014 to Feb 2017 release', hours: 17000, hoursNote: 'about 3 people full-time for ~3 years assumed (concept began in 2013)', genre: 'platformer', art: 'hand', platform: 'pc', play: '', price: 15, sales: '2.8M by Feb 2019; 15M+ by Aug 2025', src: ['g6', 'g6b'], hue: '#4a5a8a' }
  },
  // Share of the original human time still needed when AI does the job (prompting,
  // iterating, reviewing). Anchored to Anthropic's ~80% median task-time saving [s4],
  // which excludes checking time, so code uses 0.25 rather than 0.20 (A for the rest).
  aiEffort: { design: 0.35, code: 0.25, art: 0.2, audio: 0.2, writing: 0.3, qa: 0.7 },
  // Debt ratio expert:novice = 0.12:0.45, about 1:3.75, matching verified recoveries after
  // trouble of 15% (expert) vs 4% (novice) in Claude Code sessions [s5].
  codeSkill: {
    none: { label: 'None (never coded)', speed: 3.5, review: 2.2, debt: 0.45, hq: 0.6, aq: 0.65 },
    beg: { label: 'Beginner', speed: 1.8, review: 1.5, debt: 0.3, hq: 0.8, aq: 0.75 },
    mid: { label: 'Intermediate', speed: 1, review: 1, debt: 0.18, hq: 0.92, aq: 0.85 },
    exp: { label: 'Expert', speed: 0.75, review: 0.8, debt: 0.12, hq: 1, aq: 0.9 }
  },
  artSkill: {
    none: { label: 'None', speed: 3, review: 1.4, hq: 0.55 },
    hobby: { label: 'Hobbyist', speed: 1.6, review: 1.1, hq: 0.8 },
    pro: { label: 'Professional', speed: 0.8, review: 0.9, hq: 1 }
  },
  aiQ: { design: 0.6, art: 0.65, audio: 0.7, writing: 0.65, qa: 0.5 },
  humanQ: { design: 0.9, audio: 0.85, writing: 0.9, qa: 0.95 },
  qWeight: { design: 0.25, code: 0.15, art: 0.25, audio: 0.1, writing: 0.15, qa: 0.1 },
  // price = $ per million tokens, ctx = context window, swe = SWE-bench Pro from the lab's own report
  models: {
    opus: { label: 'Claude Opus 5.5', vendor: 'claude', in: 4, out: 20, ctx: 1e6, swe: 0.899, src: 's1,s8,s9' },
    sonnet: { label: 'Claude Sonnet 5.5', vendor: 'claude', in: 2, out: 10, ctx: 1e6, swe: 0.813, src: 's1,s8,s10' },
    haiku: { label: 'Claude Haiku 5.5', vendor: 'claude', in: 0.1, out: 0.5, ctx: 1e6, swe: 0.648, src: 's1,s8,s11' },
    gpt55: { label: 'GPT-5.5', vendor: 'openai', in: 5, out: 30, ctx: 1.05e6, swe: null, src: 's12,s13' }
  },
  // mult = usage allowance relative to the vendor's $20 plan
  plans: {
    claude_pro: { label: 'Claude Pro, $20/mo', vendor: 'claude', cost: 20, mult: 1, src: 's2' },
    claude_max: { label: 'Claude Max, $100/mo (5x Pro)', vendor: 'claude', cost: 100, mult: 5, src: 's2' },
    claude_ultra: { label: 'Claude Ultra, $200/mo (10x Pro)', vendor: 'claude', cost: 200, mult: 10, src: 's2' },
    gpt_plus: { label: 'ChatGPT Plus, $20/mo', vendor: 'openai', cost: 20, mult: 1, src: 's15' },
    gpt_pro100: { label: 'ChatGPT Pro, $100/mo (5x Plus)', vendor: 'openai', cost: 100, mult: 5, src: 's15,s23' },
    api: { label: 'API, pay per token', vendor: 'any', cost: 0, mult: Infinity, src: 's1,s12' }
  },
  BASE_PLAN_HOURS: 40,     // (A) AI-assisted hours a month on a $20 plan ("a few focused coding sessions each week" [s15])
  USD_PER_ACTIVE_DAY: 13,  // average Claude Code cost per developer per active day, enterprise deployments [s3]
  AI_HOURS_PER_DAY: 6,     // (A) AI-assisted hours in an active day
  REF_INPUT_PRICE: 2,      // (A) treat that $13/day average as Sonnet-priced usage [s1]
  LINES_PER_CODE_HOUR: 22, // (A)
  TOKENS_PER_LINE: 10,     // ~40 characters per line / ~4 characters per token [s14]
  CONTEXT_USABLE: 0.25,    // (A) share of the window usable for code before "context rot" bites [s7]
  STORE_CUT: 0.3, TAX_REFUND: 0.15, // Steam's standard 30% cut [s22]; tax and refunds (A)
  TYPICAL_COPIES: 100      // about half of 2025 Steam releases sold under 100 copies [s21]
};

function mult(d, ...ms) { let x = 1; for (const m of ms) x *= (m[d] ?? 1); return x; }

function simulate(p) {
  const R = M.refs[p.ref];
  const gU = M.genre[p.genre], aU = M.art[p.art], plU = M.platform[p.platform], mp = M.mp[p.mp];
  const gR = M.genre[R.genre], aR = M.art[R.art], plR = M.platform[R.platform];
  const cs = M.codeSkill[p.codeSkill], as = M.artSkill[p.artSkill];
  const scope = p.scope / 100;

  // 1. Split the reference game's real hours across jobs, then adjust for your choices
  let refW = 0; const w = {};
  for (const d of M.D) { w[d] = M.base[d] * mult(d, gR.m, aR.m, plR.m); refW += w[d]; }
  const B = {};
  for (const d of M.D) {
    const ratio = mult(d, gU.m, aU.m, plU.m, mp.m) / mult(d, gR.m, aR.m, plR.m);
    let h = R.hours * scope * (w[d] / refW) * ratio;
    if (d === 'writing') h *= 1 + 0.35 * (p.langs - 1);
    if (d === 'qa') h *= 1 + 0.05 * (p.langs - 1);
    B[d] = h;
  }
  const s = {}; for (const d of M.D) s[d] = (p.ai[d] ?? 0) / 100;
  B.qa *= 1 + 0.3 * s.code;

  // 2. Codebase size vs the model's context window
  const model = M.models[p.model];
  const loc = B.code * M.LINES_PER_CODE_HOUR;
  const codeTokens = loc * M.TOKENS_PER_LINE;
  const usable = model.ctx * M.CONTEXT_USABLE;
  const context = Math.min(4, 1 + Math.max(0, codeTokens / usable - 1) * 0.5);
  const modelRel = model.swe ? (1 - model.swe) / (1 - M.models.opus.swe) : 1;

  // 3. Human hours, AI hours, debt
  const rows = {}; let human = 0, ai = 0, debt = 0;
  for (const d of M.D) {
    const speed = d === 'code' ? cs.speed : d === 'art' ? as.speed : 1;
    const review = d === 'code' ? cs.review : d === 'art' ? as.review : 1;
    const h = B[d] * (1 - s[d]) * speed;
    const x = B[d] * s[d] * M.aiEffort[d] * review;
    const db = d === 'code' ? B.code * s.code * cs.debt * context * modelRel : 0;
    rows[d] = { human: h, ai: x, debt: db, total: h + x + db };
    human += h; ai += x; debt += db;
  }
  const hours = human + ai + debt;
  const eff = 1 / (1 + 0.08 * (p.team - 1));
  const weeks = hours / (p.team * p.hpw * eff);
  const months = weeks / 4.33;

  // 4. Quality
  const hq = { ...M.humanQ, code: cs.hq, art: as.hq };
  const aq = { ...M.aiQ, code: cs.aq };
  let q = 0;
  for (const d of M.D) q += M.qWeight[d] * ((1 - s[d]) * hq[d] + s[d] * aq[d]);
  q *= 100;
  q -= 3 * s.code * (modelRel - 1);
  if (context > 2 && s.code > 0.5) q -= 4 * (context - 2) * s.code;
  q = Math.max(5, Math.min(100, q));

  // 5. Cost
  const plan = M.plans[p.plan];
  const aiHoursAll = ai + debt;
  const usesAI = M.D.some(d => s[d] > 0);
  const billedMonths = Math.max(1, Math.ceil(months));
  const perHour = M.USD_PER_ACTIVE_DAY / M.AI_HOURS_PER_DAY * (model.in / M.REF_INPUT_PRICE);
  const cap = plan.mult * M.BASE_PLAN_HOURS;
  const aiPerSeatMonth = aiHoursAll / p.team / billedMonths;
  let aiTools = 0, overage = 0;
  if (usesAI) {
    if (p.plan === 'api') aiTools = aiHoursAll * perHour;
    else {
      aiTools = plan.cost * p.team * billedMonths;
      overage = Math.max(0, aiHoursAll - cap * p.team * billedMonths) * perHour;
    }
  }
  const media = (s.art > 0 || s.audio > 0) ? 30 * billedMonths : 0;
  const cost = {
    labor: p.countLabor ? hours * p.rate : 0,
    ai: aiTools + overage, media, assets: p.assets,
    store: p.price > 0 || p.platform !== 'web' ? plU.fee : 0,
    servers: p.mp === 'online' ? 80 * 12 : 0,
    marketing: p.marketing
  };
  const totalCost = Object.values(cost).reduce((x, y) => x + y, 0);

  // 6. Revenue (first year)
  const netPerUnit = p.price * (1 - M.STORE_CUT) * (1 - M.TAX_REFUND);
  const aiVisible = (s.art + s.audio + s.writing) / 3;
  const perception = aiVisible > 0.5 ? 0.85 : 1;
  const qualityF = (q / 75) ** 3;
  const priceF = p.price > 0 ? (15 / p.price) ** 0.7 : 0;
  const mktF = 1 + 0.6 * Math.log10(1 + p.marketing / 500);
  const sizeF = Math.sqrt(R.hours * scope / 1000);
  const units = 1000 * sizeF * gU.demand * plU.reach * qualityF * priceF * mktF * perception;
  const rev = { typical: p.price ? M.TYPICAL_COPIES * netPerUnit : 0, mid: units * netPerUnit };
  const breakEven = netPerUnit > 0 ? Math.ceil(totalCost / netPerUnit) : Infinity;

  return { R, B, rows, human, ai, debt, hours, weeks, months, q, loc, codeTokens, usable, context, modelRel, model, plan, cap,
    aiPerSeatMonth, perHour, cost, totalCost, units, rev, profit: rev.mid - totalCost, breakEven, netPerUnit, perception, s, eff };
}

function warnings(p, r) {
  const w = [];
  const k = x => Math.round(x / 1000);
  if (r.context > 1.3 && r.s.code >= 0.5)
    w.push(['bad', `Context wall: the code grows to about ${k(r.loc)}k lines (${k(r.codeTokens)}k tokens), more than the ~${k(r.usable)}k tokens ${r.model.label} can use well. Past that point models recall earlier code less reliably ("context rot"), so fixing AI code takes ${Math.round(r.debt)} h.`, 's7,s14']);
  else if (r.debt > 0.12 * r.hours)
    w.push(['warn', `Fixing AI-written code adds ${Math.round(r.debt)} h ("vibe-coding debt").`, 's5']);
  if (r.modelRel > 1.5 && r.s.code >= 0.3)
    w.push(['warn', `${r.model.label} solves fewer real coding tasks than Opus 5.5 (SWE-bench Pro ${Math.round(r.model.swe * 100)}% vs ${Math.round(M.models.opus.swe * 100)}%), so the model expects ${r.modelRel.toFixed(1)}x more debugging. It is much cheaper per token.`, r.model.src]);
  if (r.model.swe === null)
    w.push(['info', 'OpenAI reports GPT-5.5 at 58.6% on the public SWE-Bench Pro set with its own setup, which is not directly comparable to Anthropic\'s figures, so it is treated as a frontier model here.', 's13']);
  if (r.aiPerSeatMonth > r.cap && p.plan !== 'api')
    w.push(['warn', `About ${Math.round(r.aiPerSeatMonth)} AI hours per person per month is over the ~${Math.round(r.cap)} h this plan covers. Extra usage is priced at API rates (about $${r.perHour.toFixed(2)} per AI hour).`, 's2,s3,s15']);
  if (['none', 'beg'].includes(p.codeSkill) && r.s.code >= 0.6)
    w.push(['info', 'In Anthropic\'s randomized trial, people who handed coding to AI understood the resulting code less well. Ask the AI to explain its code if you want to learn.', 's6']);
  if (r.s.art > 0.5 || r.s.audio > 0.5)
    w.push(['warn', 'Steam asks developers to disclose AI-generated content that players see or hear, and shows it on the store page. The model assumes this costs some sales (x0.85 when most visible content is AI-made; an assumption, not a measured figure).', 's18']);
  if (r.s.design >= 0.7)
    w.push(['warn', `The model assumes AI-led design lowers originality and quality (an assumption). ${r.R.name}'s design was its creator's own work.`]);
  if (r.s.qa >= 0.6)
    w.push(['warn', 'The model assumes AI testing catches fewer problems than human playtests (an assumption), so quality drops as the AI share of testing rises.']);
  if (p.team > 1)
    w.push(['info', `Team of ${p.team}: coordination means each person works at about ${Math.round(r.eff * 100)}% efficiency.`]);
  if (r.profit < 0 && p.price > 0)
    w.push(['bad', `In the model's estimate the game does not earn back its cost. Break-even needs ${r.breakEven.toLocaleString('en-US')} copies, while about half of 2025 Steam releases sold under 100.`, 's21']);
  return w;
}

if (typeof module !== 'undefined') module.exports = { M, SOURCES, simulate, warnings };

// ---------- Industry outlook (2025–2050): data-fitted scenario, not a prediction ----------
Object.assign(SOURCES, {
  i1: ['GDC State of the Game Industry, Nov 2026: 40% use generative AI; 58% at free-to-play, 32% at premium-game studios (Tech Times)', 'https://www.techtimes.com/articles/330877/20261117/game-industry-layoffs-54-laid-off-gdc-survey-respondents-still-jobless-ai-use-climbs.htm'],
  i3: ['Google Cloud / Harris Poll 2025: 36% use AI for level design, animation and dialogue; 38% for balancing and tuning', 'https://www.googlecloudpresscorner.com/2025-08-18-90-of-Games-Developers-Already-Using-AI-in-Workflows%2C-According-to-New-Google-Cloud-Research'],
  i4: ['Google Cloud: 44% of game developers use AI for code generation and script support', 'https://cloud.google.com/resources/games-report?hl=de'],
  i5: ['Steam releases disclosing AI by year and month, and what it is used for (Dexerto, Nov 2026; analysis of ~63,600 Steam games by an independent analyst, Reddit user u/ploz)', 'https://dexerto.com/gaming/almost-half-of-all-new-steam-games-use-ai-now-3423933'],
  i6: ['SAG-AFTRA 2025 Interactive Media Agreement: consent and disclosure for AI replicas (PC Gamer)', 'https://www.pcgamer.com/gaming-industry/the-videogame-voice-actors-strike-officially-ends-as-performers-ratify-agreement-between-sag-aftra-and-publishers'],
  i8: ['EA partners with Stability AI; Krafton becomes "AI-first" (Decrypt)', 'https://decrypt.co/345847/gaming-giants-electronic-arts-krafton-going-big-generative-ai'],
  i9: ['Sony avoids generative AI in core development; Valve uses none in its games (Outlook Respawn)', 'https://respawn.outlookindia.com/amp/story/gaming/gaming-originals/ai-in-games-whos-all-in-and-whos-out'],
  i10: ['Introducing GPT-5.5: GDPval 84.9% wins or ties vs professionals (OpenAI)', 'https://openai.com/index/introducing-gpt-5-5/'],
  i11: ['Introducing GPT-5.2: GDPval 70.9%, up from 38.8% for GPT-5 (OpenAI)', 'https://openai.com/index/introducing-gpt-5-2/'],
  i13: ['GDC 2024 State of the Game Industry: 31% personally use generative AI (Game Developer)', 'https://gamedeveloper.com/business/near-half-of-game-devs-say-they-re-working-with-generative-ai-tools'],
  i14: ['GDC 2025 State of the Game Industry: 36% personally use generative AI (Game Developer)', 'https://www.gamedeveloper.com/business/gdc-2025-state-of-the-game-industry-devs-weigh-in-on-layoffs-ai-and-more'],
  i15: ['GDC 2026 State of the Game Industry (January): 36% use generative AI (GamingOnLinux)', 'https://www.gamingonlinux.com/2026/01/gdc-26-report-36-of-devs-use-generative-ai-while-28-target-steam-deck-and-8-linux'],
  i16: ['Google Cloud / Harris Poll report (PDF): 44% use AI agents for content optimization, 38% for balancing and tuning', 'https://services.google.com/fh/files/misc/global_ai_meets_the_games_industry.pdf'],
  i17: ['A AAA title can take five years (Creative Bloq)', 'https://www.creativebloq.com/3d/video-game-design/why-the-games-industrys-ai-revolution-is-its-biggest-battle-yet'],
  i18: ['Game Developer Collective / Omdia: developer use of generative AI fell to 29% in early 2026, from 36% (Outlook Respawn)', 'https://respawn.outlookindia.com/amp/story/gaming/gaming-news/survey-indicates-falling-generative-ai-use-among-game-developers'],
  i19: ['GDC 2024 survey reflects responses as of October 2023 (Ars Technica via Harvard TagTeam)', 'https://tagteam.harvard.edu/hub_feeds/3415/feed_items/9747560'],
  i12: ['Steam AI disclosures: Valve exempts behind-the-scenes coding tools (Slashdot / VGC, Jan 2026)', 'https://games.slashdot.org/story/26/01/19/1735231/valve-has-significantly-rewritten-steams-rules-for-how-developers-must-disclose-ai-use']
});

const IND = {
  jobs: ['code', 'art', 'audio', 'writing', 'design', 'qa'],
  jobNames: { code: 'Programming', art: 'Art', audio: 'Audio & voice', writing: 'Writing', design: 'Game design', qa: 'Testing / QA' },
  weight: { code: 400, art: 350, audio: 80, writing: 40, design: 120, qa: 100 }, // simulator job weights (A)
  // Share of AI-using teams that use AI for each job
  reach: {
    art: [0.63, 'i5', '63% of Steam AI disclosures cover artwork (2026)'],
    writing: [0.30, 'i5', '30% cover text and translations'],
    audio: [0.265, 'i5', '21% music and 7% voices, combined'],
    code: [0.44, 'i4', '44% use AI for code and scripts (Steam\'s 16% undercounts code, because Valve exempts dev tools [i12])'],
    design: [0.36, 'i3', '36% use AI for level design, animation and dialogue'],
    qa: [0.38, 'i16', 'closest measure available: 38% use AI agents for gameplay balancing and tuning (no survey measures AI testing directly)']
  },
  // When AI is used on a task, how much of the task's time it takes over: Claude cuts task time by ~80% [s4]
  DEPTH: 0.8,
  // Two adoption curves, each fitted by least squares. The ceiling K is not pinned down by a few years of
  // data, so three fits with fixed ceilings are kept (low / mid / high); each fits the data about equally well.
  fits: {
    // Share of new Steam releases disclosing AI: 1.7% (Jan 2024), 13.2% (2024), 24% (2025), 26.4% (Oct 2025),
    // 40.1% (2026 YTD), 49.9% (Oct 2026) [i5]. Mostly small and indie games.
    steam: { name: 'Steam releases disclosing AI', src: 'i5', pts: [[2024.04, 1.7], [2024.5, 13.2], [2025.5, 24], [2025.79, 26.4], [2026.42, 40.1], [2026.79, 49.9]],
      low: { K: 60, r: 1.342, rmse: 2.87 }, mid: { K: 86, r: 1.034, rmse: 2.55 }, high: { K: 100, r: 0.961, rmse: 2.57 } },
    // Share of game professionals personally using generative AI in GDC's annual survey:
    // 31% (responses as of Oct 2023 [i19]), 36% (2025 report), 36% (Jan 2026 report), 40% (Nov 2026 report) [i13, i14, i15, i1].
    // Dates other than Oct 2023 are approximate survey times (A).
    gdc: { name: 'Game professionals using generative AI (GDC)', src: 'i13,i14,i15,i1,i19', pts: [[2023.8, 31], [2024.8, 36], [2025.8, 36], [2026.7, 40]],
      low: { K: 60, r: 0.193, rmse: 1.05 }, mid: { K: 86, r: 0.133, rmse: 1.06 }, high: { K: 100, r: 0.121, rmse: 1.06 } }
  },
  cats: {
    indie: {
      label: 'Indie', track: 'steam', anchor: 49.9, at: 2026.79, src: 'i5', anchorTxt: '49.9% of new Steam releases disclosed AI in Oct 2026; most are indie',
      facts: [['Small Steam games disclose AI far more often: 47% of 2026 games with under 10 reviews vs 14% with 1,000+', 'i5'], ['Developers with 10+ releases in 2026 disclosed AI 68% of the time', 'i5'], ['Valve no longer requires disclosure of behind-the-scenes coding tools, so real use is higher', 'i12']],
      why: 'In the data, prolific low-budget developers lead: 68% of developers with 10+ Steam releases in 2026 disclosed AI. Games with more players disclose it far less often. A likely reason (our interpretation) is that small teams use AI for skills they cannot hire.'
    },
    live: {
      label: 'Company titles', track: 'gdc', sub: 'live-service games like Overwatch or League of Legends', anchor: 58, at: 2026.7, src: 'i1', anchorTxt: '58% of people making free-to-play games use generative AI (GDC, Nov 2026)',
      facts: [['Free-to-play and mobile studios have the highest use in GDC\'s survey: 58% and 70%', 'i1'], ['Krafton (PUBG) declared itself an "AI-first" company', 'i8'], ['44% of developers use AI agents for content optimization and 38% for gameplay balancing', 'i16']],
      why: 'Free-to-play teams report the highest AI use among professional studios, but like AAA they follow the slower professional adoption curve from GDC data. Our interpretation: frequent content updates suit AI, while core characters are the brand and may stay human longer.'
    },
    aaa: {
      label: 'AAA', track: 'gdc', anchor: 32, at: 2026.7, src: 'i1', anchorTxt: '32% of people at premium-game studios use generative AI (GDC, Nov 2026)',
      facts: [['Only 14% of big Steam games (1,000+ reviews) disclose AI, vs 47% of tiny ones', 'i5'], ['Voice and motion-capture actors won consent and disclosure rules for AI replicas in 2025', 'i6'], ['A single AAA title can take five years to make', 'i17']],
      why: 'Premium-game studios report the lowest use in GDC\'s survey. Likely reasons (our interpretation, with sources): AAA games can take five years to make, performer contracts now require consent for AI replicas, and some publishers protect their IP, even as EA and others invest in AI tools.'
    }
  }
};

function breadth(cat, job, year, fit) {
  const c = IND.cats[cat], F = IND.fits[c.track][fit], b0 = Math.min(F.K * 0.98, c.anchor * IND.reach[job][0]);
  const m = c.at + Math.log(F.K / b0 - 1) / F.r;   // midpoint that makes the curve pass through today's value
  return F.K / (1 + Math.exp(-F.r * (year - m)));
}
function aiShare(cat, job, year, fit = 'mid') { return breadth(cat, job, year + 0.5, fit) * IND.DEPTH; } // year = mid-year value
function industry(cat, year) {
  const W = IND.jobs.reduce((a, j) => a + IND.weight[j], 0);
  const out = {};
  for (const fit of ['low', 'mid', 'high']) {
    const shares = {}; let overall = 0;
    for (const j of IND.jobs) { shares[j] = aiShare(cat, j, year, fit); overall += shares[j] * IND.weight[j] / W; }
    out[fit] = { shares, overall };
  }
  const base = industry0(cat);
  return { ...out.mid, low: out.low, high: out.high, humanVs2025: (100 - out.mid.overall) / (100 - base) };
}
function industry0(cat) { const W = IND.jobs.reduce((a, j) => a + IND.weight[j], 0); let o = 0; for (const j of IND.jobs) o += aiShare(cat, j, 2025) * IND.weight[j] / W; return o; }
if (typeof module !== 'undefined') Object.assign(module.exports, { IND, industry, aiShare });
