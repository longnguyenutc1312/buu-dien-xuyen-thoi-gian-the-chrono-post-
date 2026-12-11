# Bưu Điện Xuyên Thời Gian (The Chrono Post) — Tóm Tắt Tiến Độ Dự Án

> **Thư mục dự án:** `D:\Bưu Điện Xuyên Thời Gian` (trước đây là `d:\Game`)  
> **Cập nhật lần cuối:** 2026-12-11  
> **Trạng thái hiện tại:** Đã hoàn thành **Giai đoạn 1, 2, 3, 4 + Kiến trúc Multi-Chapter + Chương 2 Đêm 1–3 (*Ga Xép Đèo Mây*) + Đợt Tái thiết kế Trải nghiệm Nhập cuộc & Hệ thống Cơ chế (2026-12-11: HUD có nhãn, Đường ray 4 lá Đêm 1, 4 đầu ra tách bạch & Cảnh báo mềm, Bản Đồ 2 chế độ kèm trích dẫn, Pinboard chọn Hồ sơ trước)**. Đang chuyển sang hoàn thiện **Đêm 4 của Chương 2** (**Giai đoạn 5**).

---

## 1. Tổng quan Lộ trình 6 Giai đoạn

| Giai đoạn | Trạng thái | Kết quả chính |
| :--- | :---: | :--- |
| **1. Thiết kế Hệ thống & JSON Schema** | Đã xong | Chốt `GDD_v1.1.md`, 6 thủ thuật tâm lý học, 3 nguyên tắc Indie Dev, và 3 JSON Schema. |
| **2. Greybox Prototype (Core Loop)** | Đã xong | Vòng lặp 1 ngày, kéo-thả/bấm nút dụng cụ, kinh tế sinh tồn, Ngăn kéo riêng (max 2). |
| **3. State Engine & Pinboard (Vertical Slice)** | Đã xong | Bộ máy nhân quả xuyên ngày, Pinboard Hồ Sơ Vụ Án, kịch bản Chương 1 (4 ngày, 25 lá thư, 4 kết cục). |
| **4. Đánh bóng Xúc giác, Diegetic UI & Âm thanh** | Đã xong | Giao diện bàn làm việc 1998, ảnh bìa Intro + hướng dẫn 2 bước, 10 SVG X-ray soi theo chuột/cảm ứng, nhạc nền Noir + âm thanh môi trường (xe cộ, còi, chim đêm), responsive Desktop/Mobile, bản đóng gói `dist/`. |
| **5. Mở rộng Nội dung & Cân bằng Kinh tế** | Đang thực hiện | Đã hoàn thành kiến trúc Multi-Chapter, **Đêm 1–3 Chương 2** (`data/chapter2_deo_may.json`, 33 bưu phẩm qua 3 đêm, 4/4 Bẫy Bản đồ, 3/3 Cụm Pinboard + `invalidatedByFlag`) & `docs/Chapter2_Design.md`; còn lại viết Đêm 4 Chương 2 và các chương tiếp theo. |
| **6. Blind Playtest & Đóng gói Web** | Đang thực hiện | Đã xong Auto-save `localStorage` (`chronoPost.save.v1`), `validate_data.js`, dọn lịch sử Git và deploy `dist/` lên GitHub Pages (`gh-pages`) & Cloudflare Pages; còn lại Blind Playtest & xuất bản Itch.io. |

---

## 2. Các nâng cấp mới hoàn thiện (2026-12-05)

- **Diegetic UI 1998 đồng bộ:**
  - Font hỗ trợ 100% tiếng Việt: `IBM Plex Mono` (số liệu, ghi chú, tem mộc) và `Lora` (tiêu đề, nút bấm, nhãn đồng); bố cục gọn trong `100vh` trên máy tính.
  - Tiêu đề tiếng Việt **BƯU ĐIỆN XUYÊN THỜI GIAN**; tách thông tin `Ca đêm` sang thẻ thời gian; thẻ `Hơi nước` có icon giọt nước.
  - Cột trái: Khay gỗ đựng hồ sơ xếp chồng, Sổ Tay Địa Lý & Manh Mối bìa da có dòng kẻ ngang (hiển thị tên manh mối tiếng Việt từ JSON thay vì mã kỹ thuật thô), bảng `State Flags (Debug)` ẩn mặc định (bật/tắt qua `[Debug · F2]` hoặc phím `F2`).
  - Cột phải: Hộc Thị Trấn lõm sâu kèm bảng tên đồng thau (ẩn ID kỹ thuật `khu_mo`/`xom_cang`), Ngăn Kéo Riêng có tay nắm đồng ở mép dưới.
  - Mặt bàn giữa: Ánh sáng đèn bàn vàng ấm + vignette 4 góc; phong bì/bưu thiếp xoay nhẹ `-0.6deg`, có tem thư & dấu bưu điện tròn mờ SVG (tự ẩn với `FLYER`).
