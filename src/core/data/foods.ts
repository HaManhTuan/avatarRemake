/** Bảng đồ ăn (GDD 6.3). `hunger` là độ no được cộng thêm. */
export const FOODS = [
  { id: 'water', name: 'Nước lọc', price: 25, stamina: 25, hunger: 5 },
  { id: 'bread', name: 'Bánh mì', price: 40, stamina: 10, hunger: 35 },
  { id: 'milk_tea', name: 'Trà sữa', price: 85, stamina: 45, hunger: 25 },
  { id: 'combo_lunch', name: 'Cơm hộp thập cẩm', price: 150, stamina: 70, hunger: 80 },
  { id: 'energy_drink', name: 'Nước tăng lực', price: 120, stamina: 85, hunger: 10 },
] as const;
export type Food = (typeof FOODS)[number];
export type FoodId = Food['id'];
