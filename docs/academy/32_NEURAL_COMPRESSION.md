# Neural Compression

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Rate-distortion L=D+λR, entropy model, latent codec; so sánh với H.264/AV1 về chất lượng, tốc độ, khả năng giải mã và tương thích.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Encode clip tổng hợp bằng FFmpeg baseline; neural codec chỉ khi có adapter và benchmark thực.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://ffmpeg.org/documentation.html
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
