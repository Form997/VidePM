# Gaussian Splatting 3D/4D

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Gaussian có tâm μ, covariance Σ=RSSᵀRᵀ, opacity và màu phụ thuộc hướng; chiếu và alpha compositing theo chiều sâu. 4D thêm biến dạng hoặc tham số thời gian; không mặc định là mesh riggable.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Dùng cảnh tổng hợp nhiều camera, đo lỗi góc nhìn mới, flicker, dung lượng và tốc độ phát; CPU chỉ ưu tiên proxy.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
