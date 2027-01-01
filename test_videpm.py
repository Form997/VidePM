import json
import tempfile
import unittest
import wave
from pathlib import Path

from PIL import Image

from videpm import plan, render


class StudioTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.source = self.root / "mẫu.json"
        self.data = json.loads(Path("demo.json").read_text(encoding="utf8"))
        self.save()

    def save(self):
        self.source.write_text(json.dumps(self.data), encoding="utf8")

    def test_frames(self):
        self.assertEqual(plan(self.source)[0]["total_frames"], 132)
        self.assertEqual(plan(self.source, True)[0]["timeline"][1]["start_frame"], 60)

    def test_invalid(self):
        for value in [float("nan"), True, -2, 0, 0.0001]:
            self.data["scenes"][0]["seconds"] = value
            self.save()
            with self.assertRaises(ValueError):
                plan(self.source)

    def test_missing_asset(self):
        self.data["scenes"] = [{"kind": "video", "src": "missing.mp4", "seconds": 1}]
        self.save()
        with self.assertRaises(ValueError):
            plan(self.source)

    def test_real_mp4_and_previous_output(self):
        out = self.root / "demo.mp4"
        self.data["scenes"] = [{"kind": "title", "text": "Sông nước", "seconds": 0.25}]
        self.save()
        render(self.source, out, True)
        original = out.read_bytes()
        with self.assertRaises(ValueError):
            render(self.source, out, True)
        Image.new("RGB", (120, 140), "teal").save(self.root / "ảnh.png")
        with wave.open(str(self.root / "silence.wav"), "wb") as f:
            f.setparams((1, 2, 8000, 0, "NONE", "NONE"))
            f.writeframes(bytes(1600))
        self.data["scenes"] += [
            {"kind": "image", "src": "ảnh.png", "seconds": 0.25},
            {"kind": "video", "src": "demo.mp4", "seconds": 0.5},
        ]
        self.data["audio"] = "silence.wav"
        for preset in ("doc", "vuong", "ngang"):
            self.data["preset"] = preset
            self.save()
            result = render(self.source, self.root / (preset + ".mp4"), True)
            self.assertTrue(result["audio"])
            self.assertEqual(result["total_frames"], 24)
        with self.assertRaises(ValueError):
            render(self.source, out, True, replace=True)
        self.assertEqual(original, out.read_bytes())

    def test_fractional_frame_timing(self):
        self.data["scenes"] = [{"kind": "title", "text": "Bờ kè", "seconds": 0.05}] * 5
        self.save()
        result = render(self.source, self.root / "fast.mp4", True)
        self.assertEqual(result["total_frames"], 5)

    def test_late_failure_preserves_previous_export(self):
        out = self.root / "saved.mp4"
        out.write_bytes(b"prior")
        (self.root / "bad.png").write_bytes(b"incomplete")
        self.data["scenes"] = [{"kind": "image", "src": "bad.png", "seconds": 0.25}]
        self.save()
        with self.assertRaises(ValueError):
            render(self.source, out, True, replace=True)
        self.assertEqual(out.read_bytes(), b"prior")
        self.assertFalse(any(path.is_dir() for path in self.root.iterdir()))
