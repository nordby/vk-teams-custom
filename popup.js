// Popup — emoji preset picker only.
(() => {
  'use strict';
  const PRESETS = {
    default: ['👍', '🤡', '🤦', '🔥', '💩', '✨'],
    work: ['✅', '❌', '⚠️', '📌', '💡', '🎯'],
    positive: ['❤️', '😂', '😍', '🎉', '👏', '🔥'],
    memes: ['🤡', '💀', '🗿', '☠️', '👁️', '🤨'],
  };

  async function notifyTabs(reactions) {
    const tabs = await chrome.tabs.query({ url: 'https://webim.lesta.group/*' });
    for (const tab of tabs) {
      try {
        await chrome.tabs.sendMessage(tab.id, { action: 'reloadReactions', reactions });
      } catch {
        // tab without content script — ignore
      }
    }
  }

  function paint(name) {
    document.getElementById('preview').textContent = (PRESETS[name] || []).join(' ');
    document.querySelectorAll('.card').forEach((c) => {
      const active = c.dataset.preset === name;
      c.classList.toggle('active', active);
      c.querySelector('.check').style.visibility = active ? 'visible' : 'hidden';
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.sync.get(['selectedPreset'], (res) => paint(res.selectedPreset || 'default'));
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('click', () => {
        const name = card.dataset.preset;
        const reactions = PRESETS[name];
        chrome.storage.sync.set({ selectedPreset: name, customReactions: reactions }, () => {
          paint(name);
          notifyTabs(reactions);
        });
      });
    });
  });
})();
