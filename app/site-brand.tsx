"use client";
import {useSiteDesign} from "./design/context";
import {useInstallation} from "./locale-provider";
import {useCommunityProfile} from "./profile/context";
import {profileLogoUrl} from "./profile/model";
import {variantUrl} from "./site-image-render";
import Link from "./localized-link";
export function Brand({ compact = false, scope="header" }: { compact?: boolean; scope?:"header"|"footer" }) {
  const design=useSiteDesign();
  const { siteName } = useInstallation();
  const profile = useCommunityProfile();
  const name = profile?.name ?? siteName;
  const logo = profileLogoUrl(profile?.logoId);
  return <Link className="brand" href={design?.header.brandHref??"/#start"} aria-label={name}>
    {/* eslint-disable-next-line @next/next/no-img-element -- fixed logo uses the existing optimizer without image hydration code */}
    <img src={logo ?? variantUrl("/images/logo.png", 64)} srcSet={logo ? undefined : `${variantUrl("/images/logo.png", 64)} 1x, ${variantUrl("/images/logo.png", 128)} 2x`} alt="" width={50} height={50} loading="eager" fetchPriority="high" decoding="async"/>
    <span className={compact||scope==="header"&&design?.header.showName===false ? "sr-only" : "brand-copy"}><strong>{name}</strong></span>
  </Link>;
}
