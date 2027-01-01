# VidePM Studio — Đặc tả kỹ thuật sản xuất phim

> Trạng thái: đề xuất kiến trúc, không phải chức năng đã nghiệm thu. Mục tiêu Windows CPU cấu hình yếu, phim dọc 40 phút, 60 fps. Kinh nghiệm từ Mê Câu Ngân Hà, Một hũ nắng gửi Út, Ngày Tết và hành trình ẩm thực Việt Nam; chưa kiểm chứng lại toàn bộ mã nguồn các phim.

## 1. Kiến trúc
Core điều phối DAG tác vụ: nghiên cứu → kịch bản → tài nguyên → chuyển động → âm thanh → compositing → render → kiểm định → xuất bản. Mỗi tác vụ khai báo đầu vào, đầu ra, phiên bản thuật toán, mã băm, giới hạn RAM/CPU, trạng thái và lỗi. Adapter tùy chọn cho FFmpeg, Blender, ComfyUI, ONNX; không bắt buộc GPU. SQLite lưu metadata, JSON trao đổi, tài nguyên lưu trên đĩa. Không tải mô hình lớn tự động.

## 2. Tiền kỳ và nguồn tư liệu
Kịch bản phân cấp series/episode/sequence/scene/shot. Mỗi cảnh có ID, mục tiêu, địa điểm, nhân vật, hành động, camera, lời thoại, thời lượng, nguồn tham chiếu và trạng thái duyệt. Tư liệu địa danh, nhạc cụ, món ăn phải có URL, ngày truy cập, giấy phép, ảnh tham chiếu và người duyệt. Không suy diễn chi tiết thiếu nguồn; đặc biệt cầu Cái Răng, đờn kìm, tượng Cao Văn Lầu. Chặn xuất bản khi quyền tư liệu chưa xác nhận.

## 3. Tạo ảnh
Adapter text-to-image, image-to-image, inpainting, outpainting, ControlNet, reference conditioning, depth, segmentation, multi-view, super-resolution. Lưu model/version, seed, prompt, negative prompt, kích thước, sampler, tham chiếu và hash đầu ra. Seed không bảo đảm đồng nhất giữa model hoặc thiết bị. Khóa turnaround chính diện/nghiêng/sau, biểu cảm, tỷ lệ, trang phục, màu da/tóc, đạo cụ; phiên bản mới không ghi đè bản đã duyệt. Đánh giá tương đồng mặt, hình thể, màu, trang phục bằng trọng số hiệu chỉnh trên dữ liệu thật; duyệt thủ công.

## 4. Xử lý ảnh
Pillow/OpenCV/NumPy: EXIF orientation, ICC, RGB/RGBA, Gaussian/bilateral/median, Canny, morphology, alpha matting, histogram matching, registration, perspective transform, temporal denoising. Giữ bản gốc bất biến; ghi chuỗi phép biến đổi. Compositing lớp nền, trung cảnh, nhân vật, đạo cụ, ánh sáng; alpha premultiplied nhất quán, xử lý màu tuyến tính khi hòa trộn, chuyển sang BT.709 khi xuất SDR. Kiểm tra ảnh hỏng, kích thước, vùng trong suốt, flicker, khung đen, biến dạng; giới hạn kích thước giải mã. Không kéo giãn sai tỷ lệ.

## 5. Chuyển động
Rigging, skinning, FK/IK, joint constraints, retargeting, blend shapes, keyframes, camera tracking. Nội suy smoothstep f(t)=3t²−2t³; quaternion SLERP cho góc quay. Kiểm soát trọng tâm, chân tiếp đất, giới hạn khớp, va chạm, tiếp xúc tay–đạo cụ. Cầm đũa, gảy đàn, đi/đứng/ngồi phải có pose và kiểm tra trực quan. Tóc/vải dùng mô phỏng đơn giản tùy CPU; ghe xuồng có lực nổi, nước có sóng, cá/tôm/cua chuyển động theo loài. Optical flow/RIFE tùy phần cứng, kiểm tra occlusion và ghosting. 60 fps không đồng nghĩa chuyển động thật: không dùng zoom ảnh tĩnh thay hoạt họa nhân vật. Lưu keyframe và clip chuyển động tái sử dụng.

## 6. Âm thanh
Track riêng dialogue/music/SFX/ambience, gain/pan/fade/automation. PCM 48 kHz, 24-bit trung gian; AAC đầu ra. FFT/STFT, spectral denoise, EQ, compressor, de-esser, limiter, resampling, crossfade, ducking. Đo loudness LUFS và true peak; mục tiêu cấu hình theo nền tảng, không áp một chuẩn cho mọi phim. Kiểm tra clipping, mất tiếng, khoảng lặng ngoài ý muốn. Cảnh im lặng chủ động có metadata riêng. Không bỏ tiếng gốc clip nếu chưa có lựa chọn rõ ràng. Giọng nhân vật có ID, phiên bản, quyền sử dụng, phát âm địa danh, cảm xúc, tiếng Việt Tây Nam Bộ; không thay giọng tùy tiện. Ca vọng cổ cần engine ca riêng, TTS không thay thế được. Whisper.cpp/forced alignment tùy chọn; phoneme→viseme, coarticulation, blendshape, mốc thời gian; không chỉ mở miệng theo âm lượng.

