# TÀI LIỆU ĐẶC TẢ SẢN PHẨM & THIẾT KẾ GAME (GDD / FRS)
**Tên dự án:** Avatar – Khu Câu Cá (Web Remake – MVP)  
**Phiên bản tài liệu:** v1.0 (MVP Baseline)  
**Vai trò biên soạn:** Senior Game Business Analyst  
**Nền tảng mục tiêu:** Web Desktop (Fixed Viewport, **không responsive** – khuyến nghị `960x580px`)  
**Phong cách đồ họa:** 2D Pixel Art cổ điển (hoài niệm Avatar Java / TeaMobi)  

---

## 1. TỔNG QUAN DỰ ÁN & PHẠM VI MVP

### 1.1. Mục tiêu sản phẩm
Tái hiện trải nghiệm minigame **Câu Cá** kinh điển của tựa game di động Avatar trên nền tảng web máy tính, tập trung vào cảm giác hoài niệm, tạo hình nhân vật dễ thương/biểu cảm sống động, cơ chế QTE mũi tên đặc trưng và vòng lặp kinh tế – sinh tồn nhẹ nhàng (Cần câu, Mồi, Đồ ăn/Nước, Thể lực, Đói).

### 1.2. Trong phạm vi (In-Scope – MVP)
- Màn hình game desktop cố định `960x580px` (Canvas `960x480px` + Top HUD `44px` + Bottom Bar `56px`).
- **2 Hồ câu cá** có thể chuyển đổi qua lại.
- Tạo hình nhân vật **Pixel Art** tùy chọn giới tính (**Nam / Nữ**) + **2–3 bộ đồ/tóc** có sẵn.
- Hệ thống **biểu cảm nhân vật** theo trạng thái (bình thường, chờ lâu/ngáp, đói/mệt, giật mình `!`, vui mừng khi câu trúng, buồn/khóc khi hụt).
- **3 NPC** đứng riêng biệt ven hồ, mỗi NPC đảm nhận 1 chức năng cửa hàng/giao dịch riêng.
- Cơ chế **Cần câu có độ bền** (sửa chữa / mua mới) và **4 loại mồi câu**.
- Cơ chế sinh tồn nhẹ: **Thể lực (Stamina)** & **Độ no (Hunger)**, phạt **delay phím `↑`/`↓` khi dưới 25%**, và hồi phục chậm miễn phí khi **ngồi dưới bóng cây**.
- Cơ chế minigame **QTE phím mũi tên** (bàn phím `↑ ↓ ← →` / `W A S D` hoặc nút bấm trên màn hình).
- Lưu trữ toàn bộ dữ liệu người chơi cục bộ bằng **`localStorage`**.

### 1.3. Ngoài phạm vi (Out-of-Scope – MVP)
- Tính năng multiplayer / chat trực tuyến / bảng xếp hạng online.
- Backend API / Database (Firebase, Supabase, SQL...).
- Shop thời trang tùy biến sâu nhiều lớp (mũ, kính, cánh...).
- Hỗ trợ giao diện Mobile / Responsive.

---

## 2. LUỒNG GAME CỐT LÕI (CORE GAMEPLAY LOOP)

```text
[Chọn Hồ câu & Trang bị Cần/Mồi]
        │
        ▼
[Quăng câu (Space)] ──(Trừ 1 Mồi, kiểm tra Độ bền > 0 & Giỏ cá chưa đầy)
        │
        ▼
[Chờ cá cắn (WAITING)] ──(Hiển thị biểu cảm chờ / ngáp nếu đợi lâu)
        │
        ▼
[Cá cắn câu (BITE_ALERT)] ──(Phao nhấp nhô + dấu "!" + âm thanh)
        │  └── Quá 2.5s không giật → Cá chạy mất (Mất mồi, -1 độ bền, -Thể lực/Đói)
        ▼
[Minigame QTE Mũi tên (MINIGAME)]
        │  ├── Nếu Thể lực < 25% hoặc Đói < 25% → Input phím ↑/↓ bị delay gây dễ lệch nhịp
        │  ├── Hoàn thành đúng chuỗi trong thời gian quy định → THẮNG (Nhận cá vào giỏ)
        │  └── Hết giờ / Bấm sai hết cơ hội → THUA (Cá tuột, mất mồi, -Độ bền, -Thể lực/Đói)
        ▼
[Giao dịch tại 3 NPC]
        ├── Thương Lái → Bán cá lấy Xu
        ├── Lão Ngư → Mua/Sửa cần câu, mua mồi
        └── Cô Bán Hàng Rong → Mua đồ ăn/nước hồi Thể lực & Đói
        │
        ▼
[Hoặc ngồi dưới bóng cây] → Hồi chậm Thể lực/Đói miễn phí (không thay thế đồ ăn/nước)
```

