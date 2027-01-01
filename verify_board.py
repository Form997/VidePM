"""Exercise the actual offline board with Chromium, without app injection."""

import json
import os
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

from PIL import Image
from playwright.sync_api import expect, sync_playwright

from videpm import plan, render

root = Path(__file__).resolve().parent
errors = []
requests = []


def drag(page, selector, dx, dy=0, fraction=0.5, touch=False):
    box = page.locator(selector).first.bounding_box()
    x, y = box["x"] + box["width"] * fraction, box["y"] + box["height"] / 2
    if touch:
        cdp = page.context.new_cdp_session(page)
        for event, delta in [
            ("touchStart", 0),
            *(("touchMove", dx * n / 10) for n in range(1, 11)),
            ("touchEnd", None),
        ]:
            page.wait_for_timeout(20 if delta is not None else 130)
            points = [] if delta is None else [{"x": x + delta, "y": y}]
            cdp.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
    else:
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + dx, y + dy, steps=10)
        page.mouse.up()


def save(page):
    with page.expect_download() as info:
        page.click("#save")
    project = temp / "out.json"
    info.value.save_as(project)
    return json.loads(project.read_text(encoding="utf8"))


def load_demo(page):
    # File.text() completes after the file input event. Wait for the new
    # project before measuring clips or importing another asset.
    page.set_input_files("#open", root / "demo.json")
    expect(page.locator("#name")).to_have_value("Dự án chưa đặt tên")
    expect(page.locator(".clip")).to_have_count(2)
    expect(page.locator(visual).first).to_be_visible()
    expect(page.locator("#total")).to_contain_text("132")
    expect(page.locator('[data-tab="visual"]')).to_have_attribute("aria-pressed", "true")


def open_board(width):
    page = browser.new_page(
        viewport={"width": width, "height": 844},
        offline=True,
        has_touch=True,
        is_mobile=width < 500,
    )
    page.set_default_timeout(4500)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on(
        "request",
        lambda r: requests.append(r.url) if r.url.startswith("http") else None,
    )
    page.on("dialog", lambda d: d.accept())
    page.goto(Path(os.getenv("BOARD_PATH", root / "index.html")).resolve().as_uri())
    load_demo(page)
    return page


visual = '[data-lane="scenes"] .clip'
titles = '[data-lane="titles"] .clip'
audio1 = '[data-lane="a1"] .clip'
audio2 = '[data-lane="a2"] .clip'

