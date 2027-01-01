"""VidePM. Reproducible offline MP4 assembly from a UTF-8 project."""

import argparse
import json
import math
import os
import shutil
import subprocess
import tempfile
from fractions import Fraction
from pathlib import Path

PRESETS = {"doc": (1080, 1920), "vuong": (1080, 1080), "ngang": (1920, 1080)}


def media_path(root, name):
    if not isinstance(name, str) or not name.strip() or Path(name).is_absolute():
        raise ValueError("Dùng đường dẫn tương đối trong thư mục dự án.")
    path = (root / name).resolve()
    if not path.is_relative_to(root) or not path.is_file():
        raise ValueError(f"Không tìm thấy tệp trong dự án: {name}")
    return path


def valid_number(value, maximum):
    return type(value) in (int, float) and 0 <= value <= maximum


def bounds(clip, fps):
    start = math.floor(clip["start"] * fps + 0.5)
    return start, start + math.floor(clip["seconds"] * fps + 0.5)


def check_lanes(data, root, fps):
    for lane in ("titles", "a1", "a2"):
        clips = data.get(lane)
        if not isinstance(clips, list) or len(clips) > 100:
            raise ValueError(f"Rãnh {lane} không hợp lệ.")
        cursor = 0
        for c in clips:
            if not isinstance(c, dict) or not all(
                valid_number(c.get(k), 900) for k in ("start", "seconds")
            ):
                raise ValueError("Thời gian không hợp lệ.")
            start, end = bounds(c, fps)
            if start < cursor or end <= start or end > fps * 900:
                raise ValueError(f"Clip chồng nhau hoặc vượt giới hạn rãnh {lane}.")
            cursor = end
            if lane == "titles":
                text = c.get("text")
                if (
                    c.get("kind") != "title"
                    or not isinstance(text, str)
                    or not text.strip()
                    or len(text) > 140
                    or "offset" in c
                ):
                    raise ValueError("Kiểm tra chữ phủ.")
            else:
                path = media_path(root, c.get("src"))
                if (
                    c.get("kind") != "audio"
                    or path.suffix.lower()
                    not in (".wav", ".m4a", ".mp3", ".flac", ".ogg")
                    or not valid_number(c.get("offset", 0), 86400)
                    or not valid_number(c.get("gain", 1), 1)
                ):
                    raise ValueError("Kiểm tra clip âm thanh.")


def plan(source, draft=False):
    source = Path(source).resolve()
    data = json.loads(source.read_text(encoding="utf-8-sig"))
    if not isinstance(data, dict) or data.get("format") not in ("videpm/1", "videpm/2"):
        raise ValueError("Cần tệp videpm/1 hoặc videpm/2.")
    fps, preset = data.get("fps", 24), data.get("preset", "doc")
    if type(fps) is not int or fps not in (24, 25, 30, 60):
        raise ValueError("FPS được hỗ trợ gồm 24, 25, 30, 60.")
    if not isinstance(preset, str) or preset not in PRESETS:
        raise ValueError("Tỉ lệ không hợp lệ.")
    w, h = PRESETS[preset]
    if draft:
        w, h = w // 3, h // 3
    scenes = data.get("scenes")
    if not isinstance(scenes, list) or not 1 <= len(scenes) <= 100:
        raise ValueError("Dự án cần từ 1 đến 100 cảnh.")
    paths, timeline, cursor = [], [], 0
    for i, scene in enumerate(scenes, 1):
        if not isinstance(scene, dict) or scene.get("kind") not in (
            "title",
            "image",
            "video",
        ):
            raise ValueError(f"Cảnh {i} chưa có loại hợp lệ.")
        duration = scene.get("seconds")
        if type(duration) not in (int, float) or not 0 < duration <= 120:
            raise ValueError(f"Cảnh {i} phải có thời lượng dương, tối đa 120 giây.")
        frames = math.floor(duration * fps + 0.5)
        if not frames:
            raise ValueError(f"Cảnh {i} ngắn hơn một khung hình.")
        if scene["kind"] == "title":
            title = scene.get("text")
            if not isinstance(title, str) or not title.strip() or len(title) > 140:
                raise ValueError(f"Cảnh {i} cần tiêu đề dài 1 đến 140 ký tự.")
            paths.append(None)
        else:
            asset = media_path(source.parent, scene.get("src"))
            extensions = (
                (".png", ".jpg", ".jpeg", ".webp")
                if scene["kind"] == "image"
                else (".mp4", ".mov", ".webm", ".mkv")
            )
            if asset.suffix.lower() not in extensions:
                raise ValueError(f"Cảnh {i} có phần mở rộng không phù hợp.")
            paths.append(asset)
        timeline.append(
            {"scene": i, "kind": scene["kind"], "start_frame": cursor, "frames": frames}
        )
        cursor += frames
        if "offset" in scene and (
            scene["kind"] != "video" or not valid_number(scene["offset"], 86400)
        ):
            raise ValueError("Điểm vào phim không hợp lệ.")
    audio = None
    if data["format"] == "videpm/2":
        if "audio" in data:
            raise ValueError("Không dùng âm thanh chung trong videpm/2.")
        check_lanes(data, source.parent, fps)
        audio = [data["a1"], data["a2"]] if data["a1"] or data["a2"] else None
    if "audio" in data:
        audio = media_path(source.parent, data["audio"])
        if audio.suffix.lower() not in (".wav", ".m4a", ".mp3", ".flac", ".ogg"):
            raise ValueError("Định dạng âm thanh chưa hỗ trợ.")
    if cursor > fps * 900:
        raise ValueError("Dự án vượt quá 15 phút.")
    return (
        {
            "width": w,
            "height": h,
            "fps": fps,
            "total_frames": cursor,
            "timeline": timeline,
        },
        data,
        paths,
        audio,
    )


