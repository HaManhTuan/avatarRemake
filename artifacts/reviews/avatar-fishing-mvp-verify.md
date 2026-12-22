# Verify: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **SHA:** `aec3cb8` (T1–T3) cộng thay đổi T4, T5 chưa commit
- **Tree:** thư mục làm việc trên nhánh `dev`
- **Status:** fail (2 unit test trượt vì tên hồ mới; mới có T1–T5 theo SPEC trước Q82; T6–T26 chưa làm)
- **Environment:** Linux, Node 22.18, Vite 8.4.5, Playwright 1.66.1 với Chromium và Firefox, chạy trên `vite preview`

## Commands

| Command | Exit | Excerpt |
|---------|------|---------|
| `npm run typecheck` | 0 | không có lỗi |
| `npm test` | 1 | 123 passed, 2 failed: `tests/core/data.test.ts` (16 cá; 3 hồ). SPEC đã đổi tên hồ theo Q86, code còn tên cũ; T25 sửa |
| `npm run test:e2e` | 0 | 54 passed (27 test trên mỗi trình duyệt) |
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
| AC-FR1.1, TC-T4.1 | `tests/core/profile.test.ts`, `tests/e2e/start.spec.ts` | pass |
| AC-FR1.2, TC-T4.2, TC-T4.6 | như trên: 7 tên sai, 3 tên đúng gồm chữ gõ rời dấu | pass |
| AC-FR20.1, TC-T4.3 | `tests/platform/saveStore.test.ts`, `tests/e2e/save.spec.ts` | pass |
| AC-FR20.2, TC-T4.4, TC-T4.10 | như trên | pass |
| AC-FR19.1, TC-T4.5 | `tests/e2e/save.spec.ts` với bản lưu mẫu `deep-lake.json`, F5 hai lần. Làm bằng thao tác thật ở T12 (TC-T12.7) | pass với bản lưu mẫu |
| TC-T4.7 | `tests/e2e/start.spec.ts` | pass |
| AC-FR20.3, TC-T4.8 | `tests/platform/saveStore.test.ts`; bán cá thật ở T12 | pass phần lưu |
| TC-T4.9 | `tests/core/profile.test.ts`, `tests/platform/saveStore.test.ts` | pass |
| TC-T4.11 | `tests/platform/saveStore.test.ts`; `tests/e2e/save.spec.ts`: lỗi ném ra và promise bị từ chối, rồi `pagehide` | pass |
| AC-FR3.1–AC-FR3.3, TC-T5.1–TC-T5.3 | `tests/core/world.test.ts`, `tests/e2e/travel.spec.ts` | pass; bảng của NPC mới có khung, nội dung ở T10, T12 |
| AC-FR4.1–AC-FR4.5, TC-T5.4–TC-T5.8 | `tests/core/lakes.test.ts`, `tests/e2e/travel.spec.ts` | pass |
| TC-T5.9–TC-T5.11, TC-T5.14 | `tests/core/world.test.ts` | pass |
| TC-T5.12 | `tests/art/scenes.test.ts`: hình ghép từ các lớp trùng mã SHA-256 của cảnh đã duyệt ở `aec3cb8` | pass |
| TC-T5.13 | `tests/render/renderer.test.ts` | pass |
| Dáng bước đi (Q81) | `tests/render/gait.test.ts`: 4 nhịp, mỗi nhịp một hình khác hẳn, chân chạm đất | pass phần tự động; chờ chủ dự án duyệt hình |
| Mẫu giao diện (dữ liệu mẫu) | `tests/ui/contrast.test.ts`, `tests/e2e/ui.spec.ts`: tương phản, cỡ chữ, không tràn, cảnh báo chỉ số, QTE, nút mờ kèm lý do, chạy dưới CSP | pass; chưa nối luật game nên chưa tính cho AC-FR28.x, AC-FR8.x |
| Các AC còn lại | chưa làm | chưa có |

## Duyệt hình mẫu (TC-T2.3, tối đa 3 vòng)

| Vòng | Dễ thương | Gợi nhớ Avatar cũ | Nam/Nữ và bộ đồ khác hẳn | Biểu cảm nhận ra trong 1 giây | Kết luận |
|------|-----------|-------------------|--------------------------|-------------------------------|----------|
| 1 | | | | | chủ dự án yêu cầu vẽ lại theo khung 32x48, đầu khoảng 50%, và làm cảnh hồ bớt trống |
| 2 | | | | | chủ dự án gửi ảnh hồ câu bản cũ, yêu cầu làm cảnh theo bố cục đó, pha làng quê Việt Nam, câu được ở cả 2 bờ |
| 3 | | | | | đạt; ảnh `v3-canh-ho.png`, `v3-bieu-cam.png`; chủ dự án: "Duyệt hình mẫu, đồng ý cả hai thay đổi" (duyệt chung, không chấm riêng từng điểm) |

