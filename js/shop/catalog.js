/* =========================================================
   FreshOrder – SHOP CATALOG (Frontend Dev 1: Lý Minh Đạt)
   Hướng dẫn 3 bước, lọc nhóm, tìm kiếm tiếng Việt không dấu & đồng bộ tồn
   ========================================================= */
(function () {
  const { $, $$, look, vnd, stockClass, stockHtml, setSky, nightInfo, prevStock } = FO.ui;
  let shopCat = 'Tất cả';
  let shopQuery = '';

  function cmdHtml() {
    return `<div class="cmd search" id="cmd">
      <label class="cmd-input">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#101828" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="cmd-q" type="search" aria-label="Tìm mặt hàng" placeholder="Tìm mặt hàng, ví dụ: ca chua, rau, Da Lat" autocomplete="off" value="${FO.esc(shopQuery)}"/>
        ${shopQuery ? '<button class="clear-q" id="clear-q" aria-label="Xoá tìm kiếm">×</button>' : ''}
      </label>
    </div>`;
  }

  function addFromCrate(pid) {
    const inp = $(`[data-qty="${pid}"]`);
    const r = FO.core.parseQty(inp.value);
    const errEl = $(`[data-err="${pid}"]`);
    if (!r.ok) { inp.classList.add('invalid'); errEl.textContent = r.error; inp.focus(); return; }
    const res = FO.addGramsToCart(pid, r.grams, inp);
    if (!res.ok) { inp.classList.add('invalid'); errEl.textContent = res.error; inp.focus(); return; }
    inp.value = '';
    inp.classList.remove('invalid');
    errEl.textContent = '';
  }

  function renderCrates() {
    const db = FO.db();
    const box = $('#crates');
    if (!box) return;
    const qn = FO.core.normalize(shopQuery.trim());
    const list = db.state.products.filter(
      (p) => (shopCat === 'Tất cả' || p.cat === shopCat) && (!qn || FO.core.normalize(`${p.name} ${p.cat} ${look(p.id)[1]}`).includes(qn))
    );
    if (!list.length) {
      box.innerHTML = `<div class="no-result">Không tìm thấy mặt hàng nào khớp “${FO.esc(shopQuery)}”${shopCat !== 'Tất cả' ? ` trong nhóm ${FO.esc(shopCat)}` : ''}.</div>`;
      return;
    }
    box.innerHTML = list
      .map((p) => {
        const [color, origin] = look(p.id);
        const out = p.stock <= 0;
        return `<article class="crate ${out ? 'is-out' : ''}" data-id="${FO.esc(p.id)}">
          <div class="body">
            <div class="origin"><span class="pdot" style="background:${color}"></span>${FO.esc(origin)}${p.stock > 0 && p.stock < 20000 ? '<span class="soon">Sắp hết</span>' : ''}</div>
            <div class="name">${FO.esc(p.name)}</div>
            <div class="price" data-pricev="${FO.esc(p.id)}">${vnd(p.price)}<small> đ/kg</small></div>
            <div class="stock ${stockClass(p)} ${prevStock[p.id] !== undefined && prevStock[p.id] !== p.stock ? 'flash' : ''}" data-stock="${FO.esc(p.id)}">${stockHtml(p)}</div>
            <div class="qty-row"><input inputmode="decimal" aria-label="Số kg ${FO.esc(p.name)}" placeholder="Số kg" data-qty="${FO.esc(p.id)}" ${out ? 'disabled' : ''}/>
              <button class="add" aria-label="Thêm ${FO.esc(p.name)}" data-add="${FO.esc(p.id)}" ${out ? 'disabled' : ''}>Thêm</button></div>
            <div class="field-err" data-err="${FO.esc(p.id)}" role="alert"></div>
          </div>
        </article>`;
      })
      .join('');
    db.state.products.forEach((p) => (prevStock[p.id] = p.stock));
    $$('[data-add]', box).forEach((b) => b.addEventListener('click', () => addFromCrate(b.dataset.add)));
    $$('[data-qty]', box).forEach((i) => {
      i.addEventListener('keydown', (e) => e.key === 'Enter' && addFromCrate(i.dataset.qty));
      i.addEventListener('input', () => { i.classList.remove('invalid'); $(`[data-err="${i.dataset.qty}"]`).textContent = ''; });
    });
  }

  function bindSearch() {
    const q = $('#cmd-q');
    if (!q) return;
    const clear = () => { q.value = ''; apply(); q.focus(); };
    const apply = () => {
      shopQuery = q.value;
      renderCrates();
      const c = $('#clear-q');
      if (shopQuery && !c) {
        q.insertAdjacentHTML('afterend', '<button class="clear-q" id="clear-q" aria-label="Xoá tìm kiếm">×</button>');
        $('#clear-q').addEventListener('click', clear);
      }
      if (!shopQuery && c) c.remove();
    };
    q.addEventListener('input', apply);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') e.preventDefault();
      if (e.key === 'Escape') clear();
    });
    const c = $('#clear-q');
    if (c) c.addEventListener('click', clear);
  }

  FO.updateStocks = function () {
    FO.db().state.products.forEach((p) => {
      const pv = $(`[data-pricev="${p.id}"]`);
      if (pv) pv.innerHTML = `${vnd(p.price)}<small> đ/kg</small>`;
      const el = $(`[data-stock="${p.id}"]`);
      if (el && prevStock[p.id] !== p.stock) {
        el.className = 'stock ' + stockClass(p);
        el.innerHTML = stockHtml(p);
        void el.offsetWidth;
        el.classList.add('flash');
        const disabled = p.stock <= 0;
        const card = $(`.crate[data-id="${p.id}"]`);
        if (card) card.classList.toggle('is-out', disabled);
        const qi = $(`[data-qty="${p.id}"]`);
        const ab = $(`[data-add="${p.id}"]`);
        if (qi) qi.disabled = disabled;
        if (ab) ab.disabled = disabled;
      }
      prevStock[p.id] = p.stock;
    });
  };

  FO.isCatalogChanged = function () {
    const renderedIds = $$('.crate').map((el) => el.dataset.id);
    const curIds = FO.db().state.products.map((p) => p.id);
    return curIds.some((id) => prevStock[id] === undefined) || renderedIds.some((id) => !curIds.includes(id));
  };

  FO.resetShopFilters = function () {
    shopCat = 'Tất cả';
    shopQuery = '';
  };

  FO.renderShop = function (view) {
    const db = FO.db();
    const api = FO.api();
    const session = FO.session();
    const n = nightInfo();
    setSky(600);
    const cats = ['Tất cả', ...new Set(db.state.products.map((p) => p.cat))];
    const lastOrd = session && session.restaurantId
      ? db.state.orders.find((o) => o.restaurantId === session.restaurantId && o.status !== 'Đã hủy')
      : null;
    const reorderBtn = lastOrd
      ? `<button class="btn quick-reorder" id="quick-reorder" data-order="${FO.esc(lastOrd.id)}" title="Nạp lại ${lastOrd.items.length} món từ đơn ${FO.esc(lastOrd.id)} theo giá sỉ hôm nay">↻ Đặt lại nhanh 1 chạm (${FO.esc(lastOrd.id)} · ${lastOrd.items.length} món)</button>`
      : '';
    const guide = localStorage.getItem('fo_guide_off')
      ? `<button class="guide-open" id="guide-open">Xem hướng dẫn đặt hàng</button>`
      : `<div class="guide" id="guide">
          <div class="g-step"><b>1</b><span><strong>Chọn món</strong>Nhập số kg ở mặt hàng cần mua rồi bấm Thêm. Dùng ô tìm kiếm để lọc nhanh</span></div>
          <div class="g-step"><b>2</b><span><strong>Xem giỏ hàng</strong>Kiểm tra món, tải trọng xe lạnh và tổng tiền trong Giỏ hàng</span></div>
          <div class="g-step"><b>3</b><span><strong>Đặt hàng</strong>Chọn ngày, giờ giao và cách trả tiền, xong là chờ kho duyệt</span></div>
          <button class="g-close" id="guide-close">Đã hiểu, ẩn đi</button></div>`;
    view.innerHTML = `<div class="shop-head"><div><h1>Đặt rau củ cho ngày mai</h1><p class="sub">${n.text}</p></div><div class="shop-actions">${reorderBtn}${localStorage.getItem('fo_guide_off') ? guide : ''}</div></div>
      ${localStorage.getItem('fo_guide_off') ? '' : guide}
      <div class="shop">
        <section class="shop-main">
          <div class="sec-head"><h2><span class="n">1</span>Chọn mặt hàng <small class="count-pill">${db.state.products.length} SP VietGAP</small></h2>
            <div class="chips">${cats.map((c) => `<button class="chip ${c === shopCat ? 'active' : ''}" data-cat="${FO.esc(c)}">${FO.esc(c)}</button>`).join('')}</div></div>
          ${cmdHtml()}
          <div class="crates" id="crates"></div>
        </section>
        <aside class="shop-cart"><div class="sec-head"><h2><span class="n">2</span>Giỏ hàng</h2></div><div id="truck"></div></aside>
      </div><div class="mcart hidden" id="mcart"></div>`;
    $$('[data-cat]', view).forEach((b) => b.addEventListener('click', () => { shopCat = b.dataset.cat; FO.renderShop(view); }));
    const qr = $('#quick-reorder');
    if (qr) qr.addEventListener('click', async () => {
      qr.disabled = true;
      const r = await api.reorder(session, qr.dataset.order);
      qr.disabled = false;
      if (r.status === 200 && FO.applyReorder(r, qr.dataset.order)) FO.renderCart();
      else if (r.status !== 200) FO.toast(r.error || 'Không thể đặt lại đơn này', 'err');
    });
    const gc = $('#guide-close');
    if (gc) gc.addEventListener('click', () => { localStorage.setItem('fo_guide_off', 1); FO.renderShop(view); });
    const go = $('#guide-open');
    if (go) go.addEventListener('click', () => { localStorage.removeItem('fo_guide_off'); FO.renderShop(view); });
    renderCrates();
    bindSearch();
    FO.renderCart();
  };
})();
