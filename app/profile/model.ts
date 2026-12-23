import {parseMapPoint,type MapPoint} from "../site-pages/map-model";
export type CommunityProfile={mapPoint?:MapPoint|null;name:string;logoId:string|null;email:string;phone:string;address:string;socialLinks:{label:string;url:string}[];worshipTimes:string;seoTitle:string;seoDescription:string};
export type ProfileEntry={draft:CommunityProfile;published:CommunityProfile|null;revision:number};
export const defaultProfile:CommunityProfile={name:"Community",logoId:null,email:"",phone:"",address:"",socialLinks:[],worshipTimes:"",seoTitle:"",seoDescription:""};
export const isProfileLogoId=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
export const profileLogoUrl=(id:unknown)=>isProfileLogoId(id)?'/api/profile-logo/'+id:null;
function text(v:unknown,max:number){if(typeof v!=='string'||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v))throw Error('Nieprawidłowa lub zbyt długa treść profilu.');return v.trim();}
export function parseProfile(value:unknown):CommunityProfile{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Nieprawidłowy profil.');
 const x=value as Record<string,unknown>;
 if(Object.keys(x).filter(key=>key!=='mapPoint').sort().join(',')!==Object.keys(defaultProfile).sort().join(','))throw Error('Nieobsługiwane pola profilu.');
 const name=text(x.name,140),email=text(x.email,254),phone=text(x.phone,40),address=text(x.address,600),worshipTimes=text(x.worshipTimes,600),seoTitle=text(x.seoTitle,140),seoDescription=text(x.seoDescription,280);
 if(!name||(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))||(phone&&!/^\+?[\d ()-]{6,40}$/.test(phone))||(x.logoId!==null&&!isProfileLogoId(x.logoId))||!Array.isArray(x.socialLinks)||x.socialLinks.length>8)throw Error('Sprawdź nazwę, kontakt, logo i linki.');
 const socialLinks=x.socialLinks.map((raw:unknown)=>{
  if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Nieprawidłowy link.');
  const link=raw as Record<string,unknown>;if(Object.keys(link).sort().join(',')!=='label,url')throw Error('Nieprawidłowy link.');
  const label=text(link.label,60),url=text(link.url,1000);let parsed:URL;
  try{parsed=new URL(url);}catch{throw Error('Link społecznościowy musi być pełnym adresem HTTPS.');}
  if(!label||/[\s\\]/.test(url)||parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port)throw Error('Link społecznościowy musi używać HTTPS bez hasła i portu.');
  return {label,url:parsed.href};
 });
 return {...(x.mapPoint!==undefined?{mapPoint:x.mapPoint===null?null:parseMapPoint(x.mapPoint)}:{}),name,logoId:x.logoId as string|null,email,phone,address,socialLinks,worshipTimes,seoTitle,seoDescription};
}