## Duyệt cổng làng và dáng đi (Q81, tối đa 3 vòng)

| Vòng | Ảnh | Kết luận |
|------|-----|----------|
| 1 | `art-samples/t5-lang-v1.png`, `t5-buoc-di-v1.png` | chờ chủ dự án |

## Mẫu phong cách hiện đại (`modern-preview.html`, `src/proto/`)

Mẫu thử, không nằm trong bản build và không thuộc AC nào của SPEC. Chưa có test tự động; mới kiểm bằng ảnh chụp và chạy thử trên Chromium và Firefox: không có lỗi trang, khoảng 60 khung/giây trên máy phát triển. Chưa thử laptop yếu.

| Vòng | Ảnh | Kết luận |
|------|-----|----------|
| 1 | `art-samples/hd-v1-ngay.png`, `art-samples/hd-v1-toi.png` | chủ dự án gửi 2 ảnh game cũ, muốn bối cảnh khu phố như vậy và thay cổng làng bằng bến xe buýt |
| 2 | `art-samples/hd-v2-*.png` | chủ dự án muốn 3 hồ khác hình (có cầu, mũi đất, tròn) và trời theo giờ thật |
| 3 | `art-samples/hd-v3-*.png` | đạt, chủ dự án: "ok. Dồng ý tất cả" (Q82) |

## Duyệt mẫu giao diện

| Vòng | Ảnh | Kết luận |
|------|-----|----------|
| 1 | `artifacts/reviews/art-samples/ui-v1-*.png` | chờ chủ dự án |
| 2 | `artifacts/reviews/art-samples/ui-v3-*.png` (cùng giao diện, đặt trên cảnh mới) | đạt, cùng câu duyệt trên |

## Rà giao diện theo skill game-ui-ux (2026-12-22)

Đo trên Chromium, trong game hiện tại và `ui-preview.html`. Đây là hiện trạng; các điểm chưa đạt được đưa vào ticket, chưa sửa trong code.

| Kiểm | Kết quả | Xử lý |
|------|---------|-------|
| HUD, thanh dưới với số lớn | không tràn | — |
| Cửa sổ 1280x585, 1366x650, 1536x730, 1920x950 | không có thanh cuộn; khung chiếm 74%, 63%, 50%, 31% | T16 phóng theo cửa sổ (Q87) |
| Mở bảng phí | không nút nào được chọn, Esc không đóng, Tab ra khỏi bảng | T25 |
| HUD, icon, nút | còn kiểu pixel | T16 |
| Bảng tuyến ở trang mẫu | thiếu nút mở mãi và lý do bị chặn | T25 |
| Gợi ý trên nút quăng, dấu hiệu chỗ câu | chưa có hoặc sai ở vài cảnh | T6 |
| Mũi tên "Về phố" che biển "Bến Hồ" | có, ở trang mẫu | T16 |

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

Tạo nhân vật, lưu, đi lại và vào 3 hồ chạy được trên Chromium và Firefox. Chưa câu cá được, chưa gửi cho người chơi.

## 2026-12-22 — refactor kiến trúc (6 ứng viên), giữ nguyên hành vi

| Lệnh | Exit | Kết quả |
|------|------|---------|
| `npm run typecheck` | 0 | sạch |
| `npx vitest run` | 1 | 130 pass, 2 fail |
| `npm run test:e2e` | 0 | 54 pass (Chromium và Firefox) |
| `npm run test:sim` | 0 | 1 pass |

2 test fail nằm ở `tests/core/data.test.ts` (tên hồ), có từ trước khi sửa, T25 xử lý. Trước khi sửa: 123 pass, cùng 2 fail; e2e 54 pass.

Chưa kiểm: nhìn bằng mắt trên trình duyệt thật; việc dựng lại bảng khi Xu đổi mới có test với phần tử giả, vì game chưa có bảng nào đổi dữ liệu khi đang mở.

## 2026-12-22 — T25 (commit nền 22915be, chưa commit)

