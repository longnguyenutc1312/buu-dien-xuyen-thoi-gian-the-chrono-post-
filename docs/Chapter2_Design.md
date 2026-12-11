# Chương 2: Chuyến Tàu Đêm Số 04 (Ga Xép Đèo Mây)

> **Bối cảnh:** Trạm Bưu Điện Liên Huyện — Ca trực đêm (19/11/1998 – 22/11/1998)  
> **Thị trấn chính:** Ga Xép Đèo Mây *(phụ: Xóm Rừng — Lâm Trường Cũ tạo hiệu ứng Butterfly Guilt; gia đình nhân vật chính: chị Mai & bé An)*  
> **Trạng thái hiện tại:** Đã hoàn thiện **trọn vẹn 4 Đêm (`totalDays: 4`)** trong [data/chapter2_deo_may.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/data/chapter2_deo_may.json) (45 bưu phẩm JSON: 11 Đêm 1 + 11 Đêm 2 + 11 Đêm 3 + 12 Đêm 4 cho Hồ sơ Tổng kết 4 mảnh, 4 Kết cục & Teaser Chương 3), **4/4 Bẫy Bản đồ** trên bản đồ sạch [ban_do_deo_may_1998.jpg](file:///D:/Bưu Điện Xuyên Thời Gian/Model_Props 2D/gemini-watermark-removed-5-images/ban_do_deo_may_1998.jpg), **3/3 Cụm Pinboard** kèm hiệu ứng gạch đỏ dòng thời gian (`invalidatedByFlag`), đồng bộ thông báo chuyển chương với Chương 1 (`Chương 1: Khu Mỏ Cũ` ↔ `Chương 2: Chuyến Tàu Đêm Số 04`), và âm thanh còi tàu 3 nhịp (`_playTrainWhistle()`).

---

## 1. Khóa Fabula & Reverse Plotting (3 Niên đại: `12/1989` – `11/1998` – `12/2003`)

* **Thảm họa tương lai (`12/2003` nhìn lại — Trích lục 114/2003):** Vào đúng **01:40 rạng sáng 22/11/1998 (đêm trực 21/11)**, Chuyến tàu đêm số 04 chạy qua Ga Xép Đèo Mây trượt khỏi đường ray chính, lao vào nhánh tránh cũ gây sạt lở nghiêm trọng vách ta-luy Tây, vùi lấp đội khảo sát mở hầm của **Kỹ sư Lan Anh** và khiến dự án khoan hầm bị đình chỉ vô thời hạn.
* **Nguyên nhân gốc (`12/1989`):** **Ông Hoàng Văn Khải** (Trưởng ga Đèo Mây năm 1989, đến năm 1998 là Phó Ban Điều Độ Đường Sắt Khu Vực) từng lén ghép **Toa số 7** chở hàng lậu quá tải trọng dốc đèo `18‰` vào đuôi Chuyến tàu đêm số 04 (không ghi sổ tổng, ký tắt `H.V.K.`). Để che giấu khi bị phát hiện, ông chỉnh chậm **đồng hồ mẹ của nhà ga 12 phút** (`01:28` thay vì `01:40`) và im lặng không phát lệnh cắt toa, khiến người gác ghi **Ông Ba Tín** bẻ nhầm cần tránh tàu.
* **Điểm gãy hiện tại (`11/1998`):** Mũi khoan địa chất của Kỹ sư Lan Anh ở ta-luy Tây chỉ còn cách xác toa hàng số 7 đúng 12 mét. Kẻ tống tiền gửi thư nặc danh kèm kẹp chì niêm phong gãy đôi và sơ đồ mặt cắt ta-luy cho ông Khải. Ông Khải sắp đặt tái diễn tai nạn đêm 21/11 để đóng vĩnh viễn tuyến Ga Xép Đèo Mây, đồng thời đẩy **Lái tàu Trần Hùng** làm kẻ thế thân ồn ào (*Red Herring*).
* **Nghịch lý đánh đổi (*Butterfly Guilt*):** Đường đất nối vào **Xóm Rừng** (30 hộ công nhân + 18 cháu nhỏ nội trú) đã sạt taluy sau trận mưa 18/11. Nguồn dầu hỏa sưởi và gạo chỉ đủ tới trưa 22/11, phụ thuộc hoàn toàn vào **đoàn tàu tiếp tế số 06** chạy bám đuôi Chuyến tàu đêm số 04. Chặn tàu 04 quá 24 giờ sẽ cô lập hoàn toàn Xóm Rừng giữa đợt rét.

---

## 2. Cấu trúc Đêm 1 (`19/11/1998` — 11 Bưu phẩm)

| ID | Loại & Niên đại | Nội dung chính | Công cụ & Manh mối |
| :--- | :--- | :--- | :--- |
| `c2_d1_ticket_intro` *(1/4)* | Bưu thiếp (`1989`) | Vé tàu đêm số 04 ngày `12/12/1989` + lời cảnh báo viết chì than | `isPersonalMail` (Túi Cá Nhân) |
| `c2_d1_family_mai` *(2/4)* | Bưu thiếp (`1998`) | Thư chị Mai & bé An (áo bông chần, ho về đêm, thuốc tây tăng giá) | `isFamilyMail`, `isPersonalMail` |
| `c2_d1_postcard_passenger_1989` *(3/4)* | Bưu thiếp (`1989`) | Hành khách toa 03 thấy bóng áo mưa chạy ra cần bẻ ghi lúc đồng hồ hiên ga chỉ `01:28` | **Kính lúp**: `01:20` niêm phong túi 04 tại Ga Đá Trắng (`mc_c2_d1_bag_time` mở Bản Đồ) → `c2_clue_clock_0128` |
| `c2_d1_env_manifest_1989` *(4/4)* | Phong bì A (`1989`) | Phiếu ghép 06 toa đạt chuẩn (giấy đen bụi than, tem 100đ) | **Đèn X-Ray + Ấm nước + Kính lúp**: vết tẩy *"Toa số 7... Ký duyệt: H.V.K."* → `c2_clue_car7_1989` |
| `c2_d1_notice_khai` | Tờ rơi (`1998`) | Thông cáo Ban Điều Độ ký **Hoàng Văn Khải** (giấu vật chứng dưới *"đồ dùng trực ga thường nhật"*) | Hộc Ga Xép Đèo Mây |
| `c2_d1_bulletin_hung` | Tờ rơi (`1998`) | Bản tin kỷ luật **Lái tàu Trần Hùng** (cờ-lê dính dầu, rượu trắng, lời đe dọa) | *Red Herring* |
| `c2_d1_dispatch_xom_rung` | Tờ rơi (`1998`) | Phiếu tiếp tế khẩn cấp Xóm Rừng (tàu 06 bám đuôi tàu 04) | `c2_clue_xom_rung_supply` |
| `c2_d1_postcard_canteen_1998` | Bưu thiếp (`1998`) | Bà Tư quán nước Ga Đá Trắng gửi gừng khô, chè mạn cho tổ trực đèo | *Tin thư đời sống* (Hộc Ga Đèo Mây) |
| `c2_d1_weather_bulletin` | Tờ rơi (`1998`) | Bản tin rét đậm & sương muối 6–9°C của Đài Khí Tượng | *Tin thư đời sống* (Hộc Xóm Rừng) |
| `c2_d1_env_report_2003` | Phong bì B (`2003`) | Trích lục sự cố 114/2003: `01:40` tàu 04 lao vào nhánh tránh cũ vùi lấp đội Lan Anh | **Kính lúp**: mã vạch `2003`, cháy xém → `c2_clue_crash_2003` |
| `c2_d1_env_secret_khai_1998` | Phong bì C (`1998`) | Thư nặc danh đóng dấu **MẬT** gửi Hoàng Văn Khải | **X-Ray (`broken_lead_seal`)**: kẹp chì gãy + sơ đồ ta-luy (tùy chọn cất Ngăn kéo riêng) |

---

## 3. Cấu trúc Đêm 2 (`20/11/1998` — 11 Bưu phẩm: Ngoại Phạm Giả & Ngã Rẽ Định Mệnh)

| ID | Loại & Niên đại | Nội dung chính | Công cụ & Vai trò |
| :--- | :--- | :--- | :--- |
| `c2_d2_family_mai_short` | Bưu thiếp (`1998`) | Chị Mai gửi kèm cao dán giữ ấm, báo bé An đã bớt ho | `isFamilyMail`, `isPersonalMail` |
| `c2_d2_hospital_alibi_1989` | Bưu thiếp (`1989`) | Trích lục bệnh án 418/89: Hoàng Văn Khải nhập viện lúc `23:30` (*Double Bluff*) | **Kính lúp**: vết cạo `02:30 → 23:30` + dấu tiếp nhận sau sự cố → `c2_clue_alibi_faked_1989` |
| `c2_d2_locker_report_hung` | Tờ rơi (`1998`) | Biên bản khám tủ đồ Trần Hùng (sơ đồ `[H]`, cờ-lê dính bùn đỏ) | Đẩy mạnh nghi ngờ sang kẻ thế thân |
| `c2_d2_inventory_4years` | Tờ rơi (`1998`) | Bảng kiểm kê thiết bị chòi trực 4 kỳ 1988–1991 | Kỳ bổ sung 12/1989 lộ chìa khóa lục giác đồng hồ tường & kẹp chì `04-89-HVK` → `c2_clue_clock_1998_d2` |
| `c2_d2_drill_log_lan_anh` | Tờ rơi (`1998`) | Phiếu khoan địa chất Kỹ sư Lan Anh tại Vách Ta-luy Tây | Mũi khoan cách vỏ sắt ngầm **12 mét** (chống soft-lock) → `c2_clue_drill_12m_1998` |
| `c2_d2_letter_co_thao` | Bưu thiếp (`1998`) | Thư cô giáo Thảo: 18 cháu nội trú & bé Mít sốt rét cạn dầu sưởi | Neo cảm xúc *Butterfly Guilt* → `c2_clue_xom_rung_thao_1998` |
| `c2_d2_forestry_salary_slip` | Tờ rơi (`1998`) | Thông báo phụ cấp quý IV & kiểm tra mái tôn kho gạo Xóm Rừng | *Tin thư đời sống* (Hộc Xóm Rừng) |
| `c2_d2_switch_lock_notice` | Tờ rơi (`1998`) | Thông báo khóa liên động ghi nhánh `Trạm Gác Đèo Mây (⊕)` lên Xóm Rừng | Chuẩn bị nền logic cứu Xóm Rừng Đêm 3 |
| `c2_d2_env_hung_private` | Phong bì (`1998`) | Thư riêng em gái gửi Trần Hùng | **X-Ray (`medicine_vial`)**: đơn thuốc tim của mẹ già (bẫy tiết kiệm hơi nước) |
| `c2_d2_env_warning_2003` | Phong bì (`2003`) | Thư đồng nghiệp sống sót liệt tay phải kể lại vụ sập `01:40` | **Hơi nước 1** + **Re-routing (`-15k`)** gửi Ga Đá Trắng → **`train04_warned = true`** (`c2_clue_warning_2003`) |
| `c2_d2_env_inspector_1989` | Phong bì (`1989`) | Sổ tay Thanh tra 1989 + Tự khai Ông Ba Tín (giấu chìa khóa mở ghi ở kho Ga Đá Trắng) | **Hơi nước 2** + **Re-routing (`-15k`)** gửi Thanh tra TW → **`khai_exposed = true`** (`c2_clue_inspector_1989`) |

---

## 4. Cấu trúc Đêm 3 (`21/11/1998` — 11 Bưu phẩm: Sóng Phản Hồi Tương Lai & Lệnh Mở Ghi Phút Chót)

| ID | Loại & Niên đại | Điều kiện `appearIf` | Nội dung chính | Công cụ & Vai trò |
| :--- | :--- | :--- | :--- | :--- |
| `c2_d3_railway_weather_alert` | Tờ rơi (`1998`) | Luôn có | Cảnh báo băng giá `Km 0–14` & vết nứt Vách Ta-luy Tây; tuyến duy nhất còn chắc là nhánh qua `Trạm Gác Đèo Mây (⊕)` | `updatesMapNote` mở khóa logic Bẫy 4 |
| `c2_d3_station_log_fixed` | Tờ rơi (`1998`) | Luôn có | Nhật ký 20:30 Ga Xép: sương < 3m, đá vụn lăn chân ta-luy, ánh đèn pin chớp tắt | Không khí & bao vây |
| `c2_d3_heating_reminder` | Tờ rơi (`1998`) | Luôn có | Phiếu nhắc than `20.000đ/đêm`, cước tay lệch dấu mộc & trừ phạt `15k/lần` | `isPersonalMail` (Túi Cá Nhân) |
| `c2_d3_family_postcard_mai` | Bưu thiếp (`1998`) | Luôn có | Chị Mai: bé An ho nặng phải mượn thuốc hàng xóm, mong đủ `40.000đ` sáng mai | `isFamilyMail`, `isPersonalMail` |
| `c2_d3_thankyou_lan_anh_1998` | Tờ rơi (`1998`) | `train04_warned: true` | Ga Đá Trắng dừng khẩn cấp Tàu 04; đội Kỹ sư Lan Anh rút an toàn trước 21:00 | Lời giải giả (*False Relief*) |
| `c2_d3_ripple_xom_rung_2003` | Phong bì (`2003`) | `train04_warned: true` | **Sóng phản hồi 2003 (Cô giáo Thảo):** Tàu 06 kẹt 48h vì khóa ghi → bé Mít & 3 cháu mất | **Hơi nước 1** + **Kính Lúp (`mc_c2_d3_ripple_oil_2003`)** → `c2_clue_xom_rung_2003_d3` |
| `c2_d3_sos_xom_rung_1998` | Bưu thiếp (`1998`) | `train04_warned: true` | Mẩu giấy vội dính dầu hỏa đen của Cô giáo Thảo lúc 21:30 | Neo cảm xúc *Butterfly Guilt* |
| `c2_d3_red_alert_deomay_1998` | Tờ rơi (`1998`) | `train04_warned: false` | Báo động đỏ: Tàu 04 lao vào sương đặc, điện báo Ga Xép đứt đoạn | Nhánh phản chứng A2 |
| `c2_d3_inspector_arrest_khai` | Tờ rơi (`1998`) | `khai_exposed: true` | Khám kho Ga Đá Trắng (20:50) & bắt quả tang Khải cầm khóa lục giác (21:15) + biên bản hỏi cung | Đóng án Hoàng Văn Khải |
| `c2_d3_guard_log_escape` | Bưu thiếp (`1998`) | `khai_exposed: false` | Nhật ký 21:20: Khải ôm cặp khóa ghi lên xe công vụ trốn về tỉnh | Nhánh phản chứng B2 |
| `c2_d3_env_independent_switch_order` | Phong bì (`1998`) | `train04_warned` & `khai_exposed` | Lệnh mở khóa ghi độc lập gửi *Kho Lưu Trữ Tỉnh* kèm hai bút phê đối lập | **Hơi nước 2** + **X-Ray (`key_tag`)** + **Re-routing (`-15k`)** → `xom_rung_supplied = true` |

---

## 5. Bản Đồ Địa Hình 1998, Pinboard & Âm Thanh Chương 2

* **Bản đồ Địa hình Đèo Mây 1998 (`viewBox="0 0 1000 562"`):** Sử dụng [ban_do_deo_may_1998.jpg](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/Model_Props%202D/gemini-watermark-removed-5-images/ban_do_deo_may_1998.jpg) với 5 hotspot (`ga_da_trang`, `ga_deo_may`, `tram_gac_deo_may`, `xom_rung`, `nhanh_tranh_cu`):
  1. **Bẫy 1 (`connect`: `ga_da_trang` ↔ `ga_deo_may`):** `14 km / 42 km/h = 20 phút` (`01:20 + 20p = 01:40 ≠ 01:28`) → lật tẩy đồng hồ chậm 12 phút.
  2. **Bẫy 2 (`connect`: `ga_deo_may` ↔ `tram_gac_deo_may`):** Đường công vụ chỉ dẫn lên ngõ cụt Xóm Rừng; đường ray đơn về Ga Đá Trắng bị phong tỏa `23:00–01:40` → đập tan ngoại phạm `23:30` của Khải.
  3. **Bẫy 3 (`circle`: `nhanh_tranh_cu`):** Khoanh vùng Vách Ta-luy Tây / Nhánh Tránh Cũ `[H]` — xác nhận nơi chôn xác Toa số 7 cách mũi khoan Lan Anh 12m.
  4. **Bẫy 4 (`connect`: `tram_gac_deo_may` ↔ `xom_rung`):** Tuyến nhánh nét liền đậm tách hoàn toàn khỏi vùng sạt lở Vách Ta-luy Tây `[H]`; mở ghi độc lập tại `Trạm Gác Đèo Mây (⊕)` đưa Tàu 06 vào kịp Xóm Rừng.
* **Pinboard (Rule of Three — `3/3 Solved`):**
  * `c2_cluster_12min` (*12 Phút Bị Đánh Cắp*) & `c2_cluster_car7` (*Toa Số 7 Dưới Chân Ta-luy*) giải mã từ Đêm 2 (hỗ trợ `alt*ClueIds` chống soft-lock).
  * `c2_cluster_xom_rung` (*Nút Thắt Tuyến Tiếp Tế Xóm Rừng*) hoàn tất ở Đêm 3 với `c2_clue_xom_rung_2003_d3` (*Sóng phản hồi 2003 của Cô giáo Thảo*).
  * **Gạch đỏ dòng thời gian (`invalidatedByFlag`):** `c2_clue_crash_2003` và `c2_clue_warning_2003` tự động gạch đỏ khi `train04_warned = true`; `c2_clue_xom_rung_2003_d3` tự động gạch đỏ khi `xom_rung_supplied = true`.
* **Ảnh đính kèm & Âm thanh:** Tranh bút sáp bé An (`watermark-removed-Gemini_Generated_Image_9ekka89ekka89ekk.png`) gắn vào `c2_d1_family_mai`; kẹp chì gãy & sơ đồ ta-luy (`watermark-removed-Gemini_Generated_Image_rfn8r6rfn8r6rfn8.png`) gắn vào `c2_d1_env_secret_khai_1998`; bộ 4 ảnh vật chứng Đêm 3 (`c2_d3_frost_booth_4c.jpg`, `c2_d3_ripple_2003_oil.jpg`, `c2_d3_arrest_clock_key.jpg`, `c2_d3_switch_order_key.jpg`) gắn vào 4 bưu phẩm trọng tâm Đêm 3; `PostalAudioSynth` phát hồi còi tàu hỏa 3 nhịp (`_playTrainWhistle()`).

---

## 6. Đêm 4 (`22/11/1998` — Hồ sơ Tổng kết 4 mảnh & 4 Kết cục)
1. **Đêm 4 (`05:45 – 06:30` rạng sáng `22/11/1998`, 12 bưu phẩm trong JSON, mỗi nhánh hiển thị 5 lá miễn phí hơi nước `freeOpen: true`):**
   - **Mảnh 1 (Công văn rạng sáng 22/11):** `c2_d4_env_ending_a`, `c2_d4_env_ending_b_escape`, `c2_d4_env_ending_b_sealed`, `c2_d4_env_ending_c`, `c2_d4_env_ending_d`.
   - **Mảnh 2 (Thư hậu quả `1999 / 2003`):** `c2_d4_letter_personal_a`, `c2_d4_letter_personal_b`, `c2_d4_letter_personal_c`, `c2_d4_letter_personal_d` (kèm ảnh `c2_d4_deo_may_2003_peace.jpg`).
   - **Mảnh 3 (Quyết toán & Gia đình):** `c2_d4_payroll_summary` & `c2_d4_family_epilogue` (hồi đáp động theo mốc `40.000đ` cho bé An qua `resolveFamilyOutcome(..., "chapter_2")`).
   - **Mảnh 4 (Teaser Chương 3):** `c2_d4_post_epilogue` — Phong bì thấm muối biển & dấu mỏ neo gãy của **Trạm Hải Đăng Mũi Đá Đen (09/1986)** (kèm ảnh `c2_d4_teaser_mui_da_den_1986.jpg`).
2. **4 Kết cục (`resolveChapter2Ending`):** `ending_a` (*Vùi Lấp Dưới Chân Ta-luy*), `ending_b` (*Cái Giá Của Đường Ray Đơn — Butterfly Guilt*), `ending_c` (*Công Lý Dưới Lớp Đất Sạt*), `ending_d` (*Ngã Rẽ Trong Sương Muối — True Ending*).

> **Cập nhật hệ thống UX (2026-12-11):** Chương 2 kế thừa đồng bộ toàn bộ nâng cấp UX mới — đường ray dẫn dắt 4 lá đầu Đêm 1 (`c2_d1_ticket_intro` → `c2_d1_family_mai` → `c2_d1_postcard_passenger_1989` → `c2_d1_env_manifest_1989`), phân tầng mở tính năng (`mc_c2_d1_bag_time` soi ra `01:20` mở khóa Bản Đồ ngay Đêm 1; Nhãn Chuyển Hướng mở ở Đêm 2 sau khi đọc thư; Pinboard mở khi có cặp Quá khứ – Tương lai), HUD gắn nhãn chữ đầy đủ, cảnh báo mềm trước khi giao thư chưa kiểm tra/chuyển hướng, Bản Đồ 2 chế độ đối xứng kèm trích dẫn `evidenceRefs` cho cả 3 bẫy, Pinboard chọn Hồ sơ trước (giữ 2 ô đúng khi `partialMatch`), kính lúp `position: fixed` chuẩn xác trên thư dài và Sổ Chi Tiêu có tóm tắt kinh tế.
