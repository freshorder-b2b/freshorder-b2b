/* =========================================================
   Dữ liệu mẫu – khớp với tài liệu QLCL của nhóm
   ========================================================= */
FO.SEED = function () {
  const now = Date.now();
  const day = 86400000;
  return {
    seq: 1004,
    settings: { supplier: 'Kho FreshOrder', open: '22:00', close: '02:00', depart: '03:00', deliver: '06:00' },
    logs: [],
    products: [
      { id: 'p1', name: 'Cải ngọt', cat: 'Rau lá', origin: 'Củ Chi · VietGAP', color: '#4f9a3c', price: 25000, stock: 120000 },
      { id: 'p2', name: 'Cà chua', cat: 'Củ quả', origin: 'Lâm Đồng · VietGAP', color: '#e0463a', price: 22000, stock: 100000 },
      { id: 'p3', name: 'Xà lách Romaine', cat: 'Rau lá', origin: 'Mộc Châu · VietGAP', color: '#7cb342', price: 38000, stock: 60000 },
      { id: 'p4', name: 'Cà rốt', cat: 'Củ quả', origin: 'Hải Dương · VietGAP', color: '#f08a24', price: 18000, stock: 150000 },
      { id: 'p5', name: 'Khoai tây', cat: 'Củ quả', origin: 'Lâm Đồng · VietGAP', color: '#c9a25e', price: 24000, stock: 200000 },
      { id: 'p6', name: 'Bông cải xanh', cat: 'Rau lá', origin: 'Mộc Châu · VietGAP', color: '#2f7d3b', price: 45000, stock: 40000 },
      { id: 'p7', name: 'Hành tây', cat: 'Củ quả', origin: 'Ninh Thuận · VietGAP', color: '#b98aa8', price: 16000, stock: 180000 },
      { id: 'p8', name: 'Ớt chuông đỏ', cat: 'Củ quả', origin: 'Lâm Đồng · VietGAP', color: '#c8352a', price: 65000, stock: 30000 },
      { id: 'p9', name: 'Nấm đùi gà', cat: 'Nấm', origin: 'Củ Chi · VietGAP', color: '#a68a64', price: 70000, stock: 25000 },
      { id: 'p10', name: 'Dâu tây', cat: 'Trái cây', origin: 'Mộc Châu · VietGAP', color: '#e0364f', price: 180000, stock: 15000 },
      { id: 'p11', name: 'Đậu que', cat: 'Củ quả', origin: 'Đồng Nai · VietGAP', color: '#5f9e4a', price: 30000, stock: 50000 },
      { id: 'p12', name: 'Rau muống', cat: 'Rau lá', origin: 'Hóc Môn · VietGAP', color: '#3f8f5a', price: 15000, stock: 90000 },
      { id: 'p13', name: 'Cải bó xôi', cat: 'Rau lá', origin: 'Đà Lạt · VietGAP', color: '#2b6f47', price: 32000, stock: 80000 },
      { id: 'p14', name: 'Nấm kim châm tươi', cat: 'Nấm', origin: 'Củ Chi · VietGAP', color: '#c2a878', price: 55000, stock: 45000 },
      { id: 'p15', name: 'Ức gà phi lê tươi', cat: 'Thực phẩm sơ chế', origin: 'Đồng Nai · HACCP', color: '#d98a6c', price: 92000, stock: 60000 },
    ],
    users: [
      { username: 'nhahang_a', password: 'Fresh@2026', role: 'restaurant', restaurantId: 'r1', name: 'Nhà hàng Hương Quê' },
      { username: 'nhahang_b', password: 'Fresh@2026', role: 'restaurant', restaurantId: 'r2', name: 'Nhà hàng Bếp Sài Gòn' },
      { username: 'kho_ncc', password: 'Kho@2026', role: 'admin', restaurantId: null, name: 'Thủ kho nhà cung cấp' },
    ],
    restaurants: { r1: 'Nhà hàng Hương Quê', r2: 'Nhà hàng Bếp Sài Gòn' },
    orders: [
      {
        id: 'FO-1002', slot: '05:00–06:00', deliveryDate: FO.dateKey(now - 1 * day + day), restaurantId: 'r1', status: 'Đã giao', payment: 'Công nợ', paid: false,
        createdAt: new Date(now - day).toISOString(), truck: 'Xe 51C-123.45, tuyến Quận 1',
        items: [
          { productId: 'p1', name: 'Cải ngọt', grams: 10000, price: 24000 },
          { productId: 'p2', name: 'Cà chua', grams: 12000, price: 21000 },
          { productId: 'p4', name: 'Cà rốt', grams: 8000, price: 18000 },
          { productId: 'p5', name: 'Khoai tây', grams: 10000, price: 23000 },
          { productId: 'p7', name: 'Hành tây', grams: 5000, price: 16000 },
        ],
      },
      {
        id: 'FO-1003', slot: '05:00–06:00', deliveryDate: FO.dateKey(now - 2 * day + day), restaurantId: 'r2', status: 'Đã giao', payment: 'Công nợ', paid: false,
        createdAt: new Date(now - 2 * day).toISOString(), truck: 'Xe 51D-678.90, tuyến Quận 3',
        items: [
          { productId: 'p3', name: 'Xà lách Romaine', grams: 6000, price: 38000 },
          { productId: 'p6', name: 'Bông cải xanh', grams: 4000, price: 45000 },
        ],
      },
      {
        id: 'FO-1004', slot: '05:00–06:00', deliveryDate: FO.dateKey(now - 4 * day + day), restaurantId: 'r2', status: 'Đã giao', payment: 'Công nợ', paid: false,
        createdAt: new Date(now - 4 * day).toISOString(), truck: 'Xe 51D-678.90, tuyến Quận 3',
        items: [
          { productId: 'p9', name: 'Nấm đùi gà', grams: 3000, price: 70000 },
          { productId: 'p12', name: 'Rau muống', grams: 10000, price: 15000 },
        ],
      },
    ],
    idem: {},
    perf: [],
    alerts: [],
  };
};

