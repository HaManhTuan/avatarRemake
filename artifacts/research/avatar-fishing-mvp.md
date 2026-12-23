# Research: Avatar – Khu Câu Cá (Web Remake MVP)

- **Slug:** avatar-fishing-mvp
- **Interview:** v2
- **Mode:** discover
- **Profile:** full
- **Date:** 2026-12-22
- **Question:** MVP game câu cá trên web desktop phải làm đúng những gì, với những con số nào, để bắt đầu thiết kế và code?

## Profile

full — sản phẩm mới hoàn toàn (nhiều màn hình, luật kinh tế, dữ liệu lưu), khởi chạy bằng `/wf:greenfield`.

## Known from context

greenfield: no code yet. Mọi dẫn chiếu `GDD:<dòng>` là `avatar_khu_c_u_c_mvp_game_spec.md:<dòng>`.

- Web desktop, khung cố định 960x580 = HUD 44 + canvas 480 + bottom bar 56, không responsive — GDD:5, GDD:16
- Pixel art 2D, 2 giới tính, mỗi giới 3 bộ đồ, đổi miễn phí — GDD:77-80
- 7 trạng thái biểu cảm và icon bong bóng — GDD:83-91
- 2 hồ: `lake_eco` (miễn phí), `lake_deep` (có phí) — GDD:67-70
- 3 NPC: Lão Ngư (cần/sửa/mồi), Cô Bán Hàng Rong (đồ ăn), Thương Lái Cá (bán cá) — GDD:99-112
- Bảng số 5 cần, 4 mồi, 5 món ăn, 8 loại cá — GDD:121-156
- Quá 2.5s không giật thì cá chạy, vẫn mất mồi, độ bền, thể lực/đói — GDD:47
- Tiêu hao mỗi lượt: thể lực -4/-6/-9, độ no -3, tối thiểu 0 — GDD:163-166
- Thể lực hoặc độ no < 25%: phím ↑/↓ trong QTE trễ ngẫu nhiên 180–320ms, ←/→ bình thường — GDD:168-173
- Nghỉ dưới bóng cây: mỗi 3s +2 thể lực, +1 độ no — GDD:177
- Lưu bằng localStorage, key `avatar_fishing_mvp_save_v1`, không có backend — GDD:28, GDD:184-236
- Ngoài phạm vi: multiplayer, chat, bảng xếp hạng, backend, shop thời trang sâu, mobile — GDD:26-30
- 7 tiêu chí nghiệm thu — GDD:243-249

## Sources

| Source | Date seen | Taken | Fact or inference |
|--------|-----------|-------|-------------------|
| `avatar_khu_c_u_c_mvp_game_spec.md` (GDD v1.0) | 2026-12-22 | luật, bảng số, schema, nghiệm thu | fact |
| `/wf:greenfield` + đường dẫn GDD | 2026-12-22 | yêu cầu làm sản phẩm mới theo GDD | fact |

## Spec snapshot

Xem Q&A log Q1–Q68. Khác GDD: rác 5%/thường 60% ở Hồ Sinh Thái (Q6), Mồi VIP 200 Xu (Q18), ngáp 2.5s (Q32), giá ±50% (Q15), 16 cá và 3 hồ (Q38), nhiệm vụ hằng ngày (Q37), làng có 3 cổng và click để đi (Q54–Q60), giá cần cao cấp tăng (Q61).

## Confirmed

- Người dùng và chỉ số thành công (Q1).
- Thống kê lưu cục bộ, người chơi tự gửi (Q2); link có mật khẩu chung (Q3); hình vẽ mới bằng code (Q4); tên "Khu Câu Cá" (Q5).

## Assumptions

- Không có giả định nào được user chấp nhận ngoài Q&A.

## Ambiguities

| Item | Status | Resolution |
|------|--------|------------|
| Hồ Sinh Thái: 65+30+5 = 100% nhưng có thêm Rác không ghi tỉ lệ (GDD:69) | closed | 5/60/30/5 (Q6) |
| Phí Hồ Hoàng Hôn: 50 Xu/lần hay mở khóa 500 Xu; "nên có Cần trúc" là gợi ý hay bắt buộc (GDD:70) | closed | Cả hai cách, Cần trúc là lời khuyên (Q7) |
| Sức chứa giỏ cá không có số (GDD:40) | closed | 20 con (Q12) |
| Mồi cơm "miễn phí khi hết": số lượng, lúc nào cấp (GDD:132) | closed | 5 mồi tại Lão Ngư khi hết (Q16) |
| QTE "sai hết cơ hội": số lần sai, sai thì làm lại phím hay cả chuỗi (GDD:52) | closed | Về phím đầu, sai lần 3 là thua (Q10) |
| Công thức cộng bonus cá hiếm của cần và mồi; chia tỉ lệ giữa các cá cùng hạng (GDD:121-135) | closed | Nhân theo tỉ lệ (Q14); cùng hạng chia 70/30 (Q27) |
| Công thức giá bán theo cân nặng: mẫu 0.85kg = 38 Xu, giá cơ bản 35 (GDD:224-228) | closed | ±50% theo cân nặng (Q15) |
| Trạng thái đầu game: mẫu có 500 Xu, đủ mua ngay Cần trúc (GDD:197) | closed | 500 Xu như mẫu (Q13) |
| Kẹt cứng: độ bền 0, 0 Xu, giỏ rỗng thì không sửa được cần; bóng cây chỉ hồi thể lực (GDD:119, GDD:178) | closed | Sửa miễn phí 10 điểm cho Cần tre (Q9) |
| Đồ ăn "cất vào túi" (GDD:108) nhưng schema không có túi (GDD:188-236) | closed | Túi 10 món (Q23) |
| Thể lực = 0 có còn quăng câu được không (GDD:166) | closed | Chặn câu (Q17) |
| Trừ độ bền/thể lực khi hụt cá hiếm, khi câu rác, và khi độ bền còn 1 mà phải trừ 2 (GDD:119, GDD:164) | closed | Theo hạng, lỡ giật trừ mức thấp nhất (Q26); độ bền không âm |
| Âm thanh có nhắc ở BITE_ALERT (GDD:46) nhưng không nằm trong phạm vi | closed | Hiệu ứng ngắn, có nút tắt (Q21) |
| "Di chuyển" có nhắc (GDD:177) nhưng không có cơ chế di chuyển | closed | Click thì tự đi tới (Q19) |
| Nguồn hình pixel art; quyền dùng tên/hình Avatar của TeaMobi (GDD:6) | closed | Vẽ mới bằng code, tên "Khu Câu Cá" (Q4, Q5) |
| Nhập tên nhân vật có trong schema (GDD:192) nhưng không có màn hình | closed | Có màn tạo nhân vật (Q22) |
| F5 giữa lượt câu: chỉ lưu sau lượt (GDD:185) nên tải lại tránh được mất mồi | closed | Mất mồi, không phạt thêm (Q20) |
| Mồi VIP chờ tối đa 6s × 0.55 = 3.3s nên không bao giờ ngáp ở mốc 3.5s (GDD:86, GDD:135) | closed | Mốc ngáp 2.5s (Q32) |
| Phím ↑ bị trễ rồi bấm ← ngay sau: thứ tự ghi nhận (GDD:171-172) | closed | Giữ thứ tự bấm (Q28) |

