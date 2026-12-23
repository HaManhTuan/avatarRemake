# DESIGN: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **Template:** v2
- **Status:** approved
- **Date:** `2026-12-22`
- **Owner:** tuanhm
- **SPEC:** `artifacts/specs/avatar-fishing-mvp.md`
- **ADRs:** `docs/adr/0001-canvas-2d-va-giao-dien-dom.md`, `docs/adr/0004-hinh-net-min-ve-theo-khop.md` (thay `docs/adr/0002-nhan-vat-ghep-lop.md`), `docs/adr/0003-cloudflare-pages-va-mat-khau-chung.md`

## Summary

Một trang web tĩnh viết bằng TypeScript. Mọi luật game nằm trong một module thuần `src/core`, nhận lệnh và trả sự kiện, không biết gì về trình duyệt. Cảnh vẽ bằng Canvas 2D; HUD và các bảng là DOM đặt trên cùng khung tỉ lệ 960x580, phóng đều theo cửa sổ.

Hình là nét mịn độ phân giải cao, vẽ bằng lệnh Canvas. Nền và đồ vật được vẽ sẵn thành lớp khi vào cảnh; nhân vật có khớp nên được vẽ lại mỗi khung. Trời đổi theo giờ máy bằng một lớp phủ ở Renderer. Tiến độ lưu ở localStorage, chỉ tab mở sau cùng được ghi. Game đặt trên Cloudflare Pages, một middleware kiểm mật khẩu chung trước mọi file.

Rủi ro lớn nhất là hình không đạt, nên mẫu 4 cảnh và nhân vật được duyệt ở trang thử trước khi đưa vào game. Không làm: backend, dịch vụ đo lường, font tải thêm, bộ nạp PNG.

## Design drivers

| Driver | SPEC id | Design response |
|--------|---------|-----------------|
| Luật có nhiều con số, phải kiểm chính xác | FR5–FR10, FR13–FR18, BR1–BR20 | `src/core` thuần, nguồn ngẫu nhiên và đồng hồ được truyền vào |
| Tạo và đổi nhân vật, 7 biểu cảm | FR1, FR11, FR23, BR1, BR13 | nhân vật có khớp: 7 dáng, 8 mặt, 6 bộ đồ là ba tham số độc lập; một bảng tra biểu cảm sang dáng và mặt |
| Đi lại, bến xe, Tiệm Câu, nút nhanh | FR3, FR4, FR29, FR31, BR5, BR19 | `world` giữ vị trí và đích; mỗi cảnh một sơ đồ; Tiệm Câu và Lão Ngư là cùng một đích `rod_shop` |
| Trời theo giờ thật | FR30, BR20 | `skyAt` thuần trong `src/render/sky.ts`, nhận giờ từ App; core không biết giờ trong ngày |
| Kinh tế và giao dịch | FR12–FR16, BR3, BR4, BR14, BR15 | bảng số là dữ liệu trong `src/core/data`; mọi giao dịch kiểm lại trong core |
| Không lỡ tay mất Xu, nhìn là hiểu | FR32, FR33, FR35 | một hàm `tradeButton` và một bảng hỏi lại cho mọi cửa hàng; hình món ở `src/art/items.ts`; thẻ hiệu ứng nghe sự kiện `ate` |
| Cảnh có sức sống | FR34 | hình nền vẽ sẵn, vị trí ở `scenes.ts` và `layout.ts` |
| Nhiệm vụ và thống kê | FR18, FR25, BR16, BR18 | tính trong core theo ngày từ đồng hồ truyền vào |
| Không mất tiến độ, một tab ghi | FR19–FR22, BR17 | `SaveStore` với khóa chủ sở hữu, bản sao khi hỏng |
| Hướng dẫn, HUD, khung theo cửa sổ, âm thanh | FR2, FR24, FR26, FR28 | DOM trong khung 960x580 được phóng 1–2 lần; tiếng tạo bằng Web Audio |
| Chặn người lạ | FR27 | middleware ở gốc, từ chối khi thiếu cấu hình |
| Mượt | NFR1 | nền, đồ vật và ánh đèn vẽ sẵn theo cảnh; mỗi khung chép lớp và vẽ tối đa 4 nhân vật |
| Tải nhanh | NFR2 | không thư viện chạy kèm, không font ngoài; bundle nén dưới 300 KB |
| Tương thích | NFR3 | chỉ dùng API có ở cả ba trình duyệt; test khói Chromium và Firefox |
| Riêng tư | NFR4 | header CSP chỉ cho phép cùng tên miền |
| Không kẹt, độ dài kinh tế | NFR5, NFR6 | mô phỏng chạy trên chính `src/core` |
| Dễ nhìn, dùng bàn phím | NFR7 | chữ trong DOM, cỡ từ 12px, bảng màu kiểm tương phản |

## Current state

Mọi phần của T1–T23, T25, T26 đã có trong thư mục làm việc. Trang mẫu `src/proto` và `modern-preview.html` giữ tới khi chủ dự án duyệt hình trong game.

| Đã có | Vai trò |
|-------|---------|
| `src/core/game.ts`, `src/core/activities/*.ts` | `createGame` gộp các `Activity`; mỗi lệnh có một `Rule` (`can`, `run`, `skip`), mốc giờ ở `tick` |
| `src/core/{economy,lakes,qte,mood,quests,telemetry,reset,world,save}.ts`, `src/core/data/*.ts` | luật thuần và bảng số |
| `src/platform/{session,autosave,saveStore,input,audio}.ts` | Session là đường duy nhất đổi trạng thái và tự lưu; khóa chủ sở hữu giữa các tab; tiếng |
| `src/art`, `src/render` | nhân vật, bộ đồ, cá, cảnh, trời, xe buýt, dây câu |
| `src/ui` | HUD, thanh dưới, QTE và mọi bảng |
| `functions/_middleware.js`, `scripts/serve-with-middleware.mjs` | cổng mật khẩu, và server cục bộ để thử cổng đó |

Còn mở: chủ dự án duyệt hình và chơi thử, xem chỗ đứng mới của ba NPC ở cả ba hồ, làm và duyệt T27 (hỏi lại, hình từng món, người và hoa trong cảnh, hiệu ứng ăn uống), đo trên laptop yếu (TC-T23.7), phát hành (T24).

## System context

```mermaid
flowchart LR
  player([Người chơi]) -->|HTTPS, mật khẩu chung| mw[Cloudflare middleware]
  stranger([Người lạ]) -->|không mật khẩu, 401| mw
  mw --> files[(File tĩnh của game)]
  files --> game[Game trong trình duyệt]
  game --> ls[(localStorage)]
  game --> clip[Clipboard]
  clip -.->|người chơi tự gửi| owner([Chủ dự án])
  owner -->|đặt mật khẩu, deploy| mw
```

- Ranh giới tin cậy duy nhất nằm giữa Internet và middleware. Sau khi tải xong, game không gọi mạng nữa.
- Dữ liệu trong localStorage do người chơi kiểm soát, nên luôn được kiểm trước khi dùng.

## Components

| Component | Responsibility | New / changed | Path | Interface |
|-----------|----------------|---------------|------|-----------|
| Game | Toàn bộ luật: lượt câu, QTE, giao dịch, nghỉ, nhiệm vụ, đi lại, thống kê | new | `src/core/game.ts` | `dispatch(command)`, `tick()`, `view()` (có `can(command)`), `snapshot()` |
| Phần trong của Game | mỗi mảng luật là một `Activity`: lệnh nhận (`can`, `run`, `skip`) và mốc giờ (`tick`); hàm thuần nằm cạnh | changed | `src/core/activities/*.ts`, `src/core/{economy,quests,telemetry,reset,world,mood}.ts` | chỉ Game gọi |
| Session | chạy lệnh, tự lưu, chơi lại, dừng sau lỗi; UI và Input chỉ gửi lệnh qua đây | changed | `src/platform/session.ts` | `send(command)`, `tick()`, `flush()`, `reset()`, `checkOwner()`, `stop()`, `view()`; báo mất quyền qua `onLost` |
| Bảng số | cần, mồi, đồ ăn, cá, hồ, nhiệm vụ, sơ đồ cảnh | đã có | `src/core/data/*.ts` | hằng số chỉ đọc |
| Bản lưu | kiểu dữ liệu, tạo mới, kiểm dữ liệu | đã có | `src/core/save.ts` | `createSave`, `parseSave` |
| SaveStore | đọc, ghi, bản sao, chủ sở hữu giữa các tab (T14) | changed | `src/platform/saveStore.ts` | `open()`, `write(save)`, `reset(carry)`, `lost()` |
| Art | vẽ nhân vật có khớp, vẽ sẵn các lớp của một cảnh | changed | `src/art/` | `drawCharacter(g, look, at, motion)`, `sceneArt(id, px)` |
| Renderer | vẽ cảnh, xe buýt và trời từ `view()` | changed | `src/render/{renderer,sky,ride}.ts` | `draw(view, now, hour)` |
| UI | HUD, 18 màn hình, thông báo | changed | `src/ui/` | `render(view)`, gửi lệnh qua Session |
| Input | đổi phím, chuột thành lệnh | new | `src/platform/input.ts` | `attach(target, dispatch)` |
| Audio | 5 tiếng tạo bằng Web Audio, tắt tiếng | new | `src/platform/audio.ts` | `play(name)`, `setMuted(bool)` |
| Boot | màn tải, hết giờ tải, nút thử lại | không đổi | `public/boot.js` | không có |
| App | nối các phần, vòng lặp khung hình | changed | `src/main.ts` | không có |
| Cổng mật khẩu | kiểm mật khẩu, gắn header bảo mật | new | `functions/_middleware.js` | `onRequest(context)` |

