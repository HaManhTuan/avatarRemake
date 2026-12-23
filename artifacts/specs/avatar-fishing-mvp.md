# SPEC: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **Template:** v2
- **Interview:** v2
- **Profile:** full
- **Status:** draft
- **Date:** `2026-12-22`
- **Owner:** tuanhm (chủ dự án)
- **Supersedes:** none
- **Research:** `artifacts/research/avatar-fishing-mvp.md`

## Problem & context

Khoảng 20 người bạn 8x/9x từng chơi Avatar Java hiện chỉ còn xem lại clip trên YouTube, vì server cũ không còn như xưa (Q1). Họ không có bản nào để tự chơi lại cảm giác câu cá đó.

Dự án làm lại khu câu cá trên web desktop, tên "Khu Câu Cá" (Q5), cho tối đa 100 người chơi online cùng lúc và thấy nhau trong cảnh (Q114, Q115). Nguồn yêu cầu gốc là `avatar_khu_c_u_c_mvp_game_spec.md` (gọi là GDD). Chỗ nào SPEC này khác GDD thì SPEC này thắng.

## Goals & non-goals

**Goals**

- G1: người chơi cũ nhận ra và thích lại cảm giác câu cá Avatar, nhất là nhân vật dễ thương và biểu cảm rõ (Q34, Q51).
- G2: có đủ lý do để quay lại ít nhất 3 ngày, mỗi phiên trên 15 phút (Q1, Q37, Q61, Q67).
- G3: người chơi không bao giờ kẹt cứng và không mất tiến độ khi tải lại trang (Q9, Q20).
- G4: người chơi thấy khu câu cá có người thật cùng câu (Q115).
- G5: sửa code hay dữ liệu ở máy mình không làm tăng được Xu, cá hay đồ (Q114, Q117).

**Non-goals**

- Dựng lại toàn bộ thế giới Avatar (nhà riêng, công viên, chat).
- Chặn tuyệt đối công cụ tự bấm phím: chỉ hạn chế được một phần (Q117).

## Stakeholders & roles

| Role | Who / how many | Needs from this feature | Served when |
|------|----------------|-------------------------|-------------|
| Người chơi | nhóm khoảng 20 bạn 8x/9x và người mới tự đăng ký; tối đa 100 người online cùng lúc | Câu cá, kiếm Xu, nâng cấp, làm nhiệm vụ, thấy người khác cùng chơi | Chơi trọn vòng câu, bán, mua, đổi hồ; vào lại trên máy khác vẫn còn tiến độ |
| Chủ dự án (cũng là admin) | tuanhm, 1 người | Duyệt hình, xem thống kê, đặt giờ giá cao cho từng loài cá, xử lý tài khoản; không tốn chi phí duy trì (Q119) | Đổi được giá mà không cần deploy; khóa được người gian lận; xem được chỉ số thành công |
| Khách (chưa đăng nhập) | không giới hạn | Đăng ký hoặc đăng nhập | Vào được game khi có tài khoản; chưa có thì không đọc được dữ liệu nào của người chơi |
| Người duyệt | tuanhm | Đồng ý phạm vi, bảng số, hình mẫu | Ghi ở Approval |

## Success metrics

| Metric | Unit | Baseline | Target | Measured when / how |
|--------|------|----------|--------|---------------------|
| Người đạt cả hai điều kiện trong 14 ngày kể từ ngày mình đăng ký: trung bình trên 15 phút mỗi phiên và chơi ít nhất 3 ngày khác nhau | % người đăng ký trong 14 ngày đầu mở game | 0 | ≥ 50% | 28 ngày sau ngày mở game, server tự tính, admin xem ở trang quản lý (FR25, Q126, Q128) |

- **Not success:** nhiều người mở link nhưng bỏ sau vài phút; mở game rồi để treo máy.

## Scope

**In scope**

- Must: tạo và đổi nhân vật (FR1, FR23), hướng dẫn (FR2), đi lại và bến xe buýt (FR3, FR4), vòng câu cá (FR5–FR11), 3 NPC (FR12–FR16), nghỉ gốc cây (FR17), nhiệm vụ hằng ngày (FR18), lưu dữ liệu trên server (FR19–FR22), âm thanh (FR24), thống kê (FR25), khung hình theo cửa sổ (FR26), HUD và nút nhanh (FR28, FR29), trời theo giờ thật (FR30), Tiệm Câu ở phố (FR31), hỏi lại khi mua bán (FR32), hình riêng từng món (FR33), cảnh có người, hoa và biển tên (FR34), hiệu ứng ăn uống (FR35), giá cá theo khung giờ (FR36, FR37), trang admin đặt khung giờ (FR38, FR39), tài khoản (FR40), thấy nhau trong cảnh (FR41), chống gian lận (FR42), chỉ số lấy từ server (FR43), nối lại khi mất mạng (FR44), giới hạn 100 người và hàng chờ (FR45), admin quản lý tài khoản (FR46), báo tạm đóng khi hết hạn mức (FR47).
- Giao một đợt đầy đủ. Hướng dẫn, thống kê và phần giá theo giờ làm cuối nhưng phải xong trước khi gửi link (Q41, Q46, Q109). Không phát hành bản chơi một mình (Q118).

**Out of scope**

- Won't (this iteration): chat, bảng xếp hạng, mua bán hay tặng đồ giữa người chơi, câu chung hay thi đấu (Q115), chơi offline (Q121), shop thời trang nhiều lớp, mobile/responsive (GDD 1.3).
- Won't: nhà riêng, công viên và các khu ngoài phố và 3 hồ (Q54); xem lại nếu đạt chỉ số thành công.
- Won't: sổ sưu tập, cấp độ, danh hiệu (Q37); nhạc nền (Q21); xuất/nhập file lưu (Q29); đi bằng phím (Q55); cam kết chạy trên Safari (Q25).
- Won't: admin sửa giá cơ bản hay giảm giá (Q103), sửa chỉ số khác ngoài giá cá (Q101), đợt tăng giá theo ngày (Q99), nhiều tài khoản admin (Q102), admin sửa Xu hay xem lịch sử giao dịch (Q125), tự lấy lại mật khẩu qua email (Q116), thông báo khi giá tăng (Q104).

## Use cases

### UC1 — Đăng ký, tạo nhân vật và bắt đầu

- **Actor:** Khách
- **Preconditions:** chưa có tài khoản, hoặc vừa chơi lại từ đầu.
- **Trigger:** mở game rồi chọn "Đăng ký".
- **Main flow:**
  1. Khách nhập tên, mật khẩu, chọn Nam hoặc Nữ và một trong 3 bộ đồ.
  2. Hệ thống kiểm tra tên và mật khẩu (BR1, BR24), tạo tài khoản với tiến độ khởi đầu (BR2) và đưa nhân vật vào phố.
  3. Người chơi xem các bảng hướng dẫn; hướng dẫn chỉ tới bến xe đi Hồ Sinh Thái.
- **Alternate flows:**
  - 1a. Vừa chơi lại từ đầu → giữ tên và mật khẩu, chỉ chọn lại giới tính và bộ đồ.
  - 3a. Bấm "Bỏ qua" → đóng hướng dẫn ngay, xem lại được bằng nút "?".
  - 3b. Về sau bấm vào nhân vật ở góc màn hình → đổi bộ đồ hoặc giới tính miễn phí.
- **Exception flows:**
  - 2a. Tên hoặc mật khẩu sai luật, hoặc tên đã có người dùng → báo lỗi dưới ô nhập, chưa tạo tài khoản.
  - 2b. Đủ 100 người online → vào hàng chờ (UC12), tài khoản đã tạo vẫn giữ.
- **Postconditions:** có tài khoản; nhân vật đứng ở phố.

### UC2 — Đi lại và vào hồ

- **Actor:** Người chơi
- **Preconditions:** đã có nhân vật; không trong lượt câu.
- **Trigger:** click vào mặt đất, NPC, gốc cây, cầu, bến xe, Tiệm Câu hoặc bảng nhiệm vụ.
- **Main flow:**
  1. Người chơi click bến xe buýt ở phố.
  2. Nhân vật đi bộ tới bến, bảng tuyến xe hiện 3 hồ kèm giá vé và điều kiện (BR5).
  3. Người chơi chọn một hồ. Hồ miễn phí hoặc đã mở mãi thì đi luôn; hồ có phí thì chọn trả một lượt hoặc mở mãi.
  4. Hồ có phí thì hệ thống hỏi lại (FR32) và người chơi đồng ý.
  5. Hệ thống trừ Xu nếu có phí; xe buýt đón nhân vật và chuyển cảnh.
- **Alternate flows:**
  - 1a. Click điểm khác khi đang đi → nhân vật đổi hướng tới điểm mới.
  - 1b. Click bến xe ở hồ → xe đưa về phố miễn phí. Nếu đang ở hồ bằng vé lượt thì hỏi "Về phố là hết vé" trước; chọn ở lại thì không mất gì.
  - 3a. Bấm "Thôi" ở bảng tuyến → đóng bảng, đứng lại ở phố, không trừ Xu.
  - 4a. Bấm "Thôi" ở bảng hỏi lại → về bảng tuyến, không trừ Xu.
- **Exception flows:**
  - 3b. Thiếu Xu hoặc thiếu cần → báo thiếu gì, không trừ Xu, đứng lại ở phố.
- **Postconditions:** nhân vật ở cảnh mới; cảnh được lưu; nhân vật đứng ở điểm xuất hiện của cảnh (BR19).

### UC3 — Câu cá

- **Actor:** Người chơi
- **Preconditions:** ở hồ, đứng ở chỗ câu (theo từng hồ ở BR6); đủ điều kiện quăng (BR6).
- **Trigger:** bấm Space hoặc nút "Quăng câu".
- **Main flow:**
  1. Server trừ 1 mồi và chờ cá theo loại mồi (BR7).
  2. Cá cắn: hiện "!", phao nhấp nhô, có âm thanh.
  3. Người chơi bấm Space hoặc nút "Giật" trong 2.5 giây.
  4. Hệ thống hiện chuỗi mũi tên và đồng hồ (BR10).
  5. Người chơi bấm đúng cả chuỗi trước khi hết giờ.
  6. Hệ thống thêm cá vào giỏ, trừ độ bền và chỉ số (BR11), hiện tên, cân nặng, giá thường và lưu.
- **Alternate flows:**
  - 1a. Chờ quá 2.5 giây → nhân vật ngáp.
  - 4a. Đang đói/mệt → phím ↑/↓ bị trễ, có dòng cảnh báo (BR12).
  - 5a. Bấm sai lần 1 hoặc 2 → chuỗi về phím đầu, đồng hồ vẫn chạy.
- **Exception flows:**
  - 3a. Không giật kịp → cá chạy, trừ mức lỡ giật (BR11), nhân vật buồn.
  - 5b. Sai lần 3 hoặc hết giờ → cá tuột, trừ theo hạng cá (BR11), nhân vật buồn.
- **Postconditions:** lượt câu kết thúc, nhân vật đứng lại ở chỗ câu đó.

### UC4 — Mua, sửa cần và lấy mồi ở Lão Ngư

- **Actor:** Người chơi
- **Preconditions:** ở một hồ, hoặc ở phố; không trong lượt câu.
- **Trigger:** click Lão Ngư ở hồ, click Tiệm Câu ở phố, hoặc nút nhanh trên HUD.
- **Main flow:**
  1. Nhân vật đi tới Lão Ngư hoặc Tiệm Câu, cửa hàng mở ra. Hai nơi cùng hàng, cùng giá, cùng cách sửa cần (FR31).
  2. Người chơi mua cần, sửa cần hoặc mua gói mồi.
  3. Việc có phí thì hệ thống hỏi lại (FR32) và người chơi đồng ý.
  4. Hệ thống trừ Xu, cập nhật đồ và lưu.
- **Alternate flows:**
  - 2a. Mồi cơm = 0 → nút "Xin mồi cơm" cho 5 mồi miễn phí.
  - 2b. Không đủ Xu sửa hết → sửa số điểm đủ tiền.
  - 2c. Cần tre hỏng và không đủ Xu → sửa miễn phí (BR14).
  - 3b. Bấm "Thôi" → về đúng mục đang xem, không mất gì.
- **Exception flows:**
  - 2d. Không đủ Xu mua → nút mua mờ, ghi còn thiếu bao nhiêu, không trừ Xu.
- **Postconditions:** Xu và đồ khớp với giao dịch.

### UC5 — Hồi thể lực và độ no

- **Actor:** Người chơi
- **Preconditions:** ở một hồ để mua hoặc nghỉ; ở đâu cũng dùng được đồ trong túi; không trong lượt câu.
- **Trigger:** click Cô Bán Hàng Rong hoặc nút nhanh trên HUD, mở Hành trang, hoặc click gốc cây/ghế đá.
- **Main flow:**
  1. Người chơi mua món ăn và chọn "Dùng ngay" hoặc "Cất túi".
  2. Hệ thống hỏi lại (FR32) và người chơi đồng ý.
  3. Hệ thống trừ Xu, cộng chỉ số (tối đa 100) kèm hiệu ứng nạp năng lượng (FR35) hoặc thêm vào túi, rồi lưu.
- **Alternate flows:**
  - 1a. Ngồi gốc cây → mỗi 3 giây hồi 2 thể lực và 1 độ no, đến khi người chơi đi chỗ khác. Mở bảng trên HUD thì vẫn ngồi và vẫn hồi (Q76).
  - 1b. Dùng món có sẵn trong túi: cộng chỉ số ngay kèm hiệu ứng, không hỏi lại vì không tốn Xu.
  - 2c. Bấm "Thôi" → về cửa hàng, không mất gì.
- **Exception flows:**
  - 2a. Túi đủ 10 món → "Cất túi" mờ, vẫn dùng ngay được.
  - 2b. Không đủ Xu → không trừ Xu, báo còn thiếu bao nhiêu.
- **Postconditions:** chỉ số nằm trong khoảng 0–100.

### UC6 — Bán cá

- **Actor:** Người chơi
- **Preconditions:** ở một hồ; không trong lượt câu.
- **Trigger:** click Thương Lái hoặc nút nhanh trên HUD.
- **Main flow:**
  1. Server tính giá theo lịch giá mới nhất, rồi hiện từng con cá trong giỏ (tên, hạng, cân nặng, giá bán lúc này) và bảng giá theo giờ.
  2. Người chơi bán một con hoặc "Bán tất cả".
  3. Hệ thống hỏi lại (FR32) và người chơi đồng ý.
  4. Hệ thống xóa cá khỏi giỏ, cộng Xu, tính vào nhiệm vụ và lưu.
- **Alternate flows:**
  - 2a. Bán từng con nhiều lần liên tiếp.
  - 3a. Bấm "Thôi" → về danh sách, cá còn nguyên.
- **Exception flows:**
  - 1a. Giỏ rỗng → hiện "Giỏ chưa có cá", nút bán mờ.
  - 1b. Server không đọc được lịch giá → bán theo giá thường, ghi rõ chưa tải được bảng giá.
  - 3b. Bảng hỏi lại mở quá 2 phút → hiện giá mới, phải đồng ý lại.
- **Postconditions:** Xu tăng đúng tổng giá ghi ở bảng hỏi lại.

### UC7 — Làm nhiệm vụ hằng ngày

- **Actor:** Người chơi
- **Preconditions:** đã có nhân vật.
- **Trigger:** mở game hoặc qua 0 giờ theo giờ Việt Nam.
- **Main flow:**
  1. Hệ thống bốc 3 nhiệm vụ khác nhau (BR16).
  2. Người chơi xem ở bảng nhiệm vụ trong phố hoặc nút trên HUD.
  3. Đạt mục tiêu → hệ thống tự cộng 100 Xu và thông báo.
  4. Xong cả 3 → cộng thêm 200 Xu.
- **Alternate flows:**
  - 1a. Hôm nay đã có nhiệm vụ → giữ nguyên, không bốc lại.
- **Exception flows:**
  - 3a. Qua 0 giờ khi chưa xong → việc cũ bị bỏ, bốc 3 việc mới.
- **Postconditions:** mỗi nhiệm vụ chỉ được thưởng một lần.

### UC8 — Tiếp tục, nối lại hoặc chơi lại

- **Actor:** Người chơi
- **Preconditions:** đã có tài khoản.
- **Trigger:** mở lại game, F5, mở ở tab hay máy khác, mất mạng, hoặc bấm "Chơi lại từ đầu".
- **Main flow:**
  1. Hệ thống nhận ra người chơi còn đăng nhập và lấy tiến độ từ server.
  2. Người chơi trở lại đúng cảnh, Xu, đồ, giỏ, túi và chỉ số.
- **Alternate flows:**
  - 1a. Đang câu mà F5 hoặc mất mạng → lượt đó bị hủy, chỉ mất mồi.
  - 1b. "Chơi lại từ đầu" → hỏi xác nhận, xóa tiến độ, giữ tài khoản, về màn chọn nhân vật.
  - 1c. Tải lại tab cũ đã bị dừng → tab đó thành nơi chơi mới nhất.
- **Exception flows:**
  - 1d. Mất mạng → hiện "Đang kết nối lại…", khóa thao tác, tự thử tới khi được (FR44).
  - 1e. Tài khoản đã mở ở tab hay máy khác mới hơn → nơi cũ dừng và báo.
  - 1f. Server không đọc được tiến độ → báo rõ, cất riêng bản hỏng, cho chọn chơi mới hoặc chờ chủ dự án sửa (Q127).
- **Postconditions:** mỗi tài khoản chỉ chơi ở một nơi.

### UC9 — Xem thống kê

- **Actor:** Người chơi, Chủ dự án
- **Preconditions:** đã chơi ít nhất 1 phiên.
- **Trigger:** người chơi bấm "Thống kê", hoặc admin mở mục thống kê ở `/admin`.
- **Main flow:**
  1. Người chơi thấy số phiên, phút trung bình mỗi phiên, số ngày chơi và kỷ lục câu cá của mình.
  2. Admin thấy số người đăng ký, số người đạt chỉ số thành công và tỉ lệ.
- **Alternate flows:**
  - 2a. Chưa đủ 28 ngày từ ngày mở game → hiện số tạm tính, ghi rõ còn mấy ngày.
  - 2b. Chưa đặt ngày mở game → admin đặt ngày đó trước.
