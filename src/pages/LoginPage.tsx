import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Brain, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';

export function LoginPage() {
  const { signIn, user, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const { error: signInError } = await signIn(email, password);
    setSubmitting(false);

    if (signInError) {
      setError(signInError);
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-slate-50 flex flex-col">
      {/* Status bar spacer */}
      <div className="h-6" />

      {/* App intro */}
      <div className="px-6 pt-8 pb-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-teal-700 flex items-center justify-center mx-auto mb-4 shadow-md">
          <Brain className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800">頭痛記録アプリ</h1>
        <p className="text-sm text-slate-500 mt-2">毎日の記録から、自分のリズムを見つけよう。</p>
        <p className="text-xs text-slate-400 mt-1">頭痛の記録から、自分の状態を振り返りましょう。</p>
      </div>

      {/* Login form card */}
      <div className="px-6 flex-1">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4 max-w-md mx-auto">
          <h2 className="text-lg font-bold text-slate-800 text-center">ログイン</h2>

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-50 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                  placeholder="パスワードを入力"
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

            <div className="text-right">
              <a href="#" className="text-xs text-slate-400 hover:text-teal-600">パスワードを忘れた方</a>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'ログイン中...' : 'ログイン'}
            </Button>
          </form>
        </div>

        {/* Signup link */}
        <div className="text-center mt-6">
          <p className="text-sm text-slate-500">はじめてご利用の方</p>
          <Link to="/signup" className="inline-block mt-1 text-sm font-semibold text-teal-700 hover:text-teal-800">
            新規登録する
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 py-6 text-center">
        <p className="text-xs text-slate-400 mb-2">あなたのペースで、無理なく記録。</p>
        <div className="flex items-center justify-center gap-4 text-xs text-slate-400">
          <a href="#" className="hover:text-slate-600">利用規約</a>
          <a href="#" className="hover:text-slate-600">プライバシーポリシー</a>
        </div>
      </footer>
    </div>
  );
}
