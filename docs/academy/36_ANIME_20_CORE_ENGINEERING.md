# VidePM Academy 36 — Học công nghệ cốt lõi từ 20 dự án anime mã nguồn mở

**Ngày khảo sát: 01/01/2027.** Mục tiêu: làm chủ nguyên lý, giao diện dữ liệu, thuật toán và phương pháp nghiệm thu trong VidePM, không chỉ cài đặt 20 công cụ. Nền tảng Windows CPU, phim dọc 40 phút, 60 fps. Đây là **khảo sát mã nguồn đại diện, đặc tả chuyển giao và lab CPU độc lập**, không phải kết quả chạy 20 mô hình AI. Không tải trọng số, không huấn luyện mạng, không sao chép nguyên code upstream, không tuyên bố 20 dự án đã tích hợp. Dùng nhân vật và dữ liệu tổng hợp/nguyên gốc đã có quyền.

## 0. Cách khảo sát và bằng chứng

Đã đọc README và ít nhất một tệp triển khai đại diện từ mỗi kho chính thức (20/20); đọc thêm các tệp caching, memory, mô hình, giấy phép và điều khoản được nêu bên dưới. Mã băm là **Git blob SHA của nội dung tệp đã đọc**, không phải commit của toàn repo. Link nhánh có thể thay đổi; để tìm đúng blob, dùng GitHub Git Data API `/repos/{owner}/{repo}/git/blobs/{sha}`. Không dùng stars để đánh giá chất lượng. Giấy phép cột cuối là metadata repo hoặc LICENSE lõi đã kiểm tra, không thay thế kiểm toán checkpoint, dataset, model gốc, dependency, tài nguyên và quyền thương mại trước phân phối.