## Q&A log

### Q1. Làm game này cho ai, hiện họ thiếu gì hoặc chơi gì thay thế, con số nào cho biết MVP thành công?

**Area:** problem

**User:** Cho nhóm bạn 8x/9x từng chơi Avatar Java, khoảng 20 người. Giờ họ chỉ xem lại clip trên YouTube vì server cũ không còn như xưa. Thành công là trong 2 tuần đầu có 10 người chơi trên 15 phút mỗi phiên và quay lại ít nhất 3 ngày."

**A:** Người dùng là khoảng 20 bạn bè 8x/9x từng chơi Avatar Java, hiện chỉ xem lại clip YouTube. Thành công: trong 2 tuần đầu, 10 người chơi trên 15 phút mỗi phiên và quay lại ít nhất 3 ngày.

### Q2. Không có backend thì đo chỉ số thành công bằng cách nào?

**Area:** problem, data

**User:** Game tự ghi, bạn bè gửi lại

**A:** Game lưu số phiên, số phút và số ngày chơi trong localStorage, có nút sao chép thống kê để người chơi tự gửi. Không gửi gì ra ngoài.

### Q3. Nhóm bạn mở game bằng cách nào?

**Area:** roles, constraints

**User:** Link có mật khẩu chung

**A:** Đưa lên hosting tĩnh có lớp chặn bằng một mật khẩu chung; chỉ người có mật khẩu vào được.

### Q4. Hình pixel art lấy từ đâu?

**Area:** constraints

**User:** Vẽ mới bằng code

**A:** Sprite vẽ mới bằng dữ liệu pixel trong code, gợi phong cách cũ, không chép hình của TeaMobi, không cần file ngoài.

### Q5. Tên hiển thị của game?

**Area:** scope

**User:** Khu Câu Cá

**A:** Tên hiển thị là "Khu Câu Cá", không dùng chữ Avatar.

### Q6. Tỉ lệ Rác ở Hồ Sinh Thái?

**Area:** rules

**User:** Rác 5%, thường 60%

**A:** Hồ Sinh Thái: Rác 5%, Thường 60%, Khá 30%, Hiếm 5%.

### Q7. Phí vào Hồ Hoàng Hôn?

**Area:** rules

**User:** Cho chọn cả hai

**A:** Người chơi trả 50 Xu mỗi lần vào, hoặc trả 500 Xu một lần rồi vào miễn phí mãi. Cần trúc chỉ là lời khuyên, không bắt buộc.

### Q8. Bấm sai trong QTE thì xử lý thế nào?

**Area:** rules, flows

**User:** Làm giống như game audition 

**A:** QTE theo kiểu game Audition. Chi tiết (sai thì làm lại từ đâu, có bấm Space chốt nhịp không) hỏi tiếp ở câu sau.

### Q9. Gỡ kẹt cứng khi cần hết độ bền, 0 Xu, giỏ rỗng?

**Area:** rules, edge

**User:** Lão Ngư sửa Cần tre miễn phí

**A:** Khi độ bền Cần tre = 0 và không đủ Xu để sửa, Lão Ngư sửa miễn phí 10 điểm độ bền cho Cần tre.

### Q10. QTE kiểu Audition: bấm sai một mũi tên thì sao?

**Area:** rules, flows

**User:** Về phím đầu, tối đa 3 lần sai

**A:** Sai thì cả chuỗi về phím đầu, đồng hồ vẫn chạy. Sai lần thứ 3 thì cá tuột ngay.

### Q11. Có bước bấm Space đúng nhịp sau khi xong chuỗi không?

**Area:** flows, scope

**User:** Không, xong chuỗi là thắng

**A:** Không có bước Space chốt nhịp. Hoàn thành chuỗi trong thời gian quy định là bắt được cá.

### Q12. Sức chứa giỏ cá?

**Area:** rules

**User:** 20 con

**A:** Giỏ chứa tối đa 20 con. Đầy thì chặn quăng câu và hướng người chơi tới Thương Lái.

### Q13. Người chơi mới bắt đầu với gì?

**Area:** rules, data

**User:** 500 Xu như mẫu

**A:** 500 Xu, Cần tre 30/30, 10 mồi cơm, 2 mồi trùn, thể lực 100, độ no 100, ở Hồ Sinh Thái.

### Q14. Bonus cá hiếm của cần và mồi cộng vào tỉ lệ thế nào?

**Area:** rules

**User:** Nhân theo tỉ lệ

**A:** Tỉ lệ Hiếm và VIP nhân với (1 + bonus cần + bonus mồi). Ví dụ Hồ Hoàng Hôn 25% × 1.6 = 40% khi dùng cả Cần VIP và Mồi VIP. Phần tăng lấy bớt từ Rác/Thường/Khá theo tỉ trọng.

### Q15. Giá bán tính theo cân nặng thế nào?

**Area:** rules

**User:** Dao động ±50% quanh giá gốc

**A:** Giá = giá cơ bản × (0.5 + vị trí cân nặng trong khoảng min–max), làm tròn. Nhẹ nhất 50%, nặng nhất 150%. Cá rô 0.85 kg = 42 Xu (khác mẫu 38 trong GDD).

### Q16. Mồi cơm miễn phí khi hết hoạt động thế nào?

**Area:** rules, flows

**User:** Xời Lão Ngư 5 mồi khi hết

**A:** Khi mồi cơm = 0, người chơi đến Lão Ngư nhận miễn phí 1 gói 5 mồi cơm.

### Q17. Thể lực hoặc Độ no xuống 0 thì sao?

**Area:** rules, edge

**User:** Thể lực = 0 thì chặn câu

**A:** Thể lực = 0 thì chặn quăng câu, phải ăn uống hoặc ngồi nghỉ. Độ no = 0 vẫn câu được, chỉ bị phạt trễ phím ↑/↓.

### Q18. Giá Mồi VIP, khi nhân tỉ lệ làm mồi này lỗ khoảng 27 Xu/lượt?

**Area:** rules

**User:** Giảm còn 200 Xu/gói

**A:** Mồi VIP giá 200 Xu/gói 5 mồi (thay 400 trong GDD), bonus vẫn +38%.

### Q19. Nhân vật có đi lại được không?

**Area:** flows, scope

**User:** Click thì tự đi tới

**A:** Click NPC hoặc gốc cây thì nhân vật tự đi bộ tới rồi mới mở cửa hàng hoặc ngồi nghỉ. Không điều khiển đi bằng phím.

### Q20. F5 hoặc đóng tab giữa lượt câu thì tính thế nào?

**Area:** edge, data

**User:** Mất mồi, không phạt thêm

**A:** Lưu ngay lúc quăng câu nên mồi đã trừ. Độ bền, thể lực, độ no giữ nguyên; tải lại thì về trạng thái chờ quăng.

