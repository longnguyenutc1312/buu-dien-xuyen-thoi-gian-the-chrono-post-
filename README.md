# 📮 Bưu Điện Xuyên Thời Gian (The Chrono Post)

> **Ca đêm năm 1998.** Ngọn đèn bàn hắt ánh vàng lên mặt gỗ sẫm, ngoài cửa kính mưa rơi rả rích. Những lá thư gửi đến không chỉ mang theo tin tức từ **Khu Mỏ Cũ** hay **Xóm Cảng** — mà còn lạc nhịp từ quá khứ lẫn tương lai.

🎮 **Chơi trực tiếp trên trình duyệt:**  
👉 **[https://longnguyenutc1312.github.io/buu-dien-xuyen-thoi-gian-the-chrono-post-/](https://longnguyenutc1312.github.io/buu-dien-xuyen-thoi-gian-the-chrono-post-/)**

---

## ✨ Giới thiệu

**Bưu Điện Xuyên Thời Gian (The Chrono Post)** là tựa game web giải đố — trinh thám mô phỏng nghiệp vụ bưu cục theo phong cách **Diegetic UI 1998** (lấy cảm hứng từ *Papers, Please* và *Strange Horticulture*). 

Trong vai nhân viên trực ca đêm tháng 11/1998, bạn phải phân loại bưu phẩm đúng hộc thị trấn, kiểm tra các dấu hiệu bất thường xuyên niên đại, cân đối chi phí sinh hoạt mỗi ngày và âm thầm chắp nối manh mối để ngăn chặn thảm họa sắp ập xuống thị trấn.

---

## 🕹️ Cơ chế & Nghiệp vụ Ca trực

* **Phân loại Bưu phẩm:** Kiểm tra người gửi, người nhận, địa chỉ và dấu bưu điện trên Phong bì (`Envelope`), Bưu thiếp (`Postcard`) và Tờ rơi (`Flyer`) từ 3 niên đại (**Quá khứ 1992**, **Hiện tại 1998**, **Tương lai 2004**) để chia đúng vào hộc **Khu Mỏ Cũ** hoặc **Xóm Cảng**.
* **Bộ 3 Dụng cụ Nghiệp vụ:**
  * 💡 **Đèn bàn (X-Ray):** Di chuyển quầng sáng xuyên thấu lớp phong bì để phát hiện bản vẽ, vật phẩm hoặc dấu hiệu giấu kín bên trong.
  * 🔍 **Kính lúp:** Soi kỹ tem thư, mực nhòe và dấu bưu điện để phát hiện thư giả mạo hoặc sai lệch thời gian.
  * ♨️ **Ấm nước hơi nước:** Nhấn giữ để hơ bong keo niêm phong, đọc nội dung bí mật bên trong mà không làm rách thư (giới hạn lượt hơi nước mỗi ca).
* **Sổ Tay Địa Lý & Bảng Điều Tra (Pinboard):** Tự động ghi nhận thay đổi tên đường/địa danh theo thời gian; cho phép liên kết các cụm manh mối để mở khóa sự thật.
* **Ngăn Kéo Riêng & Kinh tế Sinh tồn:** Giữ lại tối đa **2 bưu phẩm** qua đêm để chờ manh mối đối chiếu (giữ quá giới hạn sẽ bị phạt tiền). Cân đối tiền lương mỗi ca với chi phí **Than sưởi (`-$25/ngày`)**.

---

## 🛠️ Công nghệ & Kiến trúc

* **Frontend thuần (Zero-dependency):** HTML5, CSS3 (Diegetic UI, hiệu ứng ánh sáng `mask-image`, hạt hơi nước, con dấu SVG) và Vanilla JavaScript (ES6+).
* **Âm thanh tổng hợp 0 KB (Web Audio API):** Nhạc nền Noir 1998 (`Dm9 → Bbmaj7 → Gm7 → A7`), tiếng mưa rơi, tiếng tích tắc đồng hồ `1Hz`, tiếng sột soạt giấy theo từng niên đại và tiếng đóng dấu mộc.
* **Data-driven Engine:** Kịch bản và điều kiện rẽ nhánh (`appear_if`, `State Flags`, `Pinboard Clusters`) được tách riêng hoàn toàn bằng cấu trúc JSON.

---

## 📂 Cấu trúc Thư mục

```text
├── index.html               # Giao diện bàn làm việc bưu điện 1998 & các modal
├── styles.css               # Hệ thống giao diện gỗ gụ, sổ tay kẻ dòng, hộc tủ đồng thau
├── engine.js                # Bộ máy xử lý nhân quả, rẽ nhánh ngày & đánh giá kết cục
├── app.js                   # Điều phối vòng lặp game, kéo-thả & tương tác dụng cụ
├── css/
│   └── tactile-vfx.css      # Hiệu ứng xúc giác: X-ray theo chuột, hơi nước, đóng dấu
├── js/
│   └── audio-synth.js       # Bộ tổng hợp âm thanh & nhạc nền Web Audio API
├── data/
│   └── vertical_slice_khu_mo.json  # Dữ liệu kịch bản Chương 1 (4 ngày, 25 thư, 4 kết cục)
└── Model_Props 2D/          # Tài nguyên hình ảnh & chất liệu 2D
