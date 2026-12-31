# Spatial AI

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Camera intrinsics/extrinsics, phép chiếu x~K[R|t]X, depth, SLAM, scene graph và semantic segmentation. Độ sâu monocular có thể thiếu tỷ lệ tuyệt đối.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Tái dựng đạo cụ tổng hợp có kích thước biết trước; đo reprojection error và sai số tỷ lệ.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://docs.opencv.org/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