with sync_playwright() as pw, tempfile.TemporaryDirectory() as directory:
    temp = Path(directory)
    browser = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM_PATH"), args=["--disable-gpu"]
    )
    page = open_board(390)
    assert save(page) == json.loads((root / "demo.json").read_text(encoding="utf8"))
    drag(page, "#head i", 80, touch=True)
    expect(page.locator("#frame")).not_to_have_text("F 0")
    page.tap("#split")
    expect(page.locator(visual)).to_have_count(3)
    page.tap("#undo")
    expect(page.locator(visual)).to_have_count(2)
    page.tap('[data-pane="inspector"]')
    page.click("#down")
    page.select_option("#preset", "ngang")
    page.select_option("#fps", "30")
    page.fill("#text", "Kênh thử <b>Đất Mũi</b>")
    page.tap('[data-pane="player"]')
    assert not page.locator("#screen b").count()
    picture = temp / "demo.png"
    Image.new("RGB", (100, 200), "teal").save(picture)
    page.set_input_files("#asset", picture)
    expect(page.locator("#screen img")).to_have_js_property("naturalWidth", 100)
    page.tap('[data-pane="inspector"]')
    page.fill("#seconds", "2")
    page.press("#seconds", "Tab")
    page.set_input_files(
        "#open",
        {"name": "invalid.json", "mimeType": "application/json", "buffer": b"{}"},
    )
    expect(page.locator("#status")).to_contain_text("Không thể mở JSON")
    assert page.locator(visual).count() == 3
    assert save(page)["scenes"][1]["text"].endswith("</b>")
    assert plan(temp / "out.json")[0]["total_frames"] == 225
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")

    page.close()
    print(
        "PASS 390 px: touch seek/split/undo, legacy JSON, import, XSS text, CLI 225 frames"
    )

    page = open_board(1366)
    legacy = json.loads((root / "demo.json").read_text(encoding="utf8"))
    legacy["audio"] = "thu-am/voice.wav"
    page.set_input_files(
        "#open",
        {
            "name": "legacy.json",
            "mimeType": "application/json",
            "buffer": json.dumps(legacy).encode(),
        },
    )
    expect(page.locator(audio1)).to_have_count(1)
    assert save(page) == legacy
    page.click('[data-tab="sound"]')
    page.fill("#audio", "")
    page.press("#audio", "Tab")
    expect(page.locator(audio1)).to_have_count(0)
    load_demo(page)
    page.set_input_files("#asset", picture)
    page.locator(".tile").drag_to(
        page.locator(visual).first, target_position={"x": 20, "y": 15}
    )
    expect(page.locator(visual)).to_have_count(4)
    assert save(page)["scenes"][0]["src"] == "demo.png"
    page.keyboard.press("Delete")
    expect(page.locator(visual)).to_have_count(3)
    load_demo(page)
    print("PASS legacy common audio round-trip, drag from library, Delete")
    width = page.locator(visual).first.bounding_box()["width"]
    drag(page, visual, width * 1.35)
    assert save(page)["scenes"][0]["seconds"] == 3
    page.keyboard.press("Control+z")
    assert save(page)["scenes"][0]["seconds"] == 2.5
    page.click("#redo")
    assert save(page)["scenes"][0]["seconds"] == 3
    page.click("#undo")
    drag(page, visual + " .handle:last-child", -width * 0.2)
    assert save(page)["scenes"][0]["seconds"] == 2
    page.click("#undo")
    drag(page, "#head i", width * 0.4)
    expect(page.locator("#frame")).to_have_text("F 24")
    page.keyboard.press("Control+b")
    assert [c["seconds"] for c in save(page)["scenes"]] == [1, 1.5, 3]
    page.click("#plus")
    assert page.locator(visual).first.bounding_box()["width"] > width * 0.4
    page.click("#fit")
    page.click("#play")
    page.wait_for_function("document.querySelector('#time').textContent > '00:02:12'")
    page.click("#play")
    expect(page.locator("#screen")).to_contain_text("Ghi chép")
    print(
        "PASS 1366 px: reorder, both histories, trim, seek, split, zoom, playback across cut"
    )
    page.keyboard.press("Home")
    page.click('[data-tab="title"]')
    page.click("#addTitle")
    page.fill("#text", "Chữ phủ")
    page.fill("#seconds", "1")
    page.press("#seconds", "Tab")
    drag(page, titles, width * 0.4)
    expect(page.locator("#overlay")).to_have_text("Chữ phủ")
    page.keyboard.press("Home")
    expect(page.locator("#overlay")).to_have_text("")
    with wave.open(str(temp / "voice.wav"), "wb") as w:
        w.setparams((1, 2, 8000, 0, "NONE", "NONE"))
        w.writeframes(bytes(80000))
    page.set_input_files("#asset", temp / "voice.wav")
    expect(page.locator(audio1 + " canvas")).to_have_count(1)
    drag(page, audio1, 0, 54)
    expect(page.locator(audio2)).to_have_count(1)
    drag(page, "#head i", width * 0.4)
    page.tap("#split")
    data = save(page)
    assert data["titles"][0]["start"] == 1 and data["a2"][1]["offset"] == 1
    assert data["format"] == "videpm/2"
    page.set_input_files("#open", temp / "out.json")
    expect(page.locator(audio2)).to_have_count(2)
    page.locator(audio2).first.click()
    page.set_input_files("#link", temp / "voice.wav")
    expect(page.locator(audio2 + " canvas")).to_have_count(2)
    assert save(page) == data
    bad = {**data, "titles": data["titles"] * 2}
    page.set_input_files(
        "#open",
        {
            "name": "bad.json",
            "mimeType": "application/json",
            "buffer": json.dumps(bad).encode(),
        },
    )
    expect(page.locator("#status")).to_contain_text("Không thể mở JSON")
    assert save(page) == data
    print(
        "PASS overlay drag, audio lane change, waveform, offset, v2 reload, relink, overlap rejection"
    )
    if shutil.which("ffmpeg") and shutil.which("ffprobe"):
        render(temp / "out.json", temp / "draft.mp4", True)
        subprocess.run(
            [
                "ffmpeg",
                "-loglevel",
                "error",
                "-f",
                "lavfi",
                "-i",
                "color=black:s=160x90:r=24:d=4",
                "-c:v",
                "libvpx",
                str(temp / "clip.webm"),
            ],
            check=True,
        )
        load_demo(page)
        page.set_input_files("#asset", temp / "clip.webm")
        video = page.locator("#visual video")
        expect(video).to_have_js_property("readyState", 4)
        page.locator(visual).nth(1).click()
        page.tap("#split")
        saved = save(page)
        assert saved["scenes"][2]["offset"] == 1.5
        assert abs(video.evaluate("v => v.currentTime") - 1.5) < 0.05
        report = render(temp / "out.json", temp / "cut.mp4", True)
        assert report["total_frames"] == 204
        print("PASS video source offset, browser to FFmpeg, 132 and 204 frames")
    assert not errors, errors
    assert not requests, requests
    browser.close()
    print("PASS no HTTP requests or JS exceptions")
