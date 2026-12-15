/* =========================================================
   FreshOrder – DUAL-PORTAL AUTH (Frontend Dev 1: Lý Minh Đạt)
   Đăng nhập Nhà hàng (#login), Kho NCC (#ncc), tự đăng ký (#dangky) (AT-01)
   ========================================================= */
(function () {
  const { $, $$ } = FO.ui;
  const loginView = () => ({ '#login': 'login', '#ncc': 'ncc', '#dangky': 'dangky' }[location.hash] || 'chon');

  FO.showLogin = function () {
    $('#app').classList.add('hidden');
    const scr = $('#login-screen');
    scr.classList.remove('hidden');
    const v = loginView();
    scr.classList.toggle('kho', v === 'ncc');
    const tag = $('#portal-tag');
    tag.classList.toggle('hidden', v === 'chon');
    tag.textContent = v === 'ncc' ? 'Kho nhà cung cấp' : 'Nhà hàng';
    $('#chooser').classList.toggle('hidden', v !== 'chon');
    $('#login-form').classList.toggle('hidden', v !== 'login');
    $('#supplier-form').classList.toggle('hidden', v !== 'ncc');
    $('#register-form').classList.toggle('hidden', v !== 'dangky');
    ['#lg-error', '#sp-error', '#rg-error'].forEach((s) => { const e = $(s); if (e) e.textContent = ''; });
    ['#lg-pass', '#sp-pass'].forEach((s) => { const e = $(s); if (e) e.value = ''; });
    document.title = v === 'ncc' ? 'FreshOrder Kho' : 'FreshOrder';
    if (!$('#login-sky').innerHTML) $('#login-sky').innerHTML = FO.sceneSvg(Math.max(760, window.innerHeight), { fadeTo: '' });
    const first = { login: '#lg-user', ncc: '#sp-user', dangky: '#rg-name' }[v];
    if (first) setTimeout(() => { const el = $(first); if (el) el.focus(); }, 50);
  };

  async function doLogin(portal, userEl, passEl, btn, errEl, label) {
    btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Đang đăng nhập';
    errEl.textContent = '';
    const r = await FO.api().login(userEl.value, passEl.value, portal);
    btn.disabled = false; btn.textContent = label;
    if (r.wrongPortal) {
      errEl.innerHTML = r.role === 'admin'
        ? 'Đây là tài khoản nhà cung cấp. Hãy dùng <a class="linkbtn" href="#ncc">trang đăng nhập Kho</a>.'
        : 'Đây là tài khoản nhà hàng. Hãy dùng <a class="linkbtn" href="#login">trang đăng nhập nhà hàng</a>.';
      return;
    }
    if (r.status !== 200) { errEl.textContent = 'Sai tên đăng nhập hoặc mật khẩu. Kiểm tra lại, hoặc chọn tài khoản dùng thử bên dưới.'; return; }
    FO.ui.setSession(r.user);
    FO.toast(`Chào ${r.user.name}`, 'ok');
    location.hash = r.user.role === 'admin' ? '#admin' : '#shop';
    FO.bootApp();
  }

  FO.bindLogin = function () {
    $$('[data-u]').forEach((b) => b.addEventListener('click', () => { $('#lg-user').value = b.dataset.u; $('#lg-pass').value = b.dataset.p; $('#lg-btn').focus(); }));
    $$('[data-su]').forEach((b) => b.addEventListener('click', () => { $('#sp-user').value = b.dataset.su; $('#sp-pass').value = b.dataset.sp; $('#sp-btn').focus(); }));
    $('#register-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = $('#rg-btn');
      btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Đang tạo tài khoản';
      $('#rg-error').textContent = '';
      const r = await FO.api().register({
        name: $('#rg-name').value, phone: $('#rg-phone').value, address: $('#rg-addr').value,
        username: $('#rg-user').value, password: $('#rg-pass').value, password2: $('#rg-pass2').value,
      });
      btn.disabled = false; btn.textContent = 'Tạo tài khoản';
      if (r.status !== 201) { $('#rg-error').textContent = r.error; return; }
      $('#register-form').reset();
      FO.ui.setSession(r.user);
      FO.toast(`Đã tạo tài khoản. Chào ${r.user.name}`, 'ok');
      location.hash = '#shop';
      FO.bootApp();
    });
    $('#login-form').addEventListener('submit', (e) => { e.preventDefault(); doLogin('restaurant', $('#lg-user'), $('#lg-pass'), $('#lg-btn'), $('#lg-error'), 'Đăng nhập'); });
    $('#supplier-form').addEventListener('submit', (e) => { e.preventDefault(); doLogin('admin', $('#sp-user'), $('#sp-pass'), $('#sp-btn'), $('#sp-error'), 'Vào Kho'); });
  };
})();
