<p align="center">
  <img src="icons/icon-192.png" width="96" height="96" alt="Treasure Trail app icon">
</p>

<h1 align="center">Treasure Trail</h1>

<p align="center">
  <strong>Find estate sales and garage sales near you, then plan a fun day of treasure hunting.</strong><br>
  Search by ZIP code or city and state, map your stops, get directions, and keep the whole family busy.
</p>

<p align="center">
  <a href="https://treasuretrail.pixelpeaktools.com/"><strong>Open Treasure Trail</strong></a> ·
  <a href="https://treasuretrail.pixelpeaktools.com/contact.html">Contact</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg" alt="License: Apache 2.0"></a>
</p>

![Treasure Trail on a desktop computer: the sale search form beside an illustrated garage sale with shoppers, a seller and price tags](docs/screenshots/01-desktop-home.png)

## Why Treasure Trail

Estate sales and garage sales are listed on lots of different websites, and planning a Saturday morning around them usually means juggling tabs, addresses and a crumpled list. Treasure Trail puts it all in one friendly place.

- **Live sales posted right here.** Hosts post their sales free on Treasure Trail, and shoppers see them instantly on the map and in search, sorted by date and distance.
- **One search, every major listing site.** Enter a ZIP code or a city and state, and Treasure Trail also opens the right page on each trusted listing site for your area.
- **A trail you can drive.** Save the sales you like, see them on a map, and get directions or one route with every stop.
- **Fun for the family.** A treasure-hunt bingo card for kids, a budget tracker for grown-ups, and a packing checklist.
- **Private.** There's no account or sign-up. Your trail, budget and checklist stay in your own browser.

## What it can do

| | |
|---|---|
| **Posted on Treasure Trail** | Live list and map pins of sales posted within 10, 25 or 50 miles, with one-tap "Add to my trail", directions, shareable links and reporting |
| **Post a sale** | Free, no account: name, address, dates (up to 7 days), hours, top items and description. Removed automatically after the sale ends |
| **Seller link** | Each host gets a private link to check or remove their sale early |
| **Find sales** | Opens your area's listings on EstateSales.NET, Gsalr, Yard Sale Search, Garage Sale Finder and Craigslist, with the best match first for estate or garage sales |
| **Use my location** | Fills in your ZIP code, city and state from your device's location (with your permission) |
| **My Sale Trail** | Save sales with the address, date, hours, must-see items and listing link |
| **Interactive map** | Pins every saved sale on an OpenStreetMap map |
| **Directions** | Google Maps or Apple Maps directions for each sale, or one Google Maps route with up to 10 stops |
| **Shortest route** | Reorders your stops so you drive less |
| **Countdowns and calendar** | Shows "Opens in 2 h" or "Open now", and adds any sale to Google Calendar |
| **Treasure Hunt Bingo** | A fresh 5×5 card of things to spot at sales, with confetti for a bingo |
| **Budget Buddy** | Set a budget, log your finds and see what's left |
| **Sale-day checklist** | Cash, bags, a tape measure and more, remembered between visits |
| **Sale-day forecast** | Links to the National Weather Service forecast for your ZIP code |
| **Tips** | Haggling, estate sale etiquette, safety and recall checks, and hosting your own sale |

## Screenshots

### Listings for your area
Each button opens that site's live listings for the ZIP code or city you searched.

![Search results for Sacramento, California, showing a card for each listing site with an "Open listings" button](docs/screenshots/02-desktop-results.png)

### Your sale trail
Saved sales show opening times, countdowns and one-tap directions. (This is the built-in demo trail.)

<img src="docs/screenshots/03-desktop-trail.png" width="62%" alt="The My Sale Trail list with three demo sales, each with Google Maps, Apple Maps and Calendar buttons">

### Fun Zone

![Treasure Hunt Bingo, Budget Buddy and the sale-day checklist](docs/screenshots/05-desktop-fun-zone.png)

### Phone

<img src="docs/screenshots/04-phone.png" width="30%" alt="Treasure Trail on a phone, with the illustrated garage sale above the search form">

## Install it as an app

Treasure Trail is a Progressive Web App, so it installs straight from the website. No app store is needed.

| Device | How to install |
|---|---|
| **Android** (Chrome) | Open the site, tap **⋮**, then choose **Install app** |
| **iPhone and iPad** (Safari) | Open the site, tap the **Share** button, then choose **Add to Home Screen** |
| **Windows, macOS, Linux, ChromeOS** (Chrome or Edge) | Click the install icon at the right end of the address bar |

