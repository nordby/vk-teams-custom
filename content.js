(() => {
  const E = ['👍', '🤡', '🤦', '🔥', '💩', '✨'];
  const API = 'https://u.lesta.group/api/v125/rapi/reaction/add';
  let sid = null;
  let pop = null;
  const sidOf = () => document.cookie.match(/aimsid=([^;]+)/)?.[1];
  const close = () => {
    pop?.remove();
    pop = null;
  };
  const send = (m, c, e) => {
    sid ||= sidOf();
    if (!sid) return;
    const b = `{"reqId":"${crypto.randomUUID()}",` +
      `"aimsid":"${sid}","params":{"msgId":${m},` +
      `"chatId":"${c}","reactions":${JSON.stringify(E)},` +
      `"reaction":"${e}"}}`;
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: b,
    }).catch(() => {});
  };
  const open = (btn, m, c) => {
    close();
    pop = document.createElement('div');
    pop.style.cssText = 'position:fixed;background:#fff;' +
      'border-radius:10px;padding:6px;z-index:9999;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.2);display:flex';
    for (const e of E) {
      const b = document.createElement('button');
      b.textContent = e;
      b.style.cssText = 'font-size:22px;border:0;' +
        'background:none;cursor:pointer;padding:4px';
      b.onclick = (ev) => {
        ev.stopPropagation();
        send(m, c, e);
        close();
      };
      pop.append(b);
    }
    document.body.append(pop);
    const r = btn.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(r.right + 6,
      innerWidth - 240)) + 'px';
    pop.style.top = Math.max(8, Math.min(r.top,
      innerHeight - 60)) + 'px';
    setTimeout(() => document.addEventListener('click',
      function h(ev) {
        if (!pop?.contains(ev.target)) {
          close();
          document.removeEventListener('click', h);
        }
      }), 50);
  };
  const add = (m) => {
    if (m.querySelector('.vk-e')) return;
    const mid = m.getAttribute('data-arch-id');
    const cid = m.getAttribute('data-parent-chat-sn');
    const menu = m.querySelector('.im-quick-menu-block');
    if (!mid || !cid || !menu) return;
    const b = document.createElement('div');
    b.className = 'vk-e';
    b.textContent = '😀';
    b.title = 'Emoji';
    b.style.cssText = 'cursor:pointer;font-size:16px;' +
      'width:22px;text-align:center';
    b.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      open(b, mid, cid);
    };
    menu.append(b);
  };
  const all = () => document.querySelectorAll('.imMessage')
    .forEach(add);
  setTimeout(() => {
    all();
    new MutationObserver(all).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }, 1500);
})();
