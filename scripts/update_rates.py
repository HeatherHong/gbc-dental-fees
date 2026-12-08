"""Update the exchange rates embedded in site/index.html.

Source: Korea Eximbank open API (매매기준율 / reference rate).
Run by GitHub Actions on weekdays. Needs the EXIM_API_KEY environment variable.

Exit codes
  0  rates updated, or nothing to do (weekend, holiday, not published yet)
  1  error (no key, API failure, rates look wrong) - index.html is left untouched
"""
import http.cookiejar
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

HTML = os.path.join(os.path.dirname(__file__), "..", "site", "index.html")
API = "https://oapi.koreaexim.go.kr/site/program/financial/exchangeJSON"
KST = timezone(timedelta(hours=9))
# API currency code -> code used on the page, and how many units the API rate is for
WANT = {"AUD": ("AUD", 1), "USD": ("USD", 1), "EUR": ("EUR", 1), "CNH": ("CNY", 1), "JPY(100)": ("JPY", 100)}
MAX_CHANGE = 0.08  # refuse to publish if any rate moved more than 8% since the last update
LINE_RE = re.compile(r"/\*RATES\*/const RATES=(\{.*?\});/\*END\*/")


def fetch(key, date):
    """Return the API's list for one date. The API sets a cookie and may redirect, so keep cookies."""
    q = urllib.parse.urlencode({"authkey": key, "searchdate": date, "data": "AP01"})
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    opener.addheaders = [("User-Agent", "Mozilla/5.0 (GBC fee page rate updater)")]
    last = None
    for attempt in range(4):
        try:
            with opener.open(f"{API}?{q}", timeout=30) as r:
                return json.loads(r.read().decode("utf-8") or "[]")
        except Exception as e:  # network hiccups are common with this API
            last = e
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"API request failed: {last}")


def parse(items):
    """Turn the API list into {"AUD": 862.44, ..., "JPY": 8.1929} (KRW per 1 unit)."""
    if items and isinstance(items, list) and str(items[0].get("result")) not in ("1", "None"):
        codes = {"2": "bad data code", "3": "bad auth key", "4": "daily request limit exceeded"}
        raise RuntimeError("API error: " + codes.get(str(items[0].get("result")), str(items[0])))
    out = {}
    for it in items or []:
        cu = it.get("cur_unit")
        if cu in WANT:
            code, per = WANT[cu]
            out[code] = round(float(str(it["deal_bas_r"]).replace(",", "")) / per, 6)
    return out


def main():
    key = os.environ.get("EXIM_API_KEY", "").strip()
    if not key and not os.environ.get("EXIM_MOCK"):
        print("EXIM_API_KEY is not set (Settings > Secrets and variables > Actions).")
        return 1

    today = datetime.now(KST).strftime("%Y%m%d")
    if os.environ.get("EXIM_MOCK"):  # local testing: path to a saved API response
        items = json.load(open(os.environ["EXIM_MOCK"], encoding="utf-8"))
    else:
        items = fetch(key, today)
    rates = parse(items)

    if not rates:
        print(f"No rates for {today} yet (weekend, holiday, or before ~11:00 KST). Nothing to do.")
        return 0
    missing = [c for c, _ in WANT.values() if c not in rates]
    if missing:
        print(f"Missing currencies in API response: {missing}. Not updating.")
        return 1

    html = open(HTML, encoding="utf-8").read()
    m = LINE_RE.search(html)
    if not m:
        print("RATES line not found in site/index.html.")
        return 1
    old = json.loads(m.group(1))

    for c, v in rates.items():
        prev = old.get(c)
        if prev and abs(v - prev) / prev > MAX_CHANGE:
            print(f"{c} moved from {prev} to {v} (> {MAX_CHANGE:.0%}). Not updating; please check.")
            return 1

    new = {"date": f"{today[:4]}-{today[4:6]}-{today[6:]}", "source": "Korea Eximbank reference rate"}
    new.update({c: rates[c] for c in ("AUD", "USD", "EUR", "CNY", "JPY")})
    line = "/*RATES*/const RATES=" + json.dumps(new, ensure_ascii=False, separators=(",", ":")) + ";/*END*/"
    if line == m.group(0):
        print("Rates unchanged.")
        return 0
    open(HTML, "w", encoding="utf-8").write(html[: m.start()] + line + html[m.end():])
    print("Updated:", line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