### Q21. Âm thanh ở mức nào?

**Area:** scope

**User:** Hiệu ứng ngắn, có nút tắt

**A:** Hiệu ứng ngắn tạo bằng code (quăng, cá cắn, bấm phím, trúng, hụt), có nút tắt. Không có nhạc nền.

### Q22. Lần đầu mở game thấy gì?

**Area:** screens, flows

**User:** Tạo nhân vật và hướng dẫn

**A:** Màn tạo nhân vật (tên, Nam/Nữ, bộ đồ), sau đó vài bảng hướng dẫn ngắn có nút bỏ qua, rồi vào Hồ Sinh Thái.

### Q23. Túi đồ ăn hoạt động thế nào?

**Area:** rules, data

**User:** Túi 10 món

**A:** Khi mua chọn dùng ngay hoặc cất. Túi chứa tối đa 10 món, dùng được khi không trong lượt câu. Dữ liệu lưu phải thêm trường túi.

### Q24. Công nghệ dựng game?

**Area:** constraints

**User:** TypeScript, Vite, Canvas 2D

**A:** TypeScript, Vite, Canvas 2D, không game engine; luật game tách riêng để test bằng Vitest.

### Q25. Mức hiệu năng và trình duyệt phải chạy tốt?

**Area:** nfr

**User:** Chrome, Edge, Firefox; 60 FPS

**A:** Chrome, Edge, Firefox 2 bản gần nhất; 60 FPS trên laptop văn phòng; tải lần đầu dưới 3 giây. Safari không cam kết.

### Q26. Trừ độ bền và thể lực khi câu rác, thua QTE, lỡ giật?

**Area:** rules

**User:** Theo hạng cá, trừ khi lỡ giật

**A:** Trúng hay thua QTE đều trừ theo hạng: Rác/Thường -1 độ bền, -4 thể lực; Khá -1, -6; Hiếm/VIP -2, -9. Lỡ giật luôn -1 độ bền, -4 thể lực. Mọi lượt -3 độ no.

### Q27. Chia tỉ lệ giữa các loại cá cùng hạng?

**Area:** rules

**User:** Loại đắt hiếm hơn, 70/30

**A:** Trong hạng có hai loại (Thường, Khá, VIP): loại rẻ hơn 70%, loại đắt hơn 30%.

### Q28. Thứ tự ghi nhận khi phím ↑/↓ bị trễ và người chơi bấm tiếp phím khác?

**Area:** rules, edge

**User:** Giữ thứ tự đã bấm

**A:** Phím bấm sau chờ phím trước được ghi nhận xong. Hình phạt chỉ làm tốn thời gian, không biến bấm đúng thành sai.

### Q29. Dữ liệu lưu hỏng hoặc localStorage bị chặn?

**Area:** edge, data

**User:** Báo rõ và cho chơi mới

**A:** Dữ liệu hỏng: giữ một bản sao, báo cho người chơi và mời chơi mới. localStorage bị chặn: vẫn chơi được, có cảnh báo không lưu.

### Q30. Nếu phải cắt bớt, phần nào được làm sau?

**Area:** scope

**User:** Thống kê để gửi lại, Bảng hướng dẫn

**A:** Should (làm sau được): thống kê để gửi lại, bảng hướng dẫn. Must: phần còn lại của phạm vi, gồm cả đi bộ tới NPC và âm thanh. Lưu ý: thiếu thống kê thì chưa đo được chỉ số ở Q1 theo cách ở Q2.

### Q31. Mở game ở hai tab cùng lúc?

**Area:** edge

**User:** Chỉ tab mới nhất chơi được

**A:** Tab mở sau cùng chơi được; tab cũ dừng, không ghi bản lưu nữa và báo game đang mở ở tab khác.

### Q32. Mốc hiện biểu cảm ngáp?

**Area:** rules

**User:** Giảm còn 2.5 giây

**A:** Ngáp khi chờ cá quá 2.5 giây (thay 3.5 trong GDD).

### Q33. Có nút "Chơi lại từ đầu" không?

**Area:** screens, flows

**User:** Có, hỏi xác nhận

**A:** Có nút, hỏi xác nhận rồi xóa tiến độ; giữ thống kê số phiên và ngày chơi.

### Q34. 3 tháng sau khi gửi link, game thất bại hoặc không ai chơi nữa, vì sao?

**Area:** premortem

**User:** tạo hình nhân vật quá xấu, game thiếu chiều sâu

**A:** Hai nguyên nhân: (1) tạo hình nhân vật quá xấu; (2) game thiếu chiều sâu. Hỏi tiếp từng nguyên nhân ở các câu sau.

### Q35. Kiểm soát rủi ro hình nhân vật xấu thế nào?

**Area:** premortem, constraints

**User:** Duyệt mẫu, có phương án dự phòng

**A:** Vẽ thử 1 Nam, 1 Nữ với vài biểu cảm trên cảnh hồ để user duyệt trước khi làm phần còn lại. Sau 3 vòng sửa không đạt thì chuyển sang hình user cung cấp hoặc asset có giấy phép.

### Q36. Hình nhân vật thế nào là đạt?

**Area:** premortem

**User:** Bạn duyệt là đạt

**A:** User (chủ dự án) xem mẫu và là người duy nhất quyết định đạt hay không.

### Q37. Thêm gì để game có chiều sâu?

**Area:** premortem, scope

**User:** Nhiệm vụ hằng ngày, Thêm loại cá và hồ

**A:** Thêm nhiệm vụ hằng ngày (3 nhiệm vụ nhỏ mỗi ngày, có thưởng) và thêm loại cá, hồ. Không chọn sổ sưu tập, không chọn cấp độ/danh hiệu. Mở rộng phạm vi so với GDD:17 và GDD:146-156.

### Q38. Thêm bao nhiêu cá và hồ?

**Area:** scope, data

**User:** 16 loại, 3 hồ

**A:** Tổng 16 loại cá (thêm 8) và 3 hồ (thêm 1, có cá riêng). Bảng số của cá và hồ mới do agent đề xuất, user duyệt trong SPEC.

### Q39. Thưởng nhiệm vụ hằng ngày?

**Area:** rules

**User:** 100 Xu/việc, đủ 3 thêm 200

**A:** 100 Xu mỗi nhiệm vụ, xong cả 3 thêm 200 Xu, tối đa 500 Xu/ngày.

### Q40. Nhiệm vụ đổi mới lúc nào, việc chưa xong thì sao?

**Area:** rules, edge

**User:** 0 giờ theo máy, chưa xong thì mất

**A:** Đổi lúc 0 giờ theo giờ máy người chơi, việc chưa xong bị bỏ. Chấp nhận người chơi chỉnh đồng hồ máy để gian lận.

### Q41. Giao cho nhóm bạn mấy đợt?

**Area:** scope

**User:** Một đợt đầy đủ

**A:** Một đợt: làm xong toàn bộ, gồm nhiệm vụ và cá/hồ mới, rồi mới gửi link.

