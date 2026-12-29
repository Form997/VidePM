"""Optional browser smoke test, independent of the render environment."""

import json
import os
import tempfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

from videpm import plan

with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 390, "height": 844}, offline=True)
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(Path(__file__).with_name("index.html").resolve().as_uri())
    page.set_input_files("#open", "demo.json")
    page.wait_for_function('document.querySelectorAll("nav button").length===2')
    assert "132" in page.inner_text("#total")
    page.click("#down")
    page.select_option("#preset", "ngang")
    page.select_option("#fps", "30")
    page.fill("#text", "Kênh thử <b>Đất Mũi</b>")
    assert not page.locator("#screen b").count()
    picture = Path(temp) / "demo.png"
    Image.new("RGB", (100, 200), "teal").save(picture)
    page.set_input_files("#asset", str(picture))
    page.wait_for_function('document.querySelector("#screen img")?.naturalWidth===100')
    page.fill("#seconds", "2")
    page.set_input_files(
        "#open",
        {"name": "invalid.json", "mimeType": "application/json", "buffer": b"{}"},
    )
    page.wait_for_function(
        'document.querySelector("#status").innerText.includes("JSON")'
    )
    assert page.locator("nav button").count() == 3
    with page.expect_download() as info:
        page.click("#save")
    project = Path(temp) / "out.json"
    info.value.save_as(project)
    assert json.loads(project.read_text())["scenes"][1]["text"].endswith("</b>")
    assert plan(project)[0]["total_frames"] == 225
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors, errors
    browser.close()
print("Offline editing, import protection and CLI round trip passed")
