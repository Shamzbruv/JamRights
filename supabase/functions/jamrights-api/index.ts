import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
        const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

        const supabase = createClient(supabaseUrl, supabaseServiceKey);
        const authHeader = req.headers.get('Authorization');
        const jwtString = authHeader?.replace('Bearer ', '').trim();

        // Client for RPCs that require auth.uid()
        const supabaseUserClient = createClient(
            supabaseUrl,
            Deno.env.get('SUPABASE_ANON_KEY') || '',
            { global: { headers: { Authorization: authHeader || '' } } }
        );

        // Explicitly validate the raw JWT string
        let user = null;
        if (jwtString) {
            const { data } = await supabase.auth.getUser(jwtString);
            user = data?.user;
        }

        const url = new URL(req.url);
        const pathname = url.pathname;

        // Parse body once for all POST requests to determine action
        let body: any = {};
        if (req.method === 'POST') {
            try {
                body = await req.json();
            } catch {
                body = {};
            }
        }

        const action = body.action || '';

        if (pathname.endsWith('/chat') || action === 'chat') {
            return new Response(JSON.stringify({ error: 'Legal chat is currently unavailable.' }), {
                status: 503,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        // Route: /quiz/daily
        if (pathname.endsWith('/quiz/daily') || action === 'quiz_daily') {
            const localDate = body.date || new URL(req.url).searchParams.get('date') || new Date().toISOString().split('T')[0];

            // Hash-based daily determinism or just get active quizzes up to date mapping
            const { data: questions, error: fetchErr } = await supabase.rpc('get_daily_quiz', {
                p_quiz_date: localDate,
                p_limit: 3
            });

            // If RPC isn't built yet, fallback to a standard fetch:
            let resultQuestions = questions;
            if (fetchErr) {
                const { data: fallbackQuestions } = await supabase.from('quiz_questions')
                    .select('id, category_id, issue_id, question_text, option_a, option_b, option_c, option_d, difficulty, tags')
                    .eq('is_active', true)
                    .lte('published_on', localDate)
                    .limit(3);
                resultQuestions = fallbackQuestions;
            }

            return new Response(JSON.stringify({
                date: localDate,
                questions: resultQuestions || []
            }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Route: /quiz/submit
        if (pathname.endsWith('/quiz/submit') || action === 'quiz_submit') {
            if (!user) {
                return new Response(JSON.stringify({ error: 'Unauthorized. You must be logged in to submit the quiz.' }), { status: 401, headers: corsHeaders });
            }

            const { quiz_date, answers } = body;

            if (!quiz_date || !answers || !Array.isArray(answers)) {
                return new Response(JSON.stringify({ error: 'Invalid answers format' }), { status: 400, headers: corsHeaders });
            }

            const { data: submitRes, error: submitErr } = await supabaseUserClient.rpc('submit_quiz_answers', {
                p_quiz_date: quiz_date,
                p_answers: answers
            });

            if (submitErr) {
                return new Response(JSON.stringify({ error: submitErr.message }), { status: 400, headers: corsHeaders });
            }

            return new Response(JSON.stringify({ results: submitRes }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        // Route: /leaderboard
        if (pathname.endsWith('/leaderboard') || action === 'leaderboard') {
            const { data: leaderboard, error: ldbErr } = await supabase
                .from('leaderboard')
                .select('user_id, points, period, period_start')
                .order('points', { ascending: false })
                .limit(10);

            return new Response(JSON.stringify({ leaderboard: leaderboard || [] }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
        }

        return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: corsHeaders });

    } catch (err) {
        console.error('Edge Function Error:', err);
        return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
    }
});