| # | Kho chính thức | Tệp triển khai đã đọc | Blob SHA | Giấy phép repo/lõi |
|---:|---|---|---|---|
| 1 | [Doubiiu/ToonCrafter](https://github.com/Doubiiu/ToonCrafter) | [scripts/evaluation/inference.py](https://github.com/Doubiiu/ToonCrafter/blob/main/scripts/evaluation/inference.py) | `334a9843376905ecdc1f96db5bbeb289d64acf3d` | Apache-2.0 |
| 2 | [lllyasviel/FramePack](https://github.com/lllyasviel/FramePack) | [demo_gradio.py](https://github.com/lllyasviel/FramePack/blob/main/demo_gradio.py) | `c59ed58a3430ebd64787523a6bbbee421f380cde` | Apache-2.0 |
| 3 | [guoyww/AnimateDiff](https://github.com/guoyww/AnimateDiff) | [animatediff/models/motion_module.py](https://github.com/guoyww/AnimateDiff/blob/main/animatediff/models/motion_module.py) | `37d8f2fb9e9cadd6c69ae52bb6a408604bd29921` | Apache-2.0 |
| 4 | [opentoonz/opentoonz](https://github.com/opentoonz/opentoonz) | [toonz/sources/toonzlib/txsheet.cpp](https://github.com/opentoonz/opentoonz/blob/master/toonz/sources/toonzlib/txsheet.cpp) | `8684c97fc64d46ea4649108aab892800ab8684de` | BSD-3-Clause lõi; ngoại lệ |
| 5 | [tahoma2d/tahoma2d](https://github.com/tahoma2d/tahoma2d) | [toonz/sources/toonzlib/onionskinmask.cpp](https://github.com/tahoma2d/tahoma2d/blob/master/toonz/sources/toonzlib/onionskinmask.cpp) | `994f0662b6bbfbb2d1a64c70bc5f9a2b6805651f` | BSD-3-Clause lõi; ngoại lệ |
| 6 | [Comfy-Org/ComfyUI](https://github.com/Comfy-Org/ComfyUI) | [comfy_execution/graph.py](https://github.com/Comfy-Org/ComfyUI/blob/master/comfy_execution/graph.py) | `ef6ca595c6411eaf6a2537b264d4f0b285ff53d6` | GPL-3.0 |
| 7 | [lllyasviel/ControlNet](https://github.com/lllyasviel/ControlNet) | [cldm/cldm.py](https://github.com/lllyasviel/ControlNet/blob/main/cldm/cldm.py) | `0b3ac7a575cf4933fc14dfc15dd3cca41cb3f3e8` | Apache-2.0 |
| 8 | [lllyasviel/style2paints](https://github.com/lllyasviel/style2paints) | [V4/s2p_v4_server/models.py](https://github.com/lllyasviel/style2paints/blob/master/V4/s2p_v4_server/models.py) | `7090946e1fdad4f08bb6bb3e347cd7c949488a74` | Apache-2.0 |
| 9 | [lllyasviel/IC-Light](https://github.com/lllyasviel/IC-Light) | [gradio_demo_bg.py](https://github.com/lllyasviel/IC-Light/blob/main/gradio_demo_bg.py) | `50fd642c0ffaec36e57d93dc6ed6492bbbec99fd` | Apache-2.0 |
| 10 | [HVision-NKU/StoryDiffusion](https://github.com/HVision-NKU/StoryDiffusion) | [gradio_app_sdxl_specific_id_low_vram.py](https://github.com/HVision-NKU/StoryDiffusion/blob/main/gradio_app_sdxl_specific_id_low_vram.py) | `4b1fc3334cab4c4699dd1007573672b9f56193f7` | Apache-2.0 |
| 11 | [KlingAIResearch/LivePortrait](https://github.com/KlingAIResearch/LivePortrait) | [src/live_portrait_wrapper.py](https://github.com/KlingAIResearch/LivePortrait/blob/main/src/live_portrait_wrapper.py) | `af95812b5ea8c567b2780fe5723767d7f335c572` | MIT lõi; model InsightFace hạn chế |
| 12 | [bytedance/LatentSync](https://github.com/bytedance/LatentSync) | [latentsync/pipelines/lipsync_pipeline.py](https://github.com/bytedance/LatentSync/blob/main/latentsync/pipelines/lipsync_pipeline.py) | `693155e33ca4890ed96a9de0606e49d47701001a` | Apache-2.0 |
| 13 | [pkhungurn/talking-head-anime-3-demo](https://github.com/pkhungurn/talking-head-anime-3-demo) | [tha3/poser/general_poser_02.py](https://github.com/pkhungurn/talking-head-anime-3-demo/blob/main/tha3/poser/general_poser_02.py) | `d6354220e45f991388801c209966f23e4bafaaa2` | MIT |
| 14 | [bloc97/Anime4K](https://github.com/bloc97/Anime4K) | [glsl/Upscale/Anime4K_Upscale_CNN_x2_S.glsl](https://github.com/bloc97/Anime4K/blob/master/glsl/Upscale/Anime4K_Upscale_CNN_x2_S.glsl) | `e6ad7c218452014eaf70170cb5160e9ff427ffbe` | MIT |
| 15 | [hzwer/ECCV2022-RIFE](https://github.com/hzwer/ECCV2022-RIFE) | [model/IFNet.py](https://github.com/hzwer/ECCV2022-RIFE/blob/main/model/IFNet.py) | `cb31995c4c1aef6591a41cd3f2062311fddf56ca` | MIT |
| 16 | [xinntao/Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) | [realesrgan/utils.py](https://github.com/xinntao/Real-ESRGAN/blob/master/realesrgan/utils.py) | `67e5232d61e93807f22b052499a733cd348a61a0` | BSD-3-Clause |
| 17 | [k4yt3x/video2x](https://github.com/k4yt3x/video2x) | [src/libvideo2x.cpp](https://github.com/k4yt3x/video2x/blob/master/src/libvideo2x.cpp) | `c259ed0db399f5adfced025f0b63574c561ded7d` | AGPL-3.0 |
| 18 | [ACE-Music/ACE-Step](https://github.com/ACE-Music/ACE-Step) | [acestep/pipeline_ace_step.py](https://github.com/ACE-Music/ACE-Step/blob/main/acestep/pipeline_ace_step.py) | `a734d1a60048e2e88acd9d2f5c248247c7705899` | Apache-2.0 |
| 19 | [hkchengrex/MMAudio](https://github.com/hkchengrex/MMAudio) | [mmaudio/model/flow_matching.py](https://github.com/hkchengrex/MMAudio/blob/main/mmaudio/model/flow_matching.py) | `e7c65dece6dec746db999092606f4384d084d119` | MIT |
| 20 | [litagin02/Style-Bert-VITS2](https://github.com/litagin02/Style-Bert-VITS2) | [style_bert_vits2/tts_model.py](https://github.com/litagin02/Style-Bert-VITS2/blob/master/style_bert_vits2/tts_model.py) | `45dc9727e4716667147940b9e9e78552c173ec64` | AGPL-3.0 |

ACE-Step bản này được xác nhận ở ACE-Music/ACE-Step, không phải ACE-Step 1.5; cần benchmark riêng từng phiên bản. Đọc thêm: [FramePack memory](https://github.com/lllyasviel/FramePack/blob/main/diffusers_helper/memory.py), [ComfyUI caching](https://github.com/Comfy-Org/ComfyUI/blob/master/comfy_execution/caching.py), [Style2Paints AI](https://github.com/lllyasviel/style2paints/blob/master/V4/s2p_v4_server/ai.py), [Real-ESRGAN training](https://github.com/xinntao/Real-ESRGAN/blob/master/realesrgan/models/realesrgan_model.py), [StoryDiffusion identity encoder](https://github.com/HVision-NKU/StoryDiffusion/blob/main/utils/model.py). Các nhận xét dưới đây được tách giữa **quan sát upstream** và **đề xuất VidePM**.

## 1. ToonCrafter — V-Motion + V-Generation
**Quan sát:** `image_guided_synthesis` trong inference.py (180–277) mã hóa ảnh tham chiếu thành embedding, ghép với embedding văn bản cho cross-attention; khi nội suy, đặt latent ảnh đầu/cuối ở hai đầu trục thời gian và đưa chúng vào conditioning dạng concat. DDIM lấy mẫu tensor video B×C×T×H×W, decoder nhận thêm ref_context. Đây là sinh các hình trung gian có điều kiện, không phải trung bình pixel hay optical flow thuần. Công trình [Generative Cartoon Interpolation](https://arxiv.org/abs/2405.17933).

**Nguyên lý:** biểu diễn latent z_t=√(ᾱ_t)z_0+√(1−ᾱ_t)ε; học mạng dự đoán thành phần nhiễu có điều kiện c=(ảnh đầu, ảnh cuối, mô tả). Xử lý nhiều khung theo trục thời gian; biên được ràng buộc bằng conditioning nhưng không mặc định khớp pixel chính xác. Sinh tạo có thể đổi nét mặt, nảy đạo cụ, hoặc tạo hành động sai chỉ vì keyframe quá xa.

**Chuyển giao:** contract interpolate_keyframes(A,B,times,pose_constraints,seed,model_id). VidePM giữ nguyên ảnh A/B đã duyệt và kiểm tra các frame đầu cuối, pose/lineart, không để model thay đổi tài nguyên gốc; clip ngắn mới được ghép. CPU baseline: rig/pose hoặc dịch chuyển hình 2D xác định, không tuyên bố là ToonCrafter. Nghiệm thu trên cặp ảnh hai nhân vật với tay cầm đạo cụ, occlusion, chuyển động lớn/nhỏ; so sánh endpoint error và drift định danh, ghi thời gian/RAM/VRAM. README lưu ý bản triển khai tiêu thụ khoảng 24–27GB GPU memory, có tối ưu cộng đồng thấp hơn; không giả định CPU yếu chạy nổi.

## 2. FramePack — V-Core + V-Memory + V-Time
**Quan sát:** demo_gradio.py (195–300) giữ start_latent làm neo, chia history latent thành các nhóm 1, 2, 16 với indices và độ nén 2x/4x; chunk sampling, offload transformer và nạp VAE; giải mã phần chồng lấn và nối mềm. `memory.py` quản lý chuyển module giữa thiết bị, giữ một lượng VRAM trống. README mô tả mô hình dự đoán đoạn tiếp theo với ngữ cảnh có độ dài cố định, yêu cầu GPU NVIDIA phù hợp và ít nhất 6GB VRAM theo cấu hình công bố. Không đồng nghĩa tổng RAM/dung lượng không tăng: demo lưu lịch sử latent/pixel trên CPU và có các lần xuất MP4 tăng dần. [Bài báo](https://arxiv.org/abs/2504.12626).

**Chuyển giao:** tách (a) lịch sử bối cảnh có giới hạn cho model, (b) asset/clip dài hạn lưu đĩa, (c) snapshot logic cảnh. Lưu anchor đã duyệt, cửa sổ gần, tóm tắt trạng thái xa, chỉ giữ overlap cần thiết; ghi checkpoint theo chunk và không giữ toàn bộ pixel. Mẫu API `prepare_context(history, budget) -> ContextPlan`; `append_verified_chunk(job, segment, hash)`; resume phải khớp seed/model/cấu hình/hash nguồn. Phân biệt neo hình và neo continuity. Test 8 nhóm phim, ngắt sau chunk, resume, sửa một asset và chỉ invalidate các dependency liên quan; giới hạn RAM theo độ dài phim. Chọn CPU streaming trước, FramePack adapter GPU tùy chọn; chunk overlap cần loại frame trùng và kiểm tra PTS, không crossfade mọi cut.

## 3. AnimateDiff — V-Motion
**Quan sát:** motion_module.py (136–160, 272–320) biến tensor B×C×F×H×W thành batch frame cho xử lý không gian rồi tập hợp các vị trí không gian thành chuỗi F cho temporal attention, thêm positional encoding tùy cấu hình; projection, residual và attention theo thời gian. `zero_module` hỗ trợ khởi tạo residual ít gây thay đổi. [Bài báo](https://arxiv.org/abs/2307.04725).

**Lõi toán:** A(Q,K,V)=softmax(QKᵀ/√d)V; nếu full temporal attention, chi phí phụ thuộc F² cho mỗi vị trí. Cửa sổ giới hạn và attention tối ưu giảm RAM, không bảo đảm hành động đúng giải phẫu. Movement ≠ random camera drift. **VidePM:** `MotionClip` gồm rig_id, poses, contact points, frame range, camera trajectory; tách style ảnh và điều khiển motion. Baseline keyframe, cubic Hermite/smoothstep, FK/IK; thêm model ở tầng tùy chọn. Test bước đi, chân tiếp đất, không drift, không đổi tóc/trang phục; thử camera đứng im và chủ thể thực sự chuyển động.

## 4. OpenToonz — V-Time + V-Graphics
**Quan sát:** txsheet.cpp (223–398) truy xuất/cập nhật cell theo row và column, thay đổi dữ liệu cell, thông báo thay đổi. Cây stage object và fxdag có tệp riêng. Hệ tư tưởng là exposure sheet (Xsheet), level, frame identifier, layer, chứ không phải mỗi frame là một ảnh độc lập. OpenToonz có nguồn gốc từ phiên bản Toonz đã được Studio Ghibli tùy chỉnh, không đồng nghĩa mọi phim Ghibli dùng bản OpenToonz hiện tại.

**Lõi:** Xsheet[row,layer]=(asset_id, version, drawing_id, transform, exposure). Giữ một drawing qua nhiều tick mà không nhân bản pixel; layer độc lập dịch chuyển. Một giây 60fps có thể giữ từng drawing 2–3 frame hoặc chuyển động camera 60fps; cần phân biệt hold chủ ý và freeze lỗi. **VidePM:** schema exposure dạng khoảng [start,end), sorted không chồng lấn trong một layer, version bất biến; camera riêng; node compositing theo z/depth. API resolve_drawing(layer,frame). Test hold 2/3, insert/delete, crop, đổi frame rate không tạo sai timeline, dựng 144.000 frame bằng tham chiếu. Lõi BSD 3-Clause theo LICENSE.txt, có ngoại lệ thirdparty.

## 5. Tahoma2D — V-Graphics + V-Motion
**Quan sát:** onionskinmask.cpp (129–223) tập hợp frame tương đối/tuyệt đối và opacity để hiển thị các drawing lân cận, có hệ thống explicit/implicit holds. Cùng họ Toonz nhưng có khác biệt trong workflow và chức năng. **Lõi:** onion-skin overlay bằng màu riêng cho quá khứ/tương lai, giảm opacity theo khoảng cách; không trộn overlay vào master. Fill/raster/vector, palette ổn định và preview compositing là nền tảng xây hoạt họa xác định CPU.

**VidePM:** preview ghosting `render_onion(frame, prev, next)`; dùng RGBA và alpha-over đúng không gian tuyến tính, chọn layer/chỉ toàn cảnh; chỉnh key pose và khóa điểm chân/tay. Test preview không làm thay đổi hash frame xuất, đúng order/opacity, màu pixel vàng (golden). Không học UI bằng cách sao chép giao diện; học mô hình dữ liệu. Lõi BSD 3-Clause có ngoại lệ.

## 6. ComfyUI — V-Core + V-Memory
**Quan sát:** graph.py có DynamicPrompt, TopologicalSort, dependency cycle, strong links, lazy và node tạm; caching.py có input signature và ordered ancestry. Đây là engine điều phối, không phải duy nhất một model tạo ảnh. **Lõi:** DAG G=(V,E), chạy node khi mọi dependency cần thiết hoàn tất. Hash node = H(engine/version, params canonical, ordered input hashes, model/license version, policy). Cache invalidation theo dependency, không chỉ tên file. Node có tác dụng phụ cần idempotence/khóa, output atomic và state machine.

**VidePM:**`JobSpec{type,inputs,config,resource_budget,dependencies,outputs,approvals}`; pending/ready/running/verified/failed/cancelled. Validate type, graph cycle, missing deps, không chạy shell tùy ý. CPU scheduler 1–2 job, RAM và disk budget, log; job output partial→probe→hash→atomic publish. Chạy lại khi sửa kịch bản chỉ tái render shot ảnh hưởng; upstream GPL-3.0, không chép code vào repo nếu chưa đánh giá tương thích; thiết kế độc lập và adapter tiến trình. Test cycle, missing dependency, hash/order, lỗi checkpoint, cancel/lock, dependency failed.

## 7. ControlNet — V-Generation + V-Graphics
**Quan sát:** cldm.py có ControlledUnetModel, ControlNet, zero_convs và `make_zero_conv`, nhánh control tạo tensor residual cho U-Net. README giải thích base locked + trainable branch, conv 1×1 khởi tạo zero. [Bài báo](https://arxiv.org/abs/2302.05543). Zero-init giữ ảnh hưởng control bằng 0 ban đầu, không phải không có gradient cho trọng số. `h'=h+Z(g(h,c))` là mô hình khái niệm.

**VidePM:** tách condition map gồm pose joints, lineart, depth, mask, camera projection, coordinate space và confidence; áp control strength theo shot. Tự xây CPU pose guide từ rig; dùng condition map để QC ngay cả khi không chạy neural. Test mask alignment, bảo toàn tỷ lệ, các tư thế tay/cầm đũa; đánh giá lỗi do control map sai. Không dùng một skeleton để khẳng định mô hình giữ danh tính.

## 8. Style2Paints — V-Graphics
**Quan sát:** V4 server models.py chứa U-Net, W-net, residual; ai.py có go_head(sketch,global_hint,local_hint), go_render(sketch,segmentation,points), go_tail. README phân biệt V4.5 phát hành và V5 preview chưa phát hành. **Lõi:** tách lineart, segmentation, màu tham chiếu toàn cục/điểm cục bộ và refinement. U-Net skip connection chuyển chi tiết đa mức. Màu tham chiếu là constraint, không phải đổi riêng mỗi pixel.

**VidePM:** CPU baseline segmentation flood-fill vùng khép kín có xử lý khe hở, palette per asset, alpha mask và flat color; neural adapter tùy chọn. Giữ line layer bất biến, shadow/highlight tách lớp. Test màu không tràn viền, vùng hở, màu tóc/áo nhất quán, scene cut và flicker. Không nhầm code Apache với quyền của ảnh/trọng số.

## 9. IC-Light — V-Graphics + V-Generation
**Quan sát:** gradio_demo_bg.py có background-conditioned pipeline, UNet hook nhận thêm condition, prompt encoder, remove-background, latent generation, high-res pass; README mô tả hai chế độ text/background-conditioned, yêu cầu Torch CUDA trong ví dụ. **Lõi:** relighting sinh tạo có điều kiện về foreground/background, không phải tính vật lý ray tracing. Mô hình giản lược Lambertian: I≈ρ·(L_ambient+L_direct·max(0,n·l)); dùng cho shader proxy, không được gọi là IC-Light.

**VidePM:** scene light rig lưu hướng, intensity, color temperature, shadow, exposure, frame; CPU baseline gradient/normal-map và composite tuyến tính, AI chỉ refine. Test đảo hướng sáng có lý, màu da ổn định, bóng tiếp xúc, bảo toàn logo/đạo cụ, temporal flicker. Sinh ảnh mới không phải bằng chứng vị trí ánh sáng thực.

## 10. StoryDiffusion — V-Memory + V-Generation
**Quan sát:** gradio_app_sdxl_specific_id_low_vram.py (99–342) có SpatialAttnProcessor2_0, id_bank lưu hidden state theo character và denoising step; lúc đọc ghép tensor định danh vào attention. utils/model.py có FuseModule và ID encoder. [Bài báo](https://arxiv.org/abs/2405.01434). Cơ chế nhất quán trong generation, không phải bộ nhớ cốt truyện có tính xác định.

**VidePM:** CharacterBank(asset/version, approved_ref, embeddings optional, color palette, outfit, relative scale, voice_id). Chọn refs theo nhân vật/shot; temporal memory có scope; không trộn bank của Hai/Út; SQLite snapshot quản lý sự kiện/trang phục đã duyệt. Metric identity drift cần dữ liệu chuẩn và người duyệt, không lấy duy nhất một face similarity score. Test hai nhân vật tương tự, đổi trang phục hợp lệ, occlusion, shot mới; ngắt và tái dựng không đổi bản khóa. Không chép checkpoint không rõ license.

## 11. LivePortrait — V-Motion + V-Graphics
**Quan sát:** live_portrait_wrapper.py (184–290) biến đổi implicit keypoints bằng pose, scale, expression và shift; eye/lip retarget module dự đoán delta; stitching chỉnh offset, warping feature volume rồi SPADE decode. Công thức gần đúng X'=s(XR+E)+t (code chỉ cộng tx,ty). **Lõi:** tách đặc trưng ngoại hình nguồn và điều khiển chuyển động; biến đổi có tham số; chuyển motion giữa hai nhân vật với retarget và kiểm soát vùng mắt/môi.

**VidePM:** CPU baseline rig mặt 2D (blendshape/morph, mask), API facial_pose(head_rotation,eye_ratio,viseme,expression). Test chớp mắt, nói và quay đầu riêng; tránh mặt bị dán/rung, giữ miệng và mắt trong vùng hợp lệ, không mặc định hoạt họa toàn thân. LICENSE lõi MIT nhưng ghi rõ model phát hiện InsightFace chỉ nghiên cứu phi thương mại; không được đóng gói thương mại với model đó nếu chưa thay thế/đánh giá quyền. Dùng giọng và nhân vật có quyền.

## 12. LatentSync — V-Audio + V-Language + V-Motion
**Quan sát:** lipsync_pipeline.py (266–430) affine crop và restore mặt, whisper audio features chia chunk theo fps, mask latent + reference latent, audio-conditioned denoising. Mặc định pipeline 25fps/16kHz, batch window 16 frame; xử lý video ngắn hơn audio bằng loop đảo chiều. Code có hardcoded CUDA ở ImageProcessor; không suy ra chạy CPU. [Bài báo](https://arxiv.org/abs/2412.09262).

**VidePM:** bắt đầu bằng forced alignment âm vị → viseme → blendshape và timebase. 48kHz master, resample 16kHz chỉ feature branch; giữ source PTS và không tự loop/đảo cảnh để khớp thoại. Nếu model yêu cầu 25fps, xử lý riêng và map về 60fps bằng phân số, xác minh điểm đánh dấu. Bảo toàn đầu/khung mặt ngoài mask; test câu có âm m/b/p, nguyên âm, im lặng, lời Việt Tây Nam Bộ, cảnh nghiêng, nhiều người, cutter. Sync kỹ thuật và đúng ngữ âm đều cần duyệt, không chỉ tương quan audio.

## 13. Talking Head Anime 3 — V-Motion
**Quan sát:** GeneralPoser02 quản lý nhóm pose parameter, module loading, pose(image,pose), get_posing_outputs; README xác nhận điều khiển biểu cảm, quay đầu/thân và thở; GPU NVIDIA tương đối mạnh được khuyến nghị. Không phải phần mềm tạo nhân vật 3D toàn thân tổng quát.

**VidePM:** PoseVector schema có channel, min/max, neutral, curve; version rig; update riêng mắt, miệng, head yaw/pitch/roll, vai và thở. CPU baseline mesh warp phân vùng hoặc blendshape với source RGBA. Không kéo cả ảnh hay thay đổi kích thước cơ thể để giả quay. Test neutral identity, clamp channel, continuity, ảnh hưởng riêng vùng, giữ thứ tự lớp. Cho phép motion capture adapter có quyền và tự nguyện, không yêu cầu iPhone cho baseline.

## 14. Anime4K — V-Graphics
**Quan sát:** GLSL Upscale CNN x2 S có nhiều pass convolution gắn/bind texture intermediate, kích hoạt theo output scale; shader xử lý ảnh. README nhấn mạnh real-time upscaling/denoising, tối ưu anime 1080p và khuyên tránh re-encode 4K gây mất dữ liệu, không phục hồi thông tin đã mất một cách chắc chắn. Không phải chỉ lọc nét, cũng không phải mọi shader chạy CPU.

**Lõi:** convolution y(i,j)=∑K(u,v)x(i+u,j+v), edge-aware sharpen, CNN nhiều kênh, upscale. CPU baseline Lanczos/Bicubic + unsharp mask với threshold/clip và bảo toàn alpha; đo ringing/overshoot; so sánh ảnh ground truth synthetic downsample. Shader/GPU tùy chọn, không nhận "tăng lên 4K" là chi tiết gốc. Test lineart nhỏ, vùng phẳng, đường chéo, văn bản, flicker giữa frame.

## 15. RIFE — V-Motion + V-Time
**Quan sát:** IFNet.py (63–109) dự đoán flow và mask qua nhiều scale; warp hai ảnh tới trung gian, sigmoid mask trộn, context network và U-Net dự đoán residual refinement. Có teacher training branch. [Bài báo](https://arxiv.org/abs/2011.06294). Mô hình dự đoán intermediate flow, không bắt buộc optical flow giữa hai ảnh đầu cuối rồi chia đôi.

**Lõi:** I_t≈M·W(I_0,F_t→0)+(1−M)·W(I_1,F_t→1)+R. 24→60 không phải nhân khung 2.5 lần bằng lặp đơn giản: nguồn tại n·24/60, k=floor, u=fraction; dùng frame gốc khi u=0, tránh vượt shot/cut. CPU baseline lịch exposure, frame hold hợp lệ hoặc dịch chuyển theo keyframe; optical flow CPU chỉ khi benchmark tốt, không gọi là RIFE. Test vật thể đi đều có ground truth, occlusion, tay/mắt, cut; đo endpoint, ghosting, pose errors và exact count; chọn giữ/cắt khi confidence thấp.

## 16. Real-ESRGAN — V-Graphics
**Quan sát:** realesrgan/utils.py `tile_process` xử lý tile có padding và crop biên; realesrgan_model.py `feed_data` tạo suy giảm bậc cao gồm blur, resize, noise, compression rồi train phục hồi; loss perceptual/adversarial. **Lõi:** y=D(x)+η, D biến đổi ngẫu nhiên; mạng G(y) khôi phục ước lượng x; GAN có thể tạo chi tiết không có thật. Tiling core + halo, chạy tile độc lập rồi lấy đúng core output. Halo phải dựa trên receptive field/benchmark; không đảm bảo tile-output bằng full-frame nếu model có global attention.

**VidePM:** API upscale(source,scale,backend,tile,halo,colorspace). CPU baseline interpolation phân ô hoặc streaming; neural tùy chọn. Metadata ghi original, scale, model, crop, quality; giữ master chưa upscale. Kiểm thử ảnh 19×13 không chia hết tile, phủ đủ pixel chỉ một lần; thử đường biên tile, PSNR/SSIM/LPIPS khi có dữ liệu, thứ hạng không thay thế nghệ thuật. Không dùng hallucinated chi tiết địa danh để làm tài liệu xác thực.

## 17. Video2X — V-Render + V-Time + V-Quality
**Quan sát:** libvideo2x.cpp có decode/process/encode pipeline, processor factory, av_rescale_q để map timestamp; `process_interpolation` (380–444) đo frame diff, skip interpolation khi scene change rồi clone frame trước để giữ cadence. Upstream C/C++ AGPL-3.0; phụ thuộc GPU processor/driver tùy backend. Không phải mọi chế độ chạy CPU.

**VidePM:** stream frame theo hàng đợi giới hạn; một detector cut có threshold/shot edit metadata, không dựa đơn thuần vào frame difference vì flash có thể gây nhầm. Tách video track và audio track, xử lý video theo output PTS nguyên; giữ thời lượng và audio gốc ở master. Shot frame count, segment metadata, ffmpeg verify, hard-cut guard, output .partial. Không viết lại codec hoặc chép code AGPL tùy ý. Test video 24→60, VFR chuyển CFR có chính sách, đoạn một frame, cut, fail giữa clip, audio marker đầu/giữa/cuối; xác minh 144.000 frame/40phút.

## 18. ACE-Step — V-Audio + V-Language + V-Generation
**Quan sát:** pipeline_ace_step.py nạp ACEStepTransformer2DModel, MusicDCAE và vocoder, UMT5 text embedding, VoiceBpeTokenizer, flow-match schedulers và cpu offload tùy config. README mô tả DCAE + transformer, REPA trong huấn luyện; tốc độ demo trên A100 không phải CPU benchmark. [Technical report](https://arxiv.org/abs/2506.00045). Bản v1/1.5 khác nhau; không đánh đồng.

**VidePM:** học interface music brief, text condition, cấu trúc đoạn nhạc, generation metadata và vùng chỉnh sửa; giữ file audio, mẫu, quyền, version riêng. Đừng coi lyrics tokenizer hỗ trợ tiếng Việt/giọng miền Tây hoặc ca vọng cổ chuẩn; cần kiểm định ngôn ngữ và nhạc tính. Không sao chép giai điệu/đoạn nhạc được bảo hộ; phiếu duyệt nhạc và nguồn đầu vào. Nghiên cứu thuật toán/điều phối không đồng nghĩa phải chạy ACE-Step để sinh nhạc. Test ingest WAV hợp lệ, cue marker, timing, negative cases, clipping; không chấm nhạc chỉ bằng số lần seed. Không tạo hoặc tải nhạc trong khảo sát này.

## 19. MMAudio — V-Audio + V-Generation
**Quan sát:** model/flow_matching.py (27–69) tạo đường latent từ noise x0 đến target x1 với sigma_min; target vector v=x1−(1−sigma_min)x0, MSE; sampling bằng ODE Euler/adaptive. README mô tả joint training audio-video và audio-text, synchronization module; checkpoint CC BY-NC 4.0, code MIT. [Bài báo](https://arxiv.org/abs/2412.15322).

**Lõi:** x(t)=[1−(1−σ)t]x0+t·x1; học vθ(x,t,c), tích phân dx/dt=vθ. Đây là sinh âm thanh có điều kiện, không phải dựng music từ video và không chắc từng sự kiện đồng bộ. **VidePM:** EventCue(id,frame,sample,source,category,priority); CPU Foley bằng audio đã có quyền, cắt/mix/fade đúng sample. Tùy chọn video-to-audio, QC onset lệch frame, âm thanh không phù hợp cảnh, silence chủ động, quyền checkpoint (không mặc định thương mại). Duyệt riêng tiếng động và thoại, không tự động dùng model nếu thiếu quyền.

## 20. Style-Bert-VITS2 — V-Language + V-Audio
**Quan sát:** tts_model.py (260–274) nội suy/extrapolate vector style s=mean+w(style−mean); quản lý model và style vector. README nói có tổng hợp trên CPU, không GPU thì không train theo workflow nêu; repo AGPL-3.0, có module LGPL và điều khoản model riêng. [TERMS_OF_USE](https://github.com/litagin02/Style-Bert-VITS2/blob/master/docs/TERMS_OF_USE.md).

**Lõi:** BERT ngữ cảnh, text/phoneme, acoustic model và sinh waveform kiểu VITS; duration/prosody, style conditioning, pitch/speed. Style vector điều khiển một chiều, không bảo đảm cảm xúc tự nhiên hoặc tiếng Việt. **VidePM:** `VoiceProfile` version, locale, pronunciation dictionary, style/pace, rights, phoneme timestamps; adapter riêng ngôn ngữ, kiểm tra tiếng Việt Tây Nam Bộ với câu có dấu và tên địa danh. Mô hình tiếng Nhật không tự động nói tiếng Việt tốt; không mô phỏng giọng thật không có quyền. Test dấu thanh, câu dài, khoảng nghỉ, loudness, sync marker, continuity giọng giữa các tập.

## 21. Tổng hợp: lõi độc lập thay vì 20 dependency

| Mô-đun ưu tiên | Bài học từ upstream | Sản phẩm VidePM tự xây | Mốc |
|---|---|---|---|
| V-Core | ComfyUI + FramePack + Video2X | DAG, resource budget, bounded queues, hash cache, checkpoint, job log | P0 |
| V-Time | OpenToonz, Tahoma2D, RIFE, Video2X | Xsheet, rational timebase, shot/cut guard, timeline multi-track | P0 |
| V-Render | Video2X, Real-ESRGAN, FramePack | stream decode/process/encode, tiling, CPU proxy, concat/verify | P0 |
| V-Graphics | OpenToonz, Tahoma2D, Anime4K, Style2Paints, IC-Light | layer compositing, palette, line preservation, color management, filter/tile | P1 |
| V-Motion | ToonCrafter, AnimateDiff, LivePortrait, THA3, RIFE | keyframe, rig, pose/viseme, constraints, source→output frame map | P1 |
| V-Memory + V-World | StoryDiffusion, FramePack, Xsheet | immutable identity, anchor, scene snapshots + replay, hierarchy | P1 |
| V-Audio + V-Language | LatentSync, MMAudio, ACE-Step, Style-Bert-VITS2 | event cues, sample alignment, separate stems, TTS/FX adapters, subtitles | P1 |
| V-Generation | ControlNet, ToonCrafter, AnimateDiff, StoryDiffusion, IC-Light | conditioning contracts/model adapter; no base model bundled | P2 |
| V-Quality | all | measurable QA, independent review, provenance, source/weight licenses | xuyên suốt |

**P0 CPU là phần bắt buộc**, P1 CPU truyền thống + optional acceleration; P2 AI cần kiểm tra hardware và quyền. Không mặc định mọi backend/model có thể thay nhau. Tài liệu không yêu cầu tải 20 công cụ. Mỗi adapter khai báo capabilities, thiết bị, version, model hash, input/output schema, timeout/cancel, memory estimate, license state, determinism limits và health check; status unavailable nếu không đủ điều kiện, không fallback sang kết quả kém mà không thông báo. Chạy worker cô lập, không thực thi custom node/checkpoint tùy ý; dùng mã nguồn/trọng số tin cậy và kiểm tra dependency. Cấu hình 2 CPU threads là giới hạn khởi điểm, không phải cam kết tốc độ. Đừng đặt tên "AI" cho pipeline truyền thống như thể là mô hình AI được huấn luyện.

## 22. Hợp đồng dữ liệu cốt lõi

```json
{
  "schema": "videpm.engine.job/1",
  "job_id": "ep36-shot04",
  "engine": "V-Motion",
  "backend": "cpu-keyframe",
  "engine_version": "0.1",
  "scene": {"start_frame": 720, "end_frame_exclusive": 1320, "cut_before": true},
  "timebase": {"fps_num": 60, "fps_den": 1, "audio_hz": 48000},
  "assets": [{"id": "Hai", "version": "approved-v1", "sha256": "<verified-digest>"}],
  "constraints": {"identity_locked": true, "scene_cut_guard": true},
  "resource_budget": {"cpu_threads": 2, "gpu_required": false, "max_ram_mb": 2048},
  "approval": {"status": "pending"},
  "outputs": []
}
```

Ví dụ schema đề xuất, không tương thích trực tiếp videpm/1 hiện tại. Trạng thái nguồn, model và quyền là bắt buộc cho phát hành. Xsheet giữ interval [start,end), shot thay đổi nội dung không xuyên cut; frame/sample map theo timestamp tuyệt đối. 40 phút 60fps = 144.000 khung, 115.200.000 mẫu âm thanh mỗi kênh. PCM 48kHz stereo 24-bit khoảng 691,2 MB thô; RGB24 1080×1920×144000 khoảng 895,8 GB thô. Cần streaming và disk budget, không giữ toàn bộ PNG hoặc waveform trong RAM. 5 phút chỉ là nhóm điều phối; checkpoint từng shot/chunk, không bắt buộc mỗi chunk đúng 5 phút nếu vướng shot.

### 22.1 Luồng ghép và khôi phục
1. Normalize đường dẫn và metadata, validate DAG/Xsheet; lưu nguồn không đổi.
2. Mỗi backend tạo artifact tạm, xác minh nội dung/metadata, hash, atomic replace cùng volume, checkpoint bền vững.
3. Renderer cắt/đệm theo chính sách rõ, giữ điểm cut, dùng timestamp nguyên; chuẩn hóa codec/SAR/pix_fmt/timebase trước stream-copy concat; nếu không tương thích phải normalize/re-encode có kiểm soát.
4. Mix từng stem trên timeline master, không nối AAC segment một cách mù quáng; kiểm tra AAC priming, PTS và cue onset; xuất MP4 H.264/AAC 48 kHz.
5. FFprobe + decode toàn bộ, kiểm tra marker đầu/giữa/cuối, cổng nguồn/quyền và duyệt trực quan. Bản xuất cũ chỉ bị thay thế khi bản mới hợp lệ.
6. Resume từ clip đã verified; nếu cache hỏng hoặc config/model/source đổi, invalidate dependency tương ứng. Có lock, cancel, disk/RAM budget, log; thử Windows thật trước phát hành.

## 23. Lab CPU: nguyên mẫu giảng dạy độc lập đã chạy

Các hàm dưới đây do VidePM đề xuất viết độc lập, không phải copy mã upstream. Chỉ dùng Python standard library để kiểm tra khái niệm timeline, DAG, cache keys, exposure, tiling, alpha và flow matching vô hướng. Không phải neural network, không kết xuất MP4 và không phải bản vá `videpm.py`. Các hàm teaching nhỏ còn cần validation và tối ưu khi đưa vào production. Ví dụ `content_key` nhận digest đầu vào đã tính sẵn, chưa phải kho cache; `tiles` chỉ kế hoạch hình học; `interpolation_recipe` chỉ lựa chọn frame/weight, không render.

`anime_core_reference.py`:
```python
"""Independent CPU-only teaching primitives, not an implementation of the upstream models."""
from fractions import Fraction
from graphlib import TopologicalSorter, CycleError
from hashlib import sha256
import json

def frame_sample(frame, fps, hz=48000):
    if type(frame) is not int or frame < 0 or fps <= 0 or hz <= 0:
        raise ValueError("invalid timebase")
    q = Fraction(frame * hz, 1) / Fraction(fps)
    return (2 * q.numerator + q.denominator) // (2 * q.denominator)

def source_position(output_frame, source_fps, output_fps):
    if type(output_frame) is not int or output_frame < 0 or source_fps <= 0 or output_fps <= 0:
        raise ValueError("invalid frame mapping")
    q = Fraction(output_frame) * Fraction(source_fps) / Fraction(output_fps)
    first = q.numerator // q.denominator
    return first, q - first

def interpolation_recipe(n, source_fps, output_fps, source_count, cuts):
    if source_count < 1:
        raise ValueError("empty source")
    i, t = source_position(n, source_fps, output_fps)
    i = min(i, source_count - 1)
    if i == source_count - 1 or i + 1 in cuts or not t:
        return i, i, Fraction(0)
    return i, i + 1, t

def schedule(graph):
    if any(d not in graph for deps in graph.values() for d in deps):
        raise ValueError("missing dependency")
    return tuple(TopologicalSorter(graph).static_order())

def content_key(engine, version, config, inputs):
    manifest = dict(engine=engine, version=version, config=config, inputs=inputs)
    canonical = json.dumps(manifest, sort_keys=True, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    return sha256(canonical.encode("utf-8")).hexdigest()

def exposure(cells, frame):
    """Sorted nonoverlapping [start,end) intervals referencing immutable drawings."""
    for start, end, drawing in cells:
        if start <= frame < end:
            return drawing
    return None

def tiles(w, h, tile, halo):
    if min(w,h,tile) < 1 or halo < 0:
        raise ValueError("invalid tile geometry")
    for y in range(0,h,tile):
        for x in range(0,w,tile):
            x1,y1=min(x+tile,w),min(y+tile,h)
            yield (x,y,x1,y1), (max(0,x-halo),max(0,y-halo),min(w,x1+halo),min(h,y1+halo))

def linear_over(foreground, background, alpha):
    if not 0 <= alpha <= 1:
        raise ValueError("invalid opacity")
    return tuple(alpha*f+(1-alpha)*b for f,b in zip(foreground,background,strict=True))

def flow_matching_scalar(x0, x1, t, sigma=0):
    """Analytic teaching example: path and its time derivative; no learned model."""
    return (1-(1-sigma)*t)*x0+t*x1, x1-(1-sigma)*x0
```

`test_anime_core_reference.py`:
```python
import unittest
from fractions import Fraction
from graphlib import CycleError
from anime_core_reference import *

class Tests(unittest.TestCase):
    def test_duration(self):
        self.assertEqual(frame_sample(144000,60),115200000)
        self.assertEqual(frame_sample(144000,60)-frame_sample(0,60),2400*48000)
    def test_noninteger_mapping(self):
        self.assertEqual(source_position(3,24,60),(1,Fraction(1,5)))
        self.assertEqual(source_position(5,24,60),(2,Fraction(0)))
    def test_cut_and_end(self):
        self.assertEqual(interpolation_recipe(4,24,60,9,{2}),(1,1,Fraction(0)))
        self.assertEqual(interpolation_recipe(3,24,60,9,set()),(1,2,Fraction(1,5)))
        self.assertEqual(interpolation_recipe(4,24,60,2,set()),(1,1,Fraction(0)))
    def test_dag(self):
        self.assertEqual(schedule({"image":[],"mix":["image"],"export":["mix"]}),("image","mix","export"))
        with self.assertRaises(CycleError): schedule({"a":["b"],"b":["a"]})
        with self.assertRaises(ValueError): schedule({"a":["missing"]})
    def test_cache(self):
        a=content_key("render","1",{"fps":60,"w":360},["abc"])
        self.assertEqual(a,content_key("render","1",{"w":360,"fps":60},["abc"]))
        self.assertNotEqual(a,content_key("render","2",{"fps":60,"w":360},["abc"]))
        self.assertNotEqual(a,content_key("render","1",{"fps":60,"w":360},["abcd"]))
    def test_exposure(self):
        c=[(0,2,"drawing-1"),(2,5,"drawing-2")]
        self.assertEqual([exposure(c,n) for n in range(6)],["drawing-1","drawing-1","drawing-2","drawing-2","drawing-2",None])
    def test_tiles(self):
        cover={}
        for core,read in tiles(19,13,7,2):
            x,y,x1,y1=core; a,b,c,d=read
            self.assertTrue(a<=x<x1<=c<=19 and b<=y<y1<=d<=13)
            for yy in range(y,y1):
                for xx in range(x,x1): cover[xx,yy]=cover.get((xx,yy),0)+1
        self.assertEqual(len(cover),19*13); self.assertEqual(set(cover.values()),{1})
    def test_alpha(self):
        self.assertEqual(linear_over((1,0,0),(0,0,1),.25),(.25,0,.75))
    def test_flow(self):
        p,v=flow_matching_scalar(2,10,.25)
        self.assertEqual((p,v),(4,8))
        self.assertEqual(flow_matching_scalar(2,10,1)[0],10)

if __name__=="__main__": unittest.main()
```

**Kết quả thực tế lần khảo sát:** Python 3.12.16, môi trường Linux, chạy `python -m unittest -v test_anime_core_reference`: 9/9 PASS, 0.002 giây theo unittest. Không suy ra hiệu năng Windows, model AI, render 40 phút hoặc chất lượng phim từ test đại số này.

| Test | Nội dung | Kết quả |
|---|---|---|
| duration | frame→sample đúng 40 phút | PASS |
| noninteger_mapping | 24→60 dùng phân số | PASS |
| cut_and_end | giữ frame ở cut, xử lý cuối nguồn | PASS |
| dag | thứ tự, cycle, dependency thiếu | PASS |
| cache | canonical hash và invalidation theo input/version | PASS |
| exposure | hold drawing chính xác | PASS |
| tiles | phủ lõi 19×13 đúng một lần và halo | PASS |
| alpha | blend RGB tuyến tính | PASS |
| flow | đường latent vô hướng và đạo hàm | PASS |

## 24. Kế hoạch hiểu sâu và nghiệm thu thực tế

### P0 (CPU)
- Xsheet + timeline integer với shot ranges, keyframe, hold, cut guard. Dữ liệu 40 phút tổng hợp, kế hoạch 144000 frame; test ở 24/25/30/60fps.
- Scheduler/cache checkpoint; fault injection, lock, disk-full, process interruption; benchmark peak RAM, CPU, latency, disk. Không tự ghi đè bản xuất.
- Render draft 360×640, nhẹ 540×960, test 60fps thật bằng FFmpeg. Kiểm tra mọi PTS/duration, số frame, audio cue sync mục tiêu tối đa 1 frame, decode toàn bộ. Chưa nghiệm thu ở lần khảo sát này.

### P1 (lõi ảnh và hoạt họa)
- Lineart/palette, compositing linear RGBA, onion-skin, pose-driven layers, rig/IK, facial pose + viseme. Lab shot 10s nhân vật độc lập với background; cấm dùng zoom toàn ảnh giả hoạt họa.
- Giữ trạng thái nhân vật/đạo cụ qua shot, freeze được đánh dấu chủ ý; các địa danh và đạo cụ chỉ nhận hồ sơ ảnh/nguồn đã xác thực.
- Tiling, edge-aware upscale, kiểm định lỗi biên, ghosting, tần số flicker; so sánh với baseline Lanczos/điều khiển xác định. Audio stems, sample alignment, phụ đề Unicode NFC.

### P2 (model adapter)
- Từng mô hình đánh giá readiness riêng: nguồn/weights/license, GPU/CPU, min RAM/VRAM, quality, cost, reproducibility, fallback, data privacy. Không tải trọng số tự động; không đặt điều kiện thành công sản xuất khi chỉ có máy yếu.
- Đối chiếu paper và code pinned release, đọc tests/model architecture/training objective, thử synthetic 1 shot rồi benchmark trên máy phù hợp. Không so sánh stars hoặc demo nhà phát triển thay benchmark.
- Metrics: identity similarity được hiệu chỉnh, pose/contact error, perceptual+pixel metrics, occlusion-aware warp error, frame count, PTS, onset errors, artifacts/speed/RAM; kiểm tra chủ quan độc lập.
- Nâng cấp documentation theo kết quả đo thực tế; không tuyên bố chạy 20 dự án.

**Thứ tự kỹ thuật đề xuất:** OpenToonz/Tahoma2D (Xsheet + lớp), ComfyUI (dependency/cache), Video2X (streaming/timebase/cut guard), RIFE (motion-aware interpolation), Real-ESRGAN/Anime4K (tiling/phục hồi), sau đó FramePack/ToonCrafter/AnimateDiff/ControlNet/StoryDiffusion và nhóm audio. Với Windows yếu, đây là hướng kiến trúc bền vững hơn khởi động bằng một video-diffusion model lớn.

## 25. Quyền và giới hạn
- Mã Apache/MIT/BSD vẫn yêu cầu bảo toàn thông báo/bản quyền/điều kiện khi tái sử dụng; GPL/AGPL có nghĩa vụ liên quan phân phối (và trường hợp AGPL qua mạng) cần xem xét cụ thể; adapter độc lập không tự động miễn nghĩa vụ. Không trộn code khi chưa phân tích tương thích.
- Mã nguồn mở không tự động cấp quyền weights/dataset/nhạc/mẫu anime/giọng nói. LivePortrait InsightFace models phi thương mại theo LICENSE, MMAudio checkpoints CC BY-NC 4.0 theo README, Style-Bert-VITS2 có điều khoản riêng từng model. Không phân phối weights hoặc nguồn media trong tài liệu.
- Đây là khảo sát 20 repo và các tệp đại diện, không phải audit hết hàng triệu dòng, không phải đào tạo mô hình, chưa kiểm tra mọi release/giấy phép dependency, chưa benchmark GPU, chưa chạy thử 40 phút. Mọi kết luận capability/hardware phải được tái kiểm chứng trên bản pin trước tích hợp.
