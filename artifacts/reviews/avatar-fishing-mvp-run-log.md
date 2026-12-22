# Run log: Avatar – Khu Câu Cá (Web Remake MVP)

- **Slug:** avatar-fishing-mvp
- **Started:** 2026-12-22

The status table is updated in place (one row per phase). **Entries are append-only.** Never delete an entry.

## Status

| Phase | Skill | Entry command | Status | Notes |
|-------|-------|----------------|--------|-------|
| discover | `discover` | `/wf:greenfield` | done | Q1–Q72, SPEC đã duyệt |
| lock-scope | `lock-scope` | `/wf:greenfield` | done | phạm vi nằm trong SPEC đã duyệt |
| design | `write-design` | `/wf:greenfield` | doing | bản Q82–Q90 và ADR 0004 chờ user duyệt |
| artifact review | `artifact-review` | `/wf:greenfield` | done | vòng 1 spec, 2–3 design, 4–5 plan, 6–9 sửa đổi: vòng 10 sau Q82–Q90: 0 blocker còn mở, 133/133 finding đã sửa |
| plan | `write-plan` | `/wf:greenfield` | done | user duyệt 2026-12-22 |
| risks | `risk-assess` | `/wf:greenfield` | done | user duyệt 2026-12-22 |
| tickets | `to-tickets` | `/wf:greenfield` | done | user duyệt 2026-12-22 |
| implement | `implement` | `/wf:greenfield` | doing | T1–T5 xong, tiếp theo T25, T16, T26 rồi T6; chờ duyệt tài liệu |
| review | `dual-review` | | todo | |
| verify | `verify` | | todo | |
| ship | `ship` | | todo | |
| release | `release` | | todo | |
| retro | `retro` | | todo | |

## Entries

### 2026-12-22T12:35:12+07:00 — discover

- **Entry command:** `/wf:greenfield`
- **Skill:** `discover`
- **Outcome:** Bắt đầu, profile full. Đã đọc GDD, ghi dữ kiện và 19 điểm chưa rõ. Chưa có câu trả lời nào.
- **Artifacts:** `artifacts/research/avatar-fishing-mvp.md`

### 2026-12-22 — interview review

- **Entry command:** `/wf:greenfield`
- **Skill:** `discover` (agent `wf:interview-reviewer`)
- **Outcome:** Soát Q1–Q41, 11 gap (I1–I11) đang mở, sẽ đóng bằng câu hỏi mới.
- **Artifacts:** `artifacts/reviews/avatar-fishing-mvp-interview-review.md`

### 2026-12-22 — closing summary

- **Entry command:** `/wf:greenfield`
- **Skill:** `discover`
- **Outcome:** 51 câu. 0 nhánh dừng vì "đủ", 0 nhánh chạm 3 mức. Interview review 11 gap, đóng cả 11 bằng Q42–Q51. Chờ user xác nhận tóm tắt.
- **Artifacts:** `artifacts/research/avatar-fishing-mvp.md`, `artifacts/reviews/avatar-fishing-mvp-interview-review.md`

### 2026-12-22 — SPEC draft

- **Entry command:** `/wf:greenfield`
- **Skill:** `discover`
- **Outcome:** User xác nhận tóm tắt, thêm làng và cổng (Q52–Q60), chỉnh kinh tế theo mô phỏng (Q61). SPEC draft: 28 FR, 18 BR, 6 NFR, lint sạch. Chưa duyệt.
- **Artifacts:** `artifacts/specs/avatar-fishing-mvp.md`, `artifacts/research/avatar-fishing-mvp.md`

### 2026-12-22 — artifact review (spec)

- **Entry command:** `/wf:greenfield`
- **Skill:** `artifact-review`
- **Outcome:** Vòng 1: 0 blocker, 7 major, 9 minor, đều đã sửa; 7 câu hỏi trả lời ở Q62–Q68. SPEC chờ user duyệt.
- **Artifacts:** `artifacts/reviews/avatar-fishing-mvp-spec-review.md`, `artifacts/specs/avatar-fishing-mvp.md`, `GLOSSARY.md`

### 2026-12-22 — SPEC approved

- **Entry command:** `/wf:greenfield`
- **Skill:** `discover`
- **Outcome:** User duyệt SPEC, gồm P1–P10. Tiếp theo: lock-scope, write-design.
- **Artifacts:** `artifacts/specs/avatar-fishing-mvp.md`

