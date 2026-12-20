"""TC-04: sichtbare Trennlinie, deckungsgleicher Vergleich und echte 3×3-Wiederholung."""

from base64 import b64decode
from io import BytesIO

from PIL import Image

from texture_creator_source import run, sample


def fixture():
    # Vier ungleiche Farben: gedrehte, gespiegelte oder geglättete Nähte fallen auf.
    image = Image.new("RGB", (96, 60), "#fcbe20")
    image.paste("#082c8c", (48, 0, 96, 30))
    image.paste("#c42715", (0, 30, 48, 60))
    image.paste("#3cc854", (48, 30, 96, 60))
    buf = BytesIO()
    image.save(buf, format="PNG")
    return image, dict(name="kanten.png", mimeType="image/png", buffer=buf.getvalue())


def test_views(page):
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    original, file = fixture()
    split = page.locator("#split")

    def canvas(selector):
        data = page.locator(selector).evaluate("c => c.toDataURL().split(',')[1]")
        return Image.open(BytesIO(b64decode(data))).convert("RGB")

    def check_split(result, divider):
        # Tatsächlich gerenderte Seiten prüfen, nicht nur den Wert des Schiebers.
        shot = Image.open(BytesIO(page.locator("#surface").screenshot())).convert("RGB")
        for x in (0.18, 0.61, 0.84):
            for y in (0.31, 0.69):
                image = original if x < divider else result
                expected = image.getpixel((int(x * image.width), int(y * image.height)))
                seen = shot.getpixel((int(x * shot.width), int(y * shot.height)))
                assert max(abs(a - b) for a, b in zip(seen, expected)) <= 2, (x, y, seen, expected)

    def check_tiles(image):
        page.wait_for_selector("#tileCanvas")
        grid = canvas("#tileCanvas")
        w, h = image.size
        assert grid.size == (3 * w, 3 * h), grid.size
        for x in range(0, 3 * w, w):
            for y in range(0, 3 * h, h):
                assert grid.crop((x, y, x + w, y + h)).tobytes() == image.tobytes(), (x, y)

    page.set_input_files("#picker", file)
    page.tap("#goHeight")
    page.wait_for_selector('#heightStatus[data-kind="ready"]')
    height = canvas("#heightCanvas")
    assert height.getpixel((0, 0)) != height.getpixel((95, 0))
    page.tap("#viewCompare")
    assert split.input_value() == "50"
    check_split(height, 0.5)
    page.tap("#enlarge")
    page.wait_for_selector("dialog[open] #split")
    box = split.bounding_box()
    y = box["y"] + box["height"] / 2
    page.mouse.move(box["x"] + box["width"] / 2, y)
    page.mouse.down()
    page.mouse.move(box["x"] + box["width"] * 0.73, y, steps=8)
    page.mouse.up()
    position = int(split.input_value())
    assert 66 <= position <= 80, position
    check_split(height, position / 100)
    split.press("ArrowLeft")
    assert int(split.input_value()) < position
    page.tap("dialog button")
    page.wait_for_selector("#preview #split")
    page.tap("#toggleOriginal")
    assert not split.is_visible() and page.is_visible("#frame img")
    page.tap("#toggleOriginal")
    check_split(height, float(split.input_value()) / 100)
    print("Split alignment, enlarged drag, keyboard and original OK")

    page.tap("#viewTiles")
    check_tiles(height)
    page.tap("#toggleOriginal")
    check_tiles(original)
    page.tap("#toggleOriginal")
    page.tap("#invert")
    page.wait_for_selector('#heightStatus[data-kind="ready"]')
    updated = canvas("#heightCanvas")
    assert updated != height
    check_tiles(updated)
    page.tap("#enlarge")
    page.wait_for_selector("dialog[open] #tileCanvas")
    check_tiles(updated)
    page.tap("dialog button")
    page.wait_for_selector("#preview #tileCanvas")
    print("Repeated seams, unchanged original and live Height edits OK")

    page.tap("#normalTab")
    page.wait_for_selector('#normalStatus[data-kind="ready"]')
    normal = canvas("#normalCanvas")
    check_tiles(normal)
    page.tap("#viewCompare")
    check_split(normal, float(split.input_value()) / 100)
    page.tap("#viewSingle")
    assert not split.is_visible() and not page.is_visible("#tileCanvas")
    assert canvas("#normalCanvas") == normal and canvas("#heightCanvas") == updated
    page.tap("#viewTiles")
    page.tap("#sourceTab")
    page.set_input_files("#picker", sample(file["name"], "PNG", (12, 9)))
    page.tap("#goHeight")
    page.wait_for_selector('#heightStatus[data-kind="ready"]')
    assert page.get_attribute("#viewSingle", "aria-pressed") == "true"
    assert not page.is_visible("#tileCanvas") and canvas("#heightCanvas").size == (12, 9)
    page.tap("#viewCompare")
    assert split.input_value() == "50"
    print("Normal views, unchanged map pixels and source replacement OK")

    # Wenn das zusätzliche Canvas keinen Kontext erhält, muss die Map nutzbar bleiben.
    page.locator("#tileCanvas").evaluate("c => { c.getContext = () => null; }")
    page.tap("#viewTiles")
    assert page.is_visible("#viewError") and page.is_visible("#heightCanvas")
    assert page.get_attribute("#viewSingle", "aria-pressed") == "true"
    page.locator("#tileCanvas").evaluate("c => { delete c.getContext; }")
    page.tap("#viewTiles")
    assert not page.is_visible("#viewError")
    check_tiles(canvas("#heightCanvas"))
    assert not errors, errors
    print("Tile allocation failure, single-image fallback and retry OK")


if __name__ == "__main__":
    run(test_views)
