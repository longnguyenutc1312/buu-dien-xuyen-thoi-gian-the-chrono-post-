---
name: chrono-post-art
description: >-
  Quy chuẩn tạo và chỉnh sửa tài nguyên hình ảnh cho game Bưu Điện Xuyên Thời Gian
  (The Chrono Post) bối cảnh Việt Nam 1998. Kích hoạt khi cần tạo ảnh bìa chương,
  bản đồ địa hình, vật chứng, tranh bé An, ảnh đính kèm thư (attachmentImage),
  hoặc chỉnh sửa ảnh lưu vào Model_Props 2D/.
---

# Chrono Post Art — Quy chuẩn Hình ảnh 1998

Skill này chuẩn hóa phong cách, thông số kỹ thuật và quy trình tạo/lưu ảnh cho dự án web game **Bưu Điện Xuyên Thời Gian** tại `D:\Bưu Điện Xuyên Thời Gian`.

---

## 1. Quy chuẩn Thẩm mỹ (1998 Vietnam Noir)

- **Bối cảnh:** Việt Nam tháng 11/1998, trời rét mưa phùn, không gian phòng trực bưu điện vùng núi / ga xép / thị trấn nhỏ về đêm.
- **Ánh sáng & Màu sắc:** Ánh sáng đèn dầu / đèn bàn dây tóc vàng ấm (`#d97706` / `#f59e0b` trên nền gỗ tối), giấy cũ pơ-luya ố vàng, mực tím/xanh nhòe, bụi than đá, chất ảnh film thập niên 90 hơi nhiễu hạt.
- **Phân biệt niên đại:**
  - `1989–1993` (Quá khứ): Giấy pơ-luya mỏng ố vàng đậm, tem cũ, bụi xi măng hoặc bụi than, chữ viết tay/máy đánh chữ cũ.
  - `1998` (Hiện tại): Giấy kraft công vụ, sổ trực bìa cứng, dấu mộc đỏ nhòe, ánh đèn bàn vàng ấm.
  - `2003–2004` (Tương lai): Giấy trắng dày sắc nét hơn, có thể có mã vạch in laser/biên bản đánh máy hiện đại hơn, nhưng vẫn giữ tông trầm hoài niệm khi nằm trên mặt bàn 1998.
- **Cấm tuyệt đối:** Watermark, logo góc ảnh, UI hiện đại, smartphone/màn hình LED, xe cộ/trang phục hậu-1998 (trừ chi tiết có chủ đích của hồ sơ 2003–2004).

---

## 2. Ảnh Tham chiếu Gốc (Style Consistency)

Khi tạo ảnh mới cần đồng bộ chất liệu với game, đính kèm các file tham chiếu sẵn có trong `Model_Props 2D/`:

- **Ảnh bìa Chương 1:** `Model_Props 2D/Dr.Watermark_Gemini_1796460877715.jpg`
- **Ảnh bìa Chương 2:** `Model_Props 2D/gemini-watermark-removed-5-images/watermark-removed-Gemini_Generated_Image_xgvlajxgvlajxgvl.png`
- **Bản đồ Chương 2:** `Model_Props 2D/gemini-watermark-removed-5-images/ban_do_deo_may_1998.jpg`
- **Vật chứng mẫu (kẹp chì & sơ đồ ta-luy):** `Model_Props 2D/gemini-watermark-removed-5-images/watermark-removed-Gemini_Generated_Image_rfn8r6rfn8r6rfn8.png`
- **Tranh bé An mẫu:** `Model_Props 2D/gemini-watermark-removed-5-images/watermark-removed-Gemini_Generated_Image_9ekka89ekka89ekk.png`

---

## 3. Thông số Kỹ thuật theo Loại Asset

| Loại Asset | Tỷ lệ & Định dạng | Yêu cầu Bố cục |
| :--- | :--- | :--- |
| **Ảnh bìa Chương (`splashImage`)** | `16:9` (`.jpg` hoặc `.webp`/`.png`) | Góc nhìn mặt bàn bưu điện ban đêm, chừa khoảng tối phía dưới/giữa để chữ tiêu đề & nút UI nổi rõ. |
| **Bản đồ Địa hình (`map.image`)** | `16:9` (khớp `viewBox="0 0 1000 562"`) | Nhìn thẳng từ trên xuống (top-down), giấy bản đồ quân sự/địa hình cũ, đường đồng mức & địa danh tiếng Việt có dấu rõ ràng, không đặt chữ quá sát mép. |
| **Ảnh đính kèm thư (`attachmentImage`) / Vật chứng** | `4:3` hoặc `1:1` (`.jpg` / `.png`) | Vật thể đặt trên nền gỗ tối hoặc giấy hồ sơ cũ, cận cảnh rõ chi tiết phục vụ soi Kính lúp. |
| **Tranh vẽ bé An** | `4:3` (`.png` / `.jpg`) | Nét bút sáp màu trẻ em nguệch ngoạc trên giấy ô ly học sinh cũ năm 1998. |
| **Icon / X-Ray (`<symbol>`)** | `.svg` | **Ưu tiên dùng lại** kho `Model_Props 2D/icons/` hoặc thêm `<symbol>` SVG gọn nhẹ trong `index.html` thay vì tạo ảnh raster nặng. |

---

## 4. Quy trình Tạo & Lưu File

1. **Tạo / Chỉnh sửa ảnh:**
   - Gọi subagent **`image-generator`** có sẵn trong Antigravity với prompt mô tả rõ bối cảnh, chất liệu 1998, tỷ lệ khung hình, và truyền ảnh tham chiếu ở Mục 2 khi cần giữ đồng bộ phong cách.
   - Nếu người dùng muốn tự tinh chỉnh trên **Google AI Studio (Nano Banana 2)** hoặc tách nền bằng **Photopea**, xuất kèm prompt chuẩn và hướng dẫn hậu kỳ tương ứng.
2. **Đặt tên & Lưu file:**
   - Lưu vào `Model_Props 2D/` (hoặc thư mục con theo chương như `Model_Props 2D/chapter2/`, `Model_Props 2D/chapter3/`).
   - Tên file dùng **chữ thường `snake_case`, không dấu tiếng Việt, không khoảng trắng** (ví dụ: `c2_d3_khoa_ghi_deo_may_1998.jpg`, `c3_splash_cover.jpg`).
3. **Tích hợp & Kiểm tra:**
   - Khi gắn đường dẫn mới vào `data/*.json` hoặc `app.js`, chạy `node validate_data.js` để kiểm tra hợp lệ.
   - Nhắc đồng bộ file ảnh mới và JSON sang thư mục `dist/` trước khi deploy.