- **Tương tác & Game Feel:**
  - 3 thẻ công cụ kim loại & da gọn trên mép bàn (tooltip chỉ hiện khi hover/drag-over, click trực tiếp để soi Đèn bàn / Kính lúp hoặc giữ chuột ở Ấm nước).
  - Quầng sáng Đèn bàn X-ray (`mask-image` + `--lamp-x/y`, `--xray-x/y`) di chuyển theo con trỏ chuột và cảm ứng (`pointermove` / `touchmove`).
  - Ảnh kéo nhỏ gọn (`.mail-drag-ghost`) hiển thị `✉ Tên người nhận` khi kéo thư để không che khuất Hộc Thị Trấn; hộc đang trỏ vào phát sáng viền vàng rõ rệt (`.town-bin.drag-over`).
- **Màn hình Mở đầu, Nhạc nền & Âm thanh môi trường:**
  - Màn hình bìa dùng ảnh `Model_Props 2D/Dr.Watermark_Gemini_1796460877715.jpg` (bản đã xóa watermark), có nút `Tiếp nhận Ca trực →` (xem hoàn cảnh → hướng dẫn 4 bước → `Bắt đầu Ca trực`) và nút `Bỏ qua hướng dẫn`.
  - Nhạc nền Noir 1998 (`Dm9 -> Bbmaj7 -> Gm7 -> A7`), mưa + đồng hồ `1Hz`, và âm thanh môi trường ngẫu nhiên (xe chạy qua, còi xe xa, chim đêm/cú kêu). Nút âm thanh rút gọn thành bật/tắt duy nhất (`Âm thanh: Bật` / `Âm thanh: Tắt`).
- **Nâng cấp Chương 1 chuẩn Fair-play, Tiền tệ 1998 & Motif Cái lạnh:**
  - Vá toàn bộ lỗ hổng logic thời gian: Trần Minh 2004 sống sót mang án tù oan 6 năm (Phương án A, được minh oan ở Kết cục C); thống nhất mốc vỡ đập **02:15 rạng sáng Ngày 4 (18/11)**; đưa thư 2004 của Y sĩ Lan sang Ngày 3 ngay sau thư cảm ơn của Kỹ sư Minh (`appearIf: dam_warned = true`).
  - Nâng cấp Fair-play & Red Herring: vật tư **300/1.000 tấn xi măng PC40**, két sắt Hòa Phát màu rêu, đặt tên **Ông Trọng (Trưởng ban bảo trì)**, thiệp niềm nở của Cai Hùng + tin đồn Anh Sáu (Ngày 1), Biên nhận Nhà xe Thanh Bình lúc **21:30 đêm 17/11** trả 100% tiền mặt tắt đèn pha (Ngày 2), và **Lệnh giải ngân hoàn quỹ khẩn cấp** chuyển hỏa tốc tới *Kho Dược Trung tâm – Chi nhánh Xóm Cảng* (Ngày 3).
  - Chuyển đơn vị hiển thị sang **VNĐ 1998** (`15.000đ / 25.000đ / 30.000đ / 35.000đ`) qua `formatVnd()`.
  - Thêm motif giác quan không gian kín (`getSensoryMotif()`, `.desk-sensory-note` nổi bật trên nền gỗ) và `.stamp-crooked` làm dấu mộc đóng lệch góc khi âm tiền than.
  - Việt hóa hoàn toàn nhãn loại bưu phẩm (`PHONG BÌ / BƯU THIẾP / TỜ RƠI`) và niên đại (`QUÁ KHỨ / HIỆN TẠI / TƯƠNG LAI`) trên khay thư, mặt thư và Pinboard.
  - Tạo [Chapter1_Story_Content.md](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/docs/Chapter1_Story_Content.md), viết lại [README.md](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/README.md) chuẩn dự án GitHub, và kiểm thử thực tế qua 4 ngày trực ca trên bản live.
- **Bản đồ Địa hình 1998, Cơ chế Bút chì đỏ & Cân bằng nhịp độ Đêm 2–4:**
  - Tích hợp bản đồ [ban_do_dia_hinh_1998.jpg](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/Model_Props%202D/ban_do_dia_hinh_1998.jpg) với 7 hotspot tương tác và cơ chế **Bút chì đỏ** (nối 2 điểm / khoanh tròn 1 điểm) để lật tẩy **4 cái bẫy Spatial Deception** (`evaluateMapDeduction` trong `engine.js`).
  - Nâng cấp nhịp độ Chương 1: Đêm 2 lên **9 bưu phẩm** (thêm mồi nhử Bến Cá, đơn nghỉ ốm ông Trọng, thư Chị Hoa vợ Anh Sáu), Đêm 3 thêm **3 bưu phẩm nền cố định + nhật ký Ngã Ba Tỉnh Lỵ**, Đêm 4 thành **Hồ sơ Tổng kết 4 mảnh** (Công văn + Thư cá nhân + Phiếu quyết toán lương động + Phong bì Teaser Chương 2 *Ga Xép Đèo Mây*).
