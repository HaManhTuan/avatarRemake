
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
