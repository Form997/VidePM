# VidePM Core Technology — Đặc tả công nghệ lõi
Trạng thái: đề xuất kỹ thuật, chưa triển khai hoặc nghiệm thu. Mục tiêu Windows CPU yếu, phim dọc 40 phút 60 fps. Các tên V-* là tên kiến trúc đề xuất, không phải công nghệ độc quyền đã được chứng minh.

## 1. Mười hai bộ máy
| Engine | Thuật toán và trách nhiệm | API đề xuất | Kiểm thử |
|---|---|---|---|
| V-Core | DAG, topological sort, scheduling, retry, resource budget | submit(job), cancel(id), resume(id) | cycle, crash, concurrency |
| V-Graphics | matrix transforms, rasterization, alpha compositing, linear color | composite(layers, frame) | pixel golden, alpha, aspect ratio |
| V-Generation | diffusion adapters, conditioning, seed/model provenance | generate(request) | schema, identity, rights |
| V-Motion | FK/IK, SLERP, spline, constraints, optical flow | pose_at(rig, frame) | joint limits, foot sliding |
| V-Physics | fixed timestep, collision, XPBD, buoyancy | step(state, dt) | penetration, stability |
| V-World | scene graph, state transitions, event sourcing | apply(event), snapshot(frame) | replay, continuity |
| V-Memory | SQLite, SHA-256, immutable asset versions | resolve(id, version) | corruption, migration |
| V-Audio | PCM, FFT/STFT, resampling, mixing, ducking | mix(tracks, range) | clipping, silence, markers |
| V-Language | Unicode NFC, dialogue, subtitles, phoneme/viseme | align(text, audio) | Vietnamese, timing |
| V-Time | rational timebase, integer frame/sample mapping | sample_at(frame) | boundary, drift |
| V-Render | streaming, FFmpeg, normalized clips, concat | render(job), assemble(clips) | decode, frame count |
| V-Quality | independent validation, provenance, approvals | validate(artifact, policy) | injected defects, fail closed |

## 2. Hợp đồng dữ liệu
Job: schema_version, job_id, engine_version, inputs[{asset_id, sha256}], config, dependencies, resource_budget, outputs, status, logs. Asset: UUID, version, sha256, media_type, source, license, approval. Shot: start_frame, end_frame_exclusive, scene_snapshot, camera, tracks, audio_mode. Không ghi đè asset đã duyệt. Cache key là SHA-256 của manifest chuẩn hóa, hash đầu vào và phiên bản engine. Ghi tệp tạm cùng volume, xác minh rồi thay thế nguyên tử; không đánh dấu hoàn thành trước kiểm định.

## 3. Toán học và mã tham chiếu
V-Time: t=n/fps, sample=round(n*48000/fps) với quy tắc làm tròn thống nhất. 60 fps tương ứng 800 sample/kênh/frame; 2400 giây = 144000 frame và 115200000 sample/kênh. Dùng mốc tuyệt đối, không cộng float.
```python
from fractions import Fraction

def sample_at(frame: int, fps: Fraction, hz: int = 48000) -> int:
    if frame < 0 or fps <= 0 or hz <= 0:
        raise ValueError("invalid timebase")
    return round(Fraction(frame * hz, 1) / fps)

assert sample_at(144000, Fraction(60)) == 115200000
```
Ví dụ chưa được chạy trong lần cập nhật này.
V-Graphics: p_clip=PVMp; với nền đục, alpha thẳng trong không gian tuyến tính C=αF+(1−α)B. Kiểm tra chuyển đổi màu và premultiplication.
V-Motion: smoothstep 3t²−2t³, quaternion SLERP theo cung ngắn, IK có giới hạn khớp; kiểm tra tiếp xúc tay/đạo cụ và chân/sàn.
V-Physics: tích phân bước cố định; XPBD dùng compliance theo dt²; kiểm tra va chạm và sai số, không coi mô phỏng đơn giản là CFD chính xác.
V-World: S_next=F(S,action,environment); trạng thái xác định là nguồn sự thật, mô hình sinh chỉ đề xuất thay đổi. Event có sequence, frame, entity, operation, payload, precondition. Snapshot và replay; lưu camera, pose, vật liệu, đạo cụ, thời tiết và diễn biến.
V-Audio: mix PCM theo sample, gain automation, limiter, đo LUFS/true peak; phân biệt im lặng chủ động với mất tiếng. AAC priming phải được tính khi kiểm tra PTS.
V-Core: ready queue theo dependency; giới hạn RAM/CPU, khóa job, retry có giới hạn, hủy an toàn. Không chạy shell từ manifest.

## 4. Sở hữu công nghệ và adapter
VidePM sở hữu schema, timeline, state machine, scheduler, cache/recovery, quy tắc continuity, compositing cơ bản, QC và API. FFmpeg, Blender, OpenCV, ONNX, model sinh tạo là dependency/adapter có phiên bản và giấy phép. Không viết lại codec đã trưởng thành. Python trước; C++/Rust/SIMD chỉ sau profiling. Không bắt buộc GPU hoặc tải model nặng.

## 5. Pipeline và tài nguyên
Nghiên cứu/duyệt nguồn → kịch bản → scene graph → asset → motion/physics → render pass → composite → mix/subtitle → QC → xuất MP4. Proxy 360×640, nhẹ 540×960, đích 1080×1920; H.264/AAC 48 kHz, 2 luồng CPU mặc định. Chia nhóm 5 phút, checkpoint từng shot, stream dữ liệu; không giữ 144000 frame RGB trong RAM. Giữ bản xuất cũ đến khi bản mới đạt kiểm định. Kiểm tra đường dẫn Unicode Windows, disk budget và lỗi quyền.

## 6. Cổng nghiệm thu
- Timeline 2400 giây, vượt giới hạn, frame/sample chính xác.
- FFmpeg/FFprobe: decode, kích thước, frame count, PTS, audio, marker đầu/giữa/cuối và điểm nối; mục tiêu lệch ≤1 frame.
- Crash, lỗi ghi kép, cache hỏng, nguồn thay đổi, khóa đồng thời, thiếu đĩa, bảo toàn đầu ra cũ.
- Pixel golden, pose/joint/contact, replay trạng thái, continuity nhân vật, quyền tư liệu, phụ đề tiếng Việt.
- Benchmark CPU/RAM/đĩa/thời gian trên Windows và proxy 40 phút; không suy diễn full HD từ proxy.
- Duyệt độc lập nghệ thuật và quyền sử dụng; không tự phê duyệt AI.

## 7. Lộ trình triển khai
P0: V-Time, V-Core, V-Memory/cache, V-Render, V-Quality — nền tảng phim dài và phục hồi.
P1: V-Graphics, V-Audio, V-Language — compositing, mix, subtitle.
P2: V-World, V-Motion, V-Physics — scene graph, rig và trạng thái xuyên tập.
P3: V-Generation — adapter AI, neural graphics, 3D/4D, chỉ khi có baseline và benchmark.
Mỗi giai đoạn yêu cầu mã nguồn, unit/integration tests, dữ liệu tổng hợp, benchmark và tài liệu API. Giữ tương thích videpm/1 hoặc migration rõ ràng. Tài liệu này không thay thế bản vá videpm.py; chưa có kiểm thử mới và không tự gộp main.