---

## 3. HỆ THỐNG KHU CÂU (2 HỒ CÂU MVP)

| ID | Tên hồ câu | Phí vào cổng | Đặc điểm hình ảnh | Phân bố cá | Yêu cầu |
|---|---|---|---|---|---|
| `lake_eco` | **Hồ Sinh Thái** | Miễn phí | Bờ cỏ xanh, cầu gỗ, cây cổ thụ (có ghế/bóng cây nghỉ), trời sáng dịu | Rác, Cá thường (65%), Cá khá (30%), Cá hiếm (5%) | Mặc định mở |
| `lake_deep` | **Hồ Hoàng Hôn (Hồ Sâu)** | 50 Xu / lần chuyển (hoặc mở khóa 1 lần 500 Xu) | Mặt hồ sẫm màu hơn, ánh hoàng hôn, cầu đá, bóng cây lớn | Rác (5%), Cá thường (30%), Cá khá (40%), Cá hiếm (20%), Cá VIP (5%) | Nên có từ Cần trúc trở lên |

---

## 4. HỆ THỐNG NHÂN VẬT, TÙY BIẾN & BIỂU CẢM

### 4.1. Tạo hình & Tùy biến (MVP)
- **Giới tính:** `Nam` / `Nữ`.
- **Trang phục/Tóc có sẵn (chọn ngay lúc tạo nhân vật hoặc đổi miễn phí ở góc màn hình):**
  - Nam: Tóc gai + Áo xanh cổ điển / Tóc mái + Áo sơ mi trắng / Mũ lưỡi trai đỏ + Áo thể thao.
  - Nữ: Tóc buộc hai bên + Váy hồng / Tóc dài + Áo vàng / Mũ rơm + Váy xanh.

### 4.2. Ma trận biểu cảm nhân vật (Pixel Art Sprite States)
| Trạng thái | Điều kiện kích hoạt | Biểu cảm trên nhân vật | Icon bong bóng trên đầu |
|---|---|---|---|
| `IDLE_NORMAL` | Thể lực ≥ 25% và Đói ≥ 25% | Mắt mở to, chớp mắt nhẹ, cười mỉm | Không |
| `IDLE_YAWN` | Chờ cá cắn > 3.5s | Há miệng ngáp, mắt híp | `~` hoặc `Zzz` nhỏ |
| `TIRED_HUNGRY` | Thể lực < 25% **hoặc** Đói < 25% | Mặt nhăn/mệt mỏi, vai rũ xuống, chớp mắt chậm | 🍖 (đói) / 💧 (mệt) |
| `BITE_SHOCK` | Trạng thái `BITE_ALERT` | Mắt mở tròn, người hơi ngả sau | `!` (đỏ viền vàng) |
| `CATCH_HAPPY` | Câu trúng cá thành công | Mắt cười híp, nhảy nhẹ vui sướng | ✨ hoặc `♥` |
| `CATCH_FAIL` | Câu hụt / Đứt dây | Mắt rưng rưng / mếu | `...` hoặc giọt mồ hôi |
| `RESTING_TREE` | Đang ngồi dưới bóng cây | Ngồi dựa gốc cây, nhắm mắt thư giãn | `Zzz` / lá cây rơi |

---

## 5. HỆ THỐNG 3 NPC & CỬA HÀNG

Ba NPC được đặt tại 3 vị trí cố định trên khung cảnh bờ hồ (người chơi click trực tiếp vào NPC trên Canvas hoặc bấm nút nhanh trên HUD để mở giao diện).

### 5.1. NPC 1: Lão Ngư (Cửa hàng Cần câu & Mồi)
- **Vị trí:** Đứng cạnh giá treo cần phía trái cầu câu.
- **Chức năng:**
  1. Mua cần câu mới.
  2. **Sửa độ bền** cho cần câu đang dùng (hoặc sở hữu).
  3. Mua mồi câu (theo gói).

### 5.2. NPC 2: Cô Bán Hàng Rong (Tiệm Đồ ăn & Nước uống)
- **Vị trí:** Đứng cạnh xe đẩy nhỏ gần bóng cây bên trái hồ.
- **Chức năng:** Bán đồ ăn/nước uống hồi **Thể lực** và **Độ no**, có thể dùng ngay hoặc cất vào túi.

### 5.3. NPC 3: Thương Lái Cá (Thu mua cá)
- **Vị trí:** Đứng cạnh cân và sọt cá phía bên phải.
- **Chức năng:** Xem giỏ cá, bán lẻ từng con hoặc **Bán tất cả** để quy đổi thành Xu.

---

## 6. BẢNG DỮ LIỆU CÂN BẰNG (GAME DATA TABLES)