- **Nâng cấp Kính Lúp Vi Chi Tiết, Gia đình & Âm nhạc Thích ứng (2026-12-06):**
  - **Kính Lúp Vi Chi Tiết (`#magnifier-lens`, `microClues`):** Nâng cấp thành công cụ bật/tắt (`Kính Lúp: Bật/Tắt`), rê chuột/chạm để soi dấu mộc nhòe (`08:15 — Trạm Liên Huyện`, `Ngã Ba Tỉnh Lỵ — 17:40`), vết gạch xóa (`14/11/1998` trên đơn ông Trọng), vết bút chì tẩy dở (*"Ông Hùng dặn không ghi vào sổ cái"*), và soi mép phong bì kín (bụi xi măng 1992, mã vạch 2004, cồn y tế 1998) để tiết kiệm 2 lượt hơi nước.
  - **Gia đình Nhân vật chính & Sổ Chi Tiêu Ca Đêm:** Cân đối lại kinh tế (`startingMoney: 0`, lương trực `+35.000đ/đêm`, than sưởi `-20.000đ/đêm` tự chọn bật/tắt trong `#ledger-modal`, mục tiêu gửi về `40.000đ` cho **chị Mai & bé An**). Tắt lò than giúp tiết kiệm tiền nhưng khiến đêm sau phòng phủ sương (`.desk-frost-overlay`), kính lúp rung (`@keyframes cold-shiver`), và dấu mộc đóng lệch góc. Bổ sung 3 mảnh thư gia đình (`d1_family_letter_1`, `d3_family_letter_2`, `d4_family_epilogue`).
  - **Túi Cá Nhân (`isPersonalMail`):** Thêm nút **Đã đọc — Cất vào Túi Cá Nhân** cho thư gia đình & giấy nội bộ trạm (không chiếm 2 ô Ngăn Kéo Riêng, không giao nhầm vào Hộc Thị Trấn).
  - **Nhạc nền & Âm thanh Thích ứng (`PostalAudioSynth`):** 5 tông nhạc nền (`calm`, `mystery`, `tense`, `danger`, `warm_family`) + 7 stingers sự kiện (`clue_found`, `danger_reveal`, `reroute_sacrifice`, `cold_shiver`, `magnifier_tick`, `ending_good`, `ending_bad`).
  - **Fix Mobile Ngăn Kéo & HUD:** Chạm vùng `#zone-drawer` để cất thư, bung full chiều cao `#drawer-list` trên màn hình nhỏ, chạm dòng `.drawer-item` để lấy ra kèm tự cuộn lên mặt bàn, và wrap gọn `.hud-actions`.
- **Responsive Máy tính & Điện thoại + Đóng gói Web:**
  - Hỗ trợ đầy đủ màn hình Desktop (`100vh`), Tablet (`≤ 960px`), và Mobile (`≤ 720px`) với thứ tự cột thuận tay và thao tác chạm.
  - Đã đóng gói `dist/` và triển khai live tự động qua **Cloudflare Pages** (`https://tram-1998.pages.dev`, build output `dist` từ nhánh `main`) song song với `gh-pages`.

### 2026-12-06 — Sửa lỗi & vệ sinh repo
- Xóa 5 hàm onboarding khai báo trùng trong `app.js` (168 dòng thừa).
- Thêm auto-save theo mốc đầu ngày vào `localStorage` (`chronoPost.save.v1`, `createSaveSnapshot`/`parseSaveSnapshot` trong `engine.js`, nút `Tiếp tục Đêm N →` trên màn hình splash).
- Thêm cảnh báo toast + `console.warn` khi không tải được `data/vertical_slice_khu_mo.json` và rơi vào `FALLBACK_DATA` (nâng `z-index` của `.action-toast` lên `70` để nổi trên modal).
- Sửa số liệu than sưởi trong `README.md` từ `25.000đ` thành `20.000đ`.
- Xóa 3 file thừa (`audio.js`, `xray_shapes.js`, `data/sample_day1.json`), thêm `.gitignore` và gỡ theo dõi các file PDF/HTML/ảnh tham khảo nặng khỏi git index (giữ nguyên trên đĩa), đồng bộ `dist/`.
- Cập nhật `schemas/*.schema.json` (thêm `schemas/map.schema.json`) và tạo `validate_data.js` kiểm tra schema + tham chiếu chéo (`ALL SCHEMA & INTEGRITY CHECKS PASSED!`), đồng thời xóa 3 `hiddenClueId` không tồn tại ở Ngày 3.
- Tách `app.js` thành các module UI (`js/ui-ledger.js`, `js/ui-onboarding.js`, `js/ui-pinboard.js`, `js/ui-map.js`), thêm hỗ trợ bàn phím (`js/ui-keyboard.js`) và accessibility (`role="dialog"`, `aria-modal`, `aria-live`, `:focus-visible`).

