import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CircleAlert, FolderLock } from 'lucide-react';
import { useAuth } from '../../context/AuthProvider';
import MatterForm from './MatterForm';
import { emptyMatter, isMatterId } from './matterFields';
import { createMatter, deleteMatter, getMatter, updateMatter } from './mattersApi';

function MatterLayout({ heading, children }) {
  return (
    <div className="jr-width jr-workspace">
      <Link className="jr-back" to="/workspace"><ArrowLeft size={17} /> My workspace</Link>
      <header className="jr-page-header"><h1>{heading}</h1></header>
      <div className="jr-editor">
        <div>{children}</div>
        <aside className="jr-card jr-editor-aside">
          <FolderLock size={24} aria-hidden="true" />
          <h2>Your matter notes</h2>
          <p>Saved to your JamRights account. Use this space to organize what you remember, what you have and what you want to ask.</p>
          <Link className="jr-text-link" to="/directory">Find official legal help</Link>
        </aside>
      </div>
    </div>
  );
}

export function NewMatterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const matterId = useRef(null);
  const requestInProgress = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(fields) {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setBusy(true);
    setError('');
    try {
      matterId.current ??= crypto.randomUUID();
      const id = await createMatter(matterId.current, user.id, fields);
      navigate(`/matters/${id}`, { replace: true });
    } catch {
      setError('Your matter could not be saved. Please try again.');
    } finally {
      requestInProgress.current = false;
      setBusy(false);
    }
  }

  return (
    <MatterLayout heading="Start a matter">
      {error && <p role="alert" className="jr-notice">{error}</p>}
      <MatterForm initialMatter={emptyMatter} busy={busy} onSave={save} />
    </MatterLayout>
  );
}

function MatterEditor({ initialMatter, userId }) {
  const navigate = useNavigate();
  const [matter, setMatter] = useState(initialMatter);
  const [action, setAction] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const requestInProgress = useRef(false);

  async function submit(nextAction, fields) {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setAction(nextAction);
    setMessage('');
    setError('');
    try {
      if (nextAction === 'delete') {
        if (await deleteMatter(matter, userId)) {
          navigate('/workspace', { replace: true });
          return;
        }
      } else {
        const saved = await updateMatter(matter, userId, fields);
        if (saved) {
          setMatter(saved);
          setMessage('Changes saved.');
          return;
        }
      }
      setError('This matter changed in another session or is no longer available. Load the latest copy to continue.');
    } catch {
      setError(nextAction === 'delete' ? 'The matter could not be deleted. Please try again.' : 'Changes could not be saved. Please try again.');
    } finally {
      requestInProgress.current = false;
      setAction('');
      setConfirmDelete(false);
    }
  }

  async function reload() {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setAction('reload');
    setMessage('');
    setError('');
    try {
      const current = await getMatter(matter.id, userId);
      if (!current) {
        setError('This matter is no longer available.');
        return;
      }
      setMatter(current);
      setFormVersion((version) => version + 1);
      setMessage('Latest copy loaded.');
    } catch {
      setError('The latest copy could not be loaded. Please try again.');
    } finally {
      requestInProgress.current = false;
      setAction('');
    }
  }

  return (
    <MatterLayout heading={matter.title}>
      {(matter.time_sensitive || matter.has_papers || matter.deadline) && (
        <p className="jr-notice"><CircleAlert size={20} aria-hidden="true" />
          If you have a hearing, notice or deadline, confirm the date and what you need to do with the issuing office or a Jamaican attorney.
        </p>
      )}
      {message && <p role="status" className="jr-notice jr-notice--success">{message}</p>}
      {error && <div role="alert" className="jr-notice">{error}</div>}
      <MatterForm key={formVersion} initialMatter={matter} editing busy={Boolean(action)} onSave={(fields) => submit('save', fields)} />
      <section className="jr-actions jr-record-actions" aria-label="Manage matter">
        {error && (
          <button type="button" className="jr-button jr-button--outline" disabled={Boolean(action)} onClick={reload}>
            Load latest copy (discards edits)
          </button>
        )}
        {confirmDelete ? (
          <>
            <p>Delete this matter and its notes permanently?</p>
            <button type="button" className="jr-button jr-button--danger" disabled={Boolean(action)} onClick={() => submit('delete')}>
              {action === 'delete' ? 'Deleting…' : 'Delete permanently'}
            </button>
            <button type="button" className="jr-button jr-button--outline" disabled={Boolean(action)} onClick={() => setConfirmDelete(false)}>Keep matter</button>
          </>
        ) : (
          <button type="button" className="jr-button jr-button--outline" disabled={Boolean(action)} onClick={() => setConfirmDelete(true)}>Delete matter</button>
        )}
      </section>
    </MatterLayout>
  );
}

function MatterRecord({ id, userId }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getMatter(id, userId, controller.signal).then(
      (matter) => { if (!controller.signal.aborted) setResult({ matter }); },
      () => { if (!controller.signal.aborted) setResult({ failed: true }); },
    );
    return () => controller.abort();
  }, [id, userId, attempt]);

  if (!result) return <MatterLayout heading="Your matter"><p role="status">Loading matter…</p></MatterLayout>;
  if (result.failed) {
    return (
      <MatterLayout heading="Your matter">
        <p role="alert">The matter could not be loaded.</p>
        <button type="button" className="jr-button" onClick={() => { setResult(null); setAttempt((value) => value + 1); }}>Try again</button>
      </MatterLayout>
    );
  }
  if (!result.matter) return <MatterLayout heading="Matter unavailable"><p>Check the link or open a matter from your workspace.</p></MatterLayout>;
  return <MatterEditor initialMatter={result.matter} userId={userId} />;
}

export function MatterPage() {
  const { id } = useParams();
  const { user } = useAuth();
  if (!isMatterId(id)) {
    return <MatterLayout heading="Matter unavailable"><p>Check the link or open a matter from your workspace.</p></MatterLayout>;
  }
  return <MatterRecord key={`${user.id}:${id}`} id={id} userId={user.id} />;
}
