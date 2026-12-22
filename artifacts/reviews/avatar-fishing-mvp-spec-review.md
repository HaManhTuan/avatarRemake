# Spec review: Khu Câu Cá (Web Remake MVP)

- **Slug:** avatar-fishing-mvp
- **Template:** v2
- **Profile:** full
- **Round:** 10
- **Date:** 2026-12-22
- **Reviewers run:** wf:requirements-reviewer, wf:design-reviewer, wf:plan-reviewer (vòng 10)
- **Lint:** spec-lint: ok (research, spec, design, plan, tickets)

## Reviewed artifacts

| Artifact | Content sha256 |
|----------|----------------|
| artifacts/specs/avatar-fishing-mvp.md | e93d2b9b0db5ab068bf39ede0793fda77655b5219307778bfdab7b1276200f82 |
| artifacts/designs/avatar-fishing-mvp.md | a1b1da9ece53e42defc1e600459937735e28d368d5498838aa772f2161ebc819 |
| artifacts/plans/avatar-fishing-mvp.md | 1ebfb5084013b5caacc42adb9520c78726b993ca5310014a29141003933e5703 |
| artifacts/tickets/avatar-fishing-mvp.md | 80707842d1c3cfd99bbd47dd21e36b936bb8699af3325ecd05b63afd977bb92a |

## Findings

