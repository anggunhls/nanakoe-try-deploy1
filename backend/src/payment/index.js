'use strict';
const crypto = require('node:crypto');
const config = require('../config');

const DEFAULT_METHODS = 'SP:qris:QRIS,BC:va:BCA Virtual Account,I1:va:BNI Virtual Account,BR:va:BRI Virtual Account,M2:va:Mandiri Virtual Account';
const METHODS = (process.env.DUITKU_METHODS || DEFAULT_METHODS).split(',').map((s) => {
  const [code, type, ...label] = s.split(':');
  return { code: code.trim(), type: type.trim(), label: label.join(':').trim() };
});

const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
const hmac = (s, key) => crypto.createHmac('sha256', String(key)).update(s).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

const simulator = {
  name: 'simulator',
  async createTransaction({ order, method, merchantOrderId }) {
    const ref = 'SIM' + crypto.randomBytes(5).toString('hex').toUpperCase();
    if (method.type === 'qris') return { reference: ref, qrString: `NANAKOE-SIMULASI|${merchantOrderId}|${order.total}` };
    const digits = String(order.customer_phone).replace(/^62/, '').padStart(12, '0').slice(-12);
    return { reference: ref, vaNumber: `8077${digits}` };
  },
  async checkStatus() { return null; },
  verifyCallback() { return false; },
};

const duitku = {
  name: 'duitku',
  base() { return config.duitku.sandbox ? 'https://sandbox.duitku.com' : 'https://passport.duitku.com'; },
  async post(path, body) {
    const res = await fetch(`${this.base()}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, data };
  },
  async createTransaction({ order, method, merchantOrderId, email }) {
    const { merchantCode, apiKey } = config.duitku;
    const minutesLeft = Math.max(1, Math.round((new Date(order.payment_deadline).getTime() - Date.now()) / 60000));
    const body = {
      merchantCode,
      paymentAmount: order.total,
      paymentMethod: method.code,
      merchantOrderId,
      productDetails: `Pesanan ${order.code} - NANAKOE`,
      email,
      phoneNumber: `0${String(order.customer_phone).replace(/^62/, '')}`,
      customerVaName: order.customer_name.slice(0, 20),
      itemDetails: order.items.map((i) => ({ name: i.name.slice(0, 50), price: i.unit_price * i.qty, quantity: i.qty })),
      callbackUrl: `${config.publicApiUrl}/api/v1/payments/duitku/callback`,
      returnUrl: `${config.publicWebUrl}/pesanan/${order.code}`,
      signature: md5(merchantCode + merchantOrderId + order.total + apiKey),
      expiryPeriod: minutesLeft,
    };
    const { data } = await this.post('/webapi/api/merchant/v2/inquiry', body);
    if (data.statusCode !== '00') throw new Error(`Duitku menolak transaksi (${data.statusMessage || data.Message || 'tidak diketahui'}).`);
    return { reference: data.reference, paymentUrl: data.paymentUrl, vaNumber: data.vaNumber || null, qrString: data.qrString || null };
  },
  async checkStatus(merchantOrderId) {
    const { merchantCode, apiKey } = config.duitku;
    const signatures = [hmac(merchantCode + merchantOrderId, apiKey), md5(merchantCode + merchantOrderId + apiKey)];
    for (const signature of signatures) {
      const { data } = await this.post('/webapi/api/merchant/transactionStatus', { merchantCode, merchantOrderId, signature });
      if (data && data.statusCode) return { paid: data.statusCode === '00', canceled: data.statusCode === '02', amount: Math.round(Number(data.amount)), reference: data.reference };
    }
    return null;
  },
  verifyCallback(b) {
    const { merchantCode, apiKey } = config.duitku;
    if (!b || !b.signature || b.merchantCode !== merchantCode) return false;
    const got = String(b.signature).toLowerCase();
    const base = `${b.merchantCode}${b.amount}${b.merchantOrderId}`;
    const v2 = `${base}${b.reference || ''}${b.paymentCode || ''}${b.resultCode || ''}${b.publisherOrderId || ''}`;
    return [md5(`${base}${apiKey}`), hmac(base, apiKey), hmac(v2, apiKey)].some((sig) => safeEq(sig, got));
  },
};

const provider = config.paymentProvider === 'duitku' ? duitku : simulator;
module.exports = { provider, METHODS, isSimulator: provider === simulator, md5, hmac, _duitku: duitku };
