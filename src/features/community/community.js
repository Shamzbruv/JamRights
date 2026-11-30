import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const topics = {
  housing: 'Housing & rent',
  work: 'Work & pay',
  consumer: 'Consumer issues',
  traffic: 'Road incidents',
  family: 'Family matters',
  other: 'Other concerns',
};

const publicMessages = new Set(['P0001', '22023', '42501']);

export async function communityCall(name, input = {}, signal) {
  if (!supabase) throw new Error('The community is unavailable.');
  const request = supabase.rpc(`community_${name}`, input);
  const { data, error } = await (signal ? request.abortSignal(signal) : request);
  if (error) {
    throw new Error(publicMessages.has(error.code) ? error.message : 'We couldn’t complete that request. Please try again.');
  }
  return data;
}

export function useCommunity(name, input = {}, accountId = '') {
  const key = JSON.stringify(input);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    communityCall(name, JSON.parse(key), controller.signal).then(
      (data) => { if (!controller.signal.aborted) setState({ key, name, accountId, attempt, data }); },
      (error) => { if (!controller.signal.aborted) setState({ key, name, accountId, attempt, error: error.message }); },
    );
    return () => controller.abort();
  }, [name, key, accountId, attempt]);

  const current = state?.key === key && state?.name === name && state?.accountId === accountId ? state : null;
  return { ...current, loading: !current || current.attempt !== attempt, reload: () => setAttempt((value) => value + 1) };
}

export const readableTime = (date) => new Intl.DateTimeFormat('en-JM', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Jamaica',
}).format(new Date(date));

export const registerUrl = 'https://www.generallegalcouncil.org/attorneys/practising-attorneys/';

export function discussionJoinState(postId, intent) {
  const target = intent === 'comment' ? 'comment' : 'reaction';
  return { returnTo: `/discussion/${postId}#${target}`, intent };
}
