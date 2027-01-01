"use strict";
const $ = (id) => document.getElementById(id);
const all = (s) => [...document.querySelectorAll(s)];
const T = Timeline;
const main = document.querySelector("main");
const icons = {
  new: "M6 3h8l5 5v13H5V3h1 M12 10v7 M8.5 13.5h7",
  folder: "M3 6V4h7l2 3h9v12H3V6 M3 10h18",
  save: "M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M9 9a3 3 0 1 1 5 2l-2 2v1 M12 17h.1",
  image: "M3 4h18v16H3z M3 16l5-5 4 4 3-3 6 6 M17 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  text: "M4 7V4h16v3 M12 4v16 M8 20h8",
  sound: "M3 10v4 M7 6v12 M11 3v18 M15 7v10 M19 5v14 M23 10v4",
  plus: "M5 12h14 M12 5v14",
  minus: "M5 12h14",
  expand: "M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5",
  prev: "M5 5v14 M19 5L9 12l10 7z",
  next: "M19 5v14 M5 5l10 7-10 7z",
  play: "M6 4l13 8-13 8z",
  pause: "M6 5h3v14H6z M15 5h3v14h-3z",
  volume: "M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q6 7 0 14",
  silent: "M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M16 15l6-6",
  left: "M20 12H4l6-6 M4 12l6 6",
  right: "M4 12h16l-6-6 M20 12l-6 6",
  link: "M10 14l4-4 M8 12L6 14a3 3 0 0 0 4 5l3-3 M11 8l3-3a3 3 0 0 1 5 4l-3 3",
  undo: "M8 4L3 9l5 5 M3 9h11a6 6 0 0 1 0 12",
  redo: "M16 4l5 5-5 5 M21 9H10a6 6 0 0 0 0 12",
  cut: "M9 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M8 9l12 11 M8 15L20 4",
  copy: "M9 9h12v12H9z M5 16H3V3h13v2",
  trash: "M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7",
  magnet: "M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0z M4 9h5 M15 9h5",
  fit: "M3 4v16 M21 4v16 M6 12h12 M9 9l-3 3 3 3 M15 9l3 3-3 3",
  film: "M3 4h18v16H3z M7 4v16 M17 4v16 M3 9h4 M3 15h4 M17 9h4 M17 15h4",
  close: "M5 5l14 14 M5 19L19 5",
};
function icon(node, name) {
  node.querySelector("svg")?.remove();
  node.insertAdjacentHTML(
    "afterbegin",
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>',
  );
  if (node.title) node.setAttribute("aria-label", node.title);
}
all("[data-icon]").forEach((b) => icon(b, b.dataset.icon));
all("label.btn").forEach(
  (b) =>
    (b.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        b.click();
      }
    }),
);
const create = (tag, txt) => {
  const b = document.createElement(tag);
  if (txt !== undefined) b.textContent = txt;
  return b;
};
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const label = (c) => (c.kind === "title" ? c.text : c.src);
const card = (text, seconds = 3) => ({ kind: "title", text, seconds });
const initial = () => T.read({ format: "videpm/1", scenes: [card("Cảnh mới")] });
let p = T.read({
  name: "Miền Tây vào mùa nước nổi",
  format: "videpm/1",
  scenes: [card("Miền Tây vào mùa nước nổi", 2.5), card("Ghi chép từ một buổi sáng bên sông")],
});
let lane = "scenes",
  index = 0,
  pos = 0,
  dirty = false,
  tab = "visual";
let scale,
  zoom = 0,
  gesture,
  timer,
  editing;
const undo = [],
  redo = [],
  files = new Map();
