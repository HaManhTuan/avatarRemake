# Đưa game lên Cloudflare Pages

Dành cho chủ dự án. Làm từ trên xuống; chưa đạt hết bước 4 thì chưa gửi link cho ai.

Tên các mục trong trang quản trị lấy từ tài liệu Cloudflare Pages, đọc ngày 2026-12-23. Cloudflare hay đổi chữ; chỗ nào không thấy đúng tên thì tìm mục gần nghĩa nhất.

Quy ước: `LINK` là địa chỉ game, dạng `https://<tên-dự-án>.pages.dev`. Tên dự án quyết định địa chỉ này. **Đã gửi link rồi thì không đổi nữa**, vì tiến độ của người chơi gắn với địa chỉ: đổi là mọi người mất ván đang chơi.

## 1. Đưa code lên repo riêng tư

1. Mở repo trên GitHub, vào Settings, kiểm tra repo đang ở chế độ **Private**. Repo công khai thì ai cũng đọc được code, mật khẩu không còn tác dụng.
2. Tạo nhánh `main` từ `dev` rồi đẩy lên:

   ```sh
   git switch dev
   git push origin dev
   git switch -c main
   git push -u origin main
   git switch dev
   ```

Từ lần phát hành thứ hai:

```sh
git switch main
git merge --ff-only dev
git push origin main
git switch dev
```

Mỗi lần đẩy `main`, Cloudflare tự build và phát hành. Ghi lại mã commit vào bảng ở cuối trang.

## 2. Tạo dự án trên Cloudflare

Chọn một mật khẩu trước: **từ 12 ký tự, chỉ gồm chữ không dấu, số và ký hiệu thường gặp**. Trình duyệt mã hóa chữ có dấu không giống nhau, nên mật khẩu có dấu có thể bị từ chối dù gõ đúng. Không ghi mật khẩu vào repo.

1. Workers & Pages → Create application → phần Pages (Get started hoặc Continue to Pages) → Import an existing Git repository → chọn repo → Begin setup.
2. Điền:

   | Ô | Giá trị |
   |---|---|
   | Production branch | `main` |
   | Framework preset | None |
   | Build command | `npm run build` |
   | Build output directory | `dist` |
   | Root directory | để trống |
   | Environment variables | `SITE_PASSWORD` = mật khẩu đã chọn |

3. Save and Deploy, chờ build xong.

Đừng dùng cách kéo thả thư mục `dist`: cách đó không chạy `functions/`, tức là không có cổng mật khẩu. Node 22 đã khai trong `.nvmrc`.

Nếu trang báo "Game chưa mở cửa." (mã 503) thì `SITE_PASSWORD` chưa được đặt cho bản vừa phát hành: làm mục 3.1 rồi phát hành lại.

## 3. Khóa các đường vòng

1. Settings → Variables and Secrets: sửa `SITE_PASSWORD`, chọn **Encrypt** rồi lưu. Trang có tách Production và Preview thì đặt ở cả hai.
2. Settings → Runtime → Fail open / closed: chọn **Fail closed**, ở cả Production và Preview nếu có tách. Để Fail open thì khi hết hạn mức miễn phí trong ngày, Cloudflare phát thẳng file mà không hỏi mật khẩu.
3. Settings → Build → Branch control: Preview chọn **None**.
4. Phát hành lại để các thay đổi có hiệu lực: đẩy một commit mới lên `main`, hoặc dùng nút chạy lại bản mới nhất trong Deployments nếu có.
5. Chụp màn hình chế độ Private của repo và ba mục trên, giữ làm bằng chứng (TC-T24.1).

## 4. Kiểm trước khi gửi link

Lấy tên một file JS trên máy, ở đúng commit vừa phát hành:

```sh
npm ci && npm run build && ls dist/assets
```

Rồi chạy, thay `LINK` và `TEN-FILE`:

