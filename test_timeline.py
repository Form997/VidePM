"""Regression checks for overlay boundaries, video offsets and two audio lanes."""

import json
import struct
import subprocess
import tempfile
import unittest
import wave
from pathlib import Path

from videpm import plan, render


class TimelineTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.source = self.root / "timeline.json"
        self.data = {
            "format": "videpm/2",
            "fps": 24,
            "preset": "ngang",
            "scenes": [{"kind": "title", "text": "Sông nước", "seconds": 0.5}] * 2,
            "titles": [
                {"kind": "title", "text": "Chữ phủ", "start": 0.25, "seconds": 0.5}
            ],
            "a1": [],
            "a2": [],
        }

    def save(self):
        self.source.write_text(json.dumps(self.data), encoding="utf-8")
        return self.source

    def test_reject_overlap_wrong_lane_invalid_offset_and_path(self):
        base = self.data["titles"][0]
        for clips in (
            [base, base],
            [{**base, "kind": "video"}],
            [{**base, "start": -1}],
            [{**base, "seconds": 0.001}],
            [{**base, "start": 900}],
        ):
            self.data["titles"] = clips
            with self.assertRaises(ValueError):
                plan(self.save())
        self.data["titles"] = []
        self.data["a1"] = [
            {"kind": "audio", "start": 0, "seconds": 1, "src": "../out.wav"}
        ]
        with self.assertRaises(ValueError):
            plan(self.save())
        self.data["a1"] = []
        self.data["scenes"][0]["offset"] = -1
        with self.assertRaises(ValueError):
            plan(self.save())

    def test_subtitle_crosses_visual_cut_and_two_audio_lanes(self):
        # A non-musical pulse train in the second half detects missing source offsets.
        with wave.open(str(self.root / "test.wav"), "wb") as wav:
            wav.setparams((1, 2, 48000, 0, "NONE", "NONE"))
            wav.writeframes(
                bytes(48000) + (struct.pack("<h", 9000) * 20 + bytes(280)) * 150
            )
        clip = {
            "kind": "audio",
            "start": 0.25,
            "seconds": 0.25,
            "offset": 0.5,
            "src": "test.wav",
        }
        self.data["a1"] = [clip]
        self.data["a2"] = [{**clip, "start": 0.5, "gain": 0.5}]
        out = self.root / "check.mp4"
        report = render(self.save(), out, True)
        self.assertEqual(report["total_frames"], 24)
        sound = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                out,
                "-ac",
                "1",
                "-ar",
                "48000",
                "-f",
                "s16le",
                "-",
            ]
        )
        samples = [abs(n[0]) for n in struct.iter_unpack("<h", sound)]
        peaks = [max(samples[i + 1500 : i + 10500]) for i in range(0, 48000, 12000)]
        self.assertLess(max(peaks[0], peaks[3]), 100)
        self.assertGreater(peaks[2], 1000)
        self.assertGreater(peaks[1], peaks[2] * 1.5)
        # Count bright pixels only inside the lower central caption band.
        pixels = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                out,
                "-vf",
                "crop=220:60:210:280,format=gray",
                "-f",
                "rawvideo",
                "-",
            ]
        )
        n = 220 * 60
        self.assertEqual(len(pixels), 24 * n)
        self.assertEqual(
            [max(pixels[i : i + n]) > 210 for i in range(0, len(pixels), n)],
            [False] * 6 + [True] * 12 + [False] * 6,
        )

    def test_second_half_uses_correct_video_frames(self):
        src = self.root / "test.mp4"
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-f",
                "lavfi",
                "-i",
                "color=black:s=160x90:r=24:d=1,drawbox=color=white:t=fill:enable='gte(n,12)'",
                "-c:v",
                "libx264",
                src,
            ],
            check=True,
        )
        self.data["titles"] = []
        self.data["scenes"] = [
            {"kind": "video", "src": src.name, "offset": 0.5, "seconds": 0.5}
        ]
        out = self.root / "cut.mp4"
        render(self.save(), out, True)
        pixels = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                out,
                "-vf",
                "scale=2:2,format=gray",
                "-f",
                "rawvideo",
                "-",
            ]
        )
        self.assertEqual(len(pixels), 48)
        self.assertGreater(min(pixels), 230)
