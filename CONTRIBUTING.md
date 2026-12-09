# Contributing to Treasure Trail

Thanks for helping make Treasure Trail better! Bug reports, broken-link reports, ideas, wording fixes and code are all welcome, whatever your experience.

Treasure Trail is a [Pixel Peak Tools](https://github.com/KabobSaget) project. By taking part, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug:** something broken, confusing or hard to use. [Open a bug report](https://github.com/KabobSaget/treasure-trail/issues/new?template=bug_report.yml).
- **Report a listing link problem:** a listing-site button opens the wrong page, or your city or ZIP code isn't found. [Report a listing link problem](https://github.com/KabobSaget/treasure-trail/issues/new?template=listing_link.yml).
- **Suggest a feature:** an idea that would make sale day easier or more fun. [Suggest a feature](https://github.com/KabobSaget/treasure-trail/issues/new?template=feature_request.yml).
- **Improve the text:** clearer wording, typo fixes, or better tips in the app or the docs.
- **Write code:** fix an open issue or build an agreed feature.

Please search the [existing issues](https://github.com/KabobSaget/treasure-trail/issues) first, and add a comment or a 👍 to one that already describes your problem rather than opening a duplicate.

**Found a security problem?** Don't open a public issue. Follow [SECURITY.md](SECURITY.md) to report it privately.

**Spotted a scam or rule-breaking sale?** Use the 🚩 button on the listing. Please never post a seller's address or other personal details in an issue.

## How the project is put together

The website has no build step, no framework and no dependencies to install. Each page is a single HTML file with its scripts inside. Posted sales are stored by a small Cloudflare Worker.

| Path | What it is |
|---|---|
| `index.html` | The app: search, posted sales, listing-site links, My Sale Trail and the map, Fun Zone and tips |
| `post.html`, `manage.html` | Post a sale, and the seller page for removing one |
| `contact.html`, `privacy.html` | The contact page (message form and comments) and the privacy policy |
| `site.css` | Shared styles for the post, manage and privacy pages |
| `sw.js` | Service worker that makes the app installable and lets it open offline |
| `manifest.webmanifest`, `icons/`, `favicon.ico` | App name, colors and icons for installing on phones and computers |
| `worker/main.js`, `worker/schema.sql` | The Treasure Trail API (Cloudflare Worker) and its D1 database tables |
| `tools/update-csp.py` | Refreshes each page's security policy after you edit a script (see below) |
| `scripts/check-links.mjs` | The weekly check that every listing-site link still works |
| `docs/screenshots/` | Images used in the README and the app install screens |
| `CNAME` | The custom domain for GitHub Pages; please don't change it |

## Running Treasure Trail on your computer

You need [Git](https://git-scm.com/) and [Python 3](https://www.python.org/) (only for its built-in web server).

```sh
git clone https://github.com/KabobSaget/treasure-trail.git
cd treasure-trail
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser. Use the local web server rather than double-clicking `index.html`: the service worker, map and some data requests only work over `http://localhost` or `https://`.

A few parts only work fully on the live site at https://treasuretrail.pixelpeaktools.com:

- **Posted sales** load from the live API, which only accepts requests from the live site. Locally, you'll see "Posted sales couldn't load right now".
- **Posting a sale** needs the Cloudflare "I am human" check, which only runs on the live address.
- **The contact form and comments** only send and load on the live site.

Test those parts there after your change is published.

## Making a change

1. **Fork** the repository and create a branch with a short, descriptive name, such as `fix-map-pins` or `add-sort-by-distance`.
2. **Make your change.** Keep each pull request focused on one fix or feature.
3. **Refresh the security policy** if you edited anything inside a `<script>` tag (see below).
4. **Test it** with the checklist below.
5. **Open a pull request** and fill in the template.

### Important: refresh the security policy after editing a script

Each page has a Content-Security-Policy that lists the exact fingerprint (hash) of every inline `<script>`. If a script changes by even one character and the policy isn't updated, the browser blocks that script and the page stops working, often with no visible error.

After editing any `<script>` block, run:

```sh
python3 tools/update-csp.py
```

If your change makes a page talk to a new website, add that site to the page's policy in `tools/update-csp.py` (usually `connect-src`), then run the tool again. A check on every pull request fails if a policy is out of date.

### Changes to the API (`worker/`)

The API isn't deployed from GitHub automatically. If your pull request changes `worker/main.js` or `worker/schema.sql`, describe what changed so the maintainer can deploy it to Cloudflare, including any new database tables or settings. Never put keys, passwords or other secrets in the code. The API keeps them as Cloudflare secrets or creates them in its own database.

### Other things to keep in mind

- **Plain HTML, CSS and JavaScript only.** No frameworks, build tools or package installs.
- **No trackers, ads or analytics,** and no third-party scripts unless they're essential and discussed in an issue first.
- **Respect other sites' terms.** Treasure Trail links to listing sites instead of copying their listings, because their terms don't allow it. A new source of sales must be free, allow requests from browsers (CORS), and have terms that allow this use. Link to those terms in your pull request, and credit the source in the README and NOTICE.
- **Treat outside data as text, never as HTML.** That includes posted sales. Use `textContent`, or pass values through the `esc()` helper before adding them to HTML.
- **Privacy:** don't log, store or send personal information that the feature doesn't need. Update `privacy.html` if what the app collects changes.
- **Cached files:** if you change a file the service worker saves for offline use (the pages, `site.css`, the manifest or icons), increase `CACHE` in `sw.js` (for example from `treasure-trail-v2` to `treasure-trail-v3`) so installed apps pick up the change.
- **Family-friendly:** keep wording, pictures and emoji suitable for all ages.
- **Accessibility:** keep labels on every control, keyboard access, visible focus outlines, readable contrast, and tap targets at least 44 pixels tall. Respect the reduced-motion setting.
- **Writing style:** short, plain sentences in US English, sentence-case labels, and no jargon where an everyday word works.

### Testing checklist

Before opening a pull request, check that:

- [ ] Every page you changed loads with no errors in the browser's developer console (F12, then the **Console** tab).
- [ ] Searching a ZIP code (try 95814) finds the city, and the listing-site buttons open the right pages.
- [ ] My Sale Trail still works: the demo trail, adding a sale, map pins, directions, and Route all stops.
- [ ] Bingo, Budget Buddy and the checklist still work and remember their state after a reload.
- [ ] The layout looks right on a phone-sized window (about 360 pixels wide) and on a desktop, with no sideways scrolling.
- [ ] `python3 tools/update-csp.py --check` reports every page as up to date.
- [ ] Any new text reads clearly and has no typos.

## Commit messages and pull requests

- Write commit messages in the present tense that say what the change does, such as "Fix pin position on narrow screens".
- In the pull request, explain what changed and why, link the issue it fixes (for example `Fixes #12`), and add before-and-after screenshots for anything visual.
- The maintainer may ask for changes. That's a normal part of the process, not a judgment of your work.

## License

Treasure Trail is released under the [Apache License 2.0](LICENSE). By submitting a contribution, you agree that it is licensed under the same terms, as described in section 5 of the license, and that you have the right to submit it. Please don't include code, images or data copied from sources whose license doesn't allow this.

## Questions

Not sure where to start, or want to discuss an idea before working on it? Open a [feature request](https://github.com/KabobSaget/treasure-trail/issues/new?template=feature_request.yml) or use the [contact page](https://treasuretrail.pixelpeaktools.com/contact.html).
