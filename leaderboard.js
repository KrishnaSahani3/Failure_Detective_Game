import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://rncjbdzsxybbkgfhalgn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_M7Xgwe3Oe3OyM3sVFyr1ag_L7CPGrpk';

const db = createClient(SUPABASE_URL, SUPABASE_KEY);

async function getUserId() {
    const { data } = await db.auth.getSession();
    if (data.session) return data.session.user.id;
    const { data: signedIn, error } = await db.auth.signInAnonymously();
    if (error) throw error;
    return signedIn.user.id;
}

export async function saveScore({ name, xp, coins, stars, cleared }) {
    const user_id = await getUserId();
    const { error } = await db
        .from('scores')
        .upsert({ user_id, name, xp, coins, stars, cleared }, { onConflict: 'user_id,name' });
    if (error) throw error;
}

export async function getTopScores(limit = 20) {
    const { data, error } = await db
        .from('scores')
        .select('name, xp, coins, stars, cleared')
        .order('xp', { ascending: false })
        .limit(limit);
    if (error) throw error;
    return data;
}