# The Chrono Post (Bưu Điện Xuyên Thời Gian) — System Design Spec v1.1

> Tài liệu khóa thiết kế hệ thống (Giai đoạn 1: Pre-production) tích hợp Spec v1.0, 6 cơ chế tâm lý học hành vi và lộ trình phát triển 6 giai đoạn.

---

## 1. Vòng lặp cốt lõi (Core Loop)

Mỗi ngày trực ca gồm **3 pha**:

1. **Pha 1 — Ca Trực Bàn Làm Việc (Desk Phase):**
   - Rút bưu phẩm từ bao tải lên mặt bàn.
   - Phân loại & kiểm tra bằng bộ công cụ:
     - **Bưu thiếp / Tờ rơi (`postcard` / `flyer`):** Lật mặt sau đọc trực tiếp (0 tốn tài nguyên). Đóng vai trò *Invisible Tutorial* (cập nhật đổi tên đường, đổi chủ tiệm, tin đồn thị trấn).
     - **Phong bì kín (`envelope`):**
       1. **Đèn bàn (Lamp X-Ray):** Rê ánh sáng qua phong bì để thấy bóng mờ vật thể bên trong (chìa khóa, nửa tấm ảnh rách, lọ thuốc...) — tạo *Information Gap / Zeigarnik Effect*.
       2. **Kính lúp (Magnifier):** Bật/tắt để soi tem, dấu bưu điện, nét chữ và **vi chi tiết (`microClues`)** ẩn trên mặt ngoài/mép phong bì & nội dung thư (dấu mộc nhòe, vết tẩy xóa).
       3. **Ấm nước (Kettle Steam):** Giữ chuột (hoặc giữ phím `H`) hơ hơi nước để bóc trộm đọc nội dung bên trong. Giới hạn **2 lượt/ngày** (tài nguyên khan hiếm).
   - **Bản Đồ Địa Hình & Bút Chì Đỏ:** Chuyển đổi rõ ràng giữa 2 chế độ đối xứng (**Nối lộ trình · 2 điểm** và **Khoanh điểm mù · 1 điểm**) để lật tẩy bẫy địa lý. Cột *Nghi vấn & Phát hiện* mở gợi ý theo từng đêm (`hint` / `hintDay` trong `schemas/map.schema.json`), nhúng trực tiếp trích dẫn thư/vi chi tiết đã thu thập (`evidenceRefs`) ngay dưới mỗi câu hỏi, kèm khung hướng dẫn lần đầu mở bản đồ, nhãn địa điểm, nét preview trên desktop, nét sai tự mờ và vùng chạm tối thiểu `48px` trên thiết bị cảm ứng.
   - Xử lý bưu phẩm:
     - Thả vào **Hộc Thị Trấn** (giao đúng địa chỉ ghi trên bì).
     - Dán **Nhãn Chuyển Hướng (`Re-routing Label`)** chọn đích danh người nhận ở hiện tại rồi thả vào hộc -> kích hoạt `State Flag` của thị trấn.
     - Cất vào **Ngăn Kéo Riêng (`Private Drawer`)** để giữ qua đêm (tối đa **2 phong bì**).
     - Cất vào **Túi Cá Nhân (`isPersonalMail`)** đối với thư gia đình hoặc giấy tờ nội bộ trạm (không chiếm ô Ngăn Kéo Riêng).

2. **Pha 2 — Tổng Kết Ca & Kinh Tế Sinh Tồn (End-of-Day Ledger):**
   - **Lương trực ca cố định** (`35.000đ/đêm` ở Chương 1).
   - Trừ **Phạt Nghiệp Vụ (*Pricing Kindness*)** cho mỗi lần dán nhãn Re-routing (`-15.000đ/lần`, "giao sai địa chỉ quy định").
   - Trừ **Phạt Thanh Tra** nếu Ngăn Kéo Riêng vượt quá 2 phong bì (`-30.000đ`).
   - Tự chọn **Đốt than sưởi ấm trạm (`20.000đ/đêm`)** hoặc tắt lò than chịu rét (phòng phủ sương, kính lúp rung, dấu mộc đóng lệch góc) để dồn tiền đạt mục tiêu **Quỹ gia đình (`40.000đ`)**.