### 2026-12-07 — Multi-Chapter, Vertical Slice Đêm 1 Chương 2, Dev Director & Pixelcore
- **Kiến trúc Multi-Chapter:** Mở rộng `schemas/town-state.schema.json` (metadata chương), `validate_data.js` (validate đồng thời nhiều file JSON), `engine.js` (`resolveChapterEnding`, `chapterId` trong save snapshot), `app.js` & `js/ui-ledger.js` (`CHAPTERS` registry, `loadChapter`, tách save theo chương), và thêm `#chapter-selector` trên màn hình splash (`index.html`, `styles.css`).
- **Vertical Slice Đêm 1 Chương 2 (*Ga Xép Đèo Mây*):**
  - Tạo [data/chapter2_deo_may.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/data/chapter2_deo_may.json) sát văn bản Đêm 1 (19/11/1998): 9 bưu phẩm (Vé tàu 1989, Thư chị Mai, Thông cáo Hoàng Văn Khải, Tin kỷ luật Trần Hùng, Bưu thiếp hành khách `01:28` + microClue `01:20`, Công văn Xóm Rừng, 3 phong bì kín A/B/C), 3 cụm Pinboard, 1 bẫy bản đồ `ga_da_trang` ↔ `ga_deo_may` (`14 km / 42 km/h = 20 phút`), và teaser Bệnh Xá Thị Trấn cuối ca.
  - Tạo bản đồ địa hình [assets/map_deo_may_1998.svg](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/assets/map_deo_may_1998.svg) và `<symbol id="broken_lead_seal">` trong `index.html`.
- **Dev Director (`js/ui-dev.js`, phím `F2` / `?debug=1`):** Cho phép người làm game/playtester chuyển Chương, nhảy cóc Đêm, bật/tắt `State Flags`, kích hoạt thẳng Ending A/B/C/D, hồi hơi nước, chỉnh tiền/rét, mở hết manh mối và dọn khay thư tức thì.
- **Ảnh & Âm thanh Chương 2:** Tích hợp bộ ảnh tả thực 1998 mới từ `Model_Props 2D/` (ảnh bìa `Generated Image December 07, 2026 - 2_52PM.jpg`, bản đồ địa hình Đèo Mây `Gemini_Generated_Image_y4bhcjy4bhcjy4bh.png`, tranh bé An `Gemini_Generated_Image_9ekka89ekka89ekk.png`, vật chứng kẹp chì & sơ đồ ta-luy `Gemini_Generated_Image_rfn8r6rfn8r6rfn8.png`), sửa `renderMapModal()` + `loadChapter()` đổi ảnh/viewBox bản đồ động, thêm cache-busting `?v=20261207`, và bổ sung tiếng còi tàu 3 nhịp `_playTrainWhistle()` trong `js/audio-synth.js`. Đã sửa layout 2 tầng cho nút chọn chương và nút vào ca trên màn hình bìa, đồng bộ toàn bộ sang `dist/`.
- **Tài liệu:** Tạo [docs/Chapter2_Design.md](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuyên%20Th%E1%BB%9Di%20Gian/docs/Chapter2_Design.md) và cập nhật `docs/GDD_v1.1.md`.

### 2026-12-08/09 — Chương 2 Đêm 2, Tin thư Đời sống & Nâng cấp UX Phân loại / Pinboard
- **Hoàn thiện Chương 2 — Đêm 2 (*Ngoại Phạm Giả & Ngã Rẽ Định Mệnh*):**
  - Mở rộng [data/chapter2_deo_may.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/data/chapter2_deo_may.json) lên `totalDays: 2` (23 mục JSON: 11 bưu phẩm Đêm 1 + 11 bưu phẩm Đêm 2 + 1 placeholder Đêm 3 `c2_d3_placeholder_xom_rung_future`), bổ sung nhãn chọn chương `Chương 2 · Ga Xép Đèo Mây · Đêm 1–2` trên màn hình splash.
  - Đêm 2 triển khai đầy đủ cú *Double Bluff* (Bệnh án `23:30` bị cạo từ `02:30` của Hoàng Văn Khải, Bảng kiểm kê 4 kỳ lộ chìa khóa đồng hồ tường), kẻ thế thân Trần Hùng (Biên bản tủ đồ + Bẫy X-Ray đơn thuốc tim `c2_d2_env_hung_private`), cơ chế chống soft-lock (Phiếu khoan 12m của Kỹ sư Lan Anh `c2_d2_drill_log_lan_anh`), thư cô giáo Thảo & bé Mít, thông báo khóa ghi `Trạm Gác Đèo Mây (⊕)`, và 2 ngã rẽ chuyển hướng (`train04_warned`, `khai_exposed`, `-15.000đ`/lần).
  - Bổ sung **Bẫy Bản đồ 2** (`c2_ded_alibi_road`: nối `ga_deo_may` ↔ `tram_gac_deo_may` bác bỏ đường công vụ) và **Bẫy Bản đồ 3** (`c2_ded_taluy_car7`: khoanh `nhanh_tranh_cu` xác định xác Toa 7 dưới chân Vách Ta-luy Tây).
  - Cập nhật `resolveChapterEnding("chapter_2")` (`c2_day2_slice_complete`) với cảnh báo *Butterfly Guilt* Xóm Rừng và nhật ký diễn biến ca trực trong `js/ui-ledger.js`.