- **Exception flows:**
  - 1a. Không lấy được số liệu → báo lỗi, có nút thử lại.
- **Postconditions:** người chơi không thấy thống kê của người khác.

### UC10 — Đăng nhập

- **Actor:** Khách
- **Preconditions:** có tài khoản.
- **Trigger:** mở link game.
- **Main flow:**
  1. Khách nhập tên và mật khẩu.
  2. Hệ thống kiểm tra và đưa vào đúng cảnh đang chơi dở, đứng theo BR19.
- **Alternate flows:**
  - 1a. Còn đăng nhập từ trước → vào thẳng.
  - 2a. Admin vừa đặt lại mật khẩu → phải đặt mật khẩu mới trước khi vào.
- **Exception flows:**
  - 2b. Sai tên hoặc mật khẩu → báo chung "Tên hoặc mật khẩu không đúng"; sai 5 lần thì chờ 15 phút (BR24).
  - 2c. Tài khoản bị khóa → báo bị khóa, không vào được.
  - 2d. Đủ 100 người online → vào hàng chờ (UC12).
- **Postconditions:** mở lại trình duyệt vẫn còn đăng nhập (BR24).

### UC11 — Admin đặt khung giờ tăng giá

- **Actor:** Chủ dự án
- **Preconditions:** có mật khẩu admin.
- **Trigger:** mở `/admin`.
- **Main flow:**
  1. Hệ thống hỏi mật khẩu admin.
  2. Hệ thống hiện 16 loài cá, giá cơ bản và các khung giờ đang có.
  3. Admin thêm, sửa hoặc xóa khung giờ của một loài rồi bấm "Lưu"; mỗi lần lưu chỉ ghi loài đó.
  4. Hệ thống kiểm tra theo BR22, lưu và báo đã lưu.
- **Alternate flows:**
  - 3a. Xóa hết khung giờ của một loài → loài đó luôn bán giá thường.
- **Exception flows:**
  - 1a. Sai mật khẩu → bị từ chối và được nhập lại; sai 5 lần thì chờ 15 phút (BR23).
  - 3b. Mật khẩu admin bị đổi khi trang đang mở → lần lưu kế tiếp bị từ chối, hỏi mật khẩu mới.
  - 4a. Khung giờ sai luật → không lưu, chỉ rõ khung nào sai và vì sao.
  - 4b. Lỗi mạng hoặc cơ sở dữ liệu → báo chưa lưu được, giữ nguyên những gì đã nhập.
- **Postconditions:** người chơi nhận lịch mới ở lần mở Thương Lái kế tiếp.

### UC12 — Chờ khi đủ người

- **Actor:** Người chơi
- **Preconditions:** đã đăng nhập; đang có 100 người online.
- **Trigger:** vào game.
- **Main flow:**
  1. Hệ thống hiện số thứ tự trong hàng chờ.
  2. Có chỗ trống → người đầu hàng tự vào game.
- **Alternate flows:**
  - 1a. Bấm "Thoát" → rời hàng chờ.
- **Exception flows:**
  - 1b. Mất mạng quá 30 giây khi đang chờ → mất chỗ trong hàng.
- **Postconditions:** không bao giờ có quá 100 người trong game.

### UC13 — Admin xử lý tài khoản

- **Actor:** Chủ dự án
- **Preconditions:** đã vào `/admin`.
- **Trigger:** mở mục "Người chơi".
- **Main flow:**
  1. Admin tìm theo tên.
  2. Admin chọn đặt lại mật khẩu, khóa, mở khóa, đổi tên hoặc xóa, rồi xác nhận.
  3. Hệ thống làm ngay và báo kết quả.
- **Alternate flows:**
  - 2a. Đặt lại mật khẩu → hiện mật khẩu tạm một lần để admin gửi cho người chơi.
  - 2b. Bấm "Thôi" ở bảng xác nhận → không đổi gì.
  - 2d. Xóa tài khoản → phải gõ lại đúng tên; xóa hẳn, không khôi phục được.
- **Exception flows:**
  - 1a. Không có ai khớp → ghi không tìm thấy.
  - 2c. Tên mới sai luật hoặc đã có người dùng → không đổi, báo lý do.
- **Postconditions:** người bị khóa, bị xóa hoặc bị đặt lại mật khẩu không còn ở trong game.

## Functional requirements

| ID | Requirement | Priority | Source | Use case |
|----|-------------|----------|--------|----------|
| FR1 | The system shall cho người chơi tạo tài khoản kèm nhân vật với tên, mật khẩu, giới tính và 1 trong 3 bộ đồ của giới tính đó. | Must | Q22, Q48, Q116, GDD 4.1 | UC1 |
| FR2 | The system shall hiện 3–5 bảng hướng dẫn ngắn sau khi tạo nhân vật, bỏ qua được và xem lại được bằng nút "?". | Must | Q22, Q46, Q59, đề xuất P6 | UC1 |
| FR3 | The system shall cho nhân vật đi bộ tới điểm được click; click NPC, gốc cây, bến xe, Tiệm Câu hoặc bảng nhiệm vụ thì tương tác khi tới nơi. Khi đi, nhân vật bước chân rõ ràng. Tên luôn hiện trên đầu nhân vật; NPC không có tên trên đầu. | Must | Q19, Q55, Q73, Q81, Q83, Q86, Q95 | UC2 |
| FR4 | The system shall có ở phố một bến xe buýt mở bảng tuyến tới 3 hồ và cho đi theo BR5; bến xe ở mỗi hồ đưa về phố miễn phí, có hỏi lại khi đang dùng vé lượt. | Must | Q7, Q43, Q54, Q56, Q60, Q83, Q86, Q88 | UC2 |
| FR5 | The system shall chỉ cho quăng câu khi đủ mọi điều kiện ở BR6, nói rõ lý do khi chặn, và cho thấy chỗ câu trên cảnh. | Must | Q12, Q17, Q57, Q73, Q84, Q92, Q97, GDD 6.1 | UC3 |
| FR6 | The system shall báo cá cắn sau thời gian chờ ở BR7 và cho 2.5 giây để giật. | Must | GDD 2, GDD 6.2 | UC3 |
| FR7 | The system shall chọn loại cá theo tỉ lệ hồ, bonus cần, bonus mồi và cách chia trong hạng (BR8, BR9). | Must | Q6, Q14, Q27, Q44 | UC3 |
| FR8 | The system shall chạy QTE mũi tên kiểu Audition theo BR10, nhận phím mũi tên, WASD và nút trên màn hình. | Must | Q8, Q10, Q11, GDD 1.2 | UC3 |
| FR9 | The system shall làm trễ phím ↑/↓ khi đói/mệt theo BR12. | Must | Q28, GDD 7.2 | UC3 |
| FR10 | The system shall kết thúc mỗi lượt bằng việc thêm cá (khi thắng) và trừ độ bền, thể lực, độ no theo BR11. | Must | Q12, Q26, GDD 7.1 | UC3 |
| FR11 | The system shall hiện đúng 1 trong 7 biểu cảm và bong bóng theo BR13. | Must | Q32, GDD 4.2 | UC3 |
| FR12 | The system shall cho mua cần ở Lão Ngư và chọn cần đang dùng trong số cần đã có. | Must | Q61, GDD 5.1 | UC4 |
| FR13 | The system shall cho sửa cần đã có theo BR14, gồm sửa miễn phí chống kẹt. | Must | Q9, Q50, GDD 5.1 | UC4 |
| FR14 | The system shall cho mua gói 5 mồi, xin mồi cơm khi hết và chọn mồi đang dùng. | Must | Q16, Q18, GDD 6.2 | UC4 |
| FR15 | The system shall bán đồ ăn để dùng ngay hoặc cất vào túi tối đa 10 món. | Must | Q23, GDD 6.3 | UC5 |
| FR16 | The system shall cho bán từng con hoặc tất cả cá theo giá ở BR15. | Must | Q15, GDD 5.3 | UC6 |
| FR17 | The system shall hồi 2 thể lực và 1 độ no mỗi 3 giây khi nhân vật ngồi gốc cây (gồm ghế đá cạnh gốc) và tab đang hiện. | Must | Q76, Q79, Q80, GDD 7.3 | UC5 |
| FR18 | The system shall giao 3 nhiệm vụ mỗi ngày và tự cộng thưởng theo BR16. | Must | Q37, Q39, Q40, Q42, Q52 | UC7 |
| FR19 | The system shall giữ tiến độ của mọi người chơi trên server, lưu theo BR25, và khôi phục khi vào lại ở bất kỳ máy nào. | Must | Q20, Q45, Q116, Q124, GDD 8 | UC8 |
| FR20 | The system shall báo rõ khi server không đọc được hoặc không lưu được tiến độ, không ghi đè dữ liệu hỏng và cho người chơi chơi mới. | Must | Q29, Q114, Q127 | UC8 |
| FR21 | The system shall chỉ để một tài khoản chơi ở nơi mở sau cùng, dù là tab hay máy khác. | Must | Q31, Q116 | UC8 |
| FR22 | The system shall cho chơi lại từ đầu sau khi xác nhận, theo BR17. | Must | Q33, Q49 | UC8 |
| FR23 | The system shall cho đổi giới tính và bộ đồ miễn phí khi không trong lượt câu. | Must | GDD 4.1 | UC1 |
| FR24 | The system shall phát hiệu ứng âm thanh khi quăng, cá cắn, bấm phím QTE, trúng và hụt, có nút tắt được ghi nhớ. | Must | Q21, Q30 | UC3 |
| FR25 | The system shall ghi thống kê chơi trên server theo BR18, cho người chơi xem số liệu của mình và cho admin xem mục tiêu thành công (bảng Success metrics). | Must | Q2, Q46, Q126, Q128 | UC9 |
| FR26 | The system shall hiển thị game trong khung tỉ lệ 960x580 (HUD 44, cảnh 480, thanh dưới 56), phóng đều theo cửa sổ từ 1 tới 2 lần. | Must | Q87, Q94, đề xuất P12, GDD 1.2 | UC2 |
| FR28 | The system shall luôn hiện Xu, thể lực, độ no, độ bền cần, mồi đang dùng và số lượng, số cá trong giỏ và tên cảnh. | Must | GDD 1.2 | UC3 |
| FR29 | The system shall có 3 nút nhanh tới 3 NPC trên HUD; bấm thì nhân vật đi tới NPC rồi mở cửa hàng. Ở phố, nút của Lão Ngư đổi tên thành "Tiệm Câu" và đưa tới đó, hai nút còn lại mờ. | Must | Q63, Q90, GDD 5 | UC4, UC5, UC6 |
| FR30 | The system shall đổi trời và ánh sáng của mọi cảnh theo giờ trên máy người chơi (BR20), kể cả khi đang chơi. | Must | Q85 | UC2, UC3 |
| FR31 | The system shall có Tiệm Câu ở phố, mở cùng một cửa hàng với Lão Ngư: cùng cần, mồi, giá, sửa cần và xin mồi cơm. | Must | Q86, Q89 | UC4 |
| FR32 | The system shall hỏi lại trước mọi giao dịch làm đổi Xu: mua cần, mồi, đồ ăn, sửa cần có phí, bán cá, mua vé xe. Việc miễn phí thì làm ngay. | Must | Q95 | UC2, UC4, UC5, UC6 |
| FR33 | The system shall vẽ mỗi loại cần, mồi, đồ ăn và mỗi hồ ở bảng tuyến một hình riêng, nhìn ra đúng món đó; tiêu đề bảng của Tiệm Câu và bến xe cũng có hình đúng nơi. Cá đã có hình riêng từng loài. | Must | Q95 | UC2, UC4, UC5 |
| FR34 | The system shall làm cảnh có sức sống: ở phố có hai người qua đường đứng yên, một ở bến xe và một ở vỉa hè; mỗi hồ có hoa súng, hoa sen và biển ghi tên hồ; xe buýt màu đỏ dâu tây. | Must | Q95 | UC2 |
| FR35 | The system shall hiện hiệu ứng nạp năng lượng vào nhân vật mỗi khi ăn hoặc uống một món, không làm chậm việc chơi. | Must | Q96 | UC5 |
| FR36 | The system shall tính ở server giá bán lúc bán theo khung giờ tăng giá của từng loài (BR21), và trả đúng giá ghi ở bảng hỏi lại. | Must | Q99, Q100, Q105, Q107, Q108 | UC6 |
| FR37 | The system shall hiện ở Thương Lái loài nào đang tăng giá, mức nhân, và lịch khung giờ trong ngày của mọi loài có đặt khung. | Must | Q104, Q108 | UC6 |
| FR38 | The system shall cho admin xem, thêm, sửa, xóa khung giờ tăng giá của từng loài ở trang `/admin` theo BR22, có hiệu lực mà không cần deploy lại. | Must | Q98, Q99, Q101, Q103, Q106 | UC11 |
| FR39 | The system shall chặn trang admin và mọi thao tác đổi giá sau một mật khẩu admin riêng theo BR23; tài khoản người chơi không vào được. | Must | Q102, Q110, Q111, Q112 | UC11 |
| FR40 | The system shall cho khách tự đăng ký, đăng nhập, đăng xuất và tự đổi mật khẩu bằng tên và mật khẩu riêng theo BR1 và BR24; chưa đăng nhập thì không chơi được. Không còn mật khẩu chung. | Must | Q114, Q116, Q130 | UC1, UC10 |
| FR41 | The system shall cho người chơi cùng cảnh thấy nhau theo BR26: nhân vật, bộ đồ, tên, đi lại, câu cá, biểu cảm. | Must | Q114, Q115 | UC2, UC3 |
| FR42 | The system shall quyết mọi kết quả ở server theo BR27; trình duyệt chỉ gửi thao tác và vẽ hình. | Must | Q114, Q117 | UC2, UC3, UC4, UC5, UC6, UC7 |
| FR43 | The system shall lấy mọi bảng chỉ số của game (cá, hồ, cần, mồi, đồ ăn, vé, nhiệm vụ, mức trừ) từ cơ sở dữ liệu ở server; bản game tải về không chứa các bảng này. | Must | Q114, Q120 | UC3, UC4, UC5, UC6 |
| FR44 | The system shall khóa thao tác, hiện đang kết nối lại và tự nối lại khi mất mạng, theo BR28. | Must | Q121 | UC8 |
| FR45 | The system shall giữ tối đa 100 người trong game, xếp hàng chờ cho người tới sau và cho ra người không thao tác, theo BR29. | Must | Q114, Q122 | UC12 |
| FR46 | The system shall cho admin tìm tài khoản, đặt lại mật khẩu, khóa, mở khóa, đổi tên và xóa tài khoản. | Must | Q116, Q125, Q129 | UC13 |
| FR47 | The system shall báo tạm đóng kèm giờ mở lại khi server gần hết hạn mức miễn phí trong ngày theo BR30, và lưu tiến độ trước khi đóng. | Must | Q119, Q123 | UC8 |

## Acceptance criteria