```sh
curl -s -o /dev/null -w "%{http_code}\n" LINK/
curl -s -o /dev/null -w "%{http_code}\n" LINK/boot.js
curl -s -o /dev/null -w "%{http_code}\n" LINK/assets/TEN-FILE.js
```

- [ ] **TC-T24.2:** cả ba dòng in `401`. Dòng nào in `200` thì cổng mật khẩu không chạy: **dừng lại, không gửi link**.
- [ ] **TC-T24.3:** mở link bằng trình duyệt. Ô tên đăng nhập gõ gì cũng được, ô mật khẩu gõ đúng mật khẩu. Chơi 15 phút, mở bảng công cụ (F12) xem Console: 0 lỗi.
- [ ] **TC-T24.4:** phát hành một bản thứ hai rồi quay lại bản đầu theo mục 5. Ván đang chơi vẫn còn, ba lệnh `curl` vẫn in `401`.
- [ ] **TC-T24.5:** đổi mật khẩu theo mục 6. Link chính từ chối mật khẩu cũ, địa chỉ bản cũ không mở được, ván đang chơi còn nguyên.
- [ ] **TC-T24.6:** đưa commit của bản phát hành trước lên lại theo mục 5; bản đó nhận mật khẩu hiện tại.
- [ ] **TC-T24.7:** đọc lại [tin nhắn mẫu](tin-nhan-nhom.md) rồi mới gửi.

Ghi kết quả vào `artifacts/reviews/avatar-fishing-mvp-verify.md`.

## 5. Quay lại bản trước

Deployments → All deployments → menu ba chấm ở bản muốn quay lại → **Rollback to this deployment**. Chỉ chọn được bản production đã build xong và chưa bị xóa.

Sau đó kiểm lại: không mật khẩu thì `401`, mật khẩu hiện tại vào được, mật khẩu cũ (nếu từng đổi) bị từ chối. Bản cũ có thể còn giữ mật khẩu cũ; gặp trường hợp này thì dùng cách dưới đây thay cho Rollback.

Bản cũ đã bị xóa thì đưa nội dung của commit cũ lên lại bằng một commit mới, thay `COMMIT-CU`:

```sh
git switch main
git restore --source COMMIT-CU --staged --worktree .
git commit -m "release: đưa lại bản COMMIT-CU"
git push origin main
git switch dev
```

Từ đó `main` không còn đi thẳng từ `dev`, nên các lần phát hành sau thay dòng `git merge --ff-only dev` bằng:

```sh
git restore --source dev --staged --worktree .
git commit -m "release: bản mới từ dev"
```

**Không quay lại** nếu bản mới đã thêm cần, cá, hồ hoặc nới khoảng số: bản cũ sẽ coi bản lưu mới là hỏng. Trường hợp này sửa tiếp rồi phát hành bản mới.

## 6. Đổi mật khẩu khi bị lộ

1. Settings → Variables and Secrets: đặt `SITE_PASSWORD` mới, ở cả Production và Preview nếu có tách.
2. Phát hành lại. Mật khẩu mới chỉ có hiệu lực từ bản phát hành sau.
3. Trong Deployments, chép địa chỉ riêng của một bản cũ (dạng `https://<mã>.<tên-dự-án>.pages.dev`), rồi xóa các bản cũ. Mỗi bản cũ có địa chỉ riêng và có thể vẫn nhận mật khẩu cũ.
4. Mở `LINK` và địa chỉ vừa chép bằng cửa sổ ẩn danh, thử mật khẩu cũ: cả hai phải bị từ chối.
5. Báo mật khẩu mới cho nhóm. Tiến độ của mọi người không mất.

## Thử trước ở máy

Chạy bản build sau đúng cổng mật khẩu, không cần Cloudflare:

```sh
npm run build
SITE_PASSWORD=mat-khau-thu node scripts/serve-with-middleware.mjs dist 4319
```

Mở `http://127.0.0.1:4319/`.

## Các lần phát hành

| Ngày | Commit | Ghi chú |
|---|---|---|
| | | |
