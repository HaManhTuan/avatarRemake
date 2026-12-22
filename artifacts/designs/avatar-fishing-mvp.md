# DESIGN: Khu Câu Cá (Web Remake MVP)

- **Slug:** `avatar-fishing-mvp`
- **Template:** v2
- **Status:** approved
- **Date:** `2026-12-22`
- **Owner:** tuanhm
- **SPEC:** `artifacts/specs/avatar-fishing-mvp.md`
- **ADRs:** `docs/adr/0001-canvas-2d-va-giao-dien-dom.md`, `docs/adr/0002-nhan-vat-ghep-lop.md`, `docs/adr/0003-cloudflare-pages-va-mat-khau-chung.md`

## Summary

Một trang web tĩnh viết bằng TypeScript. Mọi luật game nằm trong một module thuần `src/core`, nhận lệnh và trả sự kiện, không biết gì về trình duyệt. Cảnh vẽ bằng Canvas 2D; HUD và các bảng là DOM đặt trên cùng khung 960x580.

Nhân vật được ghép từ nhiều mảnh pixel, tách dáng và mặt, ghép sẵn thành một sheet trong bộ nhớ khi tải hoặc đổi đồ. Tiến độ lưu ở localStorage, chỉ tab mở sau cùng được ghi. Game đặt trên Cloudflare Pages, một middleware kiểm mật khẩu chung trước mọi file.

Rủi ro lớn nhất là hình không đạt, nên mẫu Nam và Nữ được vẽ và duyệt trước mọi phần hình khác. Không làm: backend, dịch vụ đo lường, font tải thêm, bộ nạp PNG (chỉ chừa chỗ nối).

## Design drivers

| Driver | SPEC id | Design response |
|--------|---------|-----------------|
| Luật có nhiều con số, phải kiểm chính xác | FR5–FR10, FR13–FR18, BR1–BR19 | `src/core` thuần, nguồn ngẫu nhiên và đồng hồ được truyền vào |
| Tạo và đổi nhân vật, 7 biểu cảm | FR1, FR11, FR23, BR1, BR13 | ghép lớp: 7 dáng, 8 mặt, 6 bộ đồ; một bảng tra biểu cảm sang dáng và mặt |
| Đi lại, cổng, nút nhanh | FR3, FR4, FR29, BR5, BR19 | `world` giữ vị trí và đích; nút nhanh gửi đúng lệnh của click NPC |
| Kinh tế và giao dịch | FR12–FR16, BR3, BR4, BR14, BR15 | bảng số là dữ liệu trong `src/core/data`; mọi giao dịch kiểm lại trong core |
| Nhiệm vụ và thống kê | FR18, FR25, BR16, BR18 | tính trong core theo ngày từ đồng hồ truyền vào |
| Không mất tiến độ, một tab ghi | FR19–FR22, BR17 | `SaveStore` với khóa chủ sở hữu, bản sao khi hỏng |
| Hướng dẫn, HUD, khung cố định, âm thanh | FR2, FR24, FR26, FR28 | DOM trong khung 960x580; tiếng tạo bằng Web Audio |
| Chặn người lạ | FR27 | middleware ở gốc, từ chối khi thiếu cấu hình |
| Mượt | NFR1 | nền và nhân vật ghép sẵn; mỗi khung chỉ chép ảnh, không ghép lớp |
| Tải nhanh | NFR2 | không thư viện chạy kèm, không font ngoài; bundle nén dưới 300 KB |
| Tương thích | NFR3 | chỉ dùng API có ở cả ba trình duyệt; test khói Chromium và Firefox |
| Riêng tư | NFR4 | header CSP chỉ cho phép cùng tên miền |
| Không kẹt, độ dài kinh tế | NFR5, NFR6 | mô phỏng chạy trên chính `src/core` |
| Dễ nhìn, dùng bàn phím | NFR7 | chữ trong DOM, cỡ từ 12px, bảng màu kiểm tương phản |

## Current state

T1 và hình mẫu T2 đã có; giao diện mẫu cũng đã được duyệt. Chưa có luật game nào, và chưa có `functions/`.

