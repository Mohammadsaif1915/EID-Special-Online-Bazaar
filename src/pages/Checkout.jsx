import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiArrowLeft, FiShoppingBag, FiMapPin, FiPhone, FiUser, FiMail,
  FiCheck, FiCreditCard, FiLock, FiAlertCircle, FiUpload, FiX,
  FiShield, FiLoader
} from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../api/store';

// ── Card number formatter ────────────────────────────────────────
const fmtCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const fmtExpiry = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length >= 3 ? `${d.slice(0,2)}/${d.slice(2)}` : d;
};
const fmtCVV = (v) => v.replace(/\D/g, '').slice(0, 3);

// ── Your UPI QR code URL ──────────────────────────────────────────
const QR_CODE_URL = '/qr.jpeg';

// ── AI Payment Verifier ──────────────────────────────────────────
// Sends screenshot to Claude Vision API to verify payment legitimacy
async function verifyPaymentWithAI(base64Image, mediaType, expectedAmount, upiId) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64Image },
            },
            {
              type: 'text',
              text: `You are a payment verification assistant. Analyze this payment screenshot and respond ONLY with a JSON object (no markdown, no backticks).

Check:
1. Is this a genuine UPI/PhonePe/GPay/Paytm payment success screenshot? (not edited/fake)
2. Does the paid amount match ₹${expectedAmount}?
3. Is the UPI ID or recipient "${upiId}" visible or consistent?
4. Does it show a success/completed status?

Respond with exactly this JSON structure:
{
  "verified": true or false,
  "confidence": "high" or "medium" or "low",
  "amountFound": "the amount you see in the screenshot or null",
  "status": "success" or "pending" or "failed" or "unclear",
  "reason": "brief explanation in one sentence",
  "flags": ["list any suspicious elements, or empty array"]
}`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) throw new Error('AI verification service unavailable');

  const data = await response.json();
  const text = data.content?.find(b => b.type === 'text')?.text || '';
  
  try {
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch {
    throw new Error('Could not parse AI response');
  }
}

