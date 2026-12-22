# ADR 0003: Đặt game trên Cloudflare Pages, chặn bằng mật khẩu ở middleware

- **Status:** accepted
- **Date:** 2026-12-22
- **Deciders:** tuanhm
- **Consulted:** tài liệu Cloudflare Pages (middleware, pricing, rollbacks, routing, build configuration, preview deployments), đọc ngày 2026-12-22
- **Informed:** không
- **Supersedes:** none
- **Related:** `artifacts/specs/avatar-fishing-mvp.md` FR27, NFR4; `artifacts/designs/avatar-fishing-mvp.md`
- **Glossary terms:** Mật khẩu chung

## Context and problem statement

Khoảng 20 người vào game bằng một link có mật khẩu chung (Q3), mọi file phải bị chặn khi chưa có mật khẩu (FR27). Tiến độ nằm trong localStorage, gắn với tên miền: đổi tên miền sau khi gửi link là mất tiến độ của mọi người.

## Decision drivers

- FR27: chặn cả file JS, không chỉ trang đầu.
- Tên miền phải ổn định từ ngày gửi link.
- Chủ dự án tự đổi được mật khẩu (Q47).

## Considered options

1. Cloudflare Pages với một middleware kiểm mật khẩu
2. Máy chủ riêng chạy nginx với Basic Auth
3. Netlify hoặc Vercel với tính năng mật khẩu có sẵn

## Decision outcome

Chosen option: **Cloudflare Pages với một middleware kiểm mật khẩu**, because tài liệu xác nhận middleware ở gốc chạy trước cả file tĩnh, gói miễn phí có 100.000 request mỗi ngày, và quay lại bản trước ngay được.

### Consequences

- Good: không phải bảo trì máy chủ; khoảng 20 người dùng rất ít so với hạn mức.
- Bad: mỗi file tải về đều tính vào hạn mức vì đi qua middleware; phải tự viết và test phần kiểm mật khẩu.
- Bad: ở chế độ Fail open, khi hết hạn mức Cloudflare phát file mà không chạy middleware. Vì vậy bắt buộc đặt Fail closed cho cả production và preview trước khi gửi link, và tắt preview deployments.
- Bad: đổi mật khẩu cần deploy lại và xóa bản deploy cũ, vì bản cũ có địa chỉ riêng.
- Neutral: khi hết hạn mức, game không tải được tới 0 giờ UTC.

### Confirmation

Test gọi thẳng middleware và test trên link thật: không có mật khẩu thì trang và file JS đều trả 401.

## Pros and cons of the options

### Cloudflare Pages

- Good, because có HTTPS, tên miền con ổn định, rollback
- Bad, because cần tài khoản Cloudflare

### Máy chủ riêng chạy nginx

- Good, because Basic Auth có sẵn, chỉ cần cấu hình
- Bad, because phải có máy chủ, tên miền, chứng chỉ và tự bảo trì

### Netlify hoặc Vercel

- Good, because có tính năng mật khẩu sẵn
- Bad, because Vercel không có tính năng này ở gói Hobby; gói Pro tính thêm 20 USD mỗi dự án mỗi tháng (tài liệu và changelog của Vercel, tra 2026-12-22)
- Bad, because Netlify cần gói trả phí theo các nguồn tìm được; tên gói và giá hiện tại chưa xác nhận trực tiếp trên bảng giá (tra 2026-12-22)

Nguồn: `https://vercel.com/docs/deployment-protection/usage-and-pricing`, `https://vercel.com/changelog/password-protection-now-costs-20-per-project-per-month-on-pro`, `https://docs.netlify.com/manage/security/secure-access-to-sites/password-protection/`

## Revisit when

Cloudflare đổi hạn mức miễn phí, hoặc cần tài khoản riêng cho từng người.