| Đã có | Giữ | Đổi |
|-------|-----|-----|
| `src/art/{pixelArt,pieces,bakeCharacter,canvas}.ts` | cách ghép lớp, khung 32x48, `drawFrame`, `drawName` | thêm dáng, bộ đồ ở T15 |
| `src/art/scenes/ecoLake.ts` | hình cảnh hồ đã duyệt | tọa độ `ECO_SPOTS`, `ECO_NPCS`, ao, cầu dời sang `src/core/data/scenes.ts`, file này đọc lại từ đó; xe hàng rong và sạp tách thành lớp riêng; `drawEcoLake` được gọi qua `bakeScene(id)` |
| `src/ui/*` (HUD, thanh dưới, QTE, bảng, Lão Ngư, Nhiệm vụ, thông báo) | hình thức và cấu trúc DOM | dữ liệu lấy từ `view()`; ngưỡng 25, giới hạn 20 con và số Xu thiếu lấy từ core và `can`, không khai báo lại trong UI |
| `preview.html`, `ui-preview.html`, `src/art/preview.ts`, `src/ui/preview.ts` | dùng để xem mẫu, không vào bản thật | `ui-preview.html` và `src/ui/preview.ts` bỏ ở T13, khi mọi phần mẫu đã nối vào Game |
| `public/boot.js`, `src/main.ts`, `src/ui/frame.css` | khung và màn tải | `src/main.ts` nối thêm từng phần |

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
| Game | Toàn bộ luật: lượt câu, QTE, giao dịch, nghỉ, nhiệm vụ, đi lại, thống kê | new | `src/core/game.ts` | `dispatch(command)`, `tick()`, `view()` (có `can(command)`) |
| Phần trong của Game | lượt câu và QTE; giao dịch; nhiệm vụ; thống kê; vị trí; biểu cảm | new | `src/core/{fishing,economy,quests,telemetry,world,mood}.ts` | chỉ Game gọi |
| Bảng số | cần, mồi, đồ ăn, cá, hồ, nhiệm vụ, sơ đồ cảnh | new | `src/core/data/*.ts` | hằng số chỉ đọc |
| Bản lưu | kiểu dữ liệu, tạo mới, kiểm dữ liệu | new | `src/core/save.ts` | `createSave`, `parseSave` |
| SaveStore | đọc, ghi, bản sao, chủ sở hữu giữa các tab | new | `src/platform/saveStore.ts` | `open()`, `write(save)`, `reset(carry)`, `onLost(cb)` |
| Art | lấy mảnh hình, ghép nhân vật, vẽ sẵn nền | changed | `src/art/` | `piece(id)`, `bakeCharacter(look)`, `bakeScene(id)` |
| Renderer | vẽ cảnh từ `view()` | new | `src/render/renderer.ts` | `draw(view, now)` |
| UI | HUD, 15 màn hình, thông báo | changed | `src/ui/` | `render(view)`, gửi lệnh qua `dispatch` |
| Input | đổi phím, chuột thành lệnh | new | `src/platform/input.ts` | `attach(target, dispatch)` |
| Audio | 5 tiếng tạo bằng Web Audio, tắt tiếng | new | `src/platform/audio.ts` | `play(name)`, `setMuted(bool)` |
| Boot | màn tải, hết giờ tải, nút thử lại | không đổi | `public/boot.js` | không có |
| App | nối các phần, vòng lặp khung hình | changed | `src/main.ts` | không có |
| Cổng mật khẩu | kiểm mật khẩu, gắn header bảo mật | new | `functions/_middleware.js` | `onRequest(context)` |

**Định tuyến phím:** khi con trỏ ở ô nhập chữ hoặc có bảng đang mở, phím game bị bỏ qua và phím hoạt động như trang web thường. Trong cảnh, Space, mũi tên và WASD thuộc về game: hành vi mặc định bị chặn, và nút HUD nhả focus sau khi click để Space không bấm lại nút đó.