### Q42. Chọn 3 nhiệm vụ hằng ngày thế nào, nhận thưởng ra sao?

**Area:** rules, flows

**User:** Ngẫu nhiên, tự cộng thưởng

**A:** Mỗi ngày bốc ngẫu nhiên 3 việc khác nhau trong kho 6 việc: câu 10 con bất kỳ; câu 3 con hạng Khá; câu 1 con Hiếm hoặc VIP; bán cá được 500 Xu; thắng 5 QTE không sai phím; câu 5 con ở một hồ chỉ định. Xong là Xu cộng ngay, không cần bấm nhận.

### Q43. Hồ thứ 3 dành cho ai và vào bằng cách nào?

**Area:** rules

**User:** Hồ cuối game, cần Cần sắt

**A:** Hồ cuối game: 150 Xu mỗi lần hoặc 2.000 Xu mở mãi, bắt buộc sở hữu Cần sắt trở lên. Thiếu điều kiện thì báo lý do và không trừ Xu. Agent đề xuất bảng số hồ và 8 cá mới, user duyệt trong SPEC.

### Q44. Hạng có 3 loại cá trở lên ở một hồ thì chia tỉ lệ thế nào?

**Area:** rules

**User:** 60/30/10

**A:** Ba loại chia 60/30/10 theo giá tăng dần; hai loại vẫn 70/30.

### Q45. Đã trả phí vào hồ rồi F5 hoặc hôm sau mở lại thì sao?

**Area:** rules, edge

**User:** Ở lại miễn phí

**A:** Chỉ trả phí khi chuyển từ hồ khác sang. Không đủ Xu thì báo còn thiếu bao nhiêu và ở lại hồ cũ. Áp dụng cho mọi hồ trả phí theo lần.

### Q46. Thống kê và bảng hướng dẫn có bắt buộc trước khi gửi link không?

**Area:** scope

**User:** Bắt buộc cả hai

**A:** Cả hai phải xong trước khi gửi link, làm cuối cùng. Thay phần được cắt ở Q30.

### Q47. Ai giữ mật khẩu chung, nhập sai hoặc bị lộ thì sao?

**Area:** roles

**User:** Bạn giữ, lộ thì đổi

**A:** Chỉ user (chủ dự án) đặt và đổi mật khẩu trên hosting rồi báo lại nhóm. Nhập sai thì bị từ chối và nhập lại, không khóa.

### Q48. Luật cho tên nhân vật?

**Area:** screens, rules

**User:** 2–12 ký tự

**A:** 2–12 ký tự: chữ tiếng Việt, số, dấu cách, gạch dưới. Sai thì báo ngay dưới ô nhập và chưa cho vào chơi.

### Q49. Chơi lại từ đầu thì nhiệm vụ trong ngày xử lý thế nào?

**Area:** edge, rules

**User:** Giữ đến hết ngày

**A:** Giữ nhiệm vụ và thưởng đã nhận đến hết ngày, tối đa vẫn 500 Xu/ngày.

### Q50. Xác nhận: sửa miễn phí 10 điểm, 3 vòng sửa hình, 2 bản trình duyệt gần nhất, 60 FPS trên laptop văn phòng, tải lần đầu dưới 3 giây?

**Area:** nfr, rules

**User:** Đúng hết

**A:** Xác nhận cả năm con số.

### Q51. Chính user duyệt hình mẫu; dựa vào điểm nào để nói đạt?

**Area:** premortem

**User:** Nhìn dễ thương, Gợi nhớ Avatar cũ, Nam/Nữ và bộ đồ khác hẳn, Biểu cảm phân biệt rõ

**A:** User duyệt theo 4 điểm: dễ thương; gợi nhớ Avatar cũ; Nam/Nữ và bộ đồ khác hẳn nhau; biểu cảm nhận ra trong 1 giây.

### Q52. Nhiệm vụ "câu 5 con ở một hồ chỉ định" chỉ chọn hồ miễn phí hoặc hồ đã mở mãi?

**Area:** rules

**User:** Đồng ý

**A:** Chỉ chỉ định hồ miễn phí hoặc hồ người chơi đã mở mãi. User cũng xác nhận bảng tóm tắt Q1–Q51 ("OK").

### Q53. Ý bổ sung của user khi xác nhận tóm tắt

**Area:** scope, flows

**User:** Ngoài ra tôi nên nghĩ làm giống avatar có các cổng để nhân vật đi vào,... remake lại

**A:** Muốn có các cổng trên cảnh để nhân vật đi vào, giống Avatar cũ. Cổng dẫn đi đâu và cách đi hỏi tiếp ở câu sau.

### Q54. Các cổng dẫn tới đâu?

**Area:** scope, screens

**User:** Thêm khu làng trung tâm

**A:** Thêm 1 cảnh làng trung tâm có 3 cổng vào 3 hồ. Đổi hồ thì đi qua làng. Không có nhà riêng, công viên trong MVP.

### Q55. Nhân vật di chuyển thế nào?

**Area:** flows

**User:** Click đâu đi đó

**A:** Click mặt đất, NPC, gốc cây hoặc cổng thì nhân vật đi tới. Không đi bằng phím. Thay phần giới hạn ở Q19.

### Q56. Đi vào cổng của hồ có phí hoặc thiếu điều kiện?

**Area:** flows, rules

**User:** Hiện bảng hỏi ở cổng

**A:** Bảng ghi phí mỗi lần, giá mở mãi và điều kiện cần câu. Trả xong mới vào; thiếu thì báo thiếu gì, không trừ Xu, đứng lại ở làng.

### Q57. Đứng ở đâu mới quăng câu được?

**Area:** rules, screens

**User:** Phải đứng trên cầu

**A:** Chưa ở cầu thì nút Quăng câu mờ đi và có gợi ý đi ra cầu.

### Q58. 3 NPC đứng ở đâu khi có làng?

**Area:** screens, scope

**User:** Ở mọi hồ như GDD

**A:** Cả 3 NPC có mặt ở mỗi hồ. Làng chỉ có 3 cổng và bảng nhiệm vụ.

### Q59. Tạo nhân vật xong bắt đầu ở đâu?

**Area:** flows

**User:** Ở làng

**A:** Bắt đầu ở làng; hướng dẫn chỉ đi vào cổng Hồ Sinh Thái. Thay điểm bắt đầu ghi ở Q13 và Q22.

### Q60. Rời hồ trả phí theo lần rồi vào lại có trả tiếp không?

**Area:** rules

**User:** Trả mỗi lần qua cổng

**A:** Rời hồ là hết vé, vào lại trả tiếp. F5 trong hồ vẫn ở lại miễn phí (Q45).

### Q61. Giá GDD cho mua hết đồ trong 21–43 phút (mô phỏng), chỉnh kinh tế thế nào?

**Area:** rules, premortem

**User:** Khoảng 1,5–3 giờ

