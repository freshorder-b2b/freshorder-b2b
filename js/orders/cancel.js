/* =========================================================
   FreshOrder – CANCEL & REFUND MODAL (Frontend Dev 2: Nguyễn Thành Đạt)
   Hủy / từ chối đơn kèm hoàn tồn kho nguyên tử (AT-07)
   ========================================================= */
(function () {
  const { $ } = FO.ui;

  FO.confirmCancel = function (id, asAdmin) {
    const o = FO.db().state.orders.find((x) => x.id === id);
    if (!o) return;
    FO.modal(
      `<h3>${asAdmin ? 'Từ chối' : 'Hủy'} đơn ${o.id}?</h3>
      <p class="muted">Toàn bộ ${FO.fmtKg(FO.orderGrams(o))} của đơn sẽ được hoàn lại vào tồn kho và ghi vào nhật ký kho.</p>
      <label class="ck-label" for="cc-reason">Lý do ${asAdmin ? '(bắt buộc)' : '(không bắt buộc)'}</label>
      <input class="field" id="cc-reason" style="width:100%;text-align:left" placeholder="${asAdmin ? 'Ví dụ: Kho hết cà chua loại 1' : 'Ví dụ: Đặt nhầm số lượng'}"/>
      <div class="field-err" id="cc-err" role="alert"></div>
      <div class="row"><span class="spacer"></span><button class="btn" id="cc-no">Giữ đơn</button><button class="btn danger" id="cc-yes">${asAdmin ? 'Từ chối đơn' : 'Hủy đơn'}</button></div>`,
      (m) => {
        $('#cc-no', m).addEventListener('click', FO.closeModal);
        $('#cc-reason', m).focus();
        $('#cc-yes', m).addEventListener('click', async () => {
          const b = $('#cc-yes', m);
          if (b.disabled) return;
          b.disabled = true; b.innerHTML = '<span class="spinner"></span>';
          const r = await FO.api().cancelOrder(FO.session(), id, $('#cc-reason', m).value);
          if (r.status !== 200) {
            $('#cc-err', m).textContent = r.error;
            b.disabled = false;
            b.textContent = asAdmin ? 'Từ chối đơn' : 'Hủy đơn';
            return;
          }
          FO.closeModal();
          FO.toast(`Đã hủy ${id}, hoàn ${FO.fmtKg(FO.orderGrams(r.order))} vào kho`, 'ok');
          FO.alert('warn', `Đơn ${id} đã hủy`, `${r.order.cancelledBy}: ${r.order.cancelReason}. Tồn kho đã hoàn lại.`);
        });
      }
    );
  };
})();