**Bảng đang mở:** lệnh `openPanel(id)` và `closePanel` đi qua Game, kể cả với các bảng mở từ HUD như Hành trang, Thống kê, Đổi đồ. Vì vậy chỉ Game biết có bảng đang mở, và nó từ chối `walkTo`, `cast` với lý do `panel_open`.

`src/core` không import gì từ `platform`, `art`, `render`, `ui`. Renderer và UI chỉ đọc `view()`, không tự tính luật.

**Sơ đồ cảnh và đi lại (FR3, BR19)**

- `src/core/data/scenes.ts` là nơi duy nhất giữ tọa độ của 4 cảnh: các vùng đi được (hình chữ nhật), điểm nối giữa hai vùng, vùng click và điểm đứng của NPC, gốc cây, cổng, bảng nhiệm vụ, cầu, hình ao, 3 vùng câu, và điểm xuất hiện. Mọi tọa độ trong core theo hệ 480x240, bằng nửa khung hình trên màn. Core, phần vẽ nền và Renderer đều đọc bảng này.
- Mỗi hồ có 4 vùng: bờ trái, bờ phải, lối trước ao và cầu. Cầu nối bờ trái với bờ phải; lối trước ao cũng nối hai bờ. Vậy có 4 điểm nối, và đi vòng được quanh nửa dưới của ao. Làng có 1 vùng. Ba hồ dùng cùng một bộ tọa độ, chỉ khác hình nền.
- Mỗi hồ có 3 chỗ câu, ghép từ các hình chữ nhật nằm trong vùng đi được: mỗi bờ có 2 đoạn sát mép ao, một phía trên và một phía dưới đầu cầu; chỗ thứ ba là cả mặt cầu.
- Khi quăng, bờ trái quay mặt sang phải, bờ phải quay sang trái. Trên cầu giữ hướng đang quay; nếu phao sẽ rơi ra ngoài ao thì nhân vật tự quay về phía giữa ao. Độ lệch của phao so với bàn chân cố định theo chỗ câu và hướng. Phao phải nằm trong ao và ngoài hình cầu; unit test duyệt mọi điểm của cả 3 chỗ câu với từng hướng (AC-FR5.8).
- Điểm đứng của NPC, gốc cây và cổng nằm ngoài vùng câu. `world.ts` có `fishingSpotAt(sceneId, x, y)` trả về `left`, `right`, `bridge` hoặc `null`; BR6 dùng hàm này. Phần chọn cá không nhận chỗ câu làm đầu vào (BR8).
- `world.ts` đổi điểm click thành đích: trúng vùng của vật thể thì đi tới điểm đứng của vật đó; trúng vùng đi được thì đi tới đúng điểm đó; ngoài ra, kể cả click mặt nước cạnh cầu, thì tới điểm gần nhất trên bờ, không lên cầu (AC-FR3.3).
- Đường đi là đoạn thẳng trong cùng vùng; khác vùng thì đi qua các điểm nối theo tuyến ngắn nhất, nên không bao giờ băng qua nước. Tốc độ 120 đơn vị mỗi giây trong hệ 480x240, tức 240 px trên khung 960x580.
- Nhân vật, NPC, xe hàng rong và sạp cá được vẽ theo thứ tự y của chân, nên đi sau xe thì bị xe che, đi trước thì che xe. Xe và sạp không chặn đường.
- Test kiểm mọi điểm đứng nằm trong vùng đi được và mọi cặp điểm đứng đều có đường đi.

**Mảnh hình và cách ghép nhân vật**

