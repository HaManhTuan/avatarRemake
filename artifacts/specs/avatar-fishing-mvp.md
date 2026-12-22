# SPEC: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **Template:** v2
- **Interview:** v2
- **Profile:** full
- **Status:** approved
- **Date:** `2026-12-22`
- **Owner:** tuanhm (chủ dự án)
- **Supersedes:** none
- **Research:** `artifacts/research/avatar-fishing-mvp.md`

## Problem & context

Khoảng 20 người bạn 8x/9x từng chơi Avatar Java hiện chỉ còn xem lại clip trên YouTube, vì server cũ không còn như xưa (Q1). Họ không có bản nào để tự chơi lại cảm giác câu cá đó.

Dự án làm lại khu câu cá trên web desktop, chơi một mình, tên "Khu Câu Cá" (Q5). Nguồn yêu cầu gốc là `avatar_khu_c_u_c_mvp_game_spec.md` (gọi là GDD). Chỗ nào SPEC này khác GDD thì SPEC này thắng.

## Goals & non-goals

**Goals**

- G1: người chơi cũ nhận ra và thích lại cảm giác câu cá Avatar, nhất là nhân vật dễ thương và biểu cảm rõ (Q34, Q51).
- G2: có đủ lý do để quay lại ít nhất 3 ngày, mỗi phiên trên 15 phút (Q1, Q37, Q61, Q67).
- G3: người chơi không bao giờ kẹt cứng và không mất tiến độ khi tải lại trang (Q9, Q20).

**Non-goals**

- Dựng lại toàn bộ thế giới Avatar (nhà riêng, công viên, chat).
- Chống gian lận: game chơi một mình, chấp nhận chỉnh đồng hồ máy hoặc sửa localStorage (Q40).

## Stakeholders & roles

| Role | Who / how many | Needs from this feature | Served when |
|------|----------------|-------------------------|-------------|
| Người chơi | khoảng 20 bạn 8x/9x | Câu cá, kiếm Xu, nâng cấp, làm nhiệm vụ | Chơi trọn vòng câu, bán, mua, đổi hồ |
| Chủ dự án | tuanhm, 1 người | Giữ mật khẩu, duyệt hình, nhận thống kê | Đổi được mật khẩu; đọc được thống kê bạn bè gửi |
| Người lạ | không giới hạn | Không được vào | Bị chặn khi không có mật khẩu |
| Người duyệt | tuanhm | Đồng ý phạm vi, bảng số, hình mẫu | Ghi ở Approval |

## Success metrics

| Metric | Unit | Baseline | Target | Measured when / how |
|--------|------|----------|--------|---------------------|
| Người đạt cả hai điều kiện: trung bình trên 15 phút mỗi phiên và chơi ít nhất 3 ngày khác nhau | người | 0 | ≥ 10 trên khoảng 20 | 14 ngày sau khi gửi link, từ thống kê theo ngày người chơi gửi lại, chỉ tính 14 ngày đầu (FR25, Q62) |

- **Not success:** nhiều người mở link nhưng bỏ sau vài phút; mở game rồi để treo máy.

## Scope

**In scope**

- Must: tạo và đổi nhân vật (FR1, FR23), hướng dẫn (FR2), đi lại và bến xe buýt (FR3, FR4), vòng câu cá (FR5–FR11), 3 NPC (FR12–FR16), nghỉ gốc cây (FR17), nhiệm vụ hằng ngày (FR18), lưu dữ liệu (FR19–FR22), âm thanh (FR24), thống kê (FR25), khung hình theo cửa sổ (FR26), chặn bằng mật khẩu (FR27), HUD và nút nhanh (FR28, FR29), trời theo giờ thật (FR30), Tiệm Câu ở phố (FR31).
- Giao một đợt đầy đủ. Hướng dẫn và thống kê làm cuối nhưng phải xong trước khi gửi link (Q41, Q46).

**Out of scope**

- Won't (this iteration): multiplayer, chat, bảng xếp hạng, backend, shop thời trang nhiều lớp, mobile/responsive (GDD 1.3).
- Won't: nhà riêng, công viên và các khu ngoài phố và 3 hồ (Q54); xem lại nếu đạt chỉ số thành công.
- Won't: sổ sưu tập, cấp độ, danh hiệu (Q37); nhạc nền (Q21); xuất/nhập file lưu (Q29); đi bằng phím (Q55); cam kết chạy trên Safari (Q25).

## Use cases

### UC1 — Tạo nhân vật và bắt đầu

- **Actor:** Người chơi
- **Preconditions:** đã qua lớp mật khẩu; chưa có bản lưu.
- **Trigger:** mở game lần đầu, hoặc vừa chơi lại từ đầu.
- **Main flow:**
  1. Người chơi nhập tên, chọn Nam hoặc Nữ và một trong 3 bộ đồ.
  2. Hệ thống kiểm tra tên (BR1), tạo bản lưu khởi đầu (BR2) và đưa nhân vật vào phố.
  3. Người chơi xem các bảng hướng dẫn; hướng dẫn chỉ tới bến xe đi Hồ Sinh Thái.
- **Alternate flows:**
  - 3a. Bấm "Bỏ qua" → đóng hướng dẫn ngay, xem lại được bằng nút "?".
  - 3b. Về sau bấm vào nhân vật ở góc màn hình → đổi bộ đồ hoặc giới tính miễn phí.
- **Exception flows:**
  - 2a. Tên sai luật → báo lỗi dưới ô nhập, chưa tạo bản lưu.
- **Postconditions:** có bản lưu; nhân vật đứng ở phố.

### UC2 — Đi lại và vào hồ

- **Actor:** Người chơi
- **Preconditions:** đã có nhân vật; không trong lượt câu.
- **Trigger:** click vào mặt đất, NPC, gốc cây, cầu, bến xe, Tiệm Câu hoặc bảng nhiệm vụ.
- **Main flow:**
  1. Người chơi click bến xe buýt ở phố.
  2. Nhân vật đi bộ tới bến, bảng tuyến xe hiện 3 hồ kèm giá vé và điều kiện (BR5).
  3. Người chơi chọn một hồ. Hồ miễn phí hoặc đã mở mãi thì đi luôn; hồ có phí thì chọn trả một lượt hoặc mở mãi.
  4. Hệ thống trừ Xu nếu có phí; xe buýt đón nhân vật và chuyển cảnh.
- **Alternate flows:**
  - 1a. Click điểm khác khi đang đi → nhân vật đổi hướng tới điểm mới.
  - 1b. Click bến xe ở hồ → xe đưa về phố miễn phí. Nếu đang ở hồ bằng vé lượt thì hỏi "Về phố là hết vé" trước; chọn ở lại thì không mất gì.
  - 4a. Bấm "Thôi" → đóng bảng, đứng lại ở phố, không trừ Xu.
- **Exception flows:**
  - 4b. Thiếu Xu hoặc thiếu cần → báo thiếu gì, không trừ Xu, đứng lại ở phố.
- **Postconditions:** nhân vật ở cảnh mới; cảnh được lưu; nhân vật đứng ở điểm xuất hiện của cảnh (BR19).