| ID | FR | Type | Given | When | Then |
|----|----|------|-------|------|------|
| AC-FR1.1 | FR1 | positive | chưa có tài khoản | nhập "Bờm_9x" và mật khẩu 8 ký tự, chọn Nam, bộ đồ 1 rồi bấm Bắt đầu | vào phố với 500 Xu, Cần tre 30/30, 10 mồi cơm, 2 mồi trùn, thể lực 100, độ no 100 |
| AC-FR1.2 | FR1 | negative | màn tạo nhân vật | nhập tên "A", tên 13 ký tự, hoặc "Bờm😀" | báo lỗi dưới ô nhập, không tạo tài khoản |
| AC-FR2.1 | FR2 | positive | vừa tạo nhân vật | xem hết các bảng | bảng cuối chỉ tới bến xe đi Hồ Sinh Thái; tải lại không tự hiện lại |
| AC-FR2.2 | FR2 | negative | hướng dẫn đang mở | bấm "Bỏ qua" | đóng ngay, không có thưởng hay mất gì; nút "?" mở lại được |
| AC-FR3.1 | FR3 | positive | nhân vật ở cầu Hồ Sinh Thái | click Thương Lái | nhân vật đi bộ tới, cửa hàng chỉ mở khi đã tới |
| AC-FR3.2 | FR3 | edge | nhân vật đang đi tới Lão Ngư | click xuống mặt đất chỗ khác | nhân vật đổi hướng, cửa hàng Lão Ngư không mở |
| AC-FR3.3 | FR3 | negative | nhân vật ở bờ hồ | click giữa mặt nước | ở cả 3 hồ, nhân vật đi tới bờ gần chỗ click, không đi xuống nước |
| AC-FR3.4 | FR3 | positive | nhân vật đứng yên | click một chỗ xa | hai chân thay nhau bước, bàn chân đang chạm đất không trượt; tới nơi thì về dáng đứng |
| AC-FR3.5 | FR3 | positive | tên "Bờm_9x", ở một hồ | nhìn cảnh lúc đứng và lúc đi | tên người chơi luôn ở trên đầu, đi theo nhân vật; trên đầu 3 NPC không có tên |
| AC-FR4.1 | FR4 | positive | ở phố, 500 Xu | tới bến xe, chọn Hồ Mũi Đá, trả 50 Xu | còn 450 Xu, sang Hồ Mũi Đá; về phố rồi vào lại thì bị hỏi phí tiếp |
| AC-FR4.2 | FR4 | positive | ở phố, 600 Xu | ở bến xe chọn mở mãi Hồ Mũi Đá 500 Xu | còn 100 Xu; các lần vào sau không hỏi phí |
| AC-FR4.3 | FR4 | negative | ở phố, 30 Xu, chưa mở Hồ Mũi Đá | ở bến xe chọn Hồ Mũi Đá | báo còn thiếu 20 Xu, vẫn 30 Xu, vẫn ở phố |
| AC-FR4.4 | FR4 | negative | 9.000 Xu, chỉ có Cần tre và Cần trúc | ở bến xe chọn Hồ Tròn | báo cần Cần sắt trở lên, không trừ Xu, vẫn ở phố |
| AC-FR4.5 | FR4 | positive | ở phố, 5.200 Xu, có Cần sắt | đi Hồ Tròn trả 150 Xu; về phố rồi chọn mở mãi | còn 5.050 rồi còn 50 Xu; các lần vào sau không hỏi phí |
| AC-FR4.6 | FR4 | positive | ở phố, chưa mở hồ nào | tới bến xe; chọn Hồ Sinh Thái; ở hồ click bến xe | bảng tuyến hiện đủ 3 hồ kèm giá vé; đi Hồ Sinh Thái không mất Xu; về phố không mất Xu và không hỏi |
| AC-FR4.7 | FR4 | edge | ở phố, 500 Xu, vừa trả 50 Xu đi Hồ Mũi Đá | F5 khi xe đang chạy | đã ở Hồ Mũi Đá, còn 450 Xu, không bị trừ lần nữa |
| AC-FR4.8 | FR4 | negative | ở Hồ Mũi Đá bằng vé lượt | click bến xe; chọn ở lại; click lần nữa rồi chọn về | lần đầu vẫn ở hồ; lần sau về phố. Hồ đã mở mãi thì về luôn, không hỏi |
| AC-FR5.1 | FR5 | positive | ở chỗ câu, đủ mọi điều kiện, 10 mồi cơm | bấm Space | bắt đầu chờ cá, còn 9 mồi cơm |
| AC-FR5.2 | FR5 | negative | giỏ có 20 con | bấm Space | không quăng, mồi không đổi, báo giỏ đầy và chỉ tới Thương Lái |
| AC-FR5.3 | FR5 | negative | cần đang dùng có độ bền 0 | bấm Space | không quăng, báo sửa cần ở Lão Ngư |
| AC-FR5.4 | FR5 | negative | thể lực 0, độ no 50 | bấm Space | không quăng, báo ăn uống hoặc ngồi nghỉ |
| AC-FR5.5 | FR5 | edge | thể lực 50, độ no 0 | bấm Space | vẫn quăng được |
| AC-FR5.6 | FR5 | negative | lần lượt: cạnh Lão Ngư ở Hồ Sinh Thái và Hồ Tròn; trên bờ chính của Hồ Mũi Đá; ở phố | nhìn nút Quăng câu | nút mờ; gợi ý lần lượt là ra sát mép nước hoặc lên cầu, ra sát mép nước, ra mũi đá, ra bến xe để tới hồ |
| AC-FR5.7 | FR5 | negative | đang chọn mồi trùn, còn 0 mồi trùn, 5 mồi cơm | bấm Space | không quăng, không tự đổi mồi, báo chọn mồi khác hoặc mua thêm |
| AC-FR5.8 | FR5 | positive | đủ mọi điều kiện, lần lượt đứng ở mọi chỗ câu của BR6 trong cả 3 hồ | bấm Space | chỗ nào cũng quăng được; nhân vật quay mặt ra nước; phao luôn rơi xuống nước |
| AC-FR5.9 | FR5 | negative | ở mỗi hồ, đứng trên bờ nhưng xa mép nước | nhìn nút Quăng câu, rồi bấm Space | nút mờ, có gợi ý theo hồ như AC-FR5.6; mặt nước cạnh chỗ câu gần nhất (không tính cầu) gợn sóng; click vào gợn sóng thì đi tới chỗ câu đó; không quăng, mồi không đổi |
| AC-FR5.10 | FR5 | negative | ở mỗi hồ, đứng ở mọi chỗ câu của BR6 | quăng câu | phao không đè lên NPC, xe hàng, quầy cá, hoa súng hay hoa sen |
| AC-FR6.1 | FR6 | positive | dùng mồi cơm | quăng 1.000 lần (test) | mọi thời gian chờ nằm trong 3.0–6.0 giây |
| AC-FR6.2 | FR6 | positive | dùng Mồi VIP | quăng 1.000 lần (test) | mọi thời gian chờ nằm trong 1.65–3.30 giây |
| AC-FR6.3 | FR6 | negative | cá đang cắn | không bấm gì trong 2.5 giây | cá chạy, -1 độ bền, -4 thể lực, -3 độ no, giỏ không đổi |
| AC-FR6.4 | FR6 | edge | đang chờ cá | bấm Space trước khi cá cắn | không có gì xảy ra, không bị phạt |
| AC-FR6.5 | FR6 | negative | đang chờ cá | sang tab khác, quay lại 60 giây sau | lượt đã kết thúc là lỡ giật |
| AC-FR7.1 | FR7 | positive | Hồ Sinh Thái, Cần tre, mồi cơm | tính bảng tỉ lệ | Rác 5%, Thường 60%, Khá 30%, Hiếm 5% |
| AC-FR7.2 | FR7 | positive | Hồ Mũi Đá, Cần VIP, Mồi VIP | tính bảng tỉ lệ | Hiếm 32%, VIP 8%, Rác 4%, Thường 24%, Khá 32% |
| AC-FR7.3 | FR7 | negative | Hồ Sinh Thái, Cần VIP, Mồi VIP | tính bảng tỉ lệ | VIP vẫn 0%, Hiếm 8%, tổng đúng 100% |
| AC-FR7.4 | FR7 | positive | Hồ Sinh Thái, Cần tre, mồi cơm | tính tỉ lệ từng loài | Lon nước 3,5%, Giày cũ 1,5%, Cá rô 42%, Cá chép 18%, Cá lóc 21%, Cá trê 9%, Cá mập con 5% |
| AC-FR7.5 | FR7 | positive | Hồ Tròn, Cần tre, mồi cơm (test) | tính tỉ lệ hạng Khá | Cá trê 25,2%, Cá chim 12,6%, Cá lăng 4,2% |
| AC-FR7.6 | FR7 | positive | cùng hồ, cần, mồi và cùng nguồn ngẫu nhiên (test) | câu ở từng chỗ câu của hồ đó | mọi chỗ ra cùng một loài cá |
| AC-FR8.1 | FR8 | positive | Cá chép (4 phím, 4.8 giây), Cần tre | bấm đúng 4 phím trong 4.8 giây | thắng ngay, không cần bấm thêm |
| AC-FR8.2 | FR8 | negative | chuỗi 4 phím, đã đúng 2 phím | bấm sai lần đầu | quay về phím 1, đồng hồ vẫn chạy, còn 2 lần sai |
| AC-FR8.3 | FR8 | negative | đã sai 2 lần | bấm sai lần nữa | thua ngay |
| AC-FR8.4 | FR8 | negative | chưa xong chuỗi | hết giờ | thua |
| AC-FR8.5 | FR8 | edge | Cần trúc, Cá chép | bắt đầu QTE | thời gian là 6.0 giây (4.8 + 1.2) |
| AC-FR8.6 | FR8 | positive | chuỗi ↑ ← ↓ → | bấm W, A, nút ↓ trên màn hình, D | thắng |
| AC-FR8.7 | FR8 | edge | phím đang chờ là ↑ | giữ phím ↑ trong 2 giây | chỉ tính 1 lần bấm |
| AC-FR9.1 | FR9 | positive | thể lực 24 | bấm ↑ đúng trong QTE | được ghi nhận sau 180–320 ms, có dòng cảnh báo |
| AC-FR9.2 | FR9 | edge | độ no 24, chuỗi ↑ ← | bấm ↑ rồi ← cách nhau 50 ms | ghi nhận ↑ rồi mới tới ←, không tính sai |
| AC-FR9.3 | FR9 | negative | thể lực 25 và độ no 25 | bấm ↑ | không bị trễ |
| AC-FR9.4 | FR9 | negative | thể lực 20, chỉ còn phím cuối ↑ | bấm ↑ đúng khi còn 100 ms | thua, vì được ghi nhận sau khi hết giờ |
| AC-FR10.1 | FR10 | positive | Cần tre 30, thể lực 100, độ no 100 | thắng Cá mập con | giỏ thêm 1 con, độ bền 28, thể lực 91, độ no 97 |
| AC-FR10.2 | FR10 | negative | như trên | thua QTE với Cá mập con | giỏ không đổi, độ bền 28, thể lực 91, độ no 97 |
| AC-FR10.3 | FR10 | edge | độ bền 1, thể lực 5, độ no 2 | thắng Cá mập con | độ bền 0, thể lực 0, độ no 0, không âm |
| AC-FR11.1 | FR11 | positive | đang chờ cá, thể lực 80 | chờ quá 2.5 giây | nhân vật ngáp, có bong bóng Zzz |
| AC-FR11.2 | FR11 | negative | thể lực 20 | cá cắn | hiện giật mình "!", không hiện mệt |
| AC-FR11.3 | FR11 | positive | vừa có kết quả lượt câu | thắng, hoặc thua | vui, hoặc buồn, trong 1.5 giây rồi trở lại biểu cảm nền |
| AC-FR11.4 | FR11 | positive | đứng yên trên cầu | thể lực 80 và độ no 80; chỉ độ no 20; chỉ thể lực 20; cả hai 20 | bình thường không có bong bóng; mệt/đói kèm 🍖; mệt/đói kèm 💧; mệt/đói kèm 🍖 |
| AC-FR11.5 | FR11 | positive | ở bờ hồ, thể lực 20 | ngồi gốc cây | hiện dáng ngồi nghỉ nhắm mắt, không hiện mệt/đói |
| AC-FR12.1 | FR12 | positive | 600 Xu | mua Cần trúc rồi chọn dùng | còn 100 Xu, có Cần trúc 60/60 đang dùng |
| AC-FR12.2 | FR12 | negative | 499 Xu | mở mục Cần trúc | nút mua mờ, ghi thiếu 1 Xu; cần đã có thì không mua lại được |
| AC-FR13.1 | FR13 | positive | Cần trúc 10/60, 200 Xu | sửa hết | 60/60, còn 100 Xu |
| AC-FR13.2 | FR13 | edge | Cần sắt 0/100, 50 Xu | sửa | sửa 12 điểm, còn 2 Xu |
| AC-FR13.3 | FR13 | positive | Cần tre 0/30, 0 Xu | sửa miễn phí | Cần tre 10/30, vẫn 0 Xu |
| AC-FR13.4 | FR13 | negative | Cần tre 0/30, 10 Xu | mở mục sửa | không có lựa chọn miễn phí, sửa 10 điểm tốn 10 Xu |
| AC-FR14.1 | FR14 | positive | 200 Xu | mua gói Mồi VIP | còn 0 Xu, thêm 5 Mồi VIP |
| AC-FR14.2 | FR14 | positive | mồi cơm 0 | xin mồi cơm | có 5 mồi cơm, Xu không đổi |
| AC-FR14.3 | FR14 | negative | mồi cơm 1 | mở mục mồi | nút xin mồi cơm mờ |
| AC-FR14.4 | FR14 | positive | có 10 mồi cơm, 2 mồi trùn | chọn mồi trùn rồi quăng câu | còn 1 mồi trùn, 10 mồi cơm |
| AC-FR14.5 | FR14 | negative | đang chọn mồi cơm, hết sạch mồi cơm | nhìn nút Quăng câu | nút mờ, gợi ý xin mồi cơm |
| AC-FR15.1 | FR15 | positive | 100 Xu, thể lực 60, độ no 90 | mua Trà sữa, dùng ngay | còn 15 Xu, thể lực 100, độ no 100 |
| AC-FR15.2 | FR15 | negative | túi có 10 món | mua Nước lọc | chỉ có "Dùng ngay", túi vẫn 10 món |
| AC-FR15.3 | FR15 | positive | 100 Xu, túi trống | mua Bánh mì, cất túi | còn 60 Xu, túi có 1 món, thể lực và độ no không đổi |
| AC-FR15.4 | FR15 | positive | ở phố, túi có Bánh mì, thể lực 60, độ no 40 | mở Hành trang, ăn | túi trống, thể lực 70, độ no 75, Xu không đổi |
| AC-FR15.5 | FR15 | negative | 84 Xu | nhìn Trà sữa giá 85 Xu | nút mua mờ, ghi thiếu 1 Xu |
| AC-FR16.1 | FR16 | positive | Cá rô 0.85 kg trong giỏ | bán | +42 Xu, giỏ bớt 1 con |
| AC-FR16.2 | FR16 | positive | giỏ có 3 con giá 42, 60, 450, không loài nào đang tăng giá | bán tất cả | +552 Xu, giỏ rỗng |
| AC-FR16.3 | FR16 | negative | giỏ rỗng | mở Thương Lái | hiện "Giỏ chưa có cá", nút bán mờ, Xu không đổi |
| AC-FR17.1 | FR17 | positive | thể lực 0, độ no 10 | ngồi gốc cây 30 giây | thể lực 20, độ no 20 |
| AC-FR17.2 | FR17 | negative | đang ngồi được 2 giây | đứng dậy đi chỗ khác | không hồi gì, trạng thái nghỉ kết thúc |
| AC-FR17.3 | FR17 | positive | thể lực 0, độ no 10, đang ngồi gốc cây | mở Hành trang trong 30 giây rồi đóng | thể lực 20, độ no 20, vẫn đang ngồi |
| AC-FR17.4 | FR17 | edge | thể lực 0, độ no 10, đang ngồi được 6 giây | ẩn tab 60 giây, quay lại rồi ngồi thêm 3 giây | thể lực 6, độ no 13, vẫn đang ngồi |
| AC-FR18.1 | FR18 | positive | nhiệm vụ "câu 10 con", đang 9/10 | câu được 1 con | tự cộng 100 Xu, có thông báo |
| AC-FR18.2 | FR18 | positive | đã xong 2 việc | xong việc thứ 3 | cộng 100 và thêm 200 Xu |
| AC-FR18.3 | FR18 | negative | việc đang 9/10 lúc 23:59 | qua 0 giờ | việc cũ bị bỏ, không thưởng, có 3 việc mới |
| AC-FR18.4 | FR18 | negative | chưa mở mãi hồ trả phí nào | bốc việc "câu 5 con ở hồ chỉ định" 1.000 lần (test) | luôn là Hồ Sinh Thái |
| AC-FR18.5 | FR18 | edge | việc cũ "câu 10 con" đang 9/10, quăng câu lúc 23:59; việc mới có "câu 10 con" | câu được cá lúc 0:00 | việc cũ không được thưởng; việc mới là 1/10 |
| AC-FR18.6 | FR18 | positive | vừa bốc 3 việc trong ngày | F5 cùng ngày | 3 việc khác nhau, vẫn đúng 3 việc đó và tiến độ đó |
| AC-FR18.7 | FR18 | positive | việc "bán được 500 Xu", đã bán 300 Xu | bán thêm 250 Xu | xong việc, thưởng 100 Xu; tiền thưởng không tính vào số Xu bán |
| AC-FR19.1 | FR19 | positive | Hồ Mũi Đá, 320 Xu, 4 con trong giỏ, Cần trúc 41/60 | F5 | mọi giá trị và cảnh giữ nguyên, không trả phí lại |
| AC-FR19.2 | FR19 | negative | 10 mồi, độ bền 30, vừa quăng câu | F5 khi đang chờ hoặc QTE | còn 9 mồi, độ bền 30, chỉ số không đổi, lượt câu bị hủy |
| AC-FR19.3 | FR19 | positive | 1.200 Xu, có Cần trúc | đăng nhập trên máy khác | cùng Xu, đồ, giỏ cá và cảnh |
| AC-FR19.4 | FR19 | edge | vừa mua Cần sắt; server dừng đột ngột ngay sau đó | server chạy lại, đăng nhập | có Cần sắt và Xu đã trừ đúng |
| AC-FR19.5 | FR19 | edge | đang câu liên tục 10 phút; server dừng đột ngột | server chạy lại, đăng nhập | mất nhiều nhất 60 giây chơi gần nhất; Xu, giỏ cá và đồ khớp với cùng một thời điểm |
| AC-FR20.1 | FR20 | negative | dữ liệu của một người chơi trên server bị hỏng | người đó đăng nhập rồi chọn "Chơi mới" | được báo dữ liệu hỏng trước; sau đó chơi mới với 500 Xu, cùng tài khoản; bản hỏng còn nguyên ở chỗ riêng; người khác không bị ảnh hưởng |
| AC-FR20.4 | FR20 | edge | như trên | chọn "Để sau" | về màn đăng nhập, bản hỏng còn nguyên, lần sau vào lại vẫn được hỏi |
| AC-FR20.2 | FR20 | positive | trình duyệt chặn localStorage | đăng nhập và chơi | chơi được, tiến độ vẫn lưu; chỉ cài đặt âm thanh không được nhớ |
| AC-FR20.3 | FR20 | negative | cơ sở dữ liệu tạm lỗi khi đang chơi | bán cá | Xu vẫn cộng, có cảnh báo chưa lưu được; cơ sở dữ liệu chạy lại thì lưu bù và cảnh báo tắt |
| AC-FR21.1 | FR21 | positive | đang chơi ở tab A | mở tab B, hoặc đăng nhập cùng tài khoản ở máy khác | nơi mới chơi được với đúng tiến độ hiện tại |
| AC-FR21.2 | FR21 | negative | tab B hoặc máy khác đã mở sau tab A | click trong tab A | tab A hiện "Game đang mở ở nơi khác", thao tác không có tác dụng |
| AC-FR21.3 | FR21 | edge | tab A đang QTE | mở tab B, sau đó đóng B và tải lại tab A | lượt ở A bị hủy, chỉ mất mồi; tab A chơi tiếp được |
| AC-FR22.1 | FR22 | positive | 9.000 Xu, đã nhận thưởng 1 việc hôm nay | chơi lại từ đầu và xác nhận | về màn chọn nhân vật, tên và mật khẩu giữ nguyên, sau đó 500 Xu; việc đã thưởng vẫn đánh dấu xong; số phiên và ngày chơi giữ nguyên; kỷ lục về 0 |
| AC-FR22.2 | FR22 | negative | bảng xác nhận đang mở | bấm "Thôi" | không có gì thay đổi |
| AC-FR22.3 | FR22 | edge | việc trong ngày là câu 5 con ở Hồ Tròn, đang 3/5 | chơi lại từ đầu | việc đổi thành Hồ Sinh Thái, vẫn 3/5 |
| AC-FR22.4 | FR22 | edge | vừa chơi lại từ đầu, đang ở màn chọn nhân vật | F5 hoặc mất mạng | vào lại vẫn ở màn chọn nhân vật; chưa chọn xong thì chưa vào cảnh |
| AC-FR23.1 | FR23 | positive | Nam, bộ đồ 1 | đổi sang Nữ, bộ đồ 2 | hình đổi ngay, Xu không đổi, F5 vẫn giữ |
| AC-FR23.2 | FR23 | negative | đang chờ cá | bấm vào nhân vật ở góc màn hình | không mở bảng đổi đồ |
| AC-FR24.1 | FR24 | positive | âm thanh bật | cá cắn | nghe tiếng báo cùng lúc với "!" |
| AC-FR24.2 | FR24 | negative | đã tắt âm thanh rồi F5 | cá cắn | không có tiếng |
| AC-FR24.3 | FR24 | positive | âm thanh bật | quăng câu, bấm phím QTE, trúng, hụt | mỗi việc có một tiếng riêng |
| AC-FR25.1 | FR25 | positive | đã chơi 4 phiên, 72 phút, trong 3 ngày | mở "Thống kê" | thấy 4 phiên, trung bình 18 phút, 3 ngày |
| AC-FR25.2 | FR25 | negative | mở game rồi không thao tác 30 phút | xem thống kê | thời gian treo máy không được cộng quá 2 phút |
| AC-FR25.3 | FR25 | edge | đang ở phiên 1 | F5 3 lần, hoặc đóng rồi mở lại sau 10 phút | vẫn là 1 phiên |
| AC-FR25.4 | FR25 | positive | trong 14 ngày đầu có 40 người đăng ký, 22 người đạt cả hai điều kiện trong 14 ngày riêng của họ | admin mở mục thống kê ở ngày 28 | thấy 40 người, 22 người đạt, 55% |
| AC-FR25.6 | FR25 | edge | A đăng ký ngày 13, chơi các ngày 13, 18, 25, trung bình 20 phút; B đăng ký ngày 15 | admin xem ở ngày 28 | A được tính là đạt; B không nằm trong số người đăng ký |
| AC-FR25.5 | FR25 | negative | đã đăng nhập là người chơi A | gọi thẳng server để lấy thống kê của người chơi B hoặc số tổng | bị từ chối |
| AC-FR26.1 | FR26 | positive | cửa sổ lần lượt 1366x768 và 1920x950 | mở game | khung giữ tỉ lệ 960x580, phóng khoảng 1,32 và 1,63 lần, ở giữa, không có thanh cuộn; click trúng đúng chỗ |
| AC-FR26.2 | FR26 | negative | cửa sổ nhỏ hơn 960x580 | mở game | khung không co lại, không vỡ; được phép cuộn |
| AC-FR26.3 | FR26 | edge | cửa sổ 2560x1440 | mở game | khung phóng đúng 2 lần, ở giữa |
| AC-FR28.1 | FR28 | positive | 500 Xu, 10 mồi cơm | quăng câu | HUD hiện 9 mồi ngay |
| AC-FR28.2 | FR28 | negative | thể lực 24 | nhìn HUD | thanh thể lực đổi sang màu cảnh báo, giá trị không bao giờ dưới 0 hay trên 100 |
| AC-FR28.3 | FR28 | positive | nhân vật đang đi, rồi đang chờ cá | nhìn nút chính | nút không có khung và chữ, chỉ có hiệu ứng nhẹ; trình đọc màn hình vẫn đọc "Đang đi", "Đang chờ cá"; cá cắn thì hiện "Giật!" |
| AC-FR29.1 | FR29 | positive | trên cầu ở Hồ Sinh Thái | bấm nút Thương Lái | nhân vật đi tới Thương Lái, tới nơi mới mở cửa hàng |
| AC-FR29.2 | FR29 | negative | ở phố | nhìn 3 nút nhanh, rồi bấm từng nút | nút đầu ghi "Tiệm Câu" và đi tới đó; hai nút kia mờ, bấm không có tác dụng |
| AC-FR30.1 | FR30 | positive | giờ máy lần lượt là 6:00, 12:00, 17:30 và 22:00 | mở một cảnh bất kỳ | trời là bình minh, ban ngày, hoàng hôn và ban đêm có trăng, đèn |
| AC-FR30.2 | FR30 | edge | đang đứng ở hồ lúc 18:10 | để game chạy tới 19:20 | trời tối dần, mỗi phút độ tối đổi không quá 3%, không phải tải lại |
| AC-FR30.3 | FR30 | negative | cùng hồ, cần, mồi và cùng nguồn ngẫu nhiên (test) | câu lúc 12:00 và lúc 22:00 | cùng loài cá, cùng thời gian chờ và cùng độ khó |
| AC-FR31.1 | FR31 | positive | ở phố, 600 Xu | click Tiệm Câu, mua Cần trúc | nhân vật đi tới nơi rồi cửa hàng mới mở; hàng và giá giống hệt Lão Ngư; còn 100 Xu, có Cần trúc 60/60 |
| AC-FR31.2 | FR31 | negative | ở phố, 499 Xu | mở Tiệm Câu, xem Cần trúc | nút mua mờ, ghi thiếu 1 Xu, Xu không đổi |
| AC-FR31.3 | FR31 | positive | ở Tiệm Câu, Cần tre 0/30, 0 Xu, hết mồi cơm | sửa miễn phí rồi xin mồi cơm | Cần tre 10/30, có 5 mồi cơm, vẫn 0 Xu |
| AC-FR32.1 | FR32 | positive | 600 Xu, ở Lão Ngư | bấm mua Cần trúc, rồi đồng ý ở bảng hỏi lại | bảng ghi tên món, giá 500 Xu, đang có 600 và còn lại 100 Xu; chỉ sau khi đồng ý mới còn 100 Xu và có Cần trúc |
| AC-FR32.2 | FR32 | negative | bảng hỏi lại đang mở khi mua, bán, sửa có phí hoặc đi xe có phí | bấm "Thôi", bấm Esc, hoặc lỡ bấm Space | về lại đúng bảng và mục trước đó; Xu, đồ và cá không đổi |
| AC-FR32.3 | FR32 | edge | sửa miễn phí, xin mồi cơm, đi Hồ Sinh Thái | bấm nút | làm ngay, không hỏi lại |
| AC-FR32.4 | FR32 | positive | giỏ có 3 con giá 42, 60, 450, không loài nào đang tăng giá | bấm "Bán tất cả" rồi đồng ý | bảng ghi 3 con, 552 Xu; đồng ý xong mới cộng Xu, giỏ rỗng |
| AC-FR32.5 | FR32 | edge | Cần sắt 0/100, 50 Xu | bấm sửa | bảng hỏi lại ghi sửa 12 điểm, giá 48 Xu, còn lại 2 Xu |
| AC-FR32.6 | FR32 | positive | ở phố, 600 Xu | chọn đi một lượt, rồi chọn mở mãi Hồ Mũi Đá | bảng hỏi lại ghi đúng loại vé, giá 50 rồi 500 Xu và số còn lại 550 rồi 100 Xu |
| AC-FR33.1 | FR33 | positive | mở Lão Ngư, Tiệm Câu, Cô Hàng Rong, bảng tuyến xe và Hành trang | nhìn hình từng dòng | mỗi loại cần, mồi, đồ ăn và mỗi hồ một hình khác nhau; chủ dự án xem ảnh chụp và nhận ra đúng món (ví dụ Bánh mì là ổ bánh mì, Hồ Tròn là hồ tròn có đài phun) |
| AC-FR33.2 | FR33 | negative | dùng trình đọc màn hình | đi qua một dòng hàng | tên món được đọc đúng một lần, hình không được đọc |
| AC-FR34.1 | FR34 | positive | ở từng hồ | nhìn biển | biển ghi đúng tên trong bảng hồ, không có số |
| AC-FR34.2 | FR34 | positive | ở từng hồ | nhìn mặt nước | có cả hoa súng và hoa sen, không bông nào nằm ngoài nước |
| AC-FR34.3 | FR34 | positive | đi từ phố tới hồ rồi về | nhìn xe buýt | thân xe màu đỏ dâu tây ở mọi chuyến |
| AC-FR34.4 | FR34 | negative | ở phố | click người qua đường ở vỉa hè | nhân vật đi tới chỗ đó, không bảng nào mở; người đó đứng yên, không có tên |
| AC-FR34.5 | FR34 | edge | ở phố | click người qua đường ở bến xe | như click bến xe: nhân vật đi tới bến rồi bảng tuyến mở |
| AC-FR35.1 | FR35 | positive | thể lực 60, độ no 90 | dùng ngay Trà sữa, hoặc ăn từ túi | hiện nhân vật của mình ăn đúng món đó, vòng năng lượng đầy dần, ghi "Thể lực +40, độ no +10" là số thật được cộng; tự hết trong 2 giây |
| AC-FR35.2 | FR35 | edge | hiệu ứng đang chạy | bấm nút khác, ăn thêm món nữa, hoặc đóng bảng | thao tác có tác dụng ngay; món mới thì hiệu ứng chạy lại cho món đó |
| AC-FR35.3 | FR35 | edge | máy bật giảm chuyển động | ăn một món | không có chuyển động, vẫn hiện hình, chữ và số được cộng |
| AC-FR35.4 | FR35 | negative | ở Cô Hàng Rong | cất món vào túi, hoặc bấm "Thôi" ở bảng hỏi lại | không có hiệu ứng, thể lực và độ no không đổi |
| AC-FR36.1 | FR36 | positive | Cá lóc bông giá thường 121 Xu, có khung 18:00–21:00 x1,5 | bán lúc 19:00 giờ Việt Nam | bảng hỏi lại ghi 182 Xu, đồng ý thì +182 Xu |
| AC-FR36.2 | FR36 | negative | cùng con cá đó, câu được lúc 19:00 | bán lúc 21:00 đúng | nhận 121 Xu |
| AC-FR36.3 | FR36 | edge | khung 22:00–02:00 x2 | bán lúc 01:59 rồi bán con khác lúc 02:00 | con đầu giá gấp 2, con sau giá thường |
| AC-FR36.4 | FR36 | edge | máy người chơi đặt múi giờ Nhật Bản, 20:30 ở Nhật; khung 18:00–21:00 | bán cá | tính là 18:30 giờ Việt Nam, được giá tăng |
| AC-FR36.5 | FR36 | edge | bảng hỏi lại mở lúc 20:59, ghi 182 Xu | đồng ý lúc 21:01 | nhận đúng 182 Xu |
| AC-FR36.6 | FR36 | negative | server không đọc được lịch giá | mở Thương Lái | bán được theo giá thường, có dòng "Chưa tải được bảng giá, đang bán giá thường" |
| AC-FR36.7 | FR36 | positive | giỏ có 1 con thường 60 Xu và 1 con thường 121 Xu đang x1,5 | bán tất cả | +242 Xu; việc "bán cá được 500 Xu" tăng 242 |
| AC-FR36.8 | FR36 | edge | bảng hỏi lại mở lúc 20:59, ghi 182 Xu | đồng ý lúc 21:02 | chưa bán; bảng hiện giá mới 121 Xu và hỏi lại |
| AC-FR36.9 | FR36 | edge | đồng hồ máy người chơi sai 5 giờ; giờ thật 19:00 ở Việt Nam; khung 18:00–21:00 | bán cá | được giá tăng |
| AC-FR36.10 | FR36 | edge | server trả giá chậm 2 giây | mở Thương Lái | trong lúc chờ, nút bán mờ và ghi đang tải bảng giá; có giá thì bán được |
| AC-FR37.1 | FR37 | positive | 19:00; Cá lóc bông có khung 18:00–21:00 x1,5; Cá mập con có khung 7:00–9:00 x2 | mở Thương Lái | Cá lóc bông ghi đang x1,5 tới 21:00; Cá mập con ghi x2 lúc 7:00–9:00; ghi rõ là giờ Việt Nam |
| AC-FR37.2 | FR37 | negative | chưa loài nào có khung giờ | mở Thương Lái | ghi hôm nay không có giờ giá cao, vẫn bán được |
| AC-FR37.3 | FR37 | edge | game đang mở, admin vừa lưu mức mới | đóng rồi mở lại Thương Lái | thấy và bán theo mức mới, không cần tải lại trang |
| AC-FR37.4 | FR37 | edge | cửa hàng mở từ 20:59, Cá lóc bông x1,5 tới 21:00 | chờ tới 21:00 | nhãn đang tăng mất, giá trên danh sách về giá thường, không phải mở lại |
| AC-FR38.1 | FR38 | positive | đã vào trang admin | đặt Cá mập con 20:00–22:00 x2, lưu, tải lại trang | khung vẫn còn; người chơi mở Thương Lái thì thấy khung đó |
| AC-FR38.2 | FR38 | negative | Cá mập con có khung 20:00–22:00 | thêm khung 21:00–23:00 cho Cá mập con | không lưu, báo hai khung trùng giờ |
| AC-FR38.3 | FR38 | negative | đang sửa một loài | nhập mức x1,0, x3,1 hoặc x1,25, giờ 20:07, giờ đầu bằng giờ cuối, hoặc thêm khung thứ 4 | không lưu, ghi rõ lý do; gửi thẳng tới server cũng bị từ chối |
| AC-FR38.4 | FR38 | edge | Cá mập con có khung 20:00–22:00 | thêm khung 22:00–23:00 | lưu được, hai khung nối nhau không tính là trùng |
| AC-FR38.5 | FR38 | negative | cơ sở dữ liệu lỗi | bấm "Lưu" | báo chưa lưu được, nội dung đã nhập còn nguyên, lịch cũ không đổi |
| AC-FR38.6 | FR38 | positive | Cá mập con có 1 khung | xóa khung đó rồi lưu | Cá mập con bán giá thường ở lần mở Thương Lái kế tiếp |
| AC-FR38.7 | FR38 | positive | đang sửa một loài | đặt hai khung không trùng, mức x1,1 và x3,0 | lưu được |
| AC-FR38.8 | FR38 | negative | Cá mập con có khung 22:00–02:00 | thêm khung 01:00–03:00 | không lưu, báo hai khung trùng giờ |
| AC-FR38.9 | FR38 | edge | hai tab admin cùng mở | tab 1 lưu Cá mập con, tab 2 lưu Cá lóc bông, rồi tab 2 lưu lại Cá mập con | Cá lóc bông giữ bản của tab 2; Cá mập con theo lần lưu sau cùng |
| AC-FR39.1 | FR39 | positive | có mật khẩu admin, không có tài khoản người chơi | mở `/admin` và nhập đúng | vào được trang quản lý |
| AC-FR39.2 | FR39 | negative | chỉ có tài khoản người chơi, hoặc không có gì | mở `/admin`, hoặc gửi thẳng yêu cầu đổi giá, khóa, xóa tài khoản, đặt lại mật khẩu | bị từ chối, không có gì thay đổi |
| AC-FR39.3 | FR39 | negative | hosting chưa đặt mật khẩu admin | mở `/admin` | trang admin đóng với mọi người, game vẫn chơi được |
| AC-FR39.5 | FR39 | negative | đã nhập sai 5 lần từ một địa chỉ mạng | nhập đúng trong 15 phút kế tiếp, rồi nhập đúng sau 15 phút | lần đầu bị từ chối kèm báo phải chờ; lần sau vào được |
| AC-FR39.6 | FR39 | negative | đang mở trang admin; mật khẩu admin vừa bị đổi | bấm "Lưu" | bị từ chối, lịch giá không đổi, hỏi mật khẩu mới |
| AC-FR39.7 | FR39 | edge | đã vào trang admin | đóng hẳn trình duyệt rồi mở lại `/admin` | phải nhập lại mật khẩu |
| AC-FR40.1 | FR40 | positive | đã có tài khoản "Bờm_9x" | nhập đúng tên và mật khẩu | vào đúng cảnh đang chơi dở, đứng theo BR19 |
| AC-FR40.2 | FR40 | negative | đã có tài khoản "Bờm_9x" | đăng ký "bờm_9X" | báo tên đã có người dùng, không tạo tài khoản |
| AC-FR40.3 | FR40 | negative | tên không tồn tại, hoặc tên đúng mà sai mật khẩu | đăng nhập | cả hai cùng báo "Tên hoặc mật khẩu không đúng" |
| AC-FR40.4 | FR40 | negative | đã sai 5 lần cho một tài khoản từ một địa chỉ mạng | nhập đúng trong 15 phút kế tiếp | bị từ chối, báo phải chờ; người chơi đó ở địa chỉ mạng khác vẫn vào được |
| AC-FR40.5 | FR40 | positive | đã đăng nhập | đóng trình duyệt, mở lại sau 1 ngày | vào thẳng; bấm "Đăng xuất" thì lần sau phải nhập lại |
| AC-FR40.6 | FR40 | negative | chưa đăng nhập | gọi thẳng server để vào cảnh, câu cá hoặc xem lịch giá cá | bị từ chối, không nhận được lịch giá hay dữ liệu của người chơi nào |
| AC-FR40.7 | FR40 | negative | màn đăng ký | nhập mật khẩu 7 ký tự | báo lỗi dưới ô nhập, không tạo tài khoản |
| AC-FR40.8 | FR40 | negative | một địa chỉ mạng đã tạo 5 tài khoản hôm nay | đăng ký tài khoản thứ 6 | bị từ chối, báo mai thử lại; đăng nhập tài khoản có sẵn vẫn được |
| AC-FR40.9 | FR40 | edge | lần chơi cuối cách đây 31 ngày | mở lại game | phải đăng nhập lại; tiến độ còn nguyên |
| AC-FR40.10 | FR40 | positive | đăng nhập ở hai máy | đổi mật khẩu trong menu ở máy 1, nhập đúng mật khẩu cũ | máy 1 chơi tiếp, máy 2 bị thoát; chỉ mật khẩu mới dùng được |
| AC-FR40.11 | FR40 | negative | đổi mật khẩu trong menu | nhập sai mật khẩu cũ, hoặc mật khẩu mới 7 ký tự | không đổi, báo lý do |
| AC-FR41.1 | FR41 | positive | A và B cùng ở Hồ Sinh Thái | A đi tới chỗ câu và quăng câu | B thấy A đi, tên A trên đầu, A cầm cần và phao của A trên nước |
| AC-FR41.2 | FR41 | negative | A ở phố, B ở Hồ Tròn | nhìn cảnh | không thấy nhau |
| AC-FR41.3 | FR41 | negative | A và B cùng cảnh | xem mọi dữ liệu server gửi cho B | không có Xu, giỏ cá, đồ đạc hay thống kê của A |
| AC-FR41.4 | FR41 | edge | A đứng đúng chỗ B muốn tới | B click vào đó | B đi tới bình thường, không bị cản; click vào A không mở gì |
| AC-FR41.5 | FR41 | edge | 60 người cùng ở phố | nhìn cảnh | vẽ 30 người gần nhất, cảnh vẫn đạt NFR1 |
| AC-FR41.6 | FR41 | positive | A và B cùng ở một hồ | A đổi bộ đồ; A ngồi gốc cây; A câu trượt | B thấy bộ đồ mới, thấy A ngồi, thấy mặt A buồn, mỗi thay đổi trong 1 giây |
| AC-FR41.7 | FR41 | positive | B đang ở Hồ Sinh Thái | A đi xe tới, rồi A đi về phố | A hiện ra ở bến xe, rồi biến mất khỏi cảnh, B không phải tải lại |
| AC-FR42.1 | FR42 | negative | người chơi có 100 Xu, dùng công cụ trình duyệt | sửa số Xu trên máy, rồi mua Cần trúc 500 Xu | server từ chối; Xu hiện lại là 100 |
| AC-FR42.2 | FR42 | negative | đang QTE | gửi thẳng "đã thắng" mà không gửi đủ phím đúng, hoặc phím cuối tới server muộn hơn hạn 501 ms | tính là thua |
| AC-FR42.3 | FR42 | negative | giỏ có 1 con cá | gửi yêu cầu bán con đó hai lần cùng lúc | chỉ cộng Xu một lần |
| AC-FR42.4 | FR42 | negative | đang chờ cá hoặc đang QTE | xem dữ liệu server gửi tới | không có giờ cá cắn trước khi cắn, không có loài và cân nặng trước khi có kết quả |
| AC-FR42.5 | FR42 | negative | đứng ở phố | gửi thẳng yêu cầu quăng câu, hoặc báo vị trí ở Hồ Tròn chưa trả vé | server từ chối, vị trí không đổi |
| AC-FR42.6 | FR42 | edge | mạng chậm 200 ms | bấm đúng cả chuỗi, phím cuối bấm trước hạn 100 ms | tính là thắng |
| AC-FR42.7 | FR42 | negative | một kết nối gửi hơn 20 thao tác mỗi giây trong 5 giây | tiếp tục gửi | kết nối bị ngắt, người khác không bị ảnh hưởng |
| AC-FR42.8 | FR42 | edge | đói; mạng chậm 200 ms; phím cuối là ↑ bị trễ 250 ms | bấm đúng phím cuối trước hạn 300 ms; lượt khác bấm trước hạn 200 ms | lượt đầu thắng, lượt sau thua |
| AC-FR43.1 | FR43 | negative | bản game đã build | tìm bảng tỉ lệ cá, giá cơ bản, giá cần trong file tải về | không có |
| AC-FR43.2 | FR43 | positive | bản cập nhật đổi giá Trà sữa trong cơ sở dữ liệu từ 85 lên 90 | mở Cô Hàng Rong | ghi 90 Xu và trừ đúng 90 Xu |
| AC-FR44.1 | FR44 | positive | đang đứng ở hồ | mất mạng 10 giây rồi có lại | hiện "Đang kết nối lại…", tự vào lại đúng vị trí, đang ngồi nghỉ thì vẫn ngồi; không phải đăng nhập lại |
| AC-FR44.2 | FR44 | negative | đang QTE | mất mạng 5 giây rồi có lại | lượt câu bị hủy, chỉ mất mồi |
| AC-FR44.3 | FR44 | edge | A mất mạng | chờ 30 giây | B cùng cảnh không còn thấy A |
| AC-FR44.4 | FR44 | edge | A mất mạng 60 giây | có mạng lại khi còn chỗ; lần khác khi đã đủ 100 người | còn chỗ thì tự vào đúng cảnh, đứng theo BR19; đủ người thì vào hàng chờ |
| AC-FR45.1 | FR45 | positive | 100 người online, C đứng đầu hàng chờ | một người thoát | C tự vào game trong 5 giây |
| AC-FR45.2 | FR45 | negative | 100 người online | C và D cùng đăng nhập | cả hai vào hàng chờ, thấy số 1 và 2; không ai vào game |
| AC-FR45.3 | FR45 | edge | A không thao tác 29 phút | thêm 1 phút | A bị cho ra, tiến độ đã lưu, có báo lý do và nút vào lại |
| AC-FR45.4 | FR45 | edge | 100 người online, A mất mạng | A có mạng lại trong 30 giây | A vào lại, không phải xếp hàng |
| AC-FR45.5 | FR45 | edge | 100 người online, A đang chơi | A mở thêm ở máy khác | máy mới vào chơi ngay, không xếp hàng; vẫn 100 người online |
| AC-FR45.6 | FR45 | edge | C ở số 1 trong hàng chờ | C mở thêm một tab | tab mới giữ số 1, tab cũ dừng; người sau vẫn là số 2 |
| AC-FR45.7 | FR45 | negative | C ở số 1, D ở số 2 | C bấm "Thoát", hoặc mất mạng 31 giây | D thành số 1; C vào lại thì đứng cuối hàng |
| AC-FR46.1 | FR46 | positive | người chơi quên mật khẩu | admin đặt lại, người chơi đăng nhập bằng mật khẩu tạm | phải đặt mật khẩu mới rồi mới vào; tiến độ còn nguyên |
| AC-FR46.2 | FR46 | positive | A đang chơi | admin khóa A | A bị đưa ra trong 5 giây, đăng nhập lại thì báo bị khóa; mở khóa thì vào được, tiến độ còn nguyên |
| AC-FR46.3 | FR46 | positive | A có tên phản cảm | admin đổi tên A | mọi người thấy tên mới; A đăng nhập bằng tên mới |
| AC-FR46.4 | FR46 | negative | đã có tài khoản "Bờm_9x" | admin đổi tên A thành "Bờm_9x" | không đổi, báo tên đã có người dùng |
| AC-FR46.5 | FR46 | positive | A đang chơi | admin đặt lại mật khẩu của A | A bị đưa ra trong 5 giây; mật khẩu cũ không dùng được |
| AC-FR46.6 | FR46 | negative | mật khẩu tạm đã dùng một lần, hoặc đã quá 24 giờ | đăng nhập bằng mật khẩu đó | bị từ chối |
| AC-FR46.7 | FR46 | positive | có tài khoản "Bờm_9x" | admin chọn xóa, gõ đúng "Bờm_9x" | tài khoản và mọi dữ liệu mất; tên đó đăng ký lại được với tiến độ mới |
| AC-FR46.8 | FR46 | negative | bảng xác nhận xóa đang mở | gõ sai tên | nút xóa mờ, không có gì bị xóa |
| AC-FR47.1 | FR47 | negative | hạn mức miễn phí trong ngày sắp hết (giả lập) | đang chơi | tiến độ được lưu, rồi hiện "Khu Câu Cá tạm đóng, mở lại lúc 7:00 giờ Việt Nam" |
| AC-FR47.2 | FR47 | positive | game đang tạm đóng | qua giờ mở lại, tải lại trang | vào game, tiến độ còn nguyên |
| AC-FR47.3 | FR47 | negative | game đang tạm đóng | khách mở link, hoặc người đang ở hàng chờ | thấy màn tạm đóng kèm giờ mở lại, không đăng ký hay vào được |
| AC-FR47.4 | FR47 | edge | game đang tạm đóng, hạn mức chưa hết hẳn | admin mở `/admin` | vào được, có ghi game đang tạm đóng |

