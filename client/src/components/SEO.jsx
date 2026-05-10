import { useEffect } from 'react';

const setMeta = (name, content, attr = 'name') => {
  if (!content) return;
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export default function SEO({ title, description, image, url }) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) setMeta('description', description);
    if (title) {
      setMeta('og:title', title, 'property');
      setMeta('twitter:title', title);
    }
    if (description) {
      setMeta('og:description', description, 'property');
      setMeta('twitter:description', description);
    }
    if (image) {
      setMeta('og:image', image, 'property');
      setMeta('twitter:image', image);
      setMeta('twitter:card', 'summary_large_image');
    }
    if (url) setMeta('og:url', url, 'property');
    setMeta('og:type', 'website', 'property');
  }, [title, description, image, url]);
  return null;
}
