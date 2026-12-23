import 'server-only';
import {supabaseRest} from '../supabase-server';
import {cleanContact} from '../calendar/model';
import {rsvpBucketKey,rsvpClientKey} from './identity';
export type RsvpAttempt={allowed:boolean;retryAfter:number};
export async function consumeRsvpAttempt(request:Request,body:unknown):Promise<RsvpAttempt>{
 const secret=process.env.SUPABASE_SERVICE_ROLE_KEY,instance=process.env.SUPABASE_URL??process.env.NEXT_PUBLIC_SUPABASE_URL;
 if(!secret||!instance)throw Error('Rate store unavailable');
 const x=body&&typeof body==='object'&&!Array.isArray(body)?body as Record<string,unknown>:{};
 const action=x.action==='register'?'register':x.action==='cancel'?'cancel':'invalid';
 const target=action==='register'?cleanContact(x.contact):action==='cancel'&&typeof x.token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(x.token)?x.token:null;
 const targetKey=target?rsvpBucketKey(target,action,secret,instance):null;
 const clientKey=rsvpClientKey(request,process.env.RSVP_TRUST_PROXY_IP==='1',secret,instance);
 const response=await supabaseRest('rpc/consume_church_rsvp_attempt',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({p_action:action,p_target:targetKey,p_client:clientKey}),signal:AbortSignal.timeout(3500)});
 if(!response.ok)throw Error('Rate store unavailable');
 const result=await response.json();
 if(!result||typeof result.allowed!=='boolean'||!Number.isInteger(result.retryAfter)||result.retryAfter<0||result.retryAfter>600||(!result.allowed&&result.retryAfter<1))throw Error('Invalid rate result');
 return result;
}
