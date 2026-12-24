const ID = /^[A-Za-z0-9_-]{11}$/;

export function idYouTube(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^(www|m)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null;
  else if (host === 'youtube.com') {
    const [, tipo, resto] = u.pathname.split('/');
    if (tipo === 'watch') id = u.searchParams.get('v');
    else if (tipo === 'shorts' || tipo === 'embed') id = resto ?? null;
  }
  return id && ID.test(id) ? id : null;
}
