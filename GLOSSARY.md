# GLOSSARY

Shared language for humans and agents. Prefer these terms in code, tickets, and chat.

| Term | Meaning | Avoid saying |
|------|---------|--------------|
| **Discover** | Grilling + research until intent is clear | “just start coding” |
| **Grill** | Relentless clarifying interview | vague “any thoughts?” |
| **Spec** | Locked description of *what* to build | vague chat summary |
| **Profile** | How much SPEC a change needs: `lite` (one route, rule or behavior; lint only), `standard` (one feature: DESIGN + review), `full` (product/epic/sensitive surface: + STRIDE) | one template size for everything |
| **Design** | Technical answer to an approved SPEC: context, flows, data, contracts, security, test strategy (`artifacts/designs/<slug>.md`) | design decided while coding |
| **Spec lint** | the plugin's `spec_lint.py`: required sections filled, ids resolve, every FR has ACs and is traced to design, plan, tickets and tests | "looks complete" |
| **Artifact review** | Independent reviewer agents (requirements, design, plan) applying rubric rules (`RQ-*`, `DS-*`, `PL-*`) before approval; result in `<slug>-spec-review.md` | the author reviewing their own SPEC |
| **Accepted finding** | A review blocker the user chose to keep, typed as `accept finding: R<n> <reason>` and logged by the hook | an agent waving a blocker through |
| **Scope lock** | Explicit in/out + assumptions | “we’ll see later” |
| **Plan** | Ordered implementation steps with verification | wish list |
| **Ticket** | Tracer-bullet work item with blocking edges | mega-task |
| **Ready frontier** | Tickets whose blockers are all done | random pick from backlog |
| **Slice** | Smallest vertical deliverable that can be verified | huge PR |
| **Seam** | Clean module boundary you design/test against | “utils dump” |
| **Deep module** | Lots of behavior behind a small interface | shallow wrapper soup |
| **Wayfinder** | Decision map for work bigger than one session | one giant PLAN |
| **Prototype** | Disposable probe to answer a design question | shipping the spike |
| **Standards review** | Diff vs coding standards / smells | “LGTM” |
| **Spec review** | Diff vs originating Spec/tickets | style-only review |
| **Evidence** | Command output / test result proving a claim | “should work” |
| **Acceptance evidence** | Each acceptance criterion mapped to a command, exit code, or named waiver | a green suite with no link to the spec |
| **Ship** | Commit and/or open a pull request after verify. Code is in git | “users have it” |
| **Release** | Make a verified change available to its audience, with rollback named | calling a commit a release |
| **Sensitive surface** | Auth, PII, payment, upload, multi-tenant isolation, or a public API contract | “we’ll security-review later” with no note |
| **Integration verify** | Verify run on the merged integration tree | a green worktree that was never merged |
| **Worktree race** | Parallel agents, isolated checkouts, pick winner | shared dirty tree |
| **Handoff** | Compact artifact for the next agent/session | “continue somehow” |
| **Current task** | The slug in `artifacts/.wf/current`; hooks and `/wf:status` read it | "the thing we were doing" |
| **Edit gate** | PreToolUse hook that denies code edits until the current task has discovery + an approved SPEC, or a bug root cause | a rule nobody enforces |
| **Done gate** | Stop hook that sends an unverified "done" back to `verify` once | "should work" |
| **Gate waiver** | `skip grill: …` or `skip gate: …` typed by the user; the hook logs it, the agent cannot write it | an agent-written waiver |
| **Entry skill** | A skill the user types as `/wf:<name>`; Claude does not load it on its own | a phase skill hidden behind a slash |
| **Run log** | Append-only audit of slash + skill + outcome | invisible freestyle chat |
| **Skip-grill waiver** | User-typed `skip grill: …` recorded in research | silent assumptions |
| **ADR** | Architecture Decision Record | tribal memory only |
| **Retro** | Improve agent harness after a session | ignore friction |
| **Tidy** | Refactor while green; no new behavior | drive-by rewrite |

## Project-specific terms

_Add terms as you discover them. Keep definitions one sentence._

