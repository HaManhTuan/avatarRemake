# Tickets: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **Template:** v2
- **Plan:** `artifacts/plans/avatar-fishing-mvp.md`
- **SPEC:** `artifacts/specs/avatar-fishing-mvp.md`

## Dependency graph

```mermaid
flowchart LR
  T1 --> T2
  T1 --> T3
  T3 --> T4
  T4 --> T5
  T5 --> T6
  T6 --> T7
  T7 --> T8
  T9 --> T8
  T6 --> T9
  T7 --> T10
  T8 --> T11
  T10 --> T11
  T11 --> T12
  T12 --> T13
  T13 --> T14
  T2 --> T15
  T8 --> T15
  T2 --> T16
  T5 --> T16
  T8 --> T16
  T2 --> T17
  T8 --> T17
  T12 --> T17
  T7 --> T18
  T9 --> T18
  T7 --> T19
  T7 --> T20
  T10 --> T21
  T11 --> T21
  T13 --> T21
  T1 --> T22
  T14 --> T23
  T15 --> T23
  T16 --> T23
  T17 --> T23
  T18 --> T23
  T19 --> T23
  T20 --> T23
  T22 --> T23
  T21 --> T24
  T22 --> T24
  T23 --> T24
```

## Ready frontier

Tickets whose **Blocked by** are all done:

- T4, T22

## Tickets

Giao diện mẫu trong `src/ui` đã được duyệt. T4, T6, T7, T9, T10, T13 nối phần đó vào Game, không làm lại; test phải trượt trước là test của phần nối và luật. Ngưỡng và giới hạn lấy từ core, không khai báo trong UI.

Cuối mọi ticket có code: `npm run typecheck && npm test` và e2e của chính ticket phải exit 0. Chạy toàn bộ e2e trên Chromium và Firefox ở cuối M2 (T8), M3 (T14 và T21), T20 và M4. Không làm T15 và T16 cùng lúc vì cùng sửa `renderer.ts`.

### T1 — Dựng khung game mở được trong trình duyệt

- **Kind:** chore
- **Priority:** Must
- **Size:** S
- **Covers:** FR26, NFR2, AC-FR26.1, AC-FR26.2
- **Goal:** Mở trang thấy khung 960x580 đúng bố cục, có màn tải và màn tải lỗi. Có đủ các lệnh `typecheck`, `test` (`vitest run`, bỏ qua `tests/e2e` và `tests/sim`), `test:sim`, `test:e2e`, `build`, và chế độ build `test` cho phép đặt hạt giống ngẫu nhiên. Mọi e2e tự trượt khi có lỗi console.
- **Acceptance criteria:**
  - SPEC: AC-FR26.1, AC-FR26.2
  - và các test case riêng của ticket: TC-T1.3–TC-T1.6
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T1.1 | positive | AC-FR26.1: cửa sổ 1366x768; mở game | khung đúng 960x580, ở giữa, không có thanh cuộn | e2e |
  | TC-T1.2 | negative | AC-FR26.2: cửa sổ nhỏ hơn 960x580; mở game | khung không co lại, không vỡ; được phép cuộn | e2e |
  | TC-T1.3 | negative | chặn tải bundle chính | màn tải lỗi có nút "Thử lại" | e2e |
  | TC-T1.4 | negative | tìm cổng đặt hạt giống trong bản build thật | không có | e2e |
  | TC-T1.5 | negative | import `document` trong `src/core` | `npm run typecheck` báo lỗi | typecheck |
  | TC-T1.6 | negative | `git status` sau khi cài, build và chạy e2e | không thấy `node_modules`, `dist` hay kết quả Playwright; `.nvmrc` ghi Node 22 | manual |

- **Out of scope:** luật game, hình thật
- **Files:** `package.json`, `tsconfig.json`, `src/core/tsconfig.json`, `vite.config.ts`, `playwright.config.ts`, `index.html`, `public/boot.js`, `src/main.ts`, `src/core/index.ts`, `src/ui/frame.css`, `tests/setup.ts`, `tests/e2e/layout.spec.ts`, `tests/e2e/boot.spec.ts`, `.gitignore`, `package-lock.json`, `.nvmrc`
- **Verify:** `npm run typecheck && npm run build && npm run test:e2e -- layout boot`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** —
- **Blocks:** T2, T3, T22
- **Parallel?** no
- **Status:** done

### T2 — Vẽ mẫu Nam và Nữ trên cảnh hồ để chủ dự án duyệt

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR11
- **Goal:** Chủ dự án thấy 1 Nam, 1 Nữ ghép lớp trên cảnh Hồ Sinh Thái với các mặt thường, ngáp, vui, buồn, giật mình, mệt, rồi nói đạt hay cần sửa theo 4 điểm ở Q51. Đây là cổng chặn mọi ticket hình khác.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T2.1 | positive | ghép 2 nhân vật mẫu | mọi mảnh có hình, nằm trong khung 32x48, đúng thứ tự lớp | unit |
  | TC-T2.2 | positive | đổi mặt thường sang ngáp | chỉ mảnh mặt đổi, thân và áo giữ nguyên từng điểm ảnh | unit |
  | TC-T2.3 | manual | chủ dự án xem `preview.html` | ghi kết quả vào file verify: từng điểm trong 4 điểm, hoặc một lời duyệt chung; sau 3 vòng không đạt thì dừng và chuyển phương án dự phòng (Q35) | manual |

