# PLAN: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **Template:** v2
- **Status:** approved
- **Owner:** tuanhm
- **SPEC:** `artifacts/specs/avatar-fishing-mvp.md`
- **DESIGN:** `artifacts/designs/avatar-fishing-mvp.md`

## Objective

Làm toàn bộ phạm vi Must của SPEC (FR1–FR31) thành một game web chạy sau mật khẩu chung, sẵn sàng để chủ dự án gửi link cho nhóm bạn trong một đợt.

## Inputs

| Input | Path | Status |
|-------|------|--------|
| SPEC | `artifacts/specs/avatar-fishing-mvp.md` | đã duyệt |
| DESIGN | `artifacts/designs/avatar-fishing-mvp.md` | đã duyệt |
| Spec review | `artifacts/reviews/avatar-fishing-mvp-spec-review.md` | không còn blocker mở |
| ADR | `docs/adr/0001-canvas-2d-va-giao-dien-dom.md`, `docs/adr/0003-cloudflare-pages-va-mat-khau-chung.md` | accepted |
| ADR | `docs/adr/0004-hinh-net-min-ve-theo-khop.md`, thay `docs/adr/0002-nhan-vat-ghep-lop.md` | accepted |

## Current state

T1–T23, T25, T26 đã có code. T27 (Q95–Q97) đang làm. Phần thử tay còn lại của mọi ticket làm một lần sau T27. Chưa commit từ T8.

## Milestones

Chỉ có một đợt phát hành (Q41). Các mốc dưới đây là điểm để chủ dự án xem thử, không phải các đợt gửi link.

| Milestone | Steps | Demo / exit criterion |
|-----------|-------|-----------------------|
| M1 Duyệt hình | S1, S2 | Chủ dự án xem mẫu Nam và Nữ, nói đạt hoặc cần sửa |
| M2 Câu được cá | S3–S9, S25, S16, S26 | Cuối S16: chủ dự án xem phố, 3 hồ và HUD bằng hình mới. Cuối S26: trời theo giờ, xe buýt, đo trên laptop yếu. Cuối S8: chơi trọn một lượt câu đủ biểu cảm. **Điểm dừng:** chủ dự án chơi thử và nói QTE ổn thì mới vẽ bộ đồ còn lại và cá |
| M3 Đủ vòng kinh tế | S10–S14, S21 | Câu, bán, mua, sửa, nghỉ, nhiệm vụ; mô phỏng đạt NFR5 và NFR6 |
| M4 Đủ hình và tiếng | S15, S17–S20 | Game đầy đủ trên máy cục bộ |
| M5 Sẵn sàng gửi link | S22, S23, S27, S24 | Chủ dự án thử tay một lượt trên hình cuối; link thật có mật khẩu, đã kiểm hết |

## Traceability

