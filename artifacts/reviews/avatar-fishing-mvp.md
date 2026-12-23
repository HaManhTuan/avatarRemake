
## 2026-12-22 — T25, dual review

| Trục | Mức | Phát hiện | Xử lý |
|------|-----|-----------|-------|
| Standards | blocker | bấm lại khi đang đi hết tốc độ thì nhân vật giảm dần còn đi rất chậm | đã sửa, thêm test |
| Standards | nit | bảng về phố chọn sẵn "Về phố" | đã sửa, "Ở lại" đứng trước |
| Standards | nit | tiêu đề dự phòng "Tiệm Câu", trang mẫu lặp luật chỗ câu, trường còn tên `gate` | đã sửa |
| Standards | nit | gợi ý cần của Hồ Mũi Đá viết cứng trong UI; khoảng lùi mặt nước Hồ Tròn lặp ở 2 file | để lại, T16 thay hình |
| Spec | should-fix | mất nút "Thôi" (UC2 4a) | đã sửa |
| Spec | should-fix | chưa kiểm trả focus trên trình duyệt | đã thêm e2e |
| Spec | should-fix | `skills-lock.json`, `canvas-design` ngoài phạm vi | không đưa vào commit |
| Spec | nit | test click sát cầu và T25.8 e2e yếu, tên hồ cũ, thiếu test quay mặt | đã sửa |
| Spec | nit | `modern-preview.html` còn tên hồ cũ; trang mẫu nay đọc sơ đồ từ core | để lại, xóa ở T26 |

## 2026-12-22 — T16, dual review

| Trục | Mức | Phát hiện | Xử lý |
|------|-----|-----------|-------|
| Standards | should-fix | ô vẽ sẵn của đèn đường cắt mất nửa đèn phải ở phố và đỉnh bóng | đã sửa |
| Standards | should-fix | danh sách vật đứng khai báo hai nơi, id kiểu `string` | đã sửa: `StandingId`, chỗ đặt đèn nằm trong `Layout` |
| Standards | nit | dung sai 10px phụ thuộc đồng hồ; `dt` âm được; `clamp` trùng | đã sửa |
| Spec | should-fix | bàn chân trượt khi tăng, giảm tốc và khi đi dọc (AC-FR3.4) | **để lại**, chờ chủ dự án: giống dáng đi của mẫu đã duyệt |
| Spec | should-fix | TC-T16.1 yếu | đã thêm test quét tọa độ và test NPC |
| Spec | should-fix | mặt nước Hồ Mũi Đá không đọc từ `scenes.ts` | đã sửa |
| Spec | nit | T16.4 chưa kiểm tên NPC ở trên đầu | đã sửa |
| Spec | nit | T16.8 quét mã nguồn, không quét bản build; đã thêm `public/` | chấp nhận |
| Spec | nit | `motion` chưa có dáng và mặt | để T6, T8, T11 |

Không còn blocker.

## T26 (2026-12-22, trên `6bb30d2` cộng thay đổi chưa commit)

Hai reviewer độc lập (tiêu chuẩn, đối chiếu SPEC). 0 blocker.

| Mức | Điểm | Xử lý |
|---|---|---|
| should-fix | e2e đo thời lượng xe theo giờ thật, trượt trên máy vẽ chậm | đã bỏ; `arrivedByBus` chờ tới 15 giây |
| should-fix | chưa có test trời đổi khi đang chơi (AC-FR30.2) | đã thêm e2e |
| should-fix | TC-T26.5 mới kiểm một nửa | đã kiểm xe chạy tới đích; phần "giờ chơi" chờ ticket có đếm giờ chơi (FR25) |
| should-fix | chưa ghi số FPS | đã ghi ở file verify |
| should-fix | lệnh Verify của T26 thiếu `sky` | hoãn: không sửa nội dung ticket đã duyệt; `npm run test:e2e` chạy đủ |
| nit | công thức chiều cao tòa nhà lặp, biến thừa, chiều cao màn tối, số bánh xe | đã sửa |
| nit | test đo FPS nằm trong bộ e2e chung, làm chậm và lệch số | hoãn: số chính thức lấy khi chạy một mình |
| nit | máy dưới 20 khung mỗi giây thì xe chạy quá 3,5 giây | hoãn: hệ quả của việc bỏ qua thời gian ẩn tab |

## Dual-review T6, T7 (2026-12-22)

Base `6bb30d2` cộng thay đổi chưa commit. Hai agent độc lập: `wf:standards-reviewer`, `wf:spec-reviewer`. **0 blocker.**

