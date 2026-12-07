# Chương 2: Chuyến Tàu Đêm Số 04 (Ga Xép Đèo Mây)

> **Bối cảnh:** Trạm Bưu Điện Liên Huyện — Ca trực đêm (19/11/1998 – 22/11/1998)
> **Thị trấn chính:** Ga Xép Đèo Mây *(phụ: Xóm Rừng — Lâm Trường Cũ tạo hiệu ứng Butterfly Guilt; gia đình nhân vật chính: chị Mai & bé An)*
> **Trạng thái hiện tại:** Đã triển khai **Vertical Slice Đêm 1** trong [data/chapter2_deo_may.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/data/chapter2_deo_may.json) kèm bộ ảnh 1998 ([Generated Image December 07, 2026 - 2_52PM.jpg](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/Model_Props%202D/Generated%20Image%20December%2007,%202026%20-%202_52PM.jpg), bản đồ [Gemini_Generated_Image_y4bhcjy4bhcjy4bh.png](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/Model_Props%202D/Gemini_Generated_Image_y4bhcjy4bhcjy4bh.png), ảnh đính kèm thư gia đình & vật chứng ta-luy) và âm thanh còi tàu 3 nhịp (`_playTrainWhistle()`); Đêm 2–4 đang lên kịch bản chi tiết theo [MASTER RULEBOOK.txt](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/C%E1%BB%91t%20truy%E1%BB%87n/MASTER%20RULEBOOK.txt).

---

## 1. Khóa Fabula & Reverse Plotting (3 Niên đại: `12/1989` – `11/1998` – `12/2003`)

* **Thảm họa tương lai (`12/2003` nhìn lại — Trích lục 114/2003):** Vào đúng **01:40 rạng sáng 22/11/1998 (đêm trực 21/11)**, Chuyến tàu đêm số 04 chạy qua Ga Xép Đèo Mây trượt khỏi đường ray chính, lao vào nhánh tránh cũ gây sạt lở nghiêm trọng vách ta-luy Tây, vùi lấp đội khảo sát mở hầm của **Kỹ sư Lan Anh** và khiến dự án khoan hầm bị đình chỉ vô thời hạn.
* **Nguyên nhân gốc (`12/1989`):** **Ông Hoàng Văn Khải** (Trưởng ga Đèo Mây năm 1989, đến năm 1998 là Phó Ban Điều Độ Đường Sắt Khu Vực) từng lén ghép **Toa số 7** chở hàng lậu quá tải trọng dốc đèo `18‰` vào đuôi Chuyến tàu đêm số 04 (không ghi sổ tổng, ký tắt `H.V.K.`). Để che giấu khi bị phát hiện, ông chỉnh chậm **đồng hồ mẹ của nhà ga 12 phút** (`01:28` thay vì `01:40`) và im lặng không phát lệnh cắt toa, khiến người gác ghi **Ông Ba Tín** bẻ nhầm cần tránh tàu.
* **Điểm gãy hiện tại (`11/1998`):** Mũi khoan địa chất của Kỹ sư Lan Anh ở ta-luy Tây chỉ còn cách xác toa hàng số 7 đúng 12 mét. Kẻ tống tiền gửi thư nặc danh kèm kẹp chì niêm phong gãy đôi và sơ đồ mặt cắt ta-luy cho ông Khải. Ông Khải sắp đặt tái diễn tai nạn đêm 21/11 để đóng vĩnh viễn tuyến Ga Xép Đèo Mây, đồng thời đẩy **Lái tàu Trần Hùng** làm kẻ thế thân ồn ào (*Red Herring*).
* **Nghịch lý đánh đổi (*Butterfly Guilt*):** Đường đất nối vào **Xóm Rừng** (30 hộ công nhân + 18 cháu nhỏ nội trú) đã sạt taluy sau trận mưa 18/11. Nguồn dầu hỏa sưởi và gạo chỉ đủ tới trưa 22/11, phụ thuộc hoàn toàn vào **đoàn tàu tiếp tế số 06** chạy bám đuôi Chuyến tàu đêm số 04. Chặn tàu 04 quá 24 giờ sẽ cô lập hoàn toàn Xóm Rừng giữa đợt rét.

---

## 2. Cấu trúc Vertical Slice Đêm 1 (`19/11/1998`)