- **Đan xen Tin thư Đời sống (World-building):** Thêm 4 bưu phẩm phụ 0 hơi nước cho Chương 2 (Đêm 1: `c2_d1_weather_bulletin`, `c2_d1_postcard_canteen_1998`; Đêm 2: `c2_d2_family_mai_short`, `c2_d2_forestry_salary_slip`) giúp cân bằng nhịp đọc và tăng tính chân thực của bối cảnh Đèo Mây – Xóm Rừng.
- **Nâng cấp UX Phân loại & Pinboard (dựa trên phản hồi playtest):**
  - **Rõ ràng hóa quy ước thư Quá khứ / Tương lai:** Thay raw ID kỹ thuật trên Hộc Thị Trấn bằng mô tả `t.description`, thêm thanh quy ước `#routing-guide-note` và gợi ý `#mail-era-routing-hint` trực tiếp trên thư lạc niên đại.
  - **Làm mượt Pinboard (`engine.js`, `js/ui-pinboard.js`, `schemas/pinboard.schema.json`):** Hỗ trợ `altPastClueIds` / `altPresentClueIds` / `altFutureClueIds` (Chương 1 nhận thêm `clue_future_minh_regret` cho `cluster_dam_conspiracy`; Chương 2 giải được `c2_cluster_car7` bằng cả `c2_clue_drill_12m_1998` lẫn `c2_clue_seal_1998`), chia manh mối theo 3 nhóm niên đại, hiển thị trạng thái toàn bộ hồ sơ (đã giải mã / chưa khép), và phản hồi `partialMatch` khi ghép đúng 2/3 mốc.
  - **Kính Lúp:** Giữ nguyên cơ chế soi trực tiếp khung `[Soi Kính Lúp: ...]` cổ điển theo đúng lựa chọn của tác giả.
- **Đồng bộ tiêu đề chuyển chương (2026-12-09):** Thêm `"title": "Chương 1: Khu Mỏ Cũ"` vào `campaign` trong `data/vertical_slice_khu_mo.json` để thông báo chuyển chương (cả màn hình bìa lẫn Dev Director `F2`) hiển thị `Đã chuyển sang Chương 1: Khu Mỏ Cũ.` đồng bộ với Chương 2 thay vì fallback về `"chapter_1"`.
- **Nâng cấp UX Bản đồ & Hướng dẫn mở đầu (Laptop + Điện thoại, 2026-12-09):**
  - Thêm `hint` + `hintDay` vào `schemas/map.schema.json` và 7 bẫy của Chương 1–2 (`getMapDeductionHints` trong `engine.js`), hiển thị câu hỏi nghi vấn theo đêm trong cột *Nghi vấn & Phát hiện* (dạng `<details>` thu gọn được).
  - Nâng cấp `js/ui-map.js` & `styles.css`: khung hướng dẫn lần đầu mở bản đồ (`chronoPost.mapTutorialSeen` + nút `?`), nhãn tên địa điểm (hover/chọn trên laptop, luôn hiện trên cảm ứng), nét preview chạy theo con trỏ, nét sai rung và tự mờ sau 2,5 giây, hủy chọn bằng `Esc`/chạm vùng trống, tính lại vùng chạm tối thiểu `48px` theo kích thước hiển thị và modal toàn màn hình trên điện thoại (`≤ 720px`).
  - Đổi nút chính ở màn hình Hoàn cảnh thành **Xem hướng dẫn nhanh →** và viết lại hướng dẫn thành 4 việc cốt lõi (gồm Bản đồ & Bảng Điều Tra). Đã đồng bộ sang `dist/`.
- **Deploy:** Đã cập nhật docs ở `00a3a5b` trên `origin/main` (trước đó đã đồng bộ `dist/` tại `5c1b185` và `gh-pages` tại `a95fe4f`); cần đồng bộ lại `dist/` cho thay đổi `vertical_slice_khu_mo.json` trước lần deploy kế tiếp.