## 7. Văn bản
UTF-8/NFC, phân câu, phân vai, từ điển địa danh, SSML, SRT/ASS/WebVTT, karaoke theo mốc âm tiết. Font có quyền sử dụng và đủ dấu Việt. Kiểm tra phụ đề tràn vùng an toàn, chồng thời gian, chính tả, tốc độ đọc; hỗ trợ 1–2 dòng. Lưu bản lời thoại đã duyệt và liên kết với audio tương ứng.

## 8. Bộ nhớ điện ảnh
SQLite cho character/location/object/motion/audio/continuity/provenance. Mỗi asset có UUID, SHA-256, phiên bản, nguồn, license, trạng thái duyệt, dependencies. Khóa bản nhân vật/đạo cụ đã duyệt. Kiểm tra liên tục trang phục, vị trí, giọng, quan hệ và diễn biến giữa tập. Không đưa tư liệu riêng hoặc giọng chưa được phép lên GitHub.

## 9. Timeline
Timeline đa lớp video, nhân vật, overlay, thoại, nhạc, SFX, phụ đề. Dùng số frame và sample nguyên, phân số hữu tỷ cho timebase; khoảng [start,end). 60 fps và 48 kHz: 800 sample/kênh/frame; 40 phút = 144.000 frame và 115.200.000 sample/kênh. Quy đổi mốc tuyệt đối, tránh cộng dồn float. PTS bắt đầu chuẩn hóa; trim/pad theo chính sách đã duyệt; xử lý AAC priming, kiểm tra duration và timestamp. Kiểm tra đồng bộ bằng marker hình/âm tại đầu, giữa, cuối và điểm nối; mục tiêu ≤1 frame.

## 10. Render CPU và phục hồi
Nâng giới hạn 900→2400 giây, đề xuất tối đa 1000 cảnh. 8 nhóm 5 phút, checkpoint từng cảnh; cảnh dài chia tiếp nếu cần. Preset dọc 360×640 draft, 540×960 nhẹ, 720×1280 chuẩn, 1080×1920 cao; 24/25/30/60 fps. 120 fps là nghiên cứu tương lai. libx264 2 luồng mặc định, giới hạn filter threads, không nạp toàn bộ frame vào RAM. Chuẩn hóa codec/pixel format/SAR/timebase trước concat; stream copy chỉ khi tương thích. Trộn âm thanh một lần trên timeline tổng, không nối AAC tùy tiện. FFmpeg subprocess không shell, kiểm tra exit code, timeout phù hợp khối lượng, log và hủy an toàn.
Checkpoint gồm hash nguồn, cấu hình, phiên bản engine, hash clip và probe. Ghi file .partial, kiểm tra rồi os.replace cùng volume; không đánh dấu hoàn thành trước xác minh. Khóa job chống đồng thời, xử lý khóa cũ có kiểm tra tiến trình. Khởi động lại xác minh clip, tái render phần hỏng/thay đổi. Không ghi đè nguồn hoặc bản xuất cũ trước khi bản mới đạt kiểm định. Kiểm tra dung lượng đĩa, đường dẫn Unicode Windows, NTFS và lỗi quyền. 144.000 frame RGB24 1080×1920 tương đương khoảng 895,8 GB thô: phải streaming, không lưu toàn bộ PNG.

## 11. Kiểm định và nghiệm thu
- Biên 2400 giây, vượt giới hạn, 144000 frame, scene rounding.
- MP4 tổng hợp dọc 60 fps, FFprobe kiểm tra codec, kích thước, frame count, PTS, duration, audio.
- Giải mã toàn bộ bằng FFmpeg; marker hình/âm tại các điểm nối; âm thanh ngắn/dài/im lặng.
- Ngắt render, lỗi ghi checkpoint, clip hỏng, nguồn thay đổi, chạy đồng thời, thiếu đĩa, lỗi quyền, bảo toàn bản xuất cũ.
- Unicode tiếng Việt, đường dẫn Windows, chạy CPU không GPU.
- Kiểm tra flicker, freeze ngoài chủ ý, khung đen, clipping, phụ đề và tính liên tục.
- Benchmark thời gian, peak RAM, dung lượng đĩa, CPU, phiên bản FFmpeg; thử đủ 40 phút ở draft và ghi rõ cấu hình. Không suy diễn kết quả full HD từ draft.
- Duyệt thủ công nghệ thuật, nguồn và quyền sử dụng; chặn phát hành nếu cổng bắt buộc chưa đạt.
Mỗi thuật toán cần nguyên lý, công thức, mã triển khai, dữ liệu mẫu, test hồi quy và benchmark. Chưa có kết quả kiểm thử mới trong tài liệu này.

## 12. Cấu trúc và lộ trình
```text
VidePM/
  videpm.py
  core/           # orchestrator, scheduler, timeline, recovery, resources
  engines/        # image, motion_2d, motion_3d, physics, audio, voice,
                  # lip_sync, text, subtitle, compositing, rendering
  memory/         # characters, locations, objects, motions, continuity
  quality/        # image, audio, sync, video, rights validators
  adapters/       # ffmpeg, blender, comfyui, onnx
  tests/
  benchmarks/
  docs/
```
1. Nền tảng 40 phút, CPU, checkpoint, đồng bộ và kiểm thử.
2. Ảnh đa lớp, audio đa track, phụ đề.
3. Hoạt họa, rigging, khẩu hình, camera.
4. Bộ nhớ và điều phối AI.
5. Studio 3D, vật lý, đa nền tảng.
Giữ tương thích videpm/1; thay đổi schema có migration và test. Mỗi giai đoạn phải có cổng nghiệm thu trước khi mở rộng. Không coi danh sách công nghệ là tính năng đã triển khai.
