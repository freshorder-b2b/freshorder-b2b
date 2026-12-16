/* =========================================================
   FreshOrder – ADMIN WAREHOUSE MODULE (Admin & QA: Trịnh Minh Đạt)
   Duyệt đơn, xuất kho, phiếu xuất kho A4, mặt hàng & giá sỉ,
   nhật ký kho (ORDER_LOCK/CANCEL_REFUND), công nợ 7 ngày & CSV
   ========================================================= */
(function () {
  const { $, $$, look, stockClass, stockHtml } = FO.ui;

  let adminTab = 'orders';
  let adminDate = '';

  FO.resetAdminFilters = function () {
    adminDate = '';
  };

  /* Phiếu xuất kho in khổ A4 kèm mã QR đơn hàng chuẩn hóa */
  FO.printPicking = function (dateKey) {
    const s = FO.db().state;
    const rows = s.orders.filter((o) => (o.status === 'Đã xác nhận' || o.status === 'Đang giao') && (!dateKey || o.deliveryDate === dateKey));
    const sum = {};
    rows.forEach((o) => o.items.forEach((it) => (sum[it.name] = (sum[it.name] || 0) + it.grams)));
    const totalBatchGrams = rows.reduce((acc, o) => acc + FO.orderGrams(o), 0);
    const qrFor = (code) => (typeof FO.fakeQrSvg === 'function' ? FO.fakeQrSvg(`FRESHORDER|PICK|${code}`, 64) : '');
    FO.modal(
      `<div class="print-area"><div class="pick-head"><div><h3>Phiếu xuất kho ${dateKey ? FO.fmtDate(dateKey) : '(tất cả ngày)'}</h3>
      <p class="muted small">${FO.esc(s.settings.supplier)}. Xe xuất kho ${FO.esc(s.settings.depart)}. ${rows.length} đơn đã xác nhận · Tổng tải ${FO.fmtKg(totalBatchGrams)}.</p></div>
      ${rows.length ? `<div class="pick-qr" title="Mã QR lô xuất kho">${qrFor((dateKey || 'ALL') + '|' + rows.map((o) => o.id).join(','))}</div>` : ''}</div>
      ${
        rows.length
          ? `<table class="tbl"><thead><tr><th>Mặt hàng</th><th class="r">Tổng cần soạn</th></tr></thead><tbody>${Object.entries(sum)
              .map(([n, g]) => `<tr><td>${FO.esc(n)}</td><td class="r num">${FO.fmtKg(g)}</td></tr>`)
              .join('')}</tbody></table>
      ${rows
        .map(
          (o) => `<div class="pick pick-row"><div class="pick-info"><b>${o.id}</b> · ${FO.esc(s.restaurants[o.restaurantId])} · ${FO.esc(o.slot)}${o.truck ? ` · ${FO.esc(o.truck)}` : ''}<div class="muted small">${o.items
            .map((i) => `${FO.esc(i.name)} ${FO.fmtKg(i.grams)}`)
            .join('; ')}</div></div><div class="pick-qr" title="Mã QR đơn ${o.id}">${qrFor(o.id)}</div></div>`
        )
        .join('')}`
          : '<p class="muted">Chưa có đơn đã xác nhận cho ngày này. Duyệt đơn trước rồi in phiếu.</p>'
      }</div>
      <div class="row no-print"><span class="spacer"></span><button class="btn" id="pk-close">Đóng</button><button class="btn primary" id="pk-print">In phiếu A4</button></div>`,
      (m) => {
        $('#pk-close', m).addEventListener('click', FO.closeModal);
        $('#pk-print', m).addEventListener('click', () => {
          try { window.print(); } catch (e) { FO.toast('Trình duyệt chặn lệnh in, dùng Ctrl+P', 'err'); }
        });
      }
    );
  };

  /* Xuất bản sao lưu dữ liệu (Snapshot JSON) phục vụ NFR-03 */
  FO.exportSnapshot = function () {
    const snap = {
      exportedAt: new Date().toISOString(),
      app: 'FreshOrder B2B',
      version: '1.0.0',
      state: FO.db().state,
    };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `freshorder-snapshot-${FO.dateKey(Date.now())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    FO.toast(`Đã xuất bản sao lưu JSON (${snap.state.products.length} SP, ${snap.state.orders.length} đơn)`, 'ok');
  };

  /* Xuất nhật ký kiểm thử: đơn hàng + nhật ký tồn kho ra file CSV (UTF-8 BOM) */
  FO.exportCsv = function () {
    const s = FO.db().state;
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = ['loai,thoi_gian,ma_don,nha_hang,mat_hang,thay_doi_kg,ton_sau_kg,ly_do,trang_thai,thanh_toan,da_thanh_toan,tong_tien,ngay_giao,khung_gio,nguoi_thuc_hien'];
    s.orders.slice().reverse().forEach((o) =>
      lines.push(['DON', o.createdAt, o.id, s.restaurants[o.restaurantId], '', '', '', o.cancelReason || '', o.status, o.payment, o.paid ? 'co' : 'khong', FO.orderTotal(o), o.deliveryDate, o.slot, ''].map(q).join(','))
    );
    s.logs.slice().reverse().forEach((l) =>
      lines.push(['KHO', l.at, l.orderId || '', '', l.name, (l.change / 1000).toFixed(3), (l.after / 1000).toFixed(3), l.reason, '', '', '', '', '', '', l.by].map(q).join(','))
    );
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `freshorder-nhat-ky-${FO.dateKey(Date.now())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    FO.toast(`Đã xuất ${lines.length - 1} dòng nhật ký`, 'ok');
  };
})();