### 2026-12-22 — lock-scope, design draft

- **Entry command:** `/wf:greenfield`
- **Skill:** `lock-scope`, `write-design`
- **Outcome:** Phạm vi nằm trong SPEC đã duyệt, không viết file riêng. User chọn ghép lớp (Q69). DESIGN draft và 3 ADR (proposed) đã viết, lint sạch, chưa duyệt.
- **Artifacts:** `artifacts/designs/avatar-fishing-mvp.md`, `docs/adr/0001-canvas-2d-va-giao-dien-dom.md`, `docs/adr/0002-nhan-vat-ghep-lop.md`, `docs/adr/0003-cloudflare-pages-va-mat-khau-chung.md`

### 2026-12-22 — artifact review (design)

- **Entry command:** `/wf:greenfield`
- **Skill:** `artifact-review`
- **Outcome:** Vòng 2: 1 blocker, 6 major, 6 minor. Vòng 3: 0 blocker, 3 major, 6 minor. Đã sửa hết, lint sạch. Bản sửa sau vòng 3 chưa được reviewer đọc lại. DESIGN chờ user duyệt.
- **Artifacts:** `artifacts/reviews/avatar-fishing-mvp-spec-review.md`, `artifacts/designs/avatar-fishing-mvp.md`

### 2026-12-22 — DESIGN approved

- **Entry command:** `/wf:greenfield`
- **Skill:** `write-design`
- **Outcome:** User duyệt DESIGN và ADR 0001–0003. Một đợt phát hành (Q41), không còn quyết định sản phẩm nào mở, nên không cần wayfinder. Tiếp theo: write-plan, risk-assess, to-tickets.
- **Artifacts:** `artifacts/designs/avatar-fishing-mvp.md`, `docs/adr/`

### 2026-12-22 — plan, risks, tickets draft

- **Entry command:** `/wf:greenfield`
- **Skill:** `write-plan`, `risk-assess`, `to-tickets`
- **Outcome:** 23 bước, 23 ticket, phủ 29 FR và 96 AC; 10 rủi ro. Lint sạch. Chưa duyệt.
- **Artifacts:** `artifacts/plans/avatar-fishing-mvp.md`, `artifacts/tickets/avatar-fishing-mvp.md`

### 2026-12-22 — artifact review (plan, tickets)

- **Entry command:** `/wf:greenfield`
- **Skill:** `artifact-review`
- **Outcome:** Vòng 4: 1 blocker, 9 major, 7 minor. Vòng 5: 0 blocker, 6 major, 6 minor. Đã sửa hết trong tài liệu, lint sạch; bản sửa sau vòng 5 chưa được reviewer đọc lại. Còn 24 ticket. Chờ user duyệt PLAN và TICKETS. Chưa có code.
- **Artifacts:** `artifacts/plans/avatar-fishing-mvp.md`, `artifacts/tickets/avatar-fishing-mvp.md`, `artifacts/reviews/avatar-fishing-mvp-spec-review.md`

### 2026-12-22 — PLAN, TICKETS approved

- **Entry command:** `/wf:greenfield`
- **Skill:** `to-tickets`, `implement`
- **Outcome:** User duyệt PLAN và TICKETS, đồng ý dùng bản lưu mẫu khi chơi thử M2 và mô phỏng theo thứ tự mua rẻ trước. Bắt đầu T1.
- **Artifacts:** `artifacts/plans/avatar-fishing-mvp.md`, `artifacts/tickets/avatar-fishing-mvp.md`

### 2026-12-22 — implement T1, T2

- **Entry command:** `/wf:greenfield`
- **Skill:** `implement`, `tdd`
- **Outcome:** T1 xong: typecheck, 5 unit, 10 e2e đều exit 0. T2: hình mẫu vòng 1 đã vẽ, chờ chủ dự án duyệt theo 4 điểm Q51. Chưa commit.
- **Artifacts:** `artifacts/reviews/avatar-fishing-mvp-verify.md`, `artifacts/reviews/art-samples/`

### 2026-12-22 — mẫu giao diện

- **Entry command:** _(implicit — user nói "Áp dụng skill frontend design vào mà làm HUD, giao diện,...")_
- **Skill:** `implement`, `tdd`, `frontend-design` (đọc từ bản sao marketplace, chưa bật thành plugin)
- **Outcome:** Làm trước phần nhìn của T7, T9, T10, T13 bằng dữ liệu mẫu: HUD, thanh dưới, QTE, bảng Lão Ngư, Nhiệm vụ, thông báo cá. Chưa nối luật nên các ticket đó vẫn là todo. Chờ chủ dự án duyệt.
- **Artifacts:** `artifacts/reviews/art-samples/`, `artifacts/reviews/avatar-fishing-mvp-verify.md`