| ID | Severity | Rule | Location | Finding | Evidence | Suggested fix | Status |
|----|----------|------|----------|---------|----------|---------------|--------|
| R1 | major | RQ-COMP | BR18 | Thống kê chưa đo đúng chỉ số thành công: F5 chưa rõ có tạo phiên mới, số liệu không theo ngày, 'mỗi phiên' bị đổi thành trung bình mà không ghi | Q1, Q2 | BR18 định nghĩa phiên, lưu theo ngày, thêm AC-FR25.3 và AC-FR25.4 (Q62) | fixed |
| R2 | major | RQ-VER | AC-FR7.x | Cách chia trong hạng 70/30 và 60/30/10 không có AC | Q27, Q44, BR9 | Thêm AC-FR7.4, AC-FR7.5 | fixed |
| R3 | major | RQ-TRACE | UC4, UC6, SCR13 | Nút nhanh trên HUD chỉ là trigger, không có FR, AC, màn hình | GDD:97, Q58 | Thêm FR29 và AC (Q63) | fixed |
| R4 | major | RQ-TRACE | Business rules | P1–P5 chưa đủ các quyết định người viết tự thêm | FR2, EC4, EC5, BR15, BR17, NFR2, NFR6 | Thêm P6–P10; EC4 do user quyết (Q65) | fixed |
| R5 | major | RQ-CONS | UC5 1a | Đang ngồi nghỉ mà quăng câu được, trái BR6 | Q57, BR6 | Bỏ 'hoặc quăng câu' | fixed |
| R6 | major | RQ-VER | FR4, FR5, FR8, FR11, FR14, FR24 | Nhiều nhánh của FR Must không có AC | BR6, EC11 | Thêm AC-FR4.5, 5.7, 8.6, 11.3–11.5, 14.4, 24.3 | fixed |
| R7 | major | RQ-EDGE | BR12 | Phím bấm trước hạn nhưng ghi nhận sau khi hết giờ chưa rõ thắng hay thua | Q28 | BR12 tính theo lúc ghi nhận, AC-FR9.4 (Q64) | fixed |
| R8 | minor | RQ-NFR | NFR1, NFR3 | Ngưỡng 58 FPS thấp hơn 60 user xác nhận; thiếu cấu hình máy và phiên bản kiểm | Q25, Q50 | Q66 chốt 58 FPS và 95% khung dưới 20 ms; ghi máy tham chiếu | fixed |
| R9 | minor | RQ-CONS | NFR6 | Cho phép 80 phút, thấp hơn 1,5 giờ; thiếu giả định mô phỏng | Q61 | Cần VIP 60.000 Xu, ngưỡng 90–190 phút (Q67) | fixed |
| R10 | minor | RQ-CONS | BR17 | Chơi lại từ đầu không rõ kỷ lục giữ hay xóa | Q33 | Xóa kỷ lục (Q68) | fixed |
| R11 | minor | RQ-COMP | UC2, Data | Vị trí được lưu nhưng dữ liệu chỉ có sceneId | AC-FR19.1 | Đổi thành lưu cảnh, thêm BR19 | fixed |
| R12 | minor | RQ-COMP | State model | Thiếu trạng thái mở bảng, chuyển cảnh và màn tải | SCR3, NFR2 | Thêm PanelOpen, SceneChange, SCR15 | fixed |
| R13 | minor | RQ-EDGE | FR21 | Lượt dở và cách chơi lại ở tab cũ chưa nêu | Q31 | Thêm UC8 1f, AC-FR21.3 | fixed |
| R14 | minor | RQ-VER | EC7 | AC-FR22.1 không phủ việc đổi hồ chỉ định | BR17 | Thêm AC-FR22.3 | fixed |
| R15 | minor | RQ-NFR | Accessibility | Không có NFR đo được | dòng Accessibility | Thêm NFR7 | fixed |
| R16 | minor | RQ-AMB | GLOSSARY.md, SCR9 | Chưa có từ của game; 'túi' có hai nghĩa | GLOSSARY.md:45 | Thêm 10 từ, đổi SCR9 thành Hành trang | fixed |
| R17 | blocker | DS-SEC | Security design | Hết hạn mức ở chế độ fail open thì file tĩnh được phát không qua mật khẩu | AC-FR27.2; tài liệu Cloudflare Pages routing | Bắt buộc Fail closed trong Configuration, Rollout, ADR 0003 | fixed |
| R18 | major | DS-SEC | Rollout & rollback | Đổi mật khẩu không có hiệu lực với bản deploy cũ | Q47 | Thêm quy trình đổi mật khẩu và kiểm sau rollback | fixed |
| R19 | major | DS-COV | Data design, UC8 | Việc đổi hồ chỉ định khi chơi lại không có nơi xử lý | BR17, AC-FR22.3 | Game xử lý reset, SaveStore chỉ ghi, thêm sơ đồ | fixed |
| R20 | major | DS-CONTRACT | Lệnh gửi vào Game | Core không biết tab đang ẩn nên có thể cộng dư giờ chơi | BR18 | Thêm visibilityChanged | fixed |
| R21 | major | DS-DATA | Data design | Không nói lúc nào lưu thống kê | BR18, AC-FR25.3 | Lưu mỗi 15 giây, khi ẩn tab và pagehide | fixed |
| R22 | major | DS-COV | Components | Thiếu sơ đồ cảnh, vùng đi được và đường đi | FR3, BR19 | Thêm scenes.ts và luật đi | fixed |
| R23 | major | DS-DATA | Data design | Luật tương thích bản lưu mâu thuẫn | Release considerations | Điền mặc định trước khi kiểm; nêu trường hợp không được rollback | fixed |
| R24 | minor | DS-CONC | Concurrency & consistency | Giật muộn có thể thành công trước khi tick chạy | FR6, AC-FR6.3 | dispatch xử lý mốc tới hạn trước | fixed |
| R25 | minor | DS-FAIL | Error handling | Màn tải lỗi cần script nhưng CSP cấm script nội tuyến | SCR15 | Thêm boot.js riêng | fixed |
| R26 | minor | DS-CONTRACT | Components | Space chưa rõ khi nút HUD đang có focus | NFR7 | Thêm định tuyến phím | fixed |
| R27 | minor | DS-DATA | Components | Đổi sang PNG chưa nêu bước tải và màu | Q35, Q69 | piece trả RGBA, thêm loadArt | fixed |
| R28 | minor | DS-COV | Components | Chưa có dáng khi vừa đi vừa mệt, chưa nêu nơi chọn biểu cảm | FR11, BR13 | Thêm mood.ts và luật khi đi | fixed |
| R29 | minor | DS-OBS | Error handling | Chỉ bắt lỗi trong vòng lặp | Error handling | Thêm onerror và unhandledrejection | fixed |
| R30 | major | DS-SEC | Configuration & flags | Fail closed chưa nói rõ cho từng môi trường, preview có thể bị lộ | AC-FR27.2 | Đặt cho cả hai môi trường và tắt preview | fixed |
| R31 | major | DS-DATA | Data design | Chưa định nghĩa việc lưu khi chưa có nhân vật; F5 ở màn tạo nhân vật có thể hủy việc chơi lại | AC-FR1.2, AC-FR22.1 | Thêm trạng thái noProfile | fixed |
| R32 | major | DS-CONTRACT | API & event contracts | view() không có hợp đồng dù UI chỉ được đọc từ đó | AC-FR5.6, AC-FR12.2, AC-FR29.2 | Thêm hợp đồng view() và can(command) | fixed |
| R33 | minor | DS-CONTRACT | Components | Click mặt nước cạnh cầu đưa nhân vật lên cầu | AC-FR3.3 | Chỉ tìm điểm gần nhất trên bờ | fixed |
| R34 | minor | DS-FAIL | SaveStore | reset không có kết quả khi ghi thất bại | BR17 | Ghi, đọc lại rồi mới xóa; kiểm khi đọc | fixed |
| R35 | minor | DS-FAIL | Rollout & rollback | Xóa bản deploy cũ làm mất đường quay lại | SPEC Release considerations | Deploy lại commit trước | fixed |
| R36 | minor | DS-CONTRACT | Components | Chưa rõ ai biết có bảng đang mở | SPEC State model | openPanel và closePanel đi qua Game | fixed |
| R37 | minor | DS-COV | Components | Chưa nêu cách vẽ 3 NPC | FR3, SCR5 | NPC dùng bakeCharacter | fixed |
| R38 | minor | DS-ALT | Alternatives considered | Netlify và Vercel bị loại mà chưa có căn cứ | ADR 0003 | Tra giá, ghi lý do và nguồn | fixed |
| R39 | blocker | PL-TRACE | T4, T7 | AC-FR19.2 không có test thật cho F5 khi đang chờ cá | TC-T4.4 chỉ đọc bản lưu mẫu; SPEC Unacceptable waiver | e2e F5 khi chờ ở T6 và khi QTE ở T7, bỏ khỏi T4 | fixed |
| R40 | major | PL-TRACE | PLAN Traceability | Dải TC che các rule không có test: BR19, kỷ lục và lúc lưu của BR18, 3 loại việc của BR16, bỏ dấu cách của BR1 | SPEC BR1, BR16, BR18, BR19 | Thêm case ở T4, T5, T7, T13, T19; trace BR tới đúng TC | fixed |
| R41 | major | PL-ORDER | T8, T12, T22 | Ba chỗ dùng thứ mà bước sau mới làm: chơi 1 lượt, giá cá, ngồi nghỉ | TC-T8.9, BR15 | Chuyển kiểm mạng sang T23, BR15 sang T7; T8 kiểm bằng trạng thái giả, T11 kiểm thật | fixed |
| R42 | major | PL-ORDER | PLAN Order | Ticket ghi song song nhưng sửa chung file; `game.ts` thiếu trong Files | DESIGN: chỉ Game gọi | Thêm `game.ts`, đặt lại cờ Parallel, mặc định làm lần lượt | fixed |
| R43 | major | PL-SLICE | T7, T15, T16 | Không ticket nào đưa hình thật vào game; thông báo câu được cá không có file hay test | SPEC Notifications, UC3 bước 6 | Thêm renderer và case vào T15, thông báo vào T7, hình cá vào T17 | fixed |
| R44 | major | PL-TEST | T6, T7 | Mức test lệch DESIGN; không có e2e thắng trọn lượt | DESIGN Test strategy | Đưa về unit, thêm e2e trọn lượt bằng phím và bằng nút | fixed |
| R45 | major | PL-ENV | T1, T4 | Không bước nào tạo chế độ build test và bản lưu mẫu | DESIGN Configuration | T1 tạo chế độ test và kiểm bản thật không có; T4 tạo fixtures | fixed |
| R46 | major | PL-ENV | PLAN Environments, T24 | Chưa chọn cách deploy | FR27; repo chưa có commit và remote | Nối repo Git riêng tư (Q70), ghi build command, output, điều kiện trước T24 | fixed |
| R47 | major | PL-RISK | T22, T23 | CSP và header chưa được test trước khi lên link thật | DESIGN Security design | Unit kiểm header ở T22, e2e sau middleware ở T23 | fixed |
| R48 | major | PL-RISK | T24 | Thử rollback sau khi đã xóa bản cũ nên không chạy được | DESIGN Rollout & rollback | Đổi thứ tự: rollback, rồi đổi mật khẩu, rồi deploy lại commit cũ | fixed |
| R49 | minor | PL-SIZE | T16 | Gộp 4 cảnh, 3 NPC và 16 cá | tiêu đề ticket | Tách 16 cá thành T17 | fixed |
| R50 | minor | PL-TEST | T1 | Lệnh typecheck, test, test:sim chưa chắc chạy đúng | bộ lọc `art` khớp `start.spec.ts` | T1 tạo đủ lệnh, tách e2e và sim khỏi `npm test` | fixed |
| R51 | minor | PL-RISK | T8, T18, T21 | Chơi thử và nghe tay không có TC, không có trong DoD | PLAN Risks | Thêm TC manual và mục DoD; M2 là điểm dừng (Q71) | fixed |
| R52 | minor | PL-TEST | T21 | "Kẹt" chưa định nghĩa, thiếu giả định của NFR6 | SPEC NFR6 | Ghi định nghĩa và giả định vào test case | fixed |
| R53 | minor | PL-INVEST | T23 | Phải đạt tốc độ nhưng không được sửa `src/`; không kiểm lỗi console tự động | NFR1, NFR3 | Cho sửa `src/`, đo thử sớm ở T7, mọi e2e kiểm lỗi console | fixed |
| R54 | minor | PL-ENV | T23 | Chưa rõ ai có máy thử tay | NFR3 | Chủ dự án tự thử (Q72), ghi điều kiện trước T23 | fixed |
| R55 | minor | PL-DOD | T2, T24 | Bằng chứng thử tay ghi nhiều nơi; `curl -I` exit 0 cả khi nhận 200 | PLAN Definition of Done | Ghi một nơi là file verify; so mã HTTP với 401 | fixed |
| R56 | major | PL-TRACE | T4, T12 | AC-FR19.1 chỉ kiểm bằng bản lưu mẫu, không có F5 sau khi câu, bán, mua | FR19 "sau mỗi thay đổi tiến độ" | e2e và unit lưu theo từng lệnh ở T12 | fixed |
| R57 | major | PL-ENV | T8 | Chơi thử M2 không thể tới lúc đói/mệt vì chỉ có 12 mồi; thiếu e2e cho cảnh báo | BR2, BR11, BR12 | Bản build test có hai bản lưu mẫu, thêm e2e | fixed |
| R58 | major | PL-TRACE | T19 | Không có test chứng minh phiên thứ hai được đếm | BR18 | 4 case về ranh giới phiên và ngày | fixed |
| R59 | major | PL-TEST | PLAN Order | Từ T2 tới T22 không chạy typecheck và toàn bộ test | Verify của các ticket | Luật cuối mọi ticket, chạy toàn bộ e2e ở các mốc | fixed |
| R60 | major | PL-TEST | T21, T3 | Mô phỏng không ghi thứ tự mua; giá nằm sát ngưỡng dưới | NFR6 | Ghi thứ tự rẻ trước, hạt giống cố định, chạy sớm ở T3 | fixed |
| R61 | major | PL-INVEST | Files nhiều ticket | Thiếu file phải sửa: game.ts, main.ts, hud.ts, file verify | DESIGN Components | Bổ sung Files; T15 và T16 không làm cùng lúc | fixed |
| R62 | minor | PL-TRACE | T13 | Vài phần của BR16 và nút HUD chưa có case | BR16, UC7 | Thêm 3 case unit, mở rộng e2e | fixed |
| R63 | minor | PL-ORDER | T14 | Cần dữ liệu của T18, T19, T20 làm sau | BR17 | T14 dùng bản lưu mẫu, kiểm chung ở T23 | fixed |
| R64 | minor | PL-TEST | T7 | Đo tốc độ sớm chưa có file và lệnh | PLAN Risks | performance.spec.ts trong T7 | fixed |
| R65 | minor | PL-ENV | T1 | Thiếu .gitignore, lockfile, phiên bản Node | PLAN Environments | Thêm vào T1 | fixed |
| R66 | minor | PL-ENV | PLAN Environments | Chưa có nhánh main để deploy | git log | Ghi lệnh trong docs/release/cloudflare.md, chủ dự án tự chạy | fixed |
| R67 | minor | PL-DOD | T24 | Không ai viết tin nhắn gửi nhóm | SPEC Release considerations | Tin nhắn mẫu trong T24 và DoD | fixed |
| R68 | major | RQ-TRACE | SPEC Constraints, Amendments | SPEC không ghi khung nhân vật 32x48 đã duyệt | Q74 | Thêm Constraints và dòng Amendments | fixed |
| R69 | major | RQ-TRACE | SPEC bảng hồ, Constraints | SPEC không ghi phong cách cảnh theo ảnh mẫu pha làng quê Việt Nam | Q73 | Thêm Constraints, lấy v3-canh-ho.png làm chuẩn | fixed |
| R70 | major | RQ-AMB | BR6 | Chưa rõ phạm vi 'bờ trái', 'bờ phải' được câu | BR6, AC-FR5.6, AC-FR5.8 | BR6 định nghĩa dải sát mép ao, thêm AC-FR5.9, từ Chỗ câu | fixed |
| R71 | minor | RQ-CONS | SPEC Open questions | Hosting và cổng duyệt hình còn ghi là chưa chốt | Q70, Q73 | Cập nhật theo Q70 và lần duyệt vòng 3 | fixed |
| R72 | minor | RQ-VER | EC5, EC8 | Hai trường hợp biên dẫn AC không chứng minh được | AC-FR18.3, AC-FR20.2 | Thêm AC-FR18.5, AC-FR20.3 | fixed |
| R73 | minor | RQ-TRACE | SPEC bảng hồ | Lối đất trước ao không có trong Q73 | Q73 | Dẫn hình mẫu đã duyệt | fixed |
| R74 | minor | RQ-TRACE | FR5, BR6 | Chưa ghi Q73 thay phần 'phải đứng trên cầu' của Q57 | Q57 | Ghi ở Q73 và Amendments | fixed |
| R75 | minor | RQ-EDGE | AC-FR11.4 | Chưa rõ bong bóng khi vừa đói vừa mệt | BR13 | Q75: hiện 🍖 | fixed |
| R76 | minor | RQ-AMB | GLOSSARY.md | 'Hồ' và 'ao' chưa phân biệt | SPEC bảng hồ | Thêm hai từ | fixed |
| R77 | major | DS-COV | DESIGN Sơ đồ cảnh | Phao có thể rơi lên bờ hoặc lên cầu | AC-FR5.8; ecoLake.ts | Tự quay về giữa ao; bờ chia 2 đoạn tránh đầu cầu; test mọi điểm | fixed |
| R78 | major | DS-FIT | DESIGN Current state | Current state ghi chưa có code; UI giữ hằng số luật riêng | src/ui/hud.ts, src/art/scenes/ecoLake.ts | Viết lại Current state, nêu phần giữ và phần đổi | fixed |
| R79 | minor | DS-CONTRACT | DESIGN lệnh cast | Chưa rõ quăng khi đang đi hoặc nghỉ | SPEC State model | Chỉ nhận ở free; thêm lý do moving | fixed |
| R80 | minor | DS-CONTRACT | DESIGN view() | Thiếu phao, tổng thời gian QTE, tên nhân vật | qteBar.ts, drawName | Thêm float, tổng thời gian, tên | fixed |
| R81 | minor | DS-COV | DESIGN Sơ đồ cảnh | Chưa nêu thứ tự vẽ với xe và sạp trên lối đi | ecoLake.ts | Vẽ theo y của chân, tách xe và sạp thành lớp riêng | fixed |
| R82 | minor | DS-COV | DESIGN QTE | Bảng QTE che nhân vật khi câu trên cầu | hud.css | Đặt bảng ở nửa dưới khi trên cầu; TC-T7.23 | fixed |
| R83 | minor | DS-CONTRACT | DESIGN tốc độ | Chưa ghi đơn vị tọa độ của core | src/core/index.ts | Hệ 480x240, 120 đơn vị mỗi giây | fixed |
| R84 | major | PL-TRACE | T6 | TC-T6.15 chỉ thử một điểm mỗi chỗ câu | AC-FR5.8 | Thêm TC-T6.17 | fixed |
| R85 | major | PL-ORDER | T5, T16 | Tọa độ chưa lấy từ cảnh đã duyệt, tới T16 mới so | ecoLake.ts | Dời tọa độ ở T5, thêm TC-T5.12 | fixed |
| R86 | major | PL-INVEST | PLAN Current state, T4–T13 | Ticket viết như làm giao diện từ đầu; Files thiếu | src/ui/* | Cập nhật Current state, quy tắc nối phần có sẵn, bổ sung Files | fixed |
| R87 | major | PL-TRACE | TC-T23.7 | Không có số FPS trên laptop tham chiếu | NFR1 | Thêm đo 60 giây trên laptop thật | fixed |
| R88 | minor | PL-RISK | T15, T16, T17 | Các đợt hình sau không có giới hạn vòng sửa | Q35 | Q77: tối đa 3 vòng | fixed |
| R89 | minor | PL-TRACE | T5 | Tên trên đầu nhân vật không có trong ticket | drawName | Thêm TC-T5.13 | fixed |
| R90 | minor | PL-INVEST | T6, T15 | Files còn thiếu | DESIGN Components | Bổ sung | fixed |
| R91 | minor | PL-TEST | T22 | Script chạy middleware không được thử ở T22 | scripts/serve-with-middleware.mjs | Thêm TC-T22.5 | fixed |
| R92 | minor | PL-DOD | T2 | Trạng thái T2 không khớp giữa các chỗ | verify | Cập nhật frontier, verify; TC-T2.3 nhận lời duyệt chung | fixed |
| R93 | minor | PL-RISK | PLAN Rollback | Chưa có commit để quay lại; ảnh đã duyệt không vào git | git log, .gitignore | PLAN ghi nên commit trước S3 và sau mỗi ticket; mở .gitignore cho ảnh v3 | fixed |
| R94 | minor | RQ-CONS | State model, FR29 | Nút nhanh NPC và bảng HUD khi nghỉ hoặc đang đi chưa rõ | FR29, Q63 | Tách bảng không cần đi tới và nút nhanh NPC | fixed |
| R95 | minor | RQ-CONS | UC5, FR17 | Ghế đá có ở UC5 nhưng không có ở FR3, FR17 | GDD 7.3 | Q80: ghế đá là một phần của Gốc cây | fixed |
| R96 | minor | RQ-TRACE | SPEC Constraints | Thiếu cổng thứ hai của Q71 | Q71 | Thêm vào Constraints | fixed |
| R97 | minor | RQ-EDGE | EC4 | Chưa rõ nghỉ khi ẩn tab | Q65 | Q79: không hồi; thêm EC12, AC-FR17.4 | fixed |
| R98 | major | DS-CONTRACT | DESIGN reset, open | Chưa rõ ai gộp phần giữ lại; reset khi memoryOnly | BR17, AC-FR22.1 | Thêm hợp đồng createGame; TC-T4.9, TC-T4.10 | fixed |
| R99 | major | DS-CONTRACT | DESIGN view() | Thiếu báo giá sửa, hồ của bảng phí, thống kê tổng | AC-FR13.2, SCR4, AC-FR25.1 | Thêm repair, gate, stats.summary | fixed |
| R100 | minor | DS-FIT | DESIGN Current state | Chưa tính T3; thiếu vài hằng số trong UI | commit aec3cb8 | Cập nhật | fixed |
| R101 | minor | DS-COV | DESIGN QTE | Bảng QTE vẫn che tên khi đứng ở đoạn bờ phía trên | hud.css | Chọn nửa cảnh theo y của chân; mở rộng TC-T7.23 | fixed |
| R102 | minor | DS-SEC | DESIGN CSP | CSP không khớp với favicon data: | index.html:7 | Ghi nguyên văn CSP, dùng file icon riêng | fixed |
| R103 | major | DS-FAIL | DESIGN Error handling | Sau lỗi bất ngờ, autosave vẫn có thể ghi đè bản lưu tốt | src/main.ts, FR19 | Tắt autosave trước khi báo lỗi; TC-T4.11 | fixed |
| R104 | minor | DS-FAIL | DESIGN reset | Reset lỗi thì tải lại bản cũ trên đĩa, mất tiến độ mới | EC8 | Dùng snapshot trong bộ nhớ; TC-T14.9 | fixed |
| R105 | minor | DS-FAIL | DESIGN open() | Chưa rõ khi không ghi được khóa chủ sở hữu | tests/platform/saveStore.test.ts | Trả failed, thử lại; TC-T14.10 | fixed |
| R106 | minor | DS-CONTRACT | DESIGN world.ts | Click cầu khớp hai quy tắc | src/core/types.ts | Cầu chỉ là vùng đi được | fixed |
| R107 | major | RQ-EDGE | State model | F5 khi xe đang chạy có thể mất vé | FR19, Q45 | Lưu Xu cùng cảnh mới; AC-FR4.7, EC13 | fixed |
| R108 | major | RQ-VER | FR3 | Dáng đi và tên trên đầu không có AC | Q81 | AC-FR3.4, AC-FR3.5 | fixed |
| R109 | major | RQ-TRACE | FR29 | Nút nhanh ở phố trái Q63, chưa hỏi | Q63 | Chủ dự án chọn (Q90) | fixed |
| R110 | major | RQ-TRACE | FR31 | Sửa cần và xin mồi ở Tiệm Câu chưa có nguồn, chưa có AC | Q86 | Chủ dự án chọn (Q89); AC-FR31.3, BR14 | fixed |
| R111 | minor | RQ-CONS | AC-FR5.6 | Gợi ý "ra sát mép nước" sai ở Hồ Mũi Đá và đầu cầu | BR6 | Gợi ý theo từng cảnh, tô sáng chỗ câu | fixed |
| R112 | minor | RQ-TRACE | UC2 1b | Về phố "không hỏi" chưa có nguồn, dễ mất vé | Q60 | Chủ dự án chọn hỏi lại (Q88); AC-FR4.8 | fixed |
| R113 | minor | RQ-VER | AC-FR30.2 | "Không nhảy đột ngột" không có ngưỡng | BR20 | Mỗi phút không quá 3%, hoàng hôn rõ nhất 17:30–18:15 | fixed |
| R114 | minor | RQ-CONS | SCR3, SCR5, NFR7 | Thiếu bình minh | BR20 | Thêm vào màn hình, NFR7 và P11 | fixed |
| R115 | major | DS-FIT | DESIGN Current state | HUD và icon dùng chính mảng pixel sẽ bị xóa; canvas còn pixelated | src/ui/icons.ts:1 | T16 đổi icon, nút, bảng sang nét mịn | fixed |
| R116 | minor | DS-COV | DESIGN bảng QTE | Ngưỡng y = 160 chạm tên khi có cảnh báo | src/ui/hud.css | Cảnh báo cùng hàng, bong bóng cạnh đầu, thêm điểm thử sát ngưỡng | fixed |
| R117 | minor | DS-CONTRACT | DESIGN drawCharacter | Chưa rõ ai vẽ cần, dây, phao | src/proto/character.ts:16 | Renderer vẽ dây và phao sau lớp trời | fixed |
| R118 | minor | DS-CONTRACT | DESIGN chuyến xe | Chưa rõ phần nào dùng view cũ khi xe chạy | src/main.ts | Chỉ Renderer dùng view cũ; tick và visibility vẫn chạy | fixed |
| R119 | minor | DS-CONTRACT | DESIGN view() | Thiếu quãng đường và tốc độ; đổi hướng bị khựng | src/core/game.ts | Thêm walked, speed; giữ tốc độ khi đổi hướng | fixed |
| R120 | minor | DS-PERF | DESIGN NFR1 | Không nêu trường hợp nặng nhất; số 61 FPS không có bản ghi | src/proto/scene.ts:679 | Đo Hồ Tròn 18:45; bỏ con số; cắt đồ vật sát khung bao | fixed |
| R121 | major | PL-TEST | T15, T16, T17 | Case so ảnh ghi là unit nhưng Vitest không có Canvas | package.json | So ảnh ở e2e trên preview.html; unit chỉ thử hàm thuần | fixed |
| R122 | major | PL-ORDER | T6, T8, T11 | Biểu cảm và dáng câu tới T15 mới vẽ, sau chơi thử M2 | TC-T8.11 | Đưa vào T6, T8, T11 | fixed |
| R123 | major | PL-RISK | T16 | Chưa có case đo trên laptop yếu | NFR1 | TC-T26.8, chuẩn bị máy ở cuối S26 | fixed |
| R124 | major | PL-SIZE | T16 | Ticket quá lớn | 29 mục Files | Tách thành T16 và T26 | fixed |
| R125 | major | PL-ORDER | T16 | Không rõ T6 có chờ duyệt hình không | T6 Blocked by | Không chờ; chỉ việc xóa trang mẫu phải chờ | fixed |
| R126 | minor | PL-ORDER | TC-T8.11 | Còn chặn T16 | PLAN Order | Bỏ T16 | fixed |
| R127 | minor | PL-INVEST | T16 Files | Thiếu icons.ts, frame.css, hud.css | src/ui/icons.ts:2 | Thêm vào Files | fixed |
| R128 | minor | PL-ORDER | T16 | Bộ đồ 2, 3 chưa có hình thì hiện gì | FR1 | TC-T16.6: tạm hiện bộ 1 | fixed |
| R129 | minor | PL-ENV | T22, T25 | npm test đang trượt vì tên hồ | tests/core/data.test.ts | T25 đổi tên trước tiên | fixed |
| R130 | minor | PL-TEST | T13, T25 | Sửa giao diện mà không chạy ui.spec.ts | Verify | Thêm ui vào lệnh | fixed |
| R131 | minor | PL-TEST | TC-T23.2 | Không nêu cảnh và giờ đo | NFR1 | Hồ Tròn 18:45 | fixed |
| R132 | minor | PL-TRACE | PLAN NFR7 | Thiếu case ban đêm | NFR7 | Thêm TC-T26.6 | fixed |
| R133 | minor | PL-DOD | PLAN DoD | File verify chưa ghi mẫu vòng 3 đã duyệt | Q82 | Đã ghi | fixed |

## Questions for the user

| ID | Question | From finding | Answer (Q-id) |
|----|----------|--------------|---------------|
| RQ1 | Tính 15 phút mỗi phiên thế nào? | R1 | Q62 |
| RQ2 | Giữ nút nhanh NPC không? | R3 | Q63 |
| RQ3 | Chuyển tab giữa lượt câu thì sao? | R4 | Q65 |
| RQ4 | Phím cuối ghi nhận sau khi hết giờ? | R7 | Q64 |
| RQ5 | 58 FPS có đạt không? | R8 | Q66 |
| RQ6 | Tối thiểu bao nhiêu phút để mua hết đồ? | R9 | Q67 |
| RQ7 | Kỷ lục giữ hay xóa khi chơi lại? | R10 | Q68 |
| RQ8 | Deploy bằng cách nào? | R46 | Q70 |
| RQ9 | Chơi thử ở M2 có là điểm dừng không? | R51 | Q71 |
| RQ10 | Ai thử tay trên các máy và trình duyệt khác? | R54 | Q72 |
| RQ11 | Vừa đói vừa mệt thì hiện bong bóng nào? | R75 | Q75 |
| RQ12 | Mở bảng khi đang nghỉ có hồi tiếp không? | R12 | Q76 |
| RQ13 | Hình đợt sau không đạt thì sao? | R88 | Q77 |
| RQ14 | Ẩn tab khi nghỉ có hồi không? | R97 | Q79 |
| RQ15 | Ghế đá có là chỗ nghỉ không? | R95 | Q80 |
| RQ16 | Về phố bằng vé lượt có hỏi lại không? | R112 | Q88 |
| RQ17 | Tiệm Câu làm được gì? | R110 | Q89 |
| RQ18 | Nút nhanh ở phố làm gì? | R109 | Q90 |

## Accepted findings

| ID | User text | Date |
|----|-----------|------|

## Rounds

| Round | Date | Reviewers | Blockers open → after fixes | Notes |
|-------|------|-----------|-----------------------------|-------|
| 1 | 2026-12-22 | wf:requirements-reviewer | 0 → 0 | 7 major, 9 minor. Người viết đã sửa cả 16; reviewer không đọc lại bản đã sửa vì không có blocker. |
| 2 | 2026-12-22 | wf:design-reviewer | 1 → 0 | 1 blocker, 6 major, 6 minor (R17–R29), đã sửa cả 13. Chạy reviewer lại một lần để xác nhận blocker. |
| 3 | 2026-12-22 | wf:design-reviewer | 0 → 0 | Xác nhận R17–R29 đã sửa, trừ phần preview của R17 (thành R30). 3 major, 6 minor mới (R30–R38), đã sửa; không review thêm vì chỉ được lặp một lần. |
| 4 | 2026-12-22 | wf:plan-reviewer | 1 → 0 | 1 blocker, 9 major, 7 minor (R39–R55), người viết đã sửa cả 17. Chạy reviewer lại một lần để xác nhận blocker. |
| 5 | 2026-12-22 | wf:plan-reviewer | 0 → 0 | Xác nhận R39 đã sửa. 6 major, 6 minor mới (R56–R67), người viết đã sửa cả 12; không review thêm vì chỉ được lặp một lần. Hai câu hỏi của reviewer do người viết tự quyết, nêu cho chủ dự án khi xin duyệt: mua rẻ trước (R60), dùng bản lưu mẫu khi chơi thử (R57). |
| 6 | 2026-12-22 | wf:requirements-reviewer, wf:design-reviewer, wf:plan-reviewer | 0 → 0 | Review lại sau khi sửa theo Q73, Q74. 9 major, 18 minor; người viết đã sửa cả 27: R68–R93 và phần còn thiếu của R12 (mở bảng từ HUD khi tự do và khi nghỉ). Reviewer chưa đọc lại bản đã sửa vì không có blocker. |
| 7 | 2026-12-22 | wf:requirements-reviewer | 0 → 0 | Đọc lại SPEC sau vòng 6 và sau khi đổi giá Cần VIP (Q78). 4 minor (R94–R97), đã sửa; hai điểm do chủ dự án quyết (Q79, Q80). |
| 8 | 2026-12-22 | wf:design-reviewer | 0 → 0 | Đọc lại DESIGN sau Q79, Q80. 2 major, 3 minor (R98–R102), người viết đã sửa; chưa có reviewer đọc lại bản đã sửa vì không có blocker. PLAN và TICKETS chỉ thêm test case theo các sửa trên, plan-reviewer chưa đọc lại nên giữ hash của vòng 6. |
| 9 | 2026-12-22 | wf:design-reviewer | 0 → 0 | Đọc lại DESIGN sau T4 (`snapshot()`). 1 major, 3 minor (R103–R106), người viết đã sửa. |
| 10 | 2026-12-22 | wf:requirements-reviewer, wf:design-reviewer, wf:plan-reviewer | 0 → 0 | Review sau Q82–Q86. 11 major, 17 minor: R107–R133 và R93 mở lại (trang mẫu và ảnh hd-v3 chưa vào git; nay là việc phải làm trước T25). Người viết đã sửa cả 28, cùng 7 điểm tự rà theo skill game-ui-ux và Q87–Q90. Chưa có reviewer đọc lại bản đã sửa vì không có blocker. |
