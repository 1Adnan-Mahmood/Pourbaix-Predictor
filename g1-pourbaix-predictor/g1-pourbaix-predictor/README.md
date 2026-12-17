# CorroMap: Pourbaix explorer for corrosion, alloys and extraction

MME-429(L) Open-Ended Lab, Group 1. Reference version.

A web app that predicts whether copper or iron corrodes, passivates or stays immune at a given pH and potential (25 °C, pure water), gives protection advice, and checks itself against the Nernst equation.

- **App:** `app/index.html` (HTML + JavaScript + Plotly, runs fully in the browser, no server)
- **Thermodynamics:** `app/pourbaix-core.js` (same method as the analysis script)
- **Analysis:** `notebooks/stage1_pourbaix.py` computes the diagrams, the Nernst check and the figure
- **Data:** `data/clean/species_thermo.csv` (Gibbs energies with source); `data/clean/nernst_check.csv` and `figures/pourbaix_cu_fe.png` are written by the analysis script
- **Exp. 7 template:** `data/raw/ocp_exp7_template.csv` (fill in, then upload it in the app)
- **Data dictionary:** `data/data_dictionary.md`

## App features (CorroMap)
- One screen. A header with a progress bar (Metal, Place, Potential, Result) shows what is done and what still needs a value.
- Three steps: pick the metal (Fe, Cu, Al, Zn, Ni, Cr, Mg), pick where it is (tap water, seawater, soil, concrete, acid rain, strong acid, caustic cleaner, or a custom pH), and optionally add a measured potential. One answer (immune, protective film or corrosion) with the Pourbaix diagram; without a potential, the app shows what the environment can do.
- When a film forms, a "Will the film protect?" card gives the Pilling–Bedworth ratio, with the full explanation and calculation in its info popup.
- "Go further" shows only the tools related to the chosen metal (protection, galvanic couple, corrosion rate, stainless steel, brass, anodes); each opens as a popup. Extraction tools (leaching, precipitation, cementation, electrowinning, solubility) are one line of links. Exp. 7 lab data upload is linked from step 3.
- Examples with sources, "Why? Show the working", "Compare all metals", Advanced settings, Sources and Hand calculations popups.


## Diagram overlays
Under the diagram, "Add to the diagram" can draw:
- the water stability lines (on by default)
- iso-concentration boundaries at 10⁻², 10⁻⁴ and 10⁻⁸ M, as in the Pourbaix Atlas
- boundaries at 80 °C (Cu and Fe only)
- the cathodic protection window for steel (−0.85, −0.95 and −1.10 V vs CSE)
- measured seawater corrosion potentials of all seven metals (ASTM G82) at pH 8.1
- the hydrogen zone
- a right-hand potential axis vs SCE, Ag/AgCl or CSE
- a second metal

The ⓘ next to "Add to the diagram" explains each overlay, with sources. The Pilling–Bedworth card is always shown: for the film that forms, or for the film the metal would form.

## Visitor counter, visit alerts and admin page
These only work on the Vercel deployment. The artifact preview and opening the HTML file directly simply hide the counter.

1. **Storage (free):** Vercel project → Storage → Create Database → **Upstash for Redis** (free plan) → connect it to this project. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` to the project (`UPSTASH_REDIS_REST_URL`/`_TOKEN` also work).
2. **Admin key:** Settings → Environment Variables → add `ADMIN_KEY` = a long password only you know.
3. **Phone alert on every visit (optional, Telegram):** in Telegram, message `@BotFather`, send `/newbot` and copy the token. Send any message to your new bot, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id`. Add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in Vercel.
4. **Vercel Web Analytics (optional):** Project → Analytics → Enable. It gives page views, countries, devices and referrers; the app loads its script automatically.
5. Redeploy.

What you get:
- An eye button in the header with the total visits (hover: number of different people).
- A small, skippable card asking "Who's using CorroMap?". Names are only known if the visitor types one; a website cannot read anyone's name by itself.
- `/app/admin.html`: enter your `ADMIN_KEY` to see every visit (time in Pakistan, name if given, approximate city/country from Vercel, device, where they came from), with a filter and CSV download.
- No IP addresses are stored. A visit is counted once per browser session. The last 5,000 events are kept.

## Suggestions box → Google Sheet
At the bottom of the app is a "Suggest an idea or report a problem" box (closed by default; type, optional name, text up to 1000 characters). Each suggestion becomes a new row in your Google Sheet, together with what the visitor was looking at (metal, place, pH).

1. Create a Google Sheet, open Extensions → Apps Script, and paste `google-sheet/suggestions.gs`. Change `SECRET` in it.
2. Deploy → New deployment → Web app, Execute as **Me**, Who has access **Anyone**. Copy the `/exec` URL.
3. In Vercel add `SHEET_WEBHOOK_URL` (that URL) and `SHEET_SECRET` (the same secret), then redeploy.

If Upstash Redis is connected, a backup copy is kept and suggestions also appear on `/app/admin.html`. With Telegram set up, you get each suggestion on your phone. Each browser can send at most 10 per hour.

Files: `api/suggest.js`, `google-sheet/suggestions.gs`, `api/visit.js` (count and log), `api/visitors.js` (admin data, needs the key), `api/_store.js` (Redis helper), `app/admin.html`.

## Method
For every pH and potential, the free energy to form each species from the metal and water is computed per metal atom; the species with the lowest free energy is the stable one. Dissolved ions at 10⁻⁶ M (or 10⁻⁴ M). Water lines: E = 1.229 − 0.0592 pH and E = −0.0592 pH (V vs SHE).

## Run locally
Open `app/index.html` in a browser (needs internet once, for Plotly). For the analysis: `python notebooks/stage1_pourbaix.py` (needs numpy, pandas, matplotlib).

## Deploy on Vercel
1. Push this folder to a GitHub repository.
2. On vercel.com: Add New → Project → import the repository.
3. Framework preset: **Other**. Leave build command and output directory empty. Deploy.
4. The site opens at `https://<project>.vercel.app/` and goes straight to the app (`/app/`).

## Limitations
Thermodynamics only (no corrosion rates); pure water, no chloride or complexing agents; above 25 °C approximate (constant ΔH and ΔS; species without entropy data held at 25 °C values). Preset potentials are typical values from the cited standards.

## Author
Developed by Adnan Mahmood. Portfolio: https://adnan-portfolio-mgtc1f4kv-adnan-mahmoods-projects.vercel.app/

## Sources
- D. D. Wagman et al., "The NBS tables of chemical thermodynamic properties," *J. Phys. Chem. Ref. Data* 11, Suppl. 2, 1982.
- M. Pourbaix, *Atlas of Electrochemical Equilibria in Aqueous Solutions*, NACE, 1974.
- D. A. Jones, *Principles and Prevention of Corrosion*, 2nd ed., Prentice Hall, 1996.
Updated 17 Dec_