- Hình gốc vẽ ở 480x240 rồi phóng 2 lần không làm mờ. Khung nhân vật 32x48, đầu khoảng 50% chiều cao, điểm neo ở giữa hai bàn chân (16, 46). Nhân vật quay trái bằng cách lật hình. Tên nhân vật và NPC được Renderer vẽ trên đầu bằng `drawName`, ở cỡ màn hình để dấu tiếng Việt rõ.
- Bảng QTE nằm ở nửa trên cảnh khi câu ở bờ, và ở nửa dưới cảnh khi câu trên cầu, để không che mặt, tên và bong bóng của nhân vật.
- 7 dáng: đứng, đi 1, đi 2, cầm cần, rũ vai, ngả sau, ngồi. Mỗi dáng khai báo vị trí đầu và vị trí tay, nên đầu, mặt và tóc dùng lại được cho mọi dáng.
- 8 mặt: thường, chớp mắt, ngáp, mệt, giật mình, vui, buồn, nhắm mắt.
- Thứ tự ghép, từ sau ra trước: tóc sau, thân theo dáng, áo theo bộ đồ và dáng, đầu, mặt, tóc trước hoặc mũ, tay theo dáng. Cần câu, dây, phao và bong bóng vẽ riêng vì vượt ra ngoài khung.
- Một mảnh là các dòng ký tự, mỗi ký tự là một màu trong bảng màu. Bộ đồ gồm mảnh áo, tóc và bảng màu.
- 3 NPC cũng đi qua `bakeCharacter`, mỗi NPC có áo, tóc hoặc mũ và bảng màu riêng, chỉ dùng dáng đứng với mặt thường và chớp mắt.
- Mọi mảnh lấy qua `piece(id)`. Hàm này trả về điểm ảnh RGBA đã tô theo bảng màu, nên nơi ghép không biết nguồn hình. `loadArt()` chạy bất đồng bộ một lần trước khi ghép; với mảng pixel nó xong ngay. Dùng PNG về sau nghĩa là viết cặp `loadArt` và `piece` khác, với ảnh cùng khung, cùng điểm neo và đã có màu của từng bộ đồ.

`src/core/mood.ts` chọn biểu cảm theo thứ tự ưu tiên của BR13 và trả trong `view()`. Khi đang đi, nhân vật dùng hai dáng đi, còn mặt và bong bóng vẫn theo biểu cảm hiện tại; vì vậy khi mệt mà đang đi thì mặt mệt nhưng vai không rũ.

| Biểu cảm (SPEC BR13) | Dáng | Mặt | Bong bóng | Chuyển động |
|---|---|---|---|---|
| IDLE_NORMAL | đứng, hoặc cầm cần khi đang câu | thường, chớp mắt mỗi 3–5 giây | không | |
| IDLE_YAWN | cầm cần | ngáp | Zzz | |
| TIRED_HUNGRY | rũ vai | mệt | 🍖 khi độ no dưới 25 (kể cả khi thể lực cũng dưới 25), 💧 khi chỉ thể lực dưới 25 | chớp mắt chậm |
| BITE_SHOCK | ngả sau | giật mình | ! | |
| CATCH_HAPPY | đứng | vui | ✨ | nhún lên xuống |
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
    UI-->>P: làng và bảng hướng dẫn
  end