| # | Mức | Nội dung | Xử lý |
|---|---|---|---|
| 1 | should-fix | Chữ lý do chặn nằm ở `actionBar.ts` trong khi đã có `reason.ts` | đã sửa |
| 2 | should-fix | TC-T7.23 chỉ thử 4 vị trí | đã thêm thành 9; phần đói/mệt ghi vào ticket T8 |
| 3 | should-fix | Hiệu ứng chờ chưa có dòng Amendments | đã thêm |
| 4 | nit | Space kèm Ctrl/Meta/Alt vẫn quăng | đã sửa |
| 5 | nit | Đang đi mà click gần chỗ gợn sóng vô hình vẫn bị chuyển hướng | đã sửa |
| 6 | nit | Hai phép đo FPS làm e2e chậm và không chặn gì | giữ: ticket yêu cầu đo, chưa có ngưỡng chặn |
| 7 | nit | Test gợn sóng bọc `ctx.ellipse`; vẽ gợn chỉ kiểm ở Hồ Sinh Thái | giữ |
| 8 | nit | TC-T6.19 không kiểm dây câu bằng điểm ảnh | giữ: đã xem ảnh |
| 9 | nit | TC-T7.18 e2e dùng cá ngẫu nhiên; số 42 Xu chứng minh ở unit | giữ |

## Dual-review T9, T8 (2026-12-22)

Base `5d86f77` cộng thay đổi chưa commit. Hai agent độc lập: `wf:standards-reviewer`, `wf:spec-reviewer`. **0 blocker.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Standards | should-fix | Mã game import bản lưu mẫu từ `tests/fixtures` | đã chuyển sang `src/platform/samples/` |
| 2 | Spec | should-fix | TC-T8.14 vẫn đạt khi không vẽ mặt | đã so hình riêng của nhân vật |
| 3 | Spec | should-fix | Không có gì chứng minh bong bóng được vẽ trên canvas | đã thêm vào TC-T8.12 |
| 4 | Standards | nit | Chú thích `castAt` và `waitedMs` chưa khớp | đã sửa |
| 5 | Standards | nit | `hud.ts` tự so ngưỡng đói, mệt | đã dùng `isHungry`, `isTired` |
| 6 | Standards | nit | Khung dựng lượt câu trong test bị lặp | đã gộp vào `tests/support/turn.ts` |
| 7 | Standards | nit | `src/art/preview.ts` import từ `src/render` | đã chuyển `bubble.ts` sang `src/art` |
| 8 | Spec | nit | Chưa có test thứ tự ưu tiên biểu cảm | đã thêm |
| 9 | Spec | nit | Chưa kiểm bản build không chứa bản lưu mẫu | đã thêm vào `boot.spec.ts` |
| 10 | Spec | nit | Chưa có test dáng đi khi không mệt | để lại |
| 11 | Spec | nit | Chưa có test màu cảnh báo của HUD | để lại |

Dọn mã (`tidy-refactor`): mục 5, 6, 7; không đổi hành vi.

## Dual-review T10 (2026-12-22)

Base `5d86f77` cộng thay đổi chưa commit. Hai agent độc lập: `wf:standards-reviewer`, `wf:spec-reviewer`. **0 blocker.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Standards | should-fix | Test tràn chữ cho sẵn đủ 5 cần nên không đo nút "Mua" ở mục Cần câu | đã sửa: đo cả khi chỉ có Cần tre |
| 2 | Spec | should-fix | Mở cửa hàng thì focus ở mục đang xem, khác câu "chọn nút chính đầu tiên" trong DESIGN | chủ dự án đồng ý 2026-12-22, đã sửa DESIGN |
| 3 | Spec | should-fix | Hành trang (SCR9) dời sang T11 nhưng T11 chưa ghi phần chọn cần và mồi | chủ dự án đồng ý 2026-12-22, đã bổ sung ticket T11 |
| 4 | Cả hai | nit | Test bàn phím có tên "mua" mà không mua | đã sửa: mua mồi trùn bằng phím, kiểm focus |
| 5 | Spec | nit | `not_here` chỉ thử khi không mở bảng nào | đã thêm case đang mở bảng tuyến xe |
| 6 | Spec | nit | Chưa có test chọn cần, mồi khi không ở cửa hàng | đã thêm |
| 7 | Standards | nit | Tọa độ Tiệm Câu viết cứng trong e2e | đã sửa: `clickTarget` đọc từ `SCENES` |
| 8 | Standards | nit | CSS `.row-action` lặp; chữ "Đang dùng" lún khi bấm | đã sửa |
| 9 | Standards | nit | Giá cần tra ở hai nơi | đã sửa: dùng chung `rodOf` |
| 10 | Spec | nit | "Đứng ở cửa hàng" được hiểu là "bảng cửa hàng đang mở" | giữ: cùng cách với `enterLake` |
| 11 | Spec | nit | Mua mồi cơm trả `not_here` | giữ: giao diện không gửi lệnh này |
| 12 | Spec | nit | Sửa cần trả tiền chưa được bấm ở e2e | giữ: ticket chỉ yêu cầu unit |

