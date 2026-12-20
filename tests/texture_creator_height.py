"""TC-02: Bedienung und Pixel der tatsächlich angezeigten Height-Vorschau."""

from io import BytesIO
from pathlib import Path

from PIL import Image

from texture_creator_source import run, sample


def ramp():
    image = Image.new("L", (5, 3))
    image.putdata([0, 64, 128, 192, 255] * 3)
    buf = BytesIO()
    image.save(buf, format="PNG")
    return dict(name="probe.png", mimeType="image/png", buffer=buf.getvalue())


def test_height(page):
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    canvas = page.locator("#heightCanvas")

    def ready():
        page.wait_for_selector('#heightStatus[data-kind="ready"]')
        assert canvas.is_visible()

    def rgba(y=0):
        ready()
        return canvas.evaluate("""(c, y) => {
            const ctx = c.getContext("2d");
            return [...ctx.getImageData(0, y, c.width, 1).data];
        }""", y)

    def read_row():
        pixels = rgba()
        assert pixels[::4] == pixels[1::4] == pixels[2::4]
        assert all(a == 255 for a in pixels[3::4])
        return pixels[::4]

    def change_drawer(state):
        page.tap("#drawerHandle")
        page.wait_for_selector(f'#drawer[data-state="{state}"]')

    page.set_input_files("#picker", ramp())
    page.wait_for_selector('#status[data-kind="ready"]')
    original = page.get_attribute("#frame img", "src")
    assert not canvas.is_visible()

    # Den ersten Worker-Start verzögern. Nur die letzte Änderung darf ankommen.
    pending = []
    page.route("**/height-worker.js*", lambda route: pending.append(route), times=1)
    with page.expect_request("**/height-worker.js*"):
        page.tap("#goHeight")
    page.wait_for_selector('#drawer[data-state="half"]')
    page.wait_for_selector('#heightStatus[data-kind="busy"]')
    page.locator("#contrast").press("Home")
    page.locator("#contrast").press("End")
    pending.pop().continue_()
    adjusted = read_row()
    assert adjusted[1] < 64 and adjusted[3] > 192, adjusted
    print("Latest contrast OK")

    change_drawer("full")
    page.tap("#resetHeight")
    neutral = [0, 64, 128, 192, 255]
    assert read_row() == neutral
    page.locator("#smoothing").press("ArrowRight")
    # Radius 1: außen wird der Randpixel wiederholt. Kein Überlauf zur Gegenseite.
    blurred = read_row()
    assert blurred == [21, 64, 128, 192, 234], blurred
    invert = page.get_by_text("Höhen umkehren", exact=True)
    invert.tap()
    assert read_row() == [255 - value for value in blurred]
    invert.tap()
    assert read_row() == blurred
    change_drawer("collapsed")
    assert read_row() == blurred
    change_drawer("half")
    page.tap("#toggleOriginal")
    assert page.is_visible("#frame img") and not canvas.is_visible()
    page.tap("#toggleOriginal")
    assert read_row() == blurred
    page.tap("#enlarge")
    page.wait_for_selector("dialog[open] canvas")
    page.tap("dialog button")
    page.wait_for_selector("#preview canvas")
    print("Ramp, edges, inversion and drawer OK")

    for width, height in [(320, 568), (844, 390), (402, 750)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        assert canvas.is_visible() and page.is_visible("#drawerHandle")

    page.tap("#sourceTab")
    assert page.get_attribute("#frame img", "src") == original
    page.dispatch_event("#picker", "cancel")
    page.tap("#heightTab")
    assert read_row() == blurred
    change_drawer("full")
    invert.tap()
    page.tap("#resetHeight")
    assert read_row() == neutral and not page.is_checked("#invert")
    page.locator("#contrast").press("Home")
    assert len(set(read_row())) == 1
    print("Original, cancel, back and reset OK")

    # Gleichnamiger, per EXIF gedrehter Ersatz: Nur die Vorschau ist kleiner.
    page.tap("#sourceTab")
    page.set_input_files("#picker", sample("probe.png", "JPEG", (2304, 1152), 6))
    page.wait_for_selector('#status[data-kind="ready"]')
    assert page.inner_text("#dimensions") == "1152 × 2304 px"
    page.tap("#goHeight")
    ready()
    assert page.input_value("#contrast") == "0"
    assert canvas.evaluate("c => [c.width, c.height]") == [1024, 2048]
    assert "1024 × 2048 px" in page.inner_text("#heightStatus")
    baseline = read_row()
    assert len(set(baseline)) == 1
    page.locator("#smoothing").press("End")
    assert read_row() == baseline
    print("Source replacement, EXIF, preview limit and uniform field OK")

    # Die farbige Holzillustration prüft Detailverlust und den Erhalt der Transparenz.
    page.tap("#sourceTab")
    oak = Path(__file__).resolve().parents[1] / "tools/texture-creator/oak.webp"
    page.set_input_files("#picker", oak)
    page.tap("#goHeight")
    with Image.open(oak) as image:
        y = image.height // 2
        pixels = rgba(y)
        assert pixels[::4] == pixels[1::4] == pixels[2::4]
        assert bytes(pixels[3::4]) == image.getchannel("A").crop((0, y, image.width, y + 1)).tobytes()
    page.locator("#smoothing").press("End")
    smoothed = rgba(y)
    assert pixels[3::4] == smoothed[3::4] and pixels[::4] != smoothed[::4]
    assert not errors, errors
    print("Wood WebP, grayscale and alpha OK")


if __name__ == "__main__":
    run(test_height)
