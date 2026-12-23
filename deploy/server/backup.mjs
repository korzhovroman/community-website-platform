import {mkdirSync,writeFileSync,readFileSync,existsSync,statSync,realpathSync,copyFileSync,chmodSync,renameSync,unlinkSync} from 'node:fs';
import {resolve,dirname,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {createConnection} from 'node:net';
import {serverConfig} from './config.mjs';
import {docker,inspect} from './process.mjs';
async function sha(file){const hash=createHash('sha256');for await(const chunk of createReadStream(file))hash.update(chunk);return hash.digest('hex');}
async function appStopped(port){await new Promise((ok,fail)=>{const s=createConnection({host:'127.0.0.1',port});s.once('connect',()=>{s.destroy();fail(Error('Stop the application before copying or restoring data.'));});s.once('error',ok);s.setTimeout(1000,()=>{s.destroy();fail(Error('Unable to verify that the application is stopped.'));});});}
function managed(c,rows){
 if(rows.length!==c.containers.length)throw Error('Missing registered backend containers.');
 const label=rows[0].Config.Labels?.['com.docker.compose.project']?'com.docker.compose.project':'com.supabase.cli.project',project=rows[0].Config.Labels?.[label];
 if(!project||rows.some(r=>r.Config.Labels?.[label]!==project))throw Error('Backend containers must belong to one dedicated project.');
 const names=docker(['ps','-a','--filter','label='+label+'='+project,'--format','{{.Names}}']).trim().split('\n').filter(Boolean);
 if(names.some(n=>!c.containers.includes(n)))throw Error('Backend container list changed; register the complete dedicated stack before backup.');
}
export function selectArchiveImage(images,probe=docker){
 for(const image of new Set(images)){
  try{probe(['run','--rm','--network','none','--user','0','--entrypoint','tar',image,'--xattrs','--xattrs-include=*','--acls','-czf','/dev/null','--files-from','/dev/null']);return image;}catch{/* Alpine Postgres may contain only BusyBox tar. */}
 }
 throw Error('A registered backend image must provide tar with xattrs and ACL support. No backend containers were stopped or restore targets created.');
}
export function archiveMount(image,mount,directory,file,restore=false){
 const location=mount.Kind==='file'?dirname(mount.Source):mount.Source;
 const spec=mount.Type==='volume'?`type=volume,source=${location},target=/data${restore?'':',readonly'}`:`type=bind,source=${location},target=/data${restore?'':',readonly'}`;
 docker(['run','--rm','--network','none','--user','0','--entrypoint','tar','--mount',spec,'--mount',`type=bind,source=${directory},target=/backup${restore?',readonly':''}`,image,...(restore?['--xattrs','--xattrs-include=*','--acls','-xzpf','/backup/'+file,'-C','/data']:['--xattrs','--xattrs-include=*','--acls','-czpf','/backup/'+file,'-C','/data',mount.Kind==='file'?basename(mount.Source):'.'])]);
}
const journalName='.community-maintenance.json';
export function validateMaintenance(c,state){
 if(!state||state.id!==c.id||!Array.isArray(state.running)||state.running.some(n=>!c.containers.includes(n))||! /^(?:no|always|unless-stopped|on-failure(?::[0-9]+)?)$/.test(state.policy))throw Error('Invalid maintenance journal.');return state;
}
async function restartBackend(c,state){
 validateMaintenance(c,state);
 docker(['update','--restart='+state.policy,c.database]);
 if(state.running.includes(c.database)){docker(['start',c.database]);for(let i=0;i<120;i++){if(inspect([c.database])[0].State.Health?.Status==='healthy')break;if(i===119)throw Error('Database restart is not healthy. Keep the app stopped and run server:resume after investigation.');await new Promise(r=>setTimeout(r,500));}}
 const other=state.running.filter(n=>n!==c.database);if(other.length)docker(['start',...other]);
}
export async function resume(root){const c=serverConfig(root);await appStopped(c.port);const file=resolve(root,journalName);if(!existsSync(file))throw Error('No interrupted backend maintenance recorded.');await restartBackend(c,JSON.parse(readFileSync(file)));unlinkSync(file);console.log('Previous backend restart policy and running containers restored. Run server:check before starting the app.');}
export async function backup(root,destination){
 const c=serverConfig(root);await appStopped(c.port);if(existsSync(resolve(root,journalName)))throw Error('An interrupted backup needs server:resume first.');destination=resolve(destination);if(destination.includes(',')||destination===root||destination.startsWith(resolve(root)+'/' ))throw Error('Keep backups outside the application directory, without commas in paths.');
 if(existsSync(destination))throw Error('Backup destination must not exist.');
 const rows=inspect(c.containers);managed(c,rows);
 const database=rows.find(r=>r.Name==='/'+c.database),storage=rows.find(r=>r.Name==='/'+c.storage);
 if(! /^(?:public\.ecr\.aws\/)?supabase\/postgres:/.test(database?.Config.Image??'')||! /^(?:public\.ecr\.aws\/)?supabase\/storage-api:/.test(storage?.Config.Image??''))throw Error('Expected dedicated Supabase Postgres and file Storage.');
 const dbMount=database.Mounts.find(m=>m.Destination==='/var/lib/postgresql/data');
 const path=storage.Config.Env.find(x=>x.startsWith('FILE_STORAGE_BACKEND_PATH='))?.split('=').slice(1).join('=')??'/var/lib/storage';
 const fileMount=storage.Mounts.find(m=>path===m.Destination||path.startsWith(m.Destination+'/'));
 if(!dbMount||!fileMount)throw Error('Persistent PostgreSQL data or file Storage mount is missing.');
 if(storage.Config.Env.some(x=>x.startsWith('STORAGE_BACKEND=')&&x!=='STORAGE_BACKEND=file'))throw Error('S3 requires a provider-specific consistent backup.');
 const archiveImage=selectArchiveImage([database.Image,...rows.map(row=>row.Image)]);
 mkdirSync(destination,{mode:0o700});
 const mounts=[];
 for(const row of rows)for(const m of row.Mounts){
  if(!['bind','volume'].includes(m.Type))continue;
  const source=m.Type==='volume'?m.Name:m.Source;if(mounts.some(x=>x.Type===m.Type&&x.Source===source))continue;
  const kind=m.Type==='bind'?(statSync(source).isFile()?'file':statSync(source).isDirectory()?'directory':null):'directory';
  if(!kind){if(source.endsWith('/docker.sock'))continue;throw Error('Unsupported special backend mount.');}
  if(source.includes(',')||source.includes('\n'))throw Error('Mount paths with commas/newlines are unsupported.');
  let labels={};if(m.Type==='volume'){const volume=JSON.parse(docker(['volume','inspect',source]))[0];if(volume.Driver!=='local'||Object.keys(volume.Options??{}).length)throw Error('Only local volumes without remote driver options are supported.');labels=volume.Labels??{};}
  mounts.push({Type:m.Type,Source:source,Kind:kind,Labels:labels,Destination:m.Destination,file:'data-'+mounts.length+'.tar.gz'});
 }
 if(mounts.length<2||mounts.length>32)throw Error('Unsupported backend mount count.');
 const running=rows.filter(r=>r.State.Running).map(r=>r.Name.slice(1));let stopped=false;
 const policy=database.HostConfig.RestartPolicy,originalPolicy=policy.Name==='on-failure'&&policy.MaximumRetryCount?`on-failure:${policy.MaximumRetryCount}`:policy.Name;
 if(!database.State.Health)throw Error('Configure a database health check before backup.');
 const journal=resolve(root,journalName),state={id:c.id,policy:originalPolicy,running};writeFileSync(journal,JSON.stringify(state),{mode:0o600,flag:'wx'});
 try{
  stopped=true;const other=running.filter(name=>name!==c.database);if(other.length)docker(['stop','--time','15',...other]);
  const pgdata=database.Config.Env.find(x=>x.startsWith('PGDATA='))?.slice(7)??'/var/lib/postgresql/data';
  if(pgdata!==dbMount.Destination&&!pgdata.startsWith(dbMount.Destination+'/'))throw Error('PGDATA must be inside the registered data mount.');
  if(running.includes(c.database)){docker(['update','--restart=no',c.database]);try{docker(['exec','--user','postgres',c.database,'pg_ctl','-D',pgdata,'-m','fast','-w','-t','120','stop']);}catch{/* PID 1 exit can end docker exec; the offline control file is checked below. */}}
  if(inspect([c.database])[0].State.Running)docker(['stop','--time','15',c.database]);
  if(inspect(c.containers).some(r=>r.State.Running))throw Error('Backend did not stop; backup is not complete.');
  const dataSource=dbMount.Type==='volume'?dbMount.Name:dbMount.Source;
  const control=docker(['run','--rm','--network','none','--user','0','--entrypoint','pg_controldata','--env','LC_ALL=C','--mount',`type=${dbMount.Type},source=${dataSource},target=/data,readonly`,database.Image,'/data'+pgdata.slice(dbMount.Destination.length)]);
  if(!/^Database cluster state:\s+shut down\s*$/m.test(control))throw Error('Database is not cleanly shut down; backup is not complete.');
  for(const mount of mounts){writeFileSync(resolve(destination,mount.file),'',{mode:0o600,flag:'wx'});archiveMount(archiveImage,mount,destination,mount.file);chmodSync(resolve(destination,mount.file),0o600);mount.sha256=await sha(resolve(destination,mount.file));}
  const files=[resolve(root,'.env.local'),resolve(root,'.community-server.json'),...c.backendFiles];
  const configuration=[];for(const [i,path] of files.entries()){if(!statSync(path).isFile())throw Error('Backend configuration must be a regular file.');const name='config-'+i;copyFileSync(path,resolve(destination,name));chmodSync(resolve(destination,name),0o600);configuration.push({path,file:name,sha256:await sha(resolve(destination,name))});}
  const manifest={version:1,id:c.id,createdAt:new Date().toISOString(),applicationVersion:JSON.parse(readFileSync(resolve(root,'package.json'))).version,architecture:JSON.parse(docker(['image','inspect',database.Image]))[0].Architecture,image:database.Image,archiveImage,images:rows.map(r=>({name:r.Name.slice(1),image:r.Image})),mounts,configuration};
  writeFileSync(resolve(destination,'manifest.json.partial'),JSON.stringify(manifest,null,2),{mode:0o600});renameSync(resolve(destination,'manifest.json.partial'),resolve(destination,'manifest.json'));
 }finally{if(stopped){await restartBackend(c,state);unlinkSync(journal);}}
 console.log('Backup complete. Contains private data and server keys; keep it outside the website/repository.');
}
export async function restore(root,directory,confirmation){
 const c=serverConfig(root);await appStopped(c.port);directory=realpathSync(directory);const m=JSON.parse(readFileSync(resolve(directory,'manifest.json')));
 if(m.version!==1||m.id!==c.id||confirmation!==c.id||!Array.isArray(m.mounts)||m.mounts.length<2||m.mounts.length>32||!/^sha256:[a-f0-9]{64}$/.test(m.image))throw Error('Restore requires this installation ID and a complete trusted backup.');
 if(docker(['ps','--format','{{.Names}}']).trim().split('\n').some(name=>c.containers.includes(name)))throw Error('Stop/remove this backend before restoring.');
 const image=JSON.parse(docker(['image','inspect',m.image]))[0];if(image.Architecture!==m.architecture)throw Error('Restore requires the original image and architecture.');
 for(const row of m.images)docker(['image','inspect',row.image]);
 const archiveImage=m.archiveImage??m.image;
 if(!/^sha256:[a-f0-9]{64}$/.test(archiveImage)||!m.images.some(row=>row.image===archiveImage))throw Error('Backup archive image must match a registered backend image.');
 selectArchiveImage([archiveImage]);
 for(const [index,mount] of m.mounts.entries()){
  if(mount.file!=='data-'+index+'.tar.gz'||!['volume','bind'].includes(mount.Type)||!['file','directory'].includes(mount.Kind)||typeof mount.Source!=='string'||mount.Source.includes(',')||mount.Source.includes('\n'))throw Error('Unsupported backup mount.');
  if(await sha(resolve(directory,mount.file))!==mount.sha256)throw Error('Backup checksum mismatch. No data restored.');
 }
 for(const [index,file] of m.configuration.entries())if(file.file!=='config-'+index||await sha(resolve(directory,file.file))!==file.sha256)throw Error('Configuration checksum mismatch. No data restored.');
 const recovered=resolve(root,'.env.restored');if(existsSync(recovered))throw Error('.env.restored already exists.');
 // Empty targets only: restoration never deletes an existing database or file store.
 for(const mount of m.mounts){
  if(mount.Type==='volume'){
   if(docker(['volume','ls','--format','{{.Name}}']).split('\n').includes(mount.Source))throw Error('Restore target volume already exists. Use a fresh isolated target.');
  }else if(existsSync(mount.Source))throw Error('Restore target directory already exists. Use a fresh isolated target.');
 }
 for(const mount of m.mounts){if(mount.Type==='volume')docker(['volume','create','--driver','local',...Object.entries(mount.Labels??{}).flatMap(([key,value])=>['--label',key+'='+value]),mount.Source]);else mkdirSync(mount.Kind==='file'?dirname(mount.Source):mount.Source,{recursive:true,mode:0o700});archiveMount(archiveImage,mount,directory,mount.file,true);}
 const env=m.configuration.find(f=>f.path.endsWith('/.env.local'));if(!env)throw Error('Backup has no application secrets.');
 copyFileSync(resolve(directory,env.file),recovered);chmodSync(recovered,0o600);
 console.log('Data restored into previously absent targets. App secrets are in .env.restored; compare/recover them and backend configuration privately before starting. Keep the public proxy disabled until post-restore checks and session revocation are complete.');
}