```

### UC2 — Đi lại và vào hồ

```mermaid
sequenceDiagram
  actor P as Người chơi
  participant UI
  participant G as Game
  P->>UI: click cổng
  UI->>G: walkTo(gate)
  loop mỗi khung hình
    UI->>G: tick
  end
  G-->>UI: arrived gate
  alt miễn phí hoặc đã mở mãi
    G-->>UI: sceneChanged, persist
  else hồ có phí
    UI-->>P: bảng phí
    P->>UI: trả một lần hoặc mở mãi
    UI->>G: enterLake(lake, mode)
    alt thiếu Xu hoặc thiếu cần
      G-->>UI: rejected với số Xu thiếu hoặc cần yêu cầu
    else đủ
      G-->>UI: sceneChanged, persist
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
    UI->>G: buyFood(id, mode)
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
    UI->>G: reset
    G->>G: tách phần giữ lại, đổi hồ chỉ định nếu cần
    G-->>UI: resetDone(carry)
    UI->>S: reset(carry)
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
- **Lúc lưu thống kê:** Game đặt cờ `persist` mỗi 15 giây khi đang đếm giờ, và ngay khi tab bị ẩn. App cũng ghi ở `pagehide`. Mọi lần ghi vẫn qua bước kiểm chủ sở hữu. Tắt máy đột ngột mất tối đa 15 giây thống kê.
- **Khi chưa có nhân vật** (lần đầu mở, hoặc vừa chơi lại): Game ở trạng thái `noProfile`, không có Save, không bao giờ đặt cờ `persist`; App không gọi `write`, kể cả lúc ẩn tab hay `pagehide`. Thời gian ở màn tạo nhân vật không được tính vào giờ chơi. Khi nhận `resetDone`, Game đã bỏ Save cũ trước khi SaveStore ghi, nên không thể ghi lại bản cũ.
- Lượt câu đang dở, vị trí đứng và bảng đang mở không được lưu. Vì vậy F5 giữa lượt chỉ mất mồi, và nhân vật xuất hiện theo BR19.
- **Chơi lại từ đầu:** Game xử lý lệnh `reset` và trả sự kiện `resetDone` kèm phần giữ lại, trong đó hồ chỉ định không còn mở đã được đổi thành Hồ Sinh Thái và giữ số đếm (BR17). SaveStore chỉ ghi, không biết luật nhiệm vụ: ghi khóa giữ lại, đọc lại để chắc đã ghi được, rồi mới xóa bản lưu. Ghi không được thì giữ nguyên bản lưu, tải lại ván cũ và báo lỗi. Phần giữ lại được kiểm khi đọc; hỏng thì bỏ qua và bắt đầu thống kê mới. Tạo nhân vật xong thì ghi bản lưu mới gộp phần giữ lại, rồi xóa khóa đó. Nếu đứt giữa chừng mà cả hai cùng có, bản lưu được dùng và khóa giữ lại bị xóa. `guideSeen` về false để hướng dẫn hiện lại (UC1).
- **Migration:** không có dữ liệu cũ. Thay đổi về sau chỉ thêm trường có giá trị mặc định; đổi không tương thích thì dùng khóa mới.

## API & event contracts

### Lệnh gửi vào Game: `dispatch(command)`

- **Auth:** không có, chạy trong trình duyệt của người chơi
- **Request:** một trong các lệnh `createProfile`, `setLook`, `walkTo`, `openPanel`, `closePanel`, `enterLake`, `cast`, `hook`, `qteKey`, `buyRod`, `equipRod`, `repairRod`, `buyBait`, `claimRice`, `selectBait`, `buyFood`, `eatFromBag`, `sellFish`, `sellAll`, `setMuted`, `guideDone`, `reset`, `userActive`, `visibilityChanged(visible)`
- **Response:** danh sách sự kiện, kèm cờ `persist` khi phải lưu. Lệnh bị từ chối không đổi trạng thái.
- **Errors:** sự kiện `rejected` với `reason`: `name_length`, `name_chars`, `not_enough_xu` (kèm `missing`), `need_rod` (kèm `rodId`), `moving` (bấm quăng khi đang đi), `not_at_spot`, `no_bait`, `rod_broken`, `no_stamina`, `basket_full`, `bag_full`, `basket_empty`, `already_owned`, `rice_not_empty`, `nothing_to_repair`, `busy` (đang trong lượt câu), `panel_open`, `not_here` (không đứng cạnh NPC tương ứng)
- **Idempotency / pagination:** mỗi lệnh xử lý xong mới nhận lệnh sau. `hook` ngoài lúc cá cắn, Space khi đang chờ và phím lặp tự động đều bị bỏ qua, không có sự kiện.
- **Quăng câu:** `cast` chỉ được nhận khi `phase` là `free`. Đang đi, kể cả khi đang đi ngang chỗ câu, thì trả `moving`; đang nghỉ thì trả `not_at_spot`.
- **Mở bảng khi nghỉ:** `openPanel` từ HUD khi `resting` không đổi `phase`, nên vẫn hồi chỉ số (AC-FR17.3); `view().openPanel` cho biết bảng nào đang mở.
- **FRs:** FR1, FR3–FR18, FR22, FR23, FR24, FR29

### Trạng thái đọc từ Game: `view()`