Dọn mã (`tidy-refactor`): mục 7, 8, 9.

## Dual-review T11 (2026-12-22)

Base `5d86f77` cộng thay đổi chưa commit. Hai agent độc lập: `wf:standards-reviewer`, `wf:spec-reviewer`. **0 blocker.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Cả hai | should-fix | Dùng hết một món thì focus nhảy sang dòng khác vì nhớ theo thứ tự | đã sửa: nhớ theo `data-key`, có test |
| 2 | Cả hai | should-fix | Mỗi nhịp hồi khi ngồi nghỉ làm bảng cuộn về đầu | đã sửa: giữ vị trí cuộn, có test |
| 3 | Spec | should-fix | EC2 chưa có test câu lại được sau khi nghỉ | đã thêm bước quăng câu |
| 4 | Spec | should-fix | Tọa độ gốc cây viết cứng trong test | đã sửa: đọc từ `SCENES` |
| 5 | Standards | nit | Nút bảng tuyến xe tự dựng riêng | đã sửa: dùng chung `commandButton` |
| 6 | Cả hai | nit | Tên thuộc tính nút mờ không thống nhất, các mục nhỏ khác | đã sửa |

## Dual-review T12, T13, T14 (2026-12-23)

Base `5d86f77` cộng thay đổi chưa commit. Hai agent độc lập: `wf:standards-reviewer`, `wf:spec-reviewer`. **1 blocker, đã sửa.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Cả hai | blocker | Phím cuối bị trễ rơi cùng nhịp với lúc hết phần kết quả thì game văng lỗi, vì `quests.ts` đọc lượt câu đã xóa | đã sửa: `turnEnded` mang theo `perfect`; có test, đỏ trước |
| 2 | Standards | should-fix | Tab mất quyền ngay trong nhịp lưu vẫn chạy tiếp khung hình đó | đã sửa: `frame()` dừng khi `session.stopped` |
| 3 | Cả hai | nit | Thiếu icon của "Chơi lại từ đầu"; `dayOf` có hai bản | đã sửa |
| 4 | Spec | nit | TC-T14.9, TC-T12.7, TC-T13.5, 6, 15 kiểm chưa đủ chặt | đã siết |
| 5 | Spec | nit | TC-T14.5 chỉ có e2e, ticket ghi cả unit | giữ: e2e bấm thật cả Space và Enter |
| 6 | Standards | nit | Việc bán cá tính theo số Xu dương của `xuChanged` | giữ: hiện chỉ bán cá mới cộng Xu ngoài thưởng |

## Dual-review T15, T17–T21 (2026-12-23)

Cùng base. **0 blocker.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Cả hai | should-fix | Lệnh `userActive` và ẩn/hiện tab bỏ mất sự kiện, nên có lúc mất tiếng cá cắn và thông báo xong việc | đã sửa: đi qua `notify`; có e2e, thử bỏ bản sửa thì test đỏ |
| 2 | Cả hai | should-fix | Khung chữ thống kê để tự chép mất focus và bôi đen khi bảng dựng lại | đã sửa, có test |
| 3 | Spec | should-fix | TC-T15.3 mang tên nhưng không kiểm nhân vật trong hồ | đã viết lại: tạo Nữ bộ 2, đo màu váy trên cảnh khi đi và khi cầm cần |
| 4 | Spec | should-fix | Phiên mở trước nửa đêm bị rơi khỏi 14 ngày đầu | đã sửa, có test |
| 5 | Standards | nit | Bước chơi trọn lượt và bản lưu mẫu lặp ở nhiều spec | đã sửa: `winTurn`, `lakeSave` trong `helpers.ts` |
| 6 | Cả hai | nit | Chú thích lệch chỗ, `GUIDE_PAGES` thừa, kiểu áo mặc định trái chú thích, dòng "Tất cả" và `setLook` chưa có unit test | đã sửa |
| 7 | Spec | nit | `CLAUDE.md` còn nhắc `/ui-preview.html` | báo chủ dự án, vì là file của chủ dự án |

## Dual-review T22, T23 (2026-12-23)