- **Out of scope:** 4 bộ đồ còn lại, dáng đi và ngồi, NPC, 3 cảnh khác, cá
- **Files:** `src/art/pieces.ts`, `src/art/pixelArt.ts`, `src/art/bakeCharacter.ts`, `src/art/scenes/ecoLake.ts`, `preview.html`, `tests/art/character.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Verify:** `npm test -- tests/art` rồi mở `preview.html`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T1
- **Blocks:** T15, T16, T17
- **Parallel?** yes
- **Status:** done

### T3 — Chốt hợp đồng của Game, bảng số và bản lưu

- **Kind:** contract
- **Priority:** Must
- **Size:** M
- **Covers:** FR20, BR2, BR3, BR4, AC-FR20.1
- **Goal:** Các ticket sau cùng dùng một kiểu lệnh, sự kiện, `view()`, bảng số và bản lưu. Bảng số khớp SPEC từng con số.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T3.1 | positive | so bảng số với các bảng trong SPEC | 5 cần, 4 mồi, 5 món ăn, 16 cá, 3 hồ khớp từng ô; mỗi hồ cộng đúng 100% | unit |
  | TC-T3.2 | positive | bản lưu v1 thiếu trường được thêm sau | đọc được với giá trị mặc định | unit |
  | TC-T3.3 | negative | Xu âm, giỏ 21 con, mã cần lạ, JSON lỗi | `parseSave` từ chối, không ném lỗi | unit |
  | TC-T3.4 | positive | mô phỏng nhanh chỉ dùng bảng số, cùng giả định và thứ tự mua ở TC-T21.2 | ghi trung vị vào file verify; ngoài 90–190 phút thì hỏi chủ dự án về bảng giá trước khi làm T10 | simulation |

- **Out of scope:** ghi vào localStorage, giao diện
- **Files:** `src/core/game.ts`, `src/core/types.ts`, `src/core/rng.ts`, `src/core/clock.ts`, `src/core/save.ts`, `src/core/data/*.ts`, `tests/core/data.test.ts`, `tests/core/save.test.ts`, `tests/sim/tables.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Verify:** `npm test -- core/data core/save && npm run test:sim`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T1
- **Blocks:** T4
- **Parallel?** no
- **Status:** done

### T4 — Tạo nhân vật, lưu và mở lại đúng tiến độ

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR1, FR19, FR20, BR1, BR2, AC-FR1.1, AC-FR1.2, AC-FR20.1, AC-FR20.2, AC-FR20.3, AC-FR19.1
- **Goal:** Người chơi tạo nhân vật, đứng ở làng, F5 vẫn còn nguyên. Bản lưu hỏng hoặc bị chặn thì được báo rõ và vẫn chơi được.
- **Acceptance criteria:**
  - SPEC: AC-FR1.1, AC-FR1.2, AC-FR20.1, AC-FR20.2, AC-FR20.3, AC-FR19.1
  - và các test case riêng của ticket: TC-T4.6–TC-T4.8
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T4.1 | positive | AC-FR1.1: chưa có bản lưu; nhập "Bờm_9x", chọn Nam, bộ đồ 1 rồi bấm Bắt đầu | vào làng với 500 Xu, Cần tre 30/30, 10 mồi cơm, 2 mồi trùn, thể lực 100, độ no 100 | unit, e2e |
  | TC-T4.2 | negative | AC-FR1.2: màn tạo nhân vật; nhập tên "A", tên 13 ký tự, hoặc "Bờm😀" | báo lỗi dưới ô nhập, không tạo bản lưu | unit, e2e |
  | TC-T4.3 | negative | AC-FR20.1: bản lưu là chuỗi JSON lỗi; mở game | báo dữ liệu hỏng, giữ bản sao ở key khác, mời chơi mới | unit, e2e |
  | TC-T4.4 | positive | AC-FR20.2: localStorage bị chặn; mở game | chơi được, có cảnh báo tiến độ không được lưu | unit, e2e |
  | TC-T4.5 | positive | AC-FR19.1: Hồ Hoàng Hôn, 320 Xu, 4 con trong giỏ, Cần trúc 41/60; F5 | mọi giá trị và cảnh giữ nguyên, không trả phí lại | e2e |
  | TC-T4.6 | edge | nhập tên "  Bờm  ", rồi nhập " A " | lưu là "Bờm"; " A " bị từ chối vì chỉ còn 1 ký tự | unit |
  | TC-T4.7 | negative | ẩn tab hoặc F5 ở màn tạo nhân vật lần đầu | không có bản lưu nào được ghi | e2e |
  | TC-T4.8 | negative | AC-FR20.3: localStorage báo hết chỗ khi đang chơi; ghi bản lưu sau khi Xu đổi (việc bán cá thật có ở T12) | báo không lưu được, Xu vẫn cộng, vẫn chơi tiếp | unit |

- **Out of scope:** hai tab, chơi lại từ đầu, F5 giữa lượt câu (T6, T7)
- **Files:** `src/core/profile.ts`, `src/platform/saveStore.ts`, `src/ui/createProfile.ts`, `src/ui/notices.ts`, `src/core/game.ts`, `src/main.ts`, `tests/fixtures/*.json`, `tests/core/profile.test.ts`, `tests/platform/saveStore.test.ts`, `tests/e2e/start.spec.ts`, `tests/e2e/save.spec.ts`
- **Verify:** `npm test -- profile saveStore && npm run test:e2e -- start save`; mọi test đạt, exit 0
- **Edge cases:** EC8
- **Blocked by:** T3
- **Blocks:** T5
- **Parallel?** no
- **Status:** todo

### T5 — Đi lại trong làng và vào 3 hồ qua cổng

- **Kind:** behavior
- **Priority:** Must
- **Size:** L
- **Covers:** FR3, FR4, BR5, BR19, AC-FR3.1, AC-FR3.2, AC-FR3.3, AC-FR4.1, AC-FR4.2, AC-FR4.3, AC-FR4.4, AC-FR4.5
- **Goal:** Click đâu nhân vật đi tới đó, qua cổng thì sang hồ, hồ có phí thì hiện bảng hỏi. Hồ Sinh Thái dùng cảnh đã duyệt, với tọa độ dời sang `scenes.ts`; làng và 2 hồ kia dùng hình tạm cho tới T16.
- **Acceptance criteria:**
  - SPEC: AC-FR3.1, AC-FR3.2, AC-FR3.3, AC-FR4.1, AC-FR4.2, AC-FR4.3, AC-FR4.4, AC-FR4.5
  - và các test case riêng của ticket: TC-T5.9–TC-T5.13
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T5.1 | positive | AC-FR3.1: nhân vật ở cầu Hồ Sinh Thái; click Thương Lái | nhân vật đi bộ tới, cửa hàng chỉ mở khi đã tới | unit, e2e |
  | TC-T5.2 | edge | AC-FR3.2: nhân vật đang đi tới Lão Ngư; click xuống mặt đất chỗ khác | nhân vật đổi hướng, cửa hàng Lão Ngư không mở | unit, e2e |
  | TC-T5.3 | negative | AC-FR3.3: nhân vật ở bờ hồ; click giữa mặt nước | nhân vật đi tới điểm trên bờ gần nhất, không đi xuống nước | unit, e2e |
  | TC-T5.4 | positive | AC-FR4.1: ở làng, 500 Xu; vào cổng Hồ Hoàng Hôn, chọn trả 50 Xu | còn 450 Xu, sang Hồ Hoàng Hôn; về làng rồi vào lại thì bị hỏi phí tiếp | unit, e2e |
  | TC-T5.5 | positive | AC-FR4.2: ở làng, 600 Xu; chọn mở mãi 500 Xu | còn 100 Xu; các lần vào sau không hỏi phí | unit, e2e |
  | TC-T5.6 | negative | AC-FR4.3: ở làng, 30 Xu, chưa mở Hồ Hoàng Hôn; tới cổng Hồ Hoàng Hôn | báo còn thiếu 20 Xu, vẫn 30 Xu, vẫn ở làng | unit, e2e |
  | TC-T5.7 | negative | AC-FR4.4: 9.000 Xu, chỉ có Cần tre và Cần trúc; tới cổng Hồ Nguyệt Quang | báo cần Cần sắt trở lên, không trừ Xu, vẫn ở làng | unit, e2e |
  | TC-T5.8 | positive | AC-FR4.5: ở làng, 5.200 Xu, có Cần sắt; vào Hồ Nguyệt Quang trả 150 Xu; về làng rồi chọn mở mãi | còn 5.050 rồi còn 50 Xu; các lần vào sau không hỏi phí | unit, e2e |
  | TC-T5.9 | positive | vào làng; vào từng hồ; F5 khi đang ở giữa cầu của hồ | đứng giữa làng; đứng cạnh cổng về làng; đứng cạnh cổng về làng | unit |
  | TC-T5.10 | edge | duyệt mọi cặp điểm đứng trong 4 cảnh, gồm từ bờ trái sang bờ phải | luôn có đường đi, mọi điểm trên đường nằm trong vùng đi được; sang bờ kia thì đi tuyến ngắn hơn giữa cầu và lối trước ao; điểm đứng của NPC, cây, cổng nằm ngoài vùng câu | unit |
  | TC-T5.11 | negative | click mặt nước sát cầu | đi tới bờ gần nhất, không lên cầu | unit |
  | TC-T5.12 | positive | so hình cảnh Hồ Sinh Thái với `scenes.ts` | điểm đứng của NPC, cây, cổng, vùng câu, ao và cầu khớp hình đã duyệt; `ecoLake.ts` không còn tọa độ riêng cho các thứ này | unit |
  | TC-T5.13 | positive | vẽ hồ có nhân vật "Bờm_9x" đứng sau, rồi trước xe hàng rong | tên "Bờm_9x" và tên 3 NPC được vẽ; thứ tự vẽ theo y của chân | unit |

- **Out of scope:** hình thật của cảnh, nội dung cửa hàng
- **Files:** `src/core/world.ts`, `src/core/lakes.ts`, `src/core/game.ts`, `src/core/data/scenes.ts`, `src/render/renderer.ts`, `src/platform/input.ts`, `src/ui/gatePanel.ts`, `tests/core/world.test.ts`, `tests/core/lakes.test.ts`, `tests/e2e/travel.spec.ts`, `src/main.ts`, `src/art/scenes/ecoLake.ts`, `src/art/canvas.ts`, `tests/art/scenes.test.ts`, `tests/render/renderer.test.ts`, `src/core/index.ts`
- **Verify:** `npm test -- world lakes scenes renderer && npm run test:e2e -- travel`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T4
- **Blocks:** T6, T16
- **Parallel?** no
- **Status:** todo

### T6 — Quăng câu, chờ cá và giật cần

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR5, FR6, FR19, BR6, BR7, AC-FR5.1, AC-FR5.2, AC-FR5.3, AC-FR5.4, AC-FR5.5, AC-FR5.6, AC-FR5.7, AC-FR5.8, AC-FR5.9, AC-FR6.1, AC-FR6.2, AC-FR6.3, AC-FR6.4, AC-FR6.5, AC-FR19.2
- **Goal:** Đứng ở bờ ao hoặc trên cầu bấm Space thì mất mồi, chờ rồi thấy "!", giật kịp hoặc mất cá. Khi bị chặn thì biết lý do.
- **Acceptance criteria:**
  - SPEC: AC-FR5.1, AC-FR5.2, AC-FR5.3, AC-FR5.4, AC-FR5.5, AC-FR5.6, AC-FR5.7, AC-FR5.8, AC-FR5.9, AC-FR6.1, AC-FR6.2, AC-FR6.3, AC-FR6.4, AC-FR6.5, AC-FR19.2
  - và các test case riêng của ticket: TC-T6.14, TC-T6.17, TC-T6.18
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T6.1 | positive | AC-FR5.1: ở chỗ câu, đủ mọi điều kiện, 10 mồi cơm; bấm Space | bắt đầu chờ cá, còn 9 mồi cơm | unit, e2e |
  | TC-T6.2 | negative | AC-FR5.2: giỏ có 20 con; bấm Space | không quăng, mồi không đổi, báo giỏ đầy và chỉ tới Thương Lái | unit, e2e |
  | TC-T6.3 | negative | AC-FR5.3: cần đang dùng có độ bền 0; bấm Space | không quăng, báo sửa cần ở Lão Ngư | unit, e2e |
  | TC-T6.4 | negative | AC-FR5.4: thể lực 0, độ no 50; bấm Space | không quăng, báo ăn uống hoặc ngồi nghỉ | unit, e2e |
  | TC-T6.5 | edge | AC-FR5.5: thể lực 50, độ no 0; bấm Space | vẫn quăng được | unit, e2e |
  | TC-T6.6 | negative | AC-FR5.6: nhân vật đứng cạnh Lão Ngư; nhìn nút Quăng câu | nút mờ, có gợi ý ra bờ ao hoặc lên cầu | unit, e2e |
  | TC-T6.7 | negative | AC-FR5.7: đang chọn mồi trùn, còn 0 mồi trùn, 5 mồi cơm; bấm Space | không quăng, không tự đổi mồi, báo chọn mồi khác hoặc mua thêm | unit, e2e |
  | TC-T6.8 | positive | AC-FR6.1: dùng mồi cơm; quăng 1.000 lần (test) | mọi thời gian chờ nằm trong 3.0–6.0 giây | unit |
  | TC-T6.9 | positive | AC-FR6.2: dùng Mồi VIP; quăng 1.000 lần (test) | mọi thời gian chờ nằm trong 1.65–3.30 giây | unit |
  | TC-T6.10 | negative | AC-FR6.3: cá đang cắn; không bấm gì trong 2.5 giây | cá chạy, -1 độ bền, -4 thể lực, -3 độ no, giỏ không đổi | unit |
  | TC-T6.11 | edge | AC-FR6.4: đang chờ cá; bấm Space trước khi cá cắn | không có gì xảy ra, không bị phạt | unit |
  | TC-T6.12 | negative | AC-FR6.5: đang chờ cá; sang tab khác, quay lại 60 giây sau | lượt đã kết thúc là lỡ giật | unit |
  | TC-T6.13 | negative | AC-FR19.2: 10 mồi, độ bền 30, vừa quăng câu; F5 khi đang chờ hoặc QTE | còn 9 mồi, độ bền 30, chỉ số không đổi, lượt câu bị hủy | e2e |
  | TC-T6.14 | edge | cá cắn, 2.6 giây sau gửi `hook` mà chưa gọi `tick` | lỡ giật, không vào QTE | unit |
  | TC-T6.15 | positive | AC-FR5.8: đủ mọi điều kiện, lần lượt đứng ở chỗ câu bờ trái, bờ phải và trên cầu; bấm Space | cả ba chỗ đều quăng được; ở bờ thì nhân vật quay mặt ra ao; phao luôn rơi xuống nước | unit, e2e |
  | TC-T6.16 | negative | AC-FR5.9: đứng ở bờ trái nhưng xa mép ao; nhìn nút Quăng câu, rồi bấm Space | nút mờ, có gợi ý ra bờ ao hoặc lên cầu; không quăng, mồi không đổi | unit, e2e |
  | TC-T6.17 | edge | duyệt mọi điểm của cả 3 chỗ câu, với từng hướng quay | phao luôn nằm trong ao và ngoài hình cầu; ở gần đầu cầu mà quay ra bờ thì nhân vật tự quay về giữa ao | unit |
  | TC-T6.18 | negative | bấm Space khi đang đi ngang cầu; bấm Space khi đang nghỉ | `rejected` với `moving`; `rejected` với `not_at_spot`; mồi không đổi | unit |

- **Out of scope:** chuỗi phím QTE: giật kịp thì tạm dừng ở trạng thái QTE; AC-FR19.2 ở đây kiểm bằng quăng câu thật rồi F5 khi đang chờ, phần F5 khi QTE ở T7
- **Files:** `src/core/fishing.ts`, `src/core/game.ts`, `src/ui/actionBar.ts`, `src/render/fishingLine.ts`, `tests/core/cast.test.ts`, `tests/e2e/fishing.spec.ts`, `tests/e2e/save.spec.ts`, `src/main.ts`, `src/core/world.ts`, `src/core/data/scenes.ts`
- **Verify:** `npm test -- cast && npm run test:e2e -- fishing save`; mọi test đạt, exit 0
- **Edge cases:** EC4, EC9, EC11
- **Blocked by:** T5
- **Blocks:** T7, T9
- **Parallel?** no
- **Status:** todo

### T7 — Chơi QTE và nhận cá

- **Kind:** behavior
- **Priority:** Must
- **Size:** L
- **Covers:** FR7, FR8, FR10, FR19, BR8, BR9, BR10, BR11, BR15, BR18, AC-FR7.1, AC-FR7.2, AC-FR7.3, AC-FR7.4, AC-FR7.5, AC-FR7.6, AC-FR8.1, AC-FR8.2, AC-FR8.3, AC-FR8.4, AC-FR8.5, AC-FR8.6, AC-FR8.7, AC-FR10.1, AC-FR10.2, AC-FR10.3
- **Goal:** Giật xong thấy chuỗi mũi tên kiểu Audition; thắng thì có cá đúng tỉ lệ, thua thì mất cá, mọi khoản trừ đúng theo hạng. Đây là lần đầu chơi trọn một lượt câu.
- **Acceptance criteria:**
  - SPEC: AC-FR7.1, AC-FR7.2, AC-FR7.3, AC-FR7.4, AC-FR7.5, AC-FR7.6, AC-FR8.1, AC-FR8.2, AC-FR8.3, AC-FR8.4, AC-FR8.5, AC-FR8.6, AC-FR8.7, AC-FR10.1, AC-FR10.2, AC-FR10.3
  - và các test case riêng của ticket: TC-T7.16–TC-T7.21, TC-T7.23
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T7.1 | positive | AC-FR7.1: Hồ Sinh Thái, Cần tre, mồi cơm; tính bảng tỉ lệ | Rác 5%, Thường 60%, Khá 30%, Hiếm 5% | unit |
  | TC-T7.2 | positive | AC-FR7.2: Hồ Hoàng Hôn, Cần VIP, Mồi VIP; tính bảng tỉ lệ | Hiếm 32%, VIP 8%, Rác 4%, Thường 24%, Khá 32% | unit |
  | TC-T7.3 | negative | AC-FR7.3: Hồ Sinh Thái, Cần VIP, Mồi VIP; tính bảng tỉ lệ | VIP vẫn 0%, Hiếm 8%, tổng đúng 100% | unit |
  | TC-T7.4 | positive | AC-FR7.4: Hồ Sinh Thái, Cần tre, mồi cơm; tính tỉ lệ từng loài | Lon nước 3,5%, Giày cũ 1,5%, Cá rô 42%, Cá chép 18%, Cá lóc 21%, Cá trê 9%, Cá mập con 5% | unit |
  | TC-T7.5 | positive | AC-FR7.5: Hồ Nguyệt Quang, Cần tre, mồi cơm (test); tính tỉ lệ hạng Khá | Cá trê 25,2%, Cá chim 12,6%, Cá lăng 4,2% | unit |
  | TC-T7.6 | positive | AC-FR8.1: Cá chép (4 phím, 4.8 giây), Cần tre; bấm đúng 4 phím trong 4.8 giây | thắng ngay, không cần bấm thêm | unit |
  | TC-T7.7 | negative | AC-FR8.2: chuỗi 4 phím, đã đúng 2 phím; bấm sai lần đầu | quay về phím 1, đồng hồ vẫn chạy, còn 2 lần sai | unit |
  | TC-T7.8 | negative | AC-FR8.3: đã sai 2 lần; bấm sai lần nữa | thua ngay | unit |
  | TC-T7.9 | negative | AC-FR8.4: chưa xong chuỗi; hết giờ | thua | unit |
  | TC-T7.10 | edge | AC-FR8.5: Cần trúc, Cá chép; bắt đầu QTE | thời gian là 6.0 giây (4.8 + 1.2) | unit |
  | TC-T7.11 | positive | AC-FR8.6: chuỗi ↑ ← ↓ →; bấm W, A, nút ↓ trên màn hình, D | thắng | unit |
  | TC-T7.12 | edge | AC-FR8.7: phím đang chờ là ↑; giữ phím ↑ trong 2 giây | chỉ tính 1 lần bấm | unit |
  | TC-T7.13 | positive | AC-FR10.1: Cần tre 30, thể lực 100, độ no 100; thắng Cá mập con | giỏ thêm 1 con, độ bền 28, thể lực 91, độ no 97 | unit |
  | TC-T7.14 | negative | AC-FR10.2: như trên; thua QTE với Cá mập con | giỏ không đổi, độ bền 28, thể lực 91, độ no 97 | unit |
  | TC-T7.15 | edge | AC-FR10.3: độ bền 1, thể lực 5, độ no 2; thắng Cá mập con | độ bền 0, thể lực 0, độ no 0, không âm | unit |
  | TC-T7.16 | negative | AC-FR19.2: quăng câu thật với 10 mồi, độ bền 30, giật được, F5 khi đang QTE | còn 9 mồi, độ bền 30, chỉ số không đổi, về trạng thái tự do | e2e |
  | TC-T7.17 | positive | từ một chỗ câu, chơi trọn một lượt bằng bàn phím, rồi một lượt bằng nút trên màn hình | cả hai lượt thắng, giỏ có 2 con | e2e |
  | TC-T7.18 | positive | câu được Cá rô 0.85 kg | thông báo tên, hạng, 0.85 kg, 42 Xu; giá lưu trong giỏ là 42 | e2e |
  | TC-T7.19 | edge | cân nặng nhỏ nhất và lớn nhất của Cá rô | giá 18 và 53 Xu | unit |
  | TC-T7.20 | positive | thắng 1 lượt cá 2.4 kg, thua 1 lượt | kỷ lục: đã câu 1, hụt 1, nặng nhất 2.4 kg | unit |
  | TC-T7.21 | positive | đo thử 60 giây câu cá bằng hình tạm | ghi số FPS vào file verify để so ở T23; chỉ báo số, chưa chặn ticket | e2e |
  | TC-T7.22 | positive | AC-FR7.6: cùng hồ, cần, mồi và cùng nguồn ngẫu nhiên; câu ở bờ trái, bờ phải và trên cầu | ba chỗ ra cùng một loài cá | unit |
  | TC-T7.23 | positive | vào QTE khi đứng ở bờ trái, bờ phải và giữa cầu | bảng QTE không che mặt, tên và bong bóng của nhân vật | e2e |

- **Out of scope:** phím trễ khi đói/mệt
- **Files:** `src/core/fishTable.ts`, `src/core/qte.ts`, `src/core/fishing.ts`, `src/core/game.ts`, `src/ui/qteBar.ts`, `src/ui/notices.ts`, `src/platform/input.ts`, `tests/core/fishTable.test.ts`, `tests/core/qte.test.ts`, `tests/core/turnResult.test.ts`, `tests/e2e/fishing.spec.ts`, `src/main.ts`, `tests/e2e/save.spec.ts`, `tests/e2e/performance.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `src/ui/hud.css`
- **Verify:** `npm test -- fishTable qte turnResult && npm run test:e2e -- fishing save performance`; mọi test đạt, exit 0
- **Edge cases:** EC3, EC10
- **Blocked by:** T6
- **Blocks:** T8, T10, T18, T19, T20
- **Parallel?** no
- **Status:** todo

### T8 — Làm trễ phím khi đói/mệt và chọn đúng biểu cảm

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR9, FR11, BR12, BR13, AC-FR9.1, AC-FR9.2, AC-FR9.3, AC-FR9.4, AC-FR11.1, AC-FR11.2, AC-FR11.3, AC-FR11.4, AC-FR11.5
- **Goal:** Khi đói hoặc mệt, phím lên/xuống chậm lại và người chơi thấy vì sao. Mỗi tình huống cho đúng một biểu cảm và bong bóng. Bản build test mở được hai bản lưu mẫu để chơi thử, đều có 50 mồi: bình thường (thể lực 100, độ no 100) và đói/mệt (thể lực 20, độ no 20).
- **Acceptance criteria:**
  - SPEC: AC-FR9.1, AC-FR9.2, AC-FR9.3, AC-FR9.4, AC-FR11.1, AC-FR11.2, AC-FR11.3, AC-FR11.4, AC-FR11.5
  - và các test case riêng của ticket: TC-T8.10–TC-T8.13
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T8.1 | positive | AC-FR9.1: thể lực 24; bấm ↑ đúng trong QTE | được ghi nhận sau 180–320 ms, có dòng cảnh báo | unit |
  | TC-T8.2 | edge | AC-FR9.2: độ no 24, chuỗi ↑ ←; bấm ↑ rồi ← cách nhau 50 ms | ghi nhận ↑ rồi mới tới ←, không tính sai | unit |
  | TC-T8.3 | negative | AC-FR9.3: thể lực 25 và độ no 25; bấm ↑ | không bị trễ | unit |
  | TC-T8.4 | negative | AC-FR9.4: thể lực 20, chỉ còn phím cuối ↑; bấm ↑ đúng khi còn 100 ms | thua, vì được ghi nhận sau khi hết giờ | unit |
  | TC-T8.5 | positive | AC-FR11.1: đang chờ cá, thể lực 80; chờ quá 2.5 giây | nhân vật ngáp, có bong bóng Zzz | unit |
  | TC-T8.6 | negative | AC-FR11.2: thể lực 20; cá cắn | hiện giật mình "!", không hiện mệt | unit |
  | TC-T8.7 | positive | AC-FR11.3: vừa có kết quả lượt câu; thắng, hoặc thua | vui, hoặc buồn, trong 1.5 giây rồi trở lại biểu cảm nền | unit |
  | TC-T8.8 | positive | AC-FR11.4: đứng yên trên cầu; thể lực 80 và độ no 80; chỉ độ no 20; chỉ thể lực 20; cả hai 20 | bình thường không có bong bóng; mệt/đói kèm 🍖; mệt/đói kèm 💧; mệt/đói kèm 🍖 | unit |
  | TC-T8.9 | positive | AC-FR11.5: ở bờ hồ, thể lực 20; ngồi gốc cây | hiện dáng ngồi nghỉ nhắm mắt, không hiện mệt/đói | unit |
  | TC-T8.10 | edge | thể lực 20 và đang đi bộ | dáng đi, mặt mệt, bong bóng 💧 | unit |
  | TC-T8.11 | manual | chủ dự án chơi thử mốc M2 trên bản build test: ít nhất 10 lượt với bản lưu mẫu "bình thường" và 10 lượt với bản lưu mẫu "đói/mệt" | ghi nhận xét và chữ "ổn" vào file verify; chưa ổn thì sửa QTE trước, không bắt đầu T15, T16, T17. T11 trở đi chỉ cần TC-T8.1–TC-T8.10 đạt, cùng TC-T8.12, TC-T8.13 đạt, không chờ case này | manual |
  | TC-T8.12 | positive | bản build test, thể lực 20, quăng câu và vào QTE | thấy đúng câu "Bạn đang đói/mệt – thao tác lên/xuống bị chậm!" và bong bóng 💧 | e2e |
  | TC-T8.13 | negative | mở bản build thật với tham số chọn bản lưu mẫu | không có tác dụng, vào game bình thường | e2e |

- **Out of scope:** hình đầy đủ của các dáng (T15); AC-FR11.5 kiểm hàm chọn biểu cảm với trạng thái nghỉ giả, kiểm thật ở T11
- **Files:** `src/core/qte.ts`, `src/core/mood.ts`, `src/core/game.ts`, `src/render/bubble.ts`, `src/ui/qteBar.ts`, `tests/core/qte.test.ts`, `tests/core/mood.test.ts`, `tests/fixtures/play-normal.json`, `tests/fixtures/play-tired.json`, `src/main.ts`, `tests/e2e/fishing.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Verify:** `npm test -- qte mood && npm run test:e2e -- fishing` rồi chủ dự án chơi thử; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T7, T9
- **Blocks:** T11, T15, T16, T17
- **Parallel?** no
- **Status:** todo

### T9 — Hiện HUD luôn đúng với trạng thái game

- **Kind:** behavior
- **Priority:** Must
- **Size:** S
- **Covers:** FR28, AC-FR28.1, AC-FR28.2
- **Goal:** Người chơi luôn thấy Xu, thể lực, độ no, độ bền, mồi, giỏ cá và tên cảnh.
- **Acceptance criteria:**
  - SPEC: AC-FR28.1, AC-FR28.2
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T9.1 | positive | AC-FR28.1: 500 Xu, 10 mồi cơm; quăng câu | HUD hiện 9 mồi ngay | e2e |
  | TC-T9.2 | negative | AC-FR28.2: thể lực 24; nhìn HUD | thanh thể lực đổi sang màu cảnh báo, giá trị không bao giờ dưới 0 hay trên 100 | e2e |

- **Out of scope:** nút nhanh NPC (T12), nút tắt tiếng (T18)
- **Files:** `src/ui/hud.ts`, `src/ui/hud.css`, `tests/e2e/hud.spec.ts`, `src/main.ts`, `src/ui/actionBar.ts`, `src/ui/dom.ts`, `src/ui/icons.ts`, `src/ui/panel.ts`
- **Verify:** `npm run test:e2e -- hud`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T6
- **Blocks:** T8, T18
- **Parallel?** no
- **Status:** todo

### T10 — Mua, sửa cần và lấy mồi ở Lão Ngư

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR12, FR13, FR14, BR3, BR14, AC-FR12.1, AC-FR12.2, AC-FR13.1, AC-FR13.2, AC-FR13.3, AC-FR13.4, AC-FR14.1, AC-FR14.2, AC-FR14.3, AC-FR14.4
- **Goal:** Người chơi nâng cấp cần, sửa cần, mua và đổi mồi. Hết Xu vẫn có đường câu tiếp.
- **Acceptance criteria:**
  - SPEC: AC-FR12.1, AC-FR12.2, AC-FR13.1, AC-FR13.2, AC-FR13.3, AC-FR13.4, AC-FR14.1, AC-FR14.2, AC-FR14.3, AC-FR14.4
  - và các test case riêng của ticket: TC-T10.11
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T10.1 | positive | AC-FR12.1: 600 Xu; mua Cần trúc rồi chọn dùng | còn 100 Xu, có Cần trúc 60/60 đang dùng | unit, e2e |
  | TC-T10.2 | negative | AC-FR12.2: 499 Xu; mở mục Cần trúc | nút mua mờ, ghi thiếu 1 Xu; cần đã có thì không mua lại được | unit, e2e |
  | TC-T10.3 | positive | AC-FR13.1: Cần trúc 10/60, 200 Xu; sửa hết | 60/60, còn 100 Xu | unit |
  | TC-T10.4 | edge | AC-FR13.2: Cần sắt 0/100, 50 Xu; sửa | sửa 12 điểm, còn 2 Xu | unit |
  | TC-T10.5 | positive | AC-FR13.3: Cần tre 0/30, 0 Xu; sửa miễn phí | Cần tre 10/30, vẫn 0 Xu | unit |
  | TC-T10.6 | negative | AC-FR13.4: Cần tre 0/30, 10 Xu; mở mục sửa | không có lựa chọn miễn phí, sửa 10 điểm tốn 10 Xu | unit |
  | TC-T10.7 | positive | AC-FR14.1: 200 Xu; mua gói Mồi VIP | còn 0 Xu, thêm 5 Mồi VIP | unit |
  | TC-T10.8 | positive | AC-FR14.2: mồi cơm 0; xin mồi cơm | có 5 mồi cơm, Xu không đổi | unit |
  | TC-T10.9 | negative | AC-FR14.3: mồi cơm 1; mở mục mồi | nút xin mồi cơm mờ | unit |
  | TC-T10.10 | positive | AC-FR14.4: có 10 mồi cơm, 2 mồi trùn; chọn mồi trùn rồi quăng câu | còn 1 mồi trùn, 10 mồi cơm | unit |
  | TC-T10.11 | negative | gửi `buyRod` khi không đứng cạnh Lão Ngư | `rejected` với `not_here`, Xu không đổi | unit |

- **Out of scope:** đồ ăn, bán cá
- **Files:** `src/core/economy.ts`, `src/core/game.ts`, `src/ui/rodShop.ts`, `src/ui/inventory.ts`, `tests/core/shop.test.ts`, `tests/e2e/shops.spec.ts`, `src/main.ts`
- **Verify:** `npm test -- shop && npm run test:e2e -- shops`; mọi test đạt, exit 0
- **Edge cases:** EC1
- **Blocked by:** T7
- **Blocks:** T11, T21
- **Parallel?** no
- **Status:** todo

### T11 — Mua đồ ăn, dùng túi và ngồi nghỉ gốc cây

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR15, FR17, FR11, AC-FR15.1, AC-FR15.2, AC-FR17.1, AC-FR17.2, AC-FR17.3
- **Goal:** Người chơi hồi thể lực và độ no bằng đồ ăn hoặc ngồi nghỉ miễn phí.
- **Acceptance criteria:**
  - SPEC: AC-FR15.1, AC-FR15.2, AC-FR17.1, AC-FR17.2, AC-FR17.3
  - và các test case riêng của ticket: TC-T11.5–TC-T11.7
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T11.1 | positive | AC-FR15.1: 100 Xu, thể lực 60, độ no 90; mua Trà sữa, dùng ngay | còn 15 Xu, thể lực 100, độ no 100 | unit, e2e |
  | TC-T11.2 | negative | AC-FR15.2: túi có 10 món; mua Nước lọc | chỉ có "Dùng ngay", túi vẫn 10 món | unit, e2e |
  | TC-T11.3 | positive | AC-FR17.1: thể lực 0, độ no 10; ngồi gốc cây 30 giây | thể lực 20, độ no 20 | unit |
  | TC-T11.4 | negative | AC-FR17.2: đang ngồi được 2 giây; đứng dậy đi chỗ khác | không hồi gì, trạng thái nghỉ kết thúc | unit |
  | TC-T11.5 | positive | túi có Bánh mì, đang ở làng | dùng được, túi bớt 1, chỉ số tăng tối đa 100 | unit |
  | TC-T11.6 | negative | đang chờ cá, dùng món trong túi | `rejected` với `busy` | unit |
  | TC-T11.7 | positive | AC-FR11.5 với nghỉ thật: thể lực 20, đi tới gốc cây | biểu cảm là ngồi nghỉ | unit |
  | TC-T11.8 | positive | AC-FR17.3: thể lực 0, độ no 10, đang ngồi gốc cây; mở Hành trang trong 30 giây rồi đóng | thể lực 20, độ no 20, vẫn đang ngồi | unit |

- **Out of scope:** cách hồi khác ngoài đồ ăn và gốc cây
- **Files:** `src/core/economy.ts`, `src/core/game.ts`, `src/core/rest.ts`, `src/ui/foodShop.ts`, `src/ui/inventory.ts`, `tests/core/food.test.ts`, `tests/core/rest.test.ts`, `tests/e2e/shops.spec.ts`, `src/main.ts`
- **Verify:** `npm test -- food rest && npm run test:e2e -- shops`; mọi test đạt, exit 0
- **Edge cases:** EC2
- **Blocked by:** T8, T10
- **Blocks:** T12, T21
- **Parallel?** no
- **Status:** todo

### T12 — Bán cá ở Thương Lái và đi tới NPC bằng nút nhanh

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR16, FR29, FR19, AC-FR16.1, AC-FR16.2, AC-FR16.3, AC-FR29.1, AC-FR29.2
- **Goal:** Người chơi đổi cá lấy Xu và tới 3 NPC chỉ bằng một nút trên HUD.
- **Acceptance criteria:**
  - SPEC: AC-FR16.1, AC-FR16.2, AC-FR16.3, AC-FR29.1, AC-FR29.2
  - và các test case riêng của ticket: TC-T12.6–TC-T12.8
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T12.1 | positive | AC-FR16.1: Cá rô 0.85 kg trong giỏ; bán | +42 Xu, giỏ bớt 1 con | unit, e2e |
  | TC-T12.2 | positive | AC-FR16.2: giỏ có 3 con giá 42, 60, 450; bán tất cả | +552 Xu, giỏ rỗng | unit, e2e |
  | TC-T12.3 | negative | AC-FR16.3: giỏ rỗng; mở Thương Lái | hiện "Giỏ chưa có cá", nút bán mờ, Xu không đổi | unit, e2e |
  | TC-T12.4 | positive | AC-FR29.1: trên cầu ở Hồ Sinh Thái; bấm nút Thương Lái | nhân vật đi tới Thương Lái, tới nơi mới mở cửa hàng | e2e |
  | TC-T12.5 | negative | AC-FR29.2: ở làng; nhìn 3 nút nhanh | cả 3 mờ, bấm không có tác dụng | e2e |
  | TC-T12.6 | negative | gửi `sellFish` với vị trí không có trong giỏ | `rejected`, Xu không đổi | unit |
  | TC-T12.7 | positive | AC-FR19.1 bằng thao tác thật: trả phí vào Hồ Hoàng Hôn, câu được cá, bán 1 con, mua 1 món đồ ăn, quay lại hồ rồi F5 | Xu, giỏ, túi, cần, chỉ số và cảnh giữ nguyên; không trả phí lần hai | e2e |
  | TC-T12.8 | negative | duyệt mọi lệnh trong hợp đồng của Game; mỗi lệnh phải được ghi rõ là có hay không đổi tiến độ | lệnh đổi tiến độ nào cũng yêu cầu lưu; lệnh chưa được ghi thì test trượt, nên ticket sau thêm lệnh phải bổ sung | unit |

- **Out of scope:** nâng cấp giá bán, thương lượng
- **Files:** `src/core/economy.ts`, `src/core/game.ts`, `src/ui/fishShop.ts`, `src/ui/hud.ts`, `tests/core/sell.test.ts`, `tests/e2e/shops.spec.ts`, `tests/core/persist.test.ts`, `src/main.ts`, `src/ui/actionBar.ts`
- **Verify:** `npm test -- sell persist && npm run test:e2e -- shops`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T11
- **Blocks:** T13, T17
- **Parallel?** no
- **Status:** todo

### T13 — Giao 3 nhiệm vụ mỗi ngày và tự thưởng

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR18, BR16, AC-FR18.1, AC-FR18.2, AC-FR18.3, AC-FR18.4, AC-FR18.5
- **Goal:** Mỗi ngày người chơi có 3 việc mới và nhận Xu ngay khi xong. Đây là phần giao diện mẫu cuối cùng được nối, nên bỏ trang `ui-preview.html` và cho các kiểm tra trong `tests/e2e/ui.spec.ts` chạy trên game thật.
- **Acceptance criteria:**
  - SPEC: AC-FR18.1, AC-FR18.2, AC-FR18.3, AC-FR18.4, AC-FR18.5
  - và các test case riêng của ticket: TC-T13.5–TC-T13.15
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T13.1 | positive | AC-FR18.1: nhiệm vụ "câu 10 con", đang 9/10; câu được 1 con | tự cộng 100 Xu, có thông báo | unit |
  | TC-T13.2 | positive | AC-FR18.2: đã xong 2 việc; xong việc thứ 3 | cộng 100 và thêm 200 Xu | unit |
  | TC-T13.3 | negative | AC-FR18.3: việc đang 9/10 lúc 23:59; qua 0 giờ | việc cũ bị bỏ, không thưởng, có 3 việc mới | unit |
  | TC-T13.4 | negative | AC-FR18.4: chưa mở mãi hồ trả phí nào; bốc việc "câu 5 con ở hồ chỉ định" 1.000 lần (test) | luôn là Hồ Sinh Thái | unit |
  | TC-T13.5 | positive | việc "3 con Khá": câu 2 Khá, 1 Thường, 1 Khá | xong đúng ở con Khá thứ 3 | unit |
  | TC-T13.6 | positive | việc "1 con Hiếm hoặc VIP": câu 1 VIP | xong | unit |
  | TC-T13.7 | positive | việc "bán được 500 Xu": bán 300 rồi 250 Xu | xong; tiền thưởng không được tính vào số Xu bán | unit |
  | TC-T13.8 | positive | việc "5 con ở Hồ Sinh Thái": câu 4 con ở đó, 1 con ở hồ khác | đang 4/5 | unit |
  | TC-T13.9 | positive | click bảng nhiệm vụ ở làng; bấm nút Nhiệm vụ trên HUD khi ở hồ | cả hai cách đều thấy 3 việc và tiến độ | e2e |
  | TC-T13.10 | edge | AC-FR18.5: việc cũ "câu 10 con" đang 9/10, quăng câu lúc 23:59; việc mới có "câu 10 con"; câu được cá lúc 0:00 | việc cũ không được thưởng; việc mới là 1/10 | unit |
  | TC-T13.11 | edge | thắng QTE nhưng có 1 lần sai phím | không tính vào việc "thắng 5 QTE không sai phím" | unit |
  | TC-T13.12 | negative | mở lại game cùng ngày | không bốc lại, không thưởng lần hai | unit |
  | TC-T13.13 | positive | việc "thắng 5 QTE không sai phím": thắng 5 lần liền không sai | xong đúng ở lần thứ 5 | unit |
  | TC-T13.14 | negative | bốc việc 1.000 ngày | 3 việc trong một ngày luôn khác nhau | unit |
  | TC-T13.15 | edge | việc "câu 10 con", đang 9/10; câu được Lon nước | xong, vì rác tính là 1 con | unit |

- **Out of scope:** loại việc khác ngoài 6 loại của BR16
- **Files:** `src/core/quests.ts`, `src/core/game.ts`, `src/ui/questBoard.ts`, `tests/core/quests.test.ts`, `tests/e2e/quests.spec.ts`, `src/main.ts`, `src/ui/hud.ts`, `src/ui/actionBar.ts`, `src/ui/preview.ts`, `ui-preview.html`, `tests/e2e/ui.spec.ts`, `vite.config.ts`
- **Verify:** `npm test -- quests && npm run test:e2e -- quests`; mọi test đạt, exit 0
- **Edge cases:** EC5, EC6
- **Blocked by:** T12
- **Blocks:** T14, T21
- **Parallel?** no
- **Status:** todo

### T14 — Chơi lại từ đầu và chỉ một tab được chơi

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** FR21, FR22, BR17, AC-FR21.1, AC-FR21.2, AC-FR21.3, AC-FR22.1, AC-FR22.2, AC-FR22.3
- **Goal:** Người chơi làm lại từ đầu an toàn, và mở hai tab không làm hỏng tiến độ.
- **Acceptance criteria:**
  - SPEC: AC-FR21.1, AC-FR21.2, AC-FR21.3, AC-FR22.1, AC-FR22.2, AC-FR22.3
  - và các test case riêng của ticket: TC-T14.7–TC-T14.8
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T14.1 | positive | AC-FR21.1: tab A đang chơi; mở tab B | tab B chơi được với bản lưu mới nhất | e2e |
  | TC-T14.2 | negative | AC-FR21.2: tab B đã mở sau tab A; click trong tab A | tab A hiện "Game đang mở ở tab khác", không ghi bản lưu | e2e |
  | TC-T14.3 | edge | AC-FR21.3: tab A đang QTE; mở tab B, sau đó đóng B và tải lại tab A | lượt ở A bị hủy, chỉ mất mồi; tab A chơi tiếp được | e2e |
  | TC-T14.4 | positive | AC-FR22.1: 9.000 Xu, đã nhận thưởng 1 việc hôm nay; chơi lại từ đầu và xác nhận | về màn tạo nhân vật, sau đó 500 Xu; việc đã thưởng vẫn đánh dấu xong; số phiên và ngày chơi giữ nguyên; kỷ lục về 0 | unit, e2e |
  | TC-T14.5 | negative | AC-FR22.2: bảng xác nhận đang mở; bấm "Thôi" | không có gì thay đổi | unit, e2e |
  | TC-T14.6 | edge | AC-FR22.3: việc trong ngày là câu 5 con ở Hồ Nguyệt Quang, đang 3/5; chơi lại từ đầu | việc đổi thành Hồ Sinh Thái, vẫn 3/5 | unit, e2e |
  | TC-T14.7 | negative | sau khi chơi lại, F5 ở màn tạo nhân vật | ván cũ không quay lại, phần giữ lại còn nguyên | e2e |
  | TC-T14.8 | negative | ghi phần giữ lại thất bại | bản lưu cũ không bị xóa, có báo lỗi | unit |

- **Out of scope:** xuất hoặc nhập file lưu; việc đếm phiên (T19): ở đây dùng bản lưu mẫu đã có sẵn thống kê
- **Files:** `src/core/reset.ts`, `src/core/game.ts`, `src/platform/saveStore.ts`, `src/ui/notices.ts`, `src/ui/settings.ts`, `tests/core/reset.test.ts`, `tests/platform/saveStore.test.ts`, `tests/e2e/tabs.spec.ts`, `tests/e2e/save.spec.ts`, `src/main.ts`
- **Verify:** `npm test -- reset saveStore && npm run test:e2e -- tabs save`; mọi test đạt, exit 0
- **Edge cases:** EC7
- **Blocked by:** T13
- **Blocks:** T23
- **Parallel?** no
- **Status:** todo

### T15 — Vẽ đủ nhân vật và cho đổi bộ đồ

- **Kind:** behavior
- **Priority:** Must
- **Size:** L
- **Covers:** FR23, FR11, AC-FR23.1, AC-FR23.2
- **Goal:** Đủ 6 bộ đồ, 7 dáng, 8 mặt theo phong cách đã duyệt ở T2. Người chơi đổi đồ miễn phí.
- **Acceptance criteria:**
  - SPEC: AC-FR23.1, AC-FR23.2
  - và các test case riêng của ticket: TC-T15.3–TC-T15.5
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T15.1 | positive | AC-FR23.1: Nam, bộ đồ 1; đổi sang Nữ, bộ đồ 2 | hình đổi ngay, Xu không đổi, F5 vẫn giữ | e2e |
  | TC-T15.2 | negative | AC-FR23.2: đang chờ cá; bấm vào nhân vật ở góc màn hình | không mở bảng đổi đồ | e2e |
  | TC-T15.3 | positive | tạo nhân vật Nữ, bộ đồ 2 rồi vào hồ | nhân vật trong game là Nữ, bộ đồ 2, có dáng đi và dáng cầm cần | e2e |
  | TC-T15.4 | positive | ghép 6 bộ đồ × 7 dáng × 8 mặt | không thiếu mảnh, không vượt khung | unit |
  | TC-T15.5 | manual | chủ dự án xem đủ bộ | Nam/Nữ và 6 bộ khác hẳn nhau, nhận ra biểu cảm trong 1 giây; sau 3 vòng không đạt thì chuyển phương án dự phòng (Q77) | manual |

- **Out of scope:** NPC, cảnh, cá
- **Files:** `src/art/pieces.ts`, `src/art/outfits/*.ts`, `src/ui/outfitPanel.ts`, `src/render/renderer.ts`, `src/core/profile.ts`, `src/core/game.ts`, `tests/art/character.test.ts`, `tests/e2e/start.spec.ts`, `src/main.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `src/art/bakeCharacter.ts`
- **Verify:** `npm test -- tests/art && npm run test:e2e -- start` rồi mở `preview.html`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T2, T8
- **Blocks:** T23
- **Parallel?** no
- **Status:** todo

### T16 — Vẽ 4 cảnh và 3 NPC

- **Kind:** behavior
- **Priority:** Must
- **Size:** L
- **Covers:** FR3, FR4
- **Goal:** Thay hình tạm bằng làng, 3 hồ và 3 NPC, theo phong cách đã duyệt ở T2.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T16.1 | positive | so điểm đứng của NPC, cây, cổng, vùng câu, cầu với sơ đồ cảnh | hình vẽ đúng tọa độ trong `scenes.ts` | unit |
  | TC-T16.2 | manual | chủ dự án xem 4 cảnh | nhận ra ngay đang ở cảnh nào; sau 3 vòng không đạt thì chuyển phương án dự phòng (Q77) | manual |

- **Out of scope:** hoạt ảnh ngoài mặt nước, lá rơi và đom đóm
- **Files:** `src/art/scenes/*.ts`, `src/art/npcs.ts`, `src/render/renderer.ts`, `tests/art/scenes.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Verify:** `npm test -- tests/art` rồi mở `preview.html`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T2, T5, T8
- **Blocks:** T23
- **Parallel?** yes
- **Status:** todo

### T17 — Vẽ 16 loài cá và hiện trong kết quả, giỏ, cửa hàng

- **Kind:** behavior
- **Priority:** Must
- **Size:** M
- **Covers:** BR4, FR16
- **Goal:** Người chơi thấy đúng hình con cá vừa câu, trong giỏ và khi bán.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T17.1 | positive | duyệt 16 loài trong bảng cá | mỗi loài có hình riêng, không trùng nhau | unit |
  | TC-T17.2 | positive | câu được Cá rô rồi mở Thương Lái | cùng một hình ở thông báo, Hành trang và cửa hàng | e2e |
  | TC-T17.3 | manual | chủ dự án xem 16 hình | phân biệt được các loài; sau 3 vòng không đạt thì chuyển phương án dự phòng (Q77) | manual |

- **Out of scope:** hoạt ảnh cá
- **Files:** `src/art/fish.ts`, `src/ui/notices.ts`, `src/ui/inventory.ts`, `src/ui/fishShop.ts`, `tests/art/fish.test.ts`, `tests/e2e/shops.spec.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Verify:** `npm test -- tests/art && npm run test:e2e -- shops` rồi mở `preview.html`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T2, T8, T12
- **Blocks:** T23
- **Parallel?** no
- **Status:** todo

### T18 — Phát hiệu ứng âm thanh và nút tắt tiếng

- **Kind:** behavior
- **Priority:** Must
- **Size:** S
- **Covers:** FR24, AC-FR24.1, AC-FR24.2, AC-FR24.3
- **Goal:** Mỗi sự kiện khi câu có một tiếng ngắn; tắt tiếng được và game nhớ lựa chọn.
- **Acceptance criteria:**
  - SPEC: AC-FR24.1, AC-FR24.2, AC-FR24.3
  - và các test case riêng của ticket: TC-T18.4–TC-T18.5
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T18.1 | positive | AC-FR24.1: âm thanh bật; cá cắn | nghe tiếng báo cùng lúc với "!" | unit |
  | TC-T18.2 | negative | AC-FR24.2: đã tắt âm thanh rồi F5; cá cắn | không có tiếng | unit |
  | TC-T18.3 | positive | AC-FR24.3: âm thanh bật; quăng câu, bấm phím QTE, trúng, hụt | mỗi việc có một tiếng riêng | unit |
  | TC-T18.4 | negative | trình duyệt không có Web Audio | chơi im lặng, không báo lỗi | unit |
  | TC-T18.5 | manual | nghe cả 5 tiếng trên loa máy | phân biệt được, không chói; ghi vào file verify | manual |

- **Out of scope:** nhạc nền
- **Files:** `src/platform/audio.ts`, `src/ui/hud.ts`, `tests/platform/audio.test.ts`, `src/main.ts`, `src/core/game.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `src/ui/actionBar.ts`
- **Verify:** `npm test -- audio` rồi nghe tay; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T7, T9
- **Blocks:** T23
- **Parallel?** no
- **Status:** todo

### T19 — Ghi thống kê chơi, cho sao chép và báo lỗi rõ

- **Kind:** observability
- **Priority:** Must
- **Size:** M
- **Covers:** FR25, BR18, AC-FR25.1, AC-FR25.2, AC-FR25.3, AC-FR25.4
- **Goal:** Sau 14 ngày, chủ dự án đọc được số phiên, phút và ngày chơi do bạn bè gửi. Khi game lỗi, người chơi thấy màn báo lỗi có phiên bản để chụp gửi lại.
- **Acceptance criteria:**
  - SPEC: AC-FR25.1, AC-FR25.2, AC-FR25.3, AC-FR25.4
  - và các test case riêng của ticket: TC-T19.5–TC-T19.14
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T19.1 | positive | AC-FR25.1: đã chơi 4 phiên, 72 phút, trong 3 ngày; sao chép thống kê | chữ có 4 phiên, trung bình 18 phút, 3 ngày | unit |
  | TC-T19.2 | negative | AC-FR25.2: mở game rồi không thao tác 30 phút; xem thống kê | thời gian treo máy không được cộng quá 2 phút | unit |
  | TC-T19.3 | edge | AC-FR25.3: đang ở phiên 1; F5 3 lần, hoặc đóng rồi mở lại sau 10 phút | vẫn là 1 phiên | unit |
  | TC-T19.4 | edge | AC-FR25.4: ngày chơi đầu tiên cách đây 20 ngày; sao chép thống kê | có riêng số liệu 14 ngày đầu và số liệu tổng | unit |
  | TC-T19.5 | positive | chơi liên tục 40 giây | thống kê được lưu ở giây 15 và 30 | unit |
  | TC-T19.6 | positive | chơi 10 giây rồi ẩn tab hoặc đóng trang | 10 giây đó đã được lưu | e2e |
  | TC-T19.7 | positive | mở màn thống kê sau 1 lượt thắng | thấy kỷ lục của ván đang chơi và phiên bản build | e2e |
  | TC-T19.8 | negative | tab ẩn 60 giây rồi hiện lại | 60 giây đó không được cộng | unit |
  | TC-T19.9 | negative | trình duyệt từ chối sao chép | hiện khung chữ đã bôi đen | e2e |
  | TC-T19.10 | negative | ném lỗi trong một hàm xử lý click | màn báo lỗi có phiên bản build, bản lưu còn nguyên | e2e |
  | TC-T19.11 | edge | không thao tác 29 phút rồi thao tác lại; không thao tác 31 phút rồi thao tác lại | 1 phiên; 2 phiên | unit |
  | TC-T19.12 | edge | phiên bắt đầu 23:50, chơi tới 0:20 | cả phiên thuộc về ngày bắt đầu | unit |
  | TC-T19.13 | negative | mở game cả ngày nhưng không quăng câu | ngày đó không tính là ngày chơi | unit |
  | TC-T19.14 | negative | ở màn tạo nhân vật 60 giây | thời gian đó không được cộng | unit |

- **Out of scope:** gửi số liệu tự động
- **Files:** `src/core/telemetry.ts`, `src/core/game.ts`, `src/ui/statsPanel.ts`, `src/ui/crashScreen.ts`, `src/main.ts`, `tests/core/telemetry.test.ts`, `tests/e2e/stats.spec.ts`, `src/ui/hud.ts`
- **Verify:** `npm test -- telemetry && npm run test:e2e -- stats`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T7
- **Blocks:** T23
- **Parallel?** no
- **Status:** todo

### T20 — Hướng dẫn người chơi mới

- **Kind:** behavior
- **Priority:** Must
- **Size:** S
- **Covers:** FR2, AC-FR2.1, AC-FR2.2
- **Goal:** Người chơi mới biết đi vào cổng Hồ Sinh Thái, câu, bán và nghỉ; ai biết rồi thì bỏ qua.
- **Acceptance criteria:**
  - SPEC: AC-FR2.1, AC-FR2.2
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T20.1 | positive | AC-FR2.1: vừa tạo nhân vật; xem hết các bảng | bảng cuối chỉ tới cổng Hồ Sinh Thái; tải lại không tự hiện lại | e2e |
  | TC-T20.2 | negative | AC-FR2.2: hướng dẫn đang mở; bấm "Bỏ qua" | đóng ngay, không có thưởng hay mất gì; nút "?" mở lại được | e2e |

- **Out of scope:** hướng dẫn tương tác từng bước
- **Files:** `src/ui/guide.ts`, `tests/e2e/start.spec.ts`, `src/main.ts`, `src/core/game.ts`, `src/ui/hud.ts`
- **Verify:** `npm run test:e2e -- start`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T7
- **Blocks:** T23
- **Parallel?** no
- **Status:** todo

### T21 — Mô phỏng để chắc không kẹt cứng và kinh tế đúng độ dài

- **Kind:** chore
- **Priority:** Must
- **Size:** M
- **Covers:** NFR5, NFR6, BR3, BR14
- **Goal:** Biết sớm nếu bảng giá làm game quá ngắn, quá dài hoặc làm người chơi kẹt.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T21.1 | positive | 1.000 ván, mỗi ván 500 lượt, chọn hành động hợp lệ ngẫu nhiên. Kẹt nghĩa là không quăng câu được dù đã thử: bán hết cá, xin mồi cơm, sửa cần kể cả miễn phí, đổi sang Cần tre, nghỉ 60 giây | 0 ván kẹt | simulation |
  | TC-T21.2 | positive | thắng 85%, 18 giây mỗi lượt; thắng 60%, 25 giây mỗi lượt. Cả hai: mồi cơm, luôn sửa cần, mua đồ ăn bù thể lực, có 500 Xu nhiệm vụ của 1 ngày, 1.500 ván, hạt giống cố định; mua theo thứ tự rẻ trước: Cần trúc, Hồ Hoàng Hôn, Cần sắt, Hồ Nguyệt Quang, Cần carbon, Cần VIP; luôn câu ở hồ tốt nhất đã mở mãi | trung vị nằm trong 90–190 phút | simulation |
  | TC-T21.3 | edge | bắt đầu với Cần tre 0/30, 0 Xu, 0 mồi, giỏ rỗng, thể lực 0 | câu lại được | simulation |
  | TC-T21.4 | manual | chủ dự án chơi thử mốc M3 trong 15 phút | ghi nhận xét về độ khó và tốc độ kiếm Xu vào file verify | manual |

- **Out of scope:** tự đổi bảng giá: lệch ngưỡng thì báo chủ dự án quyết
- **Files:** `tests/sim/player.ts`, `tests/sim/economy.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`
- **Verify:** `npm run test:sim`; mọi test đạt, exit 0
- **Edge cases:** EC1, EC2
- **Blocked by:** T10, T11, T13
- **Blocks:** T24
- **Parallel?** yes
- **Status:** todo

### T22 — Chặn mọi file sau mật khẩu chung

- **Kind:** contract
- **Priority:** Must
- **Size:** S
- **Covers:** FR27, AC-FR27.1, AC-FR27.2
- **Goal:** Người không có mật khẩu không tải được gì, và mọi trang đều kèm header bảo mật.
- **Acceptance criteria:**
  - SPEC: AC-FR27.1, AC-FR27.2
  - và các test case riêng của ticket: TC-T22.3–TC-T22.5
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T22.1 | positive | AC-FR27.1: có mật khẩu đúng; mở link và nhập | game tải | unit |
  | TC-T22.2 | negative | AC-FR27.2: không có hoặc sai mật khẩu; tải trang hoặc tải thẳng một file JS | bị từ chối, không nhận được nội dung | unit |
  | TC-T22.3 | negative | chưa đặt `SITE_PASSWORD` | 503 cho mọi đường dẫn | unit |
  | TC-T22.4 | positive | phản hồi 200 của trang và file JS | có CSP chỉ cho cùng tên miền, `X-Content-Type-Options`, `Referrer-Policy` | unit |
  | TC-T22.5 | positive | chạy `scripts/serve-with-middleware.mjs` trên bản build; gọi trang chủ không mật khẩu, rồi đúng mật khẩu thử | 401, rồi 200 | unit |

- **Out of scope:** cấu hình trên Cloudflare (T24)
- **Files:** `functions/_middleware.js`, `tests/functions/middleware.test.ts`, `scripts/serve-with-middleware.mjs`, `tests/functions/serve.test.ts`
- **Verify:** `npm test -- middleware serve`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T1
- **Blocks:** T23, T24
- **Parallel?** yes
- **Status:** todo

### T23 — Đạt mức tốc độ, trình duyệt và dễ dùng

- **Kind:** chore
- **Priority:** Must
- **Size:** M
- **Covers:** NFR1, NFR2, NFR3, NFR4, NFR7, BR17
- **Goal:** Game mượt, tải nhanh, chơi được bằng bàn phím, chạy trên cả ba trình duyệt và không gửi gì ra ngoài. Ticket này được sửa `src/` để đạt ngưỡng.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T23.1 | negative | bản build thật chạy sau middleware ở máy cục bộ, chơi 1 lượt câu, mở mọi bảng | 0 lỗi CSP, 0 lỗi console, 0 request tới tên miền khác | e2e |
  | TC-T23.2 | positive | câu cá 60 giây trên Chromium ở máy phát triển | trung bình từ 58 FPS, 95% khung dưới 20 ms | e2e |
  | TC-T23.3 | positive | mạng 10 Mbps, chưa có bộ nhớ đệm | chơi được trong 3 giây | e2e |
  | TC-T23.4 | positive | đứng ở chỗ câu, chỉ dùng bàn phím | chơi trọn 1 lượt câu | e2e |
  | TC-T23.5 | negative | click nút HUD rồi bấm Space; gõ tên có chữ W | nút không bị bấm lại; chữ W vào ô tên | e2e |
  | TC-T23.6 | positive | bảng màu chữ và nền | tương phản từ 4.5:1, chữ từ 12px | unit |
  | TC-T23.7 | manual | Edge, bản liền trước của Chrome và Firefox, laptop thật | chủ dự án tự thử theo danh sách kiểm: 0 lỗi console, chơi trọn 1 lượt; trên laptop 4 nhân, 8 GB RAM, card tích hợp: chơi 15 phút, và bật bộ đếm ở bản build test trong 60 giây câu cá, ghi FPS trung bình và phân vị 95 (ngưỡng: từ 58 FPS, dưới 20 ms) vào file verify | manual |
  | TC-T23.8 | positive | tắt tiếng, chơi 1 lượt, chơi lại từ đầu, tạo nhân vật mới | vẫn tắt tiếng, số phiên và ngày chơi giữ nguyên, hướng dẫn hiện lại | e2e |

- **Out of scope:** Safari, mobile
- **Files:** phần chậm hoặc lỗi trong `src/`, `tests/e2e/network.spec.ts`, `tests/e2e/performance.spec.ts`, `tests/e2e/keyboard.spec.ts`, `tests/ui/contrast.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `tests/e2e/save.spec.ts`, `playwright.config.ts`
- **Verify:** `npm run test:e2e` (toàn bộ, Chromium và Firefox) và `npm test -- contrast`; mọi test đạt, exit 0
- **Edge cases:** none
- **Blocked by:** T14, T15, T16, T17, T18, T19, T20, T22
- **Blocks:** T24
- **Parallel?** no
- **Status:** todo

### T24 — Đưa game lên Cloudflare và kiểm trên link thật

- **Kind:** chore
- **Priority:** Must
- **Size:** M
- **Covers:** FR27, AC-FR27.1, AC-FR27.2
- **Goal:** Có một link sẵn sàng gửi cho nhóm bạn. Cloudflare Pages nối với repo Git riêng tư của chủ dự án. Chủ dự án tự tạo repo và tài khoản, tự commit, push, đặt mật khẩu; agent chuẩn bị hướng dẫn từng bước và danh sách kiểm.
- **Acceptance criteria:**
  - mọi test case dưới đây đạt
- **Test cases:**

  | ID | Type | Given / input | Expected | Level |
  |----|------|---------------|----------|-------|
  | TC-T24.1 | negative | xem cấu hình trước khi mở link: repo, Runtime, preview | repo ở chế độ riêng tư; Fail closed ở production và preview; preview deployments đã tắt; có ảnh chụp | manual |
  | TC-T24.2 | negative | gọi trang chủ và một file JS, không mật khẩu | mã HTTP là 401 cho cả hai | manual |
  | TC-T24.3 | positive | nhập đúng mật khẩu trên trình duyệt | vào game, chơi được 15 phút, 0 lỗi console | manual |
  | TC-T24.4 | positive | phát hành bản thứ hai, rồi quay lại bản thứ nhất trong trang quản trị | game chạy, bản lưu vẫn đọc được, không mật khẩu vẫn bị 401 | manual |
  | TC-T24.5 | negative | đổi mật khẩu, deploy lại, xóa bản cũ, rồi thử mật khẩu cũ | link chính từ chối; địa chỉ bản cũ không mở được | manual |
  | TC-T24.6 | edge | bản cũ đã bị xóa: đưa commit của lần phát hành trước lên lại | deploy được và nhận mật khẩu hiện tại | manual |
  | TC-T24.7 | manual | chủ dự án đọc tin nhắn mẫu gửi nhóm | có chỗ điền link và mật khẩu, cách sao chép thống kê sau 14 ngày và gửi lại cho ai; không chứa mật khẩu thật | manual |

- **Out of scope:** gửi link cho nhóm bạn: chủ dự án tự gửi
- **Files:** `docs/release/cloudflare.md`, `artifacts/reviews/avatar-fishing-mvp-verify.md`, `docs/release/tin-nhan-nhom.md`
- **Verify:** làm lần lượt các test case theo `docs/release/cloudflare.md`; so mã HTTP của `curl -s -o /dev/null -w "%{http_code}"` với 401; mọi test case thử tay đạt
- **Edge cases:** none
- **Blocked by:** T21, T22, T23
- **Blocks:** —
- **Parallel?** no
- **Status:** todo