- **Auth:** không có
- **Request:** không có
- **Response:** một đối tượng chỉ đọc gồm:
  - `phase`: `noProfile`, `free`, `walking`, `panelOpen`, `resting`, `waiting`, `bite`, `qte`, `result`
  - `scene`, `player` (tên, vị trí, hướng, bộ đồ), `float` (vị trí phao hoặc `null`), `mood`, `openPanel`
  - `hud`: Xu, thể lực, độ no, độ bền và tối đa, mồi đang chọn và số lượng, số cá trong giỏ, tên cảnh
  - `qte`: chuỗi phím, vị trí hiện tại, tổng thời gian, thời gian còn lại, số lần sai, có đang bị trễ không
  - `result`: kết quả lượt vừa xong và cá nếu có
  - `gear`, `bag`, `basket`, `quests`, `stats`, `settings`
  - `can(command)`: trả `ok` hoặc cùng `reason`, `missing`, `rodId` như sự kiện `rejected`
- **Errors:** không có
- **Idempotency / pagination:** đọc bao nhiêu lần cũng không đổi trạng thái. `can` và `dispatch` dùng chung một hàm kiểm, nên nút mờ và lệnh bị từ chối không thể lệch nhau (AC-FR4.3, AC-FR4.4, AC-FR5.6, AC-FR12.2, AC-FR13.4, AC-FR14.3, AC-FR15.2, AC-FR29.2).
- **FRs:** FR4, FR5, FR8, FR9, FR11–FR18, FR25, FR28, FR29

### Sự kiện từ Game

- **Auth:** không có
- **Request:** không có
- **Response:** `profileCreated`, `arrived`, `sceneChanged`, `castStarted`, `bite`, `qteStarted`, `keyAccepted`, `keyWrong`, `turnEnded` (kết quả `won`, `lost` hoặc `missed`, kèm cá), `xuChanged`, `statsChanged`, `bagChanged`, `gearChanged`, `questsRolled`, `questProgress`, `questDone`, `resetDone`, `rejected`
- **Errors:** không có
- **Idempotency / pagination:** mỗi sự kiện phát một lần. Audio và thông báo chỉ nghe sự kiện, không tự suy ra từ trạng thái.
- **FRs:** FR6, FR10, FR18, FR24, FR28

### `SaveStore.open()`, `write(save)` và `reset(carry)`

- **Auth:** chỉ tab đang giữ khóa chủ sở hữu
- **Request:** `write` nhận Save hợp lệ; `reset` nhận phần giữ lại do Game tạo sẵn
- **Response:** `open` trả `loaded`, `empty` (có thể kèm phần giữ lại), `corrupt` hoặc `memoryOnly`; `write` và `reset` trả `ok`, `failed` hoặc `lostOwnership`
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
| Lỗi không lường trước ở vòng lặp, click, phím hoặc promise | bắt lỗi ở App, `window.onerror`, `unhandledrejection` | "Game gặp lỗi, tải lại để chơi tiếp" kèm phiên bản build | dừng, bản lưu gần nhất còn nguyên |

## Security design

