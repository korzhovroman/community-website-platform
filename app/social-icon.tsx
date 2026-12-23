export function SocialIcon({ name }: { name: "facebook" | "instagram" | "youtube" }) {
  const shapes = {
    facebook: <path d="M14 22v-8h3l.5-4H14V7.5c0-1 .3-1.5 1.5-1.5H18V2.5c-.7-.2-1.8-.3-3-.3-3 0-5 1.8-5 5.1V10H7v4h3v8z" fill="currentColor"/>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></>,
    youtube: <><rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="m10 8.5 6 3.5-6 3.5z" fill="currentColor"/></>,
  };
  return <svg className={`social-icon social-icon-${name}`} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">{shapes[name]}</svg>;
}
