import { useInsertionEffect, useLayoutEffect } from 'react';

// Document-level styles stay isolated because the original screens use different themes.
export default function PageShell({ metadata, css, children }) {
  useInsertionEffect(() => {
    const links = metadata.links.map((attributes) => {
      const link = document.createElement('link');
      Object.entries(attributes).forEach(([name, value]) => link.setAttribute(name, value));
      document.head.append(link);
      return link;
    });
    const style = document.createElement('style');
    style.dataset.screen = metadata.id;
    style.textContent = css;
    document.head.append(style);
    return () => {
      style.remove();
      links.forEach((link) => link.remove());
    };
  }, [css, metadata]);

  useLayoutEffect(() => {
    document.documentElement.className = metadata.htmlClass;
    document.documentElement.lang = metadata.lang;
    document.body.className = metadata.bodyClass;
    document.body.dataset.screen = metadata.id;
    document.title = metadata.title;
    const viewport = document.querySelector('meta[name="viewport"]');
    viewport.setAttribute('content', metadata.viewport);
  }, [metadata]);

  return children;
}
