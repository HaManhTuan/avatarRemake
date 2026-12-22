# ADR 0001: Vẽ cảnh bằng Canvas 2D, giao diện bằng DOM, luật game tách riêng

- **Status:** accepted
- **Date:** 2026-12-22
- **Deciders:** tuanhm
- **Consulted:** không
- **Informed:** không
- **Supersedes:** none
- **Related:** `artifacts/specs/avatar-fishing-mvp.md` NFR1, NFR5, NFR6, NFR7; `artifacts/designs/avatar-fishing-mvp.md`
- **Glossary terms:** Lượt câu, Làng, Hành trang

## Context and problem statement

Game có 4 cảnh 2D cố định, 8 bảng giao diện nhiều chữ tiếng Việt và nhiều luật có con số. Chủ dự án đã chọn TypeScript, Vite, Canvas 2D, không game engine (Q24). Còn phải chọn chỗ đặt giao diện và chỗ đặt luật game.

## Decision drivers

- NFR5 và NFR6 cần chạy hàng nghìn ván mô phỏng không có trình duyệt.
- NFR7 cần chữ rõ, tương phản đủ và chơi được bằng bàn phím.
- NFR1 cần 58 FPS trên máy có card tích hợp.

## Considered options

1. Canvas cho cảnh, DOM cho HUD và bảng, luật game là module thuần
2. Vẽ tất cả trong Canvas
3. Phaser 3

## Decision outcome

Chosen option: **Canvas cho cảnh, DOM cho HUD và bảng, luật game là module thuần**, because chữ, nút, focus và cuộn đã có sẵn trong DOM, còn luật game test được bằng Vitest mà không cần trình duyệt.

### Consequences

- Good: Playwright tìm nút theo tên; mô phỏng kinh tế chạy bằng đúng code của game.
- Bad: có hai hệ vẽ, nên bảng phải đặt đúng trên khung 960x580.
- Neutral: thư mục `src/core` không được import DOM.

### Confirmation

Cấu hình TypeScript của `src/core` không có thư viện DOM, nên dùng nhầm sẽ lỗi biên dịch.

## Pros and cons of the options

### Canvas cho cảnh, DOM cho HUD và bảng

- Good, because chữ sắc nét và dùng được bàn phím
- Bad, because phải giữ hai phần khớp vị trí

### Vẽ tất cả trong Canvas

- Good, because một hệ vẽ, phong cách pixel đồng nhất
- Bad, because phải tự làm nút, cuộn, focus và khó test

### Phaser 3

- Good, because có sẵn scene, tween, input
- Bad, because chủ dự án đã chọn không dùng engine (Q24)

## Revisit when

Cần thêm nhiều cảnh có vật lý hoặc hoạt ảnh phức tạp, hoặc làm bản mobile.
