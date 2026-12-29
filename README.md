# VidePM

Dựng video ngắn trên máy cá nhân từ thẻ chữ tiếng Việt, ảnh và đoạn phim. Mở **index.html** trong trình duyệt để xếp cảnh, xem trước từng ảnh hoặc phim đã chọn và lưu kế hoạch. Trình xuất dùng Python, Pillow và FFmpeg. Sau khi cài đặt, cả hai phần hoạt động ngoại tuyến.

## Bài thực hành đầu tiên

Cần Python 3.10 trở lên, FFmpeg có libx264, ffprobe và phông DejaVu Sans Bold hoặc Arial Bold. Trên Ubuntu có thể cài hai gói hệ thống `ffmpeg` và `fonts-dejavu-core`. Chạy các lệnh sau trong thư mục mã nguồn. Trên Windows dùng `.venv\Scripts\activate` thay dòng kích hoạt.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python videpm.py demo.json
python videpm.py demo.json --draft -o xem.mp4
python videpm.py demo.json -o ban-doc.mp4
```

Bản mẫu dài 5,5 giây, có 132 khung ở 24 fps. Cảnh thứ hai bắt đầu tại khung 60, tính từ 0. Kiểm tra bằng trình phát ở mốc 2,5 giây và chạy lệnh sau để đối chiếu bộ giải mã độc lập với kế hoạch.

```sh
ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,avg_frame_rate,nb_read_frames ban-doc.mp4
```

Chọn phông hỗ trợ tiếng Việt bằng `--font duong-dan.ttf` nếu máy thiếu phông mặc định. Khung xem trong trình duyệt mô phỏng bố cục. Dùng bản nháp để kiểm tra ngắt dòng, dấu tiếng Việt và nhịp chuyển trước khi xuất bản đầy đủ.

## Từ bảng dựng đến bàn giao

1. Mở JSON mẫu. Thêm một ảnh đã được phép sử dụng và di chuyển ảnh lên trước cảnh hai. Đừng đổi tên ảnh sau khi lưu kế hoạch.
2. Chọn kiểu dọc, vuông hoặc ngang. Tùy chọn thời lượng từng cảnh và một tệp âm thanh chung. Chọn **Lưu JSON** trước khi đóng trình duyệt.
3. Chép JSON và tư liệu gốc vào cùng thư mục. Khi mở lại, trình duyệt chỉ hiện tên tư liệu để tránh tự đọc tệp trên máy. Trình xuất đọc các đường dẫn tương đối bên trong thư mục dự án.
4. Chạy `python videpm.py du-an.json --draft -o xem-02.mp4`. Bỏ tham số `-o` để kiểm tra đường dẫn và kế hoạch khung. Lỗi đọc nội dung ảnh, phim hoặc âm thanh được phát hiện ở bước xuất.
5. Lưu kế hoạch, phông được phép phân phối, tư liệu, báo cáo JSON và video trong hồ sơ dự án riêng. Chỉ chia sẻ sau khi kiểm tra quyền sử dụng. Không đẩy tư liệu riêng lên Git.

### Ví dụ định dạng videpm/1

```json
{
  "format": "videpm/1", "preset": "ngang", "fps": 30,
  "audio": "loi-doc.wav",
  "scenes": [
    {"kind": "title", "text": "Một buổi sáng", "seconds": 2},
    {"kind": "image", "src": "ben-song.jpg", "seconds": 3.5},
    {"kind": "video", "src": "chuyen-do.mp4", "seconds": 6}
  ]
}
```

| Thuộc tính | Quy ước |
|---|---|
| preset | doc 1080 × 1920, vuong 1080 × 1080, ngang 1920 × 1080. Bản nháp giảm ba lần mỗi chiều. |
| fps | 24, 25, 30 hoặc 60. Từng cảnh làm tròn tới khung gần nhất, nửa khung làm tròn lên. |
| scenes | 1–100 cảnh, mỗi cảnh tối đa 120 giây, tổng tối đa 15 phút. Thẻ chữ tối đa 140 ký tự và phải vừa khung. |
| image, video | PNG, JPEG, WebP và MP4, MOV, WebM, MKV. Ảnh động dùng khung đầu. Phim lấy từ đầu, cắt ngắn hoặc giữ khung cuối. |
| audio | WAV, M4A, MP3, FLAC hoặc OGG. Bỏ tiếng gốc từng phim. Âm thanh chung được cắt hoặc đệm im lặng, mã hóa AAC. Bỏ trường này để xuất không tiếng. |

Trình xuất chỉ đưa tệp đích vào sử dụng sau khi ffprobe xác nhận độ phân giải, số khung, tốc độ và sự hiện diện của kênh âm thanh đã yêu cầu. Mặc định cần hệ tệp hỗ trợ hard link và tên đích chưa tồn tại. Chỉ dùng `--replace` khi chủ động thay bản cũ. Hãy dùng tư liệu tin cậy và dành chỗ cho tệp tạm. Mỗi tác vụ FFmpeg có giới hạn 10 phút.

## Kiểm thử

`python -m unittest -v` dùng ảnh và âm thanh im lặng tổng hợp, thử ba tỉ lệ, clip ngắn, sai số thời gian và bảo toàn bản cũ. Để kiểm tra trình duyệt, cài thêm Playwright, chạy `python -m playwright install chromium` rồi `python verify_board.py`. Quy trình GitHub Actions chạy cả hai nhóm và giữ bản nháp mẫu cùng báo cáo trong 7 ngày.
