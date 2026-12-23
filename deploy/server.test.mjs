import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,existsSync,statSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {environment,saveConfiguration,parseEnv,serverConfig} from './server/config.mjs';
import {releaseFiles,prepareRelease} from './server/release.mjs';
import {validateMaintenance} from './server/backup.mjs';
import {migrationScript} from './server/migrate.mjs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const example={PUBLIC_SITE_URL:'https://website.example.invalid',SUPABASE_URL:'http://127.0.0.1:8000',SUPABASE_ANON_KEY:'synthetic-anon-key-1234567',SUPABASE_SERVICE_ROLE_KEY:'synthetic-service-key-1234567',localOnly:false};
test('server configuration generates unique private keys and never replaces an existing installation',()=>{
 const dir=mkdtempSync(join(tmpdir(),'community-server-unit.'));try{
 for(const name of ['backend.env','backend.yml'])writeFileSync(join(dir,name),'fictional configuration');
 const env=saveConfiguration(dir,example,{backendFiles:[join(dir,'backend.env'),join(dir,'backend.yml')],port:43900,database:'test-db',storage:'test-storage',containers:['test-db','test-storage']});assert.equal(env.SETUP_TOKEN.length,64);assert.equal(env.SMTP_SETTINGS_KEY.length,64);assert.equal(env.CHURCH_RSVP_ENABLED,'0');assert.equal(env.RSVP_TRUST_PROXY_IP,'0');assert.deepEqual(parseEnv(join(dir,'.env.local')),env);assert.equal(serverConfig(dir).database,'test-db');assert.equal(statSync(join(dir,'.env.local')).mode&0o077,0);assert.equal(statSync(join(dir,'.community-server.json')).mode&0o077,0);
 const before=readFileSync(join(dir,'.env.local'),'utf8');assert.throws(()=>saveConfiguration(dir,example,{}));assert.equal(readFileSync(join(dir,'.env.local'),'utf8'),before);assert.notEqual(environment(example).SMTP_SETTINGS_KEY,env.SMTP_SETTINGS_KEY);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('server configuration rejects unsafe URLs and key interpolation',()=>{
 for(const patch of [{PUBLIC_SITE_URL:'http://public.example.invalid'},{SUPABASE_URL:'https://user:password@example.invalid'},{SUPABASE_URL:'https://example.invalid/path'},{SUPABASE_ANON_KEY:'$SMTP_SETTINGS_KEY-123456789'},{SUPABASE_SERVICE_ROLE_KEY:example.SUPABASE_ANON_KEY}])assert.throws(()=>environment({...example,...patch}));
 assert.equal(environment({...example,PUBLIC_SITE_URL:'http://127.0.0.1:43900',localOnly:true}).LOCAL_ONLY,'1');
});
test('release archive excludes runtime material and keeps source, migrations and licenses',()=>{
 const dir=mkdtempSync(join(tmpdir(),'community-distribution-unit.'));try{
 writeFileSync(join(dir,'package.json'),JSON.stringify({version:'0.1.0'}));writeFileSync(join(dir,'LICENSE'),'MIT License');writeFileSync(join(dir,'README.uk.md'),'Ukrainian introduction');writeFileSync(join(dir,'SECURITY.md'),'Private reporting');mkdirSync(join(dir,'.github/ISSUE_TEMPLATE'),{recursive:true});writeFileSync(join(dir,'.github/ISSUE_TEMPLATE/bug_report.yml'),'name: Bug report');writeFileSync(join(dir,'.github/.env.local'),'PRIVATE');writeFileSync(join(dir,'.env.example'),'SMTP_SETTINGS_KEY=');writeFileSync(join(dir,'.env.local'),'PRIVATE');mkdirSync(join(dir,'app'));writeFileSync(join(dir,'app/page.tsx'),'export default ()=>null');writeFileSync(join(dir,'app/error.log'),'PRIVATE');writeFileSync(join(dir,'app/.env.local'),'PRIVATE');mkdirSync(join(dir,'app/exports'));writeFileSync(join(dir,'app/exports/participants.csv'),'fictional private export');mkdirSync(join(dir,'app/node_modules'));writeFileSync(join(dir,'app/node_modules/secret'),'PRIVATE');
 const files=releaseFiles(dir);assert.ok(files.includes('app/page.tsx'));assert.ok(files.includes('LICENSE'));for(const name of ['README.uk.md','SECURITY.md','.github/ISSUE_TEMPLATE/bug_report.yml'])assert.ok(files.includes(name),name);assert.ok(files.includes('.env.example'));assert.ok(!files.some(x=>x.includes('.env.local')||x.includes('node_modules')||x.endsWith('.log')||x.includes('exports')||x.endsWith('.csv')));
 const archive=prepareRelease(dir,join(dir,'output'));const listing=execFileSync('tar',['-tzf',archive],{encoding:'utf8'});assert.match(listing,/RELEASE-MANIFEST.json/);assert.doesNotMatch(listing,/.env.local|error.log|node_modules|(?:^|\/)\._/);assert.ok(existsSync(archive+'.sha256'));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('migration runner locks the dedicated database, records hashes and refuses untracked existing accounts',()=>{
 const sql=migrationScript(fileURLToPath(new URL('../',import.meta.url)));assert.match(sql,/pg_advisory_lock/);assert.match(sql,/auth.users/);assert.match(sql,/storage.objects/);assert.match(sql,/checksum mismatch/);assert.match(sql,/202612220027_calendar_pagination.sql/);assert.match(sql,/revoke all on schema community_deploy/);
});

test('release refuses top-level symlinks instead of following private host files',()=>{
 const root=mkdtempSync(join(tmpdir(),'community-release-symlink.'));try{writeFileSync(join(root,'private'),'fictional private file');symlinkSync(join(root,'private'),join(root,'README.md'));assert.throws(()=>releaseFiles(root),/symlinks/);}finally{rmSync(root,{recursive:true,force:true});}
});

test('maintenance recovery rejects foreign installations, unrelated containers and injected policies before Docker operations',()=>{
 const c={id:'local-installation',containers:['local-db','local-storage']},state={id:c.id,running:['local-db'],policy:'always'};assert.deepEqual(validateMaintenance(c,state),state);
 for(const patch of [{id:'another-installation'},{running:['unrelated-db']},{policy:'always --privileged'},{running:null}])assert.throws(()=>validateMaintenance(c,{...state,...patch}),/Invalid maintenance journal/);
});

test('backup chooses a metadata-capable registered image when production Postgres has BusyBox tar',async()=>{
 const {selectArchiveImage}=await import('./server/backup.mjs');assert.equal(typeof selectArchiveImage,'function','backup must select an archive image before maintenance');
 const postgres='sha256:'+'1'.repeat(64),gateway='sha256:'+'2'.repeat(64),tried=[];
 const selected=selectArchiveImage([postgres,gateway,postgres],args=>{const image=args[args.indexOf('--entrypoint')+2];tried.push(image);assert.ok(args.includes('--network'));assert.ok(args.includes('none'));assert.ok(args.includes('--xattrs'));assert.ok(args.includes('--acls'));if(image===postgres)throw Error('tar: unrecognized option: xattrs');return 'tar (GNU tar) 1.35';});
 assert.equal(selected,gateway);assert.deepEqual(tried,[postgres,gateway]);
});
test('backup keeps the database image when its tar already preserves metadata',async()=>{
 const {selectArchiveImage}=await import('./server/backup.mjs');assert.equal(typeof selectArchiveImage,'function');
 const image='sha256:'+'3'.repeat(64);assert.equal(selectArchiveImage([image],()=> 'tar (GNU tar) 1.35'),image);
});
test('backup rejects incompatible archive images before any data mounts or container stops',async()=>{
 const {selectArchiveImage}=await import('./server/backup.mjs');assert.equal(typeof selectArchiveImage,'function');let probes=0;
 assert.throws(()=>selectArchiveImage(['sha256:'+'4'.repeat(64)],args=>{probes++;assert.equal(args[0],'run');assert.ok(!args.includes('--mount'));throw Error('BusyBox tar');}),/tar.*xattrs.*ACL/i);assert.equal(probes,1);
});