| Requirement | Plan step | Ticket | Test |
|-------------|-----------|--------|------|
| FR1 | S4 | T4 | TC-T4.1–TC-T4.2 |
| FR2 | S20 | T20 | TC-T20.1–TC-T20.2 |
| FR3 | S5, S25, S16, S27 | T5, T25, T16, T27 | TC-T25.1–TC-T25.3, TC-T25.11, TC-T25.12, TC-T25.14, TC-T25.20, TC-T16.1–TC-T16.4, TC-T27.6 |
| FR4 | S5, S25, S26 | T5, T25, T26 | TC-T25.4–TC-T25.9, TC-T25.13, TC-T25.15–TC-T25.19, TC-T26.3, TC-T26.4 |
| FR5 | S6, S27 | T6, T27 | TC-T6.1–TC-T6.7, TC-T6.15–TC-T6.19, TC-T27.8 |
| FR6 | S6 | T6 | TC-T6.8–TC-T6.12 |
| FR7 | S7 | T7 | TC-T7.1–TC-T7.5, TC-T7.22 |
| FR8 | S7 | T7 | TC-T7.6–TC-T7.12 |
| FR9 | S8 | T8 | TC-T8.1–TC-T8.4 |
| FR10 | S7 | T7 | TC-T7.13–TC-T7.15 |
| FR11 | S2, S6, S8, S11, S15, S16 | T2, T6, T8, T11, T15, T16 | TC-T2.1, TC-T2.2, TC-T6.19, TC-T8.5–TC-T8.10, TC-T8.14, TC-T11.7, TC-T15.4, TC-T16.3 |
| FR12 | S10, S11 | T10, T11 | TC-T10.1–TC-T10.2, TC-T11.11 |
| FR13 | S10 | T10 | TC-T10.3–TC-T10.6 |
| FR14 | S10, S11 | T10, T11 | TC-T10.7–TC-T10.10, TC-T11.10, TC-T11.15 |
| FR15 | S11 | T11 | TC-T11.1–TC-T11.2, TC-T11.5, TC-T11.16, TC-T11.17, TC-T11.20 |
| FR16 | S12, S17 | T12, T17 | TC-T12.1–TC-T12.3, TC-T17.1–TC-T17.3 |
| FR17 | S11 | T11 | TC-T11.3–TC-T11.4, TC-T11.8, TC-T11.9 |
| FR18 | S13 | T13 | TC-T13.1–TC-T13.4, TC-T13.7, TC-T13.10, TC-T13.12 |
| FR19 | S4, S6, S7, S12 | T4, T6, T7, T12 | TC-T4.5, TC-T6.13, TC-T7.16, TC-T12.7, TC-T12.8 |
| FR20 | S3, S4 | T3, T4 | TC-T3.1–TC-T3.3, TC-T4.3–TC-T4.4, TC-T4.8 |
| FR21 | S14 | T14 | TC-T14.1–TC-T14.3 |
| FR22 | S14 | T14 | TC-T14.4–TC-T14.6 |
| FR23 | S15 | T15 | TC-T15.1–TC-T15.2 |
| FR24 | S18 | T18 | TC-T18.1–TC-T18.3, TC-T18.6 |
| FR25 | S19 | T19 | TC-T19.1–TC-T19.4 |
| FR26 | S1, S16, S23 | T1, T16, T23 | TC-T1.1, TC-T1.2, TC-T16.5, TC-T23.9 |
| FR27 | S22, S24 | T22, T24 | TC-T22.1–TC-T22.2, TC-T22.5, TC-T22.6, TC-T24.1–TC-T24.6 |
| FR28 | S9 | T9 | TC-T9.1–TC-T9.3 |
| FR29 | S12 | T12 | TC-T12.4–TC-T12.5 |
| FR30 | S26, S7 | T26, T7 | TC-T26.1, TC-T26.2, TC-T26.6, TC-T7.24 |
| FR31 | S10 | T10 | TC-T10.12–TC-T10.14 |
| FR32 | S27 | T27 | TC-T27.1–TC-T27.4, TC-T27.7, TC-T27.10, TC-T27.15, TC-T27.16 |
| FR33 | S27 | T27 | TC-T27.5, TC-T27.9 |
| FR34 | S27 | T27 | TC-T27.6, TC-T27.9, TC-T27.11 |
| FR35 | S27 | T27 | TC-T27.12, TC-T27.13 |
| NFR1 | S26, S23 | T26, T23 | TC-T26.7, TC-T26.8, TC-T23.2, TC-T23.7 |
| NFR2 | S1, S23 | T1, T23 | TC-T1.1, TC-T23.3 |
| NFR3 | S23 | T23 | TC-T23.1, TC-T23.7 |
| NFR4 | S23 | T23 | TC-T23.1 |
| NFR5 | S21 | T21 | TC-T21.1, TC-T21.3 |
| NFR6 | S21 | T21 | TC-T21.2 |
| NFR7 | S25, S26, S11, S12, S14, S23 | T25, T26, T11, T12, T14, T23 | TC-T11.14, TC-T11.19, TC-T12.9, TC-T14.11, TC-T25.18, TC-T26.6, TC-T23.4, TC-T23.5, TC-T23.6 |
| BR1 | S4 | T4 | TC-T4.2, TC-T4.6 |
| BR2 | S3, S4 | T3, T4 | TC-T3.1, TC-T4.1 |
| BR3 | S3, S10, S21 | T3, T10, T21 | TC-T3.1, TC-T10.1, TC-T10.2, TC-T10.7, TC-T21.2 |
| BR4 | S3, S17 | T3, T17 | TC-T3.1, TC-T17.1–TC-T17.3 |
| BR5 | S5, S25 | T5, T25 | TC-T25.4–TC-T25.9, TC-T25.16, TC-T25.17 |
| BR6 | S6 | T6 | TC-T6.1, TC-T6.2, TC-T6.3, TC-T6.4, TC-T6.5, TC-T6.6, TC-T6.7, TC-T6.15, TC-T6.16, TC-T6.17 |
| BR7 | S6 | T6 | TC-T6.8, TC-T6.9 |
| BR8 | S7 | T7 | TC-T7.1, TC-T7.2, TC-T7.3, TC-T7.22 |
| BR9 | S7 | T7 | TC-T7.4, TC-T7.5 |
| BR10 | S7 | T7 | TC-T7.6, TC-T7.7, TC-T7.8, TC-T7.9, TC-T7.10, TC-T7.11, TC-T7.12 |
| BR11 | S7 | T7 | TC-T7.13, TC-T7.14, TC-T7.15 |
| BR12 | S8 | T8 | TC-T8.1, TC-T8.2, TC-T8.3, TC-T8.4, TC-T8.12 |
| BR13 | S8 | T8 | TC-T8.5, TC-T8.6, TC-T8.7, TC-T8.8, TC-T8.9, TC-T8.10 |
| BR14 | S10, S21 | T10, T21 | TC-T10.3, TC-T10.4, TC-T10.5, TC-T10.6, TC-T21.3 |
| BR15 | S7 | T7 | TC-T7.18, TC-T7.19 |
| BR16 | S13 | T13 | TC-T13.1–TC-T13.15 |
| BR17 | S14, S23 | T14, T23 | TC-T14.4, TC-T14.5, TC-T14.6, TC-T14.7, TC-T23.8 |
| BR18 | S7, S19 | T7, T19 | TC-T7.20, TC-T19.1–TC-T19.14 |
| BR19 | S5, S25 | T5, T25 | TC-T25.10 |
| BR20 | S26, S7 | T26, T7 | TC-T26.1, TC-T26.2, TC-T7.24 |

## Work breakdown

### S1 — Dựng khung game mở được trong trình duyệt

- **Covers:** FR26, NFR2, AC-FR26.1, AC-FR26.2
- **Kind:** chore
- **Depends on:** —
- **Files:** `package.json`, `tsconfig.json`, `src/core/tsconfig.json`, `vite.config.ts`, `playwright.config.ts`, `index.html`, `public/boot.js`, `src/main.ts`, `src/core/index.ts`, `src/ui/frame.css`, `tests/setup.ts`, `tests/e2e/layout.spec.ts`, `tests/e2e/boot.spec.ts`, `.gitignore`, `package-lock.json`, `.nvmrc`
- **Change:** Mở trang thấy khung 960x580 đúng bố cục, có màn tải và màn tải lỗi. Có đủ các lệnh `typecheck`, `test` (`vitest run`, bỏ qua `tests/e2e` và `tests/sim`), `test:sim`, `test:e2e`, `build`, và chế độ build `test` cho phép đặt hạt giống ngẫu nhiên. Mọi e2e tự trượt khi có lỗi console.
- **Tests:** viết trước: TC-T1.1–TC-T1.6 trong ticket T1
- **Run:** `npm run typecheck && npm run build && npm run test:e2e -- layout boot`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** S

### S2 — Vẽ mẫu Nam và Nữ trên cảnh hồ để chủ dự án duyệt

