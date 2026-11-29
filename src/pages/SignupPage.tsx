import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Brain, Eye, EyeOff, AlertCircle, ChevronLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';

export function SignupPage() {
  const { signUp, user, loading } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('パスワードは8文字以上で入力してください。');
      return;
    }
    if (password !== passwordConfirm) {
      setError('パスワードと確認用パスワードが一致しません。');
      return;
    }
    if (!displayName.trim()) {
      setError('お名前を入力してください。');
      return;
    }

    setSubmitting(true);
    const { error: signUpError } = await signUp(email, password, displayName.trim());
    setSubmitting(false);

    if (signUpError) {
      setError(signUpError);
      return;
    }

    setSuccess(true);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-teal-50 to-slate-50 flex flex-col items-center justify-center px-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 rounded-2xl bg-teal-100 flex items-center justify-center mx-auto mb-4">
            <Brain className="w-7 h-7 text-teal-700" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">登録が完了しました</h2>
          <p className="text-sm text-slate-500 mb-6">
            アカウントが作成されました。ログインしてアプリをご利用ください。
          </p>
          <Button size="lg" className="w-full" onClick={() => navigate('/login')}>
            ログイン画面へ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-slate-50 flex flex-col">
      {/* Header */}
      <header className="flex items-center px-4 h-14">
        <button onClick={() => navigate('/login')} className="p-1 -ml-1 text-slate-600 hover:text-slate-800">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <h1 className="text-base font-bold text-slate-800 ml-2">新規登録</h1>
      </header>

      {/* App intro */}
      <div className="px-6 pt-4 pb-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-teal-700 flex items-center justify-center mx-auto mb-3 shadow-md">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">頭痛記録アプリ</h2>
        <p className="text-sm text-slate-500 mt-1">毎日の体調を記録して、自分の頭痛パターンを見つけましょう。</p>
      </div>

      {/* Form */}
      <div className="px-6 flex-1">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4 max-w-md mx-auto">
          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-50 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">表示名</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="お名前"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">メールアドレス</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mail@example.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">パスワード</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8文字以上のパスワード"
                  required
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">パスワード（確認）</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                placeholder="パスワードを再入力"
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? '登録中...' : '会員登録'}
            </Button>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-sm text-slate-500">すでにアカウントをお持ちの方</p>
          <Link to="/login" className="inline-block mt-1 text-sm font-semibold text-teal-700 hover:text-teal-800">
            ログインはこちら
          </Link>
        </div>
      </div>
    </div>
  );
}