### UC3 — Câu cá

- **Actor:** Người chơi
- **Preconditions:** ở hồ, đứng ở chỗ câu (theo từng hồ ở BR6); đủ điều kiện quăng (BR6).
- **Trigger:** bấm Space hoặc nút "Quăng câu".
- **Main flow:**
  1. Hệ thống trừ 1 mồi, lưu ngay và chờ cá theo loại mồi (BR7).
  2. Cá cắn: hiện "!", phao nhấp nhô, có âm thanh.
  3. Người chơi bấm Space hoặc nút "Giật" trong 2.5 giây.
  4. Hệ thống hiện chuỗi mũi tên và đồng hồ (BR10).
  5. Người chơi bấm đúng cả chuỗi trước khi hết giờ.
  6. Hệ thống thêm cá vào giỏ, trừ độ bền và chỉ số (BR11), hiện tên, cân nặng, giá cá và lưu.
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
  3. Hệ thống trừ Xu, cập nhật đồ và lưu.
- **Alternate flows:**
  - 2a. Mồi cơm = 0 → nút "Xin mồi cơm" cho 5 mồi miễn phí.
  - 2b. Không đủ Xu sửa hết → sửa số điểm đủ tiền.
  - 2c. Cần tre hỏng và không đủ Xu → sửa miễn phí (BR14).
- **Exception flows:**
  - 3a. Không đủ Xu mua → nút mua mờ, ghi còn thiếu bao nhiêu, không trừ Xu.
- **Postconditions:** Xu và đồ khớp với giao dịch.

### UC5 — Hồi thể lực và độ no

- **Actor:** Người chơi
- **Preconditions:** ở một hồ để mua hoặc nghỉ; ở đâu cũng dùng được đồ trong túi; không trong lượt câu.
- **Trigger:** click Cô Bán Hàng Rong hoặc nút nhanh trên HUD, mở Hành trang, hoặc click gốc cây/ghế đá.
- **Main flow:**
  1. Người chơi mua món ăn và chọn "Dùng ngay" hoặc "Cất túi".
  2. Hệ thống trừ Xu, cộng chỉ số (tối đa 100) hoặc thêm vào túi, rồi lưu.
- **Alternate flows:**
  - 1a. Ngồi gốc cây → mỗi 3 giây hồi 2 thể lực và 1 độ no, đến khi người chơi đi chỗ khác. Mở bảng trên HUD thì vẫn ngồi và vẫn hồi (Q76).
  - 1b. Dùng món có sẵn trong túi.
- **Exception flows:**
  - 2a. Túi đủ 10 món → "Cất túi" mờ, vẫn dùng ngay được.
  - 2b. Không đủ Xu → không trừ Xu, báo còn thiếu bao nhiêu.
- **Postconditions:** chỉ số nằm trong khoảng 0–100.

### UC6 — Bán cá

- **Actor:** Người chơi
- **Preconditions:** ở một hồ; không trong lượt câu.
- **Trigger:** click Thương Lái hoặc nút nhanh trên HUD.
- **Main flow:**
  1. Hệ thống hiện từng con cá trong giỏ: tên, hạng, cân nặng, giá.
  2. Người chơi bán một con hoặc "Bán tất cả".
  3. Hệ thống xóa cá khỏi giỏ, cộng Xu, tính vào nhiệm vụ và lưu.
- **Alternate flows:**
  - 2a. Bán từng con nhiều lần liên tiếp.
- **Exception flows:**
  - 1a. Giỏ rỗng → hiện "Giỏ chưa có cá", nút bán mờ.
- **Postconditions:** Xu tăng đúng tổng giá cá đã bán.

### UC7 — Làm nhiệm vụ hằng ngày

- **Actor:** Người chơi
- **Preconditions:** đã có nhân vật.
- **Trigger:** mở game hoặc qua 0 giờ theo giờ máy.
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

### UC8 — Tiếp tục, khôi phục hoặc chơi lại

- **Actor:** Người chơi
- **Preconditions:** đã từng chơi trên trình duyệt này.
- **Trigger:** mở lại game, F5, mở tab thứ hai, hoặc bấm "Chơi lại từ đầu".
- **Main flow:**
  1. Hệ thống đọc bản lưu và kiểm tra dữ liệu.
  2. Người chơi trở lại đúng cảnh, Xu, đồ, giỏ, túi và chỉ số đã lưu.
- **Alternate flows:**
  - 1a. Đang câu mà F5 → lượt đó bị hủy, chỉ mất mồi.
  - 1f. Tải lại tab cũ đã bị dừng → tab đó thành tab mới nhất và chơi được.
  - 1b. "Chơi lại từ đầu" → hỏi xác nhận, xóa tiến độ, về màn tạo nhân vật.
- **Exception flows:**
  - 1c. Bản lưu hỏng → giữ bản sao, báo cho người chơi, mời chơi mới.
  - 1d. localStorage bị chặn → vẫn chơi được, có cảnh báo "Tiến độ sẽ không được lưu".
  - 1e. Game đã mở ở tab mới hơn → tab cũ dừng và báo.
- **Postconditions:** chỉ một tab ghi bản lưu.

### UC9 — Gửi thống kê

- **Actor:** Người chơi
- **Preconditions:** đã chơi ít nhất 1 phiên.
- **Trigger:** bấm "Thống kê".
- **Main flow:**
  1. Hệ thống hiện số phiên, phút trung bình mỗi phiên, số ngày chơi và kỷ lục câu cá.
  2. Người chơi bấm "Sao chép" và tự gửi cho chủ dự án.
- **Alternate flows:**
  - 2a. Người chơi chỉ xem rồi đóng → không có gì được sao chép.
- **Exception flows:**
  - 2b. Trình duyệt không cho sao chép → hiện khung chữ đã bôi đen để tự sao chép.
- **Postconditions:** không có dữ liệu nào được game gửi ra ngoài.

### UC10 — Vào game bằng mật khẩu chung

- **Actor:** Người chơi, Người lạ
- **Preconditions:** có link.
- **Trigger:** mở link.
- **Main flow:**
  1. Hosting hỏi mật khẩu.
  2. Nhập đúng → tải game.
- **Alternate flows:**
  - 1a. Trình duyệt còn nhớ lần đăng nhập trước → vào thẳng.
- **Exception flows:**
  - 2a. Nhập sai → bị từ chối và được nhập lại, không khóa; không tải được file nào của game.
- **Postconditions:** đổi mật khẩu không làm mất tiến độ đã lưu trong trình duyệt.

## Functional requirements

