// Opens one sample page per listing site, built the same way index.html builds them.
// Fails only when a page is gone (404/410) or a site can't be reached at all.
// Sites that block automated checks (401/403/429) are reported as warnings, not failures.
const city = 'Sacramento', st = 'CA', zip = '95814';
const slug = c => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const urls = {
  'EstateSales.NET (city + ZIP)': `https://www.estatesales.net/${st}/${city}/${zip}`,
  'EstateSales.NET (state)': `https://www.estatesales.net/${st}`,
  'Gsalr (city)': `https://gsalr.com/garage-sales-${slug(city)}-${st.toLowerCase()}.html`,
  'Gsalr (state)': `https://gsalr.com/site-map/us/${st.toLowerCase()}.html`,
  'Yard Sale Search (city)': `https://www.yardsalesearch.com/garage-sales-${slug(city)}-${st.toLowerCase()}.html`,
  'Yard Sale Search (state)': 'https://www.yardsalesearch.com/garage-sales-california.html',
  'Garage Sale Finder (city)': `https://garagesalefinder.com/yard-sales/${slug(city)}-${st.toLowerCase()}/`,
  'Craigslist directory': 'https://www.craigslist.org/about/sites',
  'NWS forecast': `https://forecast.weather.gov/zipcity.php?inputstring=${zip}`,
  'ZIP lookup API': `https://api.zippopotam.us/us/${zip}`,
  'CPSC recalls': 'https://www.cpsc.gov/Recalls',
  'NHTSA recalls': 'https://www.nhtsa.gov/recalls',
  'FTC consumer advice': 'https://consumer.ftc.gov/'
};
let failed = 0;
for (const [name, url] of Object.entries(urls)) {
  try {
    const r = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': 'TreasureTrail-LinkCheck/1.0 (+https://treasuretrail.pixelpeaktools.com)' }, signal: AbortSignal.timeout(20000) });
    if (r.status === 404 || r.status === 410) { failed++; console.log(`::error::${name}: ${r.status} ${url}`); }
    else if (r.status >= 400) console.log(`::warning::${name}: ${r.status} (site may block automated checks) ${url}`);
    else console.log(`ok   ${r.status} ${name}`);
  } catch (e) { failed++; console.log(`::error::${name}: ${e.message} ${url}`); }
}
if (failed) { console.log(`${failed} link(s) need attention.`); process.exit(1); }
console.log('All listing links look good.');
