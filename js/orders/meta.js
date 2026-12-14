/* =========================================================
   FreshOrder – ORDER STATUS META (Frontend Dev 2: Nguyễn Thành Đạt)
   Nhãn 5 trạng thái đơn, hình thức thanh toán & thanh tiến trình 4 bước
   ========================================================= */
(function () {
  const stCls = (s) => ({ 'Chờ duyệt': 'st-wait', 'Đã xác nhận': 'st-ok', 'Đang giao': 'st-ship', 'Đã giao': 'st-done', 'Đã hủy': 'st-cancel' }[s] || 'st-done');
  const payLabel = (o) => (o.payment === 'Công nợ' ? 'Công nợ' : o.payment === 'COD' ? 'Tiền mặt (COD)' : 'VietQR');
  const paidTag = (o) => (o.status === 'Đã hủy' ? '' : o.paid ? '<span class="tag green">Đã thanh toán</span>' : '<span class="tag amber">Chưa thanh toán</span>');
  const steps = (o) => {
    if (o.status === 'Đã hủy') return `<div class="flow cancel">Đã hủy bởi ${FO.esc(o.cancelledBy || '')}: ${FO.esc(o.cancelReason || '')}. Tồn kho đã được hoàn lại.</div>`;
    const idx = FO.STATUSES.indexOf(o.status);
    return `<ol class="flow">${FO.STATUSES.slice(0, 4).map((t, i) => `<li class="${i < idx ? 'done' : i === idx ? 'now' : ''}">${t}</li>`).join('')}</ol>`;
  };
  FO.orderMeta = { stCls, payLabel, paidTag, steps };
})();
