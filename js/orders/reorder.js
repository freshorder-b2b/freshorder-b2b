/* =========================================================
   FreshOrder – 1-CLICK REORDER (Frontend Dev 2: Nguyễn Thành Đạt)
   Nạp đơn cũ theo giá mới nhất, loại món hết hàng & giảm món thiếu tồn (AT-04)
   ========================================================= */
(function () {
  FO.applyReorder = function (r, label) {
    if (!r.items || !r.items.length) {
      FO.toast(`Không thể đặt lại ${label}: toàn bộ mặt hàng đã hết hàng hoặc ngừng bán.`, 'err');
      if (r.skipped && r.skipped.length) FO.alert('warn', `Đặt lại ${label}: không có món khả dụng`, r.skipped.join('; '));
      return false;
    }
    FO.ui.setCart(r.items.map((i) => ({ productId: i.productId, grams: i.grams })));
    const changed = r.items.filter((i) => i.oldPrice && i.oldPrice !== i.price).length;
    FO.toast(`Đã nạp ${r.items.length} món của ${label} theo giá hôm nay${changed ? `, ${changed} món đổi giá` : ''}`, 'ok');
    if (r.skipped && r.skipped.length) {
      FO.alert('warn', `Đặt lại ${label}: có món không nạp đủ`, r.skipped.join('; '));
      FO.toast('Không nạp đủ: ' + r.skipped.join('; '), 'err');
    }
    return true;
  };
})();