### 9 Bưu phẩm trong Ca Đêm 1
| ID | Loại & Niên đại | Nội dung chính | Công cụ & Manh mối |
| :--- | :--- | :--- | :--- |
| `c2_d1_ticket_intro` | Bưu thiếp (`1989`) | Vé tàu đêm số 04 ngày `12/12/1989` + lời cảnh báo viết chì than | `isPersonalMail` (Túi Cá Nhân) |
| `c2_d1_family_mai` | Bưu thiếp (`1998`) | Thư chị Mai & bé An (áo bông chần, ho về đêm, thuốc tây tăng giá) | `isFamilyMail`, `isPersonalMail` |
| `c2_d1_notice_khai` | Tờ rơi (`1998`) | Thông cáo Ban Điều Độ ký **Hoàng Văn Khải** (giấu vật chứng dưới *"đồ dùng trực ga thường nhật"*) | Hộc Ga Xép Đèo Mây |
| `c2_d1_bulletin_hung` | Tờ rơi (`1998`) | Bản tin kỷ luật **Lái tàu Trần Hùng** (cờ-lê dính dầu, rượu trắng, lời đe dọa) | *Red Herring* |
| `c2_d1_postcard_passenger_1989` | Bưu thiếp (`1989`) | Hành khách toa 03 thấy bóng áo mưa chạy ra cần bẻ ghi lúc đồng hồ hiên ga chỉ `01:28` | **Kính lúp**: `01:20` niêm phong túi 04 tại Ga Đá Trắng → `c2_clue_clock_0128` |
| `c2_d1_dispatch_xom_rung` | Tờ rơi (`1998`) | Phiếu tiếp tế khẩn cấp Xóm Rừng (tàu 06 bám đuôi tàu 04) | `c2_clue_xom_rung_supply` |
| `c2_d1_env_manifest_1989` | Phong bì A (`1989`) | Phiếu ghép 06 toa đạt chuẩn (giấy đen bụi than, tem 100đ) | **Ấm nước + Kính lúp**: vết tẩy *"Toa số 7... Ký duyệt: H.V.K."* → `c2_clue_car7_1989` |
| `c2_d1_env_report_2003` | Phong bì B (`2003`) | Trích lục sự cố 114/2003: `01:40` tàu 04 lao vào nhánh tránh cũ vùi lấp đội Lan Anh | **Kính lúp**: mã vạch `2003`, cháy xém → `c2_clue_crash_2003` |
| `c2_d1_env_secret_khai_1998` | Phong bì C (`1998`) | Thư nặc danh đóng dấu **MẬT** gửi Hoàng Văn Khải | **X-Ray (`broken_lead_seal`)**: kẹp chì gãy + sơ đồ ta-luy (giới hạn 2 lượt hơi nước ép cất Ngăn kéo riêng) |

### 3 Cụm Pinboard, Bản đồ & Âm thanh Chương 2
- **Pinboard (Rule of Three):** `c2_cluster_12min` (*12 Phút Bị Đánh Cắp*), `c2_cluster_car7` (*Toa Số 7 Dưới Chân Ta-luy*), `c2_cluster_xom_rung` (*Nút Thắt Tuyến Tiếp Tế Xóm Rừng*). Ở Đêm 1, không cụm nào đủ 3 mảnh để đảm bảo chống đoán mò.
- **Bản đồ Địa hình Đèo Mây 1998 (`viewBox="0 0 1000 562"`):** Sử dụng [Gemini_Generated_Image_y4bhcjy4bhcjy4bh.png](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/Model_Props%202D/Gemini_Generated_Image_y4bhcjy4bhcjy4bh.png) với 5 hotspot (`ga_da_trang`, `ga_deo_may`, `nhanh_tranh_cu`, `xom_rung`, `benh_xa_thi_tran`). **Bẫy Bản đồ 1 (`connect`: `ga_da_trang` ↔ `ga_deo_may`):** `14 km` ở tốc độ tối đa `42 km/h` cần tối thiểu `20 phút` (`01:20 + 20p = 01:40 ≠ 01:28`), lật tẩy đồng hồ hiên ga bị chỉnh chậm 12 phút.
- **Ảnh đính kèm thư & Âm thanh:** Tranh bút sáp bé An (`Gemini_Generated_Image_9ekka89ekka89ekk.png`) gắn vào `c2_d1_family_mai`; kẹp chì gãy & mảnh sơ đồ ta-luy (`Gemini_Generated_Image_rfn8r6rfn8r6rfn8.png`) gắn vào `c2_d1_env_secret_khai_1998`; `PostalAudioSynth` tự chuyển sang phát hồi còi tàu hỏa 3 nhịp (`_playTrainWhistle()`) trong nền đêm Đèo Mây.

---

## 3. Lộ trình tiếp theo (Đêm 2 – Đêm 4)
1. **Đêm 2 (`20/11/1998`):** Mở tiếp hồ sơ *Bệnh Xá Thị Trấn — Hồ Sơ Lưu Trữ 12/1989* để tung cú *Double Bluff* (ngoại phạm giả của Hoàng Văn Khải) + Bẫy bản đồ 2.
2. **Đêm 3 (`21/11/1998`):** Phản hồi nhánh theo `train04_warned` / `khai_exposed`, giải bài toán *Butterfly Guilt* giữa Chuyến tàu 04 và tàu tiếp tế 06 cho Xóm Rừng + Bẫy bản đồ 3–4.
3. **Đêm 4 (`22/11/1998`):** Hồ sơ Tổng kết 4 mảnh, 4 kết cục Chương 2 và teaser Chương 3.