const selected = () => T.rows(p, lane)[index];
const total = () => T.total(p);
const rows = () => T.lanes.flatMap((l) => T.rows(p, l));
const notify = (msg) => {
  clearTimeout(timer);
  $("status").textContent = msg;
  timer = setTimeout(() => ($("status").textContent = ""), 5000);
};
function pane(id) {
  main.dataset.show = id;
  for (const b of all("[data-pane]")) b.setAttribute("aria-pressed", b.dataset.pane === id);
}
all("[data-pane]").forEach((b) => (b.onclick = () => pane(b.dataset.pane)));
function snapshot() {
  return { p: structuredClone(p), lane, index, pos };
}
function restore(state, changed = true) {
  pause();
  ({ p, lane, index, pos } = state);
  dirty = changed;
  editing = null;
  draw();
}
function history(from, to) {
  if (!from.length) return;
  to.push(snapshot());
  restore(from.pop());
}
$("undo").onclick = () => history(undo, redo);
$("redo").onclick = () => history(redo, undo);
function edit(action, field = null) {
  pause();
  const before = snapshot();
  try {
    const oldLane = lane;
    action();
    if (
      p.format === "videpm/1" &&
      p.a1.length &&
      before.p.a1.length &&
      (field === "fps" || (lane === "scenes" && oldLane === "scenes")) &&
      !p.a1[0].start &&
      T.length(before.p, before.p.a1[0]) === T.total(before.p)
    )
      p.a1[0].seconds = total() / p.fps;
    T.validate(p);
    p.format = T.write(p).format;
  } catch (e) {
    restore(before, dirty);
    notify(e.message);
    return false;
  }
  if (!field || editing !== field) undo.push(before);
  if (undo.length > 80) undo.shift();
  editing = field;
  redo.length = 0;
  dirty = true;
  draw(field);
  return true;
}
function pick(l, i, at) {
  lane = l;
  index = i;
  const r = selected();
  pos = clamp(at ?? r.start, 0, total() - 1);
}
function insert(c, l, frame) {
  if (l === "scenes") {
    const i = frame === undefined ? (lane === l ? index + 1 : p.scenes.length) : insertion(frame);
    p.scenes.splice(i, 0, c);
    pick(l, i);
  } else {
    let at = frame ?? pos;
    if (frame === undefined) {
      for (const r of T.rows(p, l)) if (at < r.end && at + T.length(p, c) > r.start) at = r.end;
    }
    c.start = at / p.fps;
    p[l].push(c);
    p[l].sort((a, b) => a.start - b.start);
    pick(l, p[l].indexOf(c));
  }
}
function insertion(frame) {
  return T.rows(p, "scenes").filter((r) => frame >= (r.start + r.end) / 2).length;
}
function move(i) {
  const arr = p.scenes;
  arr.splice(i, 0, ...arr.splice(index, 1));
  pick(lane, i);
}
$("up").onclick = () => edit(() => move(index - 1));
$("down").onclick = () => edit(() => move(index + 1));
$("split").onclick = () =>
  edit(() => {
    T.split(p, selected(), pos);
    index++;
  });
$("duplicate").onclick = () =>
  edit(() => {
    const r = selected();
    insert({ ...r.c }, lane, lane === "scenes" ? undefined : r.end);
  });
$("remove").onclick = () =>
  edit(() => {
    p[lane].splice(index, 1);
    if (p[lane].length) pick(lane, Math.min(index, p[lane].length - 1));
    else pick("scenes", 0, pos);
  });
function inspector(skip) {
  const { c, start, i } = selected(),
    visual = lane === "scenes",
    audio = c.kind === "audio";
  const fields = {
    text: label(c),
    seconds: c.seconds,
    start: start / p.fps,
    offset: c.offset ?? 0,
    gain: Math.round((c.gain ?? 1) * 100),
    fps: p.fps,
    preset: p.preset,
    name: p.name ?? "Dự án chưa đặt tên",
  };
  for (const [id, v] of Object.entries(fields))
    if (id !== skip) $(id).value = typeof v === "number" ? +v.toFixed(6) : v;
  $("caption").textContent = c.kind === "title" ? "Nội dung" : "Tệp trong dự án";
  $("text").maxLength = c.kind === "title" ? 280 : 1024;
  $("kind").textContent = {
    image: "Ảnh",
    title: visual ? "Thẻ chữ" : "Chữ phủ",
    audio: "Âm thanh",
    video: "Phim",
  }[c.kind];
  $("seconds").max = visual ? 120 : 900;
  $("gainField").hidden = !audio;
  $("offsetField").hidden = !audio && c.kind !== "video";
  $("linkField").hidden = c.kind === "title";
  $("start").disabled = visual;
  $("order").hidden = !visual;
  $("up").disabled = i === 0;
  $("down").disabled = i === p.scenes.length - 1;
  $("remove").disabled = visual && p.scenes.length === 1;
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
  $("resolution").textContent =
    { doc: "1080 × 1920", ngang: "1920 × 1080", vuong: "1080 × 1080" }[p.preset] +
    " · " +
    p.fps +
    " fps";
  $("total").textContent =
    p.scenes.length + " cảnh · " + total() + " khung · " + (total() / p.fps).toFixed(2) + " giây";
}
for (const id of ["text", "name", "seconds", "start", "gain", "offset", "fps", "preset"]) {
  const el = $(id);
  el.onblur = () => {
    editing = null;
  };
  const update = () =>
    edit(() => {
      const c = selected().c;
      const v = el.value;
      if (id === "fps") {
        pos = Math.round((pos * Number(v)) / p.fps);
        p.fps = Number(v);
      } else if (id === "name" || id === "preset") p[id] = v;
      else if (id === "text") c[c.kind === "title" ? "text" : "src"] = v;
      else {
        if (!v) throw Error("Nhập giá trị số.");
        c[id] = id === "gain" ? Number(v) / 100 : Number(v);
        if (id === "start") {
          p[lane].sort((a, b) => a.start - b.start);
          pick(lane, p[lane].indexOf(c));
        }
      }
    }, id);
  el.onkeydown = (e) => {
    if (e.key === "Enter") el.blur();
  };
  if (id === "name" || id === "text") {
    el.oninput = () => {
      if (
        id === "name" ||
        (selected().c.kind === "title" && el.value.trim() && [...el.value].length <= 140)
      )
        update();
    };
    el.onchange = () => {
      if (id === "text" && label(selected().c) !== el.value) update();
    };
  } else el.onchange = update;
}