## Where the information comes from

Sales marked **Posted on Treasure Trail** are shared by their hosts through the app's own free posting form. For other listing sites, Treasure Trail links to each site's own pages and doesn't copy, store or sell their listings, because their terms don't allow it. Always confirm dates, hours and addresses before you go.

| Source | Used for |
|---|---|
| [EstateSales.NET](https://www.estatesales.net/) | Estate sale listings |
| [Gsalr](https://gsalr.com/) | Garage and yard sale listings |
| [Yard Sale Search](https://www.yardsalesearch.com/) | Yard, garage, moving and estate sale listings |
| [Garage Sale Finder](https://garagesalefinder.com/) | Yard sale listings |
| [Craigslist](https://www.craigslist.org/about/sites) | Local "garage & moving sales" classifieds |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | Map tiles, and address-to-map-pin lookups through [Nominatim](https://operations.osmfoundation.org/policies/nominatim/) |
| [Zippopotam.us](https://www.zippopotam.us/) | Turning a ZIP code into a city and state |
| [National Weather Service](https://www.weather.gov/) | Sale-day forecasts |
| [CPSC](https://www.cpsc.gov/Recalls), [NHTSA](https://www.nhtsa.gov/recalls), [FTC](https://consumer.ftc.gov/) | Recall checks and scam advice in the Tips section |

A [weekly check](.github/workflows/check-links.yml) opens a sample page from every listing site, so a changed web address is caught quickly.

## Questions and feedback

Use the [contact page](https://treasuretrail.pixelpeaktools.com/contact.html) to send a private message or leave a public comment, or email [treasuretrail@pixelpeaktools.com](mailto:treasuretrail@pixelpeaktools.com). Found a bug or a broken listing link? [Open an issue](https://github.com/KabobSaget/treasure-trail/issues/new/choose). To report a security problem, see [SECURITY.md](SECURITY.md). Everyone taking part is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Contributing

Ideas, fixes and wording improvements are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to run Treasure Trail on your computer, the one rule that keeps pages working (refresh the security policy after editing a script), and how to open a pull request.

## Project files

| Path | What it is |
|---|---|
| `index.html` | The whole app: one self-contained page |
| `contact.html` | Contact page: private message form and public comments |
| `post.html`, `manage.html` | Post a sale, and the seller page for removing one |
| `privacy.html` | What the app collects and how long it's kept |
| `site.css` | Shared styles for the smaller pages |
| `worker/` | The Treasure Trail API: a Cloudflare Worker (`main.js`) and its D1 database tables (`schema.sql`) |
| `icons/`, `favicon.ico` | App icons for browsers, Android, iOS and desktop, plus the link-preview image |
| `manifest.webmanifest`, `sw.js` | What makes the site installable and work offline |
| `scripts/check-links.mjs` | The weekly listing-link check |
| `tools/update-csp.py` | Refreshes each page's security policy after a script changes |
| `.github/ISSUE_TEMPLATE/`, `.github/pull_request_template.md` | Forms for bug reports, listing link problems, feature ideas and pull requests |
| `.github/workflows/` | Checks that run on GitHub: listing links (weekly) and security policies (every change) |
| `.github/dependabot.yml` | Keeps the GitHub Actions used by this repository up to date |
| `docs/screenshots/` | The pictures in this README |

The app is a static site hosted on GitHub Pages. Posted sales are stored by the Treasure Trail API at `treasuretrail-api.pixelpeaktools.com`, a Cloudflare Worker with a D1 database. It checks posts with Cloudflare Turnstile, limits each visitor to 3 posts a day, emails the owner about each new post and report (with a one-click hide link), hides a listing after 3 reports, and deletes sales two days after they end.

## Built with

[Leaflet](https://leafletjs.com/) for the map, [Cloudflare Workers, D1 and Turnstile](https://developers.cloudflare.com/) for posted sales, [OpenStreetMap](https://www.openstreetmap.org/) map data, and the [Fredoka](https://fonts.google.com/specimen/Fredoka) and [Nunito](https://fonts.google.com/specimen/Nunito) fonts.

## License

Treasure Trail is open source under the [Apache License 2.0](LICENSE). You're free to use, change and share it, including commercially, as long as you keep the copyright and license notices. See [NOTICE](NOTICE) for credits to the map, data services and fonts the app uses, each of which has its own terms.

---

<p align="center">A <a href="https://github.com/KabobSaget"><b>Pixel Peak Tools</b></a> project</p>
