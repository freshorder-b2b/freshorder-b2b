/* =========================================================
   FreshOrder – ADMIN CONSOLE (Admin & QA: Trịnh Minh Đạt)
   5 tab Kho NCC: Đơn ca này, Mặt hàng & giá sỉ, Nhật ký, Công nợ, Cài đặt
   ========================================================= */
(function () {
  const { $, $$, look, stockClass, stockHtml } = FO.ui;
  let adminTab = 'orders';
  let adminDate = '';
  FO.resetAdminFilters = function () { adminDate = ''; };

  /* Trang Kho nhà cung cấp */
  FO.renderAdmin = async function (view) {
    const db = FO.db();
    const api = FO.api();
    const session = FO.session();
    const s = db.state;
    const { stCls, payLabel, paidTag } = FO.orderMeta;
    const tabs = [
      ['orders', 'Đơn ca này'],
      ['stock', 'Mặt hàng và giá sỉ'],
      ['logs', 'Nhật ký kho'],
      ['debt', 'Công nợ'],
      ['settings', 'Cài đặt'],
    ];
    const waiting = s.orders.filter((o) => o.status === 'Chờ duyệt').length;
    let body = '';

    if (adminTab === 'orders') {
      const dates = [...new Set(s.orders.map((o) => o.deliveryDate))].sort();
      if (adminDate && !dates.includes(adminDate)) adminDate = '';
      const list = s.orders.filter((o) => !adminDate || o.deliveryDate === adminDate);
      const act = (o) =>
        o.status === 'Chờ duyệt'
          ? `<button class="btn primary sm" data-approve="${o.id}">Duyệt đơn</button><button class="btn danger sm" data-reject="${o.id}">Từ chối</button>`
          : o.status === 'Đã xác nhận'
          ? `<button class="btn sm" data-ship="${o.id}">Xuất kho, giao đi</button><button class="btn danger sm" data-reject="${o.id}">Hủy</button>`
          : o.status === 'Đang giao'
          ? `<button class="btn sm" data-deliver="${o.id}">Báo đã giao</button>`
          : '';
      body = `<div class="row admin-tools"><label class="ck-label" for="ad-date">Ngày giao</label>
        <select class="field" id="ad-date"><option value="">Tất cả ngày</option>${dates.map((d) => `<option value="${d}" ${d === adminDate ? 'selected' : ''}>${FO.fmtDate(d)}</option>`).join('')}</select>
        <span class="muted small">${list.length} đơn</span><span class="spacer"></span><button class="btn sm" id="ad-print">In phiếu xuất kho</button></div>
        <div class="howto"><b>Cách xử lý một đơn:</b><span>1. Duyệt đơn</span><i>→</i><span>2. Xuất kho, giao đi</span><i>→</i><span>3. Báo đã giao</span><i>→</i><span>4. Xác nhận đã thu tiền</span></div>
        <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Mã đơn</th><th>Nhà hàng</th><th>Giao</th><th class="r">Khối lượng</th><th class="r">Thành tiền</th><th>Thanh toán</th><th>Trạng thái</th><th></th></tr></thead><tbody>
        ${
          list
            .map(
              (o) => `<tr><td class="num" style="font-weight:700;font-size:17px">${o.id}<div class="muted small" style="font-weight:500">Đặt ${FO.fmtTime(o.createdAt)}</div></td><td>${FO.esc(s.restaurants[o.restaurantId])}${(() => {
                const u = s.users.find((x) => x.restaurantId === o.restaurantId);
                return u && u.address ? `<div class="muted small">${FO.esc(u.address)}, ${FO.esc(u.phone)}</div>` : '';
              })()}</td><td>${FO.fmtDate(o.deliveryDate)}<div class="muted small">${o.slot}</div></td>
          <td class="r num">${FO.fmtKg(FO.orderGrams(o))}</td><td class="r num" style="font-size:17px;font-weight:600">${FO.fmtVND(FO.orderTotal(o))}</td>
          <td>${payLabel(o)}<div>${paidTag(o)}</div>${o.status !== 'Đã hủy' && !o.paid ? `<button class="btn sm" data-paid="${o.id}">Xác nhận đã thu</button>` : ''}</td>
          <td><span class="status ${stCls(o.status)}">${o.status}</span>${o.truck ? `<div class="truck-tag">${FO.esc(o.truck)}</div>` : ''}${o.status === 'Đã hủy' ? `<div class="muted small">${FO.esc(o.cancelledBy)}: ${FO.esc(o.cancelReason)}</div>` : ''}</td>
          <td class="r"><div class="act">${act(o)}</div></td></tr>`
            )
            .join('') || '<tr><td colspan="8" class="muted">Không có đơn cho ngày này.</td></tr>'
        }</tbody></table></div>`;
    } else if (adminTab === 'logs') {
      const sumBy = {};
      s.logs.forEach((l) => { const k = l.reason; sumBy[k] = (sumBy[k] || 0) + l.change; });
      const lockedNet = s.orders.filter((o) => o.status !== 'Đã hủy').reduce((x, o) => x + FO.orderGrams(o), 0);
      body = `<div class="row admin-tools"><span class="muted small">Mỗi lần trừ, hoàn hoặc chỉnh tồn kho đều ghi một dòng, giống bảng inventory_logs trong thiết kế CSDL.</span><span class="spacer"></span><button class="btn sm" id="ad-csv">Xuất nhật ký kiểm thử (CSV)</button></div>
        <div class="kpis"><div class="kpi"><div class="k-label">Đã trừ khi đặt (ORDER_LOCK)</div><div class="k-val">${FO.fmtKg(-(sumBy.ORDER_LOCK || 0))}</div></div>
        <div class="kpi"><div class="k-label">Đã hoàn khi hủy (CANCEL_REFUND)</div><div class="k-val">${FO.fmtKg(sumBy.CANCEL_REFUND || 0)}</div></div>
        <div class="kpi"><div class="k-label">Số dòng nhật ký</div><div class="k-val">${s.logs.length}</div><div class="k-sub">Đơn còn hiệu lực giữ ${FO.fmtKg(lockedNet)}</div></div></div>
        <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Thời gian</th><th>Mặt hàng</th><th class="r">Thay đổi</th><th class="r">Tồn sau</th><th>Lý do</th><th>Mã đơn</th><th>Người làm</th></tr></thead><tbody>
        ${
          s.logs
            .map(
              (l) => `<tr><td>${FO.fmtTime(l.at)}</td><td><b>${FO.esc(l.name)}</b></td><td class="r num ${l.change < 0 ? 'bad' : 'good'}">${l.change > 0 ? '+' : ''}${FO.fmtKg(l.change)}</td><td class="r num">${FO.fmtKg(l.after)}</td><td><span class="tag ${l.reason === 'ORDER_LOCK' ? 'amber' : l.reason === 'CANCEL_REFUND' ? 'green' : ''}">${l.reason}</span></td><td class="num">${l.orderId || ''}</td><td class="muted small">${FO.esc(l.by)}</td></tr>`
            )
            .join('') || '<tr><td colspan="7" class="muted">Chưa có thay đổi tồn kho nào. Đặt thử một đơn ở tab nhà hàng để thấy dòng đầu tiên.</td></tr>'
        }</tbody></table></div>`;
    } else if (adminTab === 'settings') {
      const st = s.settings;
      const f = (id, label, val, hint) => `<label style="display:grid;gap:6px;font-weight:700;font-size:13px;color:var(--ink-2)">${label}<input class="field" id="${id}" value="${FO.esc(val)}" style="width:100%;text-align:left"/>${hint ? `<span class="muted small" style="font-weight:500">${hint}</span>` : ''}</label>`;
      body = `<div class="card card-pad" style="max-width:720px"><h3>Thông tin và khung giờ ca đặt hàng</h3>
        <p class="muted" style="margin:6px 0 18px">Các nhà hàng thấy khung giờ này trên trang Đặt hàng. Ca có thể qua đêm, ví dụ mở 22:00 chốt 02:00, hoặc trong ngày, ví dụ mở 08:00 chốt 16:00.</p>
        <div style="display:grid;gap:14px">${f('st-supplier', 'Tên nhà cung cấp hoặc kho', st.supplier)}
        <div class="grid-2" style="gap:14px">${f('st-open', 'Giờ mở nhận đơn', st.open, 'Dạng HH:MM')}${f('st-close', 'Giờ chốt đơn', st.close, 'Dạng HH:MM')}${f('st-depart', 'Giờ xe xuất kho', st.depart)}${f('st-deliver', 'Giao tới nhà hàng trước', st.deliver)}</div>
        <div class="field-err" id="st-err" role="alert"></div>
        <div class="row"><button class="btn primary" id="st-save">Lưu cài đặt</button><button class="btn" id="st-snap">Sao lưu JSON (Snapshot)</button></div></div></div>`;
    } else if (adminTab === 'stock') {
      const cats = [...new Set(s.products.map((p) => p.cat))];
      body = `<div class="card card-pad" style="margin-bottom:16px"><div class="panel-head"><h3>Thêm mặt hàng mới</h3></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end">
          <input class="field" id="np-name" aria-label="Tên mặt hàng" placeholder="Tên mặt hàng" style="width:100%;text-align:left"/>
          <input class="field" id="np-cat" aria-label="Nhóm" placeholder="Nhóm, ví dụ Rau lá" list="np-cats" style="width:100%;text-align:left"/>
          <datalist id="np-cats">${cats.map((c) => `<option value="${FO.esc(c)}">`).join('')}</datalist>
          <input class="field" id="np-origin" aria-label="Nơi trồng" placeholder="Nơi trồng" style="width:100%;text-align:left"/>
          <input class="field" id="np-price" aria-label="Giá sỉ đ/kg" placeholder="Giá sỉ, ví dụ 25.000" inputmode="numeric" style="width:100%;text-align:left"/>
          <input class="field" id="np-stock" aria-label="Tồn kho kg" placeholder="Tồn kho (kg)" inputmode="decimal" style="width:100%;text-align:left"/>
          <button class="btn primary" id="np-add" style="height:46px">Thêm vào bảng giá</button>
        </div><div class="field-err" id="np-err" role="alert"></div></div>
        <div class="card tbl-wrap"><table class="tbl"><thead><tr><th>Mặt hàng</th><th>Nhóm và nơi trồng</th><th>Giá sỉ (đ/kg)</th><th>Tồn kho thực tế (kg)</th><th>Hiện có</th></tr></thead><tbody>
        ${s.products
          .map(
            (p) => `<tr><td><div class="nm" style="display:flex;gap:10px;align-items:center"><span class="swatch" style="background:${look(p.id)[0]};height:22px;width:8px"></span><b>${FO.esc(p.name)}</b></div></td><td>${FO.esc(p.cat)}<div class="muted small">${FO.esc(p.origin || '')}</div></td>
          <td><div class="row"><input class="field" aria-label="Giá ${FO.esc(p.name)}" data-price="${FO.esc(p.id)}" value="${p.price.toLocaleString('vi-VN')}"/><button class="btn sm" data-saveprice="${FO.esc(p.id)}">Lưu giá</button></div><div class="field-err" data-perr="${FO.esc(p.id)}"></div></td>
          <td><div class="row"><input class="field" aria-label="Tồn kho ${FO.esc(p.name)}" data-stockin="${FO.esc(p.id)}" value="${(p.stock / 1000).toLocaleString('vi-VN', { useGrouping: false, maximumFractionDigits: 3 })}"/><button class="btn sm" data-savestock="${FO.esc(p.id)}">Lưu tồn kho</button></div><div class="field-err" data-serr="${FO.esc(p.id)}"></div></td>
          <td><div class="stock ${stockClass(p)}">${stockHtml(p)}</div></td></tr>`
          )
          .join('')}</tbody></table></div>
        <p class="muted small" style="margin-top:10px">Giá nhập kiểu “25.500” được hiểu là 25.500 đ.</p>`;
    } else {
      const rows = await Promise.all(Object.keys(s.restaurants).map((rid) => api.debtReport(session, rid).then((r) => ({ rid, ...r }))));
      body = `<div class="grid-2">${rows
        .map(
          (r) => `<div class="card card-pad"><div class="panel-head"><h3>${FO.esc(s.restaurants[r.rid])}</h3><span class="tag amber">Chu kỳ 7 ngày</span></div>
          <div class="num" style="font-size:40px;font-weight:700;line-height:1;margin-bottom:12px">${FO.fmtVND(r.total)}</div>
          <table class="tbl"><tbody>${
            r.orders
              .map((o) => `<tr><td class="num" style="font-weight:700">${o.id}</td><td>${FO.fmtTime(o.createdAt)}</td><td>${o.status}</td><td class="r num" style="font-weight:600">${FO.fmtVND(FO.orderTotal(o))}</td></tr>`)
              .join('') || '<tr><td class="muted">Không còn công nợ trong chu kỳ này</td></tr>'
          }</tbody></table>
          <p class="muted small" style="margin-top:10px">Đối soát: cộng từng đơn được ${FO.fmtVND(r.orders.reduce((x, o) => x + FO.orderTotal(o), 0))}, khớp với tổng.</p></div>`
        )
        .join('')}</div>`;
    }

    if (FO.ui.route() !== 'admin') return;
    view.innerHTML = `<div class="page-head"><div><h2>${FO.esc(s.settings.supplier)}</h2><p>${waiting ? `${waiting} đơn đang chờ duyệt.` : 'Không có đơn nào chờ duyệt.'} Ca đặt hàng ${s.settings.open} đến ${s.settings.close}.</p></div>
      <div class="row"><button class="btn ghost sm" id="ad-snap">Sao lưu JSON</button><button class="btn ghost sm" id="reset-db">Khôi phục dữ liệu mẫu</button></div></div>
      <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="chip ${adminTab === k ? 'active' : ''}" role="tab" aria-selected="${adminTab === k}" data-tab="${k}">${l}</button>`).join('')}</div>${body}`;

    $$('[data-tab]', view).forEach((b) => b.addEventListener('click', () => { adminTab = b.dataset.tab; FO.renderAdmin(view); }));
    const sn1 = $('#ad-snap');
    if (sn1) sn1.addEventListener('click', FO.exportSnapshot);
    const sn2 = $('#st-snap');
    if (sn2) sn2.addEventListener('click', FO.exportSnapshot);
    const sv = $('#st-save');
    if (sv) sv.addEventListener('click', async () => {
      sv.disabled = true;
      const r = await api.updateSettings(session, { supplier: $('#st-supplier').value, open: $('#st-open').value.trim(), close: $('#st-close').value.trim(), depart: $('#st-depart').value.trim(), deliver: $('#st-deliver').value.trim() });
      sv.disabled = false;
      if (r.status !== 200) { $('#st-err').textContent = r.error; return; }
      FO.toast('Đã lưu cài đặt', 'ok');
    });
    const na = $('#np-add');
    if (na) na.addEventListener('click', async () => {
      na.disabled = true;
      const r = await api.addProduct(session, { name: $('#np-name').value, cat: $('#np-cat').value, origin: $('#np-origin').value, price: $('#np-price').value, stock: $('#np-stock').value });
      na.disabled = false;
      if (r.status !== 201) { $('#np-err').textContent = r.error; return; }
      FO.toast(`Đã thêm ${r.product.name} vào bảng giá`, 'ok');
    });
    $('#reset-db').addEventListener('click', () =>
      FO.modal(
        `<h3>Khôi phục dữ liệu mẫu?</h3><p class="muted">Toàn bộ dữ liệu quay về trạng thái ban đầu. Các đơn đã tạo sẽ bị xoá.</p>
        <div class="row"><span class="spacer"></span><button class="btn" id="rs-no">Giữ nguyên</button><button class="btn danger" id="rs-yes">Khôi phục</button></div>`,
        (m) => {
          $('#rs-no', m).addEventListener('click', FO.closeModal);
          $('#rs-yes', m).addEventListener('click', () => {
            FO.closeModal();
            FO.ui.resetAllFilters();
            db.reset();
            FO.toast('Đã khôi phục dữ liệu mẫu', 'ok');
          });
        }
      )
    );
    $$('[data-approve]', view).forEach((b) =>
      b.addEventListener('click', async () => {
        b.disabled = true; b.innerHTML = '<span class="spinner"></span>';
        const r = await api.approveOrder(session, b.dataset.approve);
        FO.toast(r.status === 200 ? `Đã duyệt ${r.order.id}, xếp lên ${r.order.truck}` : r.error, r.status === 200 ? 'ok' : 'err');
      })
    );
    const step = (sel, fn, msg) =>
      $$(sel, view).forEach((b) =>
        b.addEventListener('click', async () => {
          b.disabled = true;
          const id = b.dataset[Object.keys(b.dataset)[0]];
          const r = await fn(session, id);
          FO.toast(r.status === 200 ? msg(id) : r.error, r.status === 200 ? 'ok' : 'err');
          if (r.status !== 200) b.disabled = false;
        })
      );
    step('[data-ship]', api.startDelivery, (id) => `${id} đã xuất kho, đang giao`);
    step('[data-deliver]', api.markDelivered, (id) => `${id} đã giao`);
    step('[data-paid]', api.markPaid, (id) => `Đã xác nhận thu tiền ${id}`);
    $$('[data-reject]', view).forEach((b) => b.addEventListener('click', () => FO.confirmCancel(b.dataset.reject, true)));
    const ad = $('#ad-date');
    if (ad) ad.addEventListener('change', () => { adminDate = ad.value; FO.renderAdmin(view); });
    const ap = $('#ad-print');
    if (ap) ap.addEventListener('click', () => FO.printPicking(adminDate));
    const ac = $('#ad-csv');
    if (ac) ac.addEventListener('click', FO.exportCsv);
    $$('[data-saveprice]', view).forEach((b) =>
      b.addEventListener('click', async () => {
        const id = b.dataset.saveprice;
        $(`[data-perr="${id}"]`).textContent = '';
        const r = await api.updatePrice(session, id, $(`[data-price="${id}"]`).value);
        if (r.status !== 200) { $(`[data-perr="${id}"]`).textContent = r.error; return; }
        FO.toast(`Đã lưu giá ${r.product.name}: ${FO.fmtVND(r.product.price)}/kg`, 'ok');
      })
    );
    $$('[data-savestock]', view).forEach((b) =>
      b.addEventListener('click', async () => {
        const id = b.dataset.savestock;
        $(`[data-serr="${id}"]`).textContent = '';
        const r = await api.setStock(session, id, $(`[data-stockin="${id}"]`).value);
        if (r.status !== 200) { $(`[data-serr="${id}"]`).textContent = r.error; return; }
        FO.toast(`Đã lưu tồn kho ${r.product.name}: ${FO.fmtKg(r.product.stock)}`, 'ok');
      })
    );
  };
})();