// Only local File objects can supply media. Paths in JSON are labels, never URLs.
function bind(name, file) {
  const previous = files.get(name);
  if (previous) URL.revokeObjectURL(previous.url);
  const asset = { url: URL.createObjectURL(file), kind: T.kind(file.name) };
  files.set(name, asset);
  if (asset.kind !== "audio") return;
  const audio = new Audio(asset.url);
  audio.onloadedmetadata = () => {
    asset.duration = audio.duration;
  };
  // Bound the memory spent on waveform generation on low-end machines.
  audio.ondurationchange = async () => {
    if (!Number.isFinite(audio.duration) || audio.duration > 90 || file.size > 8000000 || asset.decoding)
      return;
    asset.decoding = true;
    try {
      const context = new OfflineAudioContext(1, 1, 8000);
      const buffer = await context.decodeAudioData(await file.arrayBuffer());
      const samples = buffer.getChannelData(0);
      asset.peaks = new Float32Array(Math.ceil(samples.length / 80));
      for (let i = 0; i < samples.length; i++) {
        const j = Math.floor(i / 80);
        asset.peaks[j] = Math.max(asset.peaks[j], Math.abs(samples[i]));
      }
      if (files.get(name) === asset && !gesture) timeline();
    } catch {
      /* The browser can sometimes play a file it cannot decode to PCM. */
    }
  };
}
function addMedia(name, l, frame) {
  const file = files.get(name);
  const c = { kind: file.kind, src: name, seconds: 3 };
  if (c.kind === "audio") {
    if (!l) {
      const available = ["a1", "a2"].find((k) => !p[k].length);
      l = available ?? (lane === "a2" ? lane : "a1");
    }
    c.seconds =
      Math.max(
        1,
        Math.min(Math.round((file.duration || total() / p.fps) * p.fps), total() - (frame ?? pos)),
      ) / p.fps;
  } else l ??= "scenes";
  edit(() => insert(c, l, frame));
}
let requestedLane;
function importFiles(list) {
  const audioLane = requestedLane;
  requestedLane = undefined;
  for (const f of list) {
    if (!T.kind(f.name) || files.has(f.name)) {
      notify("Tệp trùng tên hoặc chưa hỗ trợ. Dùng Liên kết lại để thay nguồn.");
      continue;
    }
    bind(f.name, f);
    tab = T.kind(f.name) === "audio" ? "sound" : "visual";
    addMedia(f.name, tab === "sound" ? audioLane : undefined);
  }
  bin();
}
const accepts = $("asset").accept;
$("asset").oncancel = () => {
  requestedLane = undefined;
  $("asset").accept = accepts;
};
$("asset").onchange = (e) => {
  importFiles(e.target.files);
  e.target.value = "";
  $("asset").accept = accepts;
};
$("link").onchange = (e) => {
  const f = e.target.files[0],
    c = selected().c;
  e.target.value = "";
  if (!f) return;
  if (f.name !== c.src.split(/[\\/]/).pop())
    return notify("Chọn đúng tên tệp gốc hoặc sửa đường dẫn trước.");
  bind(c.src, f);
  draw();
  bin();
};
function bin() {
  const target = $("bin");
  target.replaceChildren();
  for (const b of all("[data-tab]")) b.setAttribute("aria-pressed", b.dataset.tab === tab);
  if (tab === "title") {
    for (const l of ["titles", "scenes"]) {
      const b = create("button", l === "titles" ? "Thêm chữ phủ" : "Thêm thẻ chữ");
      b.id = l === "titles" ? "addTitle" : "add";
      b.className = "wide";
      icon(b, "text");
      b.onclick = () => {
        edit(() =>
          insert(card("Cảnh mới", l === "titles" ? Math.min(3, (total() - pos) / p.fps) : 3), l),
        );
        pane("inspector");
        $("text").select();
      };
      target.append(b);
    }
    return;
  }
  for (const [name, file] of files) {
    if ((file.kind === "audio") !== (tab === "sound")) continue;
    const b = create("button"),
      thumb = create("div");
    b.className = "tile";
    b.draggable = true;
    b.ondragstart = (e) => e.dataTransfer.setData("application/x-videpm", name);
    b.onclick = () => addMedia(name);
    if (file.kind === "audio") icon(thumb, "sound");
    else {
      const media = create(file.kind === "image" ? "img" : "video");
      media.muted = true;
      media.preload = "metadata";
      media.draggable = false;
      media.src = file.url;
      thumb.append(media);
    }
    b.append(thumb, create("span", name));
    b.title = "Thêm " + name;
    target.append(b);
  }
  if (tab === "sound") {
    const field = create("label", "Tệp âm thanh chung");
    field.className = "wide";
    const input = create("input");
    input.id = "audio";
    input.placeholder = "Ví dụ  loi-doc.wav";
    const shared = p.a1.length === 1 && p.format === "videpm/1";
    input.disabled = p.a1.length > 0 && !shared;
    input.value = shared ? p.a1[0].src : "";
    input.onchange = () => {
      const src = input.value;
      edit(() => {
        if (src) {
          p.a1 = [{ kind: "audio", src, seconds: total() / p.fps, start: 0 }];
          pick("a1", 0, pos);
        } else {
          p.a1 = [];
          pick("scenes", 0, pos);
        }
      });
      bin();
    };
    field.append(input);
    target.append(field);
    target.append(
      create(
        "p",
        input.disabled
          ? "Chọn clip trên rãnh để sửa từng đoạn."
          : "Nhập đường dẫn tương đối hoặc chọn tệp trên máy để nghe thử.",
      ),
    );
  }
  if (!target.childElementCount) {
    const b = create("button", "Thêm thẻ chữ");
    b.className = "wide";
    icon(b, "text");
    b.onclick = () => edit(() => insert(card("Cảnh mới"), "scenes"));
    target.append(b);
    target.append(create("p", "Thả ảnh hoặc phim vào đây. Tư liệu chỉ nằm trên máy của bạn."));
  }
}
all("[data-tab]").forEach(
  (b) =>
    (b.onclick = () => {
      tab = b.dataset.tab;
      bin();
    }),
);
document.ondragover = (e) => e.preventDefault();
document.ondrop = (e) => {
  e.preventDefault();
  const name = e.dataTransfer.getData("application/x-videpm");
  const dest = e.target.closest(".lane")?.dataset.lane;
  if (files.has(name) && dest) addMedia(name, dest, atX(e.clientX));
  else if (e.dataTransfer.files.length) importFiles(e.dataTransfer.files);
};