### 2026-12-22 — hình mẫu vòng 2

- **Entry command:** _(implicit — user đề nghị vẽ lại nhân vật theo khung 32x48, đầu khoảng 50%, và nói cảnh hồ còn trống)_
- **Skill:** `implement`, `tdd`
- **Outcome:** Vẽ lại nhân vật trên khung 32x48, thêm 3 NPC mẫu và nhiều vật trong cảnh hồ (một phần của T16). Khung này khác DESIGN và ADR 0002 (48x56, neo 24,54); nếu user duyệt thì sửa DESIGN, chạy lại design review rồi mới làm T3. Không tìm được ảnh tham chiếu của khu câu cá bản cũ.
- **Artifacts:** `artifacts/reviews/art-samples/`

### 2026-12-22 — hình mẫu vòng 3

- **Entry command:** _(implicit — user gửi ảnh hồ câu bản cũ và yêu cầu làm theo bố cục đó, pha làng quê Việt Nam, câu ở cả 2 bờ)_
- **Skill:** `implement`, `tdd`
- **Outcome:** Vẽ lại cảnh hồ theo bố cục ảnh mẫu (vẽ mới, không chép hình), thêm tên trên đầu nhân vật. typecheck exit 0, 18 unit và 22 e2e (Chromium, Firefox) qua. Câu ở hai bờ khác BR6 (chỉ đứng trên cầu) nên cần Amendment của SPEC; chưa sửa SPEC, DESIGN, chờ user quyết.
- **Artifacts:** `artifacts/reviews/art-samples/`, `artifacts/reviews/avatar-fishing-mvp-verify.md`

### 2026-12-22 — duyệt hình mẫu, sửa tài liệu và review vòng 6

- **Entry command:** _(implicit — user nói "Duyệt hình mẫu, đồng ý cả hai thay đổi")_
- **Skill:** `artifact-review`, `grilling`
- **Outcome:** T2 done. SPEC, DESIGN, PLAN, TICKETS sửa theo Q73–Q77. Ba reviewer: 0 blocker, 9 major, 18 minor, người viết đã sửa cả 27. Lint sạch. Tiếp theo là T3.
- **Artifacts:** `artifacts/reviews/avatar-fishing-mvp-spec-review.md`, `artifacts/specs/avatar-fishing-mvp.md`, `artifacts/designs/avatar-fishing-mvp.md`, `artifacts/plans/avatar-fishing-mvp.md`, `artifacts/tickets/avatar-fishing-mvp.md`

### 2026-12-22 — T3

- **Entry command:** _(implicit — tiếp tục sau khi duyệt hình mẫu)_
- **Skill:** `implement`, `tdd`
- **Outcome:** Có hợp đồng của Game, bảng số, bản lưu, nguồn ngẫu nhiên và đồng hồ. Mô phỏng ra 89 phút, dưới ngưỡng 90; chủ dự án chọn Cần VIP 63.000 Xu (Q78). typecheck exit 0, 60 unit, 1 mô phỏng, 22 e2e qua. SPEC đổi giá nên đang review lại.
- **Artifacts:** `src/core/`, `tests/core/`, `tests/sim/tables.test.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`

### 2026-12-22 — review vòng 7 và 8, bắt đầu T4

- **Entry command:** _(implicit — user nói "Đã commit xong, làm tiếp T4")_
- **Skill:** `artifact-review`, `implement`, `tdd`
- **Outcome:** SPEC: 4 minor. DESIGN: 2 major, 3 minor. Đã sửa cả 9, gồm Q79, Q80. Chốt hợp đồng `createGame` trước khi viết T4.
- **Artifacts:** `artifacts/reviews/avatar-fishing-mvp-spec-review.md`, `artifacts/specs/avatar-fishing-mvp.md`, `artifacts/designs/avatar-fishing-mvp.md`

### 2026-12-22 — T4

