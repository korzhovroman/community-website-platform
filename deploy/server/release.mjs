import {readdirSync,statSync,lstatSync,readFileSync,writeFileSync,mkdtempSync,mkdirSync,copyFileSync,rmSync,existsSync} from 'node:fs';
import {resolve,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
export const directories=['app','components','hooks','lib','public','vendor','supabase','deploy','docs','.github'];
export const topFiles=['package.json','package-lock.json','next.config.ts','tsconfig.json','next-env.d.ts','postcss.config.mjs','eslint.config.mjs','components.json','proxy.ts','instrumentation.ts','.env.example','.gitignore','LICENSE','CONTRIBUTING.md','SECURITY.md','SUPPORT.md','CODE_OF_CONDUCT.md','CHANGELOG.md','README.uk.md','README.pl.md','README.md','FEATURES.md','SPECIFICATION.md','UPSTREAM-MANIFEST.json'];
export function releaseFiles(root){
 const files=[];function visit(path){for(const name of readdirSync(path)){const file=join(path,name),rel=relative(root,file);if(lstatSync(file).isSymbolicLink())throw Error('Release refuses symlinks: '+rel);if(name.startsWith('.'))continue;if(/(?:^|\/)(?:\.env(?!\.example$)|node_modules|\.next|\.git|\.temp|\.cache|backups?|releases?|exports?)(?:\/|$)/.test(rel)||/\.(?:log|tsbuildinfo|pem|key|p12|pfx|dump|tar|gz|zip|sqlite|db|csv|jsonl|ndjson|bak|backup)$/.test(name)||name==='LOCAL-CHECKS.md')continue;if(statSync(file).isDirectory())visit(file);else files.push(rel);}}
 for(const dir of directories)if(existsSync(join(root,dir)))visit(join(root,dir));for(const file of topFiles)if(existsSync(join(root,file))){if(lstatSync(join(root,file)).isSymbolicLink())throw Error('Release refuses symlinks: '+file);files.push(file);}
 return files.sort();
}
export function prepareRelease(root,destination){
 const version=JSON.parse(readFileSync(join(root,'package.json'))).version;if(!/^\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/.test(version))throw Error('Invalid release version.');
 const name='community-website-platform-'+version;destination=resolve(destination);if(existsSync(destination))throw Error('Release destination already exists.');mkdirSync(destination,{recursive:true});const stage=mkdtempSync(join(tmpdir(),'community-release.'));try{
  const base=join(stage,name);mkdirSync(base);const entries=[];
  for(const file of releaseFiles(root)){const bytes=readFileSync(join(root,file));if(/(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sb_secret_[a-zA-Z0-9_-]{20,}|SUPABASE_SERVICE_ROLE_KEY\s*=\s*["']?eyJ)/.test(bytes.toString('utf8')))throw Error('Possible secret in release: '+file);mkdirSync(join(base,file,'..'),{recursive:true});copyFileSync(join(root,file),join(base,file));entries.push({path:file,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});}
  writeFileSync(join(base,'RELEASE-MANIFEST.json'),JSON.stringify({name,version,files:entries},null,2)+'\n');
  const archive=join(destination,name+'.tar.gz');const tarVersion=execFileSync('tar',['--version'],{encoding:'utf8'});const metadata=tarVersion.includes('bsdtar')?['--no-mac-metadata','--no-xattrs','--no-acls','--uid','0','--gid','0','--uname','root','--gname','root']:['--no-xattrs','--no-acls','--owner=0','--group=0'];execFileSync('tar',[...metadata,'-czf',archive,'-C',stage,name],{env:{...process.env,COPYFILE_DISABLE:'1',TAR_OPTIONS:''}});const hash=createHash('sha256').update(readFileSync(archive)).digest('hex');writeFileSync(archive+'.sha256',hash+'  '+name+'.tar.gz\n');console.log('Prepared source distribution: '+archive);return archive;
 }finally{rmSync(stage,{recursive:true,force:true});}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){try{prepareRelease(fileURLToPath(new URL('../../',import.meta.url)),process.argv[2]??'releases');}catch(error){console.error(error.message);process.exitCode=1;}}