let playing = false,
  muted = false,
  epoch,
  request,
  visualKey,
  lastFrame;
const sounds = new Map();
function syncMedia(media, r) {
  const offset = r.c.kind === "video" ? T.frame(p, r.c.offset || 0) / p.fps : r.c.offset || 0;
  const target = offset + (pos - r.start) / p.fps;
  function sync() {
    if (!media.readyState) return;
    const seconds = Math.min(target, Math.max(0, media.duration - 0.001));
    if (Math.abs(media.currentTime - seconds) > (playing ? 0.12 : 0.0001)) media.currentTime = seconds;
    if (playing && target < media.duration) {
      if (media.paused)
        media.play().catch((e) => {
          if (e.name !== "AbortError") notify("Trình duyệt không phát được tệp này.");
        });
    } else media.pause();
  }
  media.onloadedmetadata = sync;
  sync();
}
function detach(m) {
  if (!m) return;
  m.onloadedmetadata = m.onerror = null;
  m.pause();
  m.removeAttribute("src");
  m.load();
}
function preview() {
  const here = (l) => T.rows(p, l).find((r) => r.start <= pos && r.end > pos);
  const r = here("scenes"),
    box = $("visual");
  const c = r.c,
    file = files.get(c.src);
  const key = JSON.stringify([c.kind, label(c), file?.url]);
  if (key !== visualKey) {
    visualKey = key;
    detach(box.querySelector("video"));
    box.replaceChildren();
    box.className = c.kind === "title" ? "card" : "";
    if (file && c.kind !== "title") {
      const m = create(c.kind === "image" ? "img" : "video");
      m.muted = true;
      m.playsInline = true;
      m.src = file.url;
      m.onerror = () => notify("Không xem được tệp " + c.src);
      box.append(m);
    } else box.append(create("strong", c.kind === "title" ? c.text : "Cần liên kết · " + c.src));
    layout();
  }
  const video = box.querySelector("video");
  if (video) syncMedia(video, r);
  const text = here("titles")?.c.text ?? "";
  if ($("overlay").textContent !== text) $("overlay").textContent = text;
  for (const l of ["a1", "a2"]) {
    const a = here(l),
      url = files.get(a?.c.src)?.url;
    let media = sounds.get(l);
    if (media && media.src !== url) {
      detach(media);
      sounds.delete(l);
      media = null;
    }
    if (!url) continue;
    if (!media) {
      media = new Audio(url);
      media.onerror = () => notify("Không nghe được " + a.c.src);
      sounds.set(l, media);
    }
    media.volume = a.c.gain ?? 1;
    media.muted = muted;
    syncMedia(media, a);
  }
}
function layout() {
  const host = $("monitor"),
    screen = $("screen");
  const ratio = { doc: 9 / 16, ngang: 16 / 9, vuong: 1 }[p.preset];
  const w = Math.max(0, Math.min(host.clientWidth - 16, ratio * (host.clientHeight - 16)));
  screen.style.width = w + "px";
  screen.style.height = w / ratio + "px";
  const title = $("visual").querySelector("strong");
  if (title && w) {
    let size = Math.min(w, w / ratio) * 0.11;
    title.style.fontSize = size + "px";
    while (title.offsetHeight > (w / ratio) * 0.55 && size > 7) title.style.fontSize = --size + "px";
  }
}
new ResizeObserver(layout).observe($("monitor"));
function pause() {
  playing = false;
  cancelAnimationFrame(request);
  $("visual").querySelector("video")?.pause();
  for (const m of sounds.values()) m.pause();
  icon($("play"), "play");
}
function play() {
  if (playing) return pause();
  pane("player");
  if (pos === total() - 1) pos = 0;
  if (rows().some((r) => r.c.kind === "audio" && !files.has(r.c.src)))
    notify("Cần liên kết lại tệp âm thanh để nghe.");
  playing = true;
  icon($("play"), "pause");
  epoch = performance.now() - (pos * 1000) / p.fps;
  lastFrame = -1;
  function step() {
    const f = Math.floor((performance.now() - epoch) * p.fps);
    if (f >= total()) {
      pause();
      seek(total() - 1);
      return;
    }
    if (f !== lastFrame) {
      seek(f);
      lastFrame = f;
    }
    request = requestAnimationFrame(step);
  }
  step();
}
$("play").onclick = play;
$("prev").onclick = () => {
  pause();
  seek(pos - 1);
};
$("next").onclick = () => {
  pause();
  seek(pos + 1);
};
$("mute").onclick = () => {
  muted = !muted;
  icon($("mute"), muted ? "silent" : "volume");
  preview();
};
$("expand").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("player").requestFullscreen();
  } catch {
    notify("Trình duyệt không hỗ trợ toàn màn hình.");
  }
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});