- **Entry command:** _(implicit — user nói "Đã commit xong, làm tiếp T4")_
- **Skill:** `implement`, `tdd`
- **Outcome:** Tạo nhân vật, tự lưu, mở lại, báo bản lưu hỏng hoặc bị chặn. typecheck exit 0, 86 unit, 1 mô phỏng, 36 e2e qua. Thêm `snapshot()` vào Game so với DESIGN; đã ghi vào DESIGN, đang review lại.
- **Artifacts:** `src/core/game.ts`, `src/platform/`, `src/render/renderer.ts`, `src/ui/createProfile.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`

### 2026-12-22 — review vòng 9, TC-T4.11 và T5

- **Entry command:** _(implicit — tiếp tục sau T4)_
- **Skill:** `artifact-review`, `implement`, `tdd`
- **Outcome:** DESIGN vòng 9: 1 major, 3 minor, đã sửa cả 4. Tự lưu dừng hẳn khi game gặp lỗi. Đi lại, cổng và phí vào 3 hồ chạy được; cảnh hồ tách lớp mà hình không đổi. typecheck exit 0, 121 unit, 1 mô phỏng, 54 e2e qua. Làng, 2 hồ sau và dáng đi còn là hình tạm (T15, T16).
- **Artifacts:** `src/core/world.ts`, `src/core/lakes.ts`, `src/core/data/scenes.ts`, `src/art/bakeScene.ts`, `src/render/`, `src/ui/gatePanel.ts`, `artifacts/reviews/avatar-fishing-mvp-verify.md`

### 2026-12-22 — vẽ lại cổng làng, thêm dáng bước đi

- **Entry command:** _(implicit — user nói "Cổng làng quá xấu và sơ xài… tôi cần rõ action bươc đi như game avatar")_
- **Skill:** `implement`, `tdd`
- **Outcome:** Vẽ lại cảnh làng với 3 cổng, thêm 3 dáng đi. typecheck exit 0, 125 unit, 1 mô phỏng, 54 e2e qua. Làm sớm một phần T15, T16 theo yêu cầu của user. Lệch tài liệu, chưa sửa SPEC và DESIGN: DESIGN ghi 2 dáng đi, giờ là 3; SPEC ghi chưa vẽ thêm hình trước khi chơi thử QTE. Chờ user duyệt hình.
- **Artifacts:** `src/art/scenes/village.ts`, `src/art/scenes/kit.ts`, `src/art/pieces.ts`, `src/render/gait.ts`, `artifacts/reviews/art-samples/`

### 2026-12-22 — mẫu phong cách hiện đại, vòng 1

- **Entry command:** _(implicit — user nói "Tôi muốn thay đổi hết thành phong cách hiện đại…", rồi "Nét mịn độ phân giải cao, bạn vẽ mẫu trước đi")_
- **Skill:** _(mẫu thử hình, chưa nối vào game)_
- **Outcome:** Trang mẫu riêng: góc công viên hồ câu trong thành phố, 2 nhân vật cử động theo khớp, có buổi tối. Vẫn dùng Canvas 2D, không thêm engine. typecheck exit 0, unit qua; không chạy lại e2e vì code game không đổi. Nếu user duyệt thì phải sửa SPEC, DESIGN và ADR về hình rồi review lại.
- **Artifacts:** `modern-preview.html`, `src/proto/`, `artifacts/reviews/art-samples/`

### 2026-12-22 — mẫu phong cách hiện đại, vòng 2

- **Entry command:** _(implicit — user gửi 2 ảnh game cũ và nói "Phong cách hiện đại như vậy. hơn nữa chỗ cổng lang thay bằng bến xe bus như bản game cũ")_
- **Skill:** _(mẫu thử hình, chưa nối vào game)_
- **Outcome:** Khu phố có bến xe buýt và hồ câu, vẽ mới theo bố cục ảnh. Một bến xe buýt thay 3 cổng, chọn hồ bằng bảng tuyến; đây là đổi luồng FR4 nên cần Amendment. Hồ dùng đúng sơ đồ `scenes.ts`. typecheck exit 0, 125 unit, 1 mô phỏng, 54 e2e của game qua; mẫu chưa có test tự động. Chờ user duyệt.
- **Artifacts:** `modern-preview.html`, `src/proto/`, `artifacts/reviews/art-samples/`

### 2026-12-22 — mẫu phong cách hiện đại, vòng 3

- **Entry command:** _(implicit — user gửi ảnh hồ mũi đất, nói "1 hồ có cầu, 1 hồ như ảnh trên, 1 hồ tròn và người câu có thể câu xung quanh . Còn hoàng hôn, đêm, ngày thì auto theo thời gian thực khi người dùng chơi")_
- **Skill:** _(mẫu thử hình, chưa nối vào game)_
- **Outcome:** Ba hồ có sơ đồ riêng, trời đổi theo giờ máy. Trái với Q73 (3 hồ chung sơ đồ) và BR6 (3 chỗ câu), hồ tròn cần luật đi vòng mà `world.ts` chưa có; phải ghi Amendment cho SPEC và DESIGN nếu user duyệt. typecheck exit 0, 125 unit, 1 mô phỏng, 54 e2e của game qua; mẫu chưa có test tự động.
- **Artifacts:** `modern-preview.html`, `src/proto/`, `artifacts/reviews/art-samples/`

### 2026-12-22 — sửa SPEC, DESIGN, PLAN, TICKETS theo phong cách hiện đại

- **Entry command:** _(implicit — user nói "ok. Dồng ý tất cả", rồi "dùng agent game-ui-ux verify lại để cho hợp lý")_
- **Skill:** `artifact-review` vòng 10, `game-ui-ux`
- **Outcome:** Thêm Q82–Q90, FR30, FR31, BR20, ADR 0004, T25, T26; T16 viết lại. 0 blocker, 11 major, 17 minor, đã sửa cả 28 cùng 7 điểm giao diện. Lint ok. SPEC, DESIGN, PLAN ở trạng thái draft, chờ user duyệt. `npm test` trượt 2 test vì tên hồ, T25 sửa. Code game không đổi.
- **Artifacts:** `artifacts/{research,specs,designs,plans,tickets}/avatar-fishing-mvp.md`, `docs/adr/0004-hinh-net-min-ve-theo-khop.md`, `GLOSSARY.md`

### 2026-12-22 — refactor kiến trúc trước T6

- **Entry command:** `/improve-codebase-architecture`, rồi user nói "Làm tất cả các ứng viên trước khi T6"
- **Skill:** `improve-codebase-architecture`, `codebase-design`, `wf:tidy-refactor`
- **Outcome:** (1) `createWalker` trong `core/world.ts` giữ trạng thái đi lại; (2) luật chia theo `core/activities/`; (3) `ui/panelHost.ts`, `ui/screens.ts`, hud/qte/cửa hàng đọc dữ liệu của `GameView`; (4) `platform/session.ts`; (5) `art/index.ts`; (6) `tests/support/`, `tests/e2e/helpers.ts`. Không đổi hành vi nhìn thấy, trừ bảng đang mở nay dựng lại khi dữ liệu đổi. Hồ vòng và gia tốc vẫn thuộc T25, port hình nét mịn thuộc T16. SPEC, DESIGN, PLAN không sửa. Xem `-verify.md`.
- **Artifacts:** `src/`, `tests/`

### 2026-12-22 — T25

- **Entry command:** _(implicit — user nói "làm T25 đi")_
- **Skill:** `implement`, `tdd`, `dual-review`, `verify`
- **Outcome:** Phố có bến xe và Tiệm Câu, 3 hồ 3 sơ đồ, đi 82 đơn vị/giây có tăng giảm tốc, bảng tuyến và bảng hỏi về phố, bảng dùng được bằng bàn phím. 137 unit, 72 e2e pass. 1 blocker review đã sửa. Chưa commit.
- **Artifacts:** `src/`, `tests/`, `-verify.md`, `avatar-fishing-mvp.md` (review)

### 2026-12-22 — T16 bắt đầu

- **Entry command:** _(implicit — user nói "Làm tiếp T16 cho tôi")_
- **Skill:** `implement`, `tdd`
- **Outcome:** bắt đầu; viết TC-T16.1, T16.3–T16.8 trước, TC-T16.2 là chủ dự án so bằng mắt.
- **Artifacts:** `tests/`, `src/art`, `src/render`, `src/ui`

### 2026-12-22 — T16 review, verify, bàn giao

- **Entry command:** _(implicit — user nói "Làm xong T16 ... add remote ... bàn giao cho 1 dev khác")_
- **Skill:** `dual-review`, `verify`
- **Outcome:** 137 unit, 1 sim, 84 e2e pass, build ok. 0 blocker. TC-T16.2 chờ chủ dự án, ticket chưa đóng. Thêm remote `origin`. Viết bản bàn giao. Chưa commit, chưa push.
- **Artifacts:** `-verify.md`, `avatar-fishing-mvp.md` (review), `artifacts/handoffs/avatar-fishing-mvp.md`