| ID | Requirement | Priority | Source | Use case |
|----|-------------|----------|--------|----------|
| FR1 | The system shall cho người chơi tạo nhân vật với tên, giới tính và 1 trong 3 bộ đồ của giới tính đó. | Must | Q22, Q48, GDD 4.1 | UC1 |
| FR2 | The system shall hiện 3–5 bảng hướng dẫn ngắn sau khi tạo nhân vật, bỏ qua được và xem lại được bằng nút "?". | Must | Q22, Q46, Q59, đề xuất P6 | UC1 |
| FR3 | The system shall cho nhân vật đi bộ tới điểm được click; click NPC, gốc cây, bến xe, Tiệm Câu hoặc bảng nhiệm vụ thì tương tác khi tới nơi. Khi đi, nhân vật bước chân rõ ràng. Tên luôn hiện trên đầu nhân vật và NPC. | Must | Q19, Q55, Q73, Q81, Q83, Q86 | UC2 |
| FR4 | The system shall có ở phố một bến xe buýt mở bảng tuyến tới 3 hồ và cho đi theo BR5; bến xe ở mỗi hồ đưa về phố miễn phí, có hỏi lại khi đang dùng vé lượt. | Must | Q7, Q43, Q54, Q56, Q60, Q83, Q86, Q88 | UC2 |
| FR5 | The system shall chỉ cho quăng câu khi đủ mọi điều kiện ở BR6, nói rõ lý do khi chặn, và cho thấy chỗ câu trên cảnh. | Must | Q12, Q17, Q57, Q73, Q84, GDD 6.1 | UC3 |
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
| FR19 | The system shall tự lưu ngay khi quăng câu và sau mỗi thay đổi tiến độ, rồi khôi phục khi mở lại. | Must | Q20, Q45, GDD 8 | UC8 |
| FR20 | The system shall phát hiện bản lưu hỏng hoặc localStorage bị chặn, báo rõ và cho chơi tiếp bằng ván mới. | Must | Q29 | UC8 |
| FR21 | The system shall chỉ để tab mở sau cùng chơi và ghi bản lưu. | Must | Q31 | UC8 |
| FR22 | The system shall cho chơi lại từ đầu sau khi xác nhận, theo BR17. | Must | Q33, Q49 | UC8 |
| FR23 | The system shall cho đổi giới tính và bộ đồ miễn phí khi không trong lượt câu. | Must | GDD 4.1 | UC1 |
| FR24 | The system shall phát hiệu ứng âm thanh khi quăng, cá cắn, bấm phím QTE, trúng và hụt, có nút tắt được ghi nhớ. | Must | Q21, Q30 | UC3 |
| FR25 | The system shall ghi thống kê chơi tại máy theo BR18 và cho sao chép thành chữ. | Must | Q2, Q46 | UC9 |
| FR26 | The system shall hiển thị game trong khung tỉ lệ 960x580 (HUD 44, cảnh 480, thanh dưới 56), phóng đều theo cửa sổ từ 1 tới 2 lần. | Must | Q87, GDD 1.2 | UC2 |
| FR27 | The system shall chặn mọi file của game sau một mật khẩu chung do chủ dự án đặt. | Must | Q3, Q47 | UC10 |
| FR28 | The system shall luôn hiện Xu, thể lực, độ no, độ bền cần, mồi đang dùng và số lượng, số cá trong giỏ và tên cảnh. | Must | GDD 1.2 | UC3 |
| FR29 | The system shall có 3 nút nhanh tới 3 NPC trên HUD; bấm thì nhân vật đi tới NPC rồi mở cửa hàng. Ở phố, nút của Lão Ngư đổi tên thành "Tiệm Câu" và đưa tới đó, hai nút còn lại mờ. | Must | Q63, Q90, GDD 5 | UC4, UC5, UC6 |
| FR30 | The system shall đổi trời và ánh sáng của mọi cảnh theo giờ trên máy người chơi (BR20), kể cả khi đang chơi. | Must | Q85 | UC2, UC3 |
| FR31 | The system shall có Tiệm Câu ở phố, mở cùng một cửa hàng với Lão Ngư: cùng cần, mồi, giá, sửa cần và xin mồi cơm. | Must | Q86, Q89 | UC4 |

## Acceptance criteria