**Định tuyến phím:** khi con trỏ ở ô nhập chữ hoặc có bảng đang mở, phím game bị bỏ qua và phím hoạt động như trang web thường. Trong cảnh, Space, mũi tên và WASD thuộc về game: hành vi mặc định bị chặn, và nút HUD nhả focus sau khi click bằng chuột để Space không bấm lại nút đó; bấm bằng phím thì giữ focus, và đóng bảng xong được trả lại.

**Khung theo cửa sổ (FR26):** `src/ui/fit.ts` đặt hệ số phóng bằng số nhỏ hơn giữa chiều rộng cửa sổ chia 960 và chiều cao chia 580, giới hạn từ 1 tới 2, và tính lại khi cửa sổ đổi cỡ. Khung dùng `transform: scale`, có phần bao đúng kích thước đã phóng để căn giữa và cuộn đúng. Canvas có số điểm ảnh thật bằng hệ số phóng nhân `devicePixelRatio`, tối đa 3 lần 960x480; đổi cỡ thì vẽ lại các lớp sau khi cửa sổ đứng yên 200 ms. Click đổi về hệ 480x240 theo hình chữ nhật thật của canvas nên không phụ thuộc mức phóng.

**Bàn phím trong bảng (NFR7):** `panel.ts` làm chung cho mọi bảng: mỗi bảng khai nút được chọn sẵn; không khai thì là mục đang xem nếu bảng chia mục, còn lại là nút Đóng. Nút chọn sẵn không bao giờ trừ Xu, bán, ăn, bỏ vé hay xóa tiến độ, vì Space cũng là phím quăng câu; bảng hỏi lại chọn sẵn nút từ chối ("Ở lại", "Thôi"). Sau một giao dịch, focus ở lại nút vừa bấm; nút đó mờ hoặc mất thì focus về chính bảng. Riêng bán từng con thì focus sang con kế tiếp để bán nhanh, và "Bán tất cả" nằm trước danh sách; ăn một món thì focus về bảng. Tab quay vòng trong bảng; Esc gửi `closePanel`; đóng thì trả focus về nút đã mở nó. Phần bên dưới, gồm cảnh, HUD và thanh dưới, đặt `inert`; Esc đóng bảng dù focus đang ở đâu. Bảng bắt buộc không có Esc.

**Hỏi lại trước khi mua, bán (FR32):** là bước của UI, không phải luật: Game không đổi, `can` vẫn quyết nút mờ. Nút nào gửi lệnh làm đổi Xu, kể cả "Bán tất cả", thì mở bảng hỏi lại thay cho gửi lệnh; mọi nút như vậy đi qua một hàm chung `tradeButton`, nên không cửa hàng nào tự bỏ sót. `screens.ts` giữ giao dịch đang hỏi: lệnh, câu hỏi, hình, mô tả và mức đổi Xu có dấu; Xu đang có và còn lại tính từ `view()`. Bảng hỏi lại thay chỗ cho cửa hàng trong cùng một `openPanel`, `panelHost` phân biệt hai bước bằng `data-step`.

- Đồng ý: xóa câu hỏi, dựng lại cửa hàng rồi mới gửi lệnh. Vì vậy mua vé xong, Game tự đóng bảng mà lần sau tới bến vẫn thấy bảng tuyến.
- "Thôi" và Esc: lùi một bước về cửa hàng. "Thôi" được chọn sẵn.
- Cả hai đường đều giữ mục đang xem và chỗ cuộn, và trả focus về nút đã mở câu hỏi. Sau khi đồng ý, luật focus ở đoạn trên tính theo nút đó: mờ thì focus về bảng, bán một con thì sang con kế tiếp, "Dùng ngay" về bảng.
- F5 hay đóng bảng thì câu hỏi bị bỏ, không có gì để lưu.

**Hiệu ứng nạp năng lượng (FR35):** Game thêm sự kiện `ate` gồm `foodId`, và `stamina`, `hunger` là số thật được cộng sau khi chặn ở 100; sự kiện đi kèm `statsChanged`, luật và bản lưu không đổi. `main.ts` nghe `ate` trong `notify` rồi gọi thẻ `src/ui/chargeCard.ts`. Thẻ nằm trên bảng đang mở vì ăn uống luôn làm trong một bảng, không nhận chuột (`pointer-events: none`), không lấy focus, có `role="status"` để đọc được. Hình do `src/art` vẽ theo tiến độ 0–1 mỗi khung hình trong 1,5 giây; món mới thì thay món cũ và chạy lại. Hai thanh trên HUD dâng bằng `transition`. Máy bật `prefers-reduced-motion` thì thẻ đứng yên ở dáng cuối. Ẩn tab hay đổi cảnh giữa chừng thì thẻ tự hết theo giờ thật.

**Hình từng món (FR33):** `src/art/items.ts` vẽ mỗi cần, mồi, đồ ăn và hồ một hình, khóa theo id của bảng số; thiếu một id là lỗi kiểu. `itemPicture` xuất qua `art/index.ts`, dùng chung phần dựng canvas với `fishPicture`. Cửa hàng, Hành trang, bảng tuyến và bảng hỏi lại dùng chung.

**Bảng đang mở:** lệnh `openPanel(id)` và `closePanel` đi qua Game, kể cả với các bảng mở từ HUD như Hành trang, Thống kê, Đổi đồ. Vì vậy chỉ Game biết có bảng đang mở, và nó từ chối `walkTo`, `cast` và `openPanel` khác với lý do `panel_open`.

`src/core` không import gì từ `platform`, `art`, `render`, `ui`. Renderer và UI chỉ đọc `view()`, không tự tính luật.

**Sơ đồ cảnh và đi lại (FR3, FR5, BR6, BR19)**

- `src/core/data/scenes.ts` là nơi duy nhất giữ sơ đồ của 4 cảnh, theo hệ 480x240, bằng nửa khung hình trên màn. Core, phần vẽ nền và Renderer đều đọc bảng này. Mỗi cảnh có: vùng đi được, điểm nối, vùng click và điểm đứng của từng đích, hình mặt nước, các chỗ câu và điểm xuất hiện.
- Vùng đi được có hai loại: hình chữ nhật, và vành quanh hồ (một hình chữ nhật trừ đi một hình elip).

| Cảnh | Vùng đi được | Chỗ câu (`SpotId`) |
|---|---|---|
| Phố (`village`) | quảng trường và lối ra Tiệm Câu | không có |
| Hồ Sinh Thái (`lake_eco`) | bờ trái, bờ phải, lối trước ao, cầu; 4 điểm nối | `left`, `right` (mỗi bờ hai đoạn sát mép ao, trên và dưới đầu cầu), `bridge` |
| Hồ Mũi Đá (`lake_deep`) | lối trước hồ và mũi đá; các điểm nối nằm dọc chân mũi đá | `left`, `right`, `tip` (ba mép của mũi đá) |
| Hồ Tròn (`lake_moon`) | vành quanh hồ | `ring` (dải sát mép nước, trọn vòng) |