- **Authentication:** một mật khẩu chung qua HTTP Basic trên HTTPS. Mật khẩu chỉ dùng ký tự ASCII, dài từ 12 ký tự.
- **Authorization points:** `functions/_middleware.js:onRequest` chặn mọi request, gồm file JS và bản xem trước. Người lạ không nhận được file nào. Chỉ chủ dự án có quyền vào trang quản trị Cloudflare để đổi mật khẩu. Bản lưu và thống kê được cách ly theo trình duyệt của từng người.
- **Input validation / output encoding:** tên nhân vật kiểm theo BR1 và chỉ đưa vào trang bằng `textContent`, hoặc vẽ lên Canvas bằng `fillText`. Bản lưu luôn qua `parseSave`. CSP chỉ cho script, ảnh và kết nối cùng tên miền.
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
- **NFR1:** mỗi khung hình chép 1 nền có sẵn, tối đa 5 nhân vật và NPC, phao, dây và vài hạt. Mục tiêu dưới 4 ms cho mỗi khung. DOM chỉ cập nhật phần có giá trị đổi.
- **NFR2:** HTML, CSS và JS nén dưới 300 KB. Ghép nhân vật và 4 nền dưới 300 ms; vẽ sẵn cảnh hiện tại trước, các cảnh khác khi cần.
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
| Vẽ cả giao diện trong Canvas | phong cách pixel đồng nhất | tự làm nút, cuộn, focus | trái NFR7 và khó test (ADR 0001) |
| PNG từ đầu | đẹp hơn nếu có người vẽ | chưa có người vẽ | giữ làm phương án sau 3 vòng duyệt (ADR 0002) |
| Ghép lớp ở mỗi khung hình | không cần bước ghép sẵn | 7 lần vẽ cho mỗi nhân vật mỗi khung | tốn thừa, nhân vật chỉ đổi khi đổi đồ |
| BroadcastChannel cho hai tab | gửi tin trực tiếp | vẫn cần khóa để chặn ghi trễ | khóa và sự kiện `storage` đã đủ |
| Netlify | mật khẩu có sẵn, không phải viết | cần gói trả phí theo các nguồn tìm được | tốn phí hằng tháng cho 20 người (ADR 0003) |
| Vercel | mật khẩu có sẵn, không phải viết | gói Pro cộng 20 USD mỗi dự án mỗi tháng | tốn phí hằng tháng cho 20 người (ADR 0003) |
| Máy chủ riêng chạy nginx | Basic Auth có sẵn | phải bảo trì máy và chứng chỉ | tốn công hơn cho 20 người (ADR 0003) |

## Test strategy

| Level | Scope | Tool / command |
|-------|-------|----------------|
| unit | luật trong `src/core` với ngẫu nhiên và đồng hồ giả; mảnh hình; middleware | `npm test` (Vitest) |
| simulation | NFR5, NFR6 trên `src/core` | `npm run test:sim` |
| e2e | luồng màn hình, hai tab, F5, mạng, tốc độ | `npm run test:e2e` (Playwright, Chromium và Firefox) |
| manual | duyệt hình, nghe tiếng, Edge, máy thật, link thật | danh sách trong `artifacts/reviews/avatar-fishing-mvp-verify.md` |