## Business rules

| ID | Rule | Applies to | Source |
|----|------|------------|--------|
| BR1 | Tên dài 2–12 ký tự: chữ (có dấu tiếng Việt), số, dấu cách, gạch dưới. Bỏ dấu cách ở đầu và cuối trước khi đếm. Tên cũng là tên đăng nhập và không trùng nhau, không phân biệt chữ hoa, thường. | FR1, FR40, FR46 | Q48, Q116, đề xuất P18 |
| BR2 | Khởi đầu: 500 Xu, Cần tre 30/30, 10 mồi cơm, 2 mồi trùn, thể lực 100, độ no 100, giỏ và túi rỗng, ở phố. | FR1, FR22 | Q13, Q59 |
| BR3 | Bảng cần câu và bảng mồi ở dưới là giá trị chuẩn. | FR12, FR14 | GDD 6.1, GDD 6.2, Q18, Q61, Q67, Q78 |
| BR4 | Bảng cá và bảng hồ ở dưới là giá trị chuẩn khi nạp vào cơ sở dữ liệu lần đầu; các bảng khác cũng vậy (FR43). | FR7 | GDD 6.4, Q38, đề xuất P1 |
| BR5 | Vé xe tới Hồ Sinh Thái miễn phí. Hồ Mũi Đá: 50 Xu mỗi lượt đi hoặc 500 Xu mở mãi, Cần trúc chỉ là lời khuyên. Hồ Tròn: 150 Xu mỗi lượt đi hoặc 5.000 Xu mở mãi, bắt buộc có Cần sắt trở lên trong đồ đã sở hữu. Về phố luôn miễn phí nhưng vé lượt hết hiệu lực. Xu và hồ tới được lưu cùng lúc khi trả vé. F5 trong hồ không mất phí lại. | FR4 | Q7, Q43, Q45, Q56, Q60, Q61, Q86 |
| BR6 | Quăng câu cần đủ: đứng ở chỗ câu; còn ít nhất 1 mồi đang chọn; độ bền cần đang dùng > 0; thể lực > 0; giỏ dưới 20 con. Chỗ câu của Hồ Sinh Thái: dải sát mép ao ở bờ trái, dải sát mép ao ở bờ phải (cả hai trừ đoạn ngay đầu cầu) và mọi điểm trên mặt cầu. Hồ Mũi Đá: dải sát mép nước ở mép trái, mép phải và đầu mũi đá. Hồ Tròn: dải sát mép nước, trọn một vòng quanh hồ. Chỗ đứng của NPC, gốc cây và bến xe không phải chỗ câu. | FR5 | Q12, Q17, Q57, Q73, Q84, GDD 2 |
| BR7 | Thời gian chờ ngẫu nhiên đều trong 3–6 giây, nhân với (1 − mức giảm của mồi). | FR6 | GDD 6.2 |
| BR8 | Tỉ lệ Hiếm và VIP nhân với (1 + bonus cần + bonus mồi). Các hạng còn lại giảm theo cùng một hệ số để tổng là 100%. Chỗ câu trong hồ không đổi tỉ lệ. | FR7 | Q14, Q73 |
| BR9 | Chia trong hạng theo giá tăng dần: 1 loại 100%; 2 loại 70/30; 3 loại 60/30/10. Mỗi hạng ở một hồ có tối đa 3 loại. | FR7 | Q27, Q44 |
| BR10 | Chuỗi gồm số mũi tên ngẫu nhiên theo loại cá. Thời gian = thời gian cơ bản của cá + cộng thêm của cần. Sai thì về phím đầu, đồng hồ không dừng, sai lần 3 là thua. Xong chuỗi là thắng. | FR8 | Q10, Q11, GDD 6.1 |
| BR11 | Trừ sau mỗi lượt, thắng hay thua QTE như nhau: Rác/Thường -1 độ bền, -4 thể lực; Khá -1, -6; Hiếm/VIP -2, -9. Lỡ giật luôn -1 độ bền, -4 thể lực. Mọi lượt -3 độ no. Không giá trị nào xuống dưới 0. | FR10 | Q26, GDD 7.1 |
| BR12 | Đói/mệt là thể lực dưới 25 hoặc độ no dưới 25, xét lúc bắt đầu QTE. Khi đó ↑/↓ (W/S và nút trên màn hình) trễ ngẫu nhiên 180–320 ms. Phím bấm sau phải chờ phím trước được ghi nhận. Lúc ghi nhận = lúc bấm + độ trễ này (không đói/mệt thì độ trễ là 0). Thắng khi phím cuối được ghi nhận trước hạn; mạng chậm tính riêng theo BR27. | FR9 | Q28, Q64, GDD 7.2 |
| BR13 | Thứ tự ưu tiên biểu cảm: giật mình khi cá cắn; vui hoặc buồn trong 1.5 giây sau kết quả; ngồi nghỉ; ngáp khi chờ quá 2.5 giây; mệt/đói; bình thường. Vừa đói vừa mệt thì hiện 🍖. | FR11 | Q32, Q75, GDD 4.2, đề xuất P2 |
| BR14 | Sửa cần đã có với giá mỗi điểm theo bảng cần; không đủ Xu thì sửa số điểm đủ tiền. Khi Cần tre còn 0 độ bền và người chơi có dưới 10 Xu, Lão Ngư hoặc Tiệm Câu sửa miễn phí 10 điểm cho Cần tre. | FR13, FR31 | Q9, Q50, Q89, đề xuất P3 |
| BR15 | Cân nặng ngẫu nhiên đều trong khoảng của loài, làm tròn 0.01 kg. Giá = giá cơ bản × (0.5 + (cân nặng − min) / (max − min)), làm tròn tới Xu gần nhất. Đây là giá thường, tính lúc câu được và không đổi; giá bán theo BR21. | FR16 | Q15, Q100, đề xuất P7 |
| BR16 | Mỗi ngày theo giờ Việt Nam của server bốc 3 việc khác nhau trong 6 việc: câu 10 con bất kỳ; câu 3 con Khá; câu 1 con Hiếm hoặc VIP; bán cá được 500 Xu; thắng 5 QTE không sai phím; câu 5 con ở một hồ chỉ định. Hồ chỉ định phải miễn phí hoặc đã mở mãi. Thưởng 100 Xu mỗi việc, đủ 3 thêm 200 Xu, tự cộng. Rác tính là 1 con. | FR18 | Q39, Q40, Q42, Q52, đề xuất P4 |
| BR17 | Chơi lại từ đầu xóa mọi tiến độ và kỷ lục câu cá, giữ tài khoản, tên, số phiên, số phút, ngày chơi, cài đặt âm thanh, và nhiệm vụ cùng thưởng đã nhận trong ngày. Nếu hồ chỉ định không còn mở thì đổi thành Hồ Sinh Thái, giữ số đếm. | FR22 | Q33, Q49, Q52, Q68, đề xuất P8 |
| BR18 | Một phiên kết thúc khi đã 30 phút không có thao tác; F5, đóng rồi mở lại trong 30 phút vẫn là phiên cũ. Phiên thuộc về ngày nó bắt đầu. Chỉ cộng thời gian khi tab đang hiện và có thao tác trong 2 phút gần nhất. Ngày chơi là ngày theo giờ Việt Nam của server có ít nhất 1 lượt câu. Lưu số phiên và số giây theo từng ngày; phút trung bình = tổng phút chia số phiên. Kỷ lục hiện cùng màn nhưng là của ván đang chơi. | FR25 | Q2, Q62, đề xuất P5 |
| BR19 | Vào phố thì đứng giữa phố; vào hồ hoặc F5 trong hồ thì đứng cạnh bến xe của hồ. | FR3, FR4, FR19 | đề xuất P9, Q83 |
| BR20 | Trời theo giờ máy: 7:00–16:30 là ngày; từ 16:30 ngả dần sang hoàng hôn, rõ nhất từ 17:30 tới 18:15; từ 18:15 tối dần, tới 19:15 là đêm hẳn; 4:45–7:00 là bình minh. Giữa các mốc thì đổi dần. Giờ trong ngày chỉ đổi hình, không đổi tỉ lệ cá, thời gian chờ, độ khó hay giá thường. Khung giờ tăng giá là luật riêng ở BR21, theo giờ Việt Nam. | FR30 | Q85, đề xuất P11 |
| BR21 | Giá bán = giá thường × mức nhân của khung giờ đang áp dụng cho loài đó, làm tròn từng con tới Xu gần nhất; ngoài khung hoặc server không đọc được lịch thì mức nhân là 1. Khung tính từ đúng giờ đầu tới trước giờ cuối, theo giờ Việt Nam (UTC+7) lấy từ server, lặp lại mỗi ngày. Giá chốt khi bảng hỏi lại mở ra và giữ trong 2 phút, quá thì phải đồng ý giá mới. Nhiệm vụ bán cá tính theo số Xu nhận được. | FR36, FR37 | Q99, Q100, Q105, Q107, Q108, đề xuất P13, P14 |
| BR22 | Mỗi loài có 0–3 khung giờ. Mỗi khung có giờ đầu, giờ cuối theo bước 15 phút và mức nhân từ x1,1 tới x3,0 theo bước 0,1. Khung được vắt qua 0 giờ; giờ đầu khác giờ cuối. Các khung của cùng một loài không chồng giờ, nối nhau thì được. Rác cũng đặt được. | FR38 | Q103, Q106, đề xuất P15 |
| BR23 | Nhập sai mật khẩu admin 5 lần trong 15 phút từ một địa chỉ mạng thì mọi lần thử từ địa chỉ đó bị từ chối trong 15 phút, kể cả nhập đúng. Vào đúng thì xóa số lần sai. Yêu cầu không có mật khẩu bị từ chối nhưng không tính là lần sai. Đăng nhập giữ tới khi đóng trình duyệt; đổi mật khẩu admin thì mất hiệu lực ngay. Trang admin đóng khi chưa đặt mật khẩu admin hoặc khi server không đếm được số lần sai. | FR39 | Q102, Q110, Q111, Q112, đề xuất P17 |
| BR24 | Mật khẩu người chơi dài 8–64 ký tự. Sai 5 lần trong 15 phút cho cùng một tài khoản từ một địa chỉ mạng thì phải chờ 15 phút. Mỗi địa chỉ mạng tạo tối đa 5 tài khoản mỗi ngày. Đăng nhập giữ 30 ngày kể từ lần chơi cuối, hoặc tới khi đăng xuất, đổi mật khẩu hay bị khóa. Mật khẩu tạm do admin đặt chỉ dùng được một lần, trong 24 giờ. | FR40, FR46 | Q116, Q125, đề xuất P18, P19 |
| BR25 | Server ghi tiến độ mỗi 60 giây khi có thay đổi và ngay khi người chơi thoát, mất mạng, mua cần, mở mãi hồ hoặc chơi lại từ đầu. Mỗi lần ghi là trọn tiến độ của người đó tại một thời điểm. Chữ "lưu" ở các chỗ khác trong SPEC hiểu theo luật này. | FR19, FR20 | Q124 |
| BR26 | Thấy người cùng cảnh: nhân vật, bộ đồ, tên, hướng đi, cầm cần, phao, ngồi nghỉ và biểu cảm. Không thấy Xu, giỏ cá, đồ đạc, cá vừa câu. Người chơi không cản đường nhau. Cảnh có nhiều người thì vẽ tối đa 30 người gần nhất. | FR41 | Q115, đề xuất P20 |
| BR27 | Server giữ và tính: vị trí, Xu, đồ, giỏ cá, thể lực, độ no, thời gian chờ, loài và cân nặng cá, chuỗi QTE, độ trễ phím khi đói/mệt, giá, nhiệm vụ. Server chỉ gửi giờ cá cắn khi cá cắn, gửi loài và cân nặng khi có kết quả. Trình duyệt báo lúc bấm; server tính lúc ghi nhận theo BR12 rồi so với hạn. Tin phải tới server trước hạn cộng 500 ms, quá thì tính là không bấm; lúc bấm báo sớm hơn lúc server gửi đề thì bỏ. Lệnh giật cũng vậy với hạn 2.5 giây. Kết nối gửi hơn 20 thao tác mỗi giây trong 5 giây thì bị ngắt. | FR42 | Q117, đề xuất P21 |
| BR28 | Mất kết nối thì lượt câu đang dở bị hủy, chỉ mất mồi. Chỗ trong game giữ 30 giây; quá thì nhân vật biến mất và chỗ nhường cho người khác. Trình duyệt tự thử nối lại tới khi được. | FR44, FR45 | Q121, Q122 |
| BR29 | Tối đa 100 người trong game, tính cả người đang mất mạng dưới 30 giây. Mỗi tài khoản chiếm một chỗ, trong game hoặc trong hàng chờ; mở ở nơi khác thì nơi mới nhận đúng chỗ đó. Hàng chờ theo thứ tự tới; mất mạng quá 30 giây hoặc bấm "Thoát" thì mất chỗ trong hàng. Không thao tác 30 phút thì bị cho ra, kể cả đang ngồi nghỉ. Thao tác là click, phím hoặc nút có tác dụng trong game hay bảng; rê chuột không tính. Cách hiểu này dùng cho cả BR18. | FR45, FR21, FR25 | Q114, Q122, đề xuất P26 |
| BR30 | Server tự theo dõi mức dùng; tới 95% một hạn mức miễn phí của ngày thì lưu tiến độ mọi người và tạm đóng tới 0 giờ UTC (7 giờ sáng giờ Việt Nam). Khi tạm đóng, khách, người ở hàng chờ và người chơi đều thấy màn tạm đóng và không đăng ký, đăng nhập được; `/admin` vẫn mở tới khi hạn mức hết hẳn. | FR47 | Q123, đề xuất P22 |