- **Covers:** FR11
- **Kind:** behavior
- **Depends on:** S1
- **Files:** `src/art/pieces.ts`, `src/art/pixelArt.ts`, `src/art/bakeCharacter.ts`, `src/art/scenes/ecoLake.ts`, `preview.html`, `tests/art/character.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Chủ dự án thấy 1 Nam, 1 Nữ ghép lớp trên cảnh Hồ Sinh Thái với các mặt thường, ngáp, vui, buồn, giật mình, mệt, rồi nói đạt hay cần sửa theo 4 điểm ở Q51. Đây là cổng chặn mọi ticket hình khác.
- **Tests:** viết trước: TC-T2.1–TC-T2.3 trong ticket T2
- **Run:** `npm test -- tests/art` rồi mở `preview.html`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** M

### S3 — Chốt hợp đồng của Game, bảng số và bản lưu

- **Covers:** FR20, BR2, BR3, BR4, AC-FR20.1
- **Kind:** contract
- **Depends on:** S1
- **Files:** `src/core/game.ts`, `src/core/types.ts`, `src/core/rng.ts`, `src/core/clock.ts`, `src/core/save.ts`, `src/core/data/*.ts`, `tests/core/data.test.ts`, `tests/core/save.test.ts`, `tests/sim/tables.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Các ticket sau cùng dùng một kiểu lệnh, sự kiện, `view()`, bảng số và bản lưu. Bảng số khớp SPEC từng con số.
- **Tests:** viết trước: TC-T3.1–TC-T3.4 trong ticket T3
- **Run:** `npm test -- core/data core/save && npm run test:sim`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S4 — Tạo nhân vật, lưu và mở lại đúng tiến độ

- **Covers:** FR1, FR19, FR20, BR1, BR2, AC-FR1.1, AC-FR1.2, AC-FR20.1, AC-FR20.2, AC-FR20.3, AC-FR19.1
- **Kind:** behavior
- **Depends on:** S3
- **Files:** `src/core/profile.ts`, `src/platform/saveStore.ts`, `src/ui/createProfile.ts`, `src/ui/notices.ts`, `src/core/game.ts`, `src/main.ts`, `tests/fixtures/*.json`, `tests/core/profile.test.ts`, `tests/platform/saveStore.test.ts`, `tests/e2e/start.spec.ts`, `tests/e2e/save.spec.ts`, `src/core/types.ts`, `src/core/save.ts`, `src/core/data/limits.ts`, `src/render/renderer.ts`, `index.html`, `public/favicon.svg`, `tests/e2e/ui.spec.ts`, `src/platform/autosave.ts`, `src/core/data/scenes.ts`, `src/ui/hud.css`, `src/art/canvas.ts`, `tests/setup.ts`, `ui-preview.html`
- **Change:** Người chơi tạo nhân vật, đứng ở phố, F5 vẫn còn nguyên. Bản lưu hỏng hoặc bị chặn thì được báo rõ và vẫn chơi được.
- **Tests:** viết trước: TC-T4.1–TC-T4.11 trong ticket T4
- **Run:** `npm test -- profile saveStore && npm run test:e2e -- start save`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S5 — Đi lại trong phố và vào 3 hồ qua cổng

- **Covers:** FR3, FR4, BR5, BR19, AC-FR3.1, AC-FR3.2, AC-FR3.3, AC-FR4.1, AC-FR4.2, AC-FR4.3, AC-FR4.4, AC-FR4.5
- **Kind:** behavior
- **Depends on:** S4
- **Files:** `src/core/world.ts`, `src/core/lakes.ts`, `src/core/game.ts`, `src/core/data/scenes.ts`, `src/render/renderer.ts`, `src/platform/input.ts`, `src/ui/gatePanel.ts`, `tests/core/world.test.ts`, `tests/core/lakes.test.ts`, `tests/e2e/travel.spec.ts`, `src/main.ts`, `src/art/scenes/ecoLake.ts`, `src/art/canvas.ts`, `tests/art/scenes.test.ts`, `tests/render/renderer.test.ts`, `src/core/index.ts`, `src/core/types.ts`
- **Change:** Click đâu nhân vật đi tới đó, qua cổng thì sang hồ, hồ có phí thì hiện bảng hỏi. Hồ Sinh Thái dùng cảnh đã duyệt, với tọa độ dời sang `scenes.ts`; phố và 2 hồ kia dùng hình tạm cho tới T16.
- **Tests:** viết trước: TC-T5.1–TC-T5.14 trong ticket T5
- **Run:** `npm test -- world lakes scenes renderer && npm run test:e2e -- travel`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** L

### S25 — Phố có bến xe, ba hồ ba sơ đồ

- **Covers:** FR3, FR4, BR5, BR19, AC-FR3.1, AC-FR3.2, AC-FR3.3, AC-FR4.1, AC-FR4.2, AC-FR4.3, AC-FR4.4, AC-FR4.5, AC-FR4.6, AC-FR4.7, AC-FR4.8, NFR7
- **Kind:** behavior
- **Depends on:** S5
- **Files:** `src/ui/panel.ts`, `tests/e2e/panels.spec.ts`, `tests/e2e/ui.spec.ts`, `.gitignore`, `src/core/data/scenes.ts`, `src/core/data/lakes.ts`, `src/core/world.ts`, `src/core/lakes.ts`, `src/core/game.ts`, `src/core/types.ts`, `src/render/renderer.ts`, `src/render/drawList.ts`, `src/art/bakeScene.ts`, `src/ui/gatePanel.ts`, `src/ui/routesPanel.ts`, `src/ui/preview.ts`, `src/ui/hud.css`, `src/main.ts`, `tests/core/world.test.ts`, `tests/core/lakes.test.ts`, `tests/core/data.test.ts`, `tests/core/profile.test.ts`, `tests/render/renderer.test.ts`, `tests/art/scenes.test.ts`, `tests/e2e/travel.spec.ts`, `tests/e2e/save.spec.ts`, `tests/e2e/start.spec.ts`
- **Change:** Người chơi ra bến xe ở phố, chọn một trong 3 hồ theo tên mới, đi lại đúng hình từng hồ và lên xe về phố. Hình tạm cho tới T16: các vùng của sơ đồ được tô màu đơn giản. Đổi tên hồ và sửa `data.test.ts` trước tiên, vì test này đang trượt từ khi SPEC đổi tên.
- **Tests:** viết trước: TC-T25.1–TC-T25.20 trong ticket T25
- **Run:** `npm test -- world lakes data profile renderer scenes && npm run test:e2e -- travel save start panels ui`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** L

### S16 — Đưa cảnh, nhân vật và HUD nét mịn vào game

- **Covers:** FR3, FR5, FR11, FR26, AC-FR3.4, AC-FR3.5, AC-FR26.1
- **Kind:** behavior
- **Depends on:** S25
- **Files:** `src/art/brush.ts`, `src/art/character.ts`, `src/art/looks.ts`, `src/art/bakeScene.ts`, `src/art/scenes/*.ts`, `src/art/canvas.ts`, `src/art/preview.ts`, `src/art/pieces.ts`, `src/art/pixelArt.ts`, `src/art/bakeCharacter.ts`, `src/render/renderer.ts`, `src/render/drawList.ts`, `src/render/gait.ts`, `src/ui/icons.ts`, `src/ui/fit.ts`, `src/ui/frame.css`, `src/ui/hud.css`, `src/ui/createProfile.ts`, `src/ui/preview.ts`, `src/main.ts`, `index.html`, `preview.html`, `vite.config.ts`, `tests/art/character.test.ts`, `tests/art/scenes.test.ts`, `tests/render/renderer.test.ts`, `tests/render/gait.test.ts`, `tests/e2e/art.spec.ts`, `tests/e2e/layout.spec.ts`, `tests/e2e/travel.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Phố, 3 hồ, 3 NPC, nhân vật Nam và Nữ, HUD, nút và bảng trong game theo phong cách nét mịn đã duyệt, phóng theo cửa sổ. Trời để ban ngày, đổi cảnh chưa có xe chạy cho tới T26. Hình pixel cũ được xóa.
- **Tests:** viết trước: TC-T16.1–TC-T16.8 trong ticket T16
- **Run:** `npm test -- tests/art tests/render && npm run test:e2e -- art layout travel start ui`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** L

### S26 — Trời theo giờ thật và chuyến xe buýt

- **Covers:** FR4, FR30, BR20, NFR1, NFR7, AC-FR30.1, AC-FR30.2, AC-FR4.7
- **Kind:** behavior
- **Depends on:** S16
- **Files:** `src/render/sky.ts`, `src/render/ride.ts`, `src/render/renderer.ts`, `src/art/scenes/*.ts`, `src/platform/input.ts`, `src/main.ts`, `src/proto/*.ts`, `modern-preview.html`, `tests/render/sky.test.ts`, `tests/render/ride.test.ts`, `tests/e2e/travel.spec.ts`, `tests/e2e/art.spec.ts`, `tests/e2e/performance.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Trời trong game đi theo giờ máy, xe buýt đón nhân vật khi đổi cảnh, và biết sớm máy yếu có chạy mượt không.
- **Tests:** viết trước: TC-T26.1–TC-T26.8 trong ticket T26
- **Run:** `npm test -- tests/render && npm run test:e2e -- travel art performance`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** M

### S6 — Quăng câu, chờ cá và giật cần

- **Covers:** FR5, FR6, FR19, BR6, BR7, AC-FR5.1, AC-FR5.2, AC-FR5.3, AC-FR5.4, AC-FR5.5, AC-FR5.6, AC-FR5.7, AC-FR5.8, AC-FR5.9, AC-FR6.1, AC-FR6.2, AC-FR6.3, AC-FR6.4, AC-FR6.5, AC-FR19.2
- **Kind:** behavior
- **Depends on:** S26
- **Files:** `src/core/fishing.ts`, `src/core/game.ts`, `src/ui/actionBar.ts`, `src/render/fishingLine.ts`, `tests/core/cast.test.ts`, `tests/e2e/fishing.spec.ts`, `tests/e2e/save.spec.ts`, `src/main.ts`, `src/core/world.ts`, `src/core/data/scenes.ts`, `src/art/character.ts`, `src/render/renderer.ts`
- **Change:** Đứng ở chỗ câu của hồ nào cũng bấm Space là mất mồi, chờ rồi thấy "!", giật kịp hoặc mất cá. Khi bị chặn thì biết lý do.
- **Tests:** viết trước: TC-T6.1–TC-T6.19 trong ticket T6
- **Run:** `npm test -- cast && npm run test:e2e -- fishing save`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S7 — Chơi QTE và nhận cá

- **Covers:** FR7, FR8, FR10, FR19, BR8, BR9, BR10, BR11, BR15, BR18, AC-FR7.1, AC-FR7.2, AC-FR7.3, AC-FR7.4, AC-FR7.5, AC-FR7.6, AC-FR8.1, AC-FR8.2, AC-FR8.3, AC-FR8.4, AC-FR8.5, AC-FR8.6, AC-FR8.7, AC-FR10.1, AC-FR10.2, AC-FR10.3, FR30, BR20, AC-FR30.3
- **Kind:** behavior
- **Depends on:** S6
- **Files:** `src/core/fishTable.ts`, `src/core/qte.ts`, `src/core/fishing.ts`, `src/core/game.ts`, `src/ui/qteBar.ts`, `src/ui/notices.ts`, `src/platform/input.ts`, `tests/core/fishTable.test.ts`, `tests/core/qte.test.ts`, `tests/core/turnResult.test.ts`, `tests/e2e/fishing.spec.ts`, `src/main.ts`, `tests/e2e/save.spec.ts`, `tests/e2e/performance.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `src/ui/hud.css`
- **Change:** Giật xong thấy chuỗi mũi tên kiểu Audition; thắng thì có cá đúng tỉ lệ, thua thì mất cá, mọi khoản trừ đúng theo hạng. Đây là lần đầu chơi trọn một lượt câu.
- **Tests:** viết trước: TC-T7.1–TC-T7.24 trong ticket T7
- **Run:** `npm test -- fishTable qte turnResult && npm run test:e2e -- fishing save performance`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** L

### S8 — Làm trễ phím khi đói/mệt và chọn đúng biểu cảm

- **Covers:** FR9, FR11, BR12, BR13, AC-FR9.1, AC-FR9.2, AC-FR9.3, AC-FR9.4, AC-FR11.1, AC-FR11.2, AC-FR11.3, AC-FR11.4, AC-FR11.5
- **Kind:** behavior
- **Depends on:** S7, S9
- **Files:** `src/art/character.ts`, `src/render/renderer.ts`, `tests/e2e/art.spec.ts`, `src/core/qte.ts`, `src/core/mood.ts`, `src/core/game.ts`, `src/art/bubble.ts`, `src/ui/qteBar.ts`, `tests/core/qte.test.ts`, `tests/core/mood.test.ts`, `src/platform/samples/play-normal.json`, `src/platform/samples/play-tired.json`, `src/main.ts`, `tests/e2e/fishing.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Khi đói hoặc mệt, phím lên/xuống chậm lại và người chơi thấy vì sao. Mỗi tình huống cho đúng một biểu cảm và bong bóng, được vẽ đủ mặt và dáng cho hai nhân vật mẫu để chơi thử M2 thấy đúng cảm xúc. Bản build test mở được hai bản lưu mẫu để chơi thử, đều có 50 mồi: bình thường (thể lực 100, độ no 100) và đói/mệt (thể lực 20, độ no 20).
- **Tests:** viết trước: TC-T8.1–TC-T8.14 trong ticket T8
- **Run:** `npm test -- qte mood && npm run test:e2e -- fishing art` rồi chủ dự án chơi thử
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** M

### S9 — Hiện HUD luôn đúng với trạng thái game

- **Covers:** FR28, AC-FR28.1, AC-FR28.2, AC-FR28.3
- **Kind:** behavior
- **Depends on:** S6
- **Files:** `src/ui/hud.ts`, `src/ui/hud.css`, `tests/e2e/hud.spec.ts`, `src/main.ts`, `src/ui/actionBar.ts`, `src/ui/dom.ts`, `src/ui/icons.ts`, `src/ui/panel.ts`
- **Change:** Người chơi luôn thấy Xu, thể lực, độ no, độ bền, mồi, giỏ cá và tên cảnh.
- **Tests:** viết trước: TC-T9.1–TC-T9.2 trong ticket T9
- **Run:** `npm run test:e2e -- hud`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** S

### S10 — Mua, sửa cần và lấy mồi ở Lão Ngư và Tiệm Câu

- **Covers:** FR12, FR13, FR14, BR3, BR14, AC-FR12.1, AC-FR12.2, AC-FR13.1, AC-FR13.2, AC-FR13.3, AC-FR13.4, AC-FR14.1, AC-FR14.2, AC-FR14.3, AC-FR14.4, FR31, AC-FR31.1, AC-FR31.2, AC-FR31.3
- **Kind:** behavior
- **Depends on:** S7
- **Files:** `src/core/economy.ts`, `src/core/game.ts`, `src/core/activities/shop.ts`, `src/ui/rodShop.ts`, `src/ui/screens.ts`, `src/ui/panel.ts`, `src/ui/panelHost.ts`, `tests/core/shop.test.ts`, `tests/e2e/shops.spec.ts`, `src/main.ts`, `src/core/types.ts`
- **Change:** Người chơi nâng cấp cần, sửa cần, mua và đổi mồi. Hết Xu vẫn có đường câu tiếp.
- **Tests:** viết trước: TC-T10.1–TC-T10.14 trong ticket T10
- **Run:** `npm test -- shop && npm run test:e2e -- shops`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S11 — Mua đồ ăn, dùng túi và ngồi nghỉ gốc cây

- **Covers:** FR15, FR17, FR11, FR12, FR14, AC-FR15.1, AC-FR15.2, AC-FR17.1, AC-FR17.2, AC-FR17.3, AC-FR17.4, AC-FR14.5
- **Kind:** behavior
- **Depends on:** S8, S10
- **Files:** `src/art/character.ts`, `src/render/renderer.ts`, `src/core/economy.ts`, `src/core/game.ts`, `src/core/rest.ts`, `src/core/activities/rest.ts`, `src/core/activities/shop.ts`, `src/ui/foodShop.ts`, `src/ui/inventory.ts`, `src/ui/screens.ts`, `src/ui/actionBar.ts`, `tests/e2e/rest.spec.ts`, `tests/core/food.test.ts`, `tests/core/rest.test.ts`, `tests/e2e/shops.spec.ts`, `src/main.ts`
- **Change:** Người chơi hồi thể lực và độ no bằng đồ ăn hoặc ngồi nghỉ miễn phí, và đổi cần, đổi mồi bằng Hành trang.
- **Tests:** viết trước: TC-T11.1–TC-T11.20 trong ticket T11
- **Run:** `npm test -- food rest && npm run test:e2e -- shops rest`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** L

### S12 — Bán cá ở Thương Lái và đi tới NPC bằng nút nhanh

- **Covers:** FR16, FR29, FR19, AC-FR16.1, AC-FR16.2, AC-FR16.3, AC-FR29.1, AC-FR29.2
- **Kind:** behavior
- **Depends on:** S11
- **Files:** `src/core/economy.ts`, `src/core/game.ts`, `src/ui/fishShop.ts`, `src/ui/hud.ts`, `tests/core/sell.test.ts`, `tests/e2e/shops.spec.ts`, `tests/core/persist.test.ts`, `src/main.ts`, `src/ui/actionBar.ts`
- **Change:** Người chơi đổi cá lấy Xu và tới 3 NPC chỉ bằng một nút trên HUD.
- **Tests:** viết trước: TC-T12.1–TC-T12.9 trong ticket T12
- **Run:** `npm test -- sell persist && npm run test:e2e -- shops`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S13 — Giao 3 nhiệm vụ mỗi ngày và tự thưởng

- **Covers:** FR18, BR16, AC-FR18.1, AC-FR18.2, AC-FR18.3, AC-FR18.4, AC-FR18.5, AC-FR18.6, AC-FR18.7
- **Kind:** behavior
- **Depends on:** S12
- **Files:** `src/core/quests.ts`, `src/core/game.ts`, `src/ui/questBoard.ts`, `tests/core/quests.test.ts`, `tests/e2e/quests.spec.ts`, `src/main.ts`, `src/ui/hud.ts`, `src/ui/actionBar.ts`, `src/ui/preview.ts`, `ui-preview.html`, `tests/e2e/ui.spec.ts`, `vite.config.ts`
- **Change:** Mỗi ngày người chơi có 3 việc mới và nhận Xu ngay khi xong. Đây là phần giao diện mẫu cuối cùng được nối, nên bỏ trang `ui-preview.html` và cho các kiểm tra trong `tests/e2e/ui.spec.ts` chạy trên game thật.
- **Tests:** viết trước: TC-T13.1–TC-T13.15 trong ticket T13
- **Run:** `npm test -- quests && npm run test:e2e -- quests ui`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S14 — Chơi lại từ đầu và chỉ một tab được chơi

- **Covers:** FR21, FR22, BR17, AC-FR21.1, AC-FR21.2, AC-FR21.3, AC-FR22.1, AC-FR22.2, AC-FR22.3
- **Kind:** behavior
- **Depends on:** S13
- **Files:** `src/core/reset.ts`, `src/core/game.ts`, `src/platform/saveStore.ts`, `src/ui/notices.ts`, `src/ui/settings.ts`, `tests/core/reset.test.ts`, `tests/platform/saveStore.test.ts`, `tests/e2e/tabs.spec.ts`, `tests/e2e/save.spec.ts`, `src/main.ts`
- **Change:** Người chơi làm lại từ đầu an toàn, và mở hai tab không làm hỏng tiến độ.
- **Tests:** viết trước: TC-T14.1–TC-T14.11 trong ticket T14
- **Run:** `npm test -- reset saveStore && npm run test:e2e -- tabs save`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S15 — Vẽ đủ nhân vật và cho đổi bộ đồ

- **Covers:** FR23, FR11, AC-FR23.1, AC-FR23.2
- **Kind:** behavior
- **Depends on:** S8, S26, S11
- **Files:** `src/art/preview.ts`, `tests/e2e/art.spec.ts`, `src/art/character.ts`, `src/art/looks.ts`, `src/ui/outfitPanel.ts`, `src/render/renderer.ts`, `src/core/profile.ts`, `src/core/game.ts`, `tests/art/character.test.ts`, `tests/e2e/start.spec.ts`, `src/main.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Thêm bộ đồ 2 và 3 cho Nam và Nữ, dùng được với mọi dáng và mặt đã có, theo phong cách đã duyệt ở Q82. Người chơi đổi đồ miễn phí.
- **Tests:** viết trước: TC-T15.1–TC-T15.5 trong ticket T15
- **Run:** `npm test -- tests/art && npm run test:e2e -- start art` rồi mở `preview.html`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** L

### S17 — Vẽ 16 loài cá và hiện trong kết quả, giỏ, cửa hàng

- **Covers:** BR4, FR16
- **Kind:** behavior
- **Depends on:** S8, S12, S26
- **Files:** `src/art/preview.ts`, `tests/e2e/art.spec.ts`, `src/art/fish.ts`, `src/ui/notices.ts`, `src/ui/inventory.ts`, `src/ui/fishShop.ts`, `tests/art/fish.test.ts`, `tests/e2e/shops.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Người chơi thấy đúng hình con cá vừa câu, trong giỏ và khi bán.
- **Tests:** viết trước: TC-T17.1–TC-T17.3 trong ticket T17
- **Run:** `npm test -- tests/art && npm run test:e2e -- shops art` rồi mở `preview.html`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** M

### S18 — Phát hiệu ứng âm thanh và nút tắt tiếng

- **Covers:** FR24, AC-FR24.1, AC-FR24.2, AC-FR24.3
- **Kind:** behavior
- **Depends on:** S7, S9
- **Files:** `src/platform/audio.ts`, `src/ui/hud.ts`, `tests/platform/audio.test.ts`, `src/main.ts`, `src/core/game.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `src/ui/actionBar.ts`
- **Change:** Mỗi sự kiện khi câu có một tiếng ngắn; tắt tiếng được và game nhớ lựa chọn.
- **Tests:** viết trước: TC-T18.1–TC-T18.6 trong ticket T18
- **Run:** `npm test -- audio` rồi nghe tay
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** S

### S19 — Ghi thống kê chơi, cho sao chép và báo lỗi rõ

- **Covers:** FR25, BR18, AC-FR25.1, AC-FR25.2, AC-FR25.3, AC-FR25.4
- **Kind:** observability
- **Depends on:** S7, S11
- **Files:** `src/core/telemetry.ts`, `src/core/game.ts`, `src/ui/statsPanel.ts`, `src/ui/crashScreen.ts`, `src/main.ts`, `tests/core/telemetry.test.ts`, `tests/e2e/stats.spec.ts`, `src/ui/hud.ts`, `src/core/types.ts`
- **Change:** Sau 14 ngày, chủ dự án đọc được số phiên, phút và ngày chơi do bạn bè gửi. Khi game lỗi, người chơi thấy màn báo lỗi có phiên bản để chụp gửi lại.
- **Tests:** viết trước: TC-T19.1–TC-T19.14 trong ticket T19
- **Run:** `npm test -- telemetry && npm run test:e2e -- stats`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** M

### S20 — Hướng dẫn người chơi mới

- **Covers:** FR2, AC-FR2.1, AC-FR2.2
- **Kind:** behavior
- **Depends on:** S7, S11
- **Files:** `src/ui/guide.ts`, `tests/e2e/start.spec.ts`, `src/main.ts`, `src/core/game.ts`, `src/ui/hud.ts`
- **Change:** Người chơi mới biết ra bến xe đi Hồ Sinh Thái, câu, bán và nghỉ; ai biết rồi thì bỏ qua.
- **Tests:** viết trước: TC-T20.1–TC-T20.2 trong ticket T20
- **Run:** `npm run test:e2e -- start`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** S

### S21 — Mô phỏng để chắc không kẹt cứng và kinh tế đúng độ dài

- **Covers:** NFR5, NFR6, BR3, BR14
- **Kind:** chore
- **Depends on:** S10, S11, S13
- **Files:** `tests/sim/player.ts`, `tests/sim/economy.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Change:** Biết sớm nếu bảng giá làm game quá ngắn, quá dài hoặc làm người chơi kẹt.
- **Tests:** viết trước: TC-T21.1–TC-T21.4 trong ticket T21
- **Run:** `npm run test:sim`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** M

### S22 — Chặn mọi file sau mật khẩu chung

- **Covers:** FR27, AC-FR27.1, AC-FR27.2, AC-FR27.3
- **Kind:** contract
- **Depends on:** S1
- **Files:** `functions/_middleware.js`, `tests/functions/middleware.test.ts`, `scripts/serve-with-middleware.mjs`, `tests/functions/serve.test.ts`
- **Change:** Người không có mật khẩu không tải được gì, và mọi trang đều kèm header bảo mật.
- **Tests:** viết trước: TC-T22.1–TC-T22.6 trong ticket T22
- **Run:** `npm test -- middleware serve`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** S

### S23 — Đạt mức tốc độ, trình duyệt và dễ dùng

- **Covers:** NFR1, NFR2, NFR3, NFR4, NFR7, BR17, FR26, AC-FR26.3
- **Kind:** chore
- **Depends on:** S14, S15, S26, S17, S18, S19, S20, S22
- **Files:** phần chậm hoặc lỗi trong `src/`, `tests/e2e/network.spec.ts`, `tests/e2e/performance.spec.ts`, `tests/e2e/keyboard.spec.ts`, `tests/ui/contrast.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `tests/e2e/save.spec.ts`, `playwright.config.ts`
- **Change:** Game mượt, tải nhanh, chơi được bằng bàn phím, chạy trên cả ba trình duyệt và không gửi gì ra ngoài. Ticket này được sửa `src/` để đạt ngưỡng.
- **Tests:** viết trước: TC-T23.1–TC-T23.9 trong ticket T23
- **Run:** `npm run test:e2e` (toàn bộ, Chromium và Firefox) và `npm test -- contrast`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code; phần thử tay được ghi kết quả vào file verify
- **Size:** M

### S27 — Hỏi lại khi mua bán, hình từng món và thêm sức sống cho cảnh

- **Covers:** FR3, FR5, FR15, FR25, FR32, FR33, FR34, FR35, AC-FR3.5, AC-FR5.10, AC-FR15.3, AC-FR15.4, AC-FR15.5, AC-FR25.5, AC-FR32.1, AC-FR32.2, AC-FR32.3, AC-FR32.4, AC-FR32.5, AC-FR32.6, AC-FR33.1, AC-FR33.2, AC-FR34.1, AC-FR34.2, AC-FR34.3, AC-FR34.4, AC-FR34.5, AC-FR35.1, AC-FR35.2, AC-FR35.3, AC-FR35.4
- **Kind:** behavior
- **Depends on:** S23
- **Files:** `src/ui/*.ts`, `src/ui/hud.css`, `src/art/**`, `src/render/drawList.ts`, `src/render/renderer.ts`, `src/core/data/scenes.ts`, `tests/**`
- **Change:** Mọi giao dịch đổi Xu đều được hỏi lại; mỗi món một hình; bỏ tên trên đầu NPC; phố có hai người đứng yên; hồ có hoa và biển ghi tên; xe buýt đỏ dâu tây; ăn uống có hiệu ứng nạp năng lượng.
- **Tests:** viết trước: TC-T27.1–TC-T27.8 và TC-T27.10–TC-T27.16 trong ticket T27; TC-T27.9 thử tay
- **Run:** `npm run typecheck && npm test && npm run test:e2e && npm run test:fps`
- **Expected:** exit 0; test mới phải trượt trước khi sửa code
- **Size:** L

### S24 — Đưa game lên Cloudflare và kiểm trên link thật

- **Covers:** FR27, AC-FR27.1, AC-FR27.2
- **Kind:** chore
- **Depends on:** S21, S22, S23, S27
- **Files:** `docs/release/cloudflare.md`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `docs/release/tin-nhan-nhom.md`
- **Change:** Có một link sẵn sàng gửi cho nhóm bạn. Cloudflare Pages nối với repo Git riêng tư của chủ dự án. Chủ dự án tự tạo repo và tài khoản, tự commit, push, đặt mật khẩu; agent chuẩn bị hướng dẫn từng bước và danh sách kiểm.
- **Tests:** thử tay: TC-T24.1–TC-T24.7 trong ticket T24
- **Run:** làm lần lượt các test case theo `docs/release/cloudflare.md`; so mã HTTP của `curl -s -o /dev/null -w "%{http_code}"` với 401
- **Expected:** mọi test case thử tay đạt, kết quả và ảnh chụp được ghi vào file verify
- **Size:** M

## Order & critical path

```mermaid
flowchart LR
  S1 --> S2
  S1 --> S3
  S3 --> S4
  S4 --> S5
  S5 --> S25
  S25 --> S16
  S16 --> S26
  S26 --> S6
  S6 --> S7
  S7 --> S8
  S9 --> S8
  S6 --> S9
  S7 --> S10
  S8 --> S11
  S10 --> S11
  S11 --> S12
  S12 --> S13
  S13 --> S14
  S26 --> S15
  S8 --> S15
  S26 --> S17
  S8 --> S17
  S12 --> S17
  S11 --> S15
  S11 --> S19
  S11 --> S20
  S7 --> S18
  S9 --> S18
  S7 --> S19
  S7 --> S20
  S10 --> S21
  S11 --> S21
  S13 --> S21
  S1 --> S22
  S14 --> S23
  S15 --> S23
  S26 --> S23
  S17 --> S23
  S18 --> S23
  S19 --> S23
  S20 --> S23
  S22 --> S23
  S21 --> S24
  S22 --> S24
  S23 --> S24
  S23 --> S27
  S27 --> S24
```

- Đường dài nhất: S1, S3, S4, S5, S25, S16, S26, S6, S7, S8, S11, S12, S13, S14, S23, S27, S24 (nhánh S9 hoặc S10 dài bằng nhau).
- S25, S16 và S26 đứng trước S6 vì chỗ câu và điểm phao rơi phụ thuộc sơ đồ từng hồ, và để chủ dự án thấy hình mới sớm. Ba bước này không chờ chơi thử QTE (Q82). S6 bắt đầu khi test tự động của S16 và S26 đạt, không chờ chủ dự án duyệt hình trong game; chỉ việc xóa trang mẫu phải chờ. S15 và S17 không chờ chơi thử QTE ở S8 (Q94), làm sau cùng trong các bước có hình. Lời "ổn" ở S8 chỉ chặn hai bước vẽ hình này. Khi phần code và test tự động của S8 đạt thì S11 và các bước mua bán sau đó được làm tiếp, không phải chờ chơi thử (Q71).
- S3 chốt hợp đồng trước mọi hành vi để các bước sau không phải đổi kiểu dữ liệu.
- S21 làm ngay khi đủ kinh tế, trước khi vẽ xong hình, để còn kịp chỉnh giá.
- Cuối mọi ticket có code: `npm run typecheck && npm test` và e2e của chính ticket phải exit 0. Chạy toàn bộ e2e trên Chromium và Firefox ở cuối T26, M2 (T8), M3 (T14 và T21), T20 và M4.
- Mặc định làm lần lượt. Mọi lệnh mới đều sửa `src/core/game.ts`, nên chỉ S2, S21 và S22 là làm song song được với ticket luật. S17 sửa chung `notices.ts` và các bảng cửa hàng nên cũng làm lần lượt.

## Environments & prerequisites

- **Local:** Node 22, npm 10, Chromium và Firefox của Playwright. Không cần dịch vụ nào khác.
- **Test data / accounts:** bản lưu mẫu trong `tests/fixtures`; ngẫu nhiên và đồng hồ giả.
- **Access / secrets needed:** tài khoản Cloudflare và `SITE_PASSWORD` do chủ dự án giữ, chỉ cần ở S24. Agent không cần và không hỏi mật khẩu.
- **Deploy:** Cloudflare Pages nối với một repo Git riêng tư. Repo công khai sẽ làm lộ toàn bộ code game, tức là bỏ qua mật khẩu. Nhánh production là `main`, lệnh build `npm run build`, thư mục output `dist`, thư mục `functions` ở gốc repo. Không dùng kéo thả trong trang quản trị vì cách đó không chạy `functions`.
- **Trước S24:** chủ dự án tạo remote riêng tư, tự commit và push. Repo đang ở nhánh `dev`; `docs/release/cloudflare.md` ghi đúng lệnh tạo `main` từ `dev` và cách đưa mỗi bản phát hành sang `main` để chủ dự án tự chạy.
- **Trước S25:** chủ dự án commit T4, T5, trang mẫu và ảnh `hd-v3-*.png`.
- **Cuối S26:** chủ dự án có sẵn một laptop 4 nhân, 8 GB RAM; mở bản build test qua mạng nội bộ bằng `vite preview --host` hoặc chép thư mục `dist-test`.
- **Trước S23:** chủ dự án chuẩn bị Edge, bản liền trước của Chrome và Firefox. Máy hiện tại không có Edge.

## Definition of Done

- [ ] Mọi AC trong SPEC có test đạt, hoặc có mục thử tay ghi kết quả trong file verify
- [ ] `npm run typecheck`, `npm test`, `npm run test:sim`, `npm run test:e2e`, `npm run build` đều exit 0
- [ ] Chủ dự án đã duyệt phong cách ở trang mẫu (Q82), nhân vật đủ bộ (S15), 4 cảnh và HUD trong game (S16) và 16 cá (S17)
- [ ] Chủ dự án đã chơi thử ở S8 và S21, nghe đủ 5 tiếng ở S18; mọi kết quả thử tay nằm trong file verify
- [ ] Có tin nhắn mẫu gửi nhóm, ghi cách sao chép thống kê sau 14 ngày
- [ ] Link thật trả 401 khi không có mật khẩu, cho cả trang và file JS
- [ ] Agent không tự commit hay push: cuối mỗi ticket đưa danh sách file, kết quả kiểm tra và commit message đề xuất để chủ dự án tự chạy

## Risks

Sensitive surface: auth (mật khẩu chung ở Cloudflare).

| Risk | Likelihood | Impact | Mitigation | Owner | Plan step |
|------|------------|--------|------------|-------|-----------|
| Hình vẽ bằng code không đủ đẹp | M | H | mẫu 4 cảnh và nhân vật đã duyệt ở trang mẫu; bộ đồ, cảnh, cá mỗi phần tối đa 3 vòng, rồi dùng hình được cung cấp hoặc asset có giấy phép | tuanhm | S2, S15, S16, S17 |
| Kinh tế quá ngắn hoặc quá dài khi chơi thật | M | H | mô phỏng trên đúng code; lệch ngưỡng thì chủ dự án quyết bảng giá | tuanhm | S21 |
| Người lạ vào được khi hết hạn mức hoặc qua bản deploy cũ | L | M | Fail closed, tắt preview, quy trình đổi mật khẩu, kiểm trên link thật, repo Git riêng tư | tuanhm | S22, S24 |
| CSP chặn nhầm file của game khi lên link thật | M | M | chạy bản build sau middleware ở máy cục bộ trước khi deploy | agent | S23 |
| Mất tiến độ người chơi do lỗi lưu hoặc đổi tên miền | L | H | test lưu và hai tab, giữ bản sao khi hỏng, không đổi tên miền sau khi gửi link | agent, tuanhm | S4, S14, S24 |
| Bản lưu không tương thích khi cập nhật sau khi gửi link | M | M | điền mặc định cho trường mới, test bản lưu cũ | agent | S3 |
| Game giật trên máy yếu vì nhân vật được vẽ lại mỗi khung | M | H | nền vẽ sẵn thành lớp; đo thử ở S26 và S7; chủ dự án đo trên laptop yếu ở cuối S26; giảm điểm ảnh thật nếu thiếu FPS; đo chính thức ở S23 | agent, tuanhm | S26, S7, S23 |
| Xóa trang mẫu rồi cần lấy lại | M | M | chủ dự án commit trang mẫu và ảnh `hd-v3-*.png` trước S25; chỉ xóa sau khi duyệt hình trong game | tuanhm | S25, S26 |
| Đổi sơ đồ làm nhân vật kẹt hoặc đi xuyên nước | M | M | duyệt mọi cặp điểm đứng và 16 điểm quanh Hồ Tròn trong test | agent | S25 |
| Cloudflare ngừng phục vụ | L | M | tiến độ vẫn còn trong trình duyệt; chờ dịch vụ trở lại | tuanhm | S24 |
| QTE quá khó với phím trễ và làm lại cả chuỗi | M | M | chủ dự án chơi thử ở M2 là điểm dừng bắt buộc, chơi thử lại ở M3 | tuanhm | S8, S21 |
| Rollback | L | M | Rollback trong trang quản trị Cloudflare Pages, hoặc deploy lại commit của lần phát hành trước | tuanhm | S24 |
| Một nút có phí bỏ sót bước hỏi lại | M | H | mọi nút đổi Xu đi qua `tradeButton`; TC-T27.1 duyệt từng lệnh có phí | agent | S27 |
| Đổi cảnh làm phao đè lên hình hoặc giảm FPS | M | M | TC-T27.8 duyệt mọi chỗ câu; hoa vẽ sẵn; chạy lại `test:fps` | agent | S27 |

## Won't do

- Bộ nạp PNG: chỉ viết khi một đợt hình không đạt sau 3 vòng hoặc có người cung cấp PNG.
- Sổ sưu tập, cấp độ, nhạc nền, mobile, Safari: xem lại nếu đạt 10 người chơi theo chỉ số thành công.
- Gửi số liệu tự động: xem lại nếu bạn bè không chịu gửi thống kê.

## Open questions

| Question | Blocks | Owner |
|----------|--------|-------|
| none | — | — |

## Approval

- **Approved by:** tuanhm
- **Date:** 2026-12-22
- **Notes:** duyệt bản trước Q82; bản có S25, S16 và S26 chờ duyệt; bản theo Q82–Q90: "duyệt SPEC, DESIGN, PLAN và ADR 0004, làm T26 đi" (2026-12-22); S27 theo yêu cầu trực tiếp của tuanhm ngày 2026-12-23 (Q95–Q97), cách làm do agent quyết theo Q94
