import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { matterCategories, matterFields, matterStatuses } from './matterFields';

export default function MatterForm({ initialMatter, editing = false, busy, onSave }) {
  const [form, setForm] = useState(initialMatter);
  const fieldId = useId();

  function changeField(event) {
    const { name, type, value, checked } = event.target;
    if (name === 'title') event.target.setCustomValidity('');
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const fields = matterFields(form);
    if (!fields.title) {
      const title = event.currentTarget.elements.title;
      title.setCustomValidity('Enter a name for this matter.');
      title.reportValidity();
      return;
    }
    onSave(fields);
  }

  return (
    <form className="jr-card jr-form" onSubmit={handleSubmit}>
      <fieldset disabled={busy}>
        <label className="jr-field">
          Matter name
          <input name="title" required maxLength={120} placeholder="e.g. Unpaid wages" value={form.title} onChange={changeField} />
        </label>
        <div className="jr-fields">
          <div className="jr-field">
            <label htmlFor={`${fieldId}-category`}>Topic</label>
            <select id={`${fieldId}-category`} name="category" value={form.category} onChange={changeField}>
              {Object.entries(matterCategories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <label className="jr-field">
            Date from a notice or appointment <span className="jr-optional">(optional)</span>
            <input name="deadline" type="date" min="1900-01-01" max="9999-12-31" value={form.deadline || ''} onChange={changeField} />
          </label>
        </div>
        <label className="jr-field">
          What happened?
          <textarea name="summary" rows={5} maxLength={4000} placeholder="Write what happened in your own words. Include key dates if you know them." value={form.summary} onChange={changeField} />
        </label>
        <label className="jr-field">
          Evidence and documents to gather
          <textarea name="evidence_notes" rows={4} maxLength={4000} placeholder="List items you have or need, such as notices, receipts or emails." value={form.evidence_notes} onChange={changeField} />
        </label>
        <div className="jr-checks">
          <label><input name="time_sensitive" type="checkbox" checked={form.time_sensitive} onChange={changeField} /> This may be time-sensitive</label>
          <label><input name="has_papers" type="checkbox" checked={form.has_papers} onChange={changeField} /> I have received official papers</label>
        </div>
        {editing && (
          <div className="jr-field">
            <label htmlFor={`${fieldId}-status`}>Matter status</label>
            <select id={`${fieldId}-status`} name="status" value={form.status} onChange={changeField}>
              {Object.entries(matterStatuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        )}
        <p className="jr-small">Use only the details you need. Leave out ID numbers, passwords and financial account numbers.</p>
        <div className="jr-actions">
          <button type="submit" className="jr-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create matter'}</button>
          <Link to="/workspace" className="jr-button jr-button--outline">{editing ? 'Back to workspace' : 'Cancel'}</Link>
        </div>
      </fieldset>
    </form>
  );
}