**Bảng cần câu**

| Key | Tên | Giá (Xu) | Độ bền | Cộng thời gian QTE | Bonus hiếm | Sửa mỗi điểm (Xu) |
|----|-----|----------|--------|--------------------|------------|-------------------|
| `bamboo_old` | Cần tre | 0 | 30 | +0.0s | +0% | 1 |
| `bamboo_pro` | Cần trúc | 500 | 60 | +1.2s | +5% | 2 |
| `iron_rod` | Cần sắt | 3.000 | 100 | +2.2s | +10% | 4 |
| `carbon_rod` | Cần carbon | 12.000 | 150 | +3.0s | +15% | 7 |
| `vip_rod` | Cần VIP Hoàng Kim | 63.000 | 220 | +4.0s | +22% | 12 |

**Bảng mồi**

| Key | Tên | Giá gói 5 mồi (Xu) | Giảm thời gian chờ | Bonus hiếm |
|----|-----|--------------------|--------------------|------------|
| `rice` | Mồi cơm | miễn phí khi hết | 0% | +0% |
| `worm` | Mồi trùn | 50 | 15% | +10% |
| `shrimp` | Mồi tép | 150 | 30% | +22% |
| `vip_bait` | Mồi VIP | 200 | 45% | +38% |

**Bảng đồ ăn** (giữ nguyên GDD 6.3)