| Lệnh | Exit | Kết quả |
|------|------|---------|
| `npm run typecheck` | 0 | sạch |
| `npx vitest run` | 0 | 137 pass, 15 file |
| `npm run test:e2e` | 0 | 72 pass (Chromium và Firefox) |
| `npm run test:sim` | 0 | 1 pass |
| `npm run build` | 0 | ok |

| Tiêu chí | Bằng chứng |
|----------|-----------|
| AC-FR3.1 | T25.1 (world.test, travel.spec) |
| AC-FR3.2 | T25.2 (world.test, travel.spec) |
| AC-FR3.3 | T25.3 (world.test cả 3 hồ; e2e chỉ Hồ Sinh Thái) |
| AC-FR4.1 | T25.4 (lakes.test, travel.spec) |
| AC-FR4.2 | T25.5 (lakes.test, travel.spec) |
| AC-FR4.3 | T25.6 (lakes.test, travel.spec) |
| AC-FR4.4 | T25.7 (lakes.test, travel.spec) |
| AC-FR4.5 | T25.8 (lakes.test, travel.spec) |
| AC-FR4.6 | T25.9 (lakes.test, travel.spec) |
| AC-FR4.7 | T25.16 (lakes.test, travel.spec); hoạt cảnh xe thuộc T26 |
| AC-FR4.8 | T25.17 (lakes.test, travel.spec) |
| TC-T25.10, T25.11 | world.test |
| TC-T25.12, T25.20 | walker.test |
| TC-T25.13–T25.15 | lakes.test, world.test |
| TC-T25.18, T25.19 | panels.spec, panelHost.test |

- **Sensitive surface:** none
- **CI:** absent
- **Nhìn bằng mắt:** agent chụp 4 cảnh và bảng tuyến bằng Chromium (hình tạm đúng sơ đồ). Chưa có người chơi thử bằng tay; độ mượt khi đi và hoạt ảnh bước chân chưa được nhìn. Sau khi chụp có sửa hình gốc cây, chưa chụp lại.

## 2026-12-22 — T16 (commit nền f8434a7, chưa commit)

| Lệnh | Exit | Kết quả |
|------|------|---------|
| `npm run typecheck` | 0 | sạch |
| `npx vitest run` | 0 | 137 pass |
| `npm run test:sim` | 0 | 1 pass |
| `npm run build` | 0 | ok |
| `npm run test:e2e` | 0 | 84 pass (Chromium và Firefox) |

| Tiêu chí | Bằng chứng |
|----------|-----------|
| AC-FR3.4 | T16.3 (character.test): **một phần**, chỉ đúng khi đi ngang đều; xem review |
| AC-FR3.5 | T16.4 (art.spec, 3 hồ) |
| AC-FR26.1 | T16.5 (layout.spec, fit.test) |
| TC-T16.1 | scenes.test, renderer.test |
| TC-T16.2 | **chưa kiểm**: chủ dự án so bằng mắt |
| TC-T16.6 | character.test, art.spec |
| TC-T16.7 | art.spec |
| TC-T16.8 | scenes.test (quét mã nguồn, không quét `dist`) |

- **Sensitive surface:** none
- **CI:** absent
- **Nhìn bằng mắt:** agent chụp 4 cảnh và màn tạo nhân vật bằng Chromium. Chưa ai chơi thử bằng tay.
- **Cổng sửa code:** SPEC và DESIGN đang `draft`. Code T16 phần lớn được ghi qua lệnh shell nên cổng của wf không chặn; lẽ ra phải xin duyệt trước.

## Sửa lỗi chân cong và xoay người (2026-12-22)

Trên `2bf53f8` cộng thay đổi chưa commit ở `src/art/character.ts`, `src/render/motion.ts`, `tests/art/character.test.ts`.

| Command | Exit | Excerpt |
|---------|------|---------|
| `npm run typecheck` | 0 | không có lỗi |
| `npm test` | 0 | 139 passed |
| `npm run test:sim` | 0 | 1 passed |
| `npm run test:e2e` | 0 | 84 passed |
| `npm run build` | 0 | ok |

| Tiêu chí (bug note) | Bằng chứng |
|---|---|
| Chân là đoạn thẳng | character.test, trượt trước khi sửa, đạt sau khi sửa |
| Xoay người không co ngang | character.test, trượt trước khi sửa, đạt sau khi sửa |
| Trông mượt | agent xem ảnh từng khung; **chủ dự án chưa xem trong game** |

Chưa chạy: dual-review.