| ID | FR | Type | Given | When | Then |
|----|----|------|-------|------|------|
| AC-FR1.1 | FR1 | positive | chưa có bản lưu | nhập "Bờm_9x", chọn Nam, bộ đồ 1 rồi bấm Bắt đầu | vào phố với 500 Xu, Cần tre 30/30, 10 mồi cơm, 2 mồi trùn, thể lực 100, độ no 100 |
| AC-FR1.2 | FR1 | negative | màn tạo nhân vật | nhập tên "A", tên 13 ký tự, hoặc "Bờm😀" | báo lỗi dưới ô nhập, không tạo bản lưu |
| AC-FR2.1 | FR2 | positive | vừa tạo nhân vật | xem hết các bảng | bảng cuối chỉ tới bến xe đi Hồ Sinh Thái; tải lại không tự hiện lại |
| AC-FR2.2 | FR2 | negative | hướng dẫn đang mở | bấm "Bỏ qua" | đóng ngay, không có thưởng hay mất gì; nút "?" mở lại được |
| AC-FR3.1 | FR3 | positive | nhân vật ở cầu Hồ Sinh Thái | click Thương Lái | nhân vật đi bộ tới, cửa hàng chỉ mở khi đã tới |
| AC-FR3.2 | FR3 | edge | nhân vật đang đi tới Lão Ngư | click xuống mặt đất chỗ khác | nhân vật đổi hướng, cửa hàng Lão Ngư không mở |
| AC-FR3.3 | FR3 | negative | nhân vật ở bờ hồ | click giữa mặt nước | ở cả 3 hồ, nhân vật đi tới bờ gần chỗ click, không đi xuống nước |
| AC-FR3.4 | FR3 | positive | nhân vật đứng yên | click một chỗ xa | hai chân thay nhau bước, bàn chân đang chạm đất không trượt; tới nơi thì về dáng đứng |
| AC-FR3.5 | FR3 | positive | tên "Bờm_9x", ở một hồ | nhìn cảnh lúc đứng và lúc đi | tên người chơi và tên 3 NPC luôn ở trên đầu, đi theo nhân vật |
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
| AC-FR15.1 | FR15 | positive | 100 Xu, thể lực 60, độ no 90 | mua Trà sữa, dùng ngay | còn 15 Xu, thể lực 100, độ no 100 |
| AC-FR15.2 | FR15 | negative | túi có 10 món | mua Nước lọc | chỉ có "Dùng ngay", túi vẫn 10 món |
| AC-FR16.1 | FR16 | positive | Cá rô 0.85 kg trong giỏ | bán | +42 Xu, giỏ bớt 1 con |
| AC-FR16.2 | FR16 | positive | giỏ có 3 con giá 42, 60, 450 | bán tất cả | +552 Xu, giỏ rỗng |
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
| AC-FR19.1 | FR19 | positive | Hồ Mũi Đá, 320 Xu, 4 con trong giỏ, Cần trúc 41/60 | F5 | mọi giá trị và cảnh giữ nguyên, không trả phí lại |
| AC-FR19.2 | FR19 | negative | 10 mồi, độ bền 30, vừa quăng câu | F5 khi đang chờ hoặc QTE | còn 9 mồi, độ bền 30, chỉ số không đổi, lượt câu bị hủy |
| AC-FR20.1 | FR20 | negative | bản lưu là chuỗi JSON lỗi | mở game | báo dữ liệu hỏng, giữ bản sao ở key khác, mời chơi mới |
| AC-FR20.2 | FR20 | positive | localStorage bị chặn | mở game | chơi được, có cảnh báo tiến độ không được lưu |
| AC-FR20.3 | FR20 | negative | localStorage báo hết chỗ khi đang chơi | bán cá | báo không lưu được, Xu vẫn cộng, vẫn chơi tiếp |
| AC-FR21.1 | FR21 | positive | tab A đang chơi | mở tab B | tab B chơi được với bản lưu mới nhất |
| AC-FR21.2 | FR21 | negative | tab B đã mở sau tab A | click trong tab A | tab A hiện "Game đang mở ở tab khác", không ghi bản lưu |
| AC-FR21.3 | FR21 | edge | tab A đang QTE | mở tab B, sau đó đóng B và tải lại tab A | lượt ở A bị hủy, chỉ mất mồi; tab A chơi tiếp được |
| AC-FR22.1 | FR22 | positive | 9.000 Xu, đã nhận thưởng 1 việc hôm nay | chơi lại từ đầu và xác nhận | về màn tạo nhân vật, sau đó 500 Xu; việc đã thưởng vẫn đánh dấu xong; số phiên và ngày chơi giữ nguyên; kỷ lục về 0 |
| AC-FR22.2 | FR22 | negative | bảng xác nhận đang mở | bấm "Thôi" | không có gì thay đổi |
| AC-FR22.3 | FR22 | edge | việc trong ngày là câu 5 con ở Hồ Tròn, đang 3/5 | chơi lại từ đầu | việc đổi thành Hồ Sinh Thái, vẫn 3/5 |
| AC-FR23.1 | FR23 | positive | Nam, bộ đồ 1 | đổi sang Nữ, bộ đồ 2 | hình đổi ngay, Xu không đổi, F5 vẫn giữ |
| AC-FR23.2 | FR23 | negative | đang chờ cá | bấm vào nhân vật ở góc màn hình | không mở bảng đổi đồ |
| AC-FR24.1 | FR24 | positive | âm thanh bật | cá cắn | nghe tiếng báo cùng lúc với "!" |
| AC-FR24.2 | FR24 | negative | đã tắt âm thanh rồi F5 | cá cắn | không có tiếng |
| AC-FR24.3 | FR24 | positive | âm thanh bật | quăng câu, bấm phím QTE, trúng, hụt | mỗi việc có một tiếng riêng |
| AC-FR25.1 | FR25 | positive | đã chơi 4 phiên, 72 phút, trong 3 ngày | sao chép thống kê | chữ có 4 phiên, trung bình 18 phút, 3 ngày |
| AC-FR25.2 | FR25 | negative | mở game rồi không thao tác 30 phút | xem thống kê | thời gian treo máy không được cộng quá 2 phút |
| AC-FR25.3 | FR25 | edge | đang ở phiên 1 | F5 3 lần, hoặc đóng rồi mở lại sau 10 phút | vẫn là 1 phiên |
| AC-FR25.4 | FR25 | edge | ngày chơi đầu tiên cách đây 20 ngày | sao chép thống kê | có riêng số liệu 14 ngày đầu và số liệu tổng |
| AC-FR26.1 | FR26 | positive | cửa sổ lần lượt 1366x768 và 1920x950 | mở game | khung giữ tỉ lệ 960x580, phóng khoảng 1,32 và 1,63 lần, ở giữa, không có thanh cuộn; click trúng đúng chỗ |
| AC-FR26.2 | FR26 | negative | cửa sổ nhỏ hơn 960x580 | mở game | khung không co lại, không vỡ; được phép cuộn |
| AC-FR27.1 | FR27 | positive | có mật khẩu đúng | mở link và nhập | game tải |
| AC-FR27.2 | FR27 | negative | không có hoặc sai mật khẩu | tải trang hoặc tải thẳng một file JS | bị từ chối, không nhận được nội dung |
| AC-FR28.1 | FR28 | positive | 500 Xu, 10 mồi cơm | quăng câu | HUD hiện 9 mồi ngay |
| AC-FR28.2 | FR28 | negative | thể lực 24 | nhìn HUD | thanh thể lực đổi sang màu cảnh báo, giá trị không bao giờ dưới 0 hay trên 100 |
| AC-FR29.1 | FR29 | positive | trên cầu ở Hồ Sinh Thái | bấm nút Thương Lái | nhân vật đi tới Thương Lái, tới nơi mới mở cửa hàng |
| AC-FR29.2 | FR29 | negative | ở phố | nhìn 3 nút nhanh, rồi bấm từng nút | nút đầu ghi "Tiệm Câu" và đi tới đó; hai nút kia mờ, bấm không có tác dụng |
| AC-FR30.1 | FR30 | positive | giờ máy lần lượt là 6:00, 12:00, 17:30 và 22:00 | mở một cảnh bất kỳ | trời là bình minh, ban ngày, hoàng hôn và ban đêm có trăng, đèn |
| AC-FR30.2 | FR30 | edge | đang đứng ở hồ lúc 18:10 | để game chạy tới 19:20 | trời tối dần, mỗi phút độ tối đổi không quá 3%, không phải tải lại |
| AC-FR30.3 | FR30 | negative | cùng hồ, cần, mồi và cùng nguồn ngẫu nhiên (test) | câu lúc 12:00 và lúc 22:00 | cùng loài cá, cùng thời gian chờ và cùng độ khó |
| AC-FR31.1 | FR31 | positive | ở phố, 600 Xu | click Tiệm Câu, mua Cần trúc | nhân vật đi tới nơi rồi cửa hàng mới mở; hàng và giá giống hệt Lão Ngư; còn 100 Xu, có Cần trúc 60/60 |
| AC-FR31.2 | FR31 | negative | ở phố, 499 Xu | mở Tiệm Câu, xem Cần trúc | nút mua mờ, ghi thiếu 1 Xu, Xu không đổi |
| AC-FR31.3 | FR31 | positive | ở Tiệm Câu, Cần tre 0/30, 0 Xu, hết mồi cơm | sửa miễn phí rồi xin mồi cơm | Cần tre 10/30, có 5 mồi cơm, vẫn 0 Xu |

## Business rules

