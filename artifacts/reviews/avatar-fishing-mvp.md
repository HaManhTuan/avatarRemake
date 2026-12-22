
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
