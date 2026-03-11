import { useState, useEffect } from 'react';

export default function CountdownTimer({ targetDate, className = '' }) {
  const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = Math.max(0, new Date(targetDate) - new Date());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTime({ hours: h, minutes: m, seconds: s });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className={`flex items-center gap-2 ₹{className}`}>
      {[['Hours', time.hours], ['Min', time.minutes], ['Sec', time.seconds]].map(([label, val]) => (
        <div key={label} className="flex flex-col items-center">
          <div className="w-14 h-14 bg-emerald-800 text-white rounded-xl flex items-center justify-center text-xl font-bold font-mono shadow-lg">
            {pad(val)}
          </div>
          <div className="text-xs text-emerald-600 font-semibold mt-1 uppercase tracking-wider">{label}</div>
        </div>
      ))}
    </div>
  );
}