def font_file(font_path):
    from PIL import ImageFont

    candidates = (
        [font_path]
        if font_path
        else [
            "DejaVuSans-Bold.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
            "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        ]
    )
    for filename in candidates:
        try:
            ImageFont.truetype(filename, 20)
            break
        except OSError:
            continue
    else:
        raise ValueError(
            "Không tìm thấy font. Dùng --font với tệp TTF hỗ trợ tiếng Việt."
        )
    return filename


def card(text, size, path, font_path=None):
    from PIL import Image, ImageDraw, ImageFont

    w, h = size
    image = Image.new("RGB", size, "#102f37")
    draw = ImageDraw.Draw(image)
    m = min(w, h)
    margin = int(0.09 * m)
    draw.rectangle(
        (
            margin,
            int(0.14 * h),
            margin + int(0.18 * m),
            int(0.14 * h) + max(3, m // 85),
        ),
        fill="#efb558",
    )
    draw.ellipse(
        (w - 0.51 * m, h - 0.45 * m, w + 0.29 * m, h + 0.35 * m),
        outline="#29626a",
        width=m // 16,
    )
    draw.ellipse(
        (w - 0.29 * m, h - 0.23 * m, w + 0.07 * m, h + 0.13 * m), fill="#db794c"
    )
    filename = font_file(font_path)
    for fs in range(int(m * 0.11), max(9, m // 30), -2):
        font = ImageFont.truetype(filename, fs)
        lines, row = [], ""
        for word in text.split():
            test = (row + " " + word).strip()
            if row and draw.textlength(test, font=font) > w - 2 * margin:
                lines.append(row)
                row = word
            else:
                row = test
        lines.append(row)
        title = "\n".join(lines)
        bounds = draw.multiline_textbbox((0, 0), title, font=font, spacing=fs // 5)
        if (
            bounds[2] - bounds[0] <= w - 2 * margin
            and bounds[3] - bounds[1] <= h * 0.52
        ):
            y = int(0.46 * h - (bounds[3] + bounds[1]) / 2)
            draw.multiline_text(
                (margin, y), title, font=font, spacing=fs // 5, fill="#fff4dc"
            )
            image.save(path)
            return
    raise ValueError("Tiêu đề quá dài để hiển thị. Hãy chia thành hai cảnh.")


def command(args, timeout=600):
    result = subprocess.run(
        args,
        check=False,
        stdin=subprocess.DEVNULL,
        capture_output=True,
        timeout=timeout,
    )
    if result.returncode:
        raise ValueError(result.stderr.decode("utf-8", "replace")[-1200:])
    return result.stdout


def subtitle(text, width, path, font_path):
    from PIL import Image, ImageDraw, ImageFont

    size = round(width * 0.04)
    face = ImageFont.truetype(font_file(font_path), size)
    lines, row = [], ""
    for word in text.split():
        candidate = (row + " " + word).strip()
        if row and face.getlength(candidate) > width * 0.91:
            lines.append(row)
            row = ""
        for char in word:
            if face.getlength(row + char) > width * 0.91:
                lines.append(row)
                row = ""
            row += char
        row += " "
    lines.append(row)
    label = "\n".join(line.strip() for line in lines)
    draw = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    x, y, right, bottom = draw.multiline_textbbox((0, 0), label, font=face)
    gap = max(3, size // 4)
    img = Image.new(
        "RGBA", (right - x + 2 * gap, bottom - y + 2 * gap), (9, 11, 14, 224)
    )
    ImageDraw.Draw(img).multiline_text(
        (gap - x, gap - y), label, font=face, fill="white", align="center"
    )
    img.save(path)


def video_filters(vf, row, captions, root):
    # Only caption bitmaps created locally are passed to FFmpeg.
    args, graph = [], ["[0:v:0]" + vf + "[base0]"]
    start = row["start_frame"]
    for first, last, path in captions:
        if first >= start + row["frames"] or last <= start:
            continue
        i = len(graph)
        args.extend(["-i", str(path)])
        graph.append(
            f"[base{i - 1}][{i}:v]overlay=(W-w)/2:H*0.92-h:"
            f"enable='between(n,{max(0, first - start)},{last - start - 1})'[base{i}]"
        )
    if not args:
        return ["-map", "0:v:0", "-vf", vf]
    script = root / "layers.txt"
    script.write_text(";".join(graph), encoding="ascii")
    return args + [
        "-filter_complex_threads",
        "1",
        "-filter_complex_script",
        str(script),
        "-map",
        f"[base{len(graph) - 1}]",
    ]


def sound_tracks(base, lanes, source, root, report):
    # Assemble each lane sequentially, with silence in the gaps. At most two
    # stereo PCM files are read concurrently, even for a 100-clip timeline.
    fps, frames = report["fps"], report["total_frames"]
    stride = (48000 // fps) * 4
    args = []
    count = 0
    for lane in lanes:
        if not lane:
            continue
        count += 1
        pcm = root / f"lane{count}.pcm"
        part = root / "part.pcm"
        with pcm.open("wb") as dst:
            dst.truncate(frames * stride)
            for clip in lane:
                start, end = bounds(clip, fps)
                if start >= frames:
                    break
                path = media_path(source, clip["src"])
                samples = (min(end, frames) - start) * (48000 // fps)
                command(
                    base
                    + [
                        "-protocol_whitelist",
                        "file",
                        "-ss",
                        str(clip.get("offset", 0)),
                        "-i",
                        str(path),
                        "-map",
                        "0:a:0",
                        "-af",
                        f"aresample=48000,atrim=end_sample={samples},volume={clip.get('gain', 1)}",
                        "-ac",
                        "2",
                        "-f",
                        "s16le",
                        str(part),
                    ]
                )
                dst.seek(start * stride)
                with part.open("rb") as stream:
                    shutil.copyfileobj(stream, dst)
        args.extend(["-f", "s16le", "-ar", "48000", "-ac", "2", "-i", str(pcm)])
    args.extend(["-map", "0:v:0"])
    if count == 2:
        args.extend(
            [
                "-filter_complex",
                "[1:a][2:a]amix=inputs=2:normalize=0[mix]",
                "-map",
                "[mix]",
            ]
        )
    else:
        args.extend(["-map", "1:a:0"])
    return args + ["-c:a", "aac", "-ar", "48000"]


def render(source, destination, draft=False, font=None, replace=False):
    report, data, paths, audio = plan(source, draft)
    out = Path(destination).resolve()
    if out.suffix.lower() != ".mp4" or out in paths or (out.exists() and not replace):
        raise ValueError(
            "Chọn tên MP4 mới, khác tệp nguồn. Dùng --replace để thay bản xuất cũ."
        )
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise ValueError("Cần cài FFmpeg và ffprobe trong PATH.")
    w, h, fps = report["width"], report["height"], report["fps"]
    out.parent.mkdir(exist_ok=True, parents=True)
    base = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-xerror", "-y"]
    with tempfile.TemporaryDirectory(dir=out.parent) as temp:
        root = Path(temp)
        captions = []
        if data["format"] == "videpm/2":
            for n, title in enumerate(data["titles"]):
                path = root / f"subtitle{n}.png"
                subtitle(title["text"], w, path, font)
                captions.append((*bounds(title, fps), path))
        playlist = []
        for i, row in enumerate(report["timeline"]):
            src = paths[i]
            if row["kind"] == "title":
                src = root / f"card{i}.png"
                card(data["scenes"][i]["text"], (w, h), src, font)
            elif row["kind"] == "image":
                # Decode once. Looping a truncated image in FFmpeg can hang the job.
                from PIL import Image, ImageOps

                try:
                    with Image.open(
                        src, formats=("PNG", "JPEG", "WEBP")
                    ) as source_image:
                        src = root / f"still{i}.png"
                        ImageOps.exif_transpose(source_image).convert("RGB").save(src)
                except (OSError, Image.DecompressionBombError) as exc:
                    raise ValueError(f"Không đọc được ảnh cảnh {i + 1}.") from exc
            args = (
                [] if row["kind"] == "video" else ["-loop", "1", "-framerate", str(fps)]
            )
            clip = root / f"clip{i}.mp4"
            offset = math.floor(data["scenes"][i].get("offset", 0) * fps + 0.5)
            vf = (
                f"scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,"
                f"setsar=1,fps={fps},tpad=stop_mode=clone:stop={offset + row['frames']},"
                f"trim=start_frame={offset},setpts=PTS-STARTPTS,format=yuv420p"
            )
            command(
                base
                + args
                + [
                    "-protocol_whitelist",
                    "file",
                    "-i",
                    str(src),
                ]
                + video_filters(vf, row, captions, root)
                + [
                    "-an",
                    "-frames:v",
                    str(row["frames"]),
                    "-c:v",
                    "libx264",
                    "-preset",
                    "veryfast",
                    "-threads",
                    "2",
                    "-crf",
                    "21",
                    "-video_track_timescale",
                    str(fps * 1000),
                    str(clip),
                ]
            )
            playlist.append(f"file '{clip.name}'")
            playlist.append(f"duration {row['frames'] / fps:.9f}")
        listing = root / "clips.txt"
        listing.write_text("\n".join(playlist) + "\n", encoding="ascii")
        result = root / "result.mp4"
        args = base + ["-f", "concat", "-safe", "1", "-i", str(listing)]
        length = report["total_frames"] / fps
        if isinstance(audio, list):
            args += sound_tracks(
                base, audio, Path(source).resolve().parent, root, report
            )
        elif audio:
            args += [
                "-protocol_whitelist",
                "file",
                "-i",
                str(audio),
                "-map",
                "0:v:0",
                "-map",
                "1:a:0",
                "-af",
                f"asetpts=PTS-STARTPTS,apad=whole_dur={length},atrim=duration={length}",
                "-c:a",
                "aac",
                "-ar",
                "48000",
            ]
        args += ["-c:v", "copy", "-movflags", "+faststart", str(result)]
        command(args)
        info = json.loads(
            command(
                ["ffprobe", "-v", "error", "-show_streams", "-of", "json", str(result)]
            )
        )
        stream = next((s for s in info["streams"] if s["codec_type"] == "video"), {})
        if (
            stream.get("width"),
            stream.get("height"),
            int(stream.get("nb_frames", 0)),
        ) != (w, h, report["total_frames"]):
            raise ValueError("Kích thước hoặc số khung hình đầu ra không khớp.")
        if Fraction(stream["avg_frame_rate"]) != fps:
            raise ValueError("Tốc độ khung hình đầu ra không khớp.")
        if audio and not any(s["codec_type"] == "audio" for s in info["streams"]):
            raise ValueError("Thiếu âm thanh trong tệp xuất.")
        if replace:
            os.replace(result, out)
        else:
            os.link(result, out)
    return {**report, "output": str(out), "audio": bool(audio), "verified": True}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Lập kế hoạch và xuất video cục bộ.")
    parser.add_argument("project")
    parser.add_argument("-o", "--output", help="Tệp MP4. Bỏ qua để chỉ lập kế hoạch.")
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--replace", action="store_true")
    parser.add_argument("--font", help="Đường dẫn phông TTF cục bộ")
    args = parser.parse_args()
    try:
        result = (
            render(args.project, args.output, args.draft, args.font, args.replace)
            if args.output
            else plan(args.project, args.draft)[0]
        )
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except (ValueError, OSError, ImportError, subprocess.TimeoutExpired) as error:
        parser.exit(2, f"Lỗi: {error}\n")