const view = $("viewport"),
  sheet = $("sheet"),
  pad = 22;
const px = (frame) => pad + frame * scale;
const atX = (x) => Math.max(0, Math.round((x - sheet.getBoundingClientRect().left - pad) / scale));
const two = (n) => String(n).padStart(2, "0");
function clock(f, frames = true) {
  return [
    two(Math.floor(f / (60 * p.fps))),
    two(Math.floor(f / p.fps) % 60),
    ...(frames ? [two(f % p.fps)] : []),
  ].join(":");
}
function seek(f, follow = true) {
  pos = clamp(f, 0, total() - 1);
  $("time").textContent = clock(pos);
  $("end").textContent = "/ " + clock(total());
  $("head").style.left = px(pos) + "px";
  $("ruler").setAttribute("aria-valuenow", pos);
  $("frame").textContent = "F " + pos;
  const r = selected();
  $("split").disabled = pos <= r.start || pos >= r.end;
  if (follow && (px(pos) < view.scrollLeft + 8 || px(pos) > view.scrollLeft + view.clientWidth - 8))
    view.scrollLeft = px(pos) - view.clientWidth * 0.25;
  preview();
}
function wave(node, r) {
  const peaks = files.get(r.c.src)?.peaks;
  if (!peaks) return;
  const canvas = create("canvas");
  canvas.width = clamp(Math.round((r.end - r.start) * scale), 1, 2400);
  canvas.height = 28;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#67dec4";
  const step = ((r.end - r.start) * 100) / p.fps / canvas.width;
  for (let x = 0; x < canvas.width; x += 3) {
    const start = Math.floor((r.c.offset || 0) * 100 + x * step);
    let h = 0;
    for (let k = start; k < start + 3 * step; k++) h = Math.max(h, peaks[k] || 0);
    h = Math.max(1, h * 28 * (r.c.gain ?? 1));
    ctx.fillRect(x, 14 - h / 2, 2, h);
  }
  node.append(canvas);
}
function ticks() {
  const ruler = $("ruler");
  ruler.replaceChildren();
  const step = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900].find((s) => s * p.fps * scale >= 65) || 900;
  const unit = (step * p.fps) / 5;
  const from = Math.max(0, Math.floor((view.scrollLeft - pad) / scale / unit) - 5);
  const until = Math.ceil((view.scrollLeft + view.clientWidth) / scale / unit) + 5;
  for (let i = from; i <= until; i++) {
    const tick = create("div");
    tick.className = "tick";
    tick.style.left = px(i * unit) + "px";
    if (i % 5 === 0) tick.append(create("b", clock(Math.round(i * unit), false)));
    ruler.append(tick);
  }
}
view.onscroll = ticks;
function timeline() {
  const list = rows();
  const end = Math.max(...list.map((r) => r.end));
  if (end > total() && !$("total").textContent.includes("nền đỏ"))
    $("total").textContent += " · Phần nền đỏ nằm ngoài bản xuất.";
  const fit = Math.max(1, view.clientWidth - pad * 2) / end;
  scale = fit * Math.pow(Math.max(1, Math.max(360 / p.fps, fit * 4) / fit), zoom / 100);
  sheet.style.width = Math.ceil(px(end) + pad) + "px";
  sheet.style.backgroundImage =
    "linear-gradient(to right,transparent " + px(total()) + "px,#372028 " + px(total()) + "px)";
  $("zoom").value = zoom;
  $("ruler").setAttribute("aria-valuemax", total() - 1);
  ticks();
  for (const l of all(".lane")) {
    l.replaceChildren();
    const key = l.dataset.lane;
    if (p[key].length) continue;
    const add = create("button", key === "titles" ? "Thêm chữ phủ" : "Thêm âm thanh");
    add.className = "empty";
    icon(add, "plus");
    add.onclick = () => {
      if (key === "titles") {
        tab = "title";
        bin();
        $("addTitle").click();
      } else {
        requestedLane = key;
        $("asset").accept = ".wav,.mp3,.flac,.ogg,.m4a";
        $("asset").click();
      }
    };
    l.append(add);
  }
  for (const r of list) {
    const { c, i, lane: l, start, end } = r;
    const node = create("button"),
      width = (end - start) * scale;
    node.className = "clip" + (width < 31 ? " tiny" : "");
    node.dataset.i = i;
    node.style.left = px(start) + "px";
    node.style.width = width + "px";
    node.title = label(c) + " · " + clock(start) + " – " + clock(end);
    node.setAttribute("aria-current", String(l === lane && i === index));
    node.append(create("span", label(c)));
    if (l === "scenes") {
      const strip = create("div");
      strip.className = "strip" + (c.kind === "title" ? " cardbg" : "");
      if (c.kind === "image" && files.has(c.src))
        strip.style.backgroundImage = 'url("' + files.get(c.src).url + '")';
      if (c.kind !== "image" || !files.has(c.src)) {
        icon(strip, c.kind === "title" ? "text" : c.kind === "image" ? "image" : "film");
        strip.append(document.createTextNode(((end - start) / p.fps).toFixed(2) + " s"));
      }
      node.append(strip);
    }
    if (c.kind === "audio") wave(node, r);
    for (const edge of ["left", "right"]) {
      const handle = create("i");
      handle.className = "handle";
      handle.dataset.edge = edge;
      node.append(handle);
    }
    node.onclick = (e) => {
      if (e.detail === 0) {
        pause();
        pick(l, i);
        draw();
      }
    };
    node.ondblclick = () => pane("inspector");
    document.querySelector('[data-lane="' + l + '"]').append(node);
  }
}
function draw(skip) {
  inspector(skip);
  timeline();
  layout();
  seek(pos);
  if (tab === "sound" && (!skip || ["start", "seconds", "gain", "offset"].includes(skip))) bin();
}
function zoomTo(value, anchor = pos) {
  const screenX = px(anchor) - view.scrollLeft;
  zoom = clamp(value, 0, 100);
  timeline();
  view.scrollLeft = px(anchor) - screenX;
  seek(pos, false);
}
$("zoom").oninput = (e) => zoomTo(+e.target.value);
$("plus").onclick = () => zoomTo(zoom + 10);
$("minus").onclick = () => zoomTo(zoom - 10);
$("fit").onclick = () => zoomTo(0);
view.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey) {
      e.preventDefault();
      zoomTo(zoom - Math.sign(e.deltaY) * 5, atX(e.clientX));
    }
  },
  { passive: false },
);
new ResizeObserver(() => {
  timeline();
  seek(pos);
}).observe(view);
$("snap").onclick = () => {
  const b = $("snap");
  b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
};
function snap(f, r, duration = 0) {
  if ($("snap").getAttribute("aria-pressed") !== "true") return f;
  const points = [
    0,
    pos,
    ...rows()
      .filter((x) => x.c !== r.c)
      .flatMap((x) => [x.start, x.end]),
  ];
  let delta = 7 / scale;
  for (const point of points)
    for (const edge of [f, f + duration])
      if (Math.abs(point - edge) < Math.abs(delta)) delta = point - edge;
  return Math.abs(delta) * scale < 6.999 ? f + delta : f;
}
sheet.onpointerdown = (e) => {
  if (gesture || e.button !== 0 || !e.isPrimary || e.target.closest(".empty")) return;
  pause();
  const node = e.target.closest(".clip");
  const at = atX(e.clientX);
  const g = (gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, at, node });
  sheet.setPointerCapture(e.pointerId);
  if (!node) {
    seek(at, false);
    return;
  }
  node.focus({ preventScroll: true });
  pick(node.parentElement.dataset.lane, +node.dataset.i, pos);
  g.r = selected();
  g.edge = e.target.dataset.edge;
  all(".clip").forEach((n) => n.setAttribute("aria-current", n === node));
  inspector();
};
sheet.onpointermove = (e) => {
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  const { node, r, edge } = g;
  if (!node) {
    seek(atX(e.clientX), false);
    return;
  }
  if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 4) return;
  g.moved = true;
  const rect = view.getBoundingClientRect();
  if (e.clientX < rect.left + 12) view.scrollLeft -= 12;
  if (e.clientX > rect.right - 12) view.scrollLeft += 12;
  const at = atX(e.clientX),
    delta = at - g.at,
    duration = r.end - r.start;
  node.classList.add("dragging");
  g.dest = document.elementFromPoint(e.clientX, e.clientY)?.closest(".lane")?.dataset.lane;
  g.start = r.start;
  g.end = r.end;
  if (edge === "left") {
    const min = ["video", "audio"].includes(r.c.kind)
      ? r.start - Math.floor((r.c.offset || 0) * p.fps + 1e-6)
      : 0;
    g.start = clamp(snap(r.start + delta, r), Math.max(0, min), r.end - 1);
  } else if (edge === "right") {
    g.end = Math.max(r.start + 1, snap(r.end + delta, r));
  } else if (lane === "scenes") {
    const slot = insertion(at);
    g.slot = slot > index ? slot - 1 : slot;
    g.start = T.rows(p, lane)[slot]?.start ?? total();
    node.style.transform = "translateX(" + delta * scale + "px)";
  } else {
    g.start = Math.max(0, snap(r.start + delta, r, duration));
    g.end = g.start + duration;
    if (r.c.kind === "audio" && ["a1", "a2"].includes(g.dest))
      node.style.transform =
        "translateY(" +
        (document.querySelector('[data-lane="' + g.dest + '"]').offsetTop -
          node.parentElement.offsetTop) +
        "px)";
  }
  if (edge || lane !== "scenes") {
    node.style.left = px(g.start) + "px";
    node.style.width = (g.end - g.start) * scale + "px";
  }
  $("guide").hidden = false;
  $("guide").style.left = px(edge === "right" ? g.end : g.start) + "px";
};
let lastTap;
function finish(e, cancel = false) {
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  gesture = null;
  $("guide").hidden = true;
  if (cancel) {
    draw();
    return;
  }
  if (!g.node) return;
  if (!g.moved) {
    seek(clamp(g.at, g.r.start, g.r.end - 1));
    if (e.pointerType === "touch" && g.node === lastTap?.node && performance.now() - lastTap.time < 400)
      pane("inspector");
    lastTap = { node: g.node, time: performance.now() };
    return;
  }
  edit(() => {
    if (g.edge) {
      T.trim(p, g.r, g.start, g.end);
      const r = selected();
      pos = g.edge === "left" ? r.start : r.end - 1;
    } else if (lane === "scenes") move(g.slot);
    else {
      const dest = g.r.c.kind === "audio" && ["a1", "a2"].includes(g.dest) ? g.dest : lane;
      const [c] = p[lane].splice(index, 1);
      insert(c, dest, g.start);
    }
  });
}
sheet.onpointerup = (e) => finish(e);
sheet.onpointercancel = sheet.onlostpointercapture = (e) => finish(e, true);