### 6.1. Cần câu & Độ bền (`RODS`)
> **Quy ước:** Mỗi lần quăng câu **thành công hoặc hụt đều trừ độ bền** (`-1` với cá thường/khá, `-2` với cá hiếm/VIP). Khi độ bền = `0`, không thể quăng câu cho tới khi sửa chữa tại Lão Ngư.

| ID | Tên cần | Giá mua | Độ bền tối đa | Cộng thời gian QTE | Bonus tỉ lệ cá hiếm | Chi phí sửa 1 điểm độ bền |
|---|---|---|---|---|---|---|
| `bamboo_old` | Cần tre | 0 Xu (mặc định) | 30 | +0.0s | +0% | 1 Xu |
| `bamboo_pro` | Cần trúc | 500 Xu | 60 | +1.2s | +5% | 2 Xu |
| `iron_rod` | Cần sắt | 1,500 Xu | 100 | +2.2s | +10% | 4 Xu |
| `carbon_rod` | Cần carbon | 3,500 Xu | 150 | +3.0s | +15% | 7 Xu |
| `vip_rod` | Cần VIP Hoàng Kim | 8,000 Xu | 220 | +4.0s | +22% | 12 Xu |

### 6.2. Mồi câu (`BAITS`)
| ID | Tên mồi | Giá gói (5 mồi) | Giảm thời gian chờ cá | Tăng tỉ lệ cá hiếm/VIP |
|---|---|---|---|---|
| `rice` | Mồi cơm | 0 Xu (miễn phí khi hết) | +0% (3–6s) | +0% |
| `worm` | Mồi trùn | 50 Xu | -15% | +10% |
| `shrimp` | Mồi tép | 150 Xu | -30% | +22% |
| `vip_bait` | Mồi VIP | 400 Xu | -45% | +38% |

### 6.3. Đồ ăn & Nước uống (`FOOD_ITEMS`)
| ID | Tên vật phẩm | Giá (Xu) | Hồi Thể lực | Hồi Độ no | Ghi chú |
|---|---|---|---|---|---|
| `water` | Nước lọc | 25 | +25 | +5 | Rẻ, giải khát nhanh |
| `bread` | Bánh mì | 40 | +10 | +35 | Phù hợp lúc đói |
| `milk_tea` | Trà sữa | 85 | +45 | +25 | Cân bằng cả 2 chỉ số |
| `combo_lunch` | Cơm hộp thập cẩm | 150 | +70 | +80 | Gần như hồi đầy |
| `energy_drink` | Nước tăng lực | 120 | +85 | +10 | Phù hợp săn cá VIP |

### 6.4. Danh sách Cá & Độ khó QTE (`FISH_DB`)
| ID | Tên cá | Phân loại | Số phím QTE | Thời gian QTE cơ bản | Cân nặng (kg) | Giá bán cơ bản (Xu) |
|---|---|---|---|---|---|---|
| `boot` | Giày cũ (Rác) | Rác | 3 | 4.5s | 0.5 – 1.2 | 5 |
| `ca_ro` | Cá rô đồng | Thường | 3 | 4.2s | 0.3 – 1.1 | 35 |
| `ca_chep` | Cá chép vàng | Thường | 4 | 4.8s | 0.8 – 2.5 | 60 |
| `ca_loc` | Cá lóc bông | Khá hiếm | 4 | 4.5s | 1.2 – 3.8 | 120 |
| `ca_tre` | Cá trê phi | Khá hiếm | 5 | 5.2s | 1.5 – 4.2 | 155 |
| `ca_map` | Cá mập con | Hiếm | 6 | 5.6s | 5.0 – 14.0 | 450 |
| `ca_rong` | Cá rồng huyết long | VIP | 7 | 6.0s | 3.5 – 9.5 | 1,100 |
| `ca_vang_vip` | Cá Koi Hoàng Kim | VIP | 8 | 6.4s | 4.0 – 11.0 | 1,800 |

---

## 7. CƠ CHẾ SINH TỒN: THỂ LỰC, ĐÓI & NGHỈ NGƠI

### 7.1. Tiêu hao chỉ số
- Mỗi lần **câu (thành công hoặc hụt)**:
  - **Thể lực (Stamina):** `-4` (cá thường/rác), `-6` (cá khá), `-9` (cá hiếm/VIP).
  - **Độ no (Hunger):** `-3` (mỗi lượt câu).
- Khi chỉ số giảm, giá trị tối thiểu là `0` (không âm).