### 2026-12-22 — sửa chân cong và xoay người

- **Entry command:** _(implicit — user nói "chân nhân vật đang bị cong… khi xoay người… sửa lại để nó mượt mà")_
- **Skill:** `diagnose`, `tdd`
- **Outcome:** Chân thành đoạn thẳng; xoay người đi qua dáng chính diện, không còn co ngang. 139 unit, 1 sim, 84 e2e pass, build ok. Chủ dự án chưa xem. Chưa commit. `modern-preview.html` vẫn giữ dáng cũ.
- **Artifacts:** `artifacts/research/avatar-fishing-mvp-bug.md`, `-verify.md`, `src/art/character.ts`, `src/render/motion.ts`

### 2026-12-22 — commit sửa chân và xoay người

- **Entry command:** _(implicit — user nói "commit phần sửa chân và xoay người")_
- **Skill:** _(git commit)_
- **Outcome:** commit trên `dev`, chưa push.
- **Artifacts:** git

### 2026-12-22 — T26

- **Entry command:** _(implicit — user nói "duyệt SPEC, DESIGN, PLAN và ADR 0004, làm T26 đi")_
- **Skill:** `implement`, `tdd`, `dual-review`, `verify`
- **Outcome:** SPEC, DESIGN, PLAN approved, ADR 0004 accepted. Trời theo giờ máy, xe buýt khi đổi cảnh. 144 unit, 1 sim, 101 e2e pass, build ok. Review 0 blocker. TC-T26.8 chờ chủ dự án, ticket chưa đóng. Chưa commit.
- **Artifacts:** `src/render/{sky,ride}.ts`, `src/art/scenes/{light,bus}.ts`, `tests/`, `-verify.md`, review

### 2026-12-22 — T6

- **Entry command:** _(implicit — user nói "Tiếp tục T6 cho tôi")_
- **Skill:** `verify`
- **Outcome:** Quăng câu, chờ cá, giật cần. 163 unit, 1 sim, 131 e2e pass (1 skipped), build ok. Chưa dual-review. Chưa commit.
- **Artifacts:** `src/core/activities/fishing.ts`, `src/render/fishingLine.ts`, `tests/core/cast.test.ts`, `tests/e2e/fishing.spec.ts`, `-verify.md`

### 2026-12-22 — ba chấm thay chữ trạng thái

- **Entry command:** _(implicit — user nói "không cần hiển thị trạng thai đang đi… thay vào đó … loading một cách tinh tế")_
- **Skill:** `verify`
- **Outcome:** 163 unit, 1 sim, 133 e2e pass (1 skipped), build ok. Chưa commit.
- **Artifacts:** `src/ui/actionBar.ts`, `src/ui/hud.css`, `tests/e2e/fishing.spec.ts`, `-verify.md`

### 2026-12-22 — thiết kế lại hiệu ứng chờ

- **Entry command:** _(implicit — user nói "loading tôi thấy bạn làm không tinh tế gì hết chơn. Sửa lại")_
- **Skill:** `verify`
- **Outcome:** phao gợn sóng khi chờ, vệt sáng khi đi. 133 e2e pass, build ok. Chưa commit.
- **Artifacts:** `src/ui/actionBar.ts`, `src/ui/hud.css`, `-verify.md`

### 2026-12-22 — gợn sóng gợi ý chỗ câu

- **Entry command:** _(implicit — user nói "đổi sang gợn sóng trên mặt nước đi")_
- **Skill:** `verify`
- **Outcome:** 164 unit, 1 sim, 133 e2e pass, build ok. Sửa AC-FR5.9, chưa review lại. Chưa commit.
- **Artifacts:** `src/core/world.ts`, `src/render/fishingLine.ts`, SPEC, DESIGN, ticket, `-verify.md`

### 2026-12-22 — T7, dual-review T6 và T7

- **Entry command:** _(implicit — user nói "Tiếp tục implement")_
- **Skill:** `implement`, `tdd`, `dual-review`, `verify`
- **Outcome:** QTE và nhận cá. 188 unit, 1 sim, 158 e2e pass (2 skipped), build ok. Review 0 blocker. T6, T7 đóng. Chưa commit.
- **Artifacts:** `src/core/{fishTable,qte}.ts`, `src/ui/turnOverlay.ts`, `tests/`, `-verify.md`, review, ticket