**A:** Cần sắt 3.000, Cần carbon 12.000, Cần VIP 50.000 Xu; mở mãi Hồ thứ 3 giá 5.000 Xu (thay 2.000 ở Q43). Cần trúc 500, Hồ Hoàng Hôn 500 và giá cá giữ nguyên. Mô phỏng: 82–169 phút chơi liên tục để mua hết.

### Q62. Mục tiêu 15 phút mỗi phiên tính thế nào?

**Area:** problem, data

**User:** Trung bình các phiên

**A:** Tổng phút chia số phiên trong 14 ngày phải trên 15. F5 hoặc mở lại trong vòng 30 phút vẫn là phiên cũ.

### Q63. Nút nhanh mở 3 NPC trên HUD?

**Area:** screens, flows

**User:** Giữ, nhân vật vẫn đi tới

**A:** Bấm nút giống click NPC: nhân vật đi tới rồi mở cửa hàng. Ở làng thì nút mờ.

### Q64. Phím cuối bấm trước khi hết giờ nhưng ghi nhận sau khi hết giờ vì bị trễ?

**Area:** rules, edge

**User:** Thua

**A:** Tính theo lúc ghi nhận: ghi nhận sau khi hết giờ là thua.

### Q65. Chuyển tab khi đang chờ cá hoặc QTE?

**Area:** edge

**User:** Giờ vẫn chạy

**A:** Đồng hồ không dừng, quay lại muộn thì mất cá.

### Q66. Thế nào là đạt 60 FPS khi đo thực tế?

**Area:** nfr

**User:** Trung bình 58, ít giật

**A:** Trung bình từ 58 FPS trong 60 giây câu cá và 95% khung hình dưới 20 ms.

### Q67. Thời gian mua hết đồ 82–169 phút có chấp nhận không?

**Area:** rules

**User:** Tối thiểu phải 90 phút

**A:** Tối thiểu 90 phút. Tăng Cần VIP từ 50.000 lên 60.000 Xu, mô phỏng cho 91–185 phút (có tính 500 Xu nhiệm vụ ngày đầu).

### Q68. Chơi lại từ đầu thì kỷ lục giữ hay xóa?

**Area:** data, rules

**User:** Xóa cùng tiến độ

**A:** Xóa kỷ lục câu cá; vẫn giữ số phiên và ngày chơi.

### Q69. Dùng PNG sprite sheet hay mảng pixel, có ghép lớp không?

**Area:** constraints

**User:** Đồng ý, viết DESIGN theo hướng ghép lớp này

**A:** Nhân vật ghép từ nhiều lớp, tách dáng và mặt. Nguồn hình là mảng pixel trong code trước (đúng Q4), phần nạp hình chừa đường để thay bằng PNG nếu cần (Q35).

### Q70. Đưa game lên Cloudflare Pages bằng cách nào?

**Area:** constraints

**User:** Nối với repo Git

**A:** Cloudflare Pages nối với repo Git của chủ dự án; push là tự build và deploy. Chủ dự án tự tạo remote, tự commit và push.

### Q71. Chơi thử QTE ở mốc M2 có là điểm dừng bắt buộc không?

**Area:** scope

**User:** Dừng chờ bạn chơi thử

**A:** Chưa vẽ hết hình khi chủ dự án chưa nói QTE ổn. Phần mua bán vẫn làm tiếp trong lúc chờ.

### Q72. Ai thử tay trên Edge, Chrome và Firefox bản liền trước, và laptop văn phòng?

**Area:** constraints

**User:** Bạn tự thử

**A:** Chủ dự án tự thử theo danh sách kiểm từng bước và ghi kết quả.

### Q73. Trong hồ được câu ở đâu?

**Area:** rules, screens

**User:** "đây là ảnh mẫu hồ câu và các nhân vật này. Tôi muốn làm theo format như ảnh mẫu, nhưng pha trộn với làng quê việt nam, có thể có cầu ở giữa chia 2 bờ và nhân vật có thể câu ở cả 2 bờ" và "Duyệt hình mẫu, đồng ý cả hai thay đổi"

**A:** Người chơi câu được ở ba chỗ: bờ trái, bờ phải và trên cầu, tỉ lệ cá như nhau. Cầu nối hai bờ. Cả ba hồ dùng chung bố cục, chỉ khác màu trời và cảnh vật. Đứng ngoài ba chỗ đó thì nút Quăng câu mờ và có gợi ý. Câu trả lời này thay phần "phải đứng trên cầu" của Q57. Hình mẫu đã duyệt (`artifacts/reviews/art-samples/v3-canh-ho.png`) còn có lối đất phía trước ao nối hai bờ và tên trên đầu nhân vật, NPC.

### Q74. Khung nhân vật cỡ nào?

**Area:** screens

**User:** "Nhân vật nên vẽ trên khung 32×32 px hoặc 32×48 px (đầu to chiếm khoảng 50% chiều cao cho dễ thương), sau đó khi vẽ lên Canvas web thì phóng to lên gấp 2x hoặc 3x" và "Duyệt hình mẫu, đồng ý cả hai thay đổi"

**A:** Khung 32x48, đầu khoảng 50% chiều cao, phóng 2 lần không làm mờ. Thay cho khung 48x56.

### Q75. Vừa đói vừa mệt thì hiện bong bóng nào?

**Area:** rules, screens

**User:** 🍖 Đói

**A:** Độ no và thể lực cùng dưới 25 thì hiện 🍖. Chỉ mệt thì hiện 💧.

### Q76. Đang nghỉ mà mở bảng trên HUD thì có hồi tiếp không?

**Area:** rules, flows

**User:** Vẫn hồi tiếp

**A:** Nhân vật vẫn ngồi và vẫn hồi; đóng bảng thì ngồi tiếp.

### Q77. Các đợt hình sau chưa đạt thì xử lý thế nào?

**Area:** premortem, constraints

**User:** Tối đa 3 vòng sửa

**A:** Bộ đồ, cảnh và cá đều có tối đa 3 vòng sửa. Quá 3 vòng thì dùng ảnh PNG từ nguồn khác, giống Q35.

### Q78. Mô phỏng ra 89 phút, dưới mức tối thiểu 90 phút, chỉnh thế nào?

**Area:** rules, nfr

**User:** Cần VIP 63.000 Xu

**A:** Tăng Cần VIP từ 60.000 lên 63.000 Xu (thay phần giá ở Q67). Mô phỏng cho trung vị khoảng 92 phút khi thắng 85% và 185 phút khi thắng 60%. Mức 90–190 phút giữ nguyên.

### Q79. Đang nghỉ mà chuyển sang tab khác thì có hồi tiếp không?

**Area:** edge, rules

**User:** Không hồi

**A:** Chỉ hồi khi tab đang hiện. Quay lại thì nhân vật vẫn ngồi và hồi tiếp từ đó.

### Q80. Click ghế đá cạnh gốc cây có ngồi nghỉ không?

**Area:** screens, flows

**User:** Có, như gốc cây

**A:** Gốc cây và ghế đá là một chỗ nghỉ, click chỗ nào cũng được.

