import { useState } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { useNavigate } from 'react-router';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import logoSrc from '@/imports/Logo.png';

export default function LoginPage() {
  const navigate = useNavigate();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const [showReset,   setShowReset]   = useState(false);
  const [resetEmail,  setResetEmail]  = useState('');
  const [resetSent,   setResetSent]   = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // AuthContext + ProtectedRoute handle the redirect
      navigate('/admin', { replace: true });
    } catch {
      setError('Incorrect email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setResetLoading(true);
    setError('');
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      setResetSent(true);
    } catch {
      setError('Could not send reset email. Check the address and try again.');
    } finally {
      setResetLoading(false);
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

          {!showReset ? (
            <>
              <h1 className="text-[22px] font-black text-[#253C48] mb-1">Admin Login</h1>
              <p className="text-[13px] text-[#7A9EA8] mb-7">H&amp;S Cleaning Service LLC</p>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-bold text-[#253C48]/70 mb-1.5">Email</label>
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    required autoComplete="email" placeholder="admin@hscleaningct.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-[#253C48]/70 mb-1.5">Password</label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'} value={password}
                      onChange={e => setPassword(e.target.value)}
                      required autoComplete="current-password" placeholder="••••••••"
                      className={`${inputClass} pr-11`}
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A9EA8] hover:text-[#5BB8BE] transition-colors">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && <p className="text-red-500 text-[12px] font-medium">{error}</p>}

                <button type="submit" disabled={loading}
                  className="w-full h-11 bg-[#5BB8BE] hover:bg-[#4AAAB0] disabled:opacity-60 text-white font-bold text-[14px] rounded-xl transition-all mt-2 flex items-center justify-center">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
                </button>
              </form>

              <button onClick={() => { setShowReset(true); setError(''); }}
                className="mt-5 w-full text-center text-[12px] text-[#7A9EA8] hover:text-[#5BB8BE] transition-colors">
                Forgot your password?
              </button>
            </>
          ) : (
            <>
              <button onClick={() => { setShowReset(false); setResetSent(false); setError(''); }}
                className="text-[12px] text-[#7A9EA8] hover:text-[#5BB8BE] mb-5 transition-colors">
                ← Back to login
              </button>
              <h1 className="text-[20px] font-black text-[#253C48] mb-1">Reset Password</h1>
              <p className="text-[13px] text-[#7A9EA8] mb-6">Enter your email to receive a reset link.</p>

              {resetSent ? (
                <div className="bg-[#EDF9F3] rounded-xl p-4 text-center">
                  <p className="text-[13px] font-bold text-[#2A7A52]">Reset email sent!</p>
                  <p className="text-[12px] text-[#2A7A52]/70 mt-1">Check your inbox and follow the link.</p>
                </div>
              ) : (
                <form onSubmit={handleReset} className="space-y-4">
                  <div>
                    <label className="block text-[12px] font-bold text-[#253C48]/70 mb-1.5">Email</label>
                    <input type="email" value={resetEmail} onChange={e => setResetEmail(e.target.value)}
                      required placeholder="admin@hscleaningct.com" className={inputClass} />
                  </div>
                  {error && <p className="text-red-500 text-[12px]">{error}</p>}
                  <button type="submit" disabled={resetLoading}
                    className="w-full h-11 bg-[#5BB8BE] hover:bg-[#4AAAB0] disabled:opacity-60 text-white font-bold text-[14px] rounded-xl transition-all flex items-center justify-center">
                    {resetLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Link'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        <p className="text-center text-[11px] text-[#7A9EA8]/60 mt-6">
          H&amp;S Cleaning Service LLC · Admin Portal
        </p>
      </div>
    </div>
  );
}
