# Bug: chân nhân vật bị cong, xoay người thì bẹp và lật

- **Slug:** `avatar-fishing-mvp`
- **Date:** `2026-12-22`
- **Reported by:** chủ dự án, khi chơi bản T16

## Symptom

"Hiện tại chân nhân vật đang bị cong… khi xoay người hiện tại đang lật lại nhân vật nhìn rất là xấu."

## Repro

1. Vẽ nhân vật bằng `drawCharacter` ở dáng đứng, dáng đi và các giá trị `turn` từ 1 tới -1.

- **Expected:** chân thẳng; xoay người liền mạch, không bẹp.
- **Actual:** đứng yên đã gập gối; quanh `turn = 0` người mỏng như tờ giấy rồi lật.

## Evidence

- Ảnh chụp mọi dáng trước khi sửa cho thấy đúng hai lỗi.
- `src/art/character.ts`: `THIGH + SHIN = 32`, còn hông tới cổ chân lúc đứng là `33 - 7 = 26`, nên `knee()` đẩy gối lệch khoảng 9 đơn vị. `limb()` dựng đường cong qua gối.
- `src/art/character.ts`: `g.scale(m.turn, 1)`, với `turn` chạy liên tục từ 1 tới -1 (`src/render/motion.ts`).

## Hypotheses

| # | Hypothesis | Check that falsifies it | Result |
|---|------------|-------------------------|--------|
| H1 | Chân cong vì xương dài hơn khoảng hông tới cổ chân | so số trong code, chụp dáng đứng | confirmed |
| H2 | Xoay xấu vì co giãn ngang theo `turn` | chụp `turn` = 0.45, 0.2, 0 | confirmed |

## Root cause

1. Chân dựng bằng hai xương dài tổng 32 trong khoảng cách 26, nên gối luôn gập, kể cả khi đứng.
2. Xoay người được làm bằng cách co giãn ngang cả hình qua 0, không có dáng trung gian.

## Fix

1. Chân là đoạn thẳng từ hông tới cổ chân, bỏ đầu gối.
2. Không co giãn ngang nữa (chỉ lật `±1`). Khi `|turn|` nhỏ thì vẽ dáng chính diện; ở dáng nghiêng, mặt và hông dịch dần về giữa.

## Regression check

- **Command:** `npx vitest run tests/art/character.test.ts`
- **Assertion:** nét vẽ chân không có đường cong; không có lệnh co giãn ngang nào nhỏ hơn 1 về độ lớn với mọi `turn`.
