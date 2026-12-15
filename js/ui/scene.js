/* =========================================================
   FreshOrder – Cảnh đêm vùng trồng rau: đồi, nhà kính phát sáng, xe tải
   Vẽ bằng SVG, không cần ảnh ngoài. h = chiều cao (px).
   ========================================================= */
(function () {
  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  let uid = 0;
  FO.sceneSvg = function (h = 560, { fadeTo = '#eef1f5', truck = true, compact = false } = {}) {
    const r = rng(7);
    const k = 'fo' + ++uid; // id riêng cho mỗi bức vẽ, tránh trùng giữa các cảnh
    const o = h - 600 + (compact ? 110 : 0); // đồi luôn nằm ở đáy cảnh; cảnh thấp thì hạ đồi xuống thêm
    const hill = (n) => n + o;
    let stars = '';
    for (let i = 0; i < 56; i++) {
      const x = Math.round(10 + r() * 1420);
      const y = Math.round(10 + r() * Math.max(120, hill(230)));
      const rad = [1, 1, 1.4, 1.8][Math.floor(r() * 4)];
      const op = [0.35, 0.5, 0.7, 0.9][Math.floor(r() * 4)];
      stars += `<circle class="${i % 5 === 0 ? 'twinkle' : ''}" style="animation-delay:${(r() * 4).toFixed(2)}s" cx="${x}" cy="${y}" r="${rad}" fill="#fff" opacity="${op}"/>`;
    }
    const rows = [
      [170, 372, 9, 30, 20, 0.55], [470, 352, 7, 26, 17, 0.45], [880, 338, 10, 24, 15, 0.4],
      [1130, 362, 8, 28, 18, 0.5], [300, 420, 12, 34, 22, 0.6], [960, 418, 9, 34, 22, 0.55],
    ];
    let gh = '';
    (compact ? [] : rows).forEach(([x0, y, n, w, hh, op], k) => {
      let row = '';
      for (let i = 0; i < n; i++) row += `<path d="M${x0 + i * w} ${hill(y)} q${w / 2} ${-hh} ${w} 0 z" fill="#f6c768" opacity="${op}"/>`;
      gh += `<g class="gh" style="animation-delay:${k * 0.7}s">${row}<path d="M${x0} ${hill(y)} h${n * w}" stroke="#ffe2a0" stroke-width="1.2" opacity=".5"/></g>`;
    });
    const truckSvg = truck
      ? `<g class="truck"><path d="M1088 ${hill(462)} L1200 ${hill(432)} L1200 ${hill(494)} Z" fill="#fde68a" opacity=".22"/>
         <rect x="1040" y="${hill(455)}" width="46" height="22" rx="4" fill="#e6ebf5"/><rect x="1028" y="${hill(461)}" width="16" height="16" rx="3" fill="#9fb1cf"/>
         <circle cx="1036" cy="${hill(480)}" r="5" fill="#0b1328"/><circle cx="1074" cy="${hill(480)}" r="5" fill="#0b1328"/><circle cx="1086" cy="${hill(465)}" r="2.5" fill="#fde68a"/></g>`
      : '';
    return `<svg aria-hidden="true" viewBox="0 0 1440 ${h}" preserveAspectRatio="xMidYMax slice" width="100%" height="${h}" style="display:block">
      <defs><linearGradient id="${k}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#091128"/><stop offset="1" stop-color="#18305a"/></linearGradient>
      <linearGradient id="${k}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fadeTo}" stop-opacity="0"/><stop offset="1" stop-color="${fadeTo}"/></linearGradient>
      <radialGradient id="${k}-glow"><stop offset="0" stop-color="#f6c768" stop-opacity=".35"/><stop offset="1" stop-color="#f6c768" stop-opacity="0"/></radialGradient></defs>
      <rect width="1440" height="${h}" fill="url(#${k}-sky)"/>${stars}
      <circle cx="1200" cy="110" r="70" fill="#f5e9c8" opacity=".07"/><circle cx="1200" cy="110" r="30" fill="#f5e9c8"/>
      <path d="M0 ${hill(300)} C180 ${hill(230)} 330 ${hill(250)} 470 ${hill(280)} C620 ${hill(312)} 760 ${hill(220)} 930 ${hill(236)} C1090 ${hill(250)} 1240 ${hill(300)} 1440 ${hill(250)} L1440 ${h} L0 ${h} Z" fill="#1a2b52"/>
      <ellipse class="glow" cx="420" cy="${hill(380)}" rx="360" ry="90" fill="url(#${k}-glow)"/><ellipse class="glow" cx="1080" cy="${hill(370)}" rx="360" ry="90" fill="url(#${k}-glow)"/>
      <path d="M0 ${hill(360)} C200 ${hill(320)} 360 ${hill(340)} 520 ${hill(352)} C700 ${hill(366)} 820 ${hill(318)} 1000 ${hill(322)} C1180 ${hill(326)} 1300 ${hill(360)} 1440 ${hill(340)} L1440 ${h} L0 ${h} Z" fill="#1d3a55"/>${gh}
      <path d="M0 ${hill(450)} C240 ${hill(420)} 420 ${hill(440)} 640 ${hill(452)} C860 ${hill(464)} 1080 ${hill(430)} 1440 ${hill(446)} L1440 ${h} L0 ${h} Z" fill="#132541"/>
      <path d="M-20 ${hill(520)} C300 ${hill(470)} 620 ${hill(500)} 820 ${hill(488)} C1020 ${hill(476)} 1240 ${hill(452)} 1460 ${hill(470)}" fill="none" stroke="#2d4168" stroke-width="10" stroke-linecap="round"/>
      ${truckSvg}
      ${fadeTo ? `<rect y="${h - 140}" width="1440" height="140" fill="url(#${k}-fade)"/>` : ''}
    </svg>`;
  };
})();