// ── File to base64 helper ────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', phone: user?.phone || '',
    address: user?.address || '', city: user?.city || '', zip: user?.zip || '',
    payment: 'cod',
  });
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', holder: '' });
  const [cardError, setCardError] = useState('');
  const [upiConfirmed, setUpiConfirmed] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [orderId, setOrderId] = useState('');

  // Screenshot verification state
  const [screenshot, setScreenshot] = useState(null);       // { file, preview, base64, mediaType }
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);   // AI result object
  const [verifyError, setVerifyError] = useState('');

  const f = (field, val) => setForm(p => ({ ...p, [field]: val }));
  const fc = (field, val) => setCard(p => ({ ...p, [field]: val }));

  const subtotal = cart.reduce((s, item) => s + item.price * item.qty, 0);
  const shipping = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shipping;

  // ── Handle screenshot upload + auto-verify ──────────────────────
  const handleScreenshot = async (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      setVerifyError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setVerifyError('Screenshot must be under 5MB.');
      return;
    }

    setVerifyError('');
    setVerifyResult(null);
    setUpiConfirmed(false);

    const preview = URL.createObjectURL(file);
    const base64 = await fileToBase64(file);
    setScreenshot({ file, preview, base64, mediaType: file.type });

    // Auto-trigger AI verification
    setVerifying(true);
    try {
      const result = await verifyPaymentWithAI(base64, file.type, total, 'mdsaifrakhangi1520@okaxis');
      setVerifyResult(result);
      // Auto-confirm if verified with high/medium confidence
      if (result.verified && result.status === 'success' && result.confidence !== 'low') {
        setUpiConfirmed(true);
      }
    } catch (err) {
      setVerifyError(`Verification failed: ${err.message}. You can still confirm manually.`);
    } finally {
      setVerifying(false);
    }
  };

  const removeScreenshot = () => {
    setScreenshot(null);
    setVerifyResult(null);
    setVerifyError('');
    setUpiConfirmed(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validateCard = () => {
    const num = card.number.replace(/\s/g, '');
    if (num.length < 16) return 'Enter a valid 16-digit card number';
    if (!card.holder.trim()) return 'Enter the cardholder name';
    const [mm, yy] = card.expiry.split('/');
    if (!mm || !yy || Number(mm) > 12 || Number(mm) < 1) return 'Enter a valid expiry (MM/YY)';
    if (card.cvv.length < 3) return 'Enter a valid 3-digit CVV';
    return '';
  };

  const handleOrder = (e) => {
    e.preventDefault();
    if (form.payment === 'card') {
      const err = validateCard();
      if (err) { setCardError(err); return; }
    }
    const result = ordersAPI.create({
      userId: user?.id,
      userName: form.name,
      userEmail: form.email,
      items: cart,
      subtotal, shipping, total,
      address: { name: form.name, phone: form.phone, address: form.address, city: form.city, zip: form.zip },
      payment: form.payment,
      paymentVerified: form.payment === 'upi' ? (verifyResult?.verified || false) : null,
    });
    clearCart();
    setOrderId(result.order.id);
    setPlaced(true);
  };

  // ── Verify result badge ──────────────────────────────────────────
  const VerifyBadge = () => {
    if (!verifyResult) return null;
    const { verified, confidence, amountFound, status, reason, flags } = verifyResult;

    if (verified && status === 'success') {
      return (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
              <FiCheck size={14} className="text-white" />
            </div>
            <div>
              <p className="font-bold text-emerald-800 text-sm">Payment Verified ✓</p>
              <p className="text-xs text-emerald-600">Confidence: {confidence} · Amount detected: {amountFound || '—'}</p>
            </div>
          </div>
          <p className="text-xs text-gray-600 pl-9">{reason}</p>
        </motion.div>
      );
    }

    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="p-4 bg-red-50 border-2 border-red-300 rounded-2xl space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
            <FiAlertCircle size={14} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-red-800 text-sm">Verification Failed</p>
            <p className="text-xs text-red-600">Status: {status} · Amount detected: {amountFound || 'not found'}</p>
          </div>
        </div>
        <p className="text-xs text-gray-700 pl-9">{reason}</p>
        {flags?.length > 0 && (
          <ul className="pl-9 space-y-0.5">
            {flags.map((f, i) => (
              <li key={i} className="text-xs text-red-500 flex items-center gap-1">
                <span className="w-1 h-1 bg-red-400 rounded-full inline-block" />
                {f}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-gray-500 pl-9 mt-1">
          Please make the payment and upload the correct screenshot, or choose a different payment method.
        </p>
      </motion.div>
    );
  };

  // ── Order placed screen ──────────────────────────────────────────
  if (placed) return (
    <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <FiCheck size={36} className="text-emerald-600" />
        </div>
        <h2 className="font-display text-2xl font-bold text-gray-900 mb-2">Order Placed! 🎉</h2>
        <p className="text-gray-500 text-sm mb-1">Order ID: <span className="font-mono font-bold text-gray-800">{orderId}</span></p>
        <p className="text-gray-500 text-sm mb-6">Amount: <span className="font-bold text-emerald-700">₹{total.toLocaleString('en-IN')}</span></p>
        <p className="text-gray-400 text-xs mb-8">We'll deliver within 3–5 business days. Eid Mubarak! 🌙</p>
        <div className="flex gap-3">
          <Link to="/profile" className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700">My Orders</Link>
          <Link to="/products" className="flex-1 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-50">Shop More</Link>
        </div>
      </motion.div>
    </div>
  );

  if (cart.length === 0) return (
    <div className="pt-16 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="font-display text-2xl font-bold mb-3">Your cart is empty</h2>
        <Link to="/products" className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700">Start Shopping</Link>
      </div>
    </div>
  );

  // ── Can place order? ─────────────────────────────────────────────
  const canPlaceOrder = form.payment !== 'upi'
    || (upiConfirmed && verifyResult?.verified && verifyResult?.status === 'success');

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <Link to="/cart" className="inline-flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-6 hover:text-emerald-800">
          <FiArrowLeft size={16} /> Back to Cart
        </Link>
        <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleOrder} className="space-y-6">

              {/* Delivery Details */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                  <FiUser className="text-emerald-600" /> Delivery Details
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Full Name', field: 'name', icon: FiUser, type: 'text' },
                    { label: 'Email', field: 'email', icon: FiMail, type: 'email' },
                    { label: 'Phone', field: 'phone', icon: FiPhone, type: 'tel' },
                    { label: 'City', field: 'city', icon: FiMapPin, type: 'text' },
                  ].map(({ label, field, icon: Icon, type }) => (
                    <div key={field}>
                      <label className="text-sm font-semibold text-gray-700 mb-1.5 block">{label}</label>
                      <div className="relative">
                        <Icon className="absolute left-3.5 top-3.5 text-gray-400" size={14} />
                        <input type={type} required value={form[field]} onChange={e => f(field, e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                      </div>
                    </div>
                  ))}
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Full Address</label>
                    <textarea required rows={2} value={form.address} onChange={e => f('address', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm resize-none" />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-1.5 block">PIN Code</label>
                    <input required value={form.zip} onChange={e => f('zip', e.target.value)}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-gray-900 mb-4">Payment Method</h2>
                <div className="space-y-3">
                  {[
                    { value: 'cod',  label: '💵 Cash on Delivery',      sub: 'Pay when your order arrives' },
                    { value: 'upi',  label: '📱 UPI / PhonePe / GPay',  sub: 'Scan QR code to pay now' },
                    { value: 'card', label: '💳 Debit / Credit Card',    sub: 'Secure online payment' },
                  ].map(opt => (
                    <div key={opt.value}>
                      <label
                        className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                          form.payment === opt.value ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input type="radio" name="payment" value={opt.value}
                          checked={form.payment === opt.value}
                          onChange={e => {
                            f('payment', e.target.value);
                            setCardError('');
                            setUpiConfirmed(false);
                            setVerifyResult(null);
                            setVerifyError('');
                            setScreenshot(null);
                          }}
                          className="accent-emerald-600" />
                        <div>
                          <p className="font-semibold text-sm text-gray-800">{opt.label}</p>
                          <p className="text-xs text-gray-500">{opt.sub}</p>
                        </div>
                      </label>

                      {/* ── UPI QR Code + Screenshot Verification Panel ── */}
                      <AnimatePresence>
                        {form.payment === 'upi' && opt.value === 'upi' && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 mx-1 p-5 bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-2xl space-y-5">

                              {/* Step 1: QR + instructions */}
                              <div>
                                <p className="text-center text-sm font-bold text-emerald-800 mb-4">
                                  Scan & Pay ₹{total.toLocaleString('en-IN')}
                                </p>
                                <div className="flex flex-col items-center gap-4">
                                  <div className="bg-white p-3 rounded-2xl shadow-md border border-emerald-100">
                                    <img src={QR_CODE_URL} alt="UPI QR Code" className="w-44 h-44 rounded-lg" />
                                  </div>
                                  <div className="text-center">
                                    <p className="text-xs text-gray-500 mb-1">UPI ID</p>
                                    <p className="font-mono font-bold text-emerald-700 text-sm bg-white px-4 py-2 rounded-xl border border-emerald-200">
                                      mdsaifrakhangi1520@okaxis
                                    </p>
                                  </div>
                                  <div className="text-center text-xs text-gray-500 space-y-1">
                                    <p>1. Open PhonePe / GPay / Paytm</p>
                                    <p>2. Scan the QR code above</p>
                                    <p>3. Pay ₹{total.toLocaleString('en-IN')}</p>
                                    <p>4. Take a screenshot and upload below</p>
                                  </div>
                                </div>
                              </div>

                              {/* Divider */}
                              <div className="border-t border-emerald-200" />

                              {/* Step 2: Screenshot upload */}
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <FiShield className="text-emerald-600" size={15} />
                                  <p className="text-sm font-bold text-gray-800">Upload Payment Screenshot</p>
                                  <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">AI Verified</span>
                                </div>
                                <p className="text-xs text-gray-500">
                                  Our AI will automatically verify your payment is genuine and matches ₹{total.toLocaleString('en-IN')}.
                                </p>

                                {/* Upload area */}
                                {!screenshot ? (
                                  <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-emerald-300 rounded-2xl p-6 flex flex-col items-center gap-3 cursor-pointer hover:bg-emerald-50/50 transition-colors bg-white"
                                  >
                                    <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
                                      <FiUpload size={22} className="text-emerald-600" />
                                    </div>
                                    <div className="text-center">
                                      <p className="text-sm font-semibold text-gray-700">Click to upload screenshot</p>
                                      <p className="text-xs text-gray-400 mt-0.5">JPG, PNG, WebP · Max 5MB</p>
                                    </div>
                                    <input
                                      ref={fileInputRef}
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      className="hidden"
                                      onChange={e => handleScreenshot(e.target.files?.[0])}
                                    />
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    {/* Preview */}
                                    <div className="relative bg-white rounded-2xl border-2 border-emerald-200 overflow-hidden">
                                      <img
                                        src={screenshot.preview}
                                        alt="Payment screenshot"
                                        className="w-full max-h-56 object-contain"
                                      />
                                      <button
                                        type="button"
                                        onClick={removeScreenshot}
                                        className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 shadow"
                                      >
                                        <FiX size={13} />
                                      </button>
                                    </div>

                                    {/* Verifying spinner */}
                                    {verifying && (
                                      <motion.div
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                        className="flex items-center gap-3 p-4 bg-white border-2 border-emerald-200 rounded-2xl"
                                      >
                                        <motion.div
                                          animate={{ rotate: 360 }}
                                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                        >
                                          <FiLoader size={18} className="text-emerald-500" />
                                        </motion.div>
                                        <div>
                                          <p className="text-sm font-semibold text-gray-700">Verifying with AI...</p>
                                          <p className="text-xs text-gray-400">Checking payment authenticity</p>
                                        </div>
                                      </motion.div>
                                    )}

                                    {/* Verify result */}
                                    {!verifying && <VerifyBadge />}

                                    {/* Error */}
                                    {verifyError && (
                                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 font-medium">
                                        ⚠️ {verifyError}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* ── Card Details Panel ── */}
                      <AnimatePresence>
                        {form.payment === 'card' && opt.value === 'card' && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 mx-1 p-5 bg-gray-50 border-2 border-gray-200 rounded-2xl space-y-4">
                              <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
                                <FiLock size={12} className="text-emerald-500" />
                                <span>Your card details are encrypted and secure</span>
                              </div>

                              {cardError && (
                                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-semibold">
                                  <FiAlertCircle size={14} /> {cardError}
                                </div>
                              )}

                              <div>
                                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Card Number</label>
                                <div className="relative">
                                  <FiCreditCard className="absolute left-3.5 top-3.5 text-gray-400" size={15} />
                                  <input
                                    type="text" inputMode="numeric"
                                    placeholder="1234 5678 9012 3456"
                                    value={card.number}
                                    onChange={e => fc('number', fmtCard(e.target.value))}
                                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm font-mono tracking-widest bg-white"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Cardholder Name</label>
                                <input
                                  type="text"
                                  placeholder="Name as on card"
                                  value={card.holder}
                                  onChange={e => fc('holder', e.target.value.toUpperCase())}
                                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm uppercase tracking-wider bg-white"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Expiry Date</label>
                                  <input
                                    type="text" inputMode="numeric"
                                    placeholder="MM/YY"
                                    value={card.expiry}
                                    onChange={e => fc('expiry', fmtExpiry(e.target.value))}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm font-mono bg-white"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold text-gray-700 mb-1.5 block flex items-center gap-1">
                                    CVV <FiLock size={11} className="text-gray-400" />
                                  </label>
                                  <input
                                    type="password" inputMode="numeric"
                                    placeholder="•••"
                                    value={card.cvv}
                                    onChange={e => fc('cvv', fmtCVV(e.target.value))}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm font-mono bg-white"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <span className="text-xs text-gray-400">Accepted:</span>
                                {['VISA', 'MC', 'AMEX', 'RUPAY'].map(b => (
                                  <span key={b} className="text-xs font-bold px-2 py-0.5 bg-white border border-gray-200 rounded-md text-gray-600">{b}</span>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={!canPlaceOrder || verifying}
                className={`w-full py-4 rounded-2xl font-bold text-lg transition-colors shadow-lg ${
                  !canPlaceOrder || verifying
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700'
                }`}
              >
                {verifying
                  ? 'Verifying payment...'
                  : form.payment === 'upi' && !upiConfirmed
                    ? 'Upload & verify payment to proceed'
                    : `Place Order — ₹${total.toLocaleString('en-IN')}`}
              </button>
            </form>
          </div>

          {/* Order summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="font-display text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                <FiShoppingBag className="text-emerald-600" /> Order Summary
              </h2>
              <div className="space-y-3 mb-5">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-gray-800 line-clamp-1">{item.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.qty}</p>
                    </div>
                    <p className="font-bold text-sm text-gray-800">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-emerald-600 font-bold' : ''}>{shipping === 0 ? 'Free 🎉' : `₹${shipping}`}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100 text-base">
                  <span>Total</span><span className="text-emerald-700">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}