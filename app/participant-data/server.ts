import 'server-only';
import {supabaseRest} from '../supabase-server';
import {participantPageSize,type DataQuery,type Deletion,type Retention,type RetentionEntry} from './model';
export type ParticipantRecord={id:string;occurrence_id:string;contact:string;created_at:string;cancelled_at:string|null;first_name:string|null;last_name:string|null;phone:string|null;title:string;content_locale:string;translations:Record<string,{title:string}>;starts_at:string;ends_at:string;time_zone?:string;expires_at:string|null;consent_policy_version:string|null;consent_settings_revision:number|null;consent_confirmed_at:string|null;consent_locale:string|null;consent_text_locale:string|null;consent_policy_locale:string|null;consent_text:string|null};
export type ParticipantPage={retention:RetentionEntry;records:ParticipantRecord[];nextCursor:string|null};
async function rpc(name:string,body:unknown){
 const r=await supabaseRest('rpc/'+name,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('Dane uczestników są chwilowo niedostępne.');return r.json();
}
export async function readParticipantData(query:DataQuery):Promise<ParticipantPage>{
 const data=await rpc('read_church_participant_data',{p_mode:query.mode,p_cursor:query.cursor,p_occurrence:query.occurrence}) as Omit<ParticipantPage,'nextCursor'>;
 const more=data.records.length>participantPageSize;data.records=data.records.slice(0,participantPageSize);
 return {...data,nextCursor:more?data.records.at(-1)!.id:null};
}
export const saveRetention=(settings:Retention,revision:number,actor:string):Promise<RetentionEntry|null>=>rpc('save_church_rsvp_retention',{p_days:settings.days,p_revision:revision,p_actor:actor});
export const deleteParticipants=(input:Deletion):Promise<{status:'deleted'|'conflict'|'not_found';count?:number}>=>rpc('delete_church_participant_data',{p_ids:input.ids,p_mode:input.mode,p_revision:input.revision});
export async function exportParticipantPage(page:ParticipantPage){
 const versions=[...new Set(page.records.flatMap(row=>row.consent_policy_version?[row.consent_policy_version]:[]))];
 let policies:unknown[]=[];
 if(versions.length){
  const r=await supabaseRest('church_privacy_versions?select=id,document,published_at&id=in.('+versions.join(',')+')',{signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error('Dane uczestników są chwilowo niedostępne.');policies=await r.json();
  if(policies.length!==versions.length)throw Error('Dane uczestników są chwilowo niedostępne.');
 }
 return {format:'community-participants-v1',exportedAt:new Date().toISOString(),...page,policies};
}
