// ============================================================
// REAL LINUX for Bitsbox  (v86 emulator, opens in about:blank)
// ------------------------------------------------------------
// HOW TO USE:
//   Paste ALL of this code into a new Bitsbox app, press Play.
//   You get a BLANK WHITE screen. Click ANYWHERE on it and a
//   new about:blank tab opens and boots REAL Linux in the
//   v86 x86 emulator (the same emulator as copy.sh/v86).
//   Click the Linux screen once so your keyboard goes to it,
//   wait for the boot text, then type at the prompt.
//
// WHAT IT LOADS (all from public CDNs, ~7 MB total):
//   * libv86.js + v86.wasm   - the emulator (jsDelivr / npm)
//   * seabios.bin/vgabios.bin - PC BIOS (jsDelivr / GitHub)
//   * linux.iso              - a small real Linux CD image
//                              (jsDelivr / copy/images repo)
//
// HONEST LIMITS:
//   * This IS real Linux running on an emulated PC, but NOT
//     modern Ubuntu: v86 is a 32-bit CPU, Ubuntu dropped
//     32-bit after 18.04, and modern Ubuntu is 64-bit only
//     and far too big/slow for v86. Newer 32-bit Linuxes
//     exist (Alpine 3.25 x86), but their download servers
//     block browser tabs from fetching the image (no CORS),
//     so this uses the newest small Linux image that a tab
//     is actually allowed to download. Text shell, no
//     desktop. 64-bit Linux cannot run in v86 at all.
//   * It needs internet: the emulator + Linux image download
//     from CDNs when you click. If the school filter blocks
//     cdn.jsdelivr.net, it will not boot - the tab says so.
//   * The about:blank tab needs popups allowed. If Bitsbox /
//     the school Chromebook sandbox blocks popups, clicking
//     shows a small message instead of opening a tab.
//   * NETWORK ("Wi-Fi"): a browser tab cannot use your Wi-Fi
//     card directly. This adds an emulated network card wired
//     to a public websocket relay (relay.widgetry.org), so
//     Linux gets internet THROUGH your connection if the
//     relay is up and the filter allows it. Inside Linux you
//     may need to bring the card up (try: dhcpcd / udhcpc).
//     It is not guaranteed and not your real Wi-Fi network.
//   * No saving: files you make inside Linux vanish when the
//     tab closes. No real files from your computer.
//   * Slow-ish: it is a whole PC emulated in JavaScript/Wasm.
// ============================================================

(function () {
  'use strict';

  // Paint the Bitsbox tablet plain white.
  try {
    if (typeof fill === 'function') fill('white');
  } catch (e) {}

  if (typeof document === 'undefined' || !document.body) return;

  var old = document.getElementById('bitsbox-linux-blank');
  if (old && old.parentNode) old.parentNode.removeChild(old);

  // Blank white screen covering the tablet. Nothing on it.
  var blank = document.createElement('div');
  blank.id = 'bitsbox-linux-blank';
  blank.style.cssText =
    'position:fixed;inset:0;background:#ffffff;z-index:2147483647;' +
    'cursor:pointer;margin:0;padding:0;';
  document.body.appendChild(blank);

  // The whole Linux page that gets written into about:blank.
  // (Built as a string so this one Bitsbox file is all you need.)
  function linuxPageHTML() {
    var CDN = 'https://cdn.jsdelivr.net';
    return '<!doctype html><html><head><meta charset="utf-8">' +
      '<title>Linux (v86)</title>' +
      '<style>' +
      'html,body{margin:0;padding:0;background:#000;height:100%;overflow:hidden}' +
      '#status{position:fixed;left:0;right:0;top:0;background:#222;color:#fff;' +
      'font:14px monospace;padding:6px 10px;z-index:10}' +
      '#screen_container{position:absolute;inset:30px 0 0 0;background:#000}' +
      '#screen_container canvas{display:block;margin:0 auto}' +
      '#screen_container div{white-space:pre;font:14px monospace;line-height:14px;color:#fff}' +
      '</style></head><body>' +
      '<div id="status">Loading v86 emulator...</div>' +
      '<div id="screen_container"><div></div><canvas style="display:none"></canvas></div>' +
      '<script src="' + CDN + '/npm/v86@0.5.424/build/libv86.js"><\/script>' +
      '<script>' +
      'var statusEl=document.getElementById("status");' +
      'function say(m){statusEl.textContent=m;}' +
      'window.addEventListener("error",function(e){' +
      '  say("Error: "+(e.message||"failed to load")+" - if this mentions a network/script, the CDN may be blocked.");});' +
      'if(typeof V86==="undefined"){' +
      '  say("Could not load the v86 emulator from cdn.jsdelivr.net - network/filter may be blocking it.");' +
      '}else{' +
      '  say("Downloading BIOS + Linux image (about 7 MB)...");' +
      '  var emulator=new V86({' +
      '    wasm_path:"' + CDN + '/npm/v86@0.5.424/build/v86.wasm",' +
      '    memory_size:128*1024*1024,' +
      '    vga_memory_size:8*1024*1024,' +
      '    screen_container:document.getElementById("screen_container"),' +
      '    bios:{url:"' + CDN + '/gh/copy/v86@master/bios/seabios.bin"},' +
      '    vga_bios:{url:"' + CDN + '/gh/copy/v86@master/bios/vgabios.bin"},' +
      '    cdrom:{url:"' + CDN + '/gh/copy/images@master/linux.iso"},' +
      '    net_device:{relay_url:"wss://relay.widgetry.org/"},' +
      '    autostart:true' +
      '  });' +
      '  emulator.add_listener("emulator-ready",function(){' +
      '    say("Linux is booting... click the screen, wait for the prompt, then type.");});' +
      '  emulator.add_listener("download-progress",function(e){' +
      '    if(e&&e.total){say("Downloading "+(e.file_name||"")+" "+' +
      '      Math.round(100*e.loaded/e.total)+"%");}});' +
      '  emulator.add_listener("download-error",function(e){' +
      '    say("Download failed: "+JSON.stringify(e)+" - CDN may be blocked by the filter.");});' +
      '  window.emulator=emulator;' +
      '}' +
      '<\/script></body></html>';
  }

  blank.addEventListener('click', function () {
    var win = null;
    try { win = window.open('about:blank', '_blank'); } catch (e) {}
    if (!win) {
      // Popup blocked: say so in tiny text, keep the white screen.
      blank.textContent =
        'Popup blocked - allow popups for Bitsbox, then click again.';
      blank.style.cssText +=
        'font:16px sans-serif;color:#888;text-align:center;padding-top:45vh;';
      return;
    }
    try {
      win.document.open();
      win.document.write(linuxPageHTML());
      win.document.close();
    } catch (e) {
      blank.textContent = 'Could not write to the new tab: ' + e.message;
      blank.style.cssText +=
        'font:16px sans-serif;color:#888;text-align:center;padding-top:45vh;';
    }
  });
})();
