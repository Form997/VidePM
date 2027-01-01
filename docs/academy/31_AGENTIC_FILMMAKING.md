# Agentic Filmmaking

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
DAG tác vụ, agent có quyền hạn tối thiểu, schema đầu ra, budget, idempotency, cổng duyệt độc lập; không tự phát hành.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Giả lập agent biên kịch, hình ảnh, âm thanh và QC; thử lỗi kép, retry và chặn tài nguyên thiếu quyền.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://opentimelineio.readthedocs.io/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
