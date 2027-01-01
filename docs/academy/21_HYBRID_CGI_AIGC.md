# Hybrid CGI–AIGC Film Engineering
> Đề xuất nghiên cứu và triển khai, chưa phải tính năng đã nghiệm thu. Bổ sung cho VIDEPM_STUDIO_TECHNICAL.md.

## 1. Phạm vi và thuật ngữ
CGI (Computer-Generated Imagery): hình ảnh tạo bằng máy tính; CG: đồ họa máy tính; AIGC: nội dung tạo bằng AI; VFX: kỹ xảo hình ảnh; SFX: hiệu ứng đặc biệt thực tế (cũng có thể chỉ sound effects tùy ngữ cảnh); DCC: sáng tạo nội dung số; IBR: dựng hình từ ảnh; PBR: dựng hình dựa trên vật lý; VP: virtual production. IGC đôi khi chỉ in-game cinematics, không phải thuật ngữ chuẩn thống nhất.

## 2. Kiến trúc kết hợp
Kịch bản → storyboard → tài nguyên AI → duyệt và khóa định danh → geometry/rig/material → animation → render passes → compositing/VFX → audio/subtitle → QC → MP4.
CGI kiểm soát hình học, camera, vật lý và chuyển động; AIGC hỗ trợ concept, texture, inpainting, giọng và tài nguyên. Không thay hoạt họa bằng zoom ảnh tĩnh. Giữ tài nguyên gốc, seed, model/version, prompt, license, hash và người duyệt.

## 3. CGI truyền thống và thời gian thực
Hệ tọa độ, ma trận model/view/projection, quaternion SLERP, mesh topology, UV, skinning, FK/IK, blendshape, PBR BRDF, rasterization, depth buffer, ray/path tracing, shadow, GI, motion blur, DOF. Dùng Blender CPU cho offline; realtime là adapter tùy phần cứng. Quản lý màu OCIO/ACES khi phù hợp, xuất SDR BT.709. Render pass beauty, depth, normal, motion vector, object ID, shadow; lưu EXR khi cần HDR, proxy PNG cho máy yếu.

## 4. AIGC và Neural Rendering
Diffusion, conditioning, ControlNet, LoRA, reference image, temporal attention, image-to-video, inpainting/outpainting. NeRF và 3D Gaussian Splatting phục vụ tái dựng góc nhìn, không mặc định tạo được mesh riggable. Kiểm tra drift định danh, flicker, occlusion, ghosting, tay/mắt/miệng. Không xem seed là bảo đảm tái lập giữa các phiên bản. Model nặng chạy qua adapter tùy chọn, không tải tự động; ghi rõ quyền và chi phí.

## 5. VFX và compositing
Rotoscoping, chroma key, alpha matting, camera tracking, matchmoving, depth compositing, color matching, lens distortion, particles, water, smoke. Alpha premultiplied và không gian màu tuyến tính phải nhất quán. Với alpha thẳng: C_out = alpha*C_fg + (1-alpha)*C_bg cho nền đục. Kiểm tra viền tóc, bóng tiếp xúc, phối cảnh, phản chiếu và che khuất. Virtual production: camera calibration, tracking, lens metadata, previs; LED volume chỉ là hướng mở rộng.

## 6. Hoạt họa và âm thanh
Rig cố định nhân vật, motion library, constraints, foot contact, hand-object interaction, facial FACS/viseme, forced alignment tiếng Việt. Nội suy smoothstep 3t²−2t³; quaternion cho xoay. Không coi nội suy 60 fps là chuyển động gốc. Tách thoại/nhạc/SFX/ambience; PCM 48 kHz, 800 mẫu/kênh/frame ở 60 fps; marker kiểm tra đồng bộ tại điểm nối. Hỗ trợ im lặng chủ động.

## 7. Ứng dụng phim
Hai và Út: khóa nhân vật, trang phục, giọng; đờn kìm, cầu Cái Răng, tượng Cao Văn Lầu cần tư liệu xác thực và duyệt. Cảnh ghe: lực nổi, sóng, cân bằng cơ thể, camera và âm môi trường. Mê Câu Ngân Hà: du thuyền, hành tinh, chuyển động camera, vật liệu và ánh sáng nhất quán. Đây là ví dụ thiết kế, không phải kết quả tái dựng đã xác minh.

## 8. Giao diện và dữ liệu
Adapter generate_asset(request), build_scene(manifest), animate(scene, motion), render_passes(scene, config), composite(passes), validate(output). Mỗi job có ID, input hashes, phiên bản engine, cấu hình, output hashes, log, trạng thái duyệt. OpenUSD/glTF cho cảnh, Alembic cho cache hình học, OpenTimelineIO cho timeline, EXR cho pass, ONNX cho model tương thích. Không yêu cầu mọi định dạng trong MVP.

## 9. CPU, Windows và phục hồi
Proxy 360×640 hoặc 540×960, đích 1080×1920 tùy năng lực. Giới hạn luồng và RAM, render theo shot, cache theo nội dung, checkpoint nguyên tử, kiểm tra FFprobe trước tái sử dụng. Phim 40 phút 60 fps = 144000 frame; không lưu toàn bộ RGB thô. Ghép video tương thích, mix audio trên timeline tổng. Không ghi đè bản xuất tốt khi job lỗi.

## 10. Giáo trình và bài thực hành
- Cơ bản: tạo mesh, UV, camera, vật liệu, ánh sáng; render CPU một cảnh.
- Trung cấp: rig, IK, chuyển động tay, tracking, alpha compositing, đồng bộ thoại.
- Nâng cao: temporal consistency, neural rendering, render passes, pipeline hybrid và recovery.
- Đồ án: cảnh ghe 10 giây có nhân vật cử động độc lập, âm thanh và nguồn tư liệu; sau đó tập 40 phút ở proxy.
Mỗi bài có nguyên lý toán, mã mẫu, dữ liệu tổng hợp, test, benchmark và giới hạn.

## 11. Cổng nghiệm thu
Kiểm tra geometry/rig, tính liên tục, nguồn và quyền, frame count, PTS, audio sync mục tiêu ≤1 frame, decode toàn bộ, khung đen/freeze ngoài chủ ý, lỗi phục hồi và RAM/CPU. Duyệt trực quan độc lập; không tự phê duyệt kết quả AI. Chỉ công bố số đo đã chạy thực tế.

## 12. Tài liệu tham khảo để nghiên cứu
- Blender Manual: https://docs.blender.org/manual/en/latest/
- FFmpeg: https://ffmpeg.org/documentation.html
- OpenUSD: https://openusd.org/
- glTF: https://www.khronos.org/gltf/
- OpenColorIO: https://opencolorio.org/
- OpenTimelineIO: https://opentimelineio.readthedocs.io/
- Physically Based Rendering: https://pbr-book.org/
- ONNX: https://onnx.ai/
Các URL là điểm khởi đầu nghiên cứu, chưa được kiểm tra trực tuyến trong lần cập nhật này.

## 13. Lộ trình
MVP: compositing CPU, timeline, audio, checkpoint và QC. Tiếp theo: rig/motion và Blender adapter; sau đó AIGC adapters, neural rendering và virtual production. Không tuyên bố hỗ trợ khi chưa có mã và kiểm thử. Không gộp main hoặc phát hành chỉ vì tài liệu được duyệt.
