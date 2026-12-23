import {readFileSync,writeFileSync,existsSync,realpathSync,lstatSync} from 'node:fs';
import {resolve} from 'node:path';
import {randomBytes,randomUUID} from 'node:crypto';
export const configName='.community-server.json';
function validateConfig(c){
 if(c.version!==1||!/^community-[a-f0-9-]{36}$/.test(c.id)||!Number.isInteger(c.port)||c.port<1024||c.port>65535||!/^[-a-zA-Z0-9_.]+$/.test(c.database)||!/^[-a-zA-Z0-9_.]+$/.test(c.storage)||!Array.isArray(c.containers)||!c.containers.length||c.containers.some(x=>!/^[-a-zA-Z0-9_.]+$/.test(x))||!c.containers.includes(c.database)||!c.containers.includes(c.storage)||!Array.isArray(c.backendFiles)||c.backendFiles.length<2||c.backendFiles.some(f=>typeof f!=='string'||!f.startsWith('/')))throw Error('Invalid server configuration.');
 return c;
}
export function serverConfig(root){root=realpathSync(root);return{...validateConfig(JSON.parse(readFileSync(resolve(root,configName),'utf8'))),root};}

export function parseEnv(file){
 const result={};for(const line of readFileSync(file,'utf8').split(/\r?\n/)){if(!line.trim()||line.trim().startsWith('#'))continue;const match=line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/);if(!match)throw Error('Unsupported environment-file syntax.');let value=match[2];if(value.startsWith('"')){try{value=JSON.parse(value);}catch{throw Error('Invalid quoted environment value.');}}else if(value.startsWith("'")){if(!value.endsWith("'"))throw Error('Invalid quoted value.');value=value.slice(1,-1);}result[match[1]]=value;}return result;
}
export function environment(values){
 const site=new URL(values.PUBLIC_SITE_URL),backend=new URL(values.SUPABASE_URL);for(const u of [site,backend]){if(u.username||u.password||u.search||u.hash||u.pathname!=='/'||!['https:','http:'].includes(u.protocol)||u.protocol==='http:'&&!['127.0.0.1','localhost','[::1]'].includes(u.hostname))throw Error('Use HTTPS URLs, or HTTP on loopback only.');}
 if(values.localOnly&&[site,backend].some(u=>!['127.0.0.1','localhost','[::1]'].includes(u.hostname)))throw Error('Local rehearsal requires loopback URLs.');
 for(const name of ['SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY'])if(typeof values[name]!=='string'||! /^[A-Za-z0-9_./+=-]{20,}$/.test(values[name]))throw Error('Missing backend credentials.');
 if(values.SUPABASE_ANON_KEY===values.SUPABASE_SERVICE_ROLE_KEY)throw Error('Anonymous and service-role keys must differ.');
 return{PUBLIC_SITE_URL:site.origin,SUPABASE_URL:backend.origin,SUPABASE_ANON_KEY:values.SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:values.SUPABASE_SERVICE_ROLE_KEY,SMTP_SETTINGS_KEY:randomBytes(32).toString('hex'),SETUP_TOKEN:randomBytes(32).toString('hex'),LOCAL_ONLY:values.localOnly?'1':'0',CHURCH_RSVP_ENABLED:'0',RSVP_TRUST_PROXY_IP:'0',PRAYER_REQUEST_ENABLED:'0',PERFORMANCE_SAMPLE_RATE:'0',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''};
}
export function saveConfiguration(root,values,backend){
 root=realpathSync(root);for(const file of ['.env.local',configName])if(existsSync(resolve(root,file)))throw Error('Configuration already exists; existing secrets were not changed.');
 const env=environment(values);const c={version:1,id:'community-'+randomUUID(),port:backend.port,database:backend.database,storage:backend.storage,containers:backend.containers,backendFiles:backend.backendFiles??[]};
 validateConfig(c);
 for(const file of c.backendFiles)if(!file||!existsSync(file)||!lstatSync(file).isFile())throw Error('Use existing regular backend configuration files.');
 c.backendFiles=c.backendFiles.map(file=>realpathSync(file));
 writeFileSync(resolve(root,'.env.local'),Object.entries(env).map(([k,v])=>k+'='+JSON.stringify(v)).join('\n')+'\n',{mode:0o600,flag:'wx'});
 try{writeFileSync(resolve(root,configName),JSON.stringify(c,null,2)+'\n',{mode:0o600,flag:'wx'});serverConfig(root);}catch(error){throw new Error('Configuration incomplete; keep the newly generated .env.local safe and finish server configuration.',{cause:error});}
 return env;
}
