# Bitsbox Linux (v86)

Real Linux in Bitsbox, using the [v86](https://github.com/copy/v86) x86 emulator.

## Use it

1. Copy all of [`bitsbox-linux.js`](bitsbox-linux.js).
2. Paste it into a new [Bitsbox](https://www.bitsbox.com/) app and press Play.
3. You get a blank white screen. Click anywhere.
4. A new `about:blank` tab opens and boots Linux. Click the Linux screen so your keyboard goes to it, wait for the prompt, then type.

You can also open [`index.html`](index.html) directly in a browser to boot the same Linux without Bitsbox.

## What it loads

All from public CDNs (~7 MB total), nothing is bundled in this repo:

- `libv86.js` + `v86.wasm` — the emulator (jsDelivr / npm `v86`)
- `seabios.bin` / `vgabios.bin` — PC BIOS (jsDelivr / copy/v86)
- `linux.iso` — a small real Linux CD image (jsDelivr / copy/images)

## Honest limits

- This **is** real Linux on an emulated PC, but **not modern Ubuntu**. v86 is a 32-bit CPU; Ubuntu dropped 32-bit after 18.04 and modern Ubuntu is 64-bit only and far too big/slow for v86. 64-bit Linux cannot run in v86 at all. This is a small text-shell Linux, no desktop.
- It needs internet. If a school/work filter blocks `cdn.jsdelivr.net`, it will not boot — the tab says so.
- The `about:blank` tab needs popups allowed. If Bitsbox or a managed Chromebook sandbox blocks popups, clicking shows a small message instead.
- **Network:** a browser tab cannot use your Wi-Fi card directly. This adds an emulated network card wired to a public websocket relay (`relay.widgetry.org`), so Linux may get internet *through* your connection if the relay is up and the filter allows it. Inside Linux you may need to bring the card up (`dhcpcd` / `udhcpc`). It is not guaranteed and it is not your real Wi-Fi network.
- No saving: files made inside Linux vanish when the tab closes. No access to your real files.
- Slow-ish: a whole PC emulated in JavaScript/WebAssembly.

## License

MIT — see [LICENSE](LICENSE). v86 and the Linux image belong to their respective projects.