### Q81. Chơi thử T5: hình cổng làng và dáng đi đã đạt chưa?

**Area:** screens

**User:** Cổng làng quá xấu và sơ xài, Tôi cần update thêm, hơn nữa các action của nhân vật lúc đi đang chưa được đẹp và linh hoạt, tôi cần rõ action bươc đi như game avatar

**A:** Chưa đạt. Vẽ lại cổng và cảnh làng, thêm dáng bước đi rõ ràng ngay bây giờ, không đợi T15, T16.

### Q82. Có đổi phong cách hình không, và mẫu mới đã đạt chưa?

**Area:** screens, constraints

**User:** "Tôi muốn thay đổi hết thành phong cách hiện đại, không như đồng quê việt nam hiện tại nữa đâu"; "Nét mịn độ phân giải cao, bạn vẽ mẫu trước đi"; "ảnh mẫu đây . Phong cách hiện đại như vậy"; "ok. Dồng ý tất cả"

**A:** Đổi hết sang phong cách khu phố hiện đại, nét mịn độ phân giải cao, bỏ pixel và làng quê. Mẫu vòng 3 đã được duyệt. Thay phần phong cách ở Q73, khung 32x48 ở Q74 và nguồn mảng pixel ở Q69. Đưa cảnh và hai nhân vật mẫu vào game ngay, không đợi chơi thử QTE như Q71.

### Q83. Cổng làng thay bằng gì?

**Area:** flows, screens

**User:** hơn nữa chỗ cổng lang thay bằng bến xe bus như bản game cũ

**A:** Phố có một bến xe buýt thay cho 3 cổng; bến mở bảng tuyến tới 3 hồ. Mỗi hồ có bến xe để về phố. Thay 3 cổng ở Q54, Q56, Q58, Q59.

### Q84. Ba hồ có hình gì và câu được ở đâu?

**Area:** rules, screens

**User:** hồ cũng có kiểu này - không cần cầu nữa nhé, Hiện tại có 3 hồ thì 1 hồ có cầu, 1 hồ như ảnh trên, 1 hồ tròn và người câu có thể câu xung quanh

**A:** Hồ Sinh Thái có cầu, câu ở hai bờ và trên cầu. Hồ thứ hai có lối đá nhô ra giữa hồ lớn, câu ở ba mép của mũi đá. Hồ thứ ba hình tròn, câu được trọn vòng quanh. Tỉ lệ cá không phụ thuộc chỗ câu. Thay "ba hồ chung bố cục" ở Q73.

### Q85. Ngày, hoàng hôn và đêm đổi theo gì?

**Area:** rules, screens

**User:** Còn hoàng hôn, đêm, ngày thì auto theo thời gian thực khi người dùng chơi

**A:** Mọi cảnh đổi trời theo giờ thật trên máy người chơi, không gắn với từng hồ.

### Q86. Phí thành vé xe, Tiệm Câu ở phố và tên hồ mới?

**Area:** rules, flows, screens

**User:** ok. Dồng ý tất cả

**A:** Đồng ý ba đề xuất. Phí đổi tên thành vé xe, luật và giá giữ nguyên, vẫn có lựa chọn mở mãi. Tiệm Câu ở phố bán cùng hàng, cùng giá với Lão Ngư. Hồ Hoàng Hôn đổi tên thành Hồ Mũi Đá, Hồ Nguyệt Quang thành Hồ Tròn.

### Q87. Có phóng khung game theo cửa sổ không?

**Area:** screens, constraints

**User:** Phóng theo cửa sổ

**A:** Khung giữ tỉ lệ 960x580 và phóng đều theo cửa sổ. Lý do hỏi: ở cửa sổ 1920x950 khung cố định chỉ chiếm 31% diện tích.

### Q88. Rời hồ bằng vé lượt có hỏi lại không?

**Area:** flows, rules

**User:** Hỏi khi đã trả vé lượt

**A:** Hỏi trước khi về phố vì về là hết vé. Hồ miễn phí hoặc đã mở mãi thì không hỏi.

### Q89. Tiệm Câu ở phố làm được gì?

**Area:** rules, scope

**User:** Giống hẳn Lão Ngư

**A:** Bán cần, bán mồi, sửa cần (gồm sửa miễn phí) và cho xin mồi cơm.

### Q90. Ở phố, nút nhanh Lão Ngư làm gì?

**Area:** screens, flows

**User:** Đi tới Tiệm Câu

**A:** Nút đổi tên thành Tiệm Câu và dùng được; hai nút kia vẫn mờ. Thay một phần Q63.

### Q91. Đang đi hoặc đang chờ cá thì nút chính hiện gì?

**Area:** screens

**User:** không cần hiển thị trạng thai đang đi,... đâu mà thay vào đó hiển thị gì đó kiểu hiện đại hơn, loading một cách tinh tế chẳng hạn

**A:** Nút chính bỏ khung và chữ, chỉ còn hiệu ứng nhẹ. Chữ giữ cho trình đọc màn hình.

### Q92. Gợi ý chỗ câu bằng hình gì?

**Area:** screens

**User:** đổi sang gợn sóng trên mặt nước đi

**A:** Gợn sóng trên mặt nước cạnh chỗ câu gần nhất, click được, thay cho dải sáng.

### Q93. Bảng mở ra thì chọn sẵn nút nào, và đổi cần, mồi khi không ở cửa hàng thì làm ở đâu?

**Area:** screens, flows

**User:** đồng ý, sửa DESIGN và bổ sung ticket T11 đi

**A:** Chọn sẵn một nút mà lỡ bấm cũng không mất gì. Hành trang cho đổi cần và mồi ở bất cứ đâu, làm ở T11.

### Q94. Các câu hỏi còn lại trong lúc làm nốt thì ai quyết?

**Area:** scope

**User:** Sau đó tiếp tục làm tất cả các implement còn lại. Nếu cần confirm thì tự xác nhận và đưa ra quyết định cho hợp lí cho enduser

**A:** Agent quyết, ghi rõ là agent quyết. Đã quyết: khung phóng tối đa 2 lần; đổi mật khẩu thì ai cũng phải nhập lại; T15 và T17 không chờ chơi thử QTE, chủ dự án chơi thử và duyệt hình sau; bán xong một con thì chọn sẵn con kế tiếp, ăn xong thì không chọn sẵn món nào.

### Q95. Góp ý sau khi xem game (2026-12-23)

**Area:** UI, scope

**User:** "Các icon trong cửa hàng củ cô hàng rong và lão ngư, tiệm câu, bến xe bus chưa đổi hãy đổi để khớp với từng mục. Ngoài ra trước khi mua/bán cần thêm bước xác nhận nữa. Thêm 1 tới 2 NPC (bot) đứng cố định ở bến xe bus cho tôi, 1 người thì đứng ở bến xe bus, 1 người thì đứng ở vỉa hè. Hồ câu thêm vài bông hoa súng, xen, ... biển hồ không hiện số 1,2,3 mà hiện tên hồ luôn. không cần chú thích cho lão nông, cô hàng rong, thương lái nữa . Thay đổi mù xe bus sang màu đỏ dâu tây"

