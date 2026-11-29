import { useEffect, useState } from 'react';
import { BriefcaseBusiness, CarFront, House, Scale, Shield, UsersRound } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export const topicStyles = {
  property: { label: 'Housing and renting', icon: House, colour: 'green' },
  employment: { label: 'Work and pay', icon: BriefcaseBusiness, colour: 'gold' },
  family: { label: 'Family matters', icon: UsersRound, colour: 'rose' },
  criminal: { label: 'Police and criminal cases', icon: Shield, colour: 'blue' },
  accidents: { label: 'Road incidents', icon: CarFront, colour: 'blue' },
  general: { label: 'Consumer and everyday rights', icon: Scale, colour: 'green' },
};

export async function listLegalTopics(signal) {
  if (!supabase) throw new Error('Legal library is unavailable.');
  const { data, error } = await supabase.from('legal_categories')
    .select('id,slug,title,description,legal_issues(id,slug,title,summary,is_urgent)')
    .eq('is_active', true)
    .eq('legal_issues.is_active', true)
    .order('sort_order')
    .order('title', { referencedTable: 'legal_issues' })
    .abortSignal(signal);
  if (error) throw error;
  return data;
}

export async function readLegalGuide(slug, signal) {
  if (!supabase) throw new Error('Legal library is unavailable.');
  const { data, error } = await supabase.from('legal_issues')
    .select('id,slug,title,summary,is_urgent,legal_categories!inner(slug,title),legal_chunks(chunk_type,position,title,content,answer,source_url)')
    .eq('slug', slug)
    .eq('is_active', true)
    .eq('legal_categories.is_active', true)
    .eq('legal_chunks.is_active', true)
    .order('position', { referencedTable: 'legal_chunks' })
    .limit(1)
    .abortSignal(signal)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function useLibraryRequest(request, key = '') {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    request(key, controller.signal).then(
      (data) => { if (!controller.signal.aborted) setResult({ key, attempt, data }); },
      () => { if (!controller.signal.aborted) setResult({ key, attempt, failed: true }); },
    );
    return () => controller.abort();
  }, [request, key, attempt]);

  const current = result?.key === key && result?.attempt === attempt ? result : null;
  return { ...current, loading: !current, retry: () => setAttempt((value) => value + 1) };
}

export const requestTopics = (_, signal) => listLegalTopics(signal);

export function findTopics(topics, filter, query) {
  const words = query.trim().toLocaleLowerCase('en-JM').split(/\s+/).filter(Boolean);
  return topics.filter((topic) => !filter || topic.slug === filter || topic.id === filter)
    .map((topic) => {
      const matches = (text) => words.every((word) => text.toLocaleLowerCase('en-JM').includes(word));
      const topicText = [topic.title, topicStyles[topic.slug]?.label, topic.description].filter(Boolean).join(' ');
      const guides = matches(topicText) ? topic.legal_issues : topic.legal_issues.filter((guide) =>
        matches([topicText, guide.title, guide.summary].filter(Boolean).join(' ')),
      );
      return { ...topic, guides };
    })
    .filter((topic) => topic.guides.length > 0 || words.length === 0);
}
