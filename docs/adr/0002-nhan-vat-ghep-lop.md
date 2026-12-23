# ADR 0002: Nhân vật ghép từ nhiều lớp, tách dáng và mặt

- **Status:** superseded by 0004
- **Date:** 2026-12-22
- **Deciders:** tuanhm
- **Consulted:** không
- **Informed:** không
- **Supersedes:** none
- **Related:** `artifacts/specs/avatar-fishing-mvp.md` FR1, FR11, FR23; `artifacts/designs/avatar-fishing-mvp.md`
- **Glossary terms:** Dáng, Mặt, Mảnh hình

## Context and problem statement

Có 6 bộ đồ và 7 biểu cảm, thêm đi bộ và chớp mắt. Rủi ro lớn nhất do chủ dự án nêu là nhân vật xấu (Q34), và có phương án đổi nguồn hình sau 3 vòng duyệt (Q35). Cần một cách tổ chức hình cho phép sửa từng phần và đổi nguồn hình mà không đụng luật game.

## Decision drivers

- Sửa hình nhanh theo góp ý ở mỗi vòng duyệt.
- Thêm bộ đồ hoặc biểu cảm mà không vẽ lại cả nhân vật.
- Đổi được từ mảng pixel sang PNG (Q35, Q69).

## Considered options

1. Ghép lớp, nguồn là mảng pixel trong code, có chỗ nối để thay bằng PNG
2. Ghép lớp, dùng PNG ngay từ đầu
3. Vẽ trọn nhân vật cho từng tổ hợp

## Decision outcome

Chosen option: **Ghép lớp, nguồn là mảng pixel trong code, có chỗ nối để thay bằng PNG**, because agent sửa trực tiếp được theo góp ý, và mọi mảnh đi qua một hàm lấy hình duy nhất nên đổi nguồn không ảnh hưởng phần còn lại.

### Consequences

- Good: thêm biểu cảm dùng dáng có sẵn chỉ tốn 1 mảnh mặt, dùng chung cho 6 bộ đồ.
- Bad: thêm một bộ đồ phải vẽ áo cho từng dáng; mọi mảnh phải theo cùng khung và điểm neo.
- Neutral: ghép lớp không tự làm hình đẹp hơn, vẫn cần cổng duyệt mẫu.

### Confirmation

Test kiểm mọi mảnh trong danh sách đều có hình và nằm trong khung 32x48 (đổi từ 48x56 theo Q74, cách ghép lớp không đổi). Chủ dự án duyệt mẫu Nam và Nữ trước khi vẽ phần còn lại.

## Pros and cons of the options

### Mảng pixel trong code

- Good, because không cần công cụ ngoài, đổi màu bằng bảng màu
- Bad, because khó đạt độ đẹp của người vẽ chuyên

### PNG ngay từ đầu

- Good, because đẹp hơn nếu có người vẽ
- Bad, because chưa có người vẽ, tiến độ phụ thuộc bên ngoài

### Vẽ trọn từng tổ hợp

- Good, because kiểm soát từng hình
- Bad, because mỗi biểu cảm mới phải vẽ lại 6 lần

## Revisit when

Mẫu không đạt sau 3 vòng duyệt, hoặc có người vẽ cung cấp PNG.
