# VK Teams Custom Emoji

Minimal Chrome extension (Manifest V3) that adds custom emoji reactions to VK Teams web client at `https://webim.lesta.group/`.

## Files

- `manifest.json` — MV3, `storage` only, matches only `webim.lesta.group`
- `content.js` — button in `.im-quick-menu-block`, emoji picker, RAPI `reaction/add` via `https://u.lesta.group`
- `popup.html` / `popup.js` — 4 emoji presets stored in `chrome.storage.sync`
- `icon48.png` / `icon128.png`

No background worker, no AI, no call recording, no activation gate.

## Install

1. `chrome://extensions/` → Developer mode → Load unpacked → this folder.
2. Open `https://webim.lesta.group/`, hover a message, click the emoji button.

## Presets

- Default: 👍 🤡 🤦 🔥 💩 ✨
- Work: ✅ ❌ ⚠️ 📌 💡 🎯
- Positive: ❤️ 😂 😍 🎉 👏 🔥
- Memes: 🤡 💀 🗿 ☠️ 👁️ 🤨
