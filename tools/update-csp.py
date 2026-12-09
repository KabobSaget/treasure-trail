#!/usr/bin/env python3
"""Refresh each page's Content-Security-Policy after editing an inline <script>.

Every page lists the SHA-256 fingerprint of each inline <script>. If a script changes
and the policy isn't updated, the browser blocks it. Run from the repository root:

    python3 tools/update-csp.py

Add a new outside website to a page's policy below (usually connect-src) when needed.
"""
import base64, hashlib, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = "https://fonts.googleapis.com https://fonts.gstatic.com"
BASE = "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
API = "https://treasuretrail-api.pixelpeaktools.com"
POLICIES = {
    "index.html": f"default-src 'self'; script-src 'self' {{H}} https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob: https://tile.openstreetmap.org; connect-src 'self' {API} https://api.zippopotam.us https://nominatim.openstreetmap.org https://cdnjs.cloudflare.com {FONTS}; {BASE}",
    "contact.html": f"default-src 'self'; script-src 'self' {{H}} https://giscus.app; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://giscus.app; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' https://formsubmit.co https://giscus.app {FONTS}; frame-src https://giscus.app; {BASE}",
    "post.html": f"default-src 'self'; script-src 'self' {{H}} https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' {API} https://challenges.cloudflare.com {FONTS}; frame-src https://challenges.cloudflare.com; {BASE}",
    "manage.html": f"default-src 'self'; script-src 'self' {{H}}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self' {API}; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
    "privacy.html": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
}
META = re.compile(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n')

def main(check_only=False):
    stale = 0
    for name, policy in POLICIES.items():
        path = ROOT / name
        html = path.read_text(encoding="utf-8")
        body = META.sub("", html)
        hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode() + "'"
                  for m in re.finditer(r"<script>(.*?)</script>", body, re.S)]
        meta = '<meta http-equiv="Content-Security-Policy" content="' + policy.replace("{H}", " ".join(hashes)).replace("  ", " ") + '">\n'
        new = body.replace('<meta name="viewport"', meta + '<meta name="viewport"', 1)
        if new == html:
            print(f"up to date  {name}")
        else:
            stale += 1
            if not check_only:
                path.write_text(new, encoding="utf-8")
            print(f"{'needs update' if check_only else 'updated'}  {name}  ({len(hashes)} inline script(s))")
    return stale

if __name__ == "__main__":
    check = "--check" in sys.argv
    sys.exit(1 if main(check) and check else 0)
