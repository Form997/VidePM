# Volumetric Video

> Đề cương nghiên cứu VidePM NEXT; chưa triển khai hoặc nghiệm thu.

## Nguyên lý
Multi-view capture, calibration, point cloud, mesh động, voxel và free-viewpoint rendering; quản lý che khuất và đồng bộ camera.

## Tích hợp VidePM
Adapter độc lập, manifest JSON gồm input/output hash, model/version, cấu hình, nguồn và quyền, log, trạng thái duyệt. Không tự tải model nặng; Windows CPU là baseline, GPU/cloud tùy chọn. Cache theo nội dung, checkpoint nguyên tử, proxy dọc 360×640; xuất qua timeline 60 fps/48 kHz và FFmpeg.

## Thực hành và kiểm thử
Tạo chuỗi camera ảo, kiểm tra góc nhìn giữ lại, băng thông và dung lượng cache.

## Nghiệm thu
Ghi cấu hình máy, thời gian, peak RAM, dung lượng, phiên bản, dữ liệu và sai số; so sánh baseline, kiểm thử hồi quy, lỗi phục hồi và duyệt trực quan. Không công bố kết quả chưa chạy.

## Nguồn khởi đầu
https://www.mpeg.org/
URL chưa được kiểm tra trực tuyến trong lần cập nhật này.
