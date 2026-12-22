# ADR 0004: Hình nét mịn vẽ bằng Canvas, nhân vật có khớp

- **Status:** accepted
- **Date:** 2026-12-22
- **Deciders:** tuanhm
- **Consulted:** không
- **Informed:** không
- **Supersedes:** `docs/adr/0002-nhan-vat-ghep-lop.md`
- **Related:** `artifacts/specs/avatar-fishing-mvp.md` FR3, FR11, FR23, FR30, NFR1; `artifacts/designs/avatar-fishing-mvp.md`
- **Glossary terms:** Dáng, Mặt, Phố, Bến xe

## Context and problem statement

Chủ dự án chơi thử bản pixel và thấy cổng làng sơ sài, dáng đi cứng (Q81), rồi chọn phong cách hiện đại, nét mịn (Q82). Mảng pixel trong code và hai, ba khung bước đi không cho ra kết quả đó. Trang mẫu vẽ bằng lệnh Canvas đã được duyệt.

## Decision drivers

- Đúng mẫu đã duyệt: nét mịn, bước chân không trượt, xoay người mượt.
- 6 bộ đồ, 8 mặt và 7 dáng phải thêm được từng phần.
- NFR1: trung bình 58 FPS trên máy có card tích hợp.

## Considered options

1. Vẽ bằng lệnh Canvas, nhân vật có khớp vẽ lại mỗi khung, nền vẽ sẵn thành lớp
2. Giữ mảng pixel và ghép lớp (ADR 0002)
3. Dùng ảnh PNG hoặc sprite sheet do người khác vẽ
4. Chuyển sang PixiJS

## Decision outcome

Chosen option: **Vẽ bằng lệnh Canvas, nhân vật có khớp vẽ lại mỗi khung, nền vẽ sẵn thành lớp**, because đây là cách của mẫu đã duyệt, không cần thư viện hay người vẽ, và bước chân tính theo quãng đường nên không trượt.

### Consequences

- Good: đổi màu, bộ đồ, giờ trong ngày bằng tham số; nét rõ ở mọi mật độ điểm ảnh.
- Bad: tốn CPU hơn chép ảnh có sẵn; chưa đo trên laptop yếu.
- Bad: bỏ phần hình pixel của T2 và T5.
- Neutral: dáng, mặt và bộ đồ vẫn tách rời như ADR 0002.

### Confirmation

Test vẽ đủ mọi bộ đồ, dáng, mặt trên trình duyệt; đo FPS ở T26 (cả laptop yếu), T7 và T23; chủ dự án so game với trang mẫu ở T16.

## Pros and cons of the options

### Lệnh Canvas, nhân vật có khớp

- Good, because đã có mẫu được duyệt, chạy được trên Chromium và Firefox
- Bad, because mỗi khung phải vẽ lại tối đa 4 nhân vật

### Mảng pixel và ghép lớp

- Good, because đã có và chạy nhẹ
- Bad, because không đúng phong cách chủ dự án chọn

### PNG hoặc sprite sheet

- Good, because có thể đẹp hơn nếu có người vẽ
- Bad, because chưa có người vẽ, và bước đi mượt cần nhiều khung

### PixiJS

- Good, because có WebGL, hạt, shader
- Bad, because thêm thư viện mà nguồn hình vẫn phải tự vẽ (Q24)

## Revisit when

Máy yếu không đạt NFR1 sau khi giảm điểm ảnh thật, hoặc có người cung cấp hình.
