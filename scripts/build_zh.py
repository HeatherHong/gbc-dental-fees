"""Build site/zh/index.html: a Chinese copy of the fee page that search engines can read.

Why: site/index.html is English in its source; the Chinese text only appears after
JavaScript runs and the visitor picks CNY. Baidu mostly reads the raw HTML, so it
sees English. This script opens the page in headless Chromium with CNY selected,
then saves the finished Chinese HTML as a static file.

The saved page still contains the normal script, so it keeps working the same way
for visitors (currency buttons, downloads, live rates).

Changes compared to site/index.html:
  - <html lang="zh-CN">, Chinese <title>, description, keywords and canonical URL
  - CNY is selected on load, and the JS no longer changes the <title>
  - Google Fonts removed (blocked in mainland China), system fonts only

Run by GitHub Actions before every publish (needs: pip install playwright;
python -m playwright install --with-deps chromium).
"""
import os
import re
import sys
import tempfile

from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "site", "index.html")
OUT = os.path.join(ROOT, "site", "zh", "index.html")

SITE = os.environ.get("SITE_URL", "https://gbc-dental-fees.shop").rstrip("/")
TITLE = "首尔江南GBC牙科价目表｜种植牙·牙贴面·美白·上颌窦提升费用"
DESC = ("GBC牙科（首尔江南新沙站）诊疗收费一览：种植牙（奥齿泰、士卓曼）、上颌窦提升、"
        "牙贴面、牙齿美白、牙冠、补牙等费用，以韩元标价并显示人民币参考金额，汇率每个工作日自动更新。")
KEYWORDS = "首尔牙科价格,江南种植牙费用,韩国种植牙多少钱,首尔牙贴面价格,韩国牙齿美白费用,GBC牙科"

SYSTEM_FONTS = ('system-ui,-apple-system,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",'
                '"Noto Sans CJK SC","Source Han Sans SC","Segoe UI",sans-serif')


def sub_once(pattern, repl, text, what):
    new, n = re.subn(pattern, repl, text, count=1)
    if n != 1:
        sys.exit(f"build_zh: could not find {what} in index.html - has the page changed?")
    return new


def make_source(html):
    """Edit the English source into the Chinese version (before rendering)."""
    h = html
    h = sub_once(r'<html lang="[^"]*">', '<html lang="zh-CN">', h, "<html lang>")
    head = (f"<title>{TITLE}</title>\n"
            f'<meta name="description" content="{DESC}">\n'
            f'<meta name="keywords" content="{KEYWORDS}">\n'
            f'<link rel="canonical" href="{SITE}/zh/">\n'
            f'<link rel="alternate" hreflang="zh-CN" href="{SITE}/zh/">\n'
            f'<link rel="alternate" hreflang="en" href="{SITE}/">\n'
            '<meta name="applicable-device" content="pc,mobile">\n'
            '<meta http-equiv="Cache-Control" content="no-transform">')
    h = sub_once(r"<title>.*?</title>", lambda m: head, h, "<title>")
    # Google Fonts: blocked in mainland China and slows the page down
    h = re.sub(r'<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>\n?', "", h)
    h = re.sub(r'<link href="https://fonts\.googleapis\.com/[^"]*" rel="stylesheet">\n?', "", h)
    # every font stack that starts with Inter -> system fonts
    h = re.sub(r"Inter,system-ui,-apple-system,[^;}]*", SYSTEM_FONTS, h)
    h = re.sub(r"Inter,(system-ui,)?sans-serif", SYSTEM_FONTS, h)
    h = h.replace("Inter,", "")
    # open with CNY (Chinese) whatever the visitor picked last time on the English page
    h = sub_once(r'cur="AUD"', 'cur="CNY"', h, 'cur="AUD"')
    h = sub_once(r'try\{const s=localStorage\.getItem\("gbc-cur"\);[^\n]*\n', "", h, "saved-currency line")
    # keep the Chinese SEO title instead of letting the script replace it
    h = sub_once(r'document\.title="GBC · "\+T\.title;', "", h, "document.title line")
    return h


def render(html):
    """Open the page with CNY selected and return the finished HTML."""
    with tempfile.TemporaryDirectory() as tmp:
        path = os.path.join(tmp, "index.html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(locale="zh-CN")
            # no network: keep the official rate written in the file, not a live one
            page.route("http*://**", lambda route: route.abort())
            page.goto("file://" + path)
            page.wait_for_function(
                "document.querySelectorAll('#list section').length > 0 && document.documentElement.lang === 'zh-CN'")
            out = page.evaluate("'<!DOCTYPE html>\\n' + document.documentElement.outerHTML")
            browser.close()
    return out


def main():
    with open(SRC, encoding="utf-8") as f:
        src = f.read()
    out = render(make_source(src))
    if "种植" not in out or 'lang="zh-CN"' not in out:
        sys.exit("build_zh: rendered page has no Chinese text - not writing it")
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"build_zh: wrote {os.path.relpath(OUT, ROOT)} ({len(out):,} bytes)")


if __name__ == "__main__":
    main()
