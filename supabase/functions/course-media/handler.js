import { courseMediaPaths, privateMediaPrefix } from '../_shared/course-media.js';

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, x-supabase-api-version, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const result = (body, status = 200) => Response.json(body, { status, headers });
const deny = () => result({ error: 'This video is unavailable for your account.' }, 403);
const unavailable = () => result({ error: 'Could not load the video. Please try again.' }, 503);

export function courseMediaHandler({ learner, sign }) {
  return async request => {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'POST') return result({ error: 'Use POST.' }, 405);
    const bearer = request.headers.get('authorization');
    if (!bearer?.startsWith('Bearer ')) return result({ error: 'Sign in to watch.' }, 401);
    const account = learner(bearer);
    const { data: identity, error: authError } = await account.auth.getUser(bearer.slice(7));
    if (authError || !identity?.user || identity.user.is_anonymous) return result({ error: 'Sign in to watch.' }, 401);

    const { course, day, lecture } = await request.json().catch(() => null) ?? {};
    const paths = courseMediaPaths(course, day, lecture);
    if (!paths) return result({ error: 'Unknown lecture.' }, 400);
    const preview = day === 1 && lecture === 1;
    const { data: content, error: contentError } = await account.from('course_content')
      .select('preview,media:payload->media')
      .eq('course_id', course).in('resource', [`lecture/${day}/${lecture}`, `lecture-written/${day}/${lecture}`]);
    if (contentError) return unavailable();
    const entry = content.find(row => row.preview === preview && row.media?.video === privateMediaPrefix + paths.video);
    if (!entry) return deny();

    let seconds = 600;
    if (!preview) {
      const { data: enrollment, error } = await account.from('course_enrollments').select('expires_at')
        .eq('user_id', identity.user.id).eq('course_id', course).maybeSingle();
      if (error) return unavailable();
      const remaining = Math.floor((Date.parse(enrollment?.expires_at) - Date.now()) / 1000);
      if (!(remaining > 2)) return deny();
      seconds = Math.min(seconds, remaining - 2);
    }

    const hasPoster = entry.media.poster === privateMediaPrefix + paths.poster;
    const { data: links, error } = await sign(hasPoster ? [paths.video, paths.poster] : [paths.video], seconds);
    if (error) return unavailable();
    const video = links.find(link => link.path === paths.video)?.signedUrl;
    const poster = links.find(link => link.path === paths.poster)?.signedUrl;
    if (!video) return result({ error: 'This video has not been uploaded yet.' }, 404);
    return result({ video, poster, expiresIn: seconds });
  };
}
