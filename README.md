# Youssef Allam — portfolio site

Static site: no build step, no framework, no dependencies. Open `index.html` in a browser.

```
index.html    the page (English text lives here as the default)
style.css     all styling, dark theme, responsive, RTL-aware
i18n.js       every string in English and Arabic
app.js        background field, typed intro, counters, filter, language switch
img/          real screenshots (see below)
```

## Language
English is the default. The `EN / عربي` buttons in the header switch to Arabic and
set `dir="rtl"`. The choice is remembered in `localStorage`; `index.html?lang=ar`
opens the Arabic version directly.

## Editing content
- Text: `i18n.js`, one object per language. Keys match `data-i18n` attributes in `index.html`.
- GPA: the stat tile in `index.html` (`<b data-count="3.59" data-dec="2">`) and the
  grade text inside the College Management screenshot. It appears nowhere else.
- Project cards: each `<article class="card">` in `index.html`, in `#grid`.
- Timeline: the `<ol class="flow">` list.

## Images
| file | where it came from |
| --- | --- |
| `img/floosy-home.png` | screenshot from Youssef's own phone build (home screen) |
| `img/floosy-login.png` | screenshot from Youssef's phone build (login screen) |
| `img/floosy-settings.png` | screenshot from Youssef's phone build (settings; shows his photo, used at his request) |
| `img/floosy-splash.png` | screenshot from Youssef's phone build (splash screen) |
| `img/college-grades.png` | screenshot of the College Management System (grades) |
| `img/college-courses.png` | screenshot of the College Management System (courses) |
| `img/college-login.png` | screenshot of the College Management System (login) |
| `img/coursera-erd.png` | the ER diagram from the coursera-db repo |
| `img/db_tables.png` | the table list, cropped from a pgAdmin capture of the coursera-db repo |
| `img/db_catalog.png` | the catalog/views query, cropped from the same pgAdmin capture |
| `img/bakery-home.png` | screenshot of the Bakery House home page |
| `img/bakery-welcome.png` | screenshot of the Bakery House welcome section |
| `img/bakery-contact.png` | screenshot of the Bakery House location and contact form |
| `img/stat_corr.png` | correlation heatmap, captured from the statistical-analysis-project repo |
| `img/stat_ml.png` | actual vs predicted plot, captured from the same repo |
| `img/stat-cover.png` | drawn chart cover for the statistical project card (drawn for this site, not data) |
| `img/cert-flutter.png` | RoboTech FCIS ASU certificate, Mobile Development using Flutter Summer Training '26 (cropped from Youssef's photo) |
| `img/cert-besstask.png` | RoboTech FCIS ASU certificate, Best Task award (photo of the print: perspective-corrected to a true rectangle, paper white-balanced to neutral, light denoise + mild sharpen; no content altered) |
| `img/cert-frontend.png` | I Club / FCIS Student Union Web Team certificate, third place in the Front-End Competition (cropped from Youssef's image) |

Each project card opens a detail dialog with a gallery: a large stage, 74px
thumbnails and a "1 / N" counter. Floosy has four screens, College three, Bakery
three, Coursera DB three (ER diagram, tables, catalog) and the statistical project
three (cover, correlation heatmap, model plot).

## Not included
No personal photo, no phone number, no testimonials, no invented metrics or dates,
no demo links, no exam or English-test scores.

## Blocks added in the 10:20pm round

- **Project detail view** now opens with a metadata panel (State, My part, Team, When,
  Built with) and a numbered "How it works" rail under the feature list.
  `My part` is filled for all five projects from Youssef's own description: a
  contributor on the team, sometimes gathering what was needed, sometimes writing and
  testing code, with no leadership claim. The strings are `part.*` in `i18n.js`.
  `Team` has no real number yet, so the row stays hidden; fill `team` in the
  `PROJECTS` table in `app.js` when a size is known.
- **Skills** is now "# Programming Languages": six cards (Python, C++, Dart, Java,
  JavaScript, SQL) with a one-line use and project chips. A chip opens that project's
  detail view.
- **Certificates** is a stacked viewer of real certificate images with arrows and a
  caption under it (title + issuer in both languages). Three certificates are in it:
  the RoboTech Flutter training, the RoboTech Best Task award and the I Club third
  place in the Front-End Competition. Tapping the certificate opens it full size.
  Each card carries `data-t` / `data-s` keys for its caption; adding a fourth
  `.ccard` with an image and those two keys is all it takes.
- **About** has a full-width Download CV button (inert, shows a "soon" note) and an
  Education card.
- **Contact** is a card: the address copies on tap, with Send an email / LinkedIn / GitHub.
- **GitHub activity** under the project cards: heatmap, four stat tiles, language bar.
  Data is real and comes from `data/gh.js`, generated from the public GitHub API for
  `joe-dev-07` (repos, per-repo languages, commit lists). Regenerate it the same way;
  never type numbers into it by hand.

No "Quiz" item exists anywhere in this site; that item belongs to the reference site only.