function loadProject(next) {
  pause();
  for (const a of files.values()) URL.revokeObjectURL(a.url);
  files.clear();
  undo.length = redo.length = 0;
  dirty = false;
  zoom = 0;
  editing = null;
  p = next;
  pick("scenes", 0);
  tab = "visual";
  bin();
  draw();
  pane("player");
}
$("new").onclick = () => {
  if (!dirty || confirm("Bỏ các thay đổi chưa lưu và tạo dự án mới?")) loadProject(initial());
};
$("open").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    if (f.size > 1000000) throw Error("JSON vượt quá 1 MB.");
    const next = T.read(JSON.parse(await f.text()));
    if (!dirty || confirm("Bỏ các thay đổi chưa lưu và mở dự án?")) loadProject(next);
  } catch (e) {
    notify("Không thể mở JSON. Đã giữ bản đang dựng. " + e.message);
  }
};
$("save").onclick = () => {
  const data = T.write(p);
  const file = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  if (file.size > 1000000) return notify("JSON vượt quá 1 MB.");
  const link = create("a");
  link.href = URL.createObjectURL(file);
  link.download = "du-an.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  dirty = false;
  notify("Đã yêu cầu tải " + data.format + ". Giữ tệp gốc cùng dự án.");
};
$("help").onclick = () => {
  pause();
  $("manual").showModal();
};
window.onbeforeunload = (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = true;
  }
};
document.onkeydown = (e) => {
  if ($("manual").open || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.altKey || e.isComposing)
    return;
  if (gesture) {
    if (e.key === "Escape") finish({ pointerId: gesture.id }, true);
    return;
  }
  const k = e.key.toLowerCase();
  const id =
    e.metaKey || e.ctrlKey
      ? { z: e.shiftKey ? "redo" : "undo", y: "redo", b: "split", s: "save" }[k]
      : {
          " ": "play",
          arrowleft: "prev",
          arrowright: "next",
          delete: "remove",
          home: "home",
          end: "end",
        }[k];
  if (!id) return;
  e.preventDefault();
  if (id === "home" || id === "end") {
    pause();
    seek(id === "home" ? 0 : total() - 1);
  } else $(id).click();
};
pane("player");
bin();
draw();
