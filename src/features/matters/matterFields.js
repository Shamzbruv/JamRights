export const matterCategories = {
  housing: 'Housing and tenancy',
  employment: 'Work and pay',
  family: 'Family matters',
  criminal: 'Criminal matters',
  traffic: 'Road incidents and traffic',
  consumer: 'Purchases and contracts',
  other: 'Other or unsure',
};

export const matterStatuses = { open: 'Open', closed: 'Closed' };

export const emptyMatter = {
  title: '',
  category: 'other',
  summary: '',
  evidence_notes: '',
  deadline: '',
  time_sensitive: false,
  has_papers: false,
  status: 'open',
};

export function matterFields(form) {
  return {
    title: form.title.trim(),
    category: form.category,
    summary: form.summary.trim(),
    evidence_notes: form.evidence_notes.trim(),
    deadline: form.deadline || null,
    time_sensitive: form.time_sensitive,
    has_papers: form.has_papers,
    status: form.status,
  };
}

export function formatMatterDate(date) {
  return new Intl.DateTimeFormat('en-JM', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
}

const matterIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const isMatterId = (id) => matterIdPattern.test(id);