| FR / AC | Test level | Test |
|---------|------------|------|
| FR1 (AC-FR1.1, AC-FR1.2) | unit, e2e | `tests/core/profile.test.ts`, `tests/e2e/start.spec.ts` |
| FR2 (AC-FR2.1, AC-FR2.2) | e2e | `tests/e2e/start.spec.ts` |
| FR3 (AC-FR3.1–AC-FR3.3) | unit, e2e | `tests/core/world.test.ts` (gồm sơ đồ cảnh), `tests/e2e/travel.spec.ts` |
| FR4 (AC-FR4.1–AC-FR4.5) | unit, e2e | `tests/core/lakes.test.ts`, `tests/e2e/travel.spec.ts` |
| FR5 (AC-FR5.1–AC-FR5.9) | unit, e2e | `tests/core/cast.test.ts`, `tests/e2e/fishing.spec.ts` |
| FR6 (AC-FR6.1–AC-FR6.5) | unit | `tests/core/cast.test.ts` (gồm giật muộn khi chưa gọi `tick`) |
| FR7 (AC-FR7.1–AC-FR7.6) | unit | `tests/core/fishTable.test.ts`, `tests/core/turnResult.test.ts` |
| FR8 (AC-FR8.1–AC-FR8.7) | unit, e2e | `tests/core/qte.test.ts`, `tests/e2e/fishing.spec.ts` |
| FR9 (AC-FR9.1–AC-FR9.4) | unit | `tests/core/qte.test.ts` |
| FR10 (AC-FR10.1–AC-FR10.3) | unit | `tests/core/turnResult.test.ts` |
| FR11 (AC-FR11.1–AC-FR11.5) | unit, manual | `tests/core/mood.test.ts`, `tests/art/character.test.ts`, duyệt hình |
| FR12 (AC-FR12.1, AC-FR12.2) | unit, e2e | `tests/core/shop.test.ts`, `tests/e2e/shops.spec.ts` |
| FR13 (AC-FR13.1–AC-FR13.4) | unit | `tests/core/shop.test.ts` |
| FR14 (AC-FR14.1–AC-FR14.4) | unit | `tests/core/shop.test.ts` |
| FR15 (AC-FR15.1, AC-FR15.2) | unit, e2e | `tests/core/food.test.ts`, `tests/e2e/shops.spec.ts` |
| FR16 (AC-FR16.1–AC-FR16.3) | unit, e2e | `tests/core/sell.test.ts`, `tests/e2e/shops.spec.ts` |
| FR17 (AC-FR17.1–AC-FR17.3) | unit | `tests/core/rest.test.ts` |
| FR18 (AC-FR18.1–AC-FR18.5) | unit | `tests/core/quests.test.ts` |
| FR19 (AC-FR19.1, AC-FR19.2) | unit, e2e | `tests/platform/saveStore.test.ts`, `tests/e2e/save.spec.ts` |
| FR20 (AC-FR20.1–AC-FR20.3) | unit, e2e | `tests/core/save.test.ts` (gồm bản lưu cũ thiếu trường mới), `tests/platform/saveStore.test.ts`, `tests/e2e/save.spec.ts` |
| FR21 (AC-FR21.1–AC-FR21.3) | e2e | `tests/e2e/tabs.spec.ts` |
| FR22 (AC-FR22.1–AC-FR22.3) | unit, e2e | `tests/core/reset.test.ts`, `tests/platform/saveStore.test.ts` (ghi phần giữ lại thất bại), `tests/e2e/save.spec.ts` (F5 và ẩn tab ở màn tạo nhân vật, cả lần đầu và sau khi chơi lại) |
| FR23 (AC-FR23.1, AC-FR23.2) | unit, e2e | `tests/core/profile.test.ts`, `tests/e2e/start.spec.ts` |
| FR24 (AC-FR24.1–AC-FR24.3) | unit, manual | `tests/platform/audio.test.ts`, nghe tay |
| FR25 (AC-FR25.1–AC-FR25.4) | unit, e2e | `tests/core/telemetry.test.ts` (gồm tab ẩn không được cộng giờ), `tests/e2e/stats.spec.ts` |
| FR26 (AC-FR26.1, AC-FR26.2) | e2e | `tests/e2e/layout.spec.ts`, `tests/e2e/boot.spec.ts` (chặn bundle chính) |
| FR27 (AC-FR27.1, AC-FR27.2) | unit, manual | `tests/functions/middleware.test.ts`, thử trên link thật: 401 cho trang và JS, Fail closed ở cả hai môi trường, mật khẩu cũ bị từ chối ở bản deploy cũ |
| FR28 (AC-FR28.1, AC-FR28.2) | e2e | `tests/e2e/hud.spec.ts` |
| FR29 (AC-FR29.1, AC-FR29.2) | e2e | `tests/e2e/shops.spec.ts` |
| NFR1, NFR2 | e2e, manual | `tests/e2e/performance.spec.ts`, máy thật |
| NFR3 | e2e, manual | toàn bộ e2e trên hai trình duyệt, thử tay Edge và bản liền trước |
| NFR4 | e2e | `tests/e2e/network.spec.ts` |
| NFR5, NFR6 | simulation | `tests/sim/economy.test.ts` |
| NFR7 | e2e, unit | `tests/e2e/keyboard.spec.ts` (gồm Space sau khi click nút HUD, gõ tên có chữ W), `tests/ui/contrast.test.ts` |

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
- `docs/adr/0002-nhan-vat-ghep-lop.md` — nhân vật ghép lớp, tách dáng và mặt
- `docs/adr/0003-cloudflare-pages-va-mat-khau-chung.md` — Cloudflare Pages và middleware mật khẩu

## Approval

- **Approved by:** tuanhm
- **Date:** 2026-12-22
- **Notes:** "Duyệt DESIGN, đồng ý cả 3 quyết định"; sửa khung nhân vật và chỗ câu theo Q73, Q74: "Duyệt hình mẫu, đồng ý cả hai thay đổi"