### 7.2. Hình phạt khi Thể lực < 25% HOẶC Độ no < 25%
- Nhân vật chuyển sang biểu cảm **`TIRED_HUNGRY`** kèm icon bong bóng cảnh báo trên đầu.
- **Cơ chế phạt trực tiếp trong QTE (quan trọng):**
  - Mỗi khi người chơi bấm phím **`↑` (ArrowUp / W)** hoặc **`↓` (ArrowDown / S)** trong lúc minigame QTE, hệ thống sẽ áp dụng **input delay ngẫu nhiên từ `180ms – 320ms`** trước khi ghi nhận phím.
  - Phím trái/phải (`←` / `→`) vẫn phản hồi bình thường để tạo cảm giác *mệt tay/chóng mặt* đúng trọng tâm.
  - Hiển thị cảnh báo nhẹ trên thanh QTE: *"Bạn đang đói/mệt – thao tác lên/xuống bị chậm!"*.

### 7.3. Nghỉ ngơi miễn phí dưới bóng cây
- Người chơi có thể click vào **Gốc cây / Ghế đá** ven hồ (hoặc nút *Nghỉ dưới bóng cây*) khi đang ở trạng thái `IDLE`.
- Trong lúc nghỉ (`RESTING_TREE`), cứ mỗi **3 giây** sẽ hồi **`+2 Thể lực`** và **`+1 Độ no`** (dừng ngay khi bấm Quăng câu hoặc di chuyển).
- Thiết kế này đảm bảo người chơi không bao giờ bị "kẹt cứng" hết Xu mà không hồi được, nhưng tốc độ rất chậm để vẫn khuyến khích mua đồ ăn/nước từ Cô Bán Hàng Rong.

---

## 8. CẤU TRÚC LƯU TRỮ DỮ LIỆU (`localStorage`)

- **Key lưu trữ:** `avatar_fishing_mvp_save_v1`
- **Thời điểm tự động lưu:** Sau mỗi lượt câu xong, mua/sửa đồ, bán cá, ăn/uống, đổi hồ câu, đổi trang phục.
- **Schema JSON mẫu:**

```json
{
  "version": 1,
  "profile": {
    "name": "Bờm_9x",
    "gender": "male",
    "outfitId": "male_classic_green"
  },
  "currency": {
    "xu": 500
  },
  "stats": {
    "stamina": 100,
    "maxStamina": 100,
    "hunger": 100,
    "maxHunger": 100
  },
  "location": {
    "currentLakeId": "lake_eco",
    "unlockedLakes": ["lake_eco"]
  },
  "equipment": {
    "equippedRodId": "bamboo_old",
    "rods": {
      "bamboo_old": { "durability": 30, "maxDurability": 30 }
    },
    "selectedBaitId": "rice",
    "baits": {
      "rice": 10,
      "worm": 2,
      "shrimp": 0,
      "vip_bait": 0
    }
  },
  "basket": [
    {
      "id": "ca_ro",
      "name": "Cá rô đồng",
      "rarity": "common",
      "weight": 0.85,
      "value": 38
    }
  ],
  "records": {
    "totalCaught": 0,
    "totalMissed": 0,
    "heaviestFishKg": 0
  }
}
```

---

## 9. TIÊU CHÍ NGHIỆM THU MVP (ACCEPTANCE CRITERIA)

1. **Giao diện cố định:** Hiển thị sắc nét ở kích thước `960x580px`, không vỡ layout, không xuất hiện thanh cuộn ngoài ý muốn.
2. **Nhân vật & Biểu cảm:** Chuyển đổi được Nam/Nữ + 2–3 bộ đồ; hiển thị rõ biểu cảm ngáp, mệt/đói, giật mình `!`, vui khi trúng cá, buồn khi hụt.
3. **3 NPC hoạt động đúng vai trò:** Click vào Lão Ngư (cần/mồi/sửa độ bền), Cô Bán Hàng Rong (đồ ăn/nước), Thương Lái (bán cá) đều mở đúng giao diện và trừ/cộng Xu chính xác.
4. **2 Hồ câu:** Chuyển qua lại giữa Hồ Sinh Thái và Hồ Hoàng Hôn mượt mà, đổi background và áp dụng đúng bảng tỉ lệ cá.
5. **Độ bền & Hình phạt:** Câu hụt vẫn trừ mồi + độ bền + thể lực/đói; khi độ bền = `0` chặn quăng câu và hướng dẫn sửa; khi Thể lực hoặc Đói `< 25%`, phím `↑` / `↓` trong QTE có delay rõ rệt.
6. **Nghỉ dưới bóng cây:** Kích hoạt được trạng thái nghỉ, hồi chậm đúng tốc độ và tự hủy khi người chơi thao tác câu.
7. **Lưu dữ liệu:** F5 / tải lại trình duyệt vẫn giữ nguyên Xu, cần câu + độ bền, mồi, giỏ cá, chỉ số Thể lực/Đói và hồ đang chọn.