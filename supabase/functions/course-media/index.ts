import { createClient } from 'npm:@supabase/supabase-js@2.121.0';
import { courseMediaHandler } from './handler.js';

const url = Deno.env.get('SUPABASE_URL')!;
const learnerKey = Deno.env.get('SUPABASE_ANON_KEY')!;
const serverKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const auth = { persistSession: false, autoRefreshToken: false };
const storage = createClient(url, serverKey, { auth }).storage.from('course-media');

Deno.serve(courseMediaHandler({
  learner: (bearer: string) => createClient(url, learnerKey, {
    auth,
    global: { headers: { Authorization: bearer } },
  }),
  sign: (paths: string[], seconds: number) => storage.createSignedUrls(paths, seconds),
}));