- `world.ts` có hai hàm cho phần câu: `fishingSpotAt(scene, at)` trả `SpotId` hoặc `null`, dùng cho BR6; `castFrom(scene, at, facing)` trả hướng quay và điểm phao rơi. Khi trả `not_at_spot`, `can` kèm `hint` là `shore`, `shore_or_bridge`, `cape` hoặc `bus`; UI đổi thành câu gợi ý (AC-FR5.6), Khi nhân vật ở hồ, đứng yên và ngoài chỗ câu, Renderer vẽ gợn sóng trên mặt nước cạnh chỗ câu gần nhất (`nearSpot` trong `world.ts`, không tính cầu); click vào gợn sóng thì đi tới chỗ câu đó. Phần chọn cá không nhận chỗ câu làm đầu vào (BR8).
- Khi quăng, nhân vật quay mặt ra nước. Ở chỗ có hai phía đều là nước (trên cầu, ở đầu mũi đá) thì giữ hướng đang quay, trừ khi phao sẽ rơi ra ngoài nước. Ở Hồ Tròn, phao rơi về phía tâm hồ. Phao phải nằm trong nước, ngoài hình cầu và ngoài mũi đá; unit test duyệt mọi điểm của mọi chỗ câu với từng hướng (AC-FR5.8).
- Điểm đứng của NPC, gốc cây, Tiệm Câu và bến xe nằm ngoài chỗ câu.
- Phao và gợn sóng không bao giờ đè lên NPC, xe hàng rong, quầy cá hay hoa trên mặt nước (AC-FR5.10); NPC không che người đang đứng ở chỗ câu. Ở Hồ Sinh Thái và Hồ Tròn, ba NPC đứng thành một dãy dọc mép phải. Hồ Mũi Đá có nước chạy dọc cả bờ trước, nên phao ở hai mép mũi đá có mức thấp nhất (`floatMaxY`). `tests/render/vendors.test.ts` duyệt mọi điểm đứng của cả ba hồ với hai hướng quay.
- NPC quay mặt về phía khách, không có tên trên đầu (AC-FR3.5). Chỗ khách đứng cách NPC ít nhất 26 theo chiều ngang để không che mặt nhau.
- Phố có hai người qua đường (FR34), khai ở `passersby` trong `scenes.ts`. Họ chỉ là hình: không có vùng click riêng, không cản đường, không vào `view()`; người ở bến xe đứng trong vùng click của bến nên bấm vào là bấm bến xe, còn người ở vỉa hè nằm ngoài mọi vùng click; cả hai cách điểm xuất hiện và mọi điểm đứng ít nhất 26 theo chiều ngang. Click đúng chân người ở vỉa hè thì nhân vật đứng đè lên chỗ đó, chấp nhận vì không cản gì; Renderer vẽ và xếp trước sau cùng với người chơi.
- Hoa súng, hoa sen và biển tên hồ (FR34) là hình nền đứng yên, vẽ sẵn một lần nên không tốn thời gian mỗi khung hình: chỗ đặt hoa ở `layout.ts`, tên trên biển lấy từ bảng hồ (`LAKES`), nên không có bản thứ hai của tên. Hoa chỉ đặt ở chỗ phao và gợn sóng không tới: Hồ Sinh Thái ở phía trên cầu và sát góc ao, Hồ Mũi Đá ở hai bên xa mũi đá, Hồ Tròn thành cụm nhỏ hai bên đài phun. `vendors.test.ts` đọc chỗ hoa từ `layout.ts`. Màu xe buýt ở `src/art/scenes/bus.ts`.
- `world.ts` đổi điểm click thành đích: trúng vùng của vật thể thì đi tới điểm đứng của vật đó; trúng vùng đi được, gồm cả mặt cầu, thì đi tới đúng điểm đó; ngoài ra, kể cả click mặt nước cạnh cầu, thì tới bờ gần nhất, không lên cầu. Ở Hồ Tròn, click mặt nước thì tới điểm trên bờ cùng hướng nhìn từ tâm hồ (AC-FR3.3).
- Đường đi trong các vùng chữ nhật là đoạn thẳng hoặc đi qua điểm nối theo tuyến ngắn nhất. Ở vành quanh hồ, nếu đoạn thẳng không cắt mặt nước thì đi thẳng; nếu cắt thì đi theo cung ngắn hơn, chia thành các đoạn ngắn nằm ngoài mặt nước. Vậy không bao giờ băng qua nước.
- Tốc độ tối đa 82 đơn vị mỗi giây trong hệ 480x240, có đoạn tăng tốc và giảm tốc ngắn ở hai đầu như mẫu đã duyệt. Vị trí được tính từ thời gian đã đi, nên không phụ thuộc số khung hình. Đổi hướng giữa đường thì chuyến mới bắt đầu bằng tốc độ hiện tại, không khựng.

**Bến xe, Tiệm Câu và chuyến xe (FR4, FR31)**

- Đích `bus_stop` thay cho `gate_village` và 3 đích `gate_lake_*`. Tới bến ở phố thì Game mở bảng `routes`; tới bến ở hồ miễn phí hoặc đã mở mãi thì Game đổi cảnh về phố ngay. Đang ở hồ có phí mà hồ không nằm trong `unlockedLakes` tức là đang dùng vé lượt: Game mở bảng `leave`, đồng ý thì gửi `leaveLake`. Không cần thêm trường trong bản lưu.
- Chọn hồ gửi `enterLake(lakeId, pay)`; hồ miễn phí hoặc đã mở mãi thì bỏ qua `pay`. Game kiểm bảng `routes` đang mở, trừ Xu, đổi cảnh và đặt cờ `persist` trong cùng một lệnh.
- Hoạt cảnh xe chạy chỉ là phần hình ở `src/render/ride.ts`, dài không quá 3,5 giây. Chỉ Renderer giữ `view()` của cảnh cũ để vẽ. UI dùng `view()` mới, nên bảng tuyến đóng và Xu đổi ngay; click, phím và nút HUD bị khóa tới khi xe đi xong. `tick`, `visibilityChanged` và tự lưu vẫn chạy bình thường. F5 giữa chuyến thì đã ở cảnh mới và không mất phí lần nữa.
- Tiệm Câu ở phố dùng cùng đích `rod_shop` và cùng bảng cửa hàng với Lão Ngư. Mọi lệnh mua, sửa, xin mồi chỉ kiểm bảng `rod_shop` đang mở, không kiểm cảnh; bảng này chỉ mở khi nhân vật đã đi tới nơi. `equipRod` và `selectBait` thì ở đâu cũng dùng được ngoài lượt câu, vì Hành trang cũng gửi hai lệnh này. `openPanel` từ chối các bảng phải đi tới nơi (3 cửa hàng, `routes`, `leave`) với `not_here`.

**Trời theo giờ (FR30, BR20)**

- App đưa giờ máy, dạng số lẻ từ 0 đến 24, vào `draw` mỗi khung. `skyAt(hour)` trả hai số 0–1 là `dusk` và `night`; cả hai liên tục theo giờ, kể cả qua 0 giờ.
- Renderer phủ màu theo hai số đó lên cảnh, rồi vẽ thêm trăng, sao, cửa sổ sáng và quầng đèn. Tên, bong bóng, phao và dấu "!" được vẽ sau lớp phủ nên luôn đủ sáng.
- Core không nhận giờ trong ngày ngoài ngày của nhiệm vụ và thống kê, nên luật câu không thể phụ thuộc trời (AC-FR30.3).

- Nhân vật, NPC, xe hàng rong và sạp cá được vẽ theo thứ tự y của chân, nên đi sau xe thì bị xe che, đi trước thì che xe. Xe và sạp không chặn đường.
- Gốc cây và ghế đá cạnh gốc là hai vùng click của cùng một đích `tree`, chung một điểm đứng (Q80).
- Test kiểm mọi điểm đứng nằm trong vùng đi được và mọi cặp điểm đứng đều có đường đi.

**Hình nét mịn và nhân vật có khớp**

- Chỉ giữ các lớp của cảnh đang đứng; đổi cảnh thì vẽ lớp mới trong lúc màn chuyển tối.
- Một cảnh có các lớp: nền xa, mặt nước (chuyển động mỗi khung), mặt đất, các đồ vật đứng, ánh đèn thành phố. Mỗi đồ vật là một ảnh cắt sát khung bao của nó, không phải ảnh cả khung. Đồ vật được xếp chung thứ tự với nhân vật theo y của chân.
- `look` gồm giới tính và bộ đồ, hoặc mã NPC; nó trỏ tới một bảng màu và kiểu tóc, áo, mũ. `motion` gồm dáng, mặt, quãng đường đã đi, hướng quay và thời gian. Dáng, mặt và bộ đồ độc lập, nên thêm một mặt hay một bộ đồ không phải vẽ lại phần khác.
- 7 dáng: đứng, đi, cầm cần, rũ vai, ngả sau, ngồi, nhún. 8 mặt: thường, chớp mắt, ngáp, mệt, giật mình, vui, buồn, nhắm mắt.
- Core trả thêm `walked` (quãng đường đã đi, cộng dồn) và `speed` trong `view().player`. Renderer suy ra vị trí bàn chân từ `walked` nên chân bám đất không trượt, suy ra độ rộng bước từ `speed`, và tự làm mượt việc xoay người từ `facing`.
- `drawCharacter` vẽ cả cần câu và trả vị trí đầu cần. Dây, phao, bong bóng, dấu "!" và tên do Renderer vẽ sau lớp trời, từ `view().float`, nên ban đêm vẫn rõ. Bong bóng nằm cạnh đầu, không nằm trên tên.
- Nhân vật ở gần chân trời nhỏ hơn một chút (0,8 đến 0,98). Tên được vẽ ngay trên đầu theo cỡ đó.
- HUD, màn tạo nhân vật và bảng đổi đồ gọi cùng `drawCharacter` lên một canvas nhỏ, vẽ lại khi `look` đổi.
- 3 NPC dùng cùng hàm, chỉ có dáng đứng với mặt thường và chớp mắt.
- Bảng QTE chọn nửa cảnh theo y của chân nhân vật: y dưới 160 thì nằm nửa dưới, còn lại nằm nửa trên, để không che mặt, tên và bong bóng. Dòng cảnh báo đói/mệt nằm cùng hàng với số lần sai, nên bảng luôn cao không quá 162 điểm.
- Chữ và mũi tên chỉ đường không được che biển tên của bến xe.
- Bạn câu Bống và Tèo ở trang mẫu chỉ để minh họa, không đưa vào game vì game chơi một mình.