3. **Pha 3 — Bảng Điều Tra (Pinboard — Rule of Three):**
   - Thao tác theo luồng **chọn Hồ sơ Vụ án trước, lắp 3 mảnh sau** (hiển thị sẵn toàn bộ hồ sơ của chương với 3 ô cắm `[Quá khứ]` — `[Hiện tại]` — `[Tương lai]`; kho manh mối chia 3 nhóm niên đại và tự thu gọn các mảnh đã khép hồ sơ vào mục `✓ Đã dùng` ở cuối).
   - **Quy tắc Bộ 3 (Anti-Brute-Force):** Chỉ khi người chơi nối đủ **3 mảnh (Quá khứ + Hiện tại + Tương lai)** của cùng một cụm bí mật (bao gồm cả các manh mối thay thế hợp lệ trong `altPastClueIds` / `altPresentClueIds` / `altFutureClueIds`), sợi chỉ đỏ mới căng lên và hồ sơ chuyển trạng thái `Solved`. Nếu ghép đúng 2/3 mốc (`partialMatch`), giao diện giữ nguyên 2 ô đúng với viền xanh lá và chỉ đẩy ra ô còn lệch kèm gợi ý niên đại cần kiểm tra lại.
   - Khi một `State Flag` thay đổi dòng thời gian, các manh mối cũ bị vô hiệu hóa sẽ tự động **gạch đỏ / cập nhật ghi chú**.

- **Tinh giản UX, Đường ray 4 lá Đêm 1 & Cảnh báo mềm (cập nhật 12/2026):**
  - **Vào thẳng Đêm 1 & Đường ray 4 lá dẫn dắt:** Bấm *Bắt đầu Ca trực →* trên màn hình bìa sẽ vào ngay mặt bàn với lá đầu tiên mở sẵn (`freeOpen: true`); 4 bưu phẩm đầu Đêm 1 được mở tuần tự từng lá để người chơi thực hành tách bạch từng thao tác (đọc thư 2004 → Cất Túi Cá Nhân → soi Kính Lúp `08:15`/`01:20` mở Bản Đồ → soi X-Ray trước khi hơ Ấm Nước), kèm nút `Bỏ qua dẫn dắt`.
  - **HUD có nhãn & Trục `1–2–3` liền mạch:** Toàn bộ thẻ HUD đều gắn nhãn chữ rõ ràng (*Tiền công*, *Quỹ bé An*, *Lò than*, *Hơi nước*, *Ngăn kéo* — hiển thị đầy đủ trên cả mobile); cột giữa có tiêu đề `2. Mặt Bàn Kiểm Tra`; 3 thẻ công cụ rút gọn thành 2 dòng (tên + phím tắt / trạng thái); Sổ Chi Tiêu (`#ledger-modal`) ghim tóm tắt kinh tế 1 dòng ở đầu bảng.
  - **Tách bạch 4 đầu ra & Cảnh báo mềm (`Soft Guardrails`):** Thư lạc niên đại chưa mở ẩn nhãn `Tuyến:` cố định và thay bằng `Thư lạc niên đại · Cần kiểm tra`; Nhãn Chuyển Hướng chỉ hiện sau khi mở đọc thư có `rerouteOptions` (từ Đêm 2) kèm preview phí `-15.000đ` và tiền công dự kiến; khóa Hộc Phân Tuyến khi đang mở `isPersonalMail`; bật hộp thoại xác nhận mềm trước khi giao thẳng thư chưa kiểm tra/chưa chuyển hướng; và hiển thị thẻ xác nhận + nhấp nháy Sổ Tay ngay khi lưu manh mối.
  - **Bản Đồ 2 chế độ đối xứng & Pinboard chọn Hồ sơ trước:** Bản Đồ tách 2 nút chế độ (*Nối lộ trình · 2 điểm* / *Khoanh điểm mù · 1 điểm*), nhúng trực tiếp trích dẫn thư đã thu thập (`evidenceRefs` trong `schemas/map.schema.json`) dưới mỗi nghi vấn. Pinboard hiển thị sẵn 3 khung Hồ sơ Vụ án để chọn trước khi lắp 3 mảnh, giữ nguyên 2 ô đúng viền xanh khi `partialMatch`, và gom manh mối đã khép hồ sơ (`✓ Đã dùng`) xuống cuối.

