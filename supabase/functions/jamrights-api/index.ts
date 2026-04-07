import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Simple English normalization and Patois mapping
const normalizeInput = (input: string): string => {
    let normalized = input.toLowerCase().trim();

    // Remove excessive punctuation and emojis
    normalized = normalized.replace(/[^\w\s'?]/gi, '');

    // Collapse repeated characters (e.g., "soooo" -> "so")
    normalized = normalized.replace(/(.)\1{2,}/g, '$1$1');

    // Basic Patois to English mapping
    const patoisMap: { [key: string]: string } = {
        'weh': 'what',
        'fi': 'to',
        'dem': 'them',
        'dat': 'that',
        'mi': 'i',
        'yuh': 'you',
        'inna': 'in',
        'pon': 'on',
        'bout': 'about',
        'wid': 'with',
        'nuff': 'plenty',
        'nah': 'not',
        'cyaa': 'cannot',
        'cyah': 'cannot',
        'ting': 'thing',
        'trow': 'throw',
        'pickney': 'child',
        'pickny': 'child',
        'lawd': 'lord',
        'mon': 'man',
    };

    const words = normalized.split(/\s+/);
    const mappedWords = words.map(word => patoisMap[word] || word);

    return mappedWords.join(' ');
};

const redactPII = (text: string) => {
    // Very basic redaction of emails and basic formats
    let redacted = text.replace(/[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}/g, '[EMAIL_REDACTED]');
    // Note: Full PII library would be used here in production
    const isRedacted = redacted !== text;
    return { redactedText: redacted, piiRedacted: isRedacted };
};

// Singleton to hold the native Supabase Rust AI session
class EmbeddingPipeline {
    static instance: any = null;

    static getInstance() {
        if (this.instance === null) {
            // Wait! Supabase updated their API. It only takes ONE parameter now!
            // @ts-ignore
            this.instance = new Supabase.ai.Session('gte-small');
        }
        return this.instance;
    }
}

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
            } catch (e) {
                body = {};
            }
        }

        const action = body.action || '';

        // Route: /chat
        if (pathname.endsWith('/chat') || action === 'chat') {
            if (!user) {
                return new Response(JSON.stringify({ error: 'Unauthorized. Please log in.' }), { status: 401, headers: corsHeaders });
            }

            const { session_id, category_slug, issue_slug, message } = body;

            if (!message || !issue_slug || !category_slug) {
                return new Response(JSON.stringify({ error: 'Missing message, category_slug, or issue_slug' }), {
                    status: 400,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }

            const normalized = normalizeInput(message);
            const { redactedText, piiRedacted } = redactPII(normalized);

            // Fetch Issue UUID using slug
            const { data: issueData, error: dbError } = await supabase
                .from('legal_issues')
                .select('id, category_id, title, faqs:legal_chunks(content, answer)')
                .eq('slug', issue_slug)
                .eq('is_active', true)
                .single();

            if (dbError || !issueData) {
                return new Response(JSON.stringify({ error: 'Issue not found' }), { status: 404, headers: corsHeaders });
            }

            // Generate 384D Vector Embedding for the User's Query using Native Supabase AI
            let embeddingArray = null;
            try {
                const session = EmbeddingPipeline.getInstance();
                const output = await session.run(redactedText, { mean_pool: true, normalize: true });
                embeddingArray = Array.from(output);
            } catch (embedErr) {
                console.error("Embedding generation failed:", embedErr);
                // Fallback gracefully (we will just skip semantic search and use fallback text)
            }

            let matchKind = 'none';
            let matchScore = 0;
            let matchedQaId = null;
            let matchedChunkId = null;
            let replyMarkdown = "I'm sorry, I don't have a direct answer for that specific question in this issue's data. Could you try rephrasing?";

            if (embeddingArray) {
                // 1) Match against QA Cache (High threshold ~0.65 similarity means very close meaning)
                const { data: qcData } = await supabase.rpc('match_cached_answer_semantic', {
                    p_issue_id: issueData.id,
                    p_embedding: JSON.stringify(embeddingArray),
                    p_threshold: 0.65
                });

                if (qcData && qcData.length > 0) {
                    matchKind = 'qa_cache';
                    matchedQaId = qcData[0].id;
                    matchScore = qcData[0].similarity;
                    replyMarkdown = qcData[0].answer;

                    await supabase.from('qa_cache')
                        .update({ times_used: (qcData[0].times_used || 0) + 1, last_used_at: new Date().toISOString() })
                        .eq('id', matchedQaId);
                } else {
                    // 2) Fallback to searching Chunks (~0.5 similarity means conceptual relevance)
                    const { data: chunkData } = await supabase.rpc('match_chunk_semantic', {
                        p_issue_id: issueData.id,
                        p_embedding: JSON.stringify(embeddingArray),
                        p_threshold: 0.50
                    });

                    if (chunkData && chunkData.length > 0) {
                        matchKind = 'chunk';
                        matchedChunkId = chunkData[0].id;
                        matchScore = chunkData[0].similarity;
                        replyMarkdown = chunkData[0].answer ? chunkData[0].answer : chunkData[0].content;
                    } else {
                        // If no match insert to unanswered queue
                        await supabase.from('unanswered_questions').insert({
                            issue_id: issueData.id,
                            normalized_text: redactedText,
                            example_texts: [message],
                            reason: 'no_match'
                        }).select();
                    }
                }
            } else {
                // Insert to unanswered queue immediately if embedding failed
                await supabase.from('unanswered_questions').insert({
                    issue_id: issueData.id,
                    normalized_text: redactedText,
                    example_texts: [message],
                    reason: 'embedding_failure'
                });
            }

            // 3) Atomic RPC for Quota check & event logging (MUST use User Client for auth.uid() to work)
            const { data: rpcRes, error: rpcError } = await supabaseUserClient.rpc('consume_prompt_point', {
                p_session_id: session_id || crypto.randomUUID(),
                p_category_slug: category_slug,
                p_issue_slug: issue_slug,
                p_raw_text: message,
                p_normalized_text: redactedText,
                p_pii_redacted: piiRedacted,
                p_match_kind: matchKind,
                p_matched_qa_id: matchedQaId,
                p_matched_chunk_id: matchedChunkId,
                p_match_score: matchScore,
                p_intent: 'general_inquiry',
                p_suggested_intents: []
            });

            if (rpcError) {
                console.error('RPC Error:', rpcError);
                return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500, headers: corsHeaders });
            }

            const usageData = rpcRes[0];

            if (!usageData?.allowed) {
                return new Response(JSON.stringify({
                    error: { code: 'quota_exceeded', message: 'Weekly limit reached. Wait for refresh.' },
                    usage: usageData
                }), { status: 429, headers: corsHeaders });
            }

            return new Response(JSON.stringify({
                mode: "free",
                reply_markdown: replyMarkdown,
                matched: {
                    match_kind: matchKind,
                    matched_chunk_id: matchedChunkId,
                    match_score: matchScore
                },
                suggestions: issueData.faqs?.slice(0, 3).map((f: any) => ({ label: f.content, intent: 'query' })) || [],
                usage: usageData
            }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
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

        // Secret Route: /backfill
        if (action === 'backfill_embeddings') {
            if (body.secret !== 'backfill_secret_2026') {
                 return new Response(JSON.stringify({ error: 'Requires Valid Secret' }), { status: 403, headers: corsHeaders });
            }
            
            const adminSupabase = createClient(Deno.env.get('SUPABASE_URL') || '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '');
            const session = EmbeddingPipeline.getInstance();
            let count = 0;

            const { data: chunks } = await adminSupabase.from('legal_chunks').select('id, content').is('embedding', null).limit(5);
            if (chunks) {
                for (const chunk of chunks) {
                    const output = await session.run(chunk.content, { mean_pool: true, normalize: true });
                    await adminSupabase.from('legal_chunks').update({ embedding: JSON.stringify(Array.from(output)) }).eq('id', chunk.id);
                    count++;
                }
            }

            return new Response(JSON.stringify({ processed: count, message: 'Backfill complete. Run again if processed == 5.' }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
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
