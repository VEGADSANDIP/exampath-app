/* બહારથી આવેલું લખાણ (બેકઅપ, પ્રશ્નો) HTML તરીકે કદી ન ચાલે — રિએક્ટ આપમેળે સાફ કરે છે.
   જ્યાં HTML-સ્ટ્રિંગ જોઈએ ત્યાં આ વાપરવું. */
export function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