`src/core/mood.ts` chọn biểu cảm theo thứ tự ưu tiên của BR13 và trả trong `view()`. Khi đang đi, nhân vật dùng dáng đi, còn mặt và bong bóng vẫn theo biểu cảm hiện tại; vì vậy khi mệt mà đang đi thì mặt mệt nhưng vai không rũ.

| Biểu cảm (SPEC BR13) | Dáng | Mặt | Bong bóng | Chuyển động |
|---|---|---|---|---|
| IDLE_NORMAL | đứng, hoặc cầm cần khi đang câu | thường, chớp mắt mỗi 3–5 giây | không | |
| IDLE_YAWN | cầm cần | ngáp | Zzz | |
| TIRED_HUNGRY | rũ vai | mệt | 🍖 khi độ no dưới 25 (kể cả khi thể lực cũng dưới 25), 💧 khi chỉ thể lực dưới 25 | chớp mắt chậm |
| BITE_SHOCK | ngả sau | giật mình | ! | |
| CATCH_HAPPY | nhún | vui | ✨ | nhún lên xuống |
| CATCH_FAIL | rũ vai | buồn | ... | |
| RESTING_TREE | ngồi | nhắm mắt | Zzz | lá rơi |

## Key flows

### UC1 — Tạo nhân vật và bắt đầu

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  participant S as SaveStore
  P->>UI: tên, giới tính, bộ đồ
  UI->>G: createProfile
  alt tên sai luật BR1
    G-->>UI: rejected name
    UI-->>P: báo lỗi dưới ô nhập
  else hợp lệ
    G-->>UI: profileCreated, persist
    UI->>S: write(save)
    UI-->>P: phố và bảng hướng dẫn
  end
```

### UC2 — Đi lại và vào hồ

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  P->>UI: click bến xe
  UI->>G: walkTo(bus_stop)
  loop mỗi khung hình
    UI->>G: tick
  end
  G-->>UI: arrived bus_stop
  alt đang ở hồ, vé lượt
    UI-->>P: hỏi "Về phố là hết vé"
    P->>UI: đồng ý
    UI->>G: leaveLake
    G-->>UI: sceneChanged phố, persist
  else đang ở hồ miễn phí hoặc đã mở mãi
    G-->>UI: sceneChanged phố, persist
    UI-->>P: xe chạy, về phố
  else đang ở phố
    UI-->>P: bảng tuyến xe
    P->>UI: chọn hồ, trả một lượt hoặc mở mãi
    UI->>G: enterLake(lakeId, pay)
    alt thiếu Xu hoặc thiếu cần
      G-->>UI: rejected với số Xu thiếu hoặc cần yêu cầu
    else đủ, miễn phí hoặc đã mở mãi
      G-->>UI: sceneChanged, persist
      UI-->>P: xe chạy, tới hồ
    end
  end
```

### UC3 — Câu cá

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant A as App
  participant G as Game
  participant S as SaveStore
  P->>A: Space
  A->>G: cast
  alt thiếu điều kiện BR6
    G-->>A: rejected kèm lý do
  else đủ
    G-->>A: castStarted, persist
    A->>S: write(save) đã trừ mồi
    A->>G: tick tới hạn chờ
    G-->>A: bite
    alt quá 2.5 giây
      G-->>A: turnEnded missed, persist
    else P bấm Space
      A->>G: hook
      G-->>A: qteStarted
      loop từng phím
        P->>A: mũi tên hoặc WASD
        A->>G: qteKey(dir)
        G-->>A: keyAccepted hoặc keyWrong
      end
      G-->>A: turnEnded won hoặc lost, persist
    end
  end
```

### UC4 — Mua, sửa cần và lấy mồi ở Lão Ngư

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  P->>UI: click Lão Ngư hoặc nút nhanh
  UI->>G: walkTo(npc rod)
  G-->>UI: arrived, mở cửa hàng
  P->>UI: mua, sửa hoặc xin mồi
  UI->>G: buyRod / repairRod / buyBait / claimRice
  alt không đủ Xu hoặc không đủ điều kiện
    G-->>UI: rejected kèm lý do
  else hợp lệ
    G-->>UI: xuChanged, persist
  end
```

### UC5 — Hồi thể lực và độ no

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  alt mua đồ ăn
    P->>UI: Dùng ngay hoặc Cất túi
    UI->>G: buyFood(foodId, use)
    alt túi đủ 10 món hoặc thiếu Xu
      G-->>UI: rejected kèm lý do
    else hợp lệ
      G-->>UI: statsChanged hoặc bagChanged, persist
    end
  else ngồi gốc cây
    P->>UI: click gốc cây
    UI->>G: walkTo(tree)
    loop mỗi 3 giây
      G-->>UI: statsChanged +2, +1, persist
    end
    P->>UI: click chỗ khác
    UI->>G: walkTo(point), dừng hồi
  end
```

### UC6 — Bán cá

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  P->>UI: click Thương Lái
  G-->>UI: arrived, danh sách cá
  P->>UI: bán một con hoặc tất cả
  UI->>G: sellFish(index) / sellAll
  alt giỏ rỗng hoặc sai vị trí
    G-->>UI: rejected
  else có cá
    G-->>UI: xuChanged, questProgress, persist
  end
```

### UC7 — Làm nhiệm vụ hằng ngày

```mermaid
sequenceDiagram
  participant A as App
  participant G as Game
  A->>G: tick
  alt ngày máy khác ngày của nhiệm vụ
    G->>G: bỏ việc cũ, bốc 3 việc BR16
    G-->>A: questsRolled, persist
  else cùng ngày
    G->>G: giữ nguyên
  end
  Note over G: mỗi kết quả câu hoặc bán cá cập nhật số đếm
  G-->>A: questDone +100, đủ 3 thì +200, persist
```

### UC8 — Tiếp tục, khôi phục hoặc chơi lại

```mermaid
sequenceDiagram
  participant A as App
  participant S as SaveStore
  participant O as Tab cũ
  A->>S: open()
  S->>S: ghi mã tab vào khóa chủ sở hữu
  S-->>O: sự kiện storage, tab cũ dừng
  S->>S: đọc và kiểm bản lưu
  alt localStorage bị chặn
    S-->>A: memory only, cảnh báo
  else dữ liệu hỏng
    S->>S: chép nguyên văn sang khóa bản sao
    S-->>A: corrupt, mời chơi mới
  else chưa có
    S-->>A: empty hoặc phần giữ lại sau khi chơi lại
  else hợp lệ
    S-->>A: save
  end
```

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  participant S as SaveStore
  P->>UI: Chơi lại từ đầu
  UI-->>P: hỏi xác nhận
  alt bấm Thôi
    UI-->>P: đóng bảng, không đổi gì
  else xác nhận
    UI->>S: Session.reset, tính phần giữ lại, đổi hồ chỉ định nếu cần
    S-->>UI: ok (lỗi thì báo, Game không đổi)
    UI->>G: reset
    G-->>UI: resetDone(carry)
    UI-->>P: màn tạo nhân vật
  end
```

### UC9 — Gửi thống kê

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  P->>UI: Thống kê
  UI->>G: view().stats
  P->>UI: Sao chép
  alt clipboard bị từ chối
    UI-->>P: khung chữ đã bôi đen
  else được phép
    UI-->>P: Đã sao chép
  end
```

### UC10 — Vào game bằng mật khẩu chung

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant M as Middleware
  participant F as File tĩnh
  P->>M: GET bất kỳ file nào
  alt chưa cấu hình mật khẩu
    M-->>P: 503
  else thiếu hoặc sai mật khẩu
    M-->>P: 401, trình duyệt hỏi mật khẩu
  else đúng
    M->>F: next()
    F-->>M: nội dung
    M-->>P: 200 kèm header bảo mật
  end
