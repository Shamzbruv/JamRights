import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';
import { supabase } from '../lib/supabase';

export default function Profile() {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  async function runAction(action, success) {
    setBusy(true);
    setMessage(null);
    try {
      const { error } = await action();
      if (error) throw error;
      if (success) setMessage({ text: success });
    } catch (error) {
      setMessage({ text: error.message || 'The change could not be completed. Please try again.', error: true });
    } finally {
      setBusy(false);
    }
  }

  function saveProfile(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    runAction(() => supabase.auth.updateUser({
      data: { full_name: values.get('full_name').trim(), phone: values.get('phone').trim() },
    }), 'Profile saved.');
  }

  function savePassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const password = new FormData(form).get('password');
    runAction(async () => {
      const result = await supabase.auth.updateUser({ password });
      if (!result.error) form.reset();
      return result;
    }, 'Password updated.');
  }

  function deleteAccount() {
    if (!window.confirm('Permanently delete your account and its saved matters?')) return;
    runAction(async () => {
      const result = await supabase.rpc('delete_user');
      if (result.error) throw new Error('Account deletion is unavailable. Please try again later.');
      return supabase.auth.signOut({ scope: 'local' });
    });
  }

  return (
    <div className="jr-width jr-workspace">
      <header className="jr-page-header"><h1>My account</h1></header>
      {message && <p className={message.error ? 'jr-notice' : 'jr-notice jr-notice--success'} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
      <div className="jr-account">
        <form className="jr-card jr-form" onSubmit={saveProfile}>
          <h2>Profile</h2>
          <fieldset disabled={busy}>
            <label className="jr-field">Email<input value={user.email || ''} readOnly /></label>
            <label className="jr-field">Name<input name="full_name" autoComplete="name" defaultValue={user.user_metadata?.full_name || ''} /></label>
            <label className="jr-field">Phone<input name="phone" type="tel" autoComplete="tel" defaultValue={user.user_metadata?.phone || ''} /></label>
            <button type="submit" className="jr-button">Save profile</button>
          </fieldset>
        </form>
        <form className="jr-card jr-form" onSubmit={savePassword}>
          <h2>Password</h2>
          <fieldset disabled={busy}>
            <label className="jr-field">New password<input name="password" type="password" autoComplete="new-password" minLength={6} required /></label>
            <button type="submit" className="jr-button">Update password</button>
          </fieldset>
        </form>
      </div>
      <div className="jr-actions jr-record-actions">
        <button type="button" className="jr-button jr-button--outline" disabled={busy} onClick={() => runAction(() => supabase.auth.signOut())}>Sign out</button>
        <button type="button" className="jr-button jr-button--outline" disabled={busy} onClick={deleteAccount}>Delete account</button>
        <Link className="jr-text-link" to="/pricing">Subscriptions</Link>
      </div>
    </div>
  );
}
