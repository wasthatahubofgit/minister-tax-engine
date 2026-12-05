# Minister Tax & Wealth Engine

A free planner for ministers: housing allowance (IRC §107), dual-status SECA, 403(b) and Roth choices, RMDs, Roth conversions, survivor scenarios and Monte Carlo, on 2026 federal and Massachusetts tax law.

- Runs entirely in the browser. No server code.
- Optional accounts (Supabase). Saved scenarios are encrypted in the browser with a vault passphrase before upload; the database stores only ciphertext and row-level security limits each person to their own rows.
- AI audit uses the visitor's own AI: copy the prompt into any chat app, or paste their own Anthropic / OpenAI / Gemini API key (sent only to that provider, never to this site).
- Worth discerning: rule-based prompts toward specific moves (housing allowance designation, donor-advised fund bunching, tax set-aside, emergency fund, Roth vs pre-tax, conversions, SEP-IRA for side income, 529 deductions, pension survivor choices), each with why, estimated effect, next step and an AI prompt.
- Pension with start age, survivor %, COLA, and church-plan housing allowance designation; 529 plans with a 2026 state deduction/credit table; speaking and honoraria income with a set-aside recommendation; the 2026 non-itemizer charitable deduction.
- Home you arrange yourself: choose, reorder and hide cards (monthly plan, paycheck, budget, tax set-aside, retirement outlook, housing check, emergency fund and more).
- Monthly plan with linked sliders: lock what must stay fixed; the rest adjust, everyday spending first, using the real after-tax cost of pre-tax saving.
- Budget in three levels (simple, standard 15 categories, detailed) sharing one set of numbers; housing lines can feed the housing allowance calculation.
- Paycheck & taxes: tax set-aside check (voluntary withholding vs. quarterly payments) with 2026 due dates.
- Where your next dollar is taxed: the true combined rate (federal, state, self-employment or FICA, credits, Marketplace subsidy) on the next $1,000 of each kind of income or saving, by finite differences of the engine, plus the distance to the next bracket edge.
- Thresholds near you: only the income lines within reach (bracket jumps, Saver's Credit tiers, Roth IRA, child tax credit, senior deduction, 0.9% Medicare, NIIT, 0% capital gains, the 2026 ACA 400% FPL cliff), with what crossing costs and the pre-tax saving that gets back under.
- Pre-tax or Roth?: suggests a split for the minister's 403(b) (counting the self-employment tax pre-tax deferrals avoid and the retirement housing allowance) and the spouse's plan, with one-tap apply.
- 2026 Saver's Credit and child tax credit are included in federal tax.
- Simple / Detailed switch hides advanced settings for beginners.
- First-visit welcome story and a 9-step guided setup for newcomers (experts can close it; "Guided setup" reopens it).
- Every number has a slider; the figures you choose to watch show before→after changes, with a plain-language "today → retirement" translation for savings changes.
- Tap any term (or the ? next to a field) for a plain explanation with articles, videos and an "explain this" AI prompt. The Learn tab lists them all.
- AI coach: prompts written in a stewardship lens, ready to paste into any AI, or chat in-app with your own key.
- Install as an app (PWA): `manifest.webmanifest`, `sw.js` (network first, falls back to a saved copy when offline) and `pwa.js` give an "Install app" button on the My account tab. Chart.js is served from `vendor/`.
- Offline copy: `minister-tax-engine-offline.html` is the whole app in one file (no internet, no account, nothing leaves the computer). Offered as a one-click download on the My account tab. Rebuild it with `node scripts/build-offline.mjs` after any change and commit the result.
- Example numbers are a $54k pastor with a $12k part-time spouse, so first-time visitors on modest incomes don't see a picture that doesn't look like them.
- State tax: full Massachusetts rules, the nine states with no wage tax, or a flat rate for any other state.
- `engine.js` holds all tax math and 64 hand-computed tests (`node scripts/test.mjs`, also run by GitHub Actions on every push).

## One-time setup

1. **Supabase** (free): create a project at supabase.com.
   - SQL Editor → New query → paste `supabase/setup.sql` → Run.
   - Authentication → Sign In / Providers → Email: turn **off** "Confirm email". (The free built-in email service only sends to your own team, so confirmation emails would not reach other people.)
   - Authentication → URL Configuration: set Site URL to `https://wasthatahubofgit.github.io/minister-tax-engine/`.
   - Project Settings → API Keys: copy the Project URL and the publishable (or legacy anon) key into `config.js`.
2. **GitHub Pages**: repo Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)` → Save.
3. **Keep-awake**: the "Keep Supabase awake" workflow pings the database twice a week so the free project is not paused. It starts automatically once `config.js` is filled in.

## Each January

Update the `TAX` block at the top of `engine.js` (brackets, standard deduction, wage base, contribution limits, Massachusetts surtax threshold), then adjust the matching expected values in `selfTests()`. Then run `node scripts/build-offline.mjs` so the downloadable offline copy gets the new numbers, and commit it.

## Password resets

Supabase's free email service can't send reset emails to other people. To reset someone's login, open Supabase → Authentication → Users and update or delete the user. Their vault passphrase is separate: nobody, including the administrator, can recover scenarios if that is lost.

Educational planning model, not tax or investment advice.

## Pay periods and non-paycheck income

- **Pay stub helper** (Pay tab, Tax set-aside card): enter one paycheck and choose weekly, every two weeks, twice a month, monthly, quarterly or yearly. It converts gross pay, withholding and retirement to yearly/monthly figures.
- **Other income list** (Pay tab): weddings, funerals, conference talks, guest preaching, contracts and royalties. Each item can be one-time or recurring, with a start month and a payment count. Totals feed side income, and a per-period table shows the estimated-tax set-aside and due dates.

## Hosting on Cloudflare Pages

The site is plain static files, so Cloudflare Pages serves the repo as-is (no build command, output directory `/`).
`_headers` adds the security headers GitHub Pages cannot (including `frame-ancestors 'none'`).
`config.js` → `homeUrl` names the app's current address; any copy at another address (the old GitHub Pages one) shows a banner offering to carry that browser's saved numbers over (`move.js`, via the link's #fragment, AI keys excluded).
The Supabase sign-in library is vendored in `vendor/` so no outside script runs on the page.
