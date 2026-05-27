/* ────────────────────────────────────────────
   D·Tr · Camera Dive (3D page transition)
   - [data-camera-deck] 内の .screen を 3 状態
     (prev / active / next) で管理
   - prev/next ボタン、ドット、← / → キーで移動
   - 各 .screen の状態を data-state で切り替えるだけ。
     実際の 3D 変形は CSS が担当
   ──────────────────────────────────────────── */

(() => {
  const init = (root) => {
    const screens = [...root.querySelectorAll('.screen')];
    if (!screens.length) return;

    const prevBtn = root.querySelector('[data-deck-prev]');
    const nextBtn = root.querySelector('[data-deck-next]');
    const dotsWrap = root.querySelector('[data-deck-dots]');
    const countEl = root.querySelector('[data-deck-count]');
    const total = screens.length;
    let index = 0;
    let animating = false;

    // ドット生成
    const dots = [];
    if (dotsWrap) {
      screens.forEach((_, i) => {
        const d = document.createElement('button');
        d.className = 'deck-dot';
        d.type = 'button';
        d.setAttribute('aria-label', `画面 ${i + 1}`);
        d.addEventListener('click', () => go(i));
        dotsWrap.appendChild(d);
        dots.push(d);
      });
    }

    const pad = (n) => String(n).padStart(2, '0');

    const render = () => {
      screens.forEach((s, i) => {
        const state = i === index ? 'active' : i < index ? 'prev' : 'next';
        s.setAttribute('data-state', state);
        s.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      });
      dots.forEach((d, i) => d.setAttribute('aria-current', i === index ? 'true' : 'false'));
      if (countEl) countEl.textContent = `${pad(index + 1)} / ${pad(total)}`;
      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === total - 1;
    };

    const go = (i) => {
      const clamped = Math.max(0, Math.min(total - 1, i));
      if (clamped === index || animating) return;
      index = clamped;
      animating = true;
      render();
      // 連打抑制：遷移時間ぶんロック（CSS の --cam-dur に概ね合わせる）
      clearTimeout(go._t);
      go._t = setTimeout(() => { animating = false; }, 700);
    };

    prevBtn && prevBtn.addEventListener('click', () => go(index - 1));
    nextBtn && nextBtn.addEventListener('click', () => go(index + 1));

    // キーボード（← / →）。フォーカスが当たっている時のみ反応させたいので
    // root を tabindex 可能にし、ホバー/フォーカス中に拾う
    root.tabIndex = 0;
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    });

    render();
  };

  document.querySelectorAll('[data-camera-deck]').forEach(init);
})();
