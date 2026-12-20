"""Lokaler Browsertest des Quellenimports ohne echte Kamera oder externe Dienste."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from threading import Thread
import os

from PIL import Image
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def sample(name, fmt, size, rotation=1):
    image = Image.new("RGB", size, "#D67728")
    exif = image.getexif()
    exif[274] = rotation
    buf = BytesIO()
    image.save(buf, format=fmt, exif=exif)
    return dict(name=name, mimeType=Image.MIME[fmt], buffer=buf.getvalue())


def test_source(page):
    page.set_default_timeout(5000)
    png = sample("eiche.png", "PNG", (2048, 2048))
    photo = sample("IMG_01.JPG", "JPEG", (180, 90), 6)
    # Gleicher Dateiname, andere Pixel und kein verlässlicher MIME-Typ.
    webp = sample("eiche.png", "WEBP", (92, 48))
    webp["mimeType"] = "application/octet-stream"

    def check(name, size):
        page.wait_for_selector('#status[data-kind="ready"]')
        assert page.inner_text("#filename") == name
        assert page.inner_text("#dimensions") == size, page.inner_text("#dimensions")
        assert page.is_visible("#preview img") and not page.is_visible("#intro")
        assert page.is_enabled("#heightTab") and page.is_visible("#goHeight")
        assert page.locator("nav button:disabled").count() == 2

    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    assert not page.is_visible("#result")
    assert page.is_disabled("#heightTab")
    for width, height in [(320,568), (402,750), (568,320), (667,320), (844,390), (1440,900)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.evaluate("""() => {
            const m=document.querySelector('main');
            return m.scrollHeight === m.clientHeight && m.scrollWidth === m.clientWidth;
        }"""), (width, height)
    page.set_viewport_size(dict(width=402,height=750))
    print("Start OK")
    assert page.get_attribute("#capture", "capture") == "environment"
    for button, f, size in [("#picker",png,"2048 × 2048 px"), ("#capture",photo,"90 × 180 px"), ("#picker",photo,"90 × 180 px"), ("#picker",webp,"92 × 48 px")]:
        with page.expect_file_chooser() as fc:
            page.tap(button)
        fc.value.set_files(f)
        check(f["name"],size)
        page.tap("#enlarge")
        page.wait_for_selector("dialog[open] img")
        page.tap("dialog button")
        page.wait_for_selector("#preview img")
    print("Imports, EXIF, dialog OK")
    for inp in ["#picker","#capture"]:
        page.dispatch_event(inp,'cancel')
        page.set_input_files(inp,[])
        check("eiche.png", "92 × 48 px")
    for data, text in [(b"", "leer"), (b"not an image", "Bildformat"), (png["buffer"][:24], "öffnen")]:
        page.set_input_files("#picker",dict(png,buffer=data))
        page.wait_for_selector('#status[data-kind="error"]')
        assert text in page.inner_text("#status")
        assert not page.is_visible("#result") and not page.locator("#frame img").count()
        assert page.is_disabled("#heightTab")
    page.set_input_files("#picker",png)
    check("eiche.png","2048 × 2048 px")
    print("Cancel, empty, unsupported, corrupt, retry OK")
    # Den alten Decoder erst nach dem Import der zweiten Datei beenden.
    for fail in [False, True]:
        page.evaluate("""fail => {
            const original = HTMLImageElement.prototype.decode;
            HTMLImageElement.prototype.decode = function() {
                HTMLImageElement.prototype.decode = original;
                return new Promise((resolve,reject) => window.finish = fail ? reject : resolve);
            }
        }""",fail)
        page.set_input_files("#picker",png)
        page.wait_for_function("() => !!window.finish")
        assert page.is_visible('#status[data-kind="busy"]') and not page.is_visible("#result")
        assert page.is_disabled("#heightTab")
        page.set_input_files("#picker",webp)
        check("eiche.png","92 × 48 px")
        page.evaluate("() => {window.finish(); delete window.finish}")
        check("eiche.png","92 × 48 px")
    print("Same name race OK")
    page.locator("header a").click()
    for view in ("industry","game","film","all"):
        page.locator(f'button[data-view="{view}"]:visible').first.click()
        card = page.locator('[data-tool="texture-creator"]')
        assert card.count() == int(view!="industry")
        if view == "all":
            assert page.locator("[data-tool]").count() == 14
            card.locator("a").click()
            page.wait_for_selector("#picker",state="attached")
        else:
            page.locator(".brand").click()
    assert not errors, errors
    print("Hub OK")


def run(test):
    root = Path(__file__).resolve().parents[1]
    handler = partial(Handler, directory=str(root))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("TC_CHROMIUM"))
        try:
            print("Chromium", browser.version)
            page = browser.new_page(viewport={"width": 402, "height": 750}, is_mobile=True, has_touch=True)
            page.goto(f"http://127.0.0.1:{server.server_port}/tools/texture-creator/?v=tc-03")
            test(page)
        finally:
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run(test_source)
