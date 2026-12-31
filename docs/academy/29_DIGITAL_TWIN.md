# Digital Twin

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Mô hình số có trạng thái, đơn vị, nguồn và phiên bản; chỉ gọi là twin khi có liên kết cập nhật với đối tượng thật. Cảnh phim tĩnh là digital replica.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Lập hồ sơ cầu và nhạc cụ từ nguồn được duyệt, kiểm tra kích thước và lịch sử thay đổi.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://openusd.org/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