---

## 2. Bản đồ 6 Thủ thuật Tâm lý học -> Cơ chế Hệ thống

| # | Thủ thuật Tâm lý | Tham chiếu | Cơ chế trong Game |
| :--- | :--- | :--- | :--- |
| 1 | **Information Gap & Zeigarnik Effect** | Zeigarnik (1927), UX Guidelines | Đèn bàn soi thấy bóng vật thể lạ khi Ấm nước đã hết hơi -> buộc phải giao thư đi và chờ hồi âm ở ngày sau. |
| 2 | **Pricing Kindness & Moral Cognition** | Sicart (2018), MDPI `education-13-00929-v2` | Dán nhãn Re-routing cứu người bị hệ thống trừ lương ("lỗi nghiệp vụ"), cạnh tranh trực tiếp với tiền mua than sưởi ấm. |
| 3 | **IKEA Effect & Rule of Three** | *Return of the Obra Dinn* | Pinboard chỉ xác nhận `Solved` khi đủ bộ 3 mảnh (Quá khứ + Hiện tại + Tương lai), triệt tiêu đoán mò. |
| 4 | **Loss Aversion & Regret Anticipation** | Kahneman & Tversky (1979) | Ngăn Kéo Riêng tối đa 2 thư qua đêm + 2–3 lượt hơi nước/ngày -> ép người chơi phải từ bỏ manh mối cũ để giữ manh mối mới. |
| 5 | **Juicy Skeuomorphism** | MIT CSAIL (`3613904.3642656`) | Âm thanh giấy sột soạt khác nhau theo niên đại (`past`/`present`/`future`), mép phong bì cong theo nhiệt độ hơi nước, screen shake 1–2px khi đóng dấu. |
| 6 | **Omission Bias & Butterfly Guilt** | Baron & Ritov (1994) | Can thiệp cứu 1 thị trấn (ví dụ: gia cố đập Khu Mỏ) sẽ cắt ngân sách của thị trấn khác (Xóm Cảng), tạo hệ quả bi kịch chéo. |

---

## 3. Cấu trúc Dữ liệu (JSON Schemas)

Toàn bộ nội dung kịch bản tách khỏi code UI, quản lý qua 4 schema trong `schemas/` và được kiểm tra tự động bằng `validate_data.js`:
- `schemas/letter.schema.json`: Định nghĩa bưu phẩm (`postcard`, `flyer`, `envelope`), thông tin mặt ngoài, bóng X-ray, `microClues` (Kính lúp vi chi tiết), `isFamilyMail`/`isPersonalMail`, nội dung ẩn & ảnh đính kèm, điều kiện `appearIf`, và `rerouteOptions`.
- `schemas/pinboard.schema.json`: Định nghĩa các cụm suy luận 3 mảnh (`past`, `present`, `future`), các mảng manh mối thay thế hợp lệ (`altPastClueIds`, `altPresentClueIds`, `altFutureClueIds`) chống soft-lock, và quy tắc `invalidatedByFlag`.
- `schemas/town-state.schema.json`: Định nghĩa thị trấn, các `State Flags` (2–3 biến boolean/thị trấn), hệ quả *Butterfly Guilt* chéo, và tham số kinh tế ngày (`dailyShiftPay`, `dailyHeatingCost`, `familyGoal`, `dailySteamLimit`, `maxPrivateDrawerItems`, `drawerOverflowPenalty`).
- `schemas/map.schema.json`: Định nghĩa bản đồ địa hình (`image`, `viewBox`, `hotspots`, và các suy luận `deductions` dạng `connect` / `circle` kèm `hint`, `hintDay` và `evidenceRefs`).

