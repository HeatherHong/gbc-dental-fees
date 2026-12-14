"""Update the exchange rates embedded in site/index.html.

1st choice: Korea Eximbank open API (매매기준율), needs EXIM_API_KEY.
Fallback  : open.er-api.com market rates (free, no key) when Eximbank returns
            nothing - e.g. it does not answer GitHub's overseas servers, a holiday,
            or the run happens before ~11:00 KST.
Run by GitHub Actions on weekdays.

Exit codes
  0  rates updated, or unchanged
  1  error (both sources failed, or rates look wrong) - index.html is left untouched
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
EXIM = "https://oapi.koreaexim.go.kr/site/program/financial/exchangeJSON"
MARKET = "https://open.er-api.com/v6/latest/KRW"
KST = timezone(timedelta(hours=9))
CODES = ("AUD", "USD", "EUR", "CNY", "JPY", "RUB", "VND", "MNT")
EXIM_CODES = ("AUD", "USD", "EUR", "CNY", "JPY")  # Eximbank does not quote RUB, VND or MNT
MARKET_ONLY = tuple(c for c in CODES if c not in EXIM_CODES)
# Eximbank code -> page code, and how many units the Eximbank rate is quoted for
EXIM_MAP = {"AUD": ("AUD", 1), "USD": ("USD", 1), "EUR": ("EUR", 1), "CNH": ("CNY", 1), "JPY(100)": ("JPY", 100)}
MAX_CHANGE = 0.08  # refuse to publish if any rate moved more than 8% since the last update
LINE_RE = re.compile(r"/\*RATES\*/const RATES=(\{.*?\});/\*END\*/")


def get(url, tries=3):
    """GET with cookies (Eximbank sets one and may redirect). Returns (status, text)."""
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    opener.addheaders = [("User-Agent", "Mozilla/5.0 (GBC fee page rate updater)")]
    last = None
    for attempt in range(tries):
        try:
            with opener.open(url, timeout=30) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except Exception as e:
            last = e
            time.sleep(5 * (attempt + 1))
    return None, f"request failed: {last}"


def from_exim(key, date):
    if os.environ.get("EXIM_MOCK"):
        status, text = 200, open(os.environ["EXIM_MOCK"], encoding="utf-8").read()
    else:
        if not key:
            print("Eximbank: EXIM_API_KEY is not set, skipping.")
            return None
        q = urllib.parse.urlencode({"authkey": key, "searchdate": date, "data": "AP01"})
        status, text = get(f"{EXIM}?{q}")
    preview = text.strip()[:160].replace("\n", " ")
    print(f"Eximbank: HTTP {status}, {len(text)} bytes: {preview!r}")
    try:
        items = json.loads(text) if text.strip() else []
    except ValueError:
        print("Eximbank: response is not JSON.")
        return None
    if items and str(items[0].get("result")) not in ("1", "None"):
        codes = {"2": "bad data code", "3": "bad auth key", "4": "daily request limit exceeded"}
        print("Eximbank: API error -", codes.get(str(items[0].get("result")), str(items[0])))
        return None
    out = {}
    for it in items:
        cu = it.get("cur_unit")
        if cu in EXIM_MAP:
            code, per = EXIM_MAP[cu]
            out[code] = round(float(str(it["deal_bas_r"]).replace(",", "")) / per, 6)
    if not all(c in out for c in EXIM_CODES):
        print(f"Eximbank: no usable rates for {date} (got {sorted(out) or 'nothing'}).")
        return None
    return out


def from_market():
    if os.environ.get("MARKET_MOCK"):
        status, text = 200, open(os.environ["MARKET_MOCK"], encoding="utf-8").read()
    else:
        status, text = get(MARKET)
    print(f"Market fallback: HTTP {status}, {len(text)} bytes")
    try:
        j = json.loads(text)
        if j.get("result") != "success":
            raise ValueError(j.get("error-type"))
        return {c: round(1 / j["rates"][c], 8) for c in CODES}
    except Exception as e:
        print("Market fallback failed:", e)
        return None


def main():
    now = datetime.now(KST)
    date = now.strftime("%Y%m%d")

    html = open(HTML, encoding="utf-8").read()
    m = LINE_RE.search(html)
    if not m:
        print("RATES line not found in site/index.html.")
        return 1
    old = json.loads(m.group(1))

    rates = from_exim(os.environ.get("EXIM_API_KEY", "").strip(), date)
    source = "Korea Eximbank reference rate"
    market = None
    if rates is None:
        rates = market = from_market()
        source = "Market reference rate (open.er-api.com)"
    if rates is None:
        print("Both sources failed. Not updating.")
        return 1
    for c in MARKET_ONLY:  # Eximbank does not quote these: take them from the market source
        if c in rates:
            continue
        market = market or from_market()
        if market and c in market:
            rates[c] = market[c]
            print(f"{c} taken from market fallback.")
        elif old.get(c):
            rates[c] = old[c]
            print(f"{c} unavailable today; keeping previous value.")
        else:
            print(f"{c} unavailable. Not updating.")
            return 1
    for c, v in rates.items():
        prev = old.get(c)
        if prev and abs(v - prev) / prev > MAX_CHANGE:
            print(f"{c} moved from {prev} to {v} (> {MAX_CHANGE:.0%}). Not updating; please check.")
            return 1

    new = {"date": now.strftime("%Y-%m-%d"), "source": source}
    new.update({c: rates[c] for c in CODES})
    line = "/*RATES*/const RATES=" + json.dumps(new, ensure_ascii=False, separators=(",", ":")) + ";/*END*/"
    if line == m.group(0):
        print("Rates unchanged.")
        return 0
    open(HTML, "w", encoding="utf-8").write(html[: m.start()] + line + html[m.end():])
    print("Updated:", line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