| ID | Rule | Applies to | Source |
|----|------|------------|--------|
| BR1 | Tên dài 2–12 ký tự: chữ (có dấu tiếng Việt), số, dấu cách, gạch dưới. Bỏ dấu cách ở đầu và cuối trước khi đếm. | FR1 | Q48 |
| BR2 | Khởi đầu: 500 Xu, Cần tre 30/30, 10 mồi cơm, 2 mồi trùn, thể lực 100, độ no 100, giỏ và túi rỗng, ở phố. | FR1, FR22 | Q13, Q59 |
| BR3 | Bảng cần câu và bảng mồi ở dưới là giá trị chuẩn. | FR12, FR14 | GDD 6.1, GDD 6.2, Q18, Q61, Q67, Q78 |
| BR4 | Bảng cá và bảng hồ ở dưới là giá trị chuẩn. | FR7 | GDD 6.4, Q38, đề xuất P1 |
| BR5 | Vé xe tới Hồ Sinh Thái miễn phí. Hồ Mũi Đá: 50 Xu mỗi lượt đi hoặc 500 Xu mở mãi, Cần trúc chỉ là lời khuyên. Hồ Tròn: 150 Xu mỗi lượt đi hoặc 5.000 Xu mở mãi, bắt buộc có Cần sắt trở lên trong đồ đã sở hữu. Về phố luôn miễn phí nhưng vé lượt hết hiệu lực. Xu và hồ tới được lưu cùng lúc khi trả vé. F5 trong hồ không mất phí lại. | FR4 | Q7, Q43, Q45, Q56, Q60, Q61, Q86 |
| BR6 | Quăng câu cần đủ: đứng ở chỗ câu; còn ít nhất 1 mồi đang chọn; độ bền cần đang dùng > 0; thể lực > 0; giỏ dưới 20 con. Chỗ câu của Hồ Sinh Thái: dải sát mép ao ở bờ trái, dải sát mép ao ở bờ phải (cả hai trừ đoạn ngay đầu cầu) và mọi điểm trên mặt cầu. Hồ Mũi Đá: dải sát mép nước ở mép trái, mép phải và đầu mũi đá. Hồ Tròn: dải sát mép nước, trọn một vòng quanh hồ. Chỗ đứng của NPC, gốc cây và bến xe không phải chỗ câu. | FR5 | Q12, Q17, Q57, Q73, Q84, GDD 2 |
| BR7 | Thời gian chờ ngẫu nhiên đều trong 3–6 giây, nhân với (1 − mức giảm của mồi). | FR6 | GDD 6.2 |
| BR8 | Tỉ lệ Hiếm và VIP nhân với (1 + bonus cần + bonus mồi). Các hạng còn lại giảm theo cùng một hệ số để tổng là 100%. Chỗ câu trong hồ không đổi tỉ lệ. | FR7 | Q14, Q73 |
| BR9 | Chia trong hạng theo giá tăng dần: 1 loại 100%; 2 loại 70/30; 3 loại 60/30/10. Mỗi hạng ở một hồ có tối đa 3 loại. | FR7 | Q27, Q44 |
| BR10 | Chuỗi gồm số mũi tên ngẫu nhiên theo loại cá. Thời gian = thời gian cơ bản của cá + cộng thêm của cần. Sai thì về phím đầu, đồng hồ không dừng, sai lần 3 là thua. Xong chuỗi là thắng. | FR8 | Q10, Q11, GDD 6.1 |
| BR11 | Trừ sau mỗi lượt, thắng hay thua QTE như nhau: Rác/Thường -1 độ bền, -4 thể lực; Khá -1, -6; Hiếm/VIP -2, -9. Lỡ giật luôn -1 độ bền, -4 thể lực. Mọi lượt -3 độ no. Không giá trị nào xuống dưới 0. | FR10 | Q26, GDD 7.1 |
| BR12 | Đói/mệt là thể lực dưới 25 hoặc độ no dưới 25, xét lúc bắt đầu QTE. Khi đó ↑/↓ (W/S và nút trên màn hình) trễ ngẫu nhiên 180–320 ms. Phím bấm sau phải chờ phím trước được ghi nhận. Thắng thua tính theo lúc ghi nhận, không theo lúc bấm. | FR9 | Q28, Q64, GDD 7.2 |
| BR13 | Thứ tự ưu tiên biểu cảm: giật mình khi cá cắn; vui hoặc buồn trong 1.5 giây sau kết quả; ngồi nghỉ; ngáp khi chờ quá 2.5 giây; mệt/đói; bình thường. Vừa đói vừa mệt thì hiện 🍖. | FR11 | Q32, Q75, GDD 4.2, đề xuất P2 |
| BR14 | Sửa cần đã có với giá mỗi điểm theo bảng cần; không đủ Xu thì sửa số điểm đủ tiền. Khi Cần tre còn 0 độ bền và người chơi có dưới 10 Xu, Lão Ngư hoặc Tiệm Câu sửa miễn phí 10 điểm cho Cần tre. | FR13, FR31 | Q9, Q50, Q89, đề xuất P3 |
| BR15 | Cân nặng ngẫu nhiên đều trong khoảng của loài, làm tròn 0.01 kg. Giá = giá cơ bản × (0.5 + (cân nặng − min) / (max − min)), làm tròn tới Xu gần nhất. Giá chốt lúc câu được. | FR16 | Q15, đề xuất P7 |
| BR16 | Mỗi ngày theo giờ máy bốc 3 việc khác nhau trong 6 việc: câu 10 con bất kỳ; câu 3 con Khá; câu 1 con Hiếm hoặc VIP; bán cá được 500 Xu; thắng 5 QTE không sai phím; câu 5 con ở một hồ chỉ định. Hồ chỉ định phải miễn phí hoặc đã mở mãi. Thưởng 100 Xu mỗi việc, đủ 3 thêm 200 Xu, tự cộng. Rác tính là 1 con. | FR18 | Q39, Q40, Q42, Q52, đề xuất P4 |
| BR17 | Chơi lại từ đầu xóa mọi tiến độ và kỷ lục câu cá, giữ số phiên, số phút, ngày chơi, cài đặt âm thanh, và nhiệm vụ cùng thưởng đã nhận trong ngày. Nếu hồ chỉ định không còn mở thì đổi thành Hồ Sinh Thái, giữ số đếm. | FR22 | Q33, Q49, Q52, Q68, đề xuất P8 |
| BR18 | Một phiên kết thúc khi đã 30 phút không có thao tác; F5, đóng rồi mở lại trong 30 phút vẫn là phiên cũ. Phiên thuộc về ngày nó bắt đầu. Chỉ cộng thời gian khi tab đang hiện và có thao tác trong 2 phút gần nhất. Ngày chơi là ngày theo giờ máy có ít nhất 1 lượt câu. Lưu số phiên và số giây theo từng ngày; phút trung bình = tổng phút chia số phiên. Kỷ lục hiện cùng màn nhưng là của ván đang chơi. | FR25 | Q2, Q62, đề xuất P5 |
| BR19 | Vào phố thì đứng giữa phố; vào hồ hoặc F5 trong hồ thì đứng cạnh bến xe của hồ. | FR3, FR4, FR19 | đề xuất P9, Q83 |
| BR20 | Trời theo giờ máy: 7:00–16:30 là ngày; từ 16:30 ngả dần sang hoàng hôn, rõ nhất từ 17:30 tới 18:15; từ 18:15 tối dần, tới 19:15 là đêm hẳn; 4:45–7:00 là bình minh. Giữa các mốc thì đổi dần. Giờ trong ngày chỉ đổi hình, không đổi tỉ lệ cá, thời gian chờ, độ khó hay giá. | FR30 | Q85, đề xuất P11 |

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

Mỗi hồ có sơ đồ riêng (Q84). Cả ba đều có bến xe, 3 NPC, gốc cây có ghế, và nhìn ra thành phố ở phía xa. Khóa `lake_deep`, `lake_moon` và `village` giữ nguyên để bản lưu cũ vẫn đọc được.

**Đề xuất của người viết, cần chủ dự án duyệt cùng SPEC**

