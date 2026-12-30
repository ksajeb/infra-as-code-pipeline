import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { errMsg } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Field from '../components/Field.jsx';

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { user, authenticate } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/';
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (user) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await authenticate(mode, isLogin ? { email: f.email, password: f.password } : f);
      toast.success(`Welcome${isLogin ? ' back' : ''}, ${u.name.split(' ')[0]}!`);
      navigate(u.role === 'admin' && from === '/' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(errMsg(err));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="card !p-7">
        <h1 className="text-2xl font-extrabold">{isLogin ? 'Log in' : 'Create your account'}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {isLogin ? 'New to Foodie? ' : 'Already have an account? '}
          <Link to={isLogin ? '/signup' : '/login'} state={{ from }} className="font-bold text-brand">{isLogin ? 'Create an account' : 'Log in'}</Link>
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {!isLogin && <Field label="Full name"><input className="input" required value={f.name} onChange={set('name')} autoComplete="name" /></Field>}
          <Field label="Email"><input type="email" className="input" required value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          {!isLogin && <Field label="Phone (optional)"><input type="tel" className="input" value={f.phone} onChange={set('phone')} /></Field>}
          <Field label="Password"><input type="password" className="input" required minLength={6} value={f.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} /></Field>
          <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}</button>
        </form>
        {isLogin && (
          <div className="mt-5 rounded-xl bg-gray-50 p-3 text-sm">
            <p className="mb-2 font-bold text-gray-600">Demo accounts</p>
            //<div className="flex gap-2">
             // <button type="button" className="btn-ghost flex-1 !py-2" onClick={() => setF({ ...f, email: 'demo@foodie.com', password: 'Demo@123' })}>Customer</button>
              // <button type="button" className="btn-ghost flex-1 !py-2" onClick={() => setF({ ...f, email: 'admin@foodie.com', password: 'Admin@123' })}>Admin</button>
           // </div>
          </div>
        )}
      </div>
    </div>
  );
}
