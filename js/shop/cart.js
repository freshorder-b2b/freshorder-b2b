/* =========================================================
   FreshOrder – SHOP CART (Frontend Dev 1: Lý Minh Đạt)
   Giỏ hàng cố định cột phải, thanh giỏ hàng mobile, hiệu ứng bay & chạy số
   ========================================================= */
(function () {
  const { $, $$, look, vnd, reduced } = FO.ui;
  let lastTotal = 0;

  FO.flyToCart = function (fromEl, color) {
    const target = $('#cargo');
    if (!fromEl || !target || reduced() || !document.body.animate) return;
    const a = fromEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'fly';
    dot.style.background = color;
    dot.style.left = a.left + a.width / 2 - 9 + 'px';
    dot.style.top = a.top + a.height / 2 - 9 + 'px';
    document.body.appendChild(dot);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + Math.min(60, b.height / 2) - (a.top + a.height / 2);
    dot.animate(
      [
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) scale(1.3)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(.6)`, opacity: 0.3 },
      ],
      { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' }
    ).onfinish = () => dot.remove();
  };

  function countUp(el, to) {
    const from = lastTotal;
    lastTotal = to;
    if (!el) return;
    if (reduced() || from === to) { el.textContent = vnd(to) + ' đ'; return; }
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 500);
      el.textContent = vnd(from + (to - from) * (1 - Math.pow(1 - k, 3))) + ' đ';
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  FO.addGramsToCart = function (pid, grams, fromEl) {
    const p = FO.db().state.products.find((x) => x.id === pid);
    const cart = FO.ui.getCart();
    const inCart = cart.find((c) => c.productId === pid);
    const total = grams + (inCart ? inCart.grams : 0);
    if (total > p.stock) return { ok: false, error: `Kho chỉ còn ${FO.fmtKg(p.stock)} ${p.name}. Nhập số nhỏ hơn.` };
    if (inCart) inCart.grams = total;
    else cart.push({ productId: pid, grams });
    FO.ui.saveCart();
    FO.flyToCart(fromEl, look(pid)[0]);
    FO.toast(`Đã thêm ${FO.fmtKg(grams)} ${p.name} vào giỏ`, 'ok');
    FO.renderCart(pid);
    return { ok: true };
  };

  FO.renderCart = function (justAdded) {
    const lines = FO.ui.cartLines();
    const total = lines.reduce((s, l) => s + l.total, 0);
    const grams = lines.reduce((s, l) => s + l.grams, 0);
    const limit = FO.TRUCK_LIMIT_GRAMS || 500000;
    const loadPct = Math.round((grams / limit) * 1000) / 10;
    const loadCls = grams > limit ? 'over' : loadPct >= 80 ? 'warn' : '';
    const truck = $('#truck');
    if (!truck) return;
    truck.innerHTML = `<div class="cart" id="cargo">
      ${
        lines.length
          ? lines
              .map(
                (l) => `<div class="cl ${justAdded === l.productId ? 'new' : ''}"><span class="sw" style="background:${look(l.productId)[0]}"></span>
          <div class="cl-t"><b>${FO.esc(l.p.name)}</b><span>${FO.fmtKg(l.grams)} × ${vnd(l.p.price)} đ</span></div>
          <b class="cl-p">${vnd(l.total)} đ</b><button class="x" aria-label="Bỏ ${FO.esc(l.p.name)} khỏi giỏ" title="Bỏ món này" data-rm="${FO.esc(l.productId)}">×</button></div>`
              )
              .join('')
          : '<div class="cart-empty">Giỏ hàng đang trống.<br/>Nhập số kg ở một mặt hàng rồi bấm <b>Thêm</b>.</div>'
      }
      <div class="truck-load ${loadCls}" id="truck-load">
        <div class="tl-head"><span>Tải trọng xe lạnh</span><b>${FO.fmtKg(grams)} / ${FO.fmtKg(limit)} (${loadPct.toLocaleString('vi-VN')}%)</b></div>
        <div class="tl-bar"><i style="width:${Math.min(100, loadPct)}%"></i></div>
        ${grams > limit ? '<div class="tl-note">Vượt định mức 500 kg/chuyến — kho sẽ chia 2 xe lạnh khi giao.</div>' : ''}
      </div>
      <div class="cart-sum"><span>${lines.length} món, ${FO.fmtKg(grams)}</span><span class="total" id="cart-total" aria-live="polite">${vnd(lastTotal)} đ</span></div>
      <button class="btn primary block lg" id="checkout" ${lines.length ? '' : 'disabled'}>Đặt hàng</button>
      ${lines.length ? '<button class="linkbtn clear" id="clear-cart">Xoá hết giỏ hàng</button>' : ''}
    </div>`;
    const mb = $('#mcart');
    if (mb) {
      mb.classList.toggle('hidden', !lines.length);
      mb.innerHTML = `<span><b>${lines.length} món</b>, ${vnd(total)} đ</span><button class="btn primary sm" id="mcart-go">Xem giỏ và đặt hàng</button>`;
      $('#mcart-go').addEventListener('click', () => truck.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
    countUp($('#cart-total'), total);
    $$('[data-rm]').forEach((b) =>
      b.addEventListener('click', () => {
        FO.ui.setCart(FO.ui.getCart().filter((c) => c.productId !== b.dataset.rm));
        FO.renderCart();
      })
    );
    const cl = $('#clear-cart');
    if (cl) cl.addEventListener('click', () => { FO.ui.setCart([]); FO.renderCart(); });
    const ck = $('#checkout');
    if (ck) ck.addEventListener('click', FO.openCheckout);
  };
})();
