# World Models

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Trạng thái s, hành động a, chuyển tiếp p(s'|s,a), quan sát o. Tách trạng thái xác định của scene graph khỏi mô hình sinh xác suất; lưu snapshot và event log.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Mô phỏng ghe đi qua các địa điểm, kiểm tra trạng thái và đạo cụ xuyên tập, replay cùng seed.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://worldmodels.github.io/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
