# Frontier Research 2026

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Theo dõi 4DGS, world models, neural rendering, animatable 3D, audio-video joint generation và neural codecs. Phân biệt bài báo, demo, mã nguồn, sản phẩm và khả năng CPU. Không khẳng định mới nhất nếu chưa xác minh ngày.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Lập registry DOI/URL, ngày công bố, license, hardware, benchmark, reproducibility và trạng thái xác minh; ưu tiên baseline CPU.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://arxiv.org/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
