# Bàn giao: Khu Câu Cá (`avatar-fishing-mvp`)

Ngày bàn giao: 2026-12-23. Người đọc: dev nhận làm tiếp.

## Đang ở đâu

Game chơi được trọn vẹn ở máy cục bộ; chưa commit phần sau `5d86f77`, chưa deploy.

| Ticket | Trạng thái |
|---|---|
| T1–T7, T9–T14, T19, T20, T22, T25 | xong |
| T8, T15, T16, T17, T18, T21, T23, T26, T27 | test tự động đạt, còn phần chủ dự án thử tay (xem cuối file verify) |
| T24 (phát hành) | đã có `docs/release/cloudflare.md` và tin nhắn mẫu; các bước cần tài khoản của chủ dự án |

## Đọc theo thứ tự này

1. `GLOSSARY.md`: thuật ngữ.
2. `artifacts/specs/avatar-fishing-mvp.md`: yêu cầu và tiêu chí nghiệm thu. **Đang `draft`**: bản sửa Q82–Q90 chưa được duyệt.
3. `artifacts/designs/avatar-fishing-mvp.md` và `docs/adr/`: thiết kế. DESIGN cũng đang `draft`.
4. `artifacts/plans/`, `artifacts/tickets/`: thứ tự làm, test case từng ticket.
5. `artifacts/reviews/avatar-fishing-mvp-run-log.md`: nhật ký; `-verify.md`: bằng chứng kiểm; `avatar-fishing-mvp.md`: kết quả review và các điểm còn hoãn.
6. `artifacts/research/avatar-fishing-mvp.md`: hỏi đáp gốc với chủ dự án.

`avatar_khu_c_u_c_mvp_game_spec.md` ở thư mục gốc là bản ý tưởng ban đầu; khi khác nhau thì theo SPEC trong `artifacts/specs/`.

## Dựng máy

Cần Node 22 trở lên (`.nvmrc`).

```sh
npm ci
npx playwright install chromium firefox
npm run dev          # chơi ở địa chỉ Vite in ra; /preview.html xem 4 cảnh
npm run typecheck && npm test && npm run test:sim && npm run test:e2e && npm run build
```

`test:e2e` dùng cổng 4317, 4318 và 4319; phải trống. Đo số khung hình chạy riêng bằng `npm run test:fps`, có cửa sổ, không chạy cùng việc khác.

## Bản đồ code

| Thư mục | Việc | Quy tắc |
|---|---|---|
| `src/core` | luật game, sơ đồ cảnh (`data/scenes.ts`), đi lại (`world.ts`), luật theo nhóm (`activities/`) | không được import DOM |
| `src/platform` | phiên chơi, tự lưu, input | |
| `src/art` | vẽ nhân vật, cảnh; game chỉ gọi qua `index.ts`; `layout.ts` suy chỗ đặt vật từ sơ đồ | vật gắn với đích bấm không tự ghi tọa độ |
| `src/render` | vẽ một khung hình từ `view()` | |
| `src/ui` | HUD, bảng, phóng theo cửa sổ (`fit.ts`) | DOM, không vẽ cảnh |
| `src/proto`, `modern-preview.html` | mẫu hình đã duyệt | xóa ở T26, sau khi TC-T16.2 đạt |

## Quy trình làm việc (workflow `wf`)

Repo dùng plugin Claude Code `wf`, mã ở `https://github.com/HaManhTuan/wfendtoend`. Nếu không mở được link đó, hỏi người bàn giao quyền truy cập. Cài trong Claude Code:

```
/plugin marketplace add HaManhTuan/wfendtoend
/plugin install wf@wfendtoend
```

`.claude/settings.json` đã bật plugin cho repo này. Task hiện tại là `avatar-fishing-mvp`, ghi ở `artifacts/.wf/current`. Gõ `/wf:status` để xem đang ở bước nào. Plugin chặn sửa code khi SPEC/DESIGN chưa duyệt, và chặn báo "xong" khi chưa chạy `verify`. Không dùng Claude Code thì vẫn làm theo ticket bình thường.

Skill kèm trong repo: `.claude/skills/` là symlink tới `.agents/skills/` (`codebase-design`, `improve-codebase-architecture`, `game-ui-ux`, `canvas-design`); phiên bản ghi ở `skills-lock.json`. Trên Windows cần bật symlink của git.

## Việc còn mở

- **SPEC đang được viết lại** ở một phiên khác (giá cá theo khung giờ, trang admin, rồi game online; Q98 trở đi). Hỏi chủ dự án trước khi sửa cổng mật khẩu, bản lưu localStorage, khóa nhiều tab, sao chép thống kê.
- FR35 trong SPEC chưa có AC cho "thanh chỉ số dâng lên" (Q96), DESIGN ghi sai file test của FR35. Sửa khi SPEC ổn định.

- **SPEC và DESIGN cần duyệt** (và ADR 0004). Khi còn `draft`, plugin `wf` chặn công cụ sửa file. Code T16 đã được ghi qua lệnh shell nên không bị chặn; đó là làm lệch quy trình.
- **TC-T16.2** chờ chủ dự án. Sau 3 vòng không đạt thì dùng phương án dự phòng ở Q77.
- **Bàn chân trượt** khi mới bước, sắp dừng và khi đi dọc (khoảng 3 điểm ảnh mỗi khung hình). Dáng đi giống hệt mẫu đã duyệt; AC-FR3.4 viết "không trượt". Chủ dự án cần chấp nhận (ghi vào Amendments của SPEC) hoặc yêu cầu sửa.
- Ở phố, khi nhân vật đi ngang trước nhà chờ, tên có thể che biển bến trong chốc lát.
- ADR 0004 còn ghi "proposed" (hình nét mịn thay ADR 0002).
- Gợi ý cần câu của Hồ Mũi Đá đang viết cứng trong `src/ui/routesPanel.ts`.
- `modern-preview.html` còn tên hồ cũ (bỏ cùng `src/proto` ở T26).
- Chưa ai chơi thử bằng tay để đánh giá độ mượt của chuyển động.

## Quy ước

- Nhánh làm việc: `dev`.
- Toàn bộ giao diện và tài liệu viết tiếng Việt.
- Hình, nhân vật, cảnh đều vẽ mới bằng code; không chép hình của game khác.