**A:** Làm hết. Agent hiểu và chọn cách làm theo ủy quyền Q94, chủ dự án có thể đổi: "chú thích" là tên trên đầu 3 người bán, còn tên ở nút nhanh và tiêu đề cửa hàng vẫn giữ; hai người đứng yên nằm ở Phố, không có tên và không có việc gì để làm với họ: bấm người ở vỉa hè thì chỉ đi tới đó, bấm người ở bến xe thì như bấm bến xe; hỏi lại cả khi sửa cần có phí và mua vé xe vì cũng tốn Xu, còn việc miễn phí thì không hỏi; nút chọn sẵn ở bảng hỏi lại là "Thôi". Hình cá ở Thương Lái đã riêng từng loài nên giữ nguyên.

### Q96. Ăn uống có hiệu ứng gì? (2026-12-23)

**Area:** UI

**User:** "ngoài ra chưa có action khi ăn uống nhỉ ? Khi sử dụng đồ ăn tôi nghĩ nên có action loading tinh tế thể hiện nạp năng lượng vào người chẳng hạn"

**A:** Có. Agent chọn cách làm theo ủy quyền Q94: thẻ nhỏ khoảng 1,5 giây vẽ chính nhân vật ăn món đó, vòng năng lượng đầy dần, hai thanh chỉ số trên HUD dâng lên; không khóa thao tác, chỉ số vẫn cộng ngay trong game.

### Q97. Phao rơi trúng người bán thì sao? (2026-12-23)

**Area:** UI

**User:** "Cô hàng rong và thương lái vị trí đứng tôi đang thấy chưa hợp lý lắm, sắp xếp lại vị trí của 2 người này. Ngoài ra khi quăng câu mà đứng gần vị trí của 2 người này thì đang bị phao đè lên nhân vật"

**A:** Sắp lại chỗ đứng ở cả ba hồ và không để phao đè lên người bán, quầy hay xe hàng.

### Q98. Giá cá do admin chỉnh lưu ở đâu? (2026-12-23)

**Area:** data, constraints

**User:** "tôi muốn dùng sqlite có được không ?" → chọn "Cloudflare D1"

**A:** Lưu ở Cloudflare D1 (cơ sở dữ liệu dùng SQLite), đọc và ghi qua Pages Functions. Admin sửa trên web, không cần deploy lại. Bỏ giới hạn "không backend" cho riêng phần này.

### Q99. Giá tăng theo kiểu nào? (2026-12-23)

**Area:** rules

**User:** "admin có thể tự xét tăng giá của từng loại cá. Ví dụ: bán cá lúc nào thì tiền được nhiều hơn chẳng hạn" → chọn "Khung giờ lặp lại"

**A:** Đặt cho từng loài một khung giờ lặp lại mỗi ngày kèm mức nhân giá. Không làm đợt một lần theo ngày.

### Q100. Giá tăng tính lúc nào? (2026-12-23)

**Area:** rules

**User:** Lúc bán

**A:** Tính lúc bán, nên người chơi giữ cá chờ giờ giá cao được. Thay phần "giá chốt lúc câu được" của BR15 và P7.

### Q101. Admin có chỉnh chỉ số khác không? (2026-12-23)

**Area:** scope

**User:** Chỉ giá cá

**A:** Chỉ giá cá. Các bảng khác vẫn nằm trong code.

### Q102. Admin đăng nhập bằng cách nào? (2026-12-23)

**Area:** roles, security

**User:** Mật khẩu admin riêng

**A:** Trang `/admin` có mật khẩu riêng, đặt trong biến bí mật trên Cloudflare, chỉ chủ dự án giữ. Không có tài khoản từng người.

### Q103. Admin chỉnh giá tới mức nào? (2026-12-23)

**Area:** rules

**User:** Chỉ tăng, x1,1 đến x3

**A:** Mỗi khung giờ có mức nhân từ x1,1 đến x3. Không giảm giá, không sửa giá cơ bản; giá cơ bản vẫn theo bảng BR4 trong code.

### Q104. Người chơi biết giờ giá cao bằng cách nào? (2026-12-23)

**Area:** UI

**User:** Bảng giá ở Thương Lái

**A:** Cửa hàng Thương Lái hiện loài đang tăng giá, mức nhân và lịch khung giờ trong ngày. Không có thông báo trên màn hình.

### Q105. Khung giờ theo đồng hồ nào? (2026-12-23)

**Area:** rules

**User:** Giờ Việt Nam

**A:** Giờ Việt Nam (UTC+7) cho mọi người chơi. Trời ngày đêm và nhiệm vụ vẫn theo giờ máy như cũ.

### Q106. Mỗi loài có mấy khung giờ? (2026-12-23)

**Area:** rules

**User:** Tối đa 3, không trùng

**A:** Mỗi loài tối đa 3 khung giờ mỗi ngày. Hai khung của cùng một loài chồng giờ thì trang admin báo lỗi, không lưu.

### Q107. Không tải được lịch giá thì bán thế nào? (2026-12-23)

**Area:** edge

**User:** Bán giá thường

**A:** Vẫn bán được theo giá thường; Thương Lái ghi rõ chưa tải được bảng giá.

### Q108. Admin đổi giá thì người đang chơi nhận khi nào? (2026-12-23)

**Area:** flows

**User:** Khi mở Thương Lái

**A:** Tải lại lịch mỗi lần mở Thương Lái. Giá ở bảng hỏi lại là giá nhận được.

### Q109. Phần giá theo giờ phát hành lúc nào? (2026-12-23)

**Area:** scope

**User:** Cùng đợt đầu

**A:** Làm xong phần admin rồi mới gửi link cho nhóm.

### Q110. Vào `/admin` có cần mật khẩu chung không? (2026-12-23)

**Area:** security

**User:** Chỉ mật khẩu admin

**A:** Chỉ cần mật khẩu admin. Mật khẩu chung không mở được trang này.

### Q111. Nhập sai mật khẩu admin nhiều lần? (2026-12-23)

**Area:** security

**User:** Sai 5 lần chờ 15 phút

**A:** Sai 5 lần thì chặn địa chỉ mạng đó 15 phút.

### Q112. Đăng nhập admin giữ bao lâu? (2026-12-23)

**Area:** security

**User:** Tới khi đóng trình duyệt

**A:** Giữ tới khi đóng trình duyệt. Đổi mật khẩu admin thì phiên cũ mất hiệu lực ngay.

### Q113. Mức tối thiểu 90 phút còn áp dụng khi có giờ giá cao không? (2026-12-23)

**Area:** rules

**User:** Không, admin tự cân

**A:** Mức 90–190 phút (Q67) chỉ áp dụng khi không có khung giờ nào.

### Q114. Chuyển game sang online (2026-12-23)

**Area:** scope, constraints, security