Ngoài ra, game hỗ trợ **Auto-save theo mốc đầu ngày** vào `localStorage` (`chronoPost.save.v1`) và **điều khiển bàn phím + accessibility** (`js/ui-keyboard.js`, `role="dialog"`, `aria-live`, `:focus-visible`).

---

## 4. Nguyên tắc Thiết kế Kịch bản (Narrative & Puzzle Rules)

1. **Reverse Plotting (Viết ngược từ Đáp án về Manh mối):** Luôn viết kết cục thảm họa ở Tương lai trước, sau đó bẻ nhỏ nguyên nhân thành các lá thư rải ngược về Hiện tại và Quá khứ để đảm bảo 100% mảnh ghép khớp nhau, không sinh manh mối thừa.
2. **Three Clue Rule (Quy tắc 3 Manh mối):** Mỗi sự thật quan trọng (ví dụ: đổi tên đường) phải có ít nhất **3 nguồn gợi ý khác nhau** (Danh bạ, Bưu thiếp/Tờ rơi, lời kể cư dân) để tránh soft-lock nếu người chơi lỡ bỏ qua 1 lá thư.
3. **Hoàn thành 1 Thị trấn trước khi nhân bản:** Hoàn thiện trọn vẹn chuỗi bí mật của **Khu Mỏ Cũ** trong Vertical Slice trước khi mở rộng sang 3 thị trấn còn lại.

---

## 5. Kiến trúc Đa Chương (Multi-Chapter) & Dev Director

- **Cấu hình Chương qua JSON (`schemas/town-state.schema.json`):** Mỗi chương định nghĩa metadata riêng trong `campaign` (`chapterId`, `chapterNumber`, `title` — đã chuẩn hóa `"Chương 1: Khu Mỏ Cũ"` và `"Chương 2: Chuyến Tàu Đêm Số 04"`, `totalDays`, `startDayOfMonth`, `month`, `year`, `splashImage`, `introKicker`, `introTitle`, `introParagraphs`, `sensoryNotes`, `dangerMailIds`, `nextChapterTeaser`).
- **Bộ máy đa chương (`engine.js`, `app.js`, `js/ui-ledger.js`):**
  - Thanh chọn chương `#chapter-selector` trên màn hình bìa (hoặc query `?chapter=chapter_2`) cho phép nạp độc lập dữ liệu từng chương (kèm cập nhật động ảnh nền `#map-bg-img`, `viewBox` bản đồ và ảnh đính kèm `attachmentImage` trong thư) và lưu tiến độ `localStorage` tách riêng theo chương (`chronoPost.save.v1.<chapterId>`).
  - Âm thanh thích ứng theo chương (`PostalAudioSynth.setChapter`): Chương 2 bổ sung hồi còi tàu hỏa 3 nhịp ngắn vang vọng qua hẻm núi (`_playTrainWhistle()`) thay cho tiếng xe hơi ở Chương 1.
  - Hàm `resolveChapterEnding(chapterId, flags, money, options)` xử lý kết cục riêng theo từng chương.
- **Dev Director (`js/ui-dev.js`, phím `F2` hoặc `?debug=1`):** Cung cấp bảng điều khiển dành cho tác giả/playtester để chuyển chương, nhảy cóc thẳng tới bất kỳ Đêm nào, bật/tắt trực tiếp `State Flags`, kích hoạt nhanh từng Kết cục (Ending A/B/C/D), hoặc chỉnh hơi nước/tiền/rét mà không cần chơi lại từ đầu.
