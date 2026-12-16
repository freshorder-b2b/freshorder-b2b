/* =========================================================
   FreshOrder – CHECKOUT MODAL (Frontend Dev 2: Nguyễn Thành Đạt)
   Chọn ngày giao (hỗ trợ ca đêm 00:00-02:59), 22 khung giờ,
   VietQR / COD / Công nợ và khóa chống bấm đúp (idemKey)
   ========================================================= */
(function () {
  const { $, $$ } = FO.ui;

  FO.openCheckout = function () {
    const lines = FO.ui.cartLines();
    const total = lines.reduce((s, l) => s + l.total, 0);
    const idemKey = FO.uuid();
    let payment = 'VietQR';
    let slot = '05:00–06:00';
    const startOff = new Date().getHours() < 3 ? 0 : 1;
    const todayKey = FO.dateKey(Date.now());
    const tomKey = FO.dateKey(Date.now() + 86400000);
    const days = [0, 1, 2].map((n) => FO.dateKey(Date.now() + (startOff + n) * 86400000));
    FO.modal(
      `<h3>Xác nhận đơn hàng</h3>
      <div class="kv">${lines.map((l) => `<span>${FO.esc(l.p.name)}, ${FO.fmtKg(l.grams)}</span><b>${l.total.toLocaleString('vi-VN')} đ</b>`).join('')}
      <span class="total">Tổng thanh toán</span><b class="total">${FO.fmtVND(total)}</b></div>
      <div class="ck-row"><label class="ck-label" for="ck-date">Ngày giao</label>
        <select class="field" id="ck-date">${days.map((d) => `<option value="${d}">${FO.fmtDate(d)}${d === todayKey ? ' (sáng hôm nay)' : d === tomKey ? ' (ngày mai)' : ''}</option>`).join('')}</select></div>
      <div class="ck-row"><label class="ck-label" for="ck-slot">Giờ giao</label>
        <select class="field" id="ck-slot">${FO.SLOT_GROUPS.map(([g, f]) => `<optgroup label="${g}">${FO.SLOTS.filter((t) => f(+t.slice(0, 2))).map((t) => `<option value="${t}" ${t === slot ? 'selected' : ''}>${t}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <p class="muted small" style="margin-top:-8px">Giao cả ngày theo khung 1 giờ (gồm khung sáng sớm 05:30–06:30), nghỉ trưa 11:00–13:00.</p>
      <div class="ck-label">Thanh toán</div>
      <div class="pay-opts pay3" role="radiogroup" aria-label="Hình thức thanh toán">
        <button type="button" class="pay-opt active" data-pay="VietQR" role="radio" aria-checked="true"><b>Chuyển khoản VietQR</b><span class="muted small">Mã QR riêng cho đơn</span></button>
        <button type="button" class="pay-opt" data-pay="COD" role="radio" aria-checked="false"><b>Tiền mặt (COD)</b><span class="muted small">Trả tài xế khi nhận</span></button>
        <button type="button" class="pay-opt" data-pay="Công nợ" role="radio" aria-checked="false"><b>Ghi công nợ</b><span class="muted small">Cuối chu kỳ 7 ngày</span></button>
      </div>
      <div class="row"><span class="spacer"></span><button class="btn" id="ck-cancel">Quay lại</button><button class="btn primary" id="ck-ok">Đặt hàng</button></div>`,
      (m) => {
        $$('[data-pay]', m).forEach((o) =>
          o.addEventListener('click', () => {
            payment = o.dataset.pay;
            $$('[data-pay]', m).forEach((x) => { x.classList.toggle('active', x === o); x.setAttribute('aria-checked', x === o); });
          })
        );
        $('#ck-slot', m).addEventListener('change', (e) => (slot = e.target.value));
        $('#ck-cancel', m).addEventListener('click', FO.closeModal);
        $('#ck-ok', m).focus();
        $('#ck-ok', m).addEventListener('click', async () => {
          const b = $('#ck-ok', m);
          if (b.disabled) return;
          b.disabled = true;
          $('.modal-bg').dataset.lock = 1;
          b.innerHTML = '<span class="spinner"></span> Đang đặt hàng';
          const session = FO.session();
          const res = await FO.api().placeOrder(session, {
            items: FO.ui.getCart().map((c) => ({ productId: c.productId, grams: c.grams })),
            idemKey,
            payment,
            slot,
            deliveryDate: $('#ck-date', m).value,
          });
          if (res.status === 201 || res.status === 200) {
            FO.ui.setCart([]);
            FO.showOrderDone(res.order);
            FO.alert('ok', `Đơn mới ${res.order.id}`, `${session.name} đặt ${res.order.items.length} món, ${FO.fmtVND(FO.orderTotal(res.order))}. Đang chờ kho duyệt.`);
          } else {
            FO.closeModal();
            FO.toast(res.error, 'err');
            FO.alert('warn', 'Chưa đặt được hàng', res.error);
          }
        });
      }
    );
  };
})();
