"use client";
import {useCommunityProfile} from "../profile/context";
import {useLocale,LocaleScope} from "../locale-provider";
import {ProfileSocials} from "../profile/socials";
import {translate,localeTag} from "../i18n";
import {builderUiMessages} from "../builder-ui-messages";
import type {Locale} from "../news-model";
import type {ContactsBlock} from "./model";
import "./contacts.css";
export function ContactsBlockView({block,locale:contentLocale}:{block:ContactsBlock;locale?:Locale}){
 const profile=useCommunityProfile(),context=useLocale(),locale=contentLocale??context.locale;
 const t=(source:string)=>builderUiMessages[source]?.[locale]??translate(source,locale);
 if(!profile)return null;
 const fields=[
  {show:block.showEmail,value:profile.email,label:t('E-mail'),href:'mailto:'+profile.email},
  {show:block.showPhone,value:profile.phone,label:t('Telefon kontaktowy'),href:'tel:'+profile.phone.replace(/[^+0-9]/g,'')},
  {show:block.showAddress,value:profile.address,label:t('Adres wspólnoty')},
  {show:block.showWorshipTimes,value:profile.worshipTimes,label:t('Czas nabożeństw')},
 ].filter(field=>field.show&&field.value);
 if(!block.title.trim()&&!block.showName&&!fields.length&&(!block.showSocialLinks||!profile.socialLinks.length))return null;
 return <section className="builder-contacts" lang={localeTag(locale)}><h2>{block.title.trim()||t('Kontakt')}</h2>{block.showName&&<p className="builder-contacts-name">{profile.name}</p>}{fields.length>0&&<dl>{fields.map(field=><div key={field.label}><dt>{field.label}</dt><dd>{field.href?<a href={field.href}>{field.value}</a>:field.value}</dd></div>)}</dl>}{block.showSocialLinks&&profile.socialLinks.length>0&&<div className="builder-contacts-socials"><h3>{t('Media społecznościowe')}</h3><LocaleScope locale={locale}><ProfileSocials/></LocaleScope></div>}</section>;
}
