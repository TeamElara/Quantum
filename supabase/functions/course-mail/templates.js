const courseNames = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));
const accessDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

export function buildCourseMail(job, siteUrl, replyTo) {
  const welcome = job.kind === 'welcome';
  const course = welcome ? job.course : 'beginner';
  if (!Object.hasOwn(courseNames, course)) throw new Error('Unknown course');
  const level = courseNames[course];
  const name = job.name?.trim().split(/\s+/)[0] || 'there';
  const site = new URL('/', siteUrl);
  const banner = new URL('course-email-banner.jpg', site).href;
  const lesson = new URL(`#${course}/day/1/1`, site).href;
  const next = new URL(`#${course}/${welcome ? 'roadmap' : 'enroll'}`, site).href;
  const unsubscribe = welcome ? '' : new URL(`email-preferences.html#${job.unsubscribeToken}`, site).href;
  const subject = welcome ? `Quantum in Four: Welcome to ${level}` : 'Quantum in Four: Try Day 01';
  const headline = welcome ? 'Your course is ready.' : 'Start with Day 01.';
  const intro = welcome
    ? `Hi ${name}, your enrollment in ${level} on Quantum in Four is confirmed. Start with one short lecture and follow the 30-day roadmap at your own pace.`
    : `Hi ${name}, you recently signed in to Quantum in Four. If you’re ready to start, the first lesson explores why physicists needed a new way to describe light and matter.`;
  const detailTitle = welcome ? 'Your access ends' : 'What quantum mechanics is about';
  const detail = welcome ? accessDate.format(new Date(job.expiresAt)) : 'Day 01 · Lecture 1 preview';
  const primary = welcome ? 'Start Day 01' : 'Try Day 01 for free';
  const secondary = welcome ? 'View your roadmap' : 'Go to enrollment';
  const button = welcome ? '#f2f2f0' : '#f2926b';
  const footer = welcome
    ? `<a href="mailto:${escape(replyTo)}" style="color:#c8c8c5;text-decoration:underline">Questions? Email us</a>`
    : `<a href="${escape(unsubscribe)}" style="color:#c8c8c5;text-decoration:underline">Unsubscribe from reminders</a>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:0;background:#121212;font-family:Arial,Helvetica,sans-serif;color:#f2f2f0">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#121212"><tr><td align="center" style="padding:20px 12px">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#090909;border:1px solid #303030">
      <tr><td><img src="${escape(banner)}" width="560" alt="Quantum in Four" style="display:block;width:100%;max-width:560px;height:auto;border:0;background:#000;color:#f2f2f0"></td></tr>
      <tr><td style="padding:28px 28px 24px">
        <h1 style="margin:0 0 14px;font-size:36px;line-height:1.08;font-weight:500;letter-spacing:-.04em;color:#f2f2f0">${headline}</h1>
        <p style="margin:0 0 22px;font-size:16px;line-height:1.55;color:#c8c8c5">${escape(intro)}</p>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td style="padding:12px 15px;background:#171717;border-left:2px solid #f2926b;color:#adadab;font-size:14px;line-height:1.5">
          <strong style="color:#f2f2f0">${detailTitle}</strong><br>${escape(detail)}
        </td></tr></table>
        <p style="margin:24px 0 0;font-size:14px;line-height:2.5">
          <a href="${escape(lesson)}" style="display:inline-block;padding:7px 16px;border-radius:7px;background:${button};color:#151515;text-decoration:none;font-weight:700">${primary} &rarr;</a>
          &nbsp;&nbsp;<a href="${escape(next)}" style="color:#c8c8c5;text-decoration:underline;white-space:nowrap">${secondary}</a>
        </p>
      </td></tr>
      <tr><td style="padding:14px 28px;border-top:1px solid #2a2a29;color:#adadab;font-size:13px">Team Elara &nbsp;&middot;&nbsp; ${footer}</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  const text = [
    headline, intro, `${detailTitle}\n${detail}`, `${primary}\n${lesson}`, `${secondary}\n${next}`,
    welcome ? `Team Elara · ${replyTo}` : `Team Elara\nUnsubscribe from reminders\n${unsubscribe}`,
  ].join('\n\n');

  return { subject, html, text };
}

// An explicit SMTP rejection is safe to retry. A lost connection during
// delivery can mean the server already accepted the message.
export function deliveryOutcome(error) {
  const code = error?.responseCode;
  if (code >= 400 && code < 500 || error?.code === 'EAUTH' || error?.code === 'EDNS') return 'retry';
  if (code >= 500 && code < 600) return 'failed';
  return 'review';
}
