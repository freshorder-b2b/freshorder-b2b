/* =========================================================
   makeCore(mutations) – tạo bộ hàm nghiệp vụ.
   Bản chuẩn: makeCore({}). Các "đột biến" (mutant) dùng cho
   Mutation Testing được bật bằng cờ – mô phỏng Stryker.
   ========================================================= */
FO.makeCore = function (m = {}) {
  const err = (error) => ({ ok: false, error });

  /* Chuẩn hoá tiếng Việt để tìm kiếm không dấu (BUG-02) */
  function normalize(s) {
    let x = String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!m.noDStroke) x = x.replace(/đ/g, 'd').replace(/Đ/g, 'D');
    return x.toLowerCase().trim();
  }

  /* Kiểm tra số lượng đặt hàng kg (BUG-01, AT-03) – tối đa 500 kg/mặt hàng theo tải trọng xe lạnh */
  function parseQty(raw) {
    let s = String(raw ?? '').trim();
    if (!m.noComma) s = s.replace(',', '.');
    if (!s) return err('Vui lòng nhập số lượng');
    const re = m.anyDecimals ? /^\d+(\.\d+)?$/ : /^\d+(\.\d{1,3})?$/;
    if (!re.test(s)) return err('Số lượng không hợp lệ (chỉ nhận số dương, tối đa 3 chữ số thập phân)');
    const grams = Math.round(parseFloat(s) * 1000);
    if (grams <= 0) return err('Số lượng phải lớn hơn 0 kg');
    if (!m.noMin && grams < 100) return err('Đặt tối thiểu 0,1 kg');
    const over = m.maxInclusive ? grams >= 500000 : grams > 500000;
    if (over) return err('Vượt mức tối đa 500 kg cho một mặt hàng');
    return { ok: true, grams };
  }

  /* Kiểm tra tồn kho phía Kho NCC (0 – 100.000 kg = 100 tấn), tách riêng khỏi trần 500 kg của xe lạnh */
  function parseStock(raw) {
    let s = String(raw ?? '').trim().replace(/\s/g, '');
    if (!s) return err('Vui lòng nhập tồn kho');
    if (/^[1-9]\d{0,2}(\.\d{3})+(,\d{1,3})?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (!m.noComma) s = s.replace(',', '.');
    const re = m.anyDecimals ? /^\d+(\.\d+)?$/ : /^\d+(\.\d{1,3})?$/;
    if (!re.test(s)) return err('Tồn kho không hợp lệ (chỉ nhận số không âm, tối đa 3 chữ số thập phân)');
    const grams = Math.round(parseFloat(s) * 1000);
    if (grams < 0) return err('Tồn kho không được âm');
    if (grams > 100000000) return err('Tồn kho vượt mức tối đa 100.000 kg (100 tấn)');
    return { ok: true, grams };
  }

  /* Kiểm tra đơn giá sỉ (BUG-03: "25.500" phải hiểu là 25500 đ) */
  function parsePrice(raw) {
    let s = String(raw ?? '').trim().replace(/\s/g, '').replace(/(đ|vnd|vnđ)$/i, '');
    let v;
    if (m.stripNonDigits) {
      v = parseInt(s.replace(/\D/g, ''), 10);
      if (isNaN(v)) return err('Đơn giá không hợp lệ');
    } else {
      if (!(/^\d{1,3}([.,]\d{3})+$/.test(s) || /^\d+$/.test(s)))
        return err('Đơn giá không hợp lệ. Ví dụ đúng: 25.500 hoặc 25500');
      v = parseInt(s.replace(/[.,]/g, ''), 10);
    }
    if (!m.noPriceMin && v < 1000) return err('Đơn giá tối thiểu 1.000 đ/kg');
    if (v > 10000000) return err('Đơn giá vượt 10.000.000 đ/kg');
    return { ok: true, price: v };
  }

  /* Thành tiền = gram × đơn giá/kg ÷ 1000, làm tròn đến đồng */
  function lineTotal(grams, pricePerKg) {
    const raw = (grams * pricePerKg) / 1000;
    if (m.noRound) return raw;
    return m.floorRound ? Math.floor(raw) : Math.round(raw);
  }

  return { normalize, parseQty, parseStock, parsePrice, lineTotal };
};
FO.core = FO.makeCore({});
