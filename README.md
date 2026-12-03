# Kabaddi Men's League – Team Registration

Registration site for a single category, the **Men's League**, built with HTML, CSS, JavaScript, jQuery and PHP.
Royal blue and light cream theme, with the logo built entirely in HTML/CSS.

## Features
- Squad entry: 7 starters + up to 3 substitutes (name, playing position, unique jersey number 1–99)
- Client-side (jQuery) and server-side (PHP) validation, including duplicate jersey checks
- Error summary and toast on problems, "You're Registered!" pop-up on success
- Printable registration pass with a reference number (`MEN-YYMMDD-XXXXXX`)
- Works with or without PHP: if `process.php` is not available (e.g. GitHub Pages), the page runs the same checks in the browser

## Files
| File | Purpose |
|------|---------|
| `index.html` | Page markup and the CSS/HTML logo |
| `style.css` | Theme (variables at the top) and logo styles |
| `script.js` | Validation, submit, pass rendering |
| `process.php` | Server-side validation and JSON response |
| `Dockerfile` | PHP 8.2 + Apache image for cloud hosting |
| `assets/` | Standalone black and white SVG logos |
| `.github/workflows/pages.yml` | Auto-deploys to GitHub Pages on push to `main` |

## Run on GitHub Pages (no PHP)
1. Create a repository on GitHub and push these files to the `main` branch.
2. In the repo go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push (or run the workflow from the **Actions** tab). The site goes live at `https://<your-username>.github.io/<repo-name>/`.

GitHub Pages is static, so entries are validated in the browser and not stored.

## Run locally with PHP
```bash
php -S localhost:8000
```
Open http://localhost:8000

## Deploy with PHP (Render, Railway, Fly.io)
Use the included `Dockerfile` (on Render: **New → Web Service → Runtime: Docker**).

## Customise
- Prize pool and entry fee: edit the featured card in `index.html`.
- Colours: edit the variables at the top of `style.css` (`--green` is the royal blue, `--chalk` the cream).
- Submissions are not stored. Add a database or email step in `process.php` to keep them.
