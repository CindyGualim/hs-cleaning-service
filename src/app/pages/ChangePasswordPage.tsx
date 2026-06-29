import { useState } from 'react';
import { updatePassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useNavigate, Navigate } from 'react-router';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { useAuth } from '@/app/contexts/AuthContext';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import logoSrc from '@/imports/Logo.png';

export default function ChangePasswordPage() {
  const navigate  = useNavigate();
  const { user, loading: authLoading, setMustChangePassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F0F4F7]">
        <div className="w-8 h-8 border-2 border-[#5BB8BE] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setError('');
    setLoading(true);
    try {
      await updatePassword(user, password);
      await setDoc(doc(db, 'settings', 'admin'), { mustChangePassword: false, updatedAt: serverTimestamp() }, { merge: true });
      setMustChangePassword(false);
      navigate('/admin', { replace: true });
    } catch {
      setError('Could not update password. Please sign in again and retry.');
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full h-11 px-4 rounded-xl border border-[rgba(91,184,190,0.25)] bg-[#F7FAFB] text-[#253C48] text-[14px] focus:outline-none focus:border-[#5BB8BE] focus:ring-2 focus:ring-[#5BB8BE]/15 transition-all placeholder:text-[#253C48]/30';

  return (
    <div className="min-h-screen bg-[#F0F4F7] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        <div className="flex justify-center mb-8">
          <ImageWithFallback src={logoSrc} alt="H&S Cleaning" className="h-20 w-auto object-contain" />
        </div>

        <div className="bg-white rounded-3xl shadow-[0_4px_40px_rgba(91,184,190,0.12)] border border-[rgba(91,184,190,0.12)] p-8">
          <div className="w-12 h-12 bg-[#EDF8F9] rounded-2xl flex items-center justify-center mb-5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5BB8BE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          <h1 className="text-[22px] font-black text-[#253C48] mb-1">Create New Password</h1>
          <p className="text-[13px] text-[#7A9EA8] mb-7">
            Set a personal password before accessing the admin panel.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[12px] font-bold text-[#253C48]/70 mb-1.5">New Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  required minLength={8} placeholder="••••••••"
                  autoComplete="new-password"
                  className={`${inputClass} pr-11`}
                />
                <button type="button" onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A9EA8] hover:text-[#5BB8BE] transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-[#253C48]/70 mb-1.5">Confirm Password</label>
              <input
                type={showPw ? 'text' : 'password'} value={confirm}
                onChange={e => setConfirm(e.target.value)}
                required minLength={8} placeholder="••••••••"
                autoComplete="new-password"
                className={inputClass}
              />
            </div>

            <p className="text-[11px] text-[#7A9EA8]">Minimum 8 characters.</p>

            {error && <p className="text-red-500 text-[12px] font-medium">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full h-11 bg-[#5BB8BE] hover:bg-[#4AAAB0] disabled:opacity-60 text-white font-bold text-[14px] rounded-xl transition-all mt-2 flex items-center justify-center">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Set Password & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