### 2026-12-10 — Tái cấu trúc UX, Nhịp Mở Tính Năng, Cú Móc Đêm 1 & Sửa Lỗi Kính Lúp
- **Cú móc 60 giây đầu Đêm 1 (`schemas/letter.schema.json`, `data/vertical_slice_khu_mo.json`):** Thêm thuộc tính `freeOpen` vào schema; đưa `d1_env_dam_report_2004` (`freeOpen: true` — mép phong bì rách sẵn mở miễn phí) lên vị trí đầu tiên của Đêm 1, theo sau là thư bé An (`d1_family_letter_1`) và 4 thư mở đã cô đọng còn 2–3 câu trọng tâm.
- **Phân tầng mở tính năng (*Progressive Disclosure* — `app.js`, `js/ui-ledger.js`, `js/ui-keyboard.js`):** Bổ sung `isMapUnlocked()`, `isRerouteUnlocked()`, `isPinboardUnlocked()` — đầu Đêm 1 ẩn Bản Đồ (mở khi soi dấu mộc `08:15` / `01:20` hoặc sang Đêm 2), ẩn Nhãn Chuyển Hướng (mở từ Đêm 2), ẩn Pinboard (mở khi có cặp manh mối Quá khứ – Tương lai ở Đêm 2 hoặc sang Đêm 3); đồng bộ khóa phím tắt `M`/`P`.
- **Hướng dẫn một lần theo ngữ cảnh (`js/ui-onboarding.js`):** Lưu trạng thái `chronoPost.tutorialSeen.v1` (`{ timeMail, reroute }`), phát sáng Đèn X-Ray → Mở đọc/Ấm nước → Hộc Thị Trấn khi gặp thư lạ đầu tiên (làm mờ nhẹ vùng không liên quan qua `.workspace.has-coach-focus`), và phát sáng nút Dán nhãn đúng 1 lần khi mở khóa Nhãn Chuyển Hướng từ Đêm 2.
- **Tinh giản giao diện & vào thẳng Ca 1 (`index.html`, `styles.css`):** Nút **Bắt đầu Ca trực →** vào thẳng Đêm 1 với lá thư 2004 đặt sẵn trên bàn; gom hoàn cảnh/lưu ý/phím tắt vào nút `?`; sắp xếp trục `1. Khay Thư` (`#tray-status-line` + `<details id="notebook-details">`) → Mặt bàn (gỡ 3 nút trùng lặp `#btn-inspect-lamp`, `#btn-inspect-mag`, `#btn-steam-hold`, thêm `#magnifier-state-pill` & dấu mực đỏ `#mail-reroute-stamp`) → `3. Hộc Thị Trấn` & `Ngăn Kéo Riêng`; Sổ Chi Tiêu (`#ledger-modal`) dùng 2 thẻ radio song song chọn đốt than.
- **Sửa lỗi Kính Lúp & X-Ray trên thư dài (`index.html`, `app.js`, `styles.css`):** Chuyển `#magnifier-lens` sang `position: fixed` bám trực tiếp `clientX/Y`, dò `microClues` bằng `document.elementsFromPoint`, cộng `scrollLeft`/`scrollTop` cho `--xray-x`/`--xray-y`, tắt xoay `-0.6deg` khi mở thân thư/bật kính lúp, và gắn listener `scroll` trên `#active-mail-card`. Đã đồng bộ 8 file sửa đổi sang `dist/`.

### 2026-12-11 — Tái thiết kế Trải nghiệm Nhập cuộc & Hệ thống Cơ chế (3 Đợt)
- **Đợt 1 — Hiển thị cốt lõi (`index.html`, `styles.css`, `js/ui-ledger.js`):** Gắn nhãn chữ & tooltip đầy đủ cho cả 5 thẻ HUD (`Tiền công`, `Quỹ bé An`, `Lò than`, `Hơi nước`, `Ngăn kéo`), hiển thị đầy đủ cả trên mobile (`≤ 720px`); thêm tiêu đề `2. Mặt Bàn Kiểm Tra`; rút gọn 3 thẻ công cụ còn 2 dòng; làm rõ mô tả Ngăn Kéo Riêng; thêm tóm tắt kinh tế 1 dòng vào `#ledger-modal` và đồng bộ bảng `?`.
- **Đợt 2 — Đường ray 4 lá Đêm 1, 4 đầu ra & Cảnh báo mềm (`app.js`, `engine.js`, `js/ui-onboarding.js`, `js/ui-keyboard.js`, `js/ui-dev.js`, `data/*.json`):** Sắp xếp 4 lá mở đầu Đêm 1 cho cả Chương 1 & Chương 2 theo trình tự dẫn dắt tuần tự (có nút `Bỏ qua dẫn dắt`, tự mở sẵn lá `freeOpen`); thay nhãn `Tuyến:` trên thư lạc niên đại chưa mở thành `Thư lạc niên đại · Cần kiểm tra`; chỉ hiện Nhãn Chuyển Hướng sau khi mở đọc thư kèm preview `-15.000đ`; khóa Hộc Phân Tuyến với `isPersonalMail`; thêm hộp thoại xác nhận mềm `#soft-confirm-modal`; thêm thẻ `#mail-clue-saved-badge` + nhấp nháy Sổ Tay khi lưu manh mối; sửa `isMapUnlocked()` nhận `mc_c2_d1_bag_time` và sửa `renderAll()` trong `js/ui-dev.js`.
- **Đợt 3 — Bản Đồ 2 chế độ kèm trích dẫn & Pinboard chọn Hồ sơ trước (`schemas/map.schema.json`, `validate_data.js`, `js/ui-map.js`, `js/ui-pinboard.js`, `engine.js`):** Bổ sung `evidenceRefs` cho toàn bộ 4 bẫy Chương 1 & 3 bẫy Chương 2 hiển thị ngay dưới từng nghi vấn; tách 2 nút chế độ đối xứng *Nối lộ trình · 2 điểm* / *Khoanh điểm mù · 1 điểm*; đổi Pinboard sang luồng chọn Hồ sơ Vụ án trước, giữ nguyên 2 ô đúng viền xanh khi `partialMatch` và gom manh mối `✓ Đã dùng` xuống cuối. Đã đồng bộ 12 file sửa đổi sang `dist/`.
- **Hoàn thiện Chương 2 — Đêm 3 (*Sóng phản hồi Tương lai & Lệnh mở ghi phút chót*):** Nâng `data/chapter2_deo_may.json` lên `totalDays: 3` (33 bưu phẩm: 4 lá cố định/gia đình + các nhánh `train04_warned` / `khai_exposed` + quyết định ẩn `c2_d3_env_independent_switch_order` bật `xom_rung_supplied`), bổ sung **Bẫy Bản đồ 4/4** (`c2_ded_xom_rung_branch`), bật `invalidatedByFlag` gạch đỏ các mảnh `2003` khi đổi dòng thời gian, tối ưu & chèn 4 ảnh vật chứng Đêm 3 (`c2_d3_frost_booth_4c.jpg`, `c2_d3_ripple_2003_oil.jpg`, `c2_d3_arrest_clock_key.jpg`, `c2_d3_switch_order_key.jpg`), cập nhật `engine.js`, `js/ui-ledger.js`, `js/ui-dev.js`, `index.html`, `test_engine.js` và đồng bộ toàn bộ `dist/`.

