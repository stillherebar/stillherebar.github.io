/* Still Here: the tip jar. A plain SOL transfer from the guest's wallet straight to CONFIG.tipAddress.
   The site never touches the money: the wallet shows the sum and the address, the guest confirms there. */
(function () {
  'use strict';
  const SUMS = [0.02, 0.05, 0.1, 0.5];
  const WEB3 = { src: 'https://cdn.jsdelivr.net/npm/@solana/web3.js@1.98.4/lib/index.iife.min.js', sri: 'sha384-I45YF+S0YGWIolUyTksLk9TNtTqaDgZg8e6T1OoBoJvvFmphqYNIPZw3Kl0TkZNN' };
  let busyNow = false, back = null;

  let lib = null;
  function web3() { // half a megabyte: loaded only when somebody really tips
    if (window.solanaWeb3) return Promise.resolve(window.solanaWeb3);
    if (!lib) lib = new Promise((ok, no) => { const s = document.createElement('script'); s.src = WEB3.src; s.integrity = WEB3.sri; s.crossOrigin = 'anonymous'; s.onload = () => ok(window.solanaWeb3); s.onerror = () => { lib = null; s.remove(); no(new Error('net')); }; document.head.append(s); });
    return lib;
  }
  const amount = () => { const s = $('tipAmount').value.trim().replace(',', '.'); const n = /^\d+(\.\d{1,9})?$/.test(s) ? Number(s) : NaN; return n >= 0.001 && n <= 100 ? n : null; };
  const say = (text, bad) => { $('tipMsg').textContent = text || ''; $('tipMsg').classList.toggle('info', !bad); $('tipMsg').dataset.ico = bad ? 'warn' : 'info'; };

  function render() {
    const n = amount(), ph = walletProvider('phantom'), sf = walletProvider('solflare'), mob = isMobile && !ph && !sf, open = !!CONFIG.tipAddress;
    $('tipPay').hidden = !open; $('tipSoon').hidden = open; if (!open) return;
    $('tipSums').querySelectorAll('button').forEach((b) => b.classList.toggle('on', Number(b.dataset.n) === n));
    $('tipPhantom').hidden = !ph; $('tipSolflare').hidden = !sf; $('tipSolflare').classList.toggle('ghost', !!ph);
    if (!busyNow) { $('tipPhantom').textContent = t('tips_send', { n: n || '…', w: 'Phantom' }); $('tipSolflare').textContent = t('tips_send', { n: n || '…', w: 'Solflare' }); }
    $('tipPhantom').disabled = $('tipSolflare').disabled = busyNow;
    $('tipNoWallet').hidden = !!(ph || sf || mob);
    // sums and the amount field only make sense when a wallet can send them; without one: the address, Copy, and the wallet apps (phone)
    const canSend = !!(ph || sf);
    $('tipSums').hidden = !canSend; $('tipAmount').parentElement.hidden = !canSend;
    const here = encodeURIComponent(location.origin + location.pathname + '?tips=' + (n || 1)), org = encodeURIComponent(location.origin);
    $('tipOpenPhantom').hidden = $('tipOpenSolflare').hidden = !mob;
    $('tipOpenPhantom').href = 'https://phantom.app/ul/browse/' + here + '?ref=' + org; $('tipOpenSolflare').href = 'https://solflare.com/ul/v1/browse/' + here + '?ref=' + org;
    $('tipOpenPhantom').textContent = t('tips_open', { w: 'Phantom' }); $('tipOpenSolflare').textContent = t('tips_open', { w: 'Solflare' });
    $('tipAddr').textContent = CONFIG.tipAddress;
  }
  function open() {
    if (!$('tipModal').hidden) return;
    back = document.activeElement; say(''); $('tipTx').hidden = true; $('tipModal').hidden = false; $('personCard').hidden = true; $('tip').hidden = true;
    document.body.classList.add('modal-open'); render();
    setTimeout(() => { try { $('closeTips').focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 30);
  }
  function close() {
    if ($('tipModal').hidden) return;
    $('tipModal').hidden = true; document.body.classList.remove('modal-open');
    if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  async function send(kind) {
    if (busyNow) return;
    const n = amount(), provider = walletProvider(kind); $('tipTx').hidden = true;
    if (!n) { say(t('tips_bad'), true); return; }
    if (!provider || !CONFIG.tipAddress) return;
    busyNow = true; say(t('tips_wait')); render();
    let asked = false;
    try {
      const w3 = await web3();
      await provider.connect();
      const from = new w3.PublicKey(provider.publicKey.toString()), to = new w3.PublicKey(CONFIG.tipAddress);
      const r = sb ? await sb.rpc('tip_blockhash') : {};
      if (!r.data) throw new Error('net');
      const tx = new w3.Transaction({ feePayer: from, recentBlockhash: r.data }).add(w3.SystemProgram.transfer({ fromPubkey: from, toPubkey: to, lamports: Math.round(n * 1e9) }));
      asked = true;
      const res = await provider.signAndSendTransaction(tx), sig = typeof res === 'string' ? res : res && res.signature;
      say(t('tips_ok', { n }));
      if (sig) { $('tipTx').href = 'https://solscan.io/tx/' + encodeURIComponent(sig); $('tipTx').hidden = false; }
      Bar.tipped(); if (Bar.say) Bar.say(t('tips_thanks'));
    } catch (e) {
      const no = e && (e.code === 4001 || /reject|cancel|denied|declin/i.test(e.message || ''));
      say(t(no ? 'tips_no' : asked ? 'tips_fail' : 'tips_net'), true);
    }
    busyNow = false; render();
  }
  for (const n of SUMS) { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.n = n; b.textContent = n; b.addEventListener('click', () => { $('tipAmount').value = n; say(''); render(); }); $('tipSums').append(b); }
  $('tipAmount').value = '0.05';
  $('tipAmount').addEventListener('input', () => { say(''); render(); });
  $('tipPhantom').addEventListener('click', () => send('phantom')); $('tipSolflare').addEventListener('click', () => send('solflare'));
  $('closeTips').addEventListener('click', close); $('tipLink').addEventListener('click', open);
  $('tipModal').addEventListener('click', (e) => { if (e.target === $('tipModal')) close(); });
  $('tipCopy').addEventListener('click', async () => {
    let ok = true; try { await navigator.clipboard.writeText(CONFIG.tipAddress); } catch (e) { const s = getSelection(); s.selectAllChildren($('tipAddr')); ok = document.execCommand('copy'); }
    if (ok) { $('tipCopy').textContent = t('copied'); setTimeout(() => { $('tipCopy').textContent = t('copy'); }, 1500); }
  });
  window.Tips = { open, close, render };
  const asked = new URLSearchParams(location.search).get('tips');       // opened from the phone browser: the sum comes along, the guest still confirms it
  if (asked) { const v = Number(asked); if (v >= 0.001 && v < 1) $('tipAmount').value = v; setTimeout(open, 400); }
})();
