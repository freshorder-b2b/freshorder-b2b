/* =========================================================
   FreshOrder – ROUTER & BOOTSTRAP (Frontend Dev 1: Lý Minh Đạt)
   Điều hướng phân quyền cổng, phím tắt Ctrl+K/Esc & đồng bộ thời gian thực
   ========================================================= */
(function () {
  const { $, setSky, nightInfo } = FO.ui;
  const ROUTES = [
    { id: 'shop', label: 'Đặt hàng', area: 'shop' },
    { id: 'orders', label: 'Đơn của tôi', area: 'orders' },
    { id: 'admin', label: 'Kho', area: 'admin' },
  ];

  function renderNav() {
    const session = FO.session();
    const api = FO.api();
    const cur = FO.ui.route();
    $('#nav').innerHTML = ROUTES.filter((r) => r.area === 'all' || api.canAccess(session, r.area))
      .map((r) => `<a href="#${r.id}" class="${cur === r.id ? 'active' : ''}" ${cur === r.id ? 'aria-current="page"' : ''}>${r.label}</a>`)
      .join('');
    const br = $('.brand');
    if (br) br.setAttribute('href', session.role === 'admin' ? '#admin' : '#shop');
    $('#user-chip').innerHTML = `${FO.esc(session.name)}<span>${session.role === 'admin' ? 'Nhà cung cấp' : 'Nhà hàng'}</span>`;
  }

  function render() {
    const session = FO.session();
    if (!session) return;
    renderNav();
    FO.renderAlerts();
    const r = FO.ui.route();
    const def = ROUTES.find((x) => x.id === r);
    const view = $('#view');
    if (!def || (def.area !== 'all' && !FO.api().canAccess(session, def.area))) {
      location.replace('#' + (session.role === 'admin' ? 'admin' : 'shop'));
      return;
    }
    if (r === 'shop') { FO.renderShop(view); return; }
    setSky(360);
    if (r === 'orders') FO.renderOrders(view);
    else if (r === 'admin') FO.renderAdmin(view);
  }
  FO.render = render;

  FO.bootApp = function () {
    $('#login-screen').classList.add('hidden');
    $('#app').classList.remove('hidden');
    render();
  };

  FO.start = function () {
    const db = FO.createMainDb();
    const api = FO.createApi(db);
    FO.ui.initServices(db, api);
    FO.ui.setSession(JSON.parse(sessionStorage.getItem('fo_session') || 'null'));
    FO.bindLogin();
    $('#logout').addEventListener('click', () => { FO.ui.setSession(null); location.hash = '#chon'; FO.showLogin(); });
    $('#bell').addEventListener('click', () => {
      $('#discord').classList.toggle('open');
      sessionStorage.setItem('fo_seen', Date.now());
      FO.renderAlerts();
    });
    $('#discord-close').addEventListener('click', () => $('#discord').classList.remove('open'));
    window.addEventListener('hashchange', () => (FO.session() ? render() : FO.showLogin()));

    document.addEventListener('keydown', (e) => {
      const session = FO.session();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && session && session.role === 'restaurant') {
        e.preventDefault();
        if (FO.ui.route() !== 'shop') location.hash = '#shop';
        setTimeout(() => { const q = $('#cmd-q'); if (q) { q.focus(); q.select(); } }, 30);
      }
      const bg = $('.modal-bg');
      if (e.key === 'Escape' && bg && !bg.dataset.lock) FO.closeModal();
    });

    db.on(() => {
      if (!FO.session()) return;
      FO.renderAlerts();
      const r = FO.ui.route();
      if (r === 'shop') {
        if (FO.isCatalogChanged && FO.isCatalogChanged() && document.activeElement !== $('#cmd-q')) {
          FO.renderShop($('#view'));
        } else {
          FO.updateStocks();
          FO.renderCart();
        }
      } else if (r === 'admin' || r === 'orders') {
        render();
      }
    });

    setInterval(() => {
      if (FO.session() && FO.ui.route() === 'shop') {
        const n = nightInfo();
        const s = $('.shop-head .sub') || $('.hero .sub');
        if (s) s.innerHTML = n.text;
      }
    }, 30000);

    if (FO.session()) FO.bootApp(); else FO.showLogin();
  };
})();