- P1: tên, tỉ lệ và cảnh của Hồ Tròn; 8 loài mới; cách xếp cá vào hồ.
- P2: thứ tự ưu tiên biểu cảm và 1.5 giây vui/buồn.
- P3: "không đủ Xu để sửa" nghĩa là dưới 10 Xu.
- P4: rác được tính là 1 con trong nhiệm vụ đếm cá.
- P5: mốc 30 phút, 2 phút và cách tính ngày chơi trong thống kê.
- P6: 3–5 bảng hướng dẫn.
- P7: giá cá chốt lúc câu được, không đổi về sau.
- P8: đổi hồ chỉ định khi chơi lại từ đầu; lượt câu vắt qua 0 giờ tính cho nhiệm vụ mới (EC5).
- P9: điểm nhân vật xuất hiện trong mỗi cảnh.
- P11: các mốc giờ ở BR20, thêm bình minh, và trời chỉ đổi hình chứ không đổi luật.
- P10: điều kiện đo ở NFR1, NFR2 và NFR6 (máy tham chiếu, mạng 10 Mbps, giả định mô phỏng).

## Roles & permissions

| Action / resource | Người chơi | Chủ dự án | Người lạ |
|-------------------|-----------|-----------|----------|
| Tải và chơi game | ✅ khi có mật khẩu | ✅ | ❌ (AC-FR27.2) |
| Đặt, đổi mật khẩu chung | ❌ | ✅ trên hosting | ❌ |
| Đọc, xóa bản lưu | own, trên trình duyệt của mình | ❌ | ❌ |
| Đọc thống kê | own | chỉ khi người chơi tự gửi | ❌ |

## Data requirements

Một bản lưu JSON ở localStorage, key `avatar_fishing_mvp_save_v1`.

| Entity | Field | Type | Required | Constraints / validation | Notes |
|--------|-------|------|----------|--------------------------|-------|
| Save | version | int | yes | = 1 | |
| Save | profile.name | string | yes | BR1 | biệt danh, không gửi ra ngoài |
| Save | profile.gender | enum(male, female) | yes | | |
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
| Fish | speciesId, weight, value | string, number, int | yes | BR15 | tên và hạng tra từ bảng cá |
| Save | quests.date, quests.items, quests.bonusPaid | date, Quest[3], bool | yes | BR16 | giữ lại khi chơi lại từ đầu |
| Quest | type, target, progress, lakeId, rewarded | string, int, int, string, bool | yes | lakeId chỉ có ở việc theo hồ | |
| Save | records.totalCaught, records.totalMissed, records.heaviestFishKg | int, int, number | yes | ≥ 0 | xóa khi chơi lại từ đầu |
| Save | telemetry.days | map ngày → sessions, activeSeconds, casts | yes | BR18 | giữ lại khi chơi lại từ đầu |
| Save | telemetry.lastInputAt | timestamp | yes | BR18 | để biết phiên cũ hay mới |
| Save | settings.muted, settings.guideSeen | bool | yes | | |

```mermaid
erDiagram
  SAVE ||--o{ FISH : basket
  SAVE ||--|{ ROD : owns
  SAVE ||--|{ QUEST : daily
  SAVE ||--o{ FOOD : bag
```

- **Retention / deletion:** dữ liệu nằm trong trình duyệt đến khi người chơi xóa hoặc chơi lại từ đầu. Bản lưu hỏng giữ 1 bản sao gần nhất.
- **Migration of existing data:** none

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
| Free hoặc Resting | bấm nút nhanh NPC | ở hồ; ở phố chỉ có nút của Lão Ngư (FR29) | Walking | đang nghỉ thì dừng hồi |
| Resting | ẩn hoặc hiện lại tab | — | Resting | ẩn thì tạm dừng hồi, hiện lại thì hồi tiếp (Q79) |
| Walking | click điểm khác | — | Walking | đổi đích |
| Walking | tới mặt đất hoặc cầu | — | Free | |
| Walking | tới NPC, Tiệm Câu, bảng nhiệm vụ hoặc bến xe ở phố | — | PanelOpen | mở bảng tương ứng |
| Walking | tới bến xe ở hồ miễn phí hoặc đã mở mãi | — | SceneChange | về phố miễn phí |
| PanelOpen | đóng bảng | — | Free | |
| PanelOpen | chọn hồ ở bảng tuyến xe | BR5 | SceneChange | trừ Xu nếu hồ có phí, lưu Xu cùng cảnh mới |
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

Từ Waiting đến Result, mọi click đi lại, mở cửa hàng, dùng đồ và đổi trang bị đều bị bỏ qua.

## Interfaces

| Kind | Name | Direction | Consumer / provider | FRs |
|------|------|-----------|---------------------|-----|
| UI | trang game tỉ lệ 960x580 | inbound | người chơi | FR1–FR26, FR28–FR31 |
| Storage | localStorage `avatar_fishing_mvp_save_v1` | cả hai | trình duyệt | FR19, FR20, FR22 |
| Event | thông báo giữa các tab cùng trình duyệt | cả hai | tab khác của game | FR21 |
| Clipboard | chữ thống kê | outbound | người chơi | FR25 |
| Hosting | lớp hỏi mật khẩu | inbound | nhà cung cấp hosting | FR27 |

## UI & screens

| ID | Screen | Roles | States | FRs |
|----|--------|-------|--------|-----|
| SCR1 | Tạo nhân vật | Người chơi | trống, tên sai, hợp lệ | FR1 |
| SCR2 | Hướng dẫn | Người chơi | từng bảng, bỏ qua | FR2 |
| SCR3 | Phố: bến xe buýt, Tiệm Câu, bảng nhiệm vụ | Người chơi | bình thường, xe đang chạy, bình minh, ngày, hoàng hôn, đêm | FR3, FR4, FR30, FR31 |
| SCR4 | Bảng tuyến xe ở bến: mỗi hồ một dòng có tên, điều kiện, nút "Đi một lượt" và nút "Mở mãi"; bảng hỏi khi về phố | Người chơi | miễn phí, đủ điều kiện, đã mở mãi, thiếu Xu, thiếu cần, hỏi khi về | FR4 |
| SCR5 | Hồ (3 cảnh, mỗi hồ một sơ đồ theo BR6): nước, chỗ câu, 3 NPC, gốc cây, bến xe về phố | Người chơi | đi lại, chờ, cá cắn, QTE, kết quả, nghỉ, bình minh, ngày, hoàng hôn, đêm | FR3, FR5, FR6, FR8, FR9, FR11, FR17, FR30 |
| SCR6 | Lão Ngư, cũng là bảng của Tiệm Câu | Người chơi | mua, sửa, mồi, thiếu Xu, sửa miễn phí | FR12, FR13, FR14, FR31 |
| SCR7 | Cô Bán Hàng Rong | Người chơi | bình thường, thiếu Xu, túi đầy | FR15 |
| SCR8 | Thương Lái | Người chơi | có cá, giỏ rỗng | FR16 |
| SCR9 | Hành trang: cần, mồi, túi đồ ăn, giỏ cá | Người chơi | bình thường, rỗng | FR12, FR14, FR15 |
| SCR10 | Nhiệm vụ hằng ngày | Người chơi | đang làm, xong, đủ 3 | FR18 |
| SCR11 | Đổi bộ đồ | Người chơi | xem trước, đã đổi | FR23 |
| SCR12 | Thống kê | Người chơi | bình thường, đã sao chép, không sao chép được | FR25 |
| SCR13 | HUD và thanh dưới | Người chơi | bình thường, cảnh báo dưới 25, tắt tiếng | FR24, FR26, FR28, FR29 |
| SCR14 | Thông báo lỗi lưu, tab khác, xác nhận chơi lại | Người chơi | hỏng, bị chặn, tab khác, xác nhận | FR20, FR21, FR22 |
| SCR15 | Màn tải | Người chơi | đang tải, tải lỗi kèm nút thử lại | FR26 |