| Key | Tên | Giá (Xu) | Thể lực | Độ no |
|----|-----|----------|---------|-------|
| `water` | Nước lọc | 25 | +25 | +5 |
| `bread` | Bánh mì | 40 | +10 | +35 |
| `milk_tea` | Trà sữa | 85 | +45 | +25 |
| `combo_lunch` | Cơm hộp thập cẩm | 150 | +70 | +80 |
| `energy_drink` | Nước tăng lực | 120 | +85 | +10 |

**Bảng cá** (★ là loài mới, đề xuất P1)

| Key | Tên | Hạng | Số phím | Thời gian | Cân nặng (kg) | Giá cơ bản (Xu) | Hồ |
|----|-----|------|---------|-----------|---------------|-----------------|----|
| `boot` | Giày cũ | Rác | 3 | 4.5s | 0.5–1.2 | 5 | cả ba |
| `old_can` | Lon nước cũ ★ | Rác | 3 | 4.5s | 0.1–0.4 | 3 | cả ba |
| `ca_ro` | Cá rô đồng | Thường | 3 | 4.2s | 0.3–1.1 | 35 | Sinh Thái |
| `ca_chep` | Cá chép vàng | Thường | 4 | 4.8s | 0.8–2.5 | 60 | cả ba |
| `ca_dieu_hong` | Cá diêu hồng ★ | Thường | 4 | 4.7s | 0.6–2.0 | 70 | Mũi Đá, Tròn |
| `ca_loc` | Cá lóc bông | Khá | 4 | 4.5s | 1.2–3.8 | 120 | Sinh Thái, Mũi Đá |
| `ca_tre` | Cá trê phi | Khá | 5 | 5.2s | 1.5–4.2 | 155 | cả ba |
| `ca_chim` | Cá chim ★ | Khá | 5 | 5.0s | 1.0–3.5 | 175 | Mũi Đá, Tròn |
| `ca_lang` | Cá lăng ★ | Khá | 5 | 5.0s | 2.0–6.0 | 190 | Tròn |
| `ca_map` | Cá mập con | Hiếm | 6 | 5.6s | 5.0–14.0 | 450 | cả ba |
| `ca_tam` | Cá tầm ★ | Hiếm | 6 | 5.6s | 6.0–18.0 | 520 | Mũi Đá, Tròn |
| `ca_ho` | Cá hô khổng lồ ★ | Hiếm | 7 | 6.0s | 10.0–30.0 | 680 | Tròn |
| `ca_rong` | Cá rồng huyết long | VIP | 7 | 6.0s | 3.5–9.5 | 1.100 | Mũi Đá |
| `ca_vang_vip` | Cá Koi Hoàng Kim | VIP | 8 | 6.4s | 4.0–11.0 | 1.800 | Mũi Đá, Tròn |
| `ca_hai_tuong` | Cá hải tượng ★ | VIP | 8 | 6.3s | 15.0–40.0 | 2.400 | Tròn |
| `ca_than` | Cá thần Nguyệt Quang ★ | VIP | 9 | 6.8s | 5.0–15.0 | 3.500 | Tròn |

**Bảng hồ**

| Key | Tên | Rác | Thường | Khá | Hiếm | VIP | Cảnh |
|----|-----|-----|--------|-----|------|-----|------|
| `lake_eco` | Hồ Sinh Thái | 5% | 60% | 30% | 5% | 0% | ao chữ nhật, cầu gỗ nối hai bờ |
| `lake_deep` | Hồ Mũi Đá | 5% | 30% | 40% | 20% | 5% | hồ lớn, lối đá xám nhô ra giữa nước, không có cầu |
| `lake_moon` | Hồ Tròn (đề xuất P1) | 5% | 25% | 42% | 22% | 6% | hồ tròn có vòi phun, lối đá đi trọn một vòng, không có cầu |

Mỗi hồ có sơ đồ riêng (Q84). Cả ba đều có bến xe, 3 NPC, gốc cây có ghế, và nhìn ra thành phố ở phía xa. Khóa `lake_deep`, `lake_moon` và `village` giữ nguyên trong code và cơ sở dữ liệu.

**Đề xuất của người viết, cần chủ dự án duyệt cùng SPEC**

- P1: tên, tỉ lệ và cảnh của Hồ Tròn; 8 loài mới; cách xếp cá vào hồ.
- P2: thứ tự ưu tiên biểu cảm và 1.5 giây vui/buồn.
- P3: "không đủ Xu để sửa" nghĩa là dưới 10 Xu.
- P4: rác được tính là 1 con trong nhiệm vụ đếm cá.
- P5: mốc 30 phút, 2 phút và cách tính ngày chơi trong thống kê.
- P6: 3–5 bảng hướng dẫn.
- P7: giá thường của cá chốt lúc câu được, không đổi về sau; giá bán có thể cao hơn theo BR21 (Q100).
- P8: đổi hồ chỉ định khi chơi lại từ đầu; lượt câu vắt qua 0 giờ tính cho nhiệm vụ mới (EC5).
- P9: điểm nhân vật xuất hiện trong mỗi cảnh.
- P11: các mốc giờ ở BR20, thêm bình minh, và trời chỉ đổi hình chứ không đổi luật (giờ giá cao là luật riêng, BR21).
- P10: điều kiện đo ở NFR1, NFR2 và NFR6 (máy tham chiếu, mạng 10 Mbps, giả định mô phỏng).
- P12: khung phóng tối đa 2 lần để hình không nặng (Q94).
- P13: giờ Việt Nam lấy từ server nên chỉnh đồng hồ máy không đổi được khung giờ; bảng hỏi lại giữ giá 2 phút.
- P14: nhiệm vụ "bán cá được 500 Xu" tính cả phần tăng giá; giá ở giỏ cá trong Hành trang và lúc câu được là giá thường.
- P15: bước 15 phút và 0,1; khung được vắt qua 0 giờ; rác cũng đặt được khung giờ.
- P16: mục tiêu kinh tế NFR6 đo khi không có khung giờ nào (đã chốt ở Q113). Đặt nhiều khung cao thì người chơi mua hết đồ nhanh hơn; admin tự cân nhắc, game không chặn.
- P17: ở BR23, những lần không tính là sai và các trường hợp trang admin tự đóng (áp dụng cả cho số lần sai của người chơi): số lần sai theo địa chỉ mạng chỉ giữ tối đa 24 giờ.
- P18: tên nhân vật cũng là tên đăng nhập, không trùng nhau; mật khẩu 8–64 ký tự; không hỏi email.
- P19: chờ 15 phút sau 5 lần sai, 5 tài khoản mỗi địa chỉ mạng mỗi ngày, đăng nhập giữ 30 ngày, mật khẩu tạm 24 giờ.
- P20: vẽ tối đa 30 người gần nhất; người khác chỉ thấy hình dáng và tên, không thấy tài sản hay cá vừa câu.
- P21: bù mạng chậm tối đa 500 ms; chặn kết nối gửi hơn 20 thao tác mỗi giây.
- P22: tạm đóng ở 95% hạn mức để còn chỗ lưu tiến độ.
- P23: ngày của nhiệm vụ và thống kê theo giờ Việt Nam của server, thay giờ máy (Q40, Q42, và Q105 phần nói nhiệm vụ vẫn theo giờ máy), vì server quyết nhiệm vụ. Trời ngày đêm vẫn theo giờ máy (Q85) vì chỉ là hình.
- P24: thống kê xem trong game, bỏ nút sao chép gửi chủ dự án, vì server đã có số liệu.
- P25: tải mục tiêu ở NFR9 và NFR10.
- P26: mất chỗ trong hàng chờ sau 30 giây mất mạng; định nghĩa "thao tác" ở BR29; khi tạm đóng thì `/admin` vẫn mở tới khi hạn mức hết hẳn.

## Roles & permissions

| Action / resource | Người chơi | Chủ dự án | Khách |
|-------------------|-----------|-----------|----------|
| Tải trang đăng nhập | ✅ | ✅ | ✅ |
| Chơi game | ✅ khi đã đăng nhập, chưa bị khóa | ✅ bằng tài khoản người chơi | ❌ (AC-FR40.6) |
| Đặt lại mật khẩu, khóa, đổi tên, xóa tài khoản người chơi | ❌ (AC-FR39.2) | ✅ khi có mật khẩu admin | ❌ (AC-FR39.2) |
| Đặt, đổi mật khẩu admin | ❌ | ✅ trên hosting | ❌ |
| Đọc tiến độ | own (AC-FR41.3) | ❌ | ❌ |
| Đổi tiến độ | chỉ qua thao tác trong game (AC-FR42.1) | ❌ | ❌ |
| Đọc thống kê | own (AC-FR25.5) | số tổng | ❌ |
| Đọc lịch giá cá | ✅ khi đã đăng nhập | ✅ | ❌ (AC-FR40.6) |
| Vào `/admin`, đổi lịch giá cá | ❌ (AC-FR39.2) | ✅ khi có mật khẩu admin | ❌ (AC-FR39.2) |

## Data requirements

Mọi dữ liệu nằm trong cơ sở dữ liệu SQLite trên server (Q98, Q114). Trình duyệt chỉ giữ dấu hiệu đăng nhập và cài đặt âm thanh. Mỗi tài khoản có một Save. Các bảng chỉ số ở Business rules cũng nằm trong cơ sở dữ liệu (FR43).

| Entity | Field | Type | Required | Constraints / validation | Notes |
|--------|-------|------|----------|--------------------------|-------|
| Account | name | string | yes | BR1, duy nhất | cũng là tên đăng nhập |
| Account | passwordHash | string | yes | không lưu mật khẩu gốc | |
| Account | status, mustChangePassword | enum(active, locked), bool | yes | | FR46 |
| Account | createdAt, lastPlayedAt | timestamp | yes | | chỉ số thành công, hạn đăng nhập |
| Setting | openDate | date | yes | giờ Việt Nam | ngày mở game, admin đặt; mốc của chỉ số thành công |
| Session | mã đăng nhập dạng băm, tài khoản, hạn | string, string, timestamp | yes | BR24 | mất khi đăng xuất, đổi mật khẩu, bị khóa |
| Save | version | int | yes | = 1 | |
| Save | profile.name | string | yes | BR1 | theo Account.name |
| Save | profile.gender | enum(male, female) | yes | | trống khi đang chọn lại nhân vật (AC-FR22.4) |
| Save | profile.outfitId | string | yes | 1 trong 3 bộ của giới tính | |
| Save | currency.xu | int | yes | ≥ 0 | |
| Save | stats.stamina, stats.hunger | int | yes | 0–100 | hunger là độ no: 100 là no, 0 là đói |
| Save | location.sceneId | enum(village, lake_eco, lake_deep, lake_moon) | yes | | thay `currentLakeId` của GDD |
| Save | location.unlockedLakes | string[] | yes | luôn có `lake_eco` | chỉ hồ mở mãi |
| Save | equipment.equippedRodId | string | yes | phải là cần đã có | |
| Save | equipment.rods | map id → durability | yes | 0 đến độ bền tối đa của cần | luôn có `bamboo_old` |
| Save | equipment.selectedBaitId, equipment.baits | string, map id → int | yes | số mồi ≥ 0 | |
| Save | foodBag | string[] | yes | tối đa 10 món | thêm so với GDD |
| Save | basket | Fish[] | yes | tối đa 20 con | |
| Fish | speciesId, weight, value | string, number, int | yes | BR15 | value là giá thường; tên và hạng tra từ bảng cá |
| Save | quests.date, quests.items, quests.bonusPaid | date, Quest[3], bool | yes | BR16 | giữ lại khi chơi lại từ đầu |
| Quest | type, target, progress, lakeId, rewarded | string, int, int, string, bool | yes | lakeId chỉ có ở việc theo hồ | |
| Save | records.totalCaught, records.totalMissed, records.heaviestFishKg | int, int, number | yes | ≥ 0 | xóa khi chơi lại từ đầu |
| Save | telemetry.days | map ngày → sessions, activeSeconds, casts | yes | BR18 | giữ lại khi chơi lại từ đầu |
| Save | telemetry.lastInputAt | timestamp | yes | BR18 | để biết phiên cũ hay mới |
| Save | settings.guideSeen | bool | yes | | âm thanh nằm ở trình duyệt |
| PriceWindow | speciesId | string | yes | có trong bảng cá | tối đa 3 khung mỗi loài |
| PriceWindow | startMinute, endMinute | int | yes | 0–1425, chia hết cho 15, khác nhau | phút trong ngày, giờ Việt Nam |
| PriceWindow | multiplier | số có 1 chữ số thập phân | yes | 1,1–3,0 | |
| LoginAttempt | địa chỉ mạng dạng băm, tài khoản, số lần sai, số tài khoản đã tạo, thời điểm | string, int, timestamp | yes | BR23, BR24 | cho cả admin và người chơi; xóa sau tối đa 24 giờ |

```mermaid
erDiagram
  ACCOUNT ||--|| SAVE : has
  ACCOUNT ||--o{ SESSION : opens
  SAVE ||--o{ FISH : basket
  SAVE ||--|{ ROD : owns
  SAVE ||--|{ QUEST : daily
  SAVE ||--o{ FOOD : bag
  SPECIES ||--o{ PRICE_WINDOW : boosts
  SPECIES ||--o{ FISH : kind
```

- **Retention / deletion:** tài khoản và tiến độ giữ tới khi admin xóa theo yêu cầu của người chơi (FR46); xóa là mất hẳn cả phiên đăng nhập, thống kê và bản hỏng. Bản hỏng cất riêng tới khi chủ dự án sửa hoặc xóa. Lịch giá giữ tới khi admin xóa.
- **Migration of existing data:** none. Bản chơi một mình chưa phát hành (Q118), bản lưu localStorage khi thử không chuyển sang.

## State model

