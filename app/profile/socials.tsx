"use client";
import { useCommunityProfile } from "./context";
import { useLocale } from "../locale-provider";
export function ProfileSocials() {
  const profile = useCommunityProfile(); const { t } = useLocale();
  if (!profile?.socialLinks.length) return null;
  return <ul className="profile-socials" aria-label={t("Media społecznościowe")}>{profile.socialLinks.map(link => <li key={link.url + link.label}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>)}</ul>;
}
