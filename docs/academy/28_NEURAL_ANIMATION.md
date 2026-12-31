# Neural Animation

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Motion diffusion, retargeting, pose conditioning, IK, FACS, phoneme/viseme; giữ rig và giới hạn khớp làm ràng buộc.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Chu kỳ đi bộ và thoại tiếng Việt; đo foot sliding, lỗi khớp, drift mặt, sync marker.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://docs.blender.org/manual/en/latest/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
