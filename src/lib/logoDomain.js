/* The key under which a university's logo is stored: the site's host without "www." (shared with scripts/gen-logos.mjs). */
export const logoDomain = url => {
  if (!url) return '';
  try { return new URL(/^https?:\/\//.test(url) ? url : 'https://' + url).hostname.toLowerCase().replace(/^www\./, ''); }
  catch (e) { return ''; }
};