```mermaid
stateDiagram-v2
  [*] --> Free
  Free --> Walking : click
  Walking --> Free : arrive
  Walking --> PanelOpen : reach NPC, shop, town bus stop or board
  PanelOpen --> Free : close
  PanelOpen --> SceneChange : ride
  Walking --> SceneChange : reach lake bus stop
  SceneChange --> Free : loaded
  Walking --> Resting : reach tree
  Resting --> Walking : click elsewhere
  Free --> PanelOpen : HUD panel
  Walking --> PanelOpen : HUD panel
  Free --> Waiting : cast
  Waiting --> Bite : fish bites
  Bite --> Qte : hook
  Bite --> Result : timeout
  Qte --> Result : win or lose
  Result --> Free : 1.5 s
```

| From | Event | Guard | To | Side effects |
|------|-------|-------|----|--------------|
| Free | click điểm đến | không có bảng nào mở | Walking | |
| Free hoặc Walking | mở bảng không cần đi tới (Hành trang, Nhiệm vụ, Thống kê, đổi đồ, cài đặt, hướng dẫn) | — | PanelOpen | đang đi thì đứng lại |
| Resting | mở hoặc đóng bảng không cần đi tới | — | Resting | vẫn hồi chỉ số (Q76) |
| Walking | tới bến xe ở hồ bằng vé lượt | — | PanelOpen | hỏi "Về phố là hết vé" |
| PanelOpen | đồng ý về phố | — | SceneChange | hết vé |
| Free, Walking hoặc Resting | bấm nút nhanh NPC | ở hồ; ở phố chỉ có nút của Lão Ngư (FR29) | Walking | đang nghỉ thì dừng hồi; đang đi thì đổi đích; có bảng đang mở thì nút không bấm được |
| Resting | ẩn hoặc hiện lại tab | — | Resting | ẩn thì tạm dừng hồi, hiện lại thì hồi tiếp (Q79) |
| Walking | click điểm khác | — | Walking | đổi đích |
| Walking | tới mặt đất hoặc cầu | — | Free | |
| Walking | tới NPC, Tiệm Câu, bảng nhiệm vụ hoặc bến xe ở phố | — | PanelOpen | mở bảng tương ứng |
| Walking | tới bến xe ở hồ miễn phí hoặc đã mở mãi | — | SceneChange | về phố miễn phí |
| PanelOpen | đóng bảng | — | Free | |
| PanelOpen | chọn hồ miễn phí hoặc đã mở mãi | BR5 | SceneChange | lưu cảnh mới |
| PanelOpen | bấm mua, bán, sửa có phí hoặc vé có phí | đủ điều kiện | PanelOpen (hỏi lại) | chưa đổi gì (FR32) |
| PanelOpen (hỏi lại) | đồng ý | đủ điều kiện | PanelOpen; mua vé thì SceneChange | trừ hoặc cộng Xu, lưu; vé thì lưu Xu cùng cảnh mới |
| PanelOpen (hỏi lại) | "Thôi" hoặc Esc | — | PanelOpen | về bảng trước, không đổi gì |
| SceneChange | cảnh sẵn sàng | — | Free | đặt nhân vật theo BR19 |
| Walking | tới gốc cây | ở hồ | Resting | cứ 3 giây hồi chỉ số |
| Resting | click chỗ khác | — | Walking | dừng hồi |
| Free | quăng câu | BR6 | Waiting | trừ 1 mồi, lưu |
| Waiting | hết thời gian chờ | — | Bite | chọn loài cá, phát tiếng |
| Bite | giật trong 2.5 giây | — | Qte | tạo chuỗi, xét đói/mệt |
| Bite | quá 2.5 giây | — | Result | trừ mức lỡ giật, lưu |
| Qte | xong chuỗi | — | Result | thêm cá, trừ theo hạng, tính nhiệm vụ, lưu |
| Qte | sai lần 3 hoặc hết giờ | — | Result | trừ theo hạng, lưu |
| Result | hết 1.5 giây | — | Free | |

Kết nối và tài khoản, bao ngoài các trạng thái trong cảnh ở trên:

```mermaid
stateDiagram-v2
  [*] --> LoggedOut
  LoggedOut --> MustChangePassword : temporary password
  MustChangePassword --> Entering : new password set
  LoggedOut --> Entering : login or register
  Entering --> Playing : slot free
  Entering --> Queued : 100 online
  Queued --> Playing : first in queue and slot free
  Queued --> LoggedOut : leave
  Playing --> Reconnecting : connection lost
  Reconnecting --> Playing : back within 30 s
  Reconnecting --> Entering : back after 30 s
  Playing --> Replaced : opened elsewhere
  Playing --> Kicked : idle 30 min
  Playing --> LoggedOut : logout, locked, deleted, password reset
  Playing --> Closed : daily quota
  Closed --> LoggedOut : 7 00 Vietnam time
```

| From | Event | Guard | To | Side effects |
|------|-------|-------|----|--------------|
| LoggedOut | đăng nhập hoặc đăng ký đúng | không bị khóa | Entering | còn đăng nhập thì vào thẳng bước này |
| LoggedOut | đăng nhập bằng mật khẩu tạm | còn hạn, chưa dùng | MustChangePassword | |
| Entering | vào game | dưới 100 người, hoặc tài khoản đang giữ một chỗ | Playing | nơi cũ thành Replaced |
| Entering | vào game | đủ 100 người | Queued | |
| Queued | có chỗ | đứng đầu hàng | Playing | |
| Queued | thoát, hoặc mất mạng quá 30 giây | — | LoggedOut | mất chỗ; vẫn nhớ đăng nhập |
| Playing | mất mạng | — | Reconnecting | hủy lượt câu, lưu |
| Reconnecting | có mạng | trong 30 giây | Playing | giữ vị trí |
| Reconnecting | có mạng | sau 30 giây | Entering | chỗ đã nhường, đứng theo BR19 |
| Playing | mở ở nơi khác | — | Replaced | nơi cũ dừng, tải lại thì về Entering |
| Playing | không thao tác 30 phút | — | Kicked | lưu; bấm vào lại thì về Entering |
| Playing | đăng xuất, bị khóa, bị xóa, bị đặt lại mật khẩu | — | LoggedOut | lưu, trừ khi bị xóa |
| Mọi trạng thái | tới 95% hạn mức ngày | — | Closed | lưu |

Ở mọi trạng thái, mất kết nối thì khóa thao tác tới khi nối lại (BR28): lượt câu từ Waiting đến Qte bị hủy và về Free, các trạng thái khác giữ nguyên.

Từ Waiting đến Result, mọi click đi lại, mở cửa hàng, dùng đồ và đổi trang bị đều bị bỏ qua.

## Interfaces

| Kind | Name | Direction | Consumer / provider | FRs |
|------|------|-----------|---------------------|-----|
| UI | trang game tỉ lệ 960x580 | inbound | người chơi | FR1–FR26, FR28–FR37, FR40–FR47 |
| Storage | cơ sở dữ liệu SQLite trên Cloudflare | cả hai | server game | FR19, FR20, FR25, FR36, FR38, FR40, FR43 |
| Storage | localStorage: cài đặt âm thanh | cả hai | trình duyệt | FR24 |
| Realtime | kết nối hai chiều giữa game và server | cả hai | trình duyệt đã đăng nhập | FR21, FR36, FR37, FR41–FR45, FR47 |
| API | đăng ký, đăng nhập, đăng xuất, đổi mật khẩu | inbound | trang game | FR40 |
| UI | trang `/admin` | inbound | chủ dự án | FR25, FR38, FR39, FR46 |
| API | khung giờ, tài khoản, thống kê | inbound | trang admin | FR25, FR38, FR39, FR46 |

## UI & screens

| ID | Screen | Roles | States | FRs |
|----|--------|-------|--------|-----|
| SCR1 | Đăng ký và tạo nhân vật | Khách, Người chơi | trống, tên sai, tên đã có, mật khẩu sai luật, đang gửi, quá số tài khoản mỗi ngày, lỗi server hoặc mất mạng, chọn lại nhân vật sau khi chơi lại từ đầu | FR1, FR22, FR40 |
| SCR2 | Hướng dẫn | Người chơi | từng bảng, bỏ qua | FR2 |
| SCR3 | Phố: bến xe buýt, Tiệm Câu, bảng nhiệm vụ, hai người qua đường | Người chơi | bình thường, xe đang chạy, bình minh, ngày, hoàng hôn, đêm | FR3, FR4, FR30, FR31, FR34 |
| SCR4 | Bảng tuyến xe ở bến: mỗi hồ một dòng có tên, điều kiện, nút "Đi một lượt" và nút "Mở mãi"; bảng hỏi khi về phố | Người chơi | miễn phí, đủ điều kiện, đã mở mãi, thiếu Xu, thiếu cần, hỏi khi về | FR4 |
| SCR5 | Hồ (3 cảnh, mỗi hồ một sơ đồ theo BR6): nước, chỗ câu, 3 NPC, gốc cây, bến xe về phố, biển ghi tên hồ, hoa súng và hoa sen | Người chơi | đi lại, chờ, cá cắn, QTE, kết quả, nghỉ, bình minh, ngày, hoàng hôn, đêm | FR3, FR5, FR6, FR8, FR9, FR11, FR17, FR30, FR34 |
| SCR6 | Lão Ngư, cũng là bảng của Tiệm Câu | Người chơi | mua, sửa, mồi, thiếu Xu, sửa miễn phí | FR12, FR13, FR14, FR31 |
| SCR7 | Cô Bán Hàng Rong | Người chơi | bình thường, thiếu Xu, túi đầy | FR15 |
| SCR8 | Thương Lái, có bảng giá theo giờ | Người chơi | đang tải lịch, có cá, giỏ rỗng, có loài đang tăng giá, không có khung giờ nào, server không đọc được lịch | FR16, FR36, FR37 |
| SCR9 | Hành trang: cần, mồi, túi đồ ăn, giỏ cá | Người chơi | bình thường, rỗng | FR12, FR14, FR15 |
| SCR10 | Nhiệm vụ hằng ngày | Người chơi | đang làm, xong, đủ 3 | FR18 |
| SCR11 | Đổi bộ đồ | Người chơi | xem trước, đã đổi | FR23 |
| SCR12 | Thống kê | Người chơi | đang tải, bình thường, lỗi | FR25 |
| SCR13 | HUD và thanh dưới | Người chơi | bình thường, cảnh báo dưới 25, tắt tiếng; nút chính: quăng, mờ kèm lý do, đang đi, đang chờ, giật (Q91) | FR24, FR26, FR28, FR29 |
| SCR17 | Hỏi lại trước khi mua, bán: món, giá, số Xu hiện có và còn lại | Người chơi | mua, sửa có phí, bán, vé xe có phí | FR32 |
| SCR18 | Thẻ nạp năng lượng khi ăn uống | Người chơi | đang chạy, giảm chuyển động | FR35 |
| SCR14 | Thông báo lỗi lưu, đang mở ở nơi khác, xác nhận chơi lại | Người chơi | chưa lưu được, tiến độ hỏng (chơi mới hoặc để sau), nơi khác, xác nhận | FR20, FR21, FR22 |
| SCR15 | Màn tải | Người chơi | đang tải, tải lỗi kèm nút thử lại | FR26 |
| SCR16 | Menu: đổi bộ đồ, thống kê, hướng dẫn, âm thanh, đổi mật khẩu, chơi lại từ đầu, đăng xuất | Người chơi | bình thường | FR2, FR22, FR23, FR24, FR25, FR40 |
| SCR19 | Trang admin: danh sách loài cá và khung giờ | Chủ dự án | hỏi mật khẩu, sai mật khẩu, phải chờ 15 phút, trang bị đóng, đang tải, bình thường, chưa lưu, đang lưu, đã lưu, nhập sai, lỗi server | FR38, FR39 |
| SCR20 | Đăng nhập | Khách | trống, sai, phải chờ 15 phút, bị khóa, phải đặt mật khẩu mới, đang gửi, lỗi server hoặc mất mạng | FR40, FR46 |
| SCR21 | Hàng chờ | Người chơi | số thứ tự, sắp vào, mất mạng | FR45 |
| SCR22 | Phủ màn khi không chơi được | Khách, Người chơi | đang kết nối lại, bị cho ra vì không thao tác, bị khóa, tạm đóng kèm giờ mở lại | FR44, FR45, FR46, FR47 |
| SCR23 | Trang admin: người chơi | Chủ dự án | chưa tìm, có kết quả, không thấy, xác nhận, xác nhận xóa, mật khẩu tạm, lỗi | FR46 |
| SCR24 | Trang admin: thống kê | Chủ dự án | đang tải, chưa đặt ngày mở game, tạm tính, đủ 28 ngày, lỗi | FR25 |

- **Copy that must not change:** "Bạn đang đói/mệt – thao tác lên/xuống bị chậm!" (GDD 7.2).
- **Accessibility:** theo NFR7. Đi lại và mua bán cần chuột.

## Notifications

| Trigger | Channel | Recipient | Content | FR |
|---------|---------|-----------|---------|----|
| Xong nhiệm vụ | in-app | Người chơi | tên việc, số Xu được cộng | FR18 |
| Câu được cá | in-app | Người chơi | tên, hạng, cân nặng, giá thường | FR10 |
| Bị chặn quăng câu | in-app | Người chơi | lý do và cách xử lý | FR5 |
| Không lưu được | in-app | Người chơi | tạm thời chưa lưu được, đang thử lại | FR20 |
| Mất kết nối, sắp tạm đóng, bị khóa | in-app | Người chơi | lý do và việc cần làm | FR44, FR46, FR47 |

## Non-functional requirements

| ID | Category | Requirement | Measure / threshold | How verified |
|----|----------|-------------|---------------------|--------------|
| NFR1 | performance | Cảnh hồ có 30 người khác chạy mượt trên laptop văn phòng (4 nhân, 8 GB RAM, card tích hợp, màn 60 Hz) | trung bình ≥ 58 FPS và 95% khung hình < 20 ms trong 60 giây câu cá (Q66) | đo bằng Playwright trên Chromium, chủ dự án thử trên máy thật |
| NFR2 | performance | Tải lần đầu nhanh | thấy màn đăng nhập, hoặc vào game khi còn đăng nhập, trong < 3 giây ở mạng 10 Mbps | đo bằng Playwright giới hạn mạng |
| NFR3 | compatibility | Chạy trên trình duyệt đã chọn | Chrome, Edge, Firefox 2 bản gần nhất, 0 lỗi console | bộ test khói trên Chromium và Firefox bản hiện tại; thử tay trên Edge và bản liền trước của Chrome, Firefox trước khi gửi link |
| NFR4 | privacy | Chỉ giữ dữ liệu cần cho game, không gửi cho bên khác | 0 request tới tên miền khác sau khi tải; chỉ lưu tên, mật khẩu đã băm, tiến độ, địa chỉ mạng đã băm tối đa 24 giờ | kiểm tra log mạng trong test; rà bảng dữ liệu |
| NFR5 | reliability | Người chơi không kẹt cứng | 0 lần kẹt trong 1.000 ván mô phỏng, mỗi ván 500 lượt | test mô phỏng luật game |
| NFR6 | reliability | Độ dài kinh tế đúng ý | trung vị 90–190 phút để mua hết cần và mở hết hồ khi không có khung giờ tăng giá nào (Q67, Q113) | mô phỏng: thắng 60–85%, 18–25 giây mỗi lượt, mồi cơm, luôn sửa cần và mua đồ ăn bù thể lực, có 500 Xu nhiệm vụ của 1 ngày |
| NFR7 | accessibility | Dễ nhìn; vòng câu cá và mọi bảng dùng được bằng bàn phím | đứng ở chỗ câu thì chơi trọn 1 lượt với 0 lần dùng chuột; mở bảng thì có sẵn một nút được chọn, Tab không ra khỏi bảng, Esc đóng (trừ bảng bắt buộc như tạo nhân vật, bản lưu hỏng, lỗi game), đóng xong nút vừa dùng được chọn lại; chữ ≥ 12px ở mức phóng 1; tương phản chữ ≥ 4.5:1 ở cả bình minh, ngày, hoàng hôn và đêm; cá cắn báo bằng cả hình và tiếng | test Playwright chỉ dùng bàn phím; kiểm tương phản bảng màu và tên trên cảnh |
| NFR8 | security | Không lộ mật khẩu, không thao tác được trái quyền | 0 lần xuất hiện mật khẩu gốc trong mã nguồn, bundle, log và cơ sở dữ liệu; 100% yêu cầu admin thiếu hoặc sai mật khẩu admin bị từ chối; 100% thao tác gian lận ở AC-FR42.x bị từ chối | test gọi thẳng server cho mọi đường ghi; quét bundle và cơ sở dữ liệu với mật khẩu giả lúc test |
| NFR9 | scalability | Chịu được 100 người trong gói miễn phí | 100 người ảo câu liên tục 4 giờ: 0 lỗi, mỗi hạn mức ngày dùng ≤ 80% | thử tải trên Cloudflare Free trước khi viết code chính, và lại trước khi gửi link |
| NFR10 | performance | Thao tác và người khác hiện kịp | với 100 người ảo: 95% thao tác có phản hồi trong 300 ms, 95% chuyển động của người khác hiện trong 1 giây, ở mạng có độ trễ 50 ms | đo trong lần thử tải của NFR9 |

## External dependencies

| Dependency | Used for | Failure behavior | Owner / SLA |
|------------|----------|------------------|-------------|
| Cloudflare gói Free: Pages, Workers, Durable Objects, SQLite (Q123) | chạy trang, server game, lưu dữ liệu | hết hạn mức ngày thì tạm đóng tới 7:00 (FR47); ngừng dịch vụ thì không chơi được, dữ liệu còn trên server | tài khoản của chủ dự án, không cam kết SLA |
| localStorage | nhớ cài đặt âm thanh | bị chặn thì không nhớ cài đặt (AC-FR20.2) | trình duyệt |
| Web Audio | âm thanh | không có thì chơi im lặng, không báo lỗi | trình duyệt |

## Edge cases & failure modes

