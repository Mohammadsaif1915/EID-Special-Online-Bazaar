import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiEye, FiEyeOff, FiUser, FiPhone } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const f = (field, val) => setForm(p => ({ ...p, [field]: val }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    const result = register(form.name, form.email, form.password, form.phone);
    if (result.success) navigate('/products');
    else setError(result.error);
  };

  return (
    <div className="pt-16 min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 islamic-pattern flex items-center justify-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-amber-400 font-arabic text-2xl mb-1">عيد الأضحى مبارك</div>
          <h1 className="font-display text-3xl font-bold text-white">Create Account</h1>
          <p className="text-emerald-300 mt-1 text-sm">Join EidBazaar and shop the best Eid collection</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: 'Full Name', field: 'name', icon: FiUser, type: 'text', placeholder: 'Your full name' },
              { label: 'Email Address', field: 'email', icon: FiMail, type: 'email', placeholder: 'you@example.com' },
              { label: 'Phone Number', field: 'phone', icon: FiPhone, type: 'tel', placeholder: '10-digit mobile number' },
            ].map(({ label, field, icon: Icon, type, placeholder }) => (
              <div key={field}>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
                  <input type={type} value={form[field]} onChange={e => f(field, e.target.value)} required={field !== 'phone'}
                    placeholder={placeholder}
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                </div>
              </div>
            ))}

            {['password', 'confirm'].map((field) => (
              <div key={field}>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                  {field === 'password' ? 'Password' : 'Confirm Password'}
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-400" size={16} />
                  <input type={showPass ? 'text' : 'password'} value={form[field]} onChange={e => f(field, e.target.value)} required
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-400 focus:outline-none text-sm" />
                  {field === 'password' && (
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-3.5 text-gray-400">
                      {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button type="submit"
              className="w-full py-3.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg mt-2">
              Create My Account
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-emerald-600 font-semibold hover:underline">Login here</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
