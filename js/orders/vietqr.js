/* Chuỗi nội dung VietQR mô phỏng */
FO.vietQrPayload = (order) =>
  `VIETQR|MBBANK|0123456789|FRESHORDER|${FO.orderTotal(order)}|${order.id.replace('-', '')}`;

/* Vẽ mã QR MÔ PHỎNG (không phải QR chuẩn, chỉ để minh hoạ giao diện) */
FO.fakeQrSvg = function (text, size = 200) {
  const n = 29;
  let h = 2166136261;
  for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const cell = size / n;
  let rects = '';
  const finder = (x, y) =>
    `<rect x="${x * cell}" y="${y * cell}" width="${7 * cell}" height="${7 * cell}" fill="#111"/>` +
    `<rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${5 * cell}" height="${5 * cell}" fill="#fff"/>` +
    `<rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${3 * cell}" height="${3 * cell}" fill="#111"/>`;
  const inFinder = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (!inFinder(x, y) && rnd() > 0.52)
        rects += `<rect x="${x * cell}" y="${y * cell}" width="${cell + 0.3}" height="${cell + 0.3}" fill="#111"/>`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" fill="#fff"/>${rects}${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
};

/* Hộp thoại Hoàn tất đơn & hiển thị mã VietQR (AT-05) */
FO.showOrderDone = function (o) {
  const total = FO.orderTotal(o);
  const qr = o.payment === 'VietQR';
  FO.modal(
    `<h3>Đã đặt đơn ${o.id}</h3>
    ${
      qr
        ? `<div class="qr-box">${FO.fakeQrSvg(FO.vietQrPayload(o), 160)}<div class="kv">
        <span>Ngân hàng</span><b>MB Bank</b><span>Số tài khoản</span><b>0123 456 789</b><span>Chủ tài khoản</span><b>FRESHORDER</b>
        <span>Số tiền</span><b>${FO.fmtVND(total)}</b><span>Nội dung</span><b>${o.id.replace('-', '')}</b></div></div>
        <p class="muted small">Mã QR minh hoạ, chưa kết nối cổng thanh toán ngân hàng. Hiển thị mã chưa có nghĩa là đã trả tiền.</p>`
        : o.payment === 'COD'
        ? `<div class="verdict good">Thanh toán tiền mặt ${FO.fmtVND(total)} cho tài xế khi nhận hàng.</div>`
        : `<div class="verdict good">Đã ghi ${FO.fmtVND(total)} vào công nợ chu kỳ 7 ngày.</div>`
    }
    <div class="kv"><span>Giao hàng</span><b>${FO.fmtDate(o.deliveryDate)}, ${o.slot}</b><span>Thanh toán</span><b>Chưa thanh toán (kho xác nhận khi nhận tiền)</b></div>
    <div class="row"><span class="status st-wait">Chờ kho duyệt</span><span class="spacer"></span>
    <button class="btn" onclick="FO.closeModal();location.hash='#orders'">Xem đơn của tôi</button><button class="btn primary" onclick="FO.closeModal()">Đặt tiếp</button></div>`
  );
};