FO.orderTotal = (o) => o.items.reduce((s, it) => s + FO.core.lineTotal(it.grams, it.price), 0);
FO.orderGrams = (o) => o.items.reduce((s, it) => s + it.grams, 0);

/* Khung giờ giao hàng cố định (đúng quy định trong báo cáo: 04h00–07h00) */
/* Giao 24/24 theo khung 1 giờ (thêm khung cao điểm sáng sớm 05:30–06:30), trừ giờ nghỉ trưa 11:00–13:00 */
FO.LUNCH = [11, 12];
FO.SLOTS = Array.from({ length: 24 }, (_, h) => h)
  .filter((h) => !FO.LUNCH.includes(h))
  .flatMap((h) => {
    const base = `${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00`;
    return h === 5 ? [base, '05:30–06:30'] : [base];
  });
FO.TRUCK_LIMIT_GRAMS = 500000;
FO.SLOT_GROUPS = [
  ['Sáng sớm (00:00–06:00)', (h) => h < 6],
  ['Buổi sáng (06:00–11:00)', (h) => h >= 6 && h < 11],
  ['Buổi chiều (13:00–18:00)', (h) => h >= 13 && h < 18],
  ['Buổi tối (18:00–24:00)', (h) => h >= 18],
];
FO.minDeliveryDate = () => {
  const d = new Date();
  return d.getHours() < 3 ? FO.dateKey(d) : FO.dateKey(d.getTime() + 86400000);
};
/* 5 trạng thái đơn hàng theo máy trạng thái */
FO.STATUSES = ['Chờ duyệt', 'Đã xác nhận', 'Đang giao', 'Đã giao', 'Đã hủy'];
FO.isPaid = (o) => !!o.paid;
