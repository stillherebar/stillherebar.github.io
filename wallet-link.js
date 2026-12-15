/* Still Here: sign in from a phone browser (Safari, Chrome) with the Phantom or Solflare APP.
   Uses the wallets' official deeplink protocol: the site opens the app, the app asks the user
   to connect / sign, then sends the user back to this site with an encrypted answer.
   Nothing secret leaves the phone: a one-time key pair lives in localStorage only during sign-in.
   Needs tweetnacl (window.nacl). */
(function () {
  'use strict';
  const WALLETS = {
    phantom: { host: 'https://phantom.app/ul/v1/', keyParam: 'phantom_encryption_public_key', name: 'Phantom' },
    solflare: { host: 'https://solflare.com/ul/v1/', keyParam: 'solflare_encryption_public_key', name: 'Solflare' }
  };
  const KEY = 'sh_wl', TTL = 15 * 60 * 1000;

  // base58 (Bitcoin alphabet), enough for keys, nonces, payloads and signatures
  const ALPH = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function b58enc(bytes) {
    let zeros = 0;
    while (zeros < bytes.length && bytes[zeros] === 0) zeros++;
    const digits = [];
    for (let i = zeros; i < bytes.length; i++) {
      let carry = bytes[i];
      for (let j = 0; j < digits.length; j++) { carry += digits[j] << 8; digits[j] = carry % 58; carry = (carry / 58) | 0; }
      while (carry) { digits.push(carry % 58); carry = (carry / 58) | 0; }
    }
    return '1'.repeat(zeros) + digits.reverse().map((d) => ALPH[d]).join('');
  }
  function b58dec(str) {
    const bytes = [];
    for (const c of str) {
      let carry = ALPH.indexOf(c);
      if (carry < 0) throw new Error('bad base58');
      for (let j = 0; j < bytes.length; j++) { carry += bytes[j] * 58; bytes[j] = carry & 255; carry >>= 8; }
      while (carry) { bytes.push(carry & 255); carry >>= 8; }
    }
    let zeros = 0;
    while (zeros < str.length && str[zeros] === '1') zeros++;
    return Uint8Array.from(new Array(zeros).fill(0).concat(bytes.reverse()));
  }

  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && Date.now() - s.ts < TTL ? s : null; } catch (e) { return null; } };
  const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
  const clear = () => localStorage.removeItem(KEY);
  const base = () => location.origin + location.pathname;
  const qs = (o) => Object.keys(o).map((k) => k + '=' + encodeURIComponent(o[k])).join('&');
  const enc = (s) => new TextEncoder().encode(s);

  function open(shared, data, nonce) {
    const out = nacl.box.open.after(b58dec(data), b58dec(nonce), shared);
    if (!out) throw new Error('decrypt failed');
    return JSON.parse(new TextDecoder().decode(out));
  }

  // Step 1: open the wallet app to connect
  function start(kind) {
    const prev = load();
    if (prev && prev.step === 'connect' && Date.now() - prev.ts < 5000) return;
    const kp = nacl.box.keyPair();
    save({ kind, pk: b58enc(kp.publicKey), sk: b58enc(kp.secretKey), step: 'connect', ts: Date.now() });
    location.href = WALLETS[kind].host + 'connect?' + qs({
      app_url: location.origin, dapp_encryption_public_key: b58enc(kp.publicKey),
      redirect_link: base(), cluster: 'mainnet-beta'
    });
  }

  // Step 2: open the wallet app to sign the sign-in message (same format Supabase builds itself)
  function sign(statement) {
    const s = load();
    if (!s || s.step !== 'sign') throw new Error('not connected');
    if (!s.message || !s.msgTs || Date.now() - s.msgTs > 120000) {
      s.message = [
        location.host + ' wants you to sign in with your Solana account:', s.address, '',
        statement, '', 'Version: 1', 'URI: ' + base(), 'Issued At: ' + new Date().toISOString()
      ].join('\n');
      s.msgTs = Date.now();
    }
    const message = s.message;
    s.ts = Date.now(); save(s);
    const nonce = nacl.randomBytes(24);
    const payload = nacl.box.after(enc(JSON.stringify({ message: b58enc(enc(message)), session: s.session, display: 'utf8' })), nonce, b58dec(s.shared));
    location.href = WALLETS[s.kind].host + 'signMessage?' + qs({
      dapp_encryption_public_key: s.pk, nonce: b58enc(nonce), redirect_link: base(), payload: b58enc(payload)
    });
  }

  // Called on every page load: reads the wallet's answer from the URL, if any.
  // The wallet appends its answer to redirect_link. Read it tolerantly: some wallets add "?" even when
  // the link already has a query, so every "?" after the first is treated as "&".
  function answerParams() {
    const raw = location.href.split('#')[0], i = raw.indexOf('?');
    return new URLSearchParams(i >= 0 ? raw.slice(i + 1).split('?').join('&') : '');
  }
  function resume() {
    const p = answerParams();
    const s = load();
    const answered = p.has('data') || p.has('errorCode') || p.has('errorMessage');
    if (!answered) return s && s.step === 'sign' ? { state: 'connected', address: s.address, kind: s.kind } : { state: 'none' };
    const step = s ? (s.step === 'sign' && s.message ? 'sign' : s.step) : null;
    const keep = new URLSearchParams(); if (p.get('ref')) keep.set('ref', p.get('ref'));
    history.replaceState(null, '', base() + (keep.toString() ? '?' + keep : ''));
    if (!s || !step) return { state: p.has('data') && p.has('nonce') ? 'lost' : 'none' };      // a wallet's answer, but this browser did not ask: the wallet came back to another browser or tab
    if (p.get('errorCode') || p.get('errorMessage')) {
      const msg = p.get('errorMessage') || p.get('errorCode');
      if (step === 'connect') clear();
      return { state: 'error', error: 'wallet', step, address: s.address, rejected: p.get('errorCode') === '4001' || /reject|cancel|declin/i.test(msg), kind: s.kind };
    }
    try {
      if (step === 'connect') {
        const shared = nacl.box.before(b58dec(p.get(WALLETS[s.kind].keyParam)), b58dec(s.sk));
        const d = open(shared, p.get('data'), p.get('nonce'));
        Object.assign(s, { step: 'sign', shared: b58enc(shared), session: d.session, address: d.public_key, ts: Date.now() });
        save(s);
        return { state: 'connected', address: d.public_key, kind: s.kind };
      }
      if (step === 'sign') {
        const d = open(b58dec(s.shared), p.get('data'), p.get('nonce'));
        clear();
        return { state: 'signed', address: s.address, message: s.message, signature: b58dec(d.signature), kind: s.kind };
      }
    } catch (e) {
      clear();
      return { state: 'error', error: 'wallet' };
    }
    return { state: 'none' };
  }

  window.WalletLink = { start, sign, resume, reset: clear, name: (k) => (WALLETS[k] || WALLETS.phantom).name, ready: () => !!window.nacl };
})();