| ID | Case | Expected behavior | Covers |
|----|------|-------------------|--------|
| EC1 | Cần tre hỏng, 0 Xu, giỏ rỗng, hết mồi | xin mồi cơm và sửa miễn phí, câu tiếp được | AC-FR13.3, AC-FR14.2 |
| EC2 | Thể lực 0 và 0 Xu | ngồi gốc cây hồi lại, câu tiếp được | AC-FR17.1, AC-FR5.4 |
| EC3 | Độ bền còn 1 mà phải trừ 2 | về 0, vẫn nhận cá | AC-FR10.3 |
| EC4 | Chuyển sang tab khác khi đang chờ hoặc QTE (Q65) | thời gian vẫn chạy; quay lại muộn thì tính là lỡ giật hoặc thua | AC-FR6.5, AC-FR8.4 |
| EC13 | F5 khi xe buýt đang chạy | đã ở cảnh mới, vé chỉ trừ một lần | AC-FR4.7 |
| EC12 | Chuyển sang tab khác khi đang nghỉ (Q79) | không hồi trong lúc ẩn; quay lại vẫn ngồi và hồi tiếp | AC-FR17.4 |
| EC5 | Qua 0 giờ giữa lượt câu | đổi nhiệm vụ trước, kết quả lượt đó tính cho nhiệm vụ mới | AC-FR18.5 |
| EC6 | Chỉnh đồng hồ máy | chỉ đổi trời ngày đêm ở máy đó; nhiệm vụ, khung giờ tăng giá, QTE không đổi | BR16, BR20, AC-FR36.9 |
| EC7 | Chơi lại từ đầu khi việc trong ngày chỉ định Hồ Tròn | đổi thành Hồ Sinh Thái, giữ số đếm | AC-FR22.3 |
| EC8 | Cơ sở dữ liệu lỗi khi đang chơi | báo chưa lưu được, vẫn chơi, lưu bù sau | AC-FR20.3 |
| EC9 | Bấm Space khi đang chờ cá | bỏ qua, không phạt | AC-FR6.4 |
| EC10 | Giữ phím mũi tên trong QTE | chỉ tính 1 lần bấm, bỏ qua phím lặp tự động | AC-FR8.7 |
| EC11 | Hết loại mồi đang chọn | không tự đổi mồi; báo chọn mồi khác hoặc mua thêm; hết cả mồi cơm thì gợi ý xin mồi cơm | AC-FR5.7, AC-FR14.5 |
| EC14 | Khung giờ kết thúc khi bảng hỏi lại đang mở | giữ giá đã ghi trong 2 phút | AC-FR36.5, AC-FR36.8 |
| EC15 | Server không đọc được lịch giá | bán giá thường, có ghi rõ | AC-FR36.6 |
| EC16 | Admin mở hai tab cùng sửa một loài | lần lưu sau cùng thắng; sửa hai loài khác nhau thì không đè nhau | AC-FR38.9 |
| EC17 | Hai yêu cầu mua hoặc bán cùng lúc từ một tài khoản | xử lý lần lượt, không cộng hay trừ hai lần | AC-FR42.3 |
| EC18 | Server dừng đột ngột | mất nhiều nhất 60 giây, dữ liệu khớp nhau | AC-FR19.4, AC-FR19.5 |
| EC19 | Đang mất mạng thì có người ở hàng chờ | giữ chỗ 30 giây rồi nhường | AC-FR45.4 |
| EC20 | Hết hạn mức miễn phí giữa ngày | lưu rồi tạm đóng | AC-FR47.1 |

## Constraints & assumptions

- **Constraints:** TypeScript, Vite, Canvas 2D, không game engine; luật game tách riêng để test bằng Vitest (Q24). Luật game chạy ở server, dùng lại phần luật đã tách riêng (Q117). Hình vẽ mới bằng code, không chép hình hay dùng tên Avatar của TeaMobi (Q4, Q5).
- **Constraints:** hình phải qua cổng duyệt: vẽ 1 Nam, 1 Nữ với vài biểu cảm trên cảnh hồ trước khi làm phần còn lại. Chủ dự án duyệt theo 4 điểm: dễ thương; gợi nhớ Avatar cũ; Nam/Nữ và bộ đồ khác hẳn; biểu cảm nhận ra trong 1 giây. Sau 3 vòng không đạt thì dùng hình chủ dự án cung cấp hoặc asset có giấy phép (Q35, Q36, Q50, Q51). Phong cách mới (Q82) đã được duyệt ngày 2026-12-22. Bộ đồ, cảnh và cá làm sau cũng có tối đa 3 vòng, cùng phương án dự phòng (Q77). 4 cảnh, 3 NPC và hai nhân vật mẫu được đưa vào game ngay theo mẫu đã duyệt; các bộ đồ còn lại và cá không chờ chơi thử QTE; chủ dự án chơi thử và duyệt hình sau, trước khi gửi link (Q71, Q94).
- **Constraints:** phong cách khu phố hiện đại, nét mịn độ phân giải cao, không dùng pixel, kể cả HUD, icon, nút và bảng: lối đá xám, bãi cỏ, hồ nước, thành phố ở xa. Bố cục gợi theo ảnh bản cũ mà chủ dự án gửi, không chép hình. Mẫu chuẩn là `modern-preview.html` và `artifacts/reviews/art-samples/hd-v3-*.png`, có tên trên đầu nhân vật (Q82, Q84), trên đầu NPC thì không (Q95). Xe buýt màu đỏ dâu tây (Q95).
- **Constraints:** nhân vật đầu to, chân tay có khớp; khi đi thì bước chân rõ và bàn chân không trượt trên mặt đất (Q81, Q82).
- **Constraints:** chi phí duy trì 0 đồng (Q119), chạy trên Cloudflare gói Free (Q123). Phải thử tải đạt NFR9 và NFR10 trước khi viết code chính; không đạt thì dừng và hỏi lại chủ dự án về nơi đặt.
- **Assumptions:** các đề xuất P1–P26 ở Business rules chỉ có hiệu lực khi chủ dự án duyệt SPEC này.

## Sensitive surface

auth

Có hai ranh giới: tài khoản người chơi cho mọi thao tác trong game, và mật khẩu admin cho `/admin`. Server tự kiểm tra danh tính, quyền và dữ liệu nhập ở mọi yêu cầu, không tin trình duyệt (BR27). Dữ liệu nhạy cảm là mật khẩu (chỉ lưu dạng băm), dấu hiệu đăng nhập và địa chỉ mạng (dạng băm, tối đa 24 giờ). Mật khẩu admin không được nằm trong mã nguồn hay bundle. DESIGN phải có bảng STRIDE.

## Open questions

| Question | Blocks | Owner |
|----------|--------|-------|
| Gói Free tính tin nhắn thời gian thực ra sao, và giới hạn 10 ms CPU có áp dụng cho Durable Objects không? Tài liệu không nói rõ; lần thử tải của NFR9 sẽ trả lời. Không chặn duyệt SPEC; chặn viết code chính (Constraints). | no | agent |

## Verification approach

- **Automated seam:** luật game (tỉ lệ cá, QTE, giá, trừ chỉ số, nhiệm vụ, lưu/khôi phục) test bằng Vitest với nguồn ngẫu nhiên và đồng hồ giả; luồng màn hình test bằng Playwright, có test hai trình duyệt cùng lúc; server có test gọi thẳng cho AC-FR39.x, AC-FR40.x, AC-FR42.x; thử tải bằng 100 người ảo.
- **Manual:** chủ dự án duyệt hình mẫu; chơi thử trọn một phiên 15 phút trên máy thật; nghe âm thanh; hai người thật chơi cùng nhau trên hai máy.
- **Unacceptable waiver:** duyệt hình mẫu (Q35), AC-FR19.1 và AC-FR19.2 (không mất tiến độ), NFR5 (không kẹt cứng), AC-FR39.2 (người chơi không vào được phần admin), AC-FR40.6 (khách không vào được), AC-FR42.1–AC-FR42.5 (không gian lận được), NFR9 (đủ hạn mức miễn phí).

## Release considerations

- **Rollout:** gửi link cho nhóm khoảng 20 người sau khi mọi FR Must đã kiểm xong và NFR9 đạt (Q41, Q118); người khác có link cũng đăng ký được.
- **Rollback:** đưa lại bản trước; dữ liệu giữ `version` để bản trước vẫn đọc được. Sao lưu cơ sở dữ liệu trước mỗi lần cập nhật có đổi dữ liệu.
- **Docs / support / training:** hướng dẫn trong game; tin nhắn gửi nhóm ghi cách đăng ký và nhắn chủ dự án khi quên mật khẩu.

## Amendments

| Date | Change | Approved by |
|------|--------|-------------|
| 2026-12-22 | Câu được ở bờ trái, bờ phải và trên cầu, tỉ lệ như nhau; ba hồ chung bố cục (Q73). Sửa UC3, FR5, BR6, BR8, AC-FR5.1, AC-FR5.6, bảng hồ, SCR5, NFR7; thêm AC-FR5.8, AC-FR5.9, AC-FR7.6. Thay phần "phải đứng trên cầu" của Q57 | tuanhm: "Duyệt hình mẫu, đồng ý cả hai thay đổi" |
| 2026-12-22 | Khung nhân vật 32x48, đầu khoảng 50%, phóng 2 lần (Q74); hình mẫu cảnh hồ v3 là chuẩn. Sửa Constraints | tuanhm: "Duyệt hình mẫu, đồng ý cả hai thay đổi" |
| 2026-12-22 | Vừa đói vừa mệt hiện 🍖 (Q75); mở bảng khi nghỉ vẫn hồi (Q76); hình đợt sau tối đa 3 vòng (Q77). Sửa BR13, UC5, FR17, AC-FR11.4, State model, Constraints; thêm AC-FR17.3 | tuanhm chọn: "🍖 Đói", "Vẫn hồi tiếp", "Tối đa 3 vòng sửa" |
| 2026-12-22 | Bổ sung không đổi luật: AC-FR18.5 cho EC5, AC-FR20.3 cho EC8, ghi hosting đã chốt ở Q70 | theo EC5, EC8 và Q70 đã duyệt |
| 2026-12-22 | Giá Cần VIP từ 60.000 lên 63.000 Xu để đạt NFR6 (Q78). Sửa bảng cần câu, BR3 | tuanhm chọn: "Cần VIP 63.000 Xu" |
| 2026-12-22 | Ẩn tab khi nghỉ thì không hồi (Q79); ghế đá cũng là chỗ nghỉ (Q80). Sửa FR17, State model; thêm AC-FR17.4, EC12. Ghi rõ nút nhanh NPC khi nghỉ và cổng Q71 | tuanhm chọn: "Không hồi", "Có, như gốc cây" |
| 2026-12-22 | Phong cách hiện đại, nét mịn thay cho pixel và làng quê (Q82); bến xe buýt thay cổng làng (Q83); mỗi hồ một sơ đồ (Q84); trời theo giờ máy (Q85); vé xe, Tiệm Câu ở phố, đổi tên Hồ Hoàng Hôn thành Hồ Mũi Đá và Hồ Nguyệt Quang thành Hồ Tròn (Q86). Thêm FR30, FR31, AC-FR4.6, AC-FR30.1–AC-FR30.3, AC-FR31.1, AC-FR31.2, BR20, P11. Sửa UC1–UC4, FR3, FR4, FR29, BR5, BR6, BR19, các AC liên quan, bảng hồ, State model, SCR3–SCR6, NFR7, EC6, Constraints. Thay Q73, Q74 về bố cục chung và khung pixel | tuanhm đã đồng ý các quyết định: "ok. Dồng ý tất cả"; đã duyệt cả câu chữ và P11 ngày 2026-12-22 |
| 2026-12-22 | Khung phóng theo cửa sổ (Q87); hỏi lại khi rời hồ bằng vé lượt (Q88); Tiệm Câu làm mọi việc của Lão Ngư (Q89); nút nhanh ở phố đưa tới Tiệm Câu, thay một phần Q63 (Q90). Thêm AC-FR3.4, AC-FR3.5, AC-FR4.7, AC-FR4.8, AC-FR31.3, EC13. Sửa FR3–FR5, FR26, FR29, FR31, AC-FR5.6, AC-FR5.9, AC-FR26.1, AC-FR29.2, AC-FR30.2, BR5, BR14, BR20, State model, SCR3–SCR5, NFR7 | tuanhm chọn: "Phóng theo cửa sổ", "Hỏi khi đã trả vé lượt", "Giống hẳn Lão Ngư", "Đi tới Tiệm Câu"; đã duyệt câu chữ ngày 2026-12-22 |
| 2026-12-22 | Đang đi và đang chờ cá thì nút chính bỏ khung và chữ, chỉ còn hiệu ứng nhẹ (vệt sáng; phao gợn sóng). Chữ giữ cho trình đọc màn hình | tuanhm: "không cần hiển thị trạng thai đang đi,... đâu mà thay vào đó hiển thị gì đó kiểu hiện đại hơn" |
| 2026-12-22 | Gợi ý chỗ câu đổi từ dải sáng sang gợn sóng trên mặt nước, click được. Sửa AC-FR5.9 | tuanhm: "đổi sang gợn sóng trên mặt nước đi" |
| 2026-12-22 | Ghi Q91–Q94. Thêm AC-FR14.5, AC-FR18.6, AC-FR18.7, AC-FR26.3, AC 27.3 (đã bỏ), AC-FR28.3, SCR16, P12; sửa EC11, SCR13, State model. T15 và T17 không chờ chơi thử QTE; chủ dự án vẫn chơi thử và duyệt hình sau, trước khi gửi link | agent quyết theo ủy quyền của tuanhm: "Nếu cần confirm thì tự xác nhận và đưa ra quyết định cho hợp lí cho enduser" |
| 2026-12-23 | Theo Q95: hỏi lại trước khi mua, bán; hình riêng cho từng món; bỏ tên trên đầu NPC; hai người ở phố; hoa súng, hoa sen, biển ghi tên hồ, xe buýt đỏ dâu tây. Thêm FR32–FR34, AC-FR32.1–AC-FR32.4, AC-FR33.1, AC-FR34.1–AC-FR34.4, SCR17. Sửa UC2, UC4–UC6, FR3, AC-FR3.5, State model, SCR3, SCR5, Constraints | tuanhm: "Các icon trong cửa hàng củ cô hàng rong và lão ngư, tiệm câu, bến xe bus chưa đổi hãy đổi để khớp với từng mục. Ngoài ra trước khi mua/bán cần thêm bước xác nhận nữa. Thêm 1 tới 2 NPC (bot) đứng cố định ở bến xe bus cho tôi, 1 người thì đứng ở bến xe bus, 1 người thì đứng ở vỉa hè. Hồ câu thêm vài bông hoa súng, xen, ... biển hồ không hiện số 1,2,3 mà hiện tên hồ luôn. không cần chú thích cho lão nông, cô hàng rong, thương lái nữa . Thay đổi mù xe bus sang màu đỏ dâu tây" |
| 2026-12-23 | Theo Q96: hiệu ứng khi ăn uống. Thêm FR35, AC-FR35.1, SCR18 | tuanhm: "ngoài ra chưa có action khi ăn uống nhỉ ? Khi sử dụng đồ ăn tôi nghĩ nên có action loading tinh tế thể hiện nạp năng lượng vào người chẳng hạn" |
| 2026-12-23 | Theo Q97: phao không đè lên người bán. Thêm AC-FR5.10 | tuanhm: "khi quăng câu mà đứng gần vị trí của 2 người này thì đang bị phao đè lên nhân vật" |
| 2026-12-23 | Chi tiết agent tự chọn: hỏi lại cả khi sửa cần có phí và mua vé xe, chọn sẵn "Thôi", giữ tên người bán ở nút nhanh và tiêu đề, bấm người ở bến xe như bấm bến xe, thẻ hiệu ứng dưới 2 giây. Bổ sung AC còn thiếu: AC-FR33.2, AC-FR35.4, AC-FR15.3–AC-FR15.5, AC-FR25.5, AC-FR32.5, AC-FR32.6, AC-FR34.5, AC-FR35.2, AC-FR35.3 | agent quyết theo ủy quyền Q94, chủ dự án có thể đổi |
| 2026-12-23 | Theo Q98–Q113: giá cá theo khung giờ và trang admin, lịch giá lưu ở Cloudflare D1. Thêm UC11, FR36–FR39 cùng AC, BR21–BR23, P13–P17, NFR8, SCR19, EC14–EC16. Sửa Stakeholders, Scope, UC3, UC6, yêu cầu số 27 (đã bỏ), AC 27.2 (đã bỏ), NFR6, EC6, Notifications, AC-FR16.2, AC-FR32.4, BR15, BR20, P7, P11, quyền, dữ liệu, Interfaces, SCR8, phụ thuộc, Constraints, Sensitive surface, Verification, Release | chờ tuanhm duyệt |
| 2026-12-23 | Theo Q114–Q126: chuyển sang game online tối đa 100 người, có tài khoản, server quyết kết quả, chạy trên Cloudflare Free. Bỏ yêu cầu số 27 và mật khẩu chung (Q3, Q47, Q110 về mật khẩu chung). Thay Q20, Q29, Q31 về bản lưu ở trình duyệt, Q40, Q42 về giờ máy của nhiệm vụ, Q62 về sao chép thống kê. Thêm UC12, UC13, FR40–FR47 cùng AC, BR24–BR30, P18–P25, NFR9, NFR10, SCR20–SCR24, EC17–EC20. Viết lại UC1, UC8–UC10, FR19–FR21, FR25, FR39, BR21, BR23, dữ liệu, Interfaces, quyền, Sensitive surface, Release | chờ tuanhm duyệt |
| 2026-12-23 | Theo Q127–Q130 và review vòng 16: chơi mới khi dữ liệu hỏng, mốc 14 ngày theo từng người, admin xóa tài khoản, tự đổi mật khẩu, một công thức chấm QTE ở BR12 và BR27, bảng trạng thái kết nối, P26. P23 thay cả phần nhiệm vụ của Q105 | chờ tuanhm duyệt |

## Approval

- **Approved by:** tuanhm
- **Date:** 2026-12-22
- **Notes:** "Duyệt SPEC, đồng ý cả P1–P10" là cho bản trước; bản theo Q82–Q90: "duyệt SPEC, DESIGN, PLAN và ADR 0004, làm T26 đi" (2026-12-22). Bản sửa theo Q98–Q130 (2026-12-23) chưa được duyệt.
