import { supabase } from '../../lib/supabase';

const detailFields = 'id, title, category, summary, evidence_notes, deadline, time_sensitive, has_papers, status, revision';
export const matterPageSize = 12;

export async function listMatters(userId, page, signal) {
  const start = page * matterPageSize;
  const result = await supabase.from('matters')
    .select('id, title, category, deadline, time_sensitive, status')
    .eq('owner_id', userId)
    .order('updated_at', { ascending: false })
    .order('id', { ascending: false })
    .range(start, start + matterPageSize)
    .abortSignal(signal);
  if (result.error) throw result.error;
  return {
    matters: result.data.slice(0, matterPageSize),
    hasMore: result.data.length > matterPageSize,
  };
}

export async function getMatter(id, userId, signal) {
  const query = supabase.from('matters').select(detailFields)
    .eq('id', id).eq('owner_id', userId);
  const result = await (signal ? query.abortSignal(signal) : query).maybeSingle();
  if (result.error) throw result.error;
  return result.data;
}

export async function createMatter(id, userId, fields) {
  const { error } = await supabase.from('matters').insert({ id, owner_id: userId, ...fields });
  if (!error) return id;

  // The first request can commit even if its response is lost.
  if (error.code === '23505' && await getMatter(id, userId)) return id;
  throw error;
}

export async function updateMatter(matter, userId, fields) {
  const result = await supabase.from('matters').update(fields)
    .eq('id', matter.id).eq('owner_id', userId).eq('revision', matter.revision)
    .select(detailFields);
  if (result.error) throw result.error;
  return result.data[0] ?? null;
}

export async function deleteMatter(matter, userId) {
  const result = await supabase.from('matters').delete()
    .eq('id', matter.id).eq('owner_id', userId).eq('revision', matter.revision)
    .select('id');
  if (result.error) throw result.error;
  return result.data.length === 1;
}
