# Verify: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **SHA:** chưa có commit nào
- **Tree:** thư mục làm việc trên nhánh `dev`
- **Status:** fail (chưa đủ: mới có T1–T3; T4–T24 chưa làm)
- **Environment:** Linux, Node 22.18, Vite 8.4.5, Playwright 1.66.1 với Chromium và Firefox, chạy trên `vite preview`

## Commands

| Command | Exit | Excerpt |
|---------|------|---------|
| `npm run typecheck` | 0 | không có lỗi |
| `npm test` | 0 | 60 passed |
| `npm run test:e2e` | 0 | 22 passed (11 test trên mỗi trình duyệt) |
| `npm run test:sim` | 0 | 1 passed |

## Not run

| Check | Why |
|-------|-----|
| dual-review | chạy khi có code của mốc M1 đã duyệt |
| Edge, bản trình duyệt cũ, laptop thật | T23, chủ dự án tự thử |

## Browser smoke

ran — `preview.html` trên Chromium, không có lỗi console; ảnh ở `artifacts/reviews/art-samples/`.

## Acceptance evidence

| AC / Done when | Evidence | Result |
|----------------|----------|--------|
| AC-FR26.1 | TC-T1.1, Chromium và Firefox | pass |
| AC-FR26.2 | TC-T1.2, Chromium và Firefox | pass |
| TC-T1.3 | `tests/e2e/boot.spec.ts`: chặn bundle, và bundle treo quá 10 giây | pass |
| TC-T1.4 | `tests/e2e/boot.spec.ts`: có ở bản test, không có trong bản thật | pass |
| TC-T1.5 | `tests/core/boundary.test.ts`; thêm thử "DOM" vào cấu hình core thì test trượt đúng như mong đợi | pass |
| TC-T1.6 | `git status` sau khi cài, build, chạy e2e: không có file sinh ra; `.nvmrc` ghi 22 | pass |
| TC-T2.1, TC-T2.2 | `tests/art/character.test.ts` | pass |
| TC-T2.3 | bảng duyệt hình bên dưới, vòng 3 | pass, chủ dự án duyệt chung |
| TC-T3.1 | `tests/core/data.test.ts` đọc bảng trong SPEC và so từng ô; đổi giá trong SPEC thì test trượt đúng ô | pass |
| TC-T3.2 | `tests/core/save.test.ts` | pass |
| TC-T3.3 | `tests/core/save.test.ts`: 25 bản lưu sai và 7 chuỗi hỏng đều bị từ chối, không ném lỗi | pass |
| TC-T3.4 | `tests/sim/tables.test.ts`, 1.500 ván, 3 hạt giống. Cần VIP 60.000 Xu: 89,1–89,4 phút (thắng 85%), 178–180 phút (thắng 60%), dưới ngưỡng. Chủ dự án chọn 63.000 Xu (Q78): 92,1–92,7 và 184–186 phút. Chưa tính thời gian đi lại và mua sắm; T21 đo lại trên luật thật | pass sau khi đổi giá |
| Mẫu giao diện (dữ liệu mẫu) | `tests/ui/contrast.test.ts`, `tests/e2e/ui.spec.ts`: tương phản, cỡ chữ, không tràn, cảnh báo chỉ số, QTE, nút mờ kèm lý do, chạy dưới CSP | pass; chưa nối luật game nên chưa tính cho AC-FR28.x, AC-FR8.x |
| Các AC còn lại | chưa làm | chưa có |

## Duyệt hình mẫu (TC-T2.3, tối đa 3 vòng)

| Vòng | Dễ thương | Gợi nhớ Avatar cũ | Nam/Nữ và bộ đồ khác hẳn | Biểu cảm nhận ra trong 1 giây | Kết luận |
|------|-----------|-------------------|--------------------------|-------------------------------|----------|
| 1 | | | | | chủ dự án yêu cầu vẽ lại theo khung 32x48, đầu khoảng 50%, và làm cảnh hồ bớt trống |
| 2 | | | | | chủ dự án gửi ảnh hồ câu bản cũ, yêu cầu làm cảnh theo bố cục đó, pha làng quê Việt Nam, câu được ở cả 2 bờ |
| 3 | | | | | đạt; ảnh `v3-canh-ho.png`, `v3-bieu-cam.png`; chủ dự án: "Duyệt hình mẫu, đồng ý cả hai thay đổi" (duyệt chung, không chấm riêng từng điểm) |

## Duyệt mẫu giao diện

| Vòng | Ảnh | Kết luận |
|------|-----|----------|
| 1 | `artifacts/reviews/art-samples/ui-v1-*.png` | chờ chủ dự án |
| 2 | `artifacts/reviews/art-samples/ui-v3-*.png` (cùng giao diện, đặt trên cảnh mới) | đạt, cùng câu duyệt trên |

## Sensitive surface

auth (mật khẩu chung) — chưa làm, thuộc T22 và T24.

## CI

absent

## Integration verify

n/a — một thư mục làm việc

## Waivers

| Check | Reason | Approver | When |
|-------|--------|----------|------|

## Result

Khung game T1 chạy đúng trên Chromium và Firefox. Chưa có luật chơi, chưa có gì để gửi người chơi.