```

## Data design

Không có cơ sở dữ liệu. localStorage có 4 khóa:

| Table | Column | Type | Null | Default | Index / constraint |
|-------|--------|------|------|---------|--------------------|
| `avatar_fishing_mvp_save_v1` | toàn bộ entity Save của SPEC | JSON | yes | không có | `parseSave` kiểm mọi trường theo bảng dữ liệu của SPEC |
| `avatar_fishing_mvp_save_backup` | bản lưu hỏng, nguyên văn | chuỗi | yes | không có | chỉ giữ 1 bản gần nhất |
| `avatar_fishing_mvp_carry_v1` | nhiệm vụ, thống kê, cài đặt giữ lại khi chơi lại từ đầu | JSON | yes | không có | chỉ tồn tại từ lúc chơi lại đến khi tạo nhân vật mới |
| `avatar_fishing_mvp_owner` | mã ngẫu nhiên của tab đang chơi | chuỗi | yes | không có | tab chỉ ghi khi mã là của mình |

- `parseSave` điền giá trị mặc định cho các trường được thêm sau bản v1 trước, rồi mới kiểm. Nó từ chối: thiếu trường gốc của v1, sai kiểu, số ngoài khoảng, mã cần/mồi/cá/cảnh không có trong bảng số, giỏ trên 20 con, túi trên 10 món, cần đang dùng không nằm trong cần đã có. Trường lạ được bỏ qua. Thêm mã mới hoặc nới khoảng số thì bản cũ không đọc được, xem Rollout & rollback.
- Trong `telemetry` có thêm `sessionDay` (ngày bắt đầu phiên hiện tại) để cộng giây chơi đúng ngày theo BR18.
- **Đếm giờ chơi (BR18):** chỉ cộng khoảng thời gian tab đang hiện và nằm trong 2 phút sau thao tác gần nhất. Khi nhận `visibilityChanged(false)`, Game chốt khoảng đang đếm; thời gian ẩn không bao giờ được cộng, kể cả khi `tick()` xử lý bù.
- **Lúc lưu thống kê:** Game đặt cờ `persist` mỗi 15 giây khi đang đếm giờ. App gọi `flush()` ngay khi tab bị ẩn và ở `pagehide`. Mọi lần ghi vẫn qua bước kiểm chủ sở hữu. Tắt máy đột ngột mất tối đa 15 giây thống kê.
- **Khi chưa có nhân vật** (lần đầu mở, hoặc vừa chơi lại): Game ở trạng thái `noProfile`, không có Save, không bao giờ đặt cờ `persist`; App không gọi `write`, kể cả lúc ẩn tab hay `pagehide`. Thời gian ở màn tạo nhân vật không được tính vào giờ chơi. Chơi lại chạy trọn trong một lần gọi `reset()` của Session: SaveStore ghi xong thì Game bỏ Save ngay, không lần tự lưu nào chen vào giữa để ghi lại bản cũ.
- Lượt câu đang dở, vị trí đứng và bảng đang mở không được lưu. Vì vậy F5 giữa lượt chỉ mất mồi, và nhân vật xuất hiện theo BR19.
- **Chơi lại từ đầu:** Game xử lý lệnh `reset` và trả sự kiện `resetDone` kèm phần giữ lại (cùng hàm Session đã dùng), trong đó hồ chỉ định không còn mở đã được đổi thành Hồ Sinh Thái và giữ số đếm (BR17). SaveStore chỉ ghi, không biết luật nhiệm vụ: ghi khóa giữ lại, đọc lại để chắc đã ghi được, rồi mới xóa bản lưu. Session làm theo thứ tự: tính phần giữ lại từ `snapshot()` bằng hàm thuần trong `reset.ts`, gọi `SaveStore.reset`, ghi được rồi mới gửi `reset` vào Game. Ghi không được thì Game chưa đổi gì, không tải lại trang, và báo lỗi. Nhờ vậy tiến độ mới hơn bản trên đĩa vẫn còn. Phần giữ lại được kiểm khi đọc; hỏng thì bỏ qua và bắt đầu thống kê mới. Tạo nhân vật xong thì ghi bản lưu mới gộp phần giữ lại, rồi xóa khóa đó. Nếu đứt giữa chừng mà cả hai cùng có, bản lưu được dùng và khóa giữ lại bị xóa. `guideSeen` về false để hướng dẫn hiện lại (UC1).
- **Migration:** không có dữ liệu cũ. Thay đổi về sau chỉ thêm trường có giá trị mặc định; đổi không tương thích thì dùng khóa mới.

## API & event contracts

### Lệnh gửi vào Game: `dispatch(command)`

- **Auth:** không có, chạy trong trình duyệt của người chơi
- **Request:** một trong các lệnh `createProfile`, `setLook`, `walkTo`, `openPanel`, `closePanel`, `enterLake`, `leaveLake`, `cast`, `hook`, `qteKey`, `buyRod`, `equipRod`, `repairRod`, `buyBait`, `claimRice`, `selectBait`, `buyFood`, `eatFromBag`, `sellFish`, `sellAll`, `setMuted`, `guideDone`, `reset`, `userActive`, `visibilityChanged(visible)`
- **Response:** danh sách sự kiện, kèm cờ `persist` khi phải lưu. Lệnh bị từ chối không đổi trạng thái.
- **Errors:** sự kiện `rejected` với `reason`: `name_length`, `name_chars`, `not_enough_xu` (kèm `missing`), `need_rod` (kèm `rodId`), `moving` (bấm quăng khi đang đi), `not_at_spot` (kèm `hint`), `no_bait`, `rod_broken`, `no_stamina`, `basket_full`, `bag_full`, `basket_empty`, `already_owned`, `rice_not_empty`, `nothing_to_repair`, `no_such_item` (vị trí không có trong giỏ hoặc túi), `busy` (đang trong lượt câu), `panel_open`, `not_here` (không đứng ở NPC, Tiệm Câu hoặc bến xe tương ứng)
- **Idempotency / pagination:** mỗi lệnh xử lý xong mới nhận lệnh sau. `hook` ngoài lúc cá cắn, Space khi đang chờ và phím lặp tự động đều bị bỏ qua, không có sự kiện.
- **Quăng câu:** `cast` chỉ được nhận khi `phase` là `free`. Đang đi, kể cả khi đang đi ngang chỗ câu, thì trả `moving`; đang nghỉ thì trả `not_at_spot`.
- **Mở bảng khi nghỉ:** `openPanel` từ HUD khi `resting` không đổi `phase`, nên vẫn hồi chỉ số (AC-FR17.3); `view().openPanel` cho biết bảng nào đang mở. Khi `walking` thì nhân vật đứng lại rồi mở bảng.
- **Nghỉ khi ẩn tab:** nhịp hồi 3 giây chỉ đếm lúc tab hiện. `visibilityChanged(false)` chốt phần đã đếm của nhịp đang dở; `visibilityChanged(true)` đếm tiếp từ phần đó, nên `tick()` không cộng bù thời gian ẩn (AC-FR17.4). Lượt câu thì vẫn chạy khi ẩn (EC4).
- **FRs:** FR1, FR3–FR18, FR22, FR23, FR24, FR29, FR31

### Tạo Game: `createGame({ start, clock, rng })`

- **Auth:** không có
- **Request:** `start` là `{ kind: 'save', save }` hoặc `{ kind: 'empty', carry }`, với `carry` là phần giữ lại hoặc `null`
- **Response:** một Game. Có bản lưu thì ở `free`, đứng ở điểm xuất hiện của cảnh đã lưu; chưa có thì ở `noProfile`
- **Phần giữ lại:** Game là nơi duy nhất gộp phần giữ lại. Nó giữ phần đó trong lúc ở `noProfile`, cả sau `reset` lẫn sau F5, và `createProfile` gộp vào bản lưu mới. App truyền `carry` từ `open()` vào Game; SaveStore chỉ ghi, rồi xóa khóa giữ lại sau khi ghi bản lưu mới thành công
- **Errors:** không có
- **Idempotency / pagination:** không có
- **FRs:** FR1, FR19, FR22

### Bản sao để ghi: `snapshot()`

- **Auth:** không có
- **Request:** không có
- **Response:** bản sao của Save, hoặc `null` khi ở `noProfile`
- **Dùng ở:** `src/platform/autosave.ts`. Có cờ `persist`, hoặc tab bị ẩn hay đóng, thì nó lấy bản sao và gọi `SaveStore.write`; `null` thì không ghi. Ghi lỗi thì báo, lần đổi kế tiếp ghi lại
- **Errors:** không có
- **Idempotency / pagination:** đọc bao nhiêu lần cũng không đổi trạng thái; sửa bản sao không ảnh hưởng Game
- **FRs:** FR19, FR20

### Trạng thái đọc từ Game: `view()`

- **Auth:** không có
- **Request:** không có
- **Response:** một đối tượng chỉ đọc gồm:
  - `phase`: `noProfile`, `free`, `walking`, `panelOpen`, `resting`, `waiting`, `bite`, `qte`, `result`
  - `scene`, `player` (tên, vị trí, hướng, `walked`, `speed`, bộ đồ), `float` (vị trí phao hoặc `null`), `mood`, `openPanel`
  - `hud`: Xu, thể lực, độ no, độ bền và tối đa, mồi đang chọn và số lượng, số cá trong giỏ, tên cảnh
  - `qte`: chuỗi phím, vị trí hiện tại, tổng thời gian, thời gian còn lại, số lần sai, có đang bị trễ không
  - `result`: kết quả lượt vừa xong và cá nếu có
  - `gear`, `bag`, `basket`, `quests`, `stats`, `settings`
  - `routes`: với mỗi hồ, giá vé một lượt, giá mở mãi, đã mở mãi chưa và cần yêu cầu
  - `repair`: với mỗi cần đã có, số điểm sửa được, giá và có miễn phí không, tính bằng cùng hàm mà `repairRod` dùng
  - `stats.summary`: số phiên, phút trung bình, số ngày chơi của mọi ngày và của 14 ngày đầu, do `telemetry.ts` tính. 14 ngày đầu bắt đầu từ ngày đầu tiên có quăng câu; phiên mở trước nửa đêm rồi mới quăng câu sau nửa đêm vẫn được tính
  - `can(command)`: trả `ok` hoặc cùng `reason`, `missing`, `rodId`, `hint` như sự kiện `rejected`
- **Errors:** không có
- **Idempotency / pagination:** đọc bao nhiêu lần cũng không đổi trạng thái. `can` và `dispatch` dùng chung một hàm kiểm, nên nút mờ và lệnh bị từ chối không thể lệch nhau (AC-FR4.3, AC-FR4.4, AC-FR5.6, AC-FR12.2, AC-FR13.4, AC-FR14.3, AC-FR15.2, AC-FR29.2).
- **FRs:** FR4, FR5, FR8, FR9, FR11–FR18, FR25, FR28, FR29

### Sự kiện từ Game

- **Auth:** không có
- **Request:** không có
- **Response:** `profileCreated`, `arrived`, `sceneChanged`, `castStarted`, `bite`, `qteStarted`, `keyAccepted`, `keyWrong`, `turnEnded` (kết quả `won`, `lost` hoặc `missed`; khi thắng kèm cá và `perfect`, là `true` khi không sai phím nào, để tính việc hằng ngày), `xuChanged`, `statsChanged`, `bagChanged`, `gearChanged`, `questsRolled`, `questProgress`, `questDone`, `resetDone`, `rejected`
- **Errors:** không có
- **Idempotency / pagination:** mỗi sự kiện phát một lần. Audio và thông báo chỉ nghe sự kiện, không tự suy ra từ trạng thái.
- **FRs:** FR6, FR10, FR18, FR24, FR28

### `SaveStore.open()`, `write(save)` và `reset(carry)`

- **Auth:** chỉ tab đang giữ khóa chủ sở hữu
- **Request:** `write` nhận Save hợp lệ; `reset` nhận phần giữ lại do Game tạo sẵn
- **Response:** `open` trả `loaded`, `empty` (có thể kèm phần giữ lại), `corrupt` hoặc `memoryOnly`; `corrupt` kèm `backedUp`, là false khi hết chỗ để chép bản hỏng; `write` và `reset` trả `ok`, `failed` hoặc `lostOwnership`
- **Khi `memoryOnly`:** `write` và `reset` chỉ giữ trong bộ nhớ và trả `ok`, không tải lại trang
- **Không ghi được khóa chủ sở hữu:** `open` vẫn trả `loaded`; `write` trả `failed` và thử chiếm khóa lại ở lần ghi sau. Chỉ trả `lostOwnership` khi khóa đã đổi sang mã khác sau lúc tab này mở
- **Errors:** `failed` khi hết chỗ lưu, `lostOwnership` khi tab khác đã mở game
- **Idempotency / pagination:** ghi đè toàn bộ, ghi lại cùng dữ liệu là an toàn
- **FRs:** FR19, FR20, FR21, FR22

### `GET /*` (middleware)

- **Auth:** HTTP Basic; tên đăng nhập bất kỳ, mật khẩu so với biến bí mật `SITE_PASSWORD`
- **Request:** mọi đường dẫn, gồm cả file JS, CSS và link xem trước
- **Response:** 200 với nội dung file, thêm `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`
- **Errors:** 401 kèm `WWW-Authenticate` khi thiếu hoặc sai (AC-FR27.2); 503 khi chưa đặt `SITE_PASSWORD`
- **Idempotency / pagination:** chỉ đọc
- **FRs:** FR27

## Concurrency & consistency

- **Trong một tab:** JavaScript chạy tuần tự và `dispatch` là đồng bộ, nên bấm mua hai lần liên tiếp là hai giao dịch riêng, lần sau kiểm lại Xu. Xu, độ bền và chỉ số không thể âm (BR11, BR14).
- **Hai tab (FR21):** tab mới ghi mã của mình vào khóa chủ sở hữu trước, rồi mới đọc bản lưu. Tab cũ nhận sự kiện `storage` và dừng; ngoài ra nó đọc lại khóa trước mỗi lần ghi, nên dù sự kiện tới trễ cũng không ghi đè. Còn một khe rất nhỏ khi tab cũ vừa kiểm xong đúng lúc tab mới chiếm khóa: tab mới có thể thiếu lần ghi cuối đó của tab cũ, không có Xu nào bị nhân đôi vì lần ghi sau của tab mới thay toàn bộ.
- **Trang được trình duyệt khôi phục từ bộ nhớ đệm:** kiểm lại khóa khi trang hiện lại.
- **Thời gian:** đồng hồ đơn điệu cho lượt câu và nghỉ; đồng hồ máy chỉ dùng cho ngày và phiên. `dispatch` luôn xử lý hết các mốc đã tới hạn trước khi chạy lệnh, nên giật muộn sau 2.5 giây không thể thành công dù khung hình chưa kịp chạy. `tick()` xử lý các mốc theo đúng thứ tự thời gian của chúng, không theo lúc được gọi. Rời tab 60 giây khi đang chờ thì lúc quay lại vẫn đi qua cá cắn rồi lỡ giật (EC4, AC-FR6.5).
- **Phím bị trễ (BR12):** mỗi phím có thời điểm ghi nhận bằng số lớn hơn giữa thời điểm ghi nhận của phím trước và lúc bấm cộng độ trễ. Thời điểm này sau hạn của QTE thì thua (AC-FR9.4).
- **Qua 0 giờ (EC5):** trước khi tính kết quả vào nhiệm vụ, Game luôn kiểm ngày và đổi nhiệm vụ nếu cần.
- **Mỗi nhiệm vụ thưởng một lần (BR16):** cờ `rewarded` và `bonusPaid` được đặt cùng lúc với việc cộng Xu, trong cùng một lần ghi.

## Error handling

| Failure | Detected by | Response to user | System action |
|---------|-------------|------------------|---------------|
| localStorage bị chặn | thử ghi khi mở | "Tiến độ sẽ không được lưu" | chơi bằng bộ nhớ, không khóa tab |
| Bản lưu hỏng | `parseSave` từ chối | báo dữ liệu hỏng, nút "Chơi mới" | chép sang khóa bản sao trước khi ghi đè |
| Hết chỗ lưu giữa chừng (EC8) | lỗi khi ghi | báo không lưu được, vẫn chơi | thử lại ở lần thay đổi kế tiếp |
| Tab khác đã mở | sự kiện `storage` hoặc `lostOwnership` | "Game đang mở ở tab khác" | dừng vòng lặp, không ghi nữa |
| Tải file game lỗi | `boot.js` nhỏ, tách khỏi bundle, cùng tên miền: quá 10 giây hoặc script chính báo lỗi | màn tải lỗi, nút "Thử lại" | tải lại trang |
| Không có Web Audio | tạo AudioContext lỗi | không báo | chơi im lặng |
| Trình duyệt chặn tiếng trước thao tác đầu | trạng thái AudioContext | không báo | bật tiếng ở lần click hoặc bấm phím đầu |
| Không sao chép được | clipboard từ chối | khung chữ đã bôi đen | không có |
| Lỗi không lường trước ở vòng lặp, click, phím hoặc promise | bắt lỗi ở App, `window.onerror`, `unhandledrejection` | "Game gặp lỗi, tải lại để chơi tiếp" kèm phiên bản build | tắt hẳn autosave trước (cả cờ `persist`, ẩn tab và `pagehide`), rồi dừng vòng lặp; trạng thái dở không bao giờ ghi đè bản lưu gần nhất. Rủi ro còn lại: một bản lưu qua được `parseSave` mà vẫn làm game lỗi ở mỗi lần tải thì người chơi kẹt ở màn lỗi; chưa biết bản lưu nào như vậy, và mã build trên màn lỗi giúp chủ dự án phát hành bản sửa mà không mất ván |

## Security design

- **Authentication:** một mật khẩu chung qua HTTP Basic trên HTTPS. Mật khẩu chỉ dùng ký tự ASCII, dài từ 12 ký tự.
- **Authorization points:** `functions/_middleware.js:onRequest` chặn mọi request, gồm file JS và bản xem trước. Người lạ không nhận được file nào. Chỉ chủ dự án có quyền vào trang quản trị Cloudflare để đổi mật khẩu. Bản lưu và thống kê được cách ly theo trình duyệt của từng người.
- **Input validation / output encoding:** tên nhân vật kiểm theo BR1 và chỉ đưa vào trang bằng `textContent`, hoặc vẽ lên Canvas bằng `fillText`. Bản lưu luôn qua `parseSave`. CSP đúng nguyên văn: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`. Icon trang là file cùng tên miền, không dùng `data:`.
- **Secrets / tokens:** `SITE_PASSWORD` là biến bí mật trên Cloudflare, không nằm trong repo hay bundle. So sánh trên giá trị băm SHA-256 của hai bên để thời gian không phụ thuộc nội dung. Không ghi mật khẩu ra log.

| Threat (STRIDE) | Where | Mitigation |
|-----------------|-------|------------|
| Spoofing | người lạ đoán hoặc có được mật khẩu chung | mật khẩu từ 12 ký tự, chủ dự án đổi khi lộ (Q47); không có dữ liệu nhạy cảm phía sau |
| Tampering | người chơi sửa localStorage hoặc đồng hồ máy | chấp nhận vì chơi một mình (Q40); `parseSave` chặn dữ liệu làm hỏng game |
| Repudiation | thống kê do người chơi tự gửi, có thể sửa | chấp nhận, chỉ dùng để tham khảo trong nhóm bạn; không cần nhật ký |
| Information disclosure | tải thẳng file JS hoặc link xem trước; mật khẩu trong repo | middleware chạy trước mọi file; mật khẩu là biến bí mật; CSP không cho gửi dữ liệu ra ngoài |
| Denial of service | gọi dồn dập làm hết 100.000 request mỗi ngày, kể cả request bị 401 | bắt buộc đặt Fail closed: hết hạn mức thì Cloudflare trả lỗi, không phát file mà bỏ qua mật khẩu; chấp nhận game không tải được tới 0 giờ UTC, trang đã mở vẫn chơi được |
| Elevation of privilege | chèn script qua tên nhân vật hoặc bản lưu | `textContent`, CSP không cho script nội tuyến; không có quyền cao hơn trong game |

## Observability

| Signal | Kind | Where | Alert / used for |
|--------|------|-------|------------------|
| Phiên, phút, ngày chơi, lượt câu | số đếm tại máy | `telemetry` trong bản lưu | chỉ số thành công, người chơi tự gửi (FR25) |
| Lỗi vòng lặp | log console và màn báo lỗi | `src/main.ts` | người chơi chụp màn hình gửi chủ dự án |
| Phiên bản build | chữ nhỏ ở màn thống kê và trong chữ sao chép | `src/ui` | biết người báo lỗi dùng bản nào |
| Số request và lỗi | biểu đồ của Cloudflare | trang quản trị | xem tay sau khi gửi link, không có cảnh báo tự động |

## Performance & capacity

- **Tải:** khoảng 20 người, mỗi lần mở dưới 10 file, nên dùng vài trăm request mỗi ngày so với hạn mức 100.000.
- **NFR1:** mỗi khung hình chép các lớp có sẵn của cảnh, vẽ mặt nước, tối đa 4 nhân vật và NPC, phao, dây và lớp trời. Mục tiêu phần JavaScript dưới 6 ms cho mỗi khung. Trường hợp nặng nhất dùng để đo: Hồ Tròn lúc 18:45 (cả lớp hoàng hôn và lớp đêm), đang câu, khung phóng 1,63 lần. Đo bằng `npm run test:fps`: Chromium có cửa sổ, chạy một mình, vì bản không cửa sổ vẽ bằng CPU và cho số thấp hơn thật. Máy phát triển đạt ngưỡng (số trong file verify, T23); chưa có số đo trên laptop yếu (TC-T23.7). Không đạt thì làm lần lượt, đo lại sau mỗi bước: hạ trần điểm ảnh thật từ 3 xuống 1 lần (hình mềm đi nhưng giữ đủ chi tiết), sao đứng yên, rồi giảm số gợn nước. Trần 1,5 không giúp được màn hình thường, vì ở cửa sổ 1920x950 số điểm ảnh thật chỉ khoảng 1,64 lần. DOM chỉ cập nhật phần có giá trị đổi.
- **NFR2:** HTML, CSS và JS nén dưới 300 KB. Vẽ các lớp của một cảnh dưới 300 ms, chỉ vẽ cảnh sắp vào.
- **Đo:** Playwright chạy 60 giây câu cá, ghi thời lượng từng khung và tính trung bình cùng phân vị 95. Số chính thức lấy trên máy thật của chủ dự án.

## Configuration & flags

| Key | Default | Where set | Purpose |
|-----|---------|-----------|---------|
| `SITE_PASSWORD` | không có, thiếu thì trả 503 | biến bí mật trên Cloudflare | FR27 |
| Fail open / closed (Settings, Runtime) | phải là **Fail closed** ở cả production và preview | trang quản trị Cloudflare Pages | FR27: hết hạn mức cũng không lộ file |
| Bản xem trước (preview deployments) | tắt | trang quản trị Cloudflare Pages | bớt một đường vào game; thử bản mới bằng máy cục bộ |
| Bảng số trong `src/core/data` | theo SPEC | code | BR3, BR4, BR5, BR16 |
| Chế độ build `test` | tắt | lệnh build cho Playwright | cho phép đặt hạt giống ngẫu nhiên; không có trong bản thật |

## Alternatives considered

| Option | Pros | Cons | Why not chosen |
|--------|------|------|----------------|
| Vẽ cả giao diện trong Canvas | phong cách đồng nhất | tự làm nút, cuộn, focus | trái NFR7 và khó test (ADR 0001) |
| Giữ mảng pixel và ghép lớp | đã có, chạy nhẹ | chủ dự án không chọn phong cách này nữa | Q82 (ADR 0004) |
| PNG từ đầu | đẹp hơn nếu có người vẽ | chưa có người vẽ | giữ làm phương án sau 3 vòng duyệt (ADR 0004) |
| Vẽ sẵn mọi khung hình nhân vật thành sheet | nhẹ hơn khi chạy | bước chân theo quãng đường và xoay người cần rất nhiều khung | mất độ mượt đã duyệt; chỉ xét lại nếu NFR1 không đạt |
| Dùng game engine như PixiJS | có shader, hạt | thêm thư viện, không làm hình đẹp hơn | trái Q24, chưa cần |
| BroadcastChannel cho hai tab | gửi tin trực tiếp | vẫn cần khóa để chặn ghi trễ | khóa và sự kiện `storage` đã đủ |
| Netlify | mật khẩu có sẵn, không phải viết | cần gói trả phí theo các nguồn tìm được | tốn phí hằng tháng cho 20 người (ADR 0003) |
| Vercel | mật khẩu có sẵn, không phải viết | gói Pro cộng 20 USD mỗi dự án mỗi tháng | tốn phí hằng tháng cho 20 người (ADR 0003) |
| Máy chủ riêng chạy nginx | Basic Auth có sẵn | phải bảo trì máy và chứng chỉ | tốn công hơn cho 20 người (ADR 0003) |

## Test strategy

| Level | Scope | Tool / command |
|-------|-------|----------------|
| unit | luật trong `src/core` với ngẫu nhiên và đồng hồ giả; sơ đồ cảnh; `skyAt`; hàm thuần của hình (vị trí bàn chân, vị trí đồ vật, đầu cần); middleware | `npm test` (Vitest) |
| simulation | NFR5, NFR6 trên `src/core` | `npm run test:sim` |
| e2e | luồng màn hình, hai tab, F5, mạng, tốc độ; so ảnh thật vẽ trên canvas ở `preview.html` của bản build test, vì Vitest không có Canvas | `npm run test:e2e` (Playwright, Chromium và Firefox) |
| manual | duyệt hình, nghe tiếng, Edge, máy thật, link thật | danh sách trong `artifacts/reviews/avatar-fishing-mvp-verify.md` |

| FR / AC | Test level | Test |
|---------|------------|------|
| FR1 (AC-FR1.1, AC-FR1.2) | unit, e2e | `tests/core/profile.test.ts`, `tests/e2e/start.spec.ts` |
| FR2 (AC-FR2.1, AC-FR2.2) | e2e | `tests/e2e/start.spec.ts` |
| FR3 (AC-FR3.1–AC-FR3.5) | unit, e2e | `tests/core/world.test.ts` (gồm sơ đồ cảnh), `tests/art/character.test.ts` (bàn chân), `tests/e2e/travel.spec.ts` |
| FR4 (AC-FR4.1–AC-FR4.8) | unit, e2e | `tests/core/lakes.test.ts`, `tests/e2e/travel.spec.ts` |
| FR5 (AC-FR5.1–AC-FR5.10) | unit, e2e | `tests/core/cast.test.ts`, `tests/render/vendors.test.ts` (phao không đè người bán và hoa), `tests/e2e/fishing.spec.ts` |
| FR6 (AC-FR6.1–AC-FR6.5) | unit | `tests/core/cast.test.ts` (gồm giật muộn khi chưa gọi `tick`) |
| FR7 (AC-FR7.1–AC-FR7.6) | unit | `tests/core/fishTable.test.ts`, `tests/core/turnResult.test.ts` |
| FR8 (AC-FR8.1–AC-FR8.7) | unit, e2e | `tests/core/qte.test.ts`, `tests/e2e/fishing.spec.ts` |
| FR9 (AC-FR9.1–AC-FR9.4) | unit | `tests/core/qte.test.ts` |
| FR10 (AC-FR10.1–AC-FR10.3) | unit | `tests/core/turnResult.test.ts` |
| FR11 (AC-FR11.1–AC-FR11.5) | unit, manual | `tests/core/mood.test.ts`, `tests/e2e/art.spec.ts`, `tests/e2e/fishing.spec.ts`, duyệt hình |
| FR12 (AC-FR12.1, AC-FR12.2) | unit, e2e | `tests/core/shop.test.ts`, `tests/e2e/shops.spec.ts` |
| FR13 (AC-FR13.1–AC-FR13.4) | unit | `tests/core/shop.test.ts` |
| FR14 (AC-FR14.1–AC-FR14.5) | unit, e2e | `tests/core/shop.test.ts`, `tests/e2e/rest.spec.ts` |
| FR15 (AC-FR15.1–AC-FR15.5) | unit, e2e | `tests/core/food.test.ts`, `tests/e2e/shops.spec.ts` |
| FR16 (AC-FR16.1–AC-FR16.3) | unit, e2e | `tests/core/sell.test.ts`, `tests/e2e/shops.spec.ts` |
| FR17 (AC-FR17.1–AC-FR17.4) | unit | `tests/core/rest.test.ts` |
| FR18 (AC-FR18.1–AC-FR18.7) | unit, e2e | `tests/core/quests.test.ts`, `tests/e2e/quests.spec.ts` |
| FR19 (AC-FR19.1, AC-FR19.2) | unit, e2e | `tests/platform/saveStore.test.ts`, `tests/e2e/save.spec.ts` |
| FR20 (AC-FR20.1–AC-FR20.3) | unit, e2e | `tests/core/save.test.ts` (gồm bản lưu cũ thiếu trường mới), `tests/platform/saveStore.test.ts`, `tests/e2e/save.spec.ts` |
| FR21 (AC-FR21.1–AC-FR21.3) | e2e | `tests/e2e/tabs.spec.ts` |
| FR22 (AC-FR22.1–AC-FR22.3) | unit, e2e | `tests/core/reset.test.ts`, `tests/platform/saveStore.test.ts` (ghi phần giữ lại thất bại), `tests/e2e/save.spec.ts` (F5 và ẩn tab ở màn tạo nhân vật, cả lần đầu và sau khi chơi lại) |
| FR23 (AC-FR23.1, AC-FR23.2) | unit, e2e | `tests/core/profile.test.ts`, `tests/e2e/start.spec.ts` |
| FR24 (AC-FR24.1–AC-FR24.3) | unit, manual | `tests/platform/audio.test.ts`, nghe tay |
| FR25 (AC-FR25.1–AC-FR25.5) | unit, e2e | `tests/core/telemetry.test.ts` (gồm tab ẩn không được cộng giờ), `tests/e2e/stats.spec.ts` |
| FR26 (AC-FR26.1–AC-FR26.3) | e2e | `tests/e2e/layout.spec.ts`, `tests/e2e/boot.spec.ts` (chặn bundle chính) |
| FR27 (AC-FR27.1–AC-FR27.3) | unit, manual | `tests/functions/middleware.test.ts`, thử trên link thật: 401 cho trang và JS, Fail closed ở cả hai môi trường, mật khẩu cũ bị từ chối ở bản deploy cũ |
| FR28 (AC-FR28.1–AC-FR28.3) | e2e | `tests/e2e/hud.spec.ts`, `tests/e2e/fishing.spec.ts` |
| FR29 (AC-FR29.1, AC-FR29.2) | e2e | `tests/e2e/shops.spec.ts` |
| FR30 (AC-FR30.1–AC-FR30.3) | unit, e2e, manual | `tests/render/sky.test.ts`, `tests/e2e/travel.spec.ts`, `tests/core/fishTable.test.ts` (AC-FR30.3), duyệt hình |
| FR31 (AC-FR31.1–AC-FR31.3) | unit, e2e | `tests/core/shop.test.ts`, `tests/e2e/shops.spec.ts` |
| FR32 (AC-FR32.1–AC-FR32.6) | unit, e2e | `tests/ui/panelHost.test.ts` (lùi về đúng nút), `tests/e2e/shops.spec.ts`, `tests/e2e/travel.spec.ts`, `tests/e2e/keyboard.spec.ts` |
| FR33 (AC-FR33.1) | e2e, manual | `tests/e2e/shops.spec.ts` (so từng đôi hình), chủ dự án xem ảnh |
| FR34 (AC-FR34.1–AC-FR34.5) | unit, e2e, manual | `tests/render/vendors.test.ts`, `tests/render/renderer.test.ts`, `tests/e2e/travel.spec.ts`, duyệt hình |
| FR35 (AC-FR35.1–AC-FR35.3) | unit, e2e | `tests/core/food.test.ts` (số thật trong `ate`), `tests/e2e/rest.spec.ts` |
| NFR1, NFR2 | e2e, manual | `tests/e2e/performance.spec.ts` (`npm run test:fps`, ngoài bộ e2e chung), `tests/e2e/network.spec.ts` (thời gian tải), máy thật |
| NFR3 | e2e, manual | toàn bộ e2e trên hai trình duyệt, thử tay Edge và bản liền trước |
| NFR4 | e2e | `tests/e2e/network.spec.ts` |
| NFR5, NFR6 | simulation | `tests/sim/stuck.test.ts`, `tests/sim/economy.test.ts` |
| NFR7 | e2e, unit | `tests/e2e/keyboard.spec.ts` (gồm Space sau khi click nút HUD, gõ tên có chữ W), `tests/e2e/panels.spec.ts` (focus, Tab, Esc), `tests/ui/contrast.test.ts` |

## Rollout & rollback

- **Rollout:** tắt preview deployments; đặt `SITE_PASSWORD` và **Fail closed** cho cả production và preview, phòng khi preview bị bật lại; chụp màn hình cấu hình của từng môi trường làm bằng chứng; ghi lại commit của mỗi lần phát hành; deploy; kiểm link thật trả 401 cho trang và file JS khi không có mật khẩu; không gửi link nếu một trong các bước này chưa đạt; thử tay trên máy thật; gửi link một lần cho cả nhóm. Tên miền không đổi sau khi gửi link, vì tiến độ gắn với tên miền.
- **Rollback:** chọn bản production trước đó trong trang quản trị Cloudflare Pages và quay lại, rồi kiểm lại mật khẩu cũ bị từ chối và mật khẩu hiện tại vào được. Bản cũ đọc được bản lưu của bản mới khi bản mới chỉ thêm trường. Nếu bản deploy cũ đã bị xóa vì đổi mật khẩu, build và deploy lại commit của lần phát hành trước; bản này tự nhận mật khẩu hiện tại. Nếu bản mới có thêm mã cần, cá, hồ hoặc nới khoảng số thì không quay lại, mà sửa tiếp bằng bản mới.
- **Đổi mật khẩu khi bị lộ (Q47):** đặt `SITE_PASSWORD` mới cho production và preview; deploy lại, vì biến chỉ có hiệu lực từ lần deploy sau; xóa các bản deploy cũ, vì mỗi bản cũ có địa chỉ riêng và có thể vẫn nhận mật khẩu cũ; mở thử địa chỉ của một bản cũ và link chính bằng mật khẩu cũ, cả hai phải bị từ chối.

## Open questions

| Question | Blocks | Owner |
|----------|--------|-------|
| none | — | — |

## ADR links

- `docs/adr/0001-canvas-2d-va-giao-dien-dom.md` — Canvas cho cảnh, DOM cho giao diện, luật game thuần
- `docs/adr/0004-hinh-net-min-ve-theo-khop.md` — hình nét mịn, nhân vật có khớp; thay `docs/adr/0002-nhan-vat-ghep-lop.md`
- `docs/adr/0003-cloudflare-pages-va-mat-khau-chung.md` — Cloudflare Pages và middleware mật khẩu

## Approval

- **Approved by:** tuanhm
- **Date:** 2026-12-22
- **Notes:** "Duyệt DESIGN, đồng ý cả 3 quyết định"; sửa khung nhân vật và chỗ câu theo Q73, Q74: "Duyệt hình mẫu, đồng ý cả hai thay đổi"; bản theo Q82–Q90: "duyệt SPEC, DESIGN, PLAN và ADR 0004, làm T26 đi" (2026-12-22); focus khi mở bảng (NFR7): "đồng ý, sửa DESIGN và bổ sung ticket T11 đi" (2026-12-22). Phần áp dụng cho bảng mua, bán không chia mục và điều kiện của `openPanel` do agent tự quyết theo ủy quyền cùng ngày
