"""TC-03: Normalen aus der tatsächlich bearbeiteten Height-Vorschau prüfen."""

from io import BytesIO

from PIL import Image

from texture_creator_source import run, sample


def relief():
    # Anstieg nach rechts und unten, schmale Rippen, teiltransparente Oberkante.
    image = Image.new("RGBA", (17, 17))
    for y in range(17):
        for x in range(17):
            gray = 7 * x + 5 * y + (40 if x % 4 == 0 else 0)
            image.putpixel((x, y), (gray, gray, gray, 80 if y == 0 else 255))
    buf = BytesIO()
    image.save(buf, format="PNG")
    return dict(name="relief.png", mimeType="image/png", buffer=buf.getvalue())


def test_normal(page):
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    canvas = page.locator("#normalCanvas")

    def pixels(kind="normal"):
        page.wait_for_selector(f'#{kind}Status[data-kind="ready"]')
        return page.locator(f"#{kind}Canvas").evaluate("""c => {
            const ctx = c.getContext("2d");
            return [...ctx.getImageData(0, 0, c.width, c.height).data];
        }""")

    def center(image, x=8):
        i = 4 * (8 * 17 + x)
        return image[i:i + 4]

    def load(file):
        page.set_input_files("#picker", file)
        page.wait_for_selector('#status[data-kind="ready"]')
        assert page.is_disabled("#normalTab") and not canvas.is_visible()
        page.tap("#goHeight")
        height = pixels("height")
        assert page.is_enabled("#normalTab")
        page.tap("#goNormal")
        return height

    original_height = load(relief())
    gl = pixels()
    assert canvas.evaluate("c => [c.width, c.height]") == [17, 17]
    assert gl[3::4] == original_height[3::4] == [80] * 17 + [255] * (16 * 17)
    red, green, blue, _ = center(gl)
    assert red < 128 < green and blue > 128, center(gl)
    assert "OpenGL" in page.inner_text("#convention")
    page.tap("#flipGreen")
    dx = pixels()
    assert "DirectX" in page.inner_text("#convention")
    # Exakte Kanalwerte ab der ersten deckenden Zeile (kein Alpha-Rundungsfehler).
    assert dx[::4] == gl[::4] and dx[2::4] == gl[2::4] and dx[3::4] == gl[3::4]
    assert dx[1::4][17:] == [255 - g for g in gl[1::4][17:]]
    page.tap("#flipGreen")
    assert pixels() == gl
    print("Directed ramp, alpha, OpenGL/DirectX OK")

    page.locator("#strength").press("End")
    stronger = center(pixels())
    assert stronger[0] < red and stronger[1] > green and stronger[2] < blue
    page.locator("#strength").press("Home")
    assert center(pixels()) == [128, 128, 255, 255]
    page.tap("#resetNormal")
    assert pixels() == gl
    page.locator("#detail").press("End")
    coarse = pixels()
    # Neben einer Rippe (x=7) fällt der Ausschlag bei größerem Abstand kleiner aus.
    assert abs(center(coarse, 7)[0] - 128) < abs(center(gl, 7)[0] - 128)
    page.locator("#detail").evaluate("""slider => {
        for (const radius of [5, 2, 8, 1]) {
            slider.value = radius;
            slider.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }""")
    assert pixels() == gl
    print("Strength, detail and rapid input OK")

    for width, height in [(320, 568), (844, 390), (402, 750)]:
        page.set_viewport_size(dict(width=width, height=height))
        assert page.evaluate("document.body.scrollWidth <= innerWidth")
        assert canvas.is_visible() and page.is_visible("#drawerHandle")
    page.tap("#toggleOriginal")
    assert page.is_visible("#frame img") and not canvas.is_visible()
    page.tap("#toggleOriginal")
    page.tap("#enlarge")
    page.wait_for_selector("dialog[open] #normalCanvas")
    page.tap("dialog button")
    page.wait_for_selector("#preview #normalCanvas")
    assert pixels() == gl
    print("Mobile layout, original and enlarged view OK")

    page.tap("#heightTab")
    assert pixels("height") == original_height
    # Beim Ändern der Height die alte Normal sofort sperren, auch vor der Antwort.
    assert page.evaluate("""() => {
        document.querySelector('#invert').click();
        return document.querySelector('#normalTab').disabled;
    }""")
    edited = pixels("height")
    assert edited != original_height
    page.tap("#normalTab")
    inverted = pixels()
    assert center(inverted)[0] > 128 > center(inverted)[1]
    page.tap("#flipGreen")
    page.locator("#detail").press("End")
    page.tap("#resetNormal")
    assert pixels() == inverted and not page.is_checked("#flipGreen")
    page.tap("#heightTab")
    assert pixels("height") == edited
    print("Updated Height and independent reset OK")

    page.tap("#normalTab")
    page.locator("#strength").press("End")
    page.tap("#flipGreen")
    page.tap("#sourceTab")
    load(sample("relief.png", "PNG", (12, 9)))
    assert pixels() == [128, 128, 255, 255] * (12 * 9)
    assert float(page.input_value("#strength")) == 2 and not page.is_checked("#flipGreen")
    assert not errors, errors
    print("Same-name source replacement and flat surface OK")


if __name__ == "__main__":
    run(test_normal)