Cùng base. **0 blocker.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Spec | should-fix | Bài đo FPS không chứng minh là đang câu | đã sửa: đếm lượt quăng và lượt kéo cá |
| 2 | Spec | should-fix | Thiếu bảng "Về phố?" và màn tạo nhân vật ở test mạng, test bàn phím | đã thêm |
| 3 | Spec | should-fix | Lỗi CSP chỉ nhìn qua console | đã sửa: nghe `securitypolicyviolation`, có test cố tình phạm ở cả hai trình duyệt |
| 4 | Spec | should-fix | Test bàn phím lỏng: không kiểm đúng bảng, đúng nút, focus trả về | đã siết |
| 5 | Spec | should-fix | Chữ trên biển hiệu vẽ trong cảnh nhỏ hơn 12px (9–11,5px) | giữ, **chờ chủ dự án quyết**: là hình trang trí đã duyệt; tên chỗ bán đều có ở nhãn và nút cỡ từ 12px |
| 6 | Standards | nit | Mật khẩu có dấu không bao giờ khớp | đã sửa: giải mã UTF-8, có test. Hướng dẫn vẫn khuyên dùng chữ không dấu |
| 7 | Standards | nit | File middleware nằm ngoài kiểm kiểu | đã sửa: `@ts-check` |
| 8 | Spec | nit | Cặp màu tương phản liệt kê bằng tay | giữ: e2e đọc cỡ chữ thật trên trang, danh sách màu ngắn |
| 9 | Spec | nit | Chưa có bước kiểm tiến độ còn nguyên sau khi đổi mật khẩu | đã thêm vào TC-T24.5 trong `docs/release/cloudflare.md` |
| 10 | Cả hai | nit | `CLAUDE.md` chưa có cổng 4319, `test:fps`, `functions/` | báo chủ dự án |

## Review chỗ đứng NPC (2026-12-23)

**0 blocker.**

| # | Mức | Nội dung | Xử lý |
|---|---|---|---|
| 1 | should-fix | Người bán quay lưng về phía khách | đã sửa: `npcTurn`, có test |
| 2 | should-fix | Hồ Tròn: xe hàng che nhân vật lúc mới vào | đã sửa: hai quầy chuyển sang mép phải, có test |
| 3 | should-fix | Đứng ở quầy thì tên người chơi chồng lên tên người bán (R169) | đã sửa ở cả ba hồ, có test |

## Dual-review T27 (2026-12-23)

Base `5d86f77` cộng thay đổi chưa commit. **0 blocker.**

| # | Trục | Mức | Nội dung | Xử lý |
|---|---|---|---|---|
| 1 | Standards | should-fix | Dòng giá trong bảng hỏi lại không nổi, vì CSS chọn sai thuộc tính | đã sửa, xem lại bằng ảnh chụp |
| 2 | Spec | should-fix | Bật giảm chuyển động mà thẻ ăn uống và thông báo vẫn mờ dần hiện ra (AC-FR35.3) | đã sửa; TC-T27.13 kiểm `animation-name` của thẻ |
| 3 | Standards | should-fix | Bảng màu nhân vật dùng khóa `string`, quên khai một người thì typecheck không báo | đã sửa: khóa là danh sách nhân vật và bộ đồ |
| 4 | Spec | should-fix | Q96 chốt "thanh chỉ số dâng lên" nhưng SPEC FR35 không có AC | code đã có, TC-T27.12 kiểm. **SPEC chưa sửa**: phiên khác đang sửa SPEC |
| 5 | Spec | nit | Test thời gian của thẻ lỏng hơn AC | đã siết: đo giờ trong trang; kiểm món mới thay thẳng món cũ |
| 6 | Spec | nit | Bản giảm chuyển động không hiện hình món | đã sửa: món nằm ở góc thẻ |
| 7 | Spec | nit | DESIGN ghi sai file test của FR35, thiếu AC-FR35.4 | chưa sửa, cùng lý do dòng 4 |
| 8 | Spec | nit | Test biển tên hồ không đi qua cảnh thật | giữ: đã xem ảnh cả ba hồ, và TC-T27.9 xem bằng mắt |
| 9 | Standards | nit | `shopName` luôn đọc nhãn của `rod_shop`; giỏ mẫu chép ở hai spec; biến test không đặt lại; test chờ cứng 500 ms | đã sửa cả bốn |
| 10 | Standards | nit | Vùng bấm của cây và bến lặp ở hai hồ | giữ: chỗ đứng của hai hồ khác nhau, gộp thì khó đọc hơn |
| 11 | Standards | nit | `CLAUDE.md` còn nhắc `/ui-preview.html` | báo chủ dự án |

Sau review, chủ dự án xem ảnh Hồ Mũi Đá: "v-deep cô bán rong và thương lái đang chưa quay người ra phía trước". Đã cho hai người này đứng chính diện (`front` trong `scenes.ts`) và vẽ thêm mũ cho dáng chính diện. Phần này chưa có reviewer đọc.
