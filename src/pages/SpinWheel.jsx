import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';

const PRIZES = [
  { label: '5% OFF', code: 'SPIN5', color: '#059669', bg: '#ecfdf5' },
  { label: 'TRY AGAIN', code: null, color: '#6b7280', bg: '#f9fafb' },
  { label: '10% OFF', code: 'SPIN10', color: '#b45309', bg: '#fef3c7' },
  { label: 'FREE SHIP', code: 'FREESHIP', color: '#0f766e', bg: '#f0fdfa' },
  { label: '15% OFF', code: 'SPIN15', color: '#be123c', bg: '#fff1f2' },
  { label: 'TRY AGAIN', code: null, color: '#6b7280', bg: '#f9fafb' },
  { label: '20% OFF', code: 'SPIN20', color: '#7c3aed', bg: '#f5f3ff' },
  { label: 'GIFT BOX', code: 'GIFTBOX', color: '#c2410c', bg: '#fff7ed' },
];

export default function SpinWheel() {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState(null);
  const [spinsLeft, setSpinsLeft] = useState(3);
  const canvasRef = useRef(null);

  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 10;
    const arc = (2 * Math.PI) / PRIZES.length;

    PRIZES.forEach((prize, i) => {
      const start = arc * i - Math.PI / 2;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.fillStyle = i % 2 === 0 ? '#059669' : '#047857';
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px Nunito, sans-serif';
      ctx.fillText(prize.label, r - 12, 5);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☽', cx, cy);
  };

  useState(() => { setTimeout(drawWheel, 100); }, []);

  const spin = () => {
    if (spinning || spinsLeft === 0) return;
    const extra = 360 * (5 + Math.floor(Math.random() * 5));
    const offset = Math.floor(Math.random() * 360);
    const newRot = rotation + extra + offset;
    const prizeIdx = Math.floor(((360 - (newRot % 360)) / (360 / PRIZES.length))) % PRIZES.length;

    setSpinning(true);
    setRotation(newRot);
    setSpinsLeft(s => s - 1);

    setTimeout(() => {
      setSpinning(false);
      setPrize(PRIZES[prizeIdx]);
      if (PRIZES[prizeIdx].code) {
        confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 }, colors: ['#f59e0b', '#059669', '#fff'] });
      }
    }, 4000);
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50 flex flex-col items-center">
      <div className="w-full bg-gradient-to-r from-rose-600 to-rose-700 text-white py-10 text-center islamic-pattern">
        <h1 className="font-display text-4xl font-bold mb-2">🎡 Spin & Win</h1>
        <p className="text-rose-200">Spin the wheel for exclusive Eid discounts!</p>
      </div>

      <div className="max-w-lg mx-auto px-4 py-10 text-center">
        {/* Spins left */}
        <div className="flex justify-center gap-2 mb-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm ${i < spinsLeft ? 'bg-amber-400 border-amber-400 text-amber-900' : 'bg-gray-100 border-gray-200 text-gray-300'}`}>
              {i < spinsLeft ? '✦' : '○'}
            </div>
          ))}
          <span className="text-sm text-gray-600 font-semibold ml-2 self-center">{spinsLeft} spin{spinsLeft !== 1 ? 's' : ''} left</span>
        </div>

        {/* Wheel */}
        <div className="relative flex justify-center mb-6">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
            <div className="w-0 h-0" style={{ borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '24px solid #f59e0b' }} />
          </div>
          <motion.canvas ref={canvasRef} width={280} height={280}
            animate={{ rotate: rotation }} transition={{ duration: 4, ease: [0.23, 1, 0.32, 1] }}
            style={{ borderRadius: '50%', boxShadow: '0 12px 40px rgba(0,0,0,0.15)' }}
            onAnimationStart={drawWheel} />
        </div>

        {/* Prize Display */}
        {prize && (
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className={`mb-6 p-5 rounded-2xl border-2 ${prize.code ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 bg-gray-50'}`}>
            {prize.code ? (
              <>
                <div className="text-3xl mb-2">🎉</div>
                <h3 className="font-display text-2xl font-bold text-emerald-700 mb-2">You Won {prize.label}!</h3>
                <div className="font-mono font-bold text-xl bg-white border-2 border-emerald-300 rounded-xl py-2 px-6 inline-block text-emerald-800 mb-3">
                  {prize.code}
                </div>
                <p className="text-sm text-emerald-600">Use this code at checkout!</p>
              </>
            ) : (
              <>
                <div className="text-3xl mb-2">😅</div>
                <h3 className="font-bold text-gray-600 text-xl">Better luck next time!</h3>
                <p className="text-sm text-gray-500">You still have {spinsLeft} spin{spinsLeft !== 1 ? 's' : ''} left</p>
              </>
            )}
          </motion.div>
        )}

        {/* Spin button */}
        <button onClick={spin} disabled={spinning || spinsLeft === 0}
          className={`w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-lg ${
            spinning || spinsLeft === 0
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700 hover:-translate-y-0.5'
          }`}>
          {spinning ? '🌀 Spinning...' : spinsLeft === 0 ? '😢 No Spins Left' : '🎡 SPIN THE WHEEL!'}
        </button>

        {spinsLeft === 0 && (
          <p className="text-sm text-gray-500 mt-3">Come back tomorrow for more spins!</p>
        )}

        <div className="mt-6 text-center">
          <Link to="/products" className="text-emerald-600 font-semibold text-sm hover:text-emerald-800">
            ← Back to Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
