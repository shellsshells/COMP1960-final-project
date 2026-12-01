# Vibecoding Simulator: process log

## Iteration 1 (Dec 1, 13:46 KST)

**My prompt (idea):**
> My major is Games, and I want to make a Vibecoding Simulator. It's a tool: if you make a game with vibe coding, it calculates cost, expected revenue, expected development time, etc. The inputs let you set details like the game's quality and play time, and also the development environment, such as the AI usage ratio (whether you hand game design to AI too, etc.).

**What the AI (Claude) produced (v1):**
- A single-page web tool with inputs for the game (genre, quality target, play time, art style, platform, multiplayer, languages), AI share per job (design, programming, art, audio, writing, QA), AI plan, team (coding/art skill, team size, hours/week, wage), and business (price, marketing, assets).
- A transparent rule-based model (not machine learning):
  1. Baseline hours for a reference game (~1,090 h).
  2. Multipliers for genre, scope, art style, platform, multiplayer, play time.
  3. Each job split into human hours and AI hours (AI still needs prompting/review time).
  4. "Vibe-coding debt": extra debugging that grows when the codebase exceeds what fits in an AI's context window (~6,000 lines).
  5. Time (with Brooks's law for teams), cost (wages, AI subscription + token overage, tools, store fees, servers, marketing), quality score, first-year revenue range.
  6. Runs the same game with 0% AI as a comparison.
- Four presets: Weekend game jam, Solo indie on Steam, All-AI dream RPG, Small studio AA shooter.

**Test results of v1 (sanity check):**
| Preset | Time | AI vs no-AI hours | Quality (AI / no AI) | Median year-1 profit |
|---|---|---|---|---|
| Weekend jam | 6 days | −50% | 73 / 80 | free |
| Solo indie | 10.9 months | −30% | 80 / 88 | −$11k (wages counted) |
| All-AI RPG (non-coder) | 10.7 years | −65% | 57 / 77 | −$294k |
| AA studio | 4.4 years | −16% | 86 / 94 | +$552k |

**Bugs found and fixed during building:**
- Context-window factor grew without limit for huge codebases, so an expert AA studio became slower with AI. Capped it at 4×.
- AI plan overage was computed per month even for week-long jams, which overcharged. Changed to: you pay at least one month and get that month's usage allowance.
- "+$50 vs no AI" showed as "same as no AI" when the no-AI cost was $0. Fixed.

**My feedback (Dec 1, 14:00 KST):**
> 1. Use the repo https://github.com/shellsshells/COMP1960-final-project
> 2. Problems I found: (1) You had to scroll down for the inputs, which did not help with clarity. Inputs should be the first thing you see. (2) There were no viable sources used, which made the numbers nothing more than estimates. (3) Even if you input specifically, having no reference could make it hard to understand what quality level of game is produced.
> Clarify what sources you used. Preferably use Anthropic or OpenAI's official documents on how powerful AI models are and the cost of the models. Instead of the set categories, use famous games as a clear visualization of what quality the person is trying to achieve.


## Iteration 2 (Dec 1, ~14:10 KST)

**What changed (v2):**
1. **Inputs first.** Slim header, then step 1 "Which game is your quality target?" (a shelf of game cartridges) and a scope slider, then the inputs on the left with results beside them. On phones the inputs come before the results, with a sticky summary bar at the bottom.
2. **Famous games replace the quality tiers.** Flappy Bird, Balatro, Vampire Survivors, Undertale, Stardew Valley, Celeste, Hollow Knight. Each card shows team size, development time and reported sales with sources. The model now starts from each game's *real* effort (reported dev time x an assumed hours per week, shown on the page), and the scope slider says "my game is X% the size of that game". A "reality check" line compares the real dev time with the model's estimate.
3. **Sources.** 34 numbered sources, mostly official Anthropic and OpenAI documents:
   - Prices: Claude API pricing; GPT-5.5 model page; Claude and ChatGPT plan pages (Pro/Max/Ultra, Plus/Pro 5x/20x).
   - Model power: SWE-bench Pro scores from the Opus 5.5 / Sonnet 5.5 / Haiku 5.5 system cards (89.9 / 81.3 / 64.8%). GPT-5.5's 58.6% is shown but not compared directly because OpenAI used a different setup.
   - Productivity: Anthropic's estimate that Claude cuts task time by ~80% (excluding checking time); Anthropic's Claude Code study (experts recover from AI trouble 15% of the time vs 4% for novices), used to set the debt rate ratio; Anthropic's randomized trial on coding skills (used as a warning).
   - Tokens and context: OpenAI's "1 token is about 4 characters"; 1M-token context windows; Anthropic's "context rot" article.
   - Cost: Claude Code docs, ~$13 per developer per active day.
   - Stores and sales: Steam, Apple, Google fee pages; 2025 Steam data (about half of releases sold under 100 copies).
   - Every remaining guess is labelled "Assumption" in a table at the bottom of the page.
4. **New inputs:** AI plan (Claude or ChatGPT) and coding model (Opus 5.5, Sonnet 5.5, Haiku 5.5, GPT-5.5). Model choice changes cost per token and how much debugging AI code needs.
5. **New output:** a meter comparing the codebase (in tokens) with the model's context window.
6. **Sales shown as three futures:** typical Steam release (~100 copies), the model's estimate, and the reference game's real sales (labelled as a rare hit, to show survivorship bias).

**Design decision worth discussing in the presentation:** the hit games are used for *effort and quality*, not for *sales expectations*. Using their sales as the forecast would be survivorship bias.

## Iteration 3 (Dec 1, 14:40 KST)

**My prompt:**
> I want you to make a separate page accessible from a small sidebar. The page will show how fast AI will replace the game industry. The user will be able to choose a year from 2025 to 2050. Each year will display a graph, and to make it visually pleasing, I want a bar graph where each bar stretches vertically at the start. The user can choose between 3 categories: Indie, AAA, and Company Titles (such as Overwatch or League of Legends). This is to show the impact AI vibe coding has on the industry.

**What changed (v3):**
- A small sidebar switches between the Simulator and a new "Industry 2025–50" page.
- The new page has three categories (Indie, AAA, Company titles) and a year slider from 2025 to 2050 with previous/next buttons. Six vertical bars (programming, art, audio and voice, writing, game design, testing) show the share of each job done by AI. The bars grow up from the baseline every time the year or category changes.
- Two headline numbers: the share of all production work done by AI, and the human hours needed for the same game compared with 2025. A small line chart shows all three categories from 2025 to 2050.
- **Method:** each job follows an S-curve (logistic function). Starting values for 2025 are informed by data: Steam AI disclosures (13.2% of 2024 releases, 24% of 2025, 40.1% of 2026 so far), GDC surveys (36% then 40% of developers use generative AI), Google Cloud/Harris (90% use AI in workflows), Korea's KOCCA (77.5% of game companies). Midpoints and ceilings are assumptions, labelled as such on the page.
- **Why the categories differ** (with sources): indies have no unions or brand rules and adopt fastest; AAA games take about five years and are bound by SAG-AFTRA's 2025 AI consent rules, and some publishers avoid generative AI to protect their IP; live-service "company titles" need constant content and testing (Krafton "AI-first", EA + Stability AI) but keep core characters human.
- The page states clearly that it is a scenario, not a prediction.

**Talking point:** the curves stop below 100% on purpose. Taste, direction and a game's identity stay human, which also matches the simulator's finding that AI work still needs people to prompt and review it.

## Iteration 4 (Dec 1, 14:44 KST)

**My feedback:**
> The current numbers seem too vague and unsourced. Make sure the estimation is as accurate as possible.

**What was wrong with v3:** the S-curves used midpoints and ceilings I picked by judgment. Only the starting points were informed by data.

**What changed (v4): the curves are now fitted to measured data.**
- **Formula:** AI share of a job = adoption (share of teams using AI) × reach (share of AI users who use it for that job) × depth (share of a task AI takes over, 80%).
- **Adoption is fitted by least squares to two real time series:**
  - Indie: share of new Steam releases disclosing AI: 1.7% (Jan 2024), 13.2% (2024), 24% (2025), 26.4% (Oct 2025), 40.1% (2026 YTD), 49.9% (Oct 2026). Fitted growth rate ≈ 1.0 per year, error ±2.6 points.
  - AAA and company titles: share of game professionals using generative AI in GDC's annual survey: 31%, 36%, 36%, 40%. Fitted growth rate ≈ 0.13 per year, error ±1.1 points. Professional studios adopt about 7× more slowly than the Steam market.
  - Each category's curve passes through its own measured 2026 value: indie 49.9% (Steam), free-to-play 58% and premium games 32% (GDC Nov 2026).
- **Reach per job** comes from data: art 63%, text 30%, audio ~27% (Steam disclosures), code 44% and design 36% (Google Cloud / Harris Poll). Testing uses the closest measure available: 38% for balancing and tuning.
- **Depth:** about 80%, from Anthropic's estimate of time saved on tasks where Claude is used. OpenAI's GDPval (GPT-5.5 at 84.9%, up from 38.8% for GPT-5) shows capability is not the bottleneck; adoption is.
- **Uncertainty is shown, not hidden:** with only a few years of data the ceiling cannot be pinned down, so fits with 60%, 86% and 100% ceilings are all kept. Each bar has a low–high bracket. The small chart shows the measured data points against the fitted curve.
- **Known limits stated on the page:** Steam counts only disclosed AI (and coding tools are exempt); GDC counts people while Steam counts games; job weights are assumptions.

**Result:** indie reaches ~65% of work by AI in 2030 (range 47–73%). Company titles reach ~30% and AAA ~18% in 2030, because professional adoption is growing slowly in the data.

**Talking point:** the fastest-changing number is not AI capability but adoption, and adoption differs hugely between a hobbyist on Steam and a AAA studio.

## Iteration 5 (Dec 1, 15:22 KST): source audit

**My prompt:**
> Revisit each source and estimation, and make sure there are no risky guesses.

**Re-checked against the source pages; what was wrong and how it was fixed:**
| Item | Problem | Fix |
|---|---|---|
| ChatGPT Pro $200 = "20x Plus" | OpenAI's pricing page gives no multiplier for $200 | Removed. Kept Pro $100 = 5x Plus, from OpenAI's launch announcement |
| Undertale "2M+ copies by 2018" | Wikipedia gives 1M+ by Feb 2016 and 5M+ overall | Replaced with the Wikipedia figures |
| Undertale "about 6 hours" and other playtimes | No reliable source for most | Removed all playtimes |
| Celeste "4-day jam", "small team" | Wikipedia says a weekend / three days; credits list 2 leads plus artists, composer, sound | Now "Aug 2015 jam to Jan 2018 release"; team described from the credits |
| Hollow Knight "trio", "about 3 years" | Credits list 2 directors plus several programmers; Kickstarter Nov 2014 to Feb 2017 release | Wording and source changed to Wikipedia |
| Vampire Survivors "about 2 years" | Started 2020, 1.0 in Oct 2022, freelancers from Mar 2022 | Stated exactly |
| Flappy Bird "$50k a day" | Reported, but disputed by other outlets | Labelled "reported (disputed)" with a second source |
| Console fee $2,500, servers, AI media tools, team efficiency, x0.85 sales effect, tax and refunds, 40 characters per line | Guesses shown without a label | All added to the assumptions table as "Assumption" |
| Warnings about AI design and AI testing | Stated as facts | Reworded as model assumptions |
| Industry: "38% for balancing" | Cited to a press release that doesn't contain it | Cited to the Google/Harris PDF report |
| Industry: "GPT-5 a year earlier" | GPT-5 (Aug 2025) to GPT-5.5 (Apr 2026) is eight months | Corrected |
| Industry: "7x slower" | Compares two different measures (games vs people) | Caveat added |
| Industry: "Why" explanations | Mixed data with my interpretation | Marked as interpretation; data stated first |
| Industry: Steam data | Comes from an independent analyst, not Valve | Disclosed |
| Industry: contradicting data | A second survey (Omdia) found professional use *falling* to 29% in early 2026 | Added to "Known limits" |
| Industry: GDC survey dates | Only Oct 2023 is sourced | Others marked approximate |
| Uncited sources | 3 sources listed but never cited | Removed; each page now lists only its own sources |

**Talking point:** checking the AI's sources mattered. Most were right, but a few numbers were inferred, outdated or attributed to the wrong document, and those would have been easy to repeat in the presentation without noticing.
