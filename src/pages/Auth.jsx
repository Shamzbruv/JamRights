import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Scale } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { authCallbackUrl } from '../lib/authRedirect';

export default function Auth({ returnTo }) {
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function authenticate(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const credentials = { email: values.get('email'), password: values.get('password') };
    setBusy(true);
    setFeedback(null);

    try {
      const result = registering
        ? await supabase.auth.signUp({
          ...credentials,
          options: { emailRedirectTo: authCallbackUrl(returnTo) },
        })
        : await supabase.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (registering && !result.data.session) setFeedback({ text: 'Check your email to confirm your account.' });
    } catch (error) {
      setFeedback({ text: error.message || 'Sign-in is unavailable. Try again shortly.', error: true });
    } finally {
      setBusy(false);
    }
  }

  async function googleSignIn() {
    setBusy(true);
    setFeedback(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: authCallbackUrl(returnTo) },
      });
      if (error) throw error;
    } catch (error) {
      setFeedback({ text: error.message || 'Google sign-in is unavailable. Try again shortly.', error: true });
      setBusy(false);
    }
  }

  return (
    <div className="jr-width jr-workspace jr-auth">
      <Link className="jr-back" to="/"><ArrowLeft size={17} /> JamRights</Link>
      <div className="jr-card">
        <Scale size={28} aria-hidden="true" />
        <h1>{registering ? 'Create your account' : 'Sign in to JamRights'}</h1>
        <p>Join the discussion and access your private workspace.</p>
        {feedback && <p className={feedback.error ? 'jr-notice' : 'jr-notice jr-notice--success'} role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
        <form className="jr-form" onSubmit={authenticate}>
          <fieldset disabled={busy}>
            <label className="jr-field">Email<input name="email" type="email" autoComplete="email" required /></label>
            <label className="jr-field">Password<input name="password" type="password" minLength={registering ? 6 : undefined} autoComplete={registering ? 'new-password' : 'current-password'} required /></label>
            <button type="submit" className="jr-button">{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button>
          </fieldset>
        </form>
        <button type="button" className="jr-button jr-button--outline" disabled={busy} onClick={googleSignIn}>Continue with Google</button>
        <button type="button" className="jr-text-link jr-link-button" disabled={busy} onClick={() => { setRegistering(!registering); setFeedback(null); }}>
          {registering ? 'Already have an account? Sign in' : 'New to JamRights? Create an account'}
        </button>
      </div>
    </div>
  );
}
