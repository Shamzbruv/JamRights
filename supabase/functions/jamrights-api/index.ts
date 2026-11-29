import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

const reply = (payload: unknown, status = 200) => new Response(JSON.stringify(payload), { headers, status });

function jamaicanDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Jamaica',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts();
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${date.year}-${date.month}-${date.day}`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers });
  const route = new URL(req.url).pathname;
  const body = req.method === 'POST' ? await req.json().catch(() => null) : null;
  const action = body?.action;

  if (route.endsWith('/chat') || action === 'chat') return reply({ error: 'Legal chat is currently unavailable.' }, 503);
  if (action === 'backfill_embeddings') return reply({ error: 'Not found' }, 404);
  if (req.method !== 'POST' && req.method !== 'GET') return reply({ error: 'Method unavailable' }, 405);

  const authorization = req.headers.get('Authorization');
  const token = authorization?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return reply({ error: 'Sign in to continue.' }, 401);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } },
  );

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return reply({ error: 'Sign in to continue.' }, 401);

    const date = jamaicanDate();
    if (route.endsWith('/quiz/daily') || action === 'quiz_daily') {
      const { data, error } = await supabase.rpc('get_daily_quiz', { p_quiz_date: date, p_limit: 3 });
      if (error) return reply({ error: 'The quiz could not be loaded.' }, 503);
      return reply({ date, questions: data });
    }

    if (route.endsWith('/quiz/submit') || action === 'quiz_submit') {
      if (body?.quiz_date !== date || !Array.isArray(body?.answers) || body.answers.length > 3) {
        return reply({ error: 'Reload today’s quiz and check your answers.' }, 400);
      }
      const { data, error } = await supabase.rpc('submit_quiz_answers', { p_quiz_date: date, p_answers: body.answers });
      if (error) return reply({ error: 'The quiz could not be submitted.' }, 400);
      return reply({ results: data });
    }

    if (route.endsWith('/leaderboard') || action === 'leaderboard') {
      const { data, error } = await supabase.from('leaderboard')
        .select('points,period,period_start')
        .eq('period', 'daily')
        .eq('period_start', date)
        .order('points', { ascending: false })
        .limit(10);
      if (error) return reply({ error: 'The leaderboard could not be loaded.' }, 503);
      return reply({ leaderboard: data });
    }

    return reply({ error: 'Not found' }, 404);
  } catch {
    return reply({ error: 'The service could not complete the request.' }, 500);
  }
});