| Term | Meaning | Notes / ADR |
|------|---------|-------------|
| **Lượt câu** | Từ lúc quăng câu đến khi có kết quả trúng, thua hoặc lỡ giật | trạng thái Waiting → Result |
| **Hồ** | Cả cảnh câu cá: nước, chỗ câu, NPC, bến xe về phố | `lake_*`; ba hồ có sơ đồ khác nhau |
| **Ao** | Phần nước chữ nhật của Hồ Sinh Thái | hai hồ kia gọi là "mặt nước" |
| **Gốc cây** | Chỗ ngồi nghỉ trong hồ, gồm cả ghế đá cạnh gốc | `tree` |
| **Chỗ câu** | Nơi được quăng câu trong một hồ, luôn sát mép nước hoặc trên cầu; danh sách theo từng hồ ở BR6 | tỉ lệ cá như nhau; khác với "bờ" là đất đi được |
| **Lỡ giật** | Cá cắn nhưng không giật trong 2.5 giây | khác với thua QTE |
| **Hạng cá** | Rác, Thường, Khá, Hiếm, VIP | quyết định tỉ lệ và mức trừ |
| **Độ no** | Chỉ số 0–100, trong code là `hunger`: 100 là no, 0 là đói | không gọi là "độ đói" |
| **Giỏ cá** | Nơi chứa cá đã câu, tối đa 20 con | `basket` |
| **Giá thường** | Giá một con cá theo loài và cân nặng, chốt lúc câu được | `value`; BR15 |
| **Giá bán** | Số Xu nhận khi bán: giá thường nhân mức nhân đang áp dụng | BR21 |
| **Khung giờ** | Khoảng giờ trong ngày, theo giờ Việt Nam, một loài cá được tăng giá | lặp lại mỗi ngày; không gọi là "sự kiện" |
| **Mức nhân** | Số nhân vào giá thường trong khung giờ, từ x1,1 tới x3 | BR22 |
| **Lịch giá** | Toàn bộ khung giờ của mọi loài cá, admin đặt ở `/admin` | lưu trên server |
| **Tài khoản** | Tên và mật khẩu riêng của một người chơi, gắn với một nhân vật và một tiến độ | tên cũng là tên nhân vật; BR24 |
| **Khách** | Người mở link nhưng chưa đăng nhập | không phải khách mua hàng |
| **Online** | Đang ở trong game, gồm cả người mất mạng dưới 30 giây | tối đa 100; người ở hàng chờ không tính |
| **Hàng chờ** | Danh sách người đã đăng nhập đang đợi chỗ khi đủ 100 người online | BR29 |
| **Tạm đóng** | Game dừng tới 7:00 giờ Việt Nam vì sắp hết hạn mức miễn phí trong ngày | BR30 |
| **Bảng chỉ số** | Các bảng số của luật game: giá, tỉ lệ, mức trừ, thưởng | nằm trong cơ sở dữ liệu; FR43; khác với "chỉ số" của nhân vật là thể lực và độ no |
| **Thao tác** | Click, phím hoặc nút có tác dụng trong game hay bảng; rê chuột không tính | BR29 |
| **Túi đồ ăn** | Nơi cất đồ ăn, tối đa 10 món | `foodBag` |
| **Hành trang** | Màn hình xem cần, mồi, túi đồ ăn và giỏ cá | không gọi là "túi" |
| **Phố** | Cảnh trung tâm có bến xe buýt, Tiệm Câu và bảng nhiệm vụ | khóa trong code vẫn là `village`; không gọi là "làng" |
| **Bến xe** | Chỗ lên xe buýt: ở phố mở bảng tuyến tới 3 hồ, ở hồ đưa về phố | `bus_stop`; không gọi là "cổng" |
| **Tiệm Câu** | Cửa hàng ở phố, cùng hàng và giá với Lão Ngư | cùng đích `rod_shop` |
| **NPC** | Ba người bán ở hồ: Lão Ngư, Cô Hàng Rong, Thương Lái | bấm vào thì mở cửa hàng |
| **Người qua đường** | Hai người đứng yên ở phố cho cảnh có sức sống | `passersby`; không phải NPC, không mở gì |
| **Hỏi lại** | Bảng xác nhận trước khi một giao dịch làm đổi Xu | FR32 |
| **Vé xe** | Xu trả cho một lượt đi tới hồ có phí | khác với mở mãi |
| **Vé lượt** | Vé xe trả Xu cho một lần tới hồ có phí; về phố là hết | là loại vé xe không phải mở mãi |
| **Mở mãi** | Trả Xu một lần để đi một hồ miễn phí về sau | khác với vé xe trả mỗi lượt |
| **Phiên** | Khoảng chơi liên tục, kết thúc sau 30 phút không thao tác | dùng cho thống kê |
| **Mũi đá** | Lối đá nhô ra giữa nước ở Hồ Mũi Đá | câu được ở ba mép |
| **Dáng** | Tư thế cả người: đứng, đi, cầm cần, rũ vai, ngả sau, ngồi, nhún | tách khỏi mặt; ADR 0004 |
| **Mặt** | Biểu cảm khuôn mặt, dùng chung cho mọi bộ đồ | 8 mặt; ADR 0004 |