---

## 3. Cấu trúc File hiện có trong `D:\Bưu Điện Xuyên Thời Gian`

### Code chạy Web Game
- [index.html](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/index.html): Giao diện chính, 10 `<symbol>` SVG X-ray, tem thư/dấu mộc SVG, màn hình mở đầu 3 bước + nút đọc lại **Hướng dẫn**, modal **Bản Đồ & Bút Chì Đỏ** (`#map-modal`), Sổ cái tổng kết, Bảng Điều Tra, nút bật/tắt Debug `F2`.
- [styles.css](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/styles.css): Layout 3 cột, bảng màu 1998, hộc tủ gỗ, sổ tay kẻ dòng, modal Bản đồ & nét bút chì đỏ, responsive breakpoints (`1120px`, `960px`, `720px`).
- [css/tactile-vfx.css](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/css/tactile-vfx.css): Quầng sáng X-ray theo chuột/cảm ứng, `.mail-drag-ghost`, `.town-bin.drag-over`, `--steam-progress`, `stampSlam`, `deskShake`, `strikeRed`, `triad-solved`.
- [engine.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/engine.js): Logic thuần (`evaluateAppearIf`, `buildDaySack`, `getClueDisplayState`, `evaluatePinboardCluster`, `evaluateMapDeduction`, `calculateShiftLedger`, `resolveFamilyOutcome`, `resolveChapter1Ending`, `createSaveSnapshot`, `parseSaveSnapshot`) chạy được cả Browser và Node.js.
- [js/audio-synth.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/js/audio-synth.js): Class `PostalAudioSynth` tổng hợp Web Audio API (5 tông nhạc nền thích ứng, 7 stingers sự kiện, mưa + đồng hồ `1Hz`, xe cộ/còi/chim đêm, tiếng giấy 3 niên đại, hơi nước, mở phong bì, đóng dấu, kéo ngăn kéo).
- Module UI tách riêng trong `js/`: [ui-ledger.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/js/ui-ledger.js) (Sổ cái cuối ngày), [ui-onboarding.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/js/ui-onboarding.js) (hướng dẫn trực quan), [ui-pinboard.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/js/ui-pinboard.js) (Bảng Điều Tra), [ui-map.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/js/ui-map.js) (Bản Đồ & Bút Chì Đỏ), và [ui-keyboard.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/js/ui-keyboard.js) (phím tắt & kích hoạt a11y).
- [app.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/app.js): Điều phối game state, kéo-thả với drag ghost gọn, quầng sáng `pointermove`/`touchmove`, Khay Thư, dụng cụ bàn làm việc, thời gian nhân vật (`15–18/11/1998`), auto-save & cảnh báo `FALLBACK_DATA`.
- `dist/`: Bản đóng gói web sạch đồng bộ 100% với source (gồm `js/ui-*.js`, `data/vertical_slice_khu_mo.json`, `Model_Props 2D/`), đã push lên cả `origin/main` (Cloudflare Pages `https://tram-1998.pages.dev`) và `origin/gh-pages`.