- **Copy that must not change:** "Bạn đang đói/mệt – thao tác lên/xuống bị chậm!" (GDD 7.2).
- **Accessibility:** theo NFR7. Đi lại và mua bán cần chuột.

## Notifications

| Trigger | Channel | Recipient | Content | FR |
|---------|---------|-----------|---------|----|
| Xong nhiệm vụ | in-app | Người chơi | tên việc, số Xu được cộng | FR18 |
| Câu được cá | in-app | Người chơi | tên, hạng, cân nặng, giá | FR10 |
| Bị chặn quăng câu | in-app | Người chơi | lý do và cách xử lý | FR5 |
| Không lưu được | in-app | Người chơi | tiến độ sẽ không được lưu | FR20 |

## Non-functional requirements

| ID | Category | Requirement | Measure / threshold | How verified |
|----|----------|-------------|---------------------|--------------|
| NFR1 | performance | Cảnh hồ chạy mượt trên laptop văn phòng (4 nhân, 8 GB RAM, card tích hợp, màn 60 Hz) | trung bình ≥ 58 FPS và 95% khung hình < 20 ms trong 60 giây câu cá (Q66) | đo bằng Playwright trên Chromium, chủ dự án thử trên máy thật |
| NFR2 | performance | Tải lần đầu nhanh | chơi được trong < 3 giây ở mạng 10 Mbps | đo bằng Playwright giới hạn mạng |
| NFR3 | compatibility | Chạy trên trình duyệt đã chọn | Chrome, Edge, Firefox 2 bản gần nhất, 0 lỗi console | bộ test khói trên Chromium và Firefox bản hiện tại; thử tay trên Edge và bản liền trước của Chrome, Firefox trước khi gửi link |
| NFR4 | privacy | Không gửi dữ liệu người chơi ra ngoài | 0 request tới tên miền khác sau khi tải | kiểm tra log mạng trong test |
| NFR5 | reliability | Người chơi không kẹt cứng | 0 lần kẹt trong 1.000 ván mô phỏng, mỗi ván 500 lượt | test mô phỏng luật game |
| NFR6 | reliability | Độ dài kinh tế đúng ý | trung vị 90–190 phút để mua hết cần và mở hết hồ (Q67) | mô phỏng: thắng 60–85%, 18–25 giây mỗi lượt, mồi cơm, luôn sửa cần và mua đồ ăn bù thể lực, có 500 Xu nhiệm vụ của 1 ngày |
| NFR7 | accessibility | Dễ nhìn; vòng câu cá và mọi bảng dùng được bằng bàn phím | đứng ở chỗ câu thì chơi trọn 1 lượt với 0 lần dùng chuột; mở bảng thì có sẵn một nút được chọn, Tab không ra khỏi bảng, Esc đóng (trừ bảng bắt buộc như tạo nhân vật, bản lưu hỏng, lỗi game), đóng xong nút vừa dùng được chọn lại; chữ ≥ 12px ở mức phóng 1; tương phản chữ ≥ 4.5:1 ở cả bình minh, ngày, hoàng hôn và đêm; cá cắn báo bằng cả hình và tiếng | test Playwright chỉ dùng bàn phím; kiểm tương phản bảng màu và tên trên cảnh |

## External dependencies

| Dependency | Used for | Failure behavior | Owner / SLA |
|------------|----------|------------------|-------------|
| Cloudflare Pages, có middleware kiểm mật khẩu (Q70) | đưa game cho nhóm bạn | hosting ngừng thì không mở được game; tiến độ trong trình duyệt không mất | tài khoản của chủ dự án, không cam kết SLA |
| localStorage | lưu tiến độ | bị chặn thì chơi không lưu (FR20) | trình duyệt |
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
| EC6 | Chỉnh đồng hồ máy | nhiệm vụ đổi theo ngày của máy, trời đổi theo giờ của máy, chấp nhận | BR16, BR20 |
| EC7 | Chơi lại từ đầu khi việc trong ngày chỉ định Hồ Tròn | đổi thành Hồ Sinh Thái, giữ số đếm | AC-FR22.3 |
| EC8 | localStorage đầy khi đang chơi | báo không lưu được, vẫn chơi tiếp | AC-FR20.3 |
| EC9 | Bấm Space khi đang chờ cá | bỏ qua, không phạt | AC-FR6.4 |
| EC10 | Giữ phím mũi tên trong QTE | chỉ tính 1 lần bấm, bỏ qua phím lặp tự động | AC-FR8.7 |
| EC11 | Hết loại mồi đang chọn | không tự đổi mồi; báo chọn mồi khác hoặc xin mồi cơm | AC-FR5.7 |

## Constraints & assumptions

- **Constraints:** TypeScript, Vite, Canvas 2D, không game engine; luật game tách riêng để test bằng Vitest (Q24). Không backend (GDD 1.3). Hình vẽ mới bằng code, không chép hình hay dùng tên Avatar của TeaMobi (Q4, Q5).
- **Constraints:** hình phải qua cổng duyệt: vẽ 1 Nam, 1 Nữ với vài biểu cảm trên cảnh hồ trước khi làm phần còn lại. Chủ dự án duyệt theo 4 điểm: dễ thương; gợi nhớ Avatar cũ; Nam/Nữ và bộ đồ khác hẳn; biểu cảm nhận ra trong 1 giây. Sau 3 vòng không đạt thì dùng hình chủ dự án cung cấp hoặc asset có giấy phép (Q35, Q36, Q50, Q51). Phong cách mới (Q82) đã được duyệt ngày 2026-12-22. Bộ đồ, cảnh và cá làm sau cũng có tối đa 3 vòng, cùng phương án dự phòng (Q77). 4 cảnh, 3 NPC và hai nhân vật mẫu được đưa vào game ngay theo mẫu đã duyệt; các bộ đồ còn lại và cá chưa vẽ khi chủ dự án chưa chơi thử và nói QTE ổn; phần mua bán vẫn làm tiếp (Q71).
- **Constraints:** phong cách khu phố hiện đại, nét mịn độ phân giải cao, không dùng pixel, kể cả HUD, icon, nút và bảng: lối đá xám, bãi cỏ, hồ nước, thành phố ở xa. Bố cục gợi theo ảnh bản cũ mà chủ dự án gửi, không chép hình. Mẫu chuẩn là `modern-preview.html` và `artifacts/reviews/art-samples/hd-v3-*.png`, có tên trên đầu nhân vật và NPC (Q82, Q84).
- **Constraints:** nhân vật đầu to, chân tay có khớp; khi đi thì bước chân rõ và bàn chân không trượt trên mặt đất (Q81, Q82).
- **Assumptions:** các đề xuất P1–P11 ở Business rules chỉ có hiệu lực khi chủ dự án duyệt SPEC này.

