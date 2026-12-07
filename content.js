// VK Teams Custom Emoji — content script for https://webim.lesta.group
(() => {
  'use strict';

  const RAPI_URL = 'https://u.lesta.group';
  const RAPI_VERSION = '125';
  const DEFAULT_REACTIONS = ['👍', '🤡', '🤦', '🔥', '💩', '✨'];

  let aimsid = null;
  let activePopup = null;
  let currentReactions = [...DEFAULT_REACTIONS];

  function loadReactions() {
    return new Promise((resolve) => {
      try {
        chrome.storage.sync.get(['customReactions'], (result) => {
          if (Array.isArray(result?.customReactions) && result.customReactions.length > 0) {
            currentReactions = result.customReactions.slice(0, 12);
          } else {
            currentReactions = [...DEFAULT_REACTIONS];
          }
          resolve();
        });
      } catch {
        currentReactions = [...DEFAULT_REACTIONS];
        resolve();
      }
    });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.action === 'reloadReactions' && Array.isArray(message.reactions)) {
      currentReactions = message.reactions;
      closePopup();
      sendResponse({ success: true });
    }
  });

  function getAimsid() {
    for (const cookie of document.cookie.split(';')) {
      const idx = cookie.indexOf('=');
      if (idx < 0) continue;
      const name = cookie.slice(0, idx).trim();
      if (name === 'aimsid') return decodeURIComponent(cookie.slice(idx + 1).trim());
    }
    const pattern = /\d{3}\.\d+\.\d+:[a-zA-Z0-9.@_-]+/;
    for (const store of [localStorage, sessionStorage]) {
      try {
        for (let i = 0; i < store.length; i++) {
          const key = store.key(i);
          const value = store.getItem(key);
          if (typeof value !== 'string') continue;
          const match = value.match(pattern);
          if (match) return match[0];
        }
      } catch {
        // storage may be inaccessible — ignore
      }
    }
    return null;
  }

  function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  function toast(text, ok = true) {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:fixed;top:20px;right:20px;padding:12px 16px;background:${ok ? '#2f9e44' : '#e03131'};color:#fff;border-radius:8px;z-index:10001;font:14px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.2)`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2800);
  }

  async function setReaction(messageId, chatId, reaction) {
    if (!aimsid) {
      aimsid = getAimsid();
      if (!aimsid) {
        toast('AIMSID not found — relogin to VK Teams', false);
        return;
      }
    }
    const body = `{"reqId":"${uuid()}","aimsid":"${aimsid}","params":{"msgId":${messageId},"chatId":"${chatId}","reactions":${JSON.stringify(currentReactions)},"reaction":"${reaction}"}}`;
    try {
      const res = await fetch(`${RAPI_URL}/api/v${RAPI_VERSION}/rapi/reaction/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/plain' },
        body,
      });
      const data = JSON.parse(await res.text());
      const code = data?.status?.code;
      if (code === 50000 || code === 20000) toast(`${reaction} sent`);
      else toast(`Error ${code ?? 'unknown'}`, false);
    } catch {
      toast('Network error', false);
    }
  }

  function closePopup() {
    if (activePopup) {
      activePopup.remove();
      activePopup = null;
    }
  }

  function openPicker(anchor, messageId, chatId) {
    closePopup();
    const popup = document.createElement('div');
    popup.className = 'vk-custom-emoji-picker';
    popup.style.cssText = 'position:fixed;background:#fff;border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.18);padding:10px;z-index:10000;display:flex;gap:4px';
    for (const emoji of currentReactions) {
      const btn = document.createElement('button');
      btn.textContent = emoji;
      btn.title = emoji;
      btn.style.cssText = 'font-size:24px;border:0;background:transparent;cursor:pointer;padding:8px;border-radius:8px';
      btn.onmouseenter = () => (btn.style.background = '#f1f3f5');
      btn.onmouseleave = () => (btn.style.background = 'transparent');
      btn.onclick = (e) => {
        e.stopPropagation();
        setReaction(messageId, chatId, emoji);
        closePopup();
      };
      popup.appendChild(btn);
    }
    document.body.appendChild(popup);
    const rect = anchor.getBoundingClientRect();
    const width = popup.offsetWidth || 300;
    let left = rect.right + 8;
    if (left + width > window.innerWidth) left = Math.max(8, rect.left - width - 8);
    popup.style.left = `${left}px`;
    popup.style.top = `${Math.max(8, Math.min(rect.top, window.innerHeight - 70))}px`;
    activePopup = popup;
    setTimeout(() => {
      const onDocClick = (e) => {
        if (!popup.contains(e.target)) {
          closePopup();
          document.removeEventListener('click', onDocClick);
        }
      };
      document.addEventListener('click', onDocClick);
    }, 50);
  }

  function addButton(msgEl) {
    if (msgEl.querySelector(':scope > .vk-custom-emoji-btn, .vk-custom-emoji-btn')) {
      if (msgEl.querySelector('.vk-custom-emoji-btn')) return;
    }
    const messageId = msgEl.getAttribute('data-arch-id');
    const chatId = msgEl.getAttribute('data-parent-chat-sn');
    if (!messageId || !chatId) return;
    const menu = msgEl.querySelector('.im-quick-menu-block');
    if (!menu) return;

    const btn = document.createElement('div');
    btn.className = 'vk-custom-emoji-btn';
    btn.title = 'Custom reaction';
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d="M10 2.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zm-1.25 3.125a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0zm7.5 0a1.25 1.25 0 1 1-2.5 0 1.25 1.25 0 0 1 2.5 0zM5.625 10a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zm8.75 0a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 13.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"/></svg>';
    btn.style.cssText = 'cursor:pointer;display:flex;align-items:center;justify-content:center;width:24px;height:24px;color:#818c99;border-radius:6px';
    btn.onmouseenter = () => (btn.style.color = '#3f8ae0');
    btn.onmouseleave = () => (btn.style.color = '#818c99');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openPicker(btn, messageId, chatId);
    }, true);
    menu.appendChild(btn);
  }

  function processMessages() {
    document.querySelectorAll('.imMessage, .im-message').forEach(addButton);
  }

  async function init() {
    await loadReactions();
    aimsid = getAimsid();
    processMessages();
    new MutationObserver(processMessages).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 1500));
  else setTimeout(init, 1500);
})();
