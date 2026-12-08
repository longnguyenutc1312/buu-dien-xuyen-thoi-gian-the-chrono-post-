<div align="center">

# Bưu Điện Xuyên Thời Gian · *The Chrono Post*

**Trinh thám Thư tín · Mô phỏng Nghiệp vụ Bưu cục 1998 · Diegetic UI**

[![Play Online](https://img.shields.io/badge/Play%20Online-GitHub%20Pages-8b261d?style=for-the-badge&logo=github)](https://longnguyenutc1312.github.io/buu-dien-xuyen-thoi-gian-the-chrono-post-/)
[![Tech Stack](https://img.shields.io/badge/Stack-HTML5%20%C2%B7%20CSS3%20%C2%B7%20Vanilla%20JS-2b2118?style=for-the-badge)](#kiến-trúc--cấu-trúc-dự-án)
[![Audio](https://img.shields.io/badge/Audio-Web%20Audio%20API%20Synth-4a5d23?style=for-the-badge)](#điểm-nhấn-thiết-kế--công-nghệ)
[![Status](https://img.shields.io/badge/Chapter%201-Vertical%20Slice%20Ready-b45309?style=for-the-badge)](#lộ-trình-phát-triển)

<img src="Model_Props%202D/Dr.Watermark_Gemini_1796460877715.jpg" alt="Bưu Điện Xuyên Thời Gian — Ca đêm 1998" width="760" />

</div>

> *"Ca đêm tháng 11/1998. Ngọn đèn bàn hắt ánh vàng lên mặt gỗ sẫm, ngoài mái tôn mưa rơi rả rích. Những phong bì trút ra từ bao tải không chỉ mang tin tức từ **Khu Mỏ Cũ** hay **Xóm Cảng** — mà còn lạc nhịp từ quá khứ năm 1992 lẫn tương lai năm 2004."*

---

## Giới thiệu

**Bưu Điện Xuyên Thời Gian (*The Chrono Post*)** là tựa game web trinh thám thư tín và mô phỏng nghiệp vụ bưu cục theo phong cách **Diegetic UI 1998** (lấy cảm hứng từ *Papers, Please*, *Return of the Obra Dinn* và *Strange Horticulture*).

Trong vai nhân viên trực ca đêm tại Trạm Bưu Điện Liên Huyện, người chơi phải:
- **Phân loại bưu phẩm** đúng hộc thị trấn giữa áp lực thời gian và quy định nghiệp vụ.
- **Khai thác manh mối Fair-play** bằng bộ 3 dụng cụ (Đèn bàn X-Ray, Kính lúp, Ấm nước hơi nước) với nguồn tài nguyên khan hiếm.
- **Định giá lòng tốt (*Pricing Kindness*):** Chấp nhận tự chịu phạt lương để dán nhãn chuyển hướng (*Re-routing*) cứu người, đối đầu trực tiếp với chi phí **than sưởi ấm (20.000đ/đêm)** và bi kịch **Hiệu ứng Cánh bướm (*Butterfly Guilt*)** giữa các thị trấn.

---

## Cơ chế & Nghiệp vụ Ca trực

| Hệ thống | Cơ chế cốt lõi | Giá trị thiết kế |
| :--- | :--- | :--- |
| **Phân loại Bưu phẩm** | Kiểm tra người gửi, người nhận, địa danh và dấu bưu điện trên `Envelope`, `Postcard`, `Flyer` từ 3 niên đại (**1992–1993**, **1998**, **2004**). | Rèn khả năng đối chiếu chéo thay vì đọc nhiệm vụ thụ động. |
| **Đèn bàn (X-Ray)** | Rê ánh sáng xuyên qua phong bì kín để soi bóng mờ vật chứng bên trong (cọc tiền, bản vẽ nứt, ống thuốc, chìa khóa). | **0 tốn tài nguyên** — tạo *Information Gap* & giúp nhận diện vật chứng không cần bóc. |
| **Kính lúp** | Soi chất liệu giấy (pơ-luya ố vàng, kraft công vụ, giấy laser 2004), tem thư, dấu mực nhòe và mùi ẩm/cồn y tế. | Tín hiệu ngoại quan phân biệt niên đại và mức độ khẩn cấp. |
| **Ấm nước Hơi nước** | Nhấn giữ để hơ bong keo niêm phong, đọc nội dung bí mật bên trong mà không làm rách thư. | Giới hạn **2 lượt/đêm** — ép người chơi cân nhắc giữ thư qua đêm. |
| **Ngăn Kéo Riêng** | Giữ lại tối đa **2 bưu phẩm** qua đêm để chờ manh mối đối chiếu (quá giới hạn bị phạt **-30.000đ**). | Cơ chế *Loss Aversion*: buộc phải chọn giữ hoặc giao đi. |
| **Nhãn Chuyển Hướng** | Dán nhãn *Re-routing* gửi thư tới đúng người cần cảnh báo ở hiện tại (**-15.000đ/lần** phạt nghiệp vụ). | *Pricing Kindness*: cứu người đồng nghĩa với việc cạn tiền mua than sưởi. |
| **Pinboard (Rule of Three)** | Ghim đủ bộ **3 mảnh (Quá khứ + Hiện tại + Tương lai)** để sợi chỉ đỏ căng lên xác nhận `Solved`. | Triệt tiêu đoán mò; tự động gạch đỏ manh mối cũ khi dòng thời gian thay đổi. |

---

## Điểm nhấn Thiết kế & Công nghệ

- **Zero-Dependency Web Stack:** Xây dựng hoàn toàn bằng **HTML5, CSS3 và Vanilla JavaScript (ES6+)** — không phụ thuộc framework hay engine WASM nặng nề, giúp gói `dist/` chỉ khoảng **4.7 MB** và khởi động gần như tức thì trên cả Desktop lẫn Mobile.
- **Diegetic UI & Game Feel:**
  - Typography hỗ trợ 100% tiếng Việt với `IBM Plex Mono` (số liệu, tem mộc, ghi chú) và `Lora` (tiêu đề, nút bấm, văn bản cổ điển).
  - Hiệu ứng quầng sáng X-Ray `mask-image` theo chuột và cảm ứng, hơi nước bốc hạt, mép phong bì cong theo nhiệt độ, rung bàn làm việc khi đóng dấu.
  - **Motif cái lạnh (Poe):** Khi ngân quỹ âm vì thiếu tiền mua than, giao diện phản ánh hơi thở bốc khói và dấu mộc đóng bị lệch góc (`.stamp-crooked`) do ngón tay tê cóng.
- **Web Audio API Synthesizer (`js/audio-synth.js`):** Tự tổng hợp toàn bộ âm thanh thời gian thực không cần file `.mp3` nặng: hợp âm Noir (`Dm9 → Bbmaj7 → Gm7 → A7`), tiếng mưa + đồng hồ `1Hz`, âm thanh môi trường ngẫu nhiên (xe chạy qua, còi xe xa, chim đêm), tiếng giấy sột soạt khác nhau theo 3 niên đại và tiếng xì hơi nước.
- **Kiến trúc Tách biệt Dữ liệu (Data-Driven):** Toàn bộ kịch bản, `appearIf` rẽ nhánh, `State Flags` và `Pinboard` định nghĩa qua JSON Schema chuẩn hóa, dễ dàng mở rộng sang nhiều chương.

---

## Kiến trúc & Cấu trúc Dự án

```text
├── index.html                  # Giao diện chính, SVG X-Ray symbols, Intro 3 bước & Modals
├── styles.css                  # Layout 3 cột 100vh, Diegetic UI 1998 & Responsive breakpoints
├── css/tactile-vfx.css         # Hiệu ứng ánh sáng X-Ray, hơi nước, rung bàn & dấu mộc
├── engine.js                   # Pure State Engine (chạy song song Browser & Node.js)
├── app.js                      # Điều phối gameplay, kéo-thả, format tiền tệ VNĐ 1998
├── js/audio-synth.js           # Bộ tổng hợp âm thanh Noir & môi trường (Web Audio API)
├── data/
│   └── vertical_slice_khu_mo.json  # Kịch bản Chương 1 (4 đêm, 27 bưu phẩm, 4 kết cục)
├── schemas/                    # JSON Schemas (letter, pinboard, town-state)
├── docs/                       # GDD v1.1, thiết kế Chương 1, cốt truyện & tiến độ
├── test_engine.js              # Bộ unit test Node.js cho rẽ nhánh, Pinboard & kết cục
└── dist/                       # Bản đóng gói web sạch sẵn sàng cho GitHub Pages / Itch.io
```

---

## Chạy Cục bộ & Kiểm thử

**1. Chạy chơi thử cục bộ:**
```powershell
python -m http.server 8080
```
Mở trình duyệt tại `http://localhost:8080`.

**2. Kiểm tra cú pháp & chạy Unit Test (Node.js):**
```powershell
node --check engine.js
node --check app.js
node --check js/audio-synth.js
node test_engine.js
```
Kết quả kỳ vọng: `ALL CHAPTER 1 ENGINE TESTS PASSED!`.

---

## Lộ trình Phát triển

| Giai đoạn | Trạng thái | Nội dung chính |
| :--- | :---: | :--- |
| **1. Hệ thống & JSON Schema** | Hoàn thành | Chốt `GDD_v1.1.md`, 6 cơ chế tâm lý học hành vi và 3 JSON Schema. |
| **2. Greybox Prototype** | Hoàn thành | Vòng lặp 1 ngày, bộ 3 công cụ, kinh tế sinh tồn và Ngăn kéo riêng. |
| **3. State Engine & Pinboard** | Hoàn thành | Bộ máy nhân quả xuyên ngày, Bảng Điều Tra và Chương 1 (*Khu Mỏ Cũ*). |
| **4. Diegetic UI, Âm thanh & Fair-play** | Hoàn thành | Giao diện 1998, nhạc nền Noir + âm thanh môi trường, nâng cấp logic & tiền tệ 1998, đóng gói `dist/`. |
| **5. Mở rộng Đa chương (10–14 ngày)** | Đang chuẩn bị | Thiết kế 3 thị trấn tiếp theo, nâng cấp Engine đa chương và cân bằng kinh tế dài ngày. |
| **6. Lưu tiến độ & Blind Playtest** | Kế hoạch | Auto-save (`localStorage` + Save Code chống mất dữ liệu Safari ITP) và tối ưu phát hành. |

---

## Tuyên bố Miễn trừ Trách nhiệm (Disclaimer)

*Bưu Điện Xuyên Thời Gian (The Chrono Post)* là một tác phẩm hư cấu. Mọi nhân vật, tổ chức, địa danh, dòng thời gian, tình tiết và nội dung thư từ xuất hiện trong trò chơi đều là sản phẩm sáng tạo của tác giả; mọi sự trùng hợp với thực tế (nếu có) hoàn toàn là ngẫu nhiên.

Các nghiệp vụ, hành động của nhân vật trong game (bao gồm việc bóc mở, giữ lại hoặc chuyển hướng thư từ) chỉ phục vụ mục đích kể chuyện và giải đố, không đại diện cho quy trình thực tế của ngành bưu chính và không khuyến khích áp dụng ngoài đời thực.
