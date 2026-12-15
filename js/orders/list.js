/* =========================================================
   FreshOrder – MY ORDERS PAGE (Frontend Dev 2: Nguyễn Thành Đạt)
   Danh sách đơn cách ly RLS, công nợ 7 ngày, mở lại QR & đặt lại 1 chạm
   ========================================================= */
(function () {
  const { $$ } = FO.ui;

  FO.renderOrders = async function (view) {
    const session = FO.session();
    const api = FO.api();
    const { stCls, payLabel, paidTag, steps } = FO.orderMeta;
    const head = `<div class="page-head"><div><h2>Đơn của tôi</h2><p>Chỉ hiện đơn của <b>${FO.esc(session.name)}</b>. Nhà hàng khác không xem được các đơn này.</p></div></div>`;
    view.innerHTML = head + '<p class="muted">Đang tải đơn hàng…</p>';
    const [{ data }, debt] = await Promise.all([api.listOrders(session), api.debtReport(session, session.restaurantId)]);
    if (FO.ui.route() !== 'orders') return;
    view.innerHTML = `${head}
      <div class="kpis">
        <div class="kpi"><div class="k-label">Số đơn</div><div class="k-val">${data.length}</div></div>
        <div class="kpi"><div class="k-label">Công nợ 7 ngày</div><div class="k-val">${FO.fmtVND(debt.total)}</div><div class="k-sub">${debt.orders.length} đơn chưa thanh toán</div></div>
        <div class="kpi"><div class="k-label">Tổng khối lượng đã đặt</div><div class="k-val">${FO.fmtKg(data.filter((o) => o.status !== 'Đã hủy').reduce((s, o) => s + FO.orderGrams(o), 0))}</div></div>
      </div>
      <div class="orders-list">${
        data.length
          ? data
              .map(
                (o) => `<div class="card order-card">
          <div class="row"><span class="oid">${o.id}</span><span class="status ${stCls(o.status)}">${o.status}</span>
          <span class="muted small">Đặt ${FO.fmtTime(o.createdAt)}. Giao ${FO.fmtDate(o.deliveryDate)}, ${o.slot}. ${payLabel(o)}</span> ${paidTag(o)}
          <span class="spacer"></span><span class="amount">${FO.fmtVND(FO.orderTotal(o))}</span>
          ${o.payment === 'VietQR' && !o.paid && o.status !== 'Đã hủy' ? `<button class="btn sm" data-showqr="${o.id}">Xem mã QR</button>` : ''}
          ${o.status === 'Chờ duyệt' ? `<button class="btn danger sm" data-cancel="${o.id}">Hủy đơn</button>` : ''}
          <button class="btn sm" data-reorder="${o.id}">Đặt lại đơn này</button></div>
          ${steps(o)}
          <div class="order-items">${o.items.map((i) => `<span>${FO.esc(i.name)} <b>${FO.fmtKg(i.grams)}</b></span>`).join('')}</div>
          ${o.truck ? `<div class="truck-tag">Giao bằng ${FO.esc(o.truck)}</div>` : ''}
        </div>`
              )
              .join('')
          : '<div class="card empty">Bạn chưa có đơn nào. Vào Đặt hàng để tạo đơn đầu tiên.</div>'
      }</div>`;
    $$('[data-showqr]', view).forEach((b) =>
      b.addEventListener('click', () => {
        const o = data.find((x) => x.id === b.dataset.showqr);
        if (o) FO.showOrderDone(o);
      })
    );
    $$('[data-reorder]', view).forEach((b) =>
      b.addEventListener('click', async () => {
        b.disabled = true; b.innerHTML = '<span class="spinner"></span> Đang nạp';
        const r = await api.reorder(session, b.dataset.reorder);
        if (r.status !== 200) { FO.toast(r.error, 'err'); b.disabled = false; b.textContent = 'Đặt lại đơn này'; return; }
        const ok = FO.applyReorder(r, b.dataset.reorder);
        if (!ok) { b.disabled = false; b.textContent = 'Đặt lại đơn này'; return; }
        location.hash = '#shop';
      })
    );
    $$('[data-cancel]', view).forEach((b) =>
      b.addEventListener('click', () => FO.confirmCancel(b.dataset.cancel, false))
    );
  };
})();