**User:** "Tôi muốn thay đổi SPEC tiếp, giờ game này sẽ cho tối đa 100 người chơi online cungf nhau nên người chơi khôgn cần mật khẩu để vào nữa ngoài ra giờ dùng sqlite rồi thì không lấy config ở client nữa, phát hành thêm cơ chế chống cheat"

**A:** Tối đa 100 người chơi online cùng nhau; bỏ mật khẩu chung; các chỉ số lấy từ cơ sở dữ liệu, không lấy từ client; có chống gian lận. Thay Q3, Q40, Q47, phần còn lại của "không backend, không multiplayer" và Q101 về nơi lưu các bảng số. Chi tiết đang hỏi tiếp.

### Q115. Online cùng nhau tới mức nào? (2026-12-23)

**Area:** scope

**User:** Thấy nhau trong cảnh

**A:** Thấy nhân vật, tên và việc câu cá của người khác ở phố và hồ. Mỗi người câu và bán cá riêng. Không chat.

### Q116. Nhận ra người chơi bằng cách nào? (2026-12-23)

**Area:** roles, security

**User:** Tên và mật khẩu riêng

**A:** Người chơi tự đăng ký tên và mật khẩu, chơi tiếp được trên máy khác. Quên mật khẩu thì admin đặt lại giúp.

### Q117. Chống cheat tới mức nào? (2026-12-23)

**Area:** security, rules

**User:** Server quyết mọi kết quả

**A:** Server giữ Xu, giỏ cá, tỉ lệ cá và chấm QTE; trình duyệt chỉ gửi thao tác và vẽ hình. Chấp nhận công cụ tự bấm phím chỉ hạn chế được một phần. Thay Q40.

### Q118. Phát hành bản online thế nào? (2026-12-23)

**Area:** scope

**User:** Chỉ phát hành bản online

**A:** Sửa thẳng SPEC này, không gửi link cho tới khi xong phần online. Không phát hành bản chơi một mình.

### Q119. Server đặt ở đâu? (2026-12-23)

**Area:** constraints

**User:** "hiện tại chưa có chi phí duy trì và game này phi lợi nhuận nên tôi muốn làm ftee, tự tìm nguồn free cho tôi"

**A:** Chi phí duy trì phải là 0 đồng. Agent tìm và đề xuất nơi đặt miễn phí; lựa chọn cụ thể ghi ở câu sau.

### Q120. Admin sửa được những bảng nào khi chỉ số nằm trong cơ sở dữ liệu? (2026-12-23)

**Area:** scope

**User:** Chỉ khung giờ giá cá

**A:** Server đọc mọi chỉ số từ cơ sở dữ liệu; trang admin chỉ sửa khung giờ giá cá. Các bảng khác đổi qua bản cập nhật.

### Q121. Mất mạng giữa lúc chơi? (2026-12-23)

**Area:** edge

**User:** Tạm dừng và nối lại

**A:** Hiện đang kết nối lại và tự thử. Lượt câu đang dở bị hủy, chỉ mất mồi. Nhân vật biến mất với người khác sau 30 giây. Không chơi offline.

### Q122. Đủ 100 người online thì sao? (2026-12-23)

**Area:** edge

**User:** Hàng chờ tự vào

**A:** Người tới sau vào hàng chờ, thấy số thứ tự, có chỗ thì tự vào. Không thao tác 30 phút thì bị cho ra để nhường chỗ.

### Q123. Chọn nơi đặt miễn phí nào? (2026-12-23)

**Area:** constraints

**User:** Cloudflare Free

**A:** Cloudflare gói Free. Vượt hạn mức ngày thì game báo tạm đóng tới 7 giờ sáng giờ Việt Nam. Phải chạy thử tải 100 người trước khi viết code chính. Đã loại Oracle Always Free, Google e2-micro, Render, Fly.io.

### Q124. Server lưu tiến độ thường xuyên tới mức nào? (2026-12-23)

**Area:** data

**User:** Mỗi phút và khi thoát

**A:** Gom thay đổi, ghi mỗi phút một lần và khi người chơi thoát. Mua cần và mở mãi hồ thì ghi ngay. Server gặp sự cố thì mất nhiều nhất khoảng một phút câu cá.

### Q125. Admin quản lý tài khoản tới đâu? (2026-12-23)

**Area:** roles

**User:** Đặt lại MK, khóa, đổi tên

**A:** Tìm tài khoản, đặt lại mật khẩu, khóa và mở khóa, đổi tên phản cảm. Không sửa Xu, không xem lịch sử giao dịch.

### Q126. Mục tiêu thành công của bản online? (2026-12-23)

**Area:** metric

**User:** 50% người đăng ký đạt

**A:** Trong 14 ngày đầu, ít nhất 50% người đăng ký chơi từ 3 ngày khác nhau và trung bình trên 15 phút mỗi phiên. Server tự tính.

**Nguồn cho Q119, Q123 (đọc 2026-12-23):** `https://developers.cloudflare.com/durable-objects/platform/pricing/`, `https://developers.cloudflare.com/durable-objects/platform/limits/`, `https://developers.cloudflare.com/durable-objects/best-practices/websockets/`, `https://developers.cloudflare.com/workers/platform/limits/`, `https://developers.cloudflare.com/d1/platform/pricing/`, `https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm`, `https://docs.cloud.google.com/free/docs/free-cloud-features`, `https://render.com/docs/free`, `https://docs.fly.io/about/pricing`. Chưa rõ trong tài liệu: tin nhắn WebSocket tới có được tính 20:1 ở gói Free không; 10 ms CPU có áp dụng cho Durable Objects không.

### Q127. Tiến độ trên server bị hỏng thì sao? (2026-12-23)

**Area:** edge

**User:** Mời chơi mới, giữ bản hỏng

**A:** Người chơi chọn chơi mới ngay hoặc chờ chủ dự án sửa. Bản hỏng cất riêng, không mất.

### Q128. Mốc 14 ngày của chỉ số thành công? (2026-12-23)

**Area:** metric

**User:** Từ ngày mỗi người đăng ký

**A:** Tính trên người đăng ký trong 14 ngày đầu mở game; mỗi người có 14 ngày riêng từ ngày đăng ký. Kết quả cuối có sau 28 ngày.

### Q129. Admin có xóa tài khoản được không? (2026-12-23)

**Area:** roles, data

**User:** Có

**A:** Admin xóa tài khoản và toàn bộ tiến độ sau khi gõ lại tên để xác nhận. Không khôi phục được.

### Q130. Người chơi tự đổi mật khẩu được không? (2026-12-23)

**Area:** security

**User:** Có

**A:** Đổi trong menu, phải nhập mật khẩu cũ; những nơi khác đang đăng nhập bị thoát.

## Decisions

| Decision | Alternatives rejected | Why |
|----------|----------------------|-----|
| Bonus cá hiếm nhân tỉ lệ (Q14) | Cộng thẳng, có hoặc không có trần | User chọn; cá hiếm vẫn hiếm |
| TypeScript, Vite, Canvas 2D (Q24) | Phaser 3; React và Canvas | User chọn |
| Một đợt đầy đủ (Q41) | Hai đợt | User chọn |
