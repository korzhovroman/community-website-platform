import {createInterface} from 'node:readline/promises';
import {Writable} from 'node:stream';
import {stdin,stdout} from 'node:process';
import {readFileSync,existsSync,writeFileSync,chmodSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {serverConfig,saveConfiguration,parseEnv} from './config.mjs';
import {docker,inspect,command} from './process.mjs';
import {migrate} from './migrate.mjs';
import {backup,restore,resume} from './backup.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),action=process.argv[2];
async function question(text,secret=false){
 stdout.write(text+': ');const output=secret?new Writable({write(_chunk,_encoding,done){done();}}):stdout;
 const input=createInterface({input:stdin,output,terminal:stdin.isTTY});try{return(await input.question('')).trim();}finally{input.close();if(secret)stdout.write('\n');}
}
async function configure(){
 if(!stdin.isTTY)throw Error('Configure in an interactive terminal. Secrets are not accepted as command-line arguments.');
 console.log('Use a NEW dedicated self-hosted Supabase. No default administrator or shared keys are installed.');
 const PUBLIC_SITE_URL=await question('Website URL (HTTPS, or local HTTP)'),SUPABASE_URL=await question('Supabase API URL (HTTPS, or loopback HTTP)'),SUPABASE_ANON_KEY=await question('Supabase anon key',true),SUPABASE_SERVICE_ROLE_KEY=await question('Supabase service-role key',true);
 const database=await question('Docker database container name'),storage=await question('Docker Storage container name');const db=inspect([database])[0],store=inspect([storage])[0];
 const label=db.Config.Labels?.['com.docker.compose.project']?'com.docker.compose.project':'com.supabase.cli.project',project=db.Config.Labels?.[label];if(!project||store.Config.Labels?.[label]!==project)throw Error('Choose containers in the same dedicated backend project.');
 const containers=docker(['ps','-a','--filter','label='+label+'='+project,'--format','{{.Names}}']).trim().split('\n');
 const port=Number(await question('Local application port (for example 43900)'));
 const backendFiles=(await question('Absolute backend configuration files to include in backups, separated by ; (.env and compose/config file)')).split(';').map(s=>s.trim()).filter(Boolean);
 const localOnly=await question('Local fictional-data rehearsal only? yes/no');if(!['yes','no'].includes(localOnly))throw Error('Answer yes or no.');
 saveConfiguration(root,{PUBLIC_SITE_URL,SUPABASE_URL,SUPABASE_ANON_KEY,SUPABASE_SERVICE_ROLE_KEY,localOnly:localOnly==='yes'},{database,storage,containers,port,backendFiles});console.log('Saved private .env.local and .community-server.json. Keep the installation token private; read it locally from .env.local when the web installer asks.');
}
async function doctor(){
 const c=serverConfig(root),env=parseEnv(resolve(root,'.env.local'));if(existsSync(resolve(root,'.community-maintenance.json')))throw Error('Interrupted backup: keep the app stopped and run server:resume.');
 if(!/^[a-f0-9]{64}$/.test(env.SMTP_SETTINGS_KEY??''))throw Error('SMTP encryption key is missing or invalid.');
 for(const row of inspect(c.containers))if(!row.State.Running||row.State.Health&&row.State.Health.Status!=='healthy')throw Error('A registered backend container is not ready.');
 const response=await fetch(env.SUPABASE_URL+'/storage/v1/bucket',{headers:{apikey:env.SUPABASE_ANON_KEY,authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY},signal:AbortSignal.timeout(10000),redirect:'error'});if(!response.ok)throw Error('Storage check failed.');const buckets=await response.json();
 if(!['site-media','news','homepage','event-media','support','sermons','prayer-media'].every(id=>buckets.some(b=>b.id===id&&b.public===false)))throw Error('Required private buckets are missing or public. Run migrations on the dedicated instance.');
 const state=await fetch(env.SUPABASE_URL+'/rest/v1/platform_installation?select=installed_at',{headers:{apikey:env.SUPABASE_ANON_KEY,authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY},signal:AbortSignal.timeout(10000),redirect:'error'});if(!state.ok)throw Error('Installation schema is unavailable.');
 console.log('PASS: backend ready; installation schema; seven private buckets; server encryption key.');console.log(existsSync(resolve(root,'.next/BUILD_ID'))?'PASS: production build present.':'NEXT: npm run build');
}
try{
 if(action==='configure')await configure();
 else if(action==='migrate')await migrate(root);
 else if(action==='check')await doctor();
 else if(action==='check-restored'){
  const c=serverConfig(root),manifest=JSON.parse(readFileSync(resolve(process.argv[3]??'','manifest.json')));if(manifest.id!==c.id)throw Error('Backup belongs to another installation.');
  for(const row of manifest.images)if(inspect([row.name])[0].Image!==row.image)throw Error('A recovered backend image differs from the backup.');
  await doctor();console.log('PASS: recovered backend image IDs match the backup.');
 }
 else if(action==='start'){const c=serverConfig(root),require=createRequire(import.meta.url);await doctor();await command(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(c.port)],{cwd:root,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});}
 else if(action==='finish-setup'){
  const c=serverConfig(root),env=parseEnv(resolve(root,'.env.local'));const r=await fetch('http://127.0.0.1:'+c.port+'/api/setup',{signal:AbortSignal.timeout(10000)});if(!r.ok||!(await r.json()).installed)throw Error('Installation is not confirmed complete.');env.SETUP_TOKEN='';writeFileSync(resolve(root,'.env.local'),Object.entries(env).map(([k,v])=>k+'='+JSON.stringify(v)).join('\n')+'\n',{mode:0o600});chmodSync(resolve(root,'.env.local'),0o600);console.log('Installation token removed from file. Restart the app to remove it from process memory.');
 }
 else if(action==='resume')await resume(root);
 else if(action==='backup')await backup(root,process.argv[3]??'');
 else if(action==='restore')await restore(root,process.argv[3]??'',process.argv[4]);
 else throw Error('Use configure | migrate | check | check-restored /backup | start | finish-setup | backup /absolute/directory | restore /absolute/directory <installation-id>.');
}catch(error){console.error(error instanceof Error?error.message:'Operation failed.');process.exitCode=1;}
