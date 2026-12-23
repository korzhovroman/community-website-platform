"use client";
import {Brand} from "../site-brand";
import Link from "../localized-link";
import {useCommunityProfile} from "../profile/context";
import {ProfileSocials} from "../profile/socials";
import {useLocale} from "../locale-provider";
import {homeText} from "../homepage-copy";
import type {HomeBlock} from "../homepage-model";
import type {SiteDesign} from "./model";
export function DesignFooter({design,legacy,socials}:{design:SiteDesign;legacy:HomeBlock|null;socials:React.ReactNode}){
 const profile=useCommunityProfile(),{locale}=useLocale(),footer=design.footer;
 if(!footer.enabled)return null;
 const value=(key:string)=>legacy?homeText(legacy,locale,key):"";
 const phone=profile?.phone??value('phone'),email=profile?.email??value('email'),address=profile?.address??value('address'),schedule=profile?.worshipTimes??value('schedule');
 return <footer id="contact" className={`design-footer design-footer-${footer.layout}`}>
  {(footer.showBrand||footer.tagline||footer.showSocials)&&<div className="design-footer-lead">{footer.showBrand&&<Brand scope="footer"/>}{footer.tagline&&<p className="design-footer-tagline">{footer.tagline}</p>}{footer.showSocials&&(profile?<ProfileSocials/>:socials)}</div>}
  {footer.showVisit&&<div><h3>{footer.visitTitle}</h3><p className="home-lines">{address}</p><p className="home-lines">{schedule}</p></div>}
  {footer.showContacts&&<div><h3>{footer.contactTitle}</h3>{phone&&<a href={'tel:'+phone.replace(/[^+0-9]/g,'')}>{phone}</a>}{email&&<a href={'mailto:'+email}>{email}</a>}</div>}
  {footer.links.some(link=>link.visible)&&<div><h3>{footer.linksTitle}</h3>{footer.links.filter(link=>link.visible).map(link=><Link key={link.id} href={link.href} target={link.newTab?'_blank':undefined} rel={link.newTab?'noopener noreferrer':undefined}>{link.label}</Link>)}</div>}
 </footer>;
}