### Dữ liệu, Tài liệu & Kiểm thử
- [schemas/letter.schema.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/schemas/letter.schema.json), [schemas/pinboard.schema.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/schemas/pinboard.schema.json), [schemas/town-state.schema.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/schemas/town-state.schema.json), [schemas/map.schema.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/schemas/map.schema.json)
- [validate_data.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/validate_data.js): Bộ kiểm tra JSON Schema & toàn vẹn tham chiếu chéo (zero-dependency).
- [data/vertical_slice_khu_mo.json](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/data/vertical_slice_khu_mo.json): Kịch bản Chương 1 hoàn chỉnh chuẩn Fair-play (42 thư qua 4 ngày gồm các nhánh + 3 thư gia đình, microClues Kính lúp, bản đồ 7 hotspot + 4 bẫy Spatial Deception, 11 manh mối, 3 cụm Pinboard, 3 State Flags).
- [docs/GDD_v1.1.md](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/docs/GDD_v1.1.md), [docs/Chapter1_Design.md](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/docs/Chapter1_Design.md), [docs/Chapter1_Story_Content.md](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/docs/Chapter1_Story_Content.md) & [Cot_truyen_C1.html](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/Cot_truyen_C1.html)
- [test_engine.js](file:///D:/B%C6%B0u%20%C4%90i%E1%BB%87n%20Xuy%C3%AAn%20Th%E1%BB%9Di%20Gian/test_engine.js): Bộ unit test Node.js cho State Engine, rẽ nhánh Ngày 2–4, Hồ sơ 4 mảnh, Pinboard, 4 bẫy Bản đồ, 4 kết cục và Save Snapshot.

---

## 4. Kết quả Kiểm thử gần nhất
- `node --check` cho `engine.js`, `app.js`, `js/audio-synth.js`, `js/ui-*.js` (bao gồm `js/ui-dev.js`, `js/ui-pinboard.js`, `js/ui-ledger.js`, `js/ui-onboarding.js`, `js/ui-keyboard.js`), `validate_data.js`, `test_engine.js`: **Pass (exit code 0)** (2026-12-11).
- `node "D:\Bưu Điện Xuyên Thời Gian\validate_data.js"`: **PASS** cả `data/vertical_slice_khu_mo.json` và `data/chapter2_deo_may.json` (`ALL SCHEMA & INTEGRITY CHECKS PASSED!`, exit code 0) (2026-12-11).
- `node "D:\Bưu Điện Xuyên Thời Gian\test_engine.js"`: **`ALL CHAPTER 1 & CHAPTER 2 ENGINE TESTS PASSED!`** (exit code 0 — bao gồm test đường ray 4 lá Đêm 1 Chương 1–2, `evidenceRefs` bản đồ, Pinboard `targetClusterId` + `partialMatch.matchedEras`, và Save Snapshot `day1GuidedStep`/`openedLetterIds`) (2026-12-11).
- **Kiểm tra trình duyệt live (`http://localhost:8080`, 2026-12-11):** Màn hình bìa và Đêm 1 tải thành công (HTTP 200, 0 lỗi console), hiển thị đầy đủ 5 nhãn HUD, tiêu đề `2. Mặt Bàn Kiểm Tra`, banner `Lá dẫn dắt 1/4` và khóa tuần tự 7 lá còn lại trong `1. Khay Thư`. Ghi nhận điểm cần tinh chỉnh nhẹ trên `1280×800`: hộp gợi ý nổi `LÁ 1/4` che phần thẻ `ẤM NƯỚC` và nút `Bỏ qua dẫn dắt` chạm nhẹ khung tem bưu chính.

---

## 5. Cách chạy lại để chơi thử & Việc cần làm tiếp ở Hội thoại sau

### Chạy chơi thử
```powershell
python -m http.server 8080 --directory "D:\Bưu Điện Xuyên Thời Gian"
```
Sau đó mở trình duyệt tại `http://localhost:8080` và bấm **Bắt đầu Ca trực →** (hoặc **Tiếp tục Đêm N →** nếu đã có save).

### Việc tiếp theo (Giai đoạn 5 & 6)
1. **Giai đoạn 5:** Hoàn thiện **Đêm 4 của Chương 2** (*Ga Xép Đèo Mây* — Hồ sơ Tổng kết 4 mảnh & 4 Kết cục), sau đó thiết kế & viết JSON kịch bản cho các chương tiếp theo, cân bằng lại thông số kinh tế (`startingMoney`, `dailyShiftPay`, `dailyHeatingCost`, `familyGoal`, `salaryPenalty`), và chạy `node validate_data.js` sau mỗi lần sửa JSON.
2. **Giai đoạn 6:** Đồng bộ `dist/` sau các chỉnh sửa mới, thực hiện **Blind Playtest** trên bản live (`https://tram-1998.pages.dev` / GitHub Pages) và đóng gói phát hành lên Itch.io.
