/* ────────────────────────────────────────────
   D·Tr · Camera Dive (3D page transition)
   カメラの位置（.deck の --_at）だけを動かす。3D 変形は CSS が担当
   ──────────────────────────────────────────── */

(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const INNER = 'a,button,input,select,textarea,label,summary,[contenteditable]';

  const init = (root) => {
    const deck = root.querySelector('.deck');
    const screens = [...root.querySelectorAll('.screen')];
    if (!deck || !screens.length) return;

    const prevBtn = root.querySelector('[data-deck-prev]');
    const nextBtn = root.querySelector('[data-deck-next]');
    const dotsWrap = root.querySelector('[data-deck-dots]');
    const countEl = root.querySelector('[data-deck-count]');
    const last = screens.length - 1;
    let index = 0;
    let drag = null;      // 押している間の記録
    let dragged = false;  // 払った直後の click を「押した」と数えない

    const pad = (n) => String(n).padStart(2, '0');
    // カメラの位置。1 で 1 画面ぶん奥。払っている間は途中の値も入る
    const camera = (at) => deck.style.setProperty('--_at', at);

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

    const render = () => {
      screens.forEach((s, i) => {
        s.dataset.state = i === index ? 'active' : i < index ? 'prev' : i > index + 3 ? 'far' : 'next';
        s.inert = i !== index;
        s.setAttribute('aria-hidden', i !== index);
      });
      dots.forEach((d, i) => d.setAttribute('aria-current', i === index));
      if (countEl) countEl.textContent = `${pad(index + 1)} / ${pad(last + 1)}`;
      // disabled にするとフォーカスが外れて ← / → が効かなくなるので、aria-disabled にする
      prevBtn?.setAttribute('aria-disabled', index === 0);
      nextBtn?.setAttribute('aria-disabled', index === last);
    };

    const go = (i) => {
      const to = Math.max(0, Math.min(last, i));
      // 動いている途中と、指を離した直後は、減速だけの曲線で勢いをつなぐ
      const moving = root.classList.contains('camera--drag') || screens.some((s) => s.getAnimations().length);
      root.classList.toggle('camera--loose', moving);
      root.classList.remove('camera--drag', 'camera--wait');
      camera(to);
      if (to === index) return;
      if (screens[index].contains(document.activeElement)) deck.focus({ preventScroll: true });
      index = to;
      render();
      if (calm.matches) deck.animate({ opacity: [.35, 1] }, 220);
    };
    const dive = () => go(index < last ? index + 1 : 0);   // 最後の画面では最初まで引き返す

    prevBtn?.addEventListener('click', () => go(index - 1));
    nextBtn?.addEventListener('click', () => go(index + 1));

    // キーボード：← / → は部品のどこにいても。Enter・Space は画面を選んでいるとき
    deck.tabIndex = 0;
    root.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest('input,select,textarea,[contenteditable]')) return;
      if (e.key === 'ArrowRight') go(index + 1);
      else if (e.key === 'ArrowLeft') go(index - 1);
      else if (e.target === deck && (e.key === 'Enter' || e.key === ' ')) dive();
      else return;
      e.preventDefault();
    });

    // 指・マウス・ペンは同じ道。縦の流しは touch-action:pan-y でブラウザに任せる
    deck.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button || e.target.closest(INNER)) return;
      drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, w: deck.clientWidth, on: false };
      deck.setPointerCapture(e.pointerId);
      root.classList.add('camera--press');
    });
    deck.addEventListener('pointermove', (e) => {
      if (!drag || !e.isPrimary) return;
      const dx = e.clientX - drag.x;
      drag.on ||= Math.hypot(dx, e.clientY - drag.y) >= 8;
      if (!drag.on || calm.matches) return;
      root.classList.add('camera--drag');
      let at = index - dx / drag.w * 1.2;
      if (at < 0) at *= .3;                                  // 端では重くなる
      else if (at > last) at = last + (at - last) * .3;
      camera(Math.max(index - 1, Math.min(index + 1, at)));
    });
    const release = (e) => {
      if (!drag || !e.isPrimary) return;
      const d = drag;
      drag = null;
      root.classList.remove('camera--press');
      if (!d.on) return;
      dragged = true;
      setTimeout(() => { dragged = false; });
      const dx = e.clientX - d.x, far = Math.abs(dx);
      const swiped = e.type === 'pointerup' && (far > d.w * .2 || (far > 24 && far / (e.timeStamp - d.t) > .4));
      go(swiped ? index - Math.sign(dx) : index);
    };
    deck.addEventListener('pointerup', release);
    deck.addEventListener('pointercancel', release);
    deck.addEventListener('dragstart', (e) => e.preventDefault());
    deck.addEventListener('click', (e) => { if (!dragged && !e.target.closest(INNER)) dive(); });

    screens.forEach((s, i) => {
      s.style.setProperty('--_i', i);
      s.style.zIndex = last - i + 1;
    });
    render();
    camera(calm.matches ? 0 : -.25);
    root.classList.add('camera--on');

    // 初めて画面に入ったとき、1 回だけ少し手前から最初の画面へ進んで見せる
    if (!calm.matches) {
      root.classList.add('camera--wait');   // それまでは動かさない（組み上がる途中を見せない）
      new IntersectionObserver((es, io) => {
        if (!es.some((e) => e.isIntersecting)) return;
        io.disconnect();
        root.classList.replace('camera--wait', 'camera--loose');
        camera(index);
      }, { rootMargin: '-35% 0px' }).observe(deck);   // 枠が画面の真ん中あたりに来たら
    }
  };

  document.querySelectorAll('[data-camera-deck]').forEach(init);
})();
