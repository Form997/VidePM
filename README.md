# VidePM

Dựng video ngắn trên máy cá nhân từ thẻ chữ tiếng Việt, ảnh và đoạn phim. Mở **index.html** trong trình duyệt để dựng trên bốn rãnh, phát thử toàn bộ timeline và lưu dự án. Trình xuất dùng Python, Pillow và FFmpeg. Sau khi cài đặt, cả hai phần hoạt động ngoại tuyến.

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
2. Chọn kiểu dọc, vuông hoặc ngang. Chỉnh thời lượng từng cảnh, thêm chữ phủ và âm thanh nếu cần. Chọn **Lưu JSON** trước khi đóng trình duyệt.
3. Chép JSON và tư liệu gốc vào cùng thư mục. Khi mở lại, chọn clip và dùng **Liên kết lại tệp** trong Thuộc tính để nghe hoặc xem lại. Trình duyệt chỉ dùng các tệp bạn chọn. Trình xuất đọc các đường dẫn tương đối bên trong thư mục dự án.
4. Chạy `python videpm.py du-an.json --draft -o xem-02.mp4`. Bỏ tham số `-o` để kiểm tra đường dẫn và kế hoạch khung. Lỗi đọc nội dung ảnh, phim hoặc âm thanh được phát hiện ở bước xuất.
5. Lưu kế hoạch, phông được phép phân phối, tư liệu, báo cáo JSON và video trong hồ sơ dự án riêng. Chỉ chia sẻ sau khi kiểm tra quyền sử dụng. Không đẩy tư liệu riêng lên Git.

## Bàn dựng đa rãnh

Mở trực tiếp `index.html` cạnh `board.css`, `timeline.js` và `board.js`. Web không cần máy chủ, mạng, thư viện ngoài hoặc WebGL. Trên màn hình hẹp, chọn Tư liệu, Xem trước hoặc Thuộc tính phía trên timeline. Bấm dấu hỏi để xem hướng dẫn.

- **Hình chính** nối các cảnh theo thứ tự. Nhập tệp để thêm cảnh hoặc kéo từ thư viện đến vị trí chèn. Kéo thân clip để đổi thứ tự. Kéo mép để đổi độ dài. Với phim, kéo mép trái về sau sẽ bỏ qua phần đầu của tệp. Clip phim mới mặc định dài 3 giây.
- **Chữ phủ** hiện trên hình trong khoảng đã chọn. Dùng Văn bản để thêm thẻ chữ toàn khung hoặc chữ phủ. Hai loại có vai trò khác nhau.
- **Âm thanh 1 và 2** phát cùng nhau. Có thể kéo clip giữa hai rãnh, thay đổi điểm vào và âm lượng riêng. Để tránh quá tải khi trộn hai nguồn lớn, giảm âm lượng từng clip. Nút loa chỉ tác động lúc nghe thử. Dạng sóng lấy từ tệp đã liên kết, tối đa 90 giây và 8 MB nếu trình duyệt giải mã được.
- **Đầu phát** hiển thị phút, giây, khung. Kéo trên thước để tua. Chọn clip rồi bấm Cắt tại một khung bên trong. Tắt biểu tượng nam châm để kéo chính xác hơn. Bật lại để hút về đầu phát hoặc các mép gần đó. Khi clip quá hẹp, phóng to để hiện tay nắm. Dùng nút vừa timeline để thu về toàn cảnh.

| Phím | Thao tác |
|---|---|
| Space, ←, → | Phát hoặc dừng, lùi hoặc tiến một khung |
| Home, End | Về đầu hoặc khung cuối |
| Ctrl+B, Delete | Cắt clip đang chọn, xóa clip |
| Ctrl+Z, Ctrl+Shift+Z | Hoàn tác, làm lại trong phiên, tối đa 80 bước |
| Ctrl+S, Ctrl + cuộn chuột | Tải JSON, thu phóng trên timeline |

Chiều dài phim bằng tổng số khung của rãnh hình. Các clip chữ và âm thanh giữ thời điểm riêng khi thay đổi thứ tự hình. Phần vượt cuối phim có nền đỏ và vẫn được lưu trong JSON. Chỉ phần nằm trong phim được phát và xuất. Mỗi rãnh hỗ trợ tối đa 100 clip, không cho hai clip cùng rãnh chồng lên nhau. JSON tối đa 1 MB. Tệp âm thanh gốc, ảnh và phim nằm ngoài JSON. Chọn **Lưu JSON** trước khi đóng trang.

### Tương thích

Dự án `videpm/1` vẫn được đọc và lưu theo cấu trúc cũ khi nội dung biểu diễn được bằng một chuỗi cảnh và một tệp tiếng chung. Âm thanh chung tự theo độ dài phim. Khi dùng chữ phủ, điểm vào phim khác 0 hoặc bố trí âm thanh riêng, web lưu `videpm/2`. Bản này cần `videpm.py` đi kèm để xuất. Sau khi chuyển định dạng, rãnh tiếng có thời lượng riêng. Cả hai định dạng đều dùng giây, thời điểm và độ dài được làm tròn đến khung gần nhất.

Ví dụ JSON có chữ phủ và hai rãnh âm thanh trống, chạy được mà không cần tệp tư liệu.

```json
{
  "format": "videpm/2", "preset": "ngang", "fps": 24,
  "scenes": [{"kind":"title", "text":"Buổi sớm bên sông", "seconds":4}],
  "titles": [{"kind":"title", "text":"Miền Tây", "start":1, "seconds":2}],
  "a1": [], "a2": []
}
```

Mỗi phần tử của `a1` hoặc `a2` có dạng `{"kind":"audio","src":"loi.wav","start":0,"seconds":2,"offset":1,"gain":0.8}`. Sắp xếp các phần tử theo `start` tăng dần. `offset` là điểm bắt đầu đọc trong nguồn âm thanh hoặc phim, mặc định 0. `gain` từ 0 đến 1, mặc định 1. Trình duyệt có thể thiếu bộ giải mã cho một số tệp. Kiểm tra bản nháp bằng FFmpeg để duyệt chữ, nhịp và tiếng.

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