## Sensitive surface

auth

Ranh giới duy nhất là lớp mật khẩu chung ở hosting. Giả định tin cậy: mật khẩu chỉ để hạn chế người lạ, game không có dữ liệu nhạy cảm và không có tài khoản. Mật khẩu không được nằm trong mã nguồn hay bundle. DESIGN phải có bảng STRIDE.

## Open questions

| Question | Blocks | Owner |
|----------|--------|-------|
| Không còn câu hỏi mở. Hosting đã chốt là Cloudflare Pages (Q70). | no | tuanhm |

## Verification approach

- **Automated seam:** luật game (tỉ lệ cá, QTE, giá, trừ chỉ số, nhiệm vụ, lưu/khôi phục) test bằng Vitest với nguồn ngẫu nhiên và đồng hồ giả; luồng màn hình test bằng Playwright.
- **Manual:** chủ dự án duyệt hình mẫu; chơi thử trọn một phiên 15 phút trên máy thật; nghe âm thanh.
- **Unacceptable waiver:** duyệt hình mẫu (Q35), AC-FR19.1 và AC-FR19.2 (không mất tiến độ), NFR5 (không kẹt cứng), AC-FR27.2 (người lạ không vào được).

## Release considerations

- **Rollout:** gửi link và mật khẩu một lần cho cả nhóm khoảng 20 người, sau khi mọi FR Must đã kiểm xong (Q41).
- **Rollback:** đưa lại bản build trước trên hosting; bản lưu giữ `version` để bản cũ vẫn đọc được.
- **Docs / support / training:** hướng dẫn trong game; tin nhắn gửi nhóm ghi cách sao chép thống kê sau 14 ngày.

## Amendments

| Date | Change | Approved by |
|------|--------|-------------|
| 2026-12-22 | Câu được ở bờ trái, bờ phải và trên cầu, tỉ lệ như nhau; ba hồ chung bố cục (Q73). Sửa UC3, FR5, BR6, BR8, AC-FR5.1, AC-FR5.6, bảng hồ, SCR5, NFR7; thêm AC-FR5.8, AC-FR5.9, AC-FR7.6. Thay phần "phải đứng trên cầu" của Q57 | tuanhm: "Duyệt hình mẫu, đồng ý cả hai thay đổi" |
| 2026-12-22 | Khung nhân vật 32x48, đầu khoảng 50%, phóng 2 lần (Q74); hình mẫu cảnh hồ v3 là chuẩn. Sửa Constraints | tuanhm: "Duyệt hình mẫu, đồng ý cả hai thay đổi" |
| 2026-12-22 | Vừa đói vừa mệt hiện 🍖 (Q75); mở bảng khi nghỉ vẫn hồi (Q76); hình đợt sau tối đa 3 vòng (Q77). Sửa BR13, UC5, FR17, AC-FR11.4, State model, Constraints; thêm AC-FR17.3 | tuanhm chọn: "🍖 Đói", "Vẫn hồi tiếp", "Tối đa 3 vòng sửa" |
| 2026-12-22 | Bổ sung không đổi luật: AC-FR18.5 cho EC5, AC-FR20.3 cho EC8, ghi hosting đã chốt ở Q70 | theo EC5, EC8 và Q70 đã duyệt |
| 2026-12-22 | Giá Cần VIP từ 60.000 lên 63.000 Xu để đạt NFR6 (Q78). Sửa bảng cần câu, BR3 | tuanhm chọn: "Cần VIP 63.000 Xu" |
| 2026-12-22 | Ẩn tab khi nghỉ thì không hồi (Q79); ghế đá cũng là chỗ nghỉ (Q80). Sửa FR17, State model; thêm AC-FR17.4, EC12. Ghi rõ nút nhanh NPC khi nghỉ và cổng Q71 | tuanhm chọn: "Không hồi", "Có, như gốc cây" |
| 2026-12-22 | Phong cách hiện đại, nét mịn thay cho pixel và làng quê (Q82); bến xe buýt thay cổng làng (Q83); mỗi hồ một sơ đồ (Q84); trời theo giờ máy (Q85); vé xe, Tiệm Câu ở phố, đổi tên Hồ Hoàng Hôn thành Hồ Mũi Đá và Hồ Nguyệt Quang thành Hồ Tròn (Q86). Thêm FR30, FR31, AC-FR4.6, AC-FR30.1–AC-FR30.3, AC-FR31.1, AC-FR31.2, BR20, P11. Sửa UC1–UC4, FR3, FR4, FR29, BR5, BR6, BR19, các AC liên quan, bảng hồ, State model, SCR3–SCR6, NFR7, EC6, Constraints. Thay Q73, Q74 về bố cục chung và khung pixel | tuanhm đã đồng ý các quyết định: "ok. Dồng ý tất cả"; phần câu chữ và P11 chờ duyệt lại |
| 2026-12-22 | Khung phóng theo cửa sổ (Q87); hỏi lại khi rời hồ bằng vé lượt (Q88); Tiệm Câu làm mọi việc của Lão Ngư (Q89); nút nhanh ở phố đưa tới Tiệm Câu, thay một phần Q63 (Q90). Thêm AC-FR3.4, AC-FR3.5, AC-FR4.7, AC-FR4.8, AC-FR31.3, EC13. Sửa FR3–FR5, FR26, FR29, FR31, AC-FR5.6, AC-FR5.9, AC-FR26.1, AC-FR29.2, AC-FR30.2, BR5, BR14, BR20, State model, SCR3–SCR5, NFR7 | tuanhm chọn: "Phóng theo cửa sổ", "Hỏi khi đã trả vé lượt", "Giống hẳn Lão Ngư", "Đi tới Tiệm Câu"; câu chữ chờ duyệt lại |
| 2026-12-22 | Đang đi và đang chờ cá thì nút chính bỏ khung và chữ, chỉ còn hiệu ứng nhẹ (vệt sáng; phao gợn sóng). Chữ giữ cho trình đọc màn hình | tuanhm: "không cần hiển thị trạng thai đang đi,... đâu mà thay vào đó hiển thị gì đó kiểu hiện đại hơn" |
| 2026-12-22 | Gợi ý chỗ câu đổi từ dải sáng sang gợn sóng trên mặt nước, click được. Sửa AC-FR5.9 | tuanhm: "đổi sang gợn sóng trên mặt nước đi" |

## Approval

- **Approved by:** tuanhm
- **Date:** 2026-12-22
- **Notes:** "Duyệt SPEC, đồng ý cả P1–P10" là cho bản trước; bản có Q82–Q90 chờ duyệt; bản theo Q82–Q90: "duyệt SPEC, DESIGN, PLAN và ADR 0004, làm T26 đi" (2026-12-22)
