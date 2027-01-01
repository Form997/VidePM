"use strict";
// Times persist in seconds. All timeline operations use integral frame indices.
const Timeline = (() => {
  const lanes = ["scenes", "titles", "a1", "a2"];
  const formats = {
    image: /\.(png|webp|jpe?g)$/i,
    video: /\.(mp4|mov|webm|mkv)$/i,
    audio: /\.(wav|ogg|mp3|flac|m4a)$/i,
  };
  const kind = (name) => Object.keys(formats).find((k) => formats[k].test(name));
  const frame = (p, seconds) => Math.round(seconds * p.fps);
  const length = (p, c) => frame(p, c.seconds);
  const total = (p) => p.scenes.reduce((sum, c) => sum + length(p, c), 0);
  const rows = (p, lane) => {
    let cursor = 0;
    return p[lane].map((c, i) => {
      const start = lane === "scenes" ? cursor : frame(p, c.start);
      cursor = start + length(p, c);
      return { c, i, lane, start, end: cursor };
    });
  };
  const check = (condition, message) => {
    if (!condition) throw Error(message);
  };
  function validate(p) {
    check(
      ["doc", "vuong", "ngang"].includes(p.preset) && [24, 25, 30, 60].includes(p.fps),
      "Kiểm tra FPS và tỉ lệ.",
    );
    check(p.scenes.length > 0, "Cần ít nhất một cảnh.");
    for (const lane of lanes) {
      check(Array.isArray(p[lane]) && p[lane].length <= 100, "Mỗi rãnh tối đa 100 clip.");
      let end = 0;
      for (const c of p[lane]) {
        const visual = lane === "scenes";
        check(
          c &&
            (visual
              ? ["image", "title", "video"].includes(c.kind)
              : c.kind === (lane === "titles" ? "title" : "audio")),
          "Sai loại clip.",
        );
        check(
          Number.isFinite(c.seconds) && length(p, c) > 0 && c.seconds <= (visual ? 120 : 900),
          "Kiểm tra thời lượng clip.",
        );
        if (c.kind === "title") {
          check(
            typeof c.text === "string" && c.text.trim() && [...c.text].length <= 140,
            "Chữ cần từ 1 đến 140 ký tự.",
          );
        } else {
          check(
            typeof c.src === "string" &&
              !/[:\x00-\x1f]/.test(c.src) &&
              !c.src.split(/[\\/]/).some((x) => !x || x === "..") &&
              kind(c.src) === c.kind,
            "Kiểm tra tên tệp và đường dẫn tương đối.",
          );
        }
        if (c.offset !== undefined)
          check(
            ["video", "audio"].includes(c.kind) &&
              Number.isFinite(c.offset) &&
              c.offset >= 0 &&
              c.offset <= 86400,
            "Điểm vào không hợp lệ.",
          );
        if (c.kind === "audio")
          check(
            c.gain === undefined || (Number.isFinite(c.gain) && c.gain >= 0 && c.gain <= 1),
            "Âm lượng từ 0 đến 100%.",
          );
        if (!visual) {
          check(
            Number.isFinite(c.start) && c.start >= 0 && frame(p, c.start) >= end,
            "Các clip cùng rãnh không được chồng lên nhau.",
          );
          end = frame(p, c.start);
        }
        end += length(p, c);
        check(end <= p.fps * 900, "Mỗi rãnh tối đa 15 phút.");
      }
    }
  }
  function read(data) {
    check(
      ["videpm/1", "videpm/2"].includes(data?.format) && Array.isArray(data.scenes),
      "Sai định dạng.",
    );
    const old = data.format === "videpm/1";
    const p = { preset: "doc", fps: 24, ...data };
    if (old) {
      p.titles = [];
      p.a1 = [];
      p.a2 = [];
      if (p.audio !== undefined)
        p.a1.push({ kind: "audio", src: p.audio, start: 0, seconds: total(p) / p.fps });
      delete p.audio;
    } else check(!("audio" in p), "Âm thanh không rõ rãnh.");
    validate(p);
    return p;
  }
  function write(p) {
    validate(p);
    const { a1, a2, titles, ...data } = p;
    if (
      p.format === "videpm/1" &&
      !a2.length &&
      !titles.length &&
      !p.scenes.some((c) => c.offset) &&
      (!a1.length ||
        (a1.length === 1 &&
          !a1[0].start &&
          !a1[0].offset &&
          (a1[0].gain ?? 1) === 1 &&
          length(p, a1[0]) === total(p)))
    ) {
      if (a1.length) data.audio = a1[0].src;
      return data;
    }
    return { ...p, format: "videpm/2" };
  }
  function trim(p, row, first, last) {
    const { c, start, lane } = row;
    if (lane !== "scenes") c.start = first / p.fps;
    if (["video", "audio"].includes(c.kind) && first !== start)
      c.offset = Math.max(0, (c.offset || 0) + (first - start) / p.fps);
    c.seconds = (last - first) / p.fps;
  }
  function split(p, row, pos) {
    const { lane, i, start, end, c } = row;
    check(pos > start && pos < end, "Đặt đầu phát bên trong clip cần cắt.");
    const right = { ...c };
    trim(p, { ...row, c: right }, pos, end);
    trim(p, row, start, pos);
    p[lane].splice(i + 1, 0, right);
    return right;
  }
  return { lanes, kind, frame, length, total, rows, validate, read, write, trim, split };
})();
