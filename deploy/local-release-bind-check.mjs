import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {archiveMount} from './server/backup.mjs';
const fixture=process.env.LOCAL_RELEASE_CHECK_DIR;
if(!fixture?.startsWith('/tmp/community-release-check.'))throw Error('Use a dedicated local release fixture.');
const backupDirectory=process.env.LOCAL_RELEASE_BACKUP_DIR;if(!backupDirectory?.startsWith('/tmp/community-release-backup.'))throw Error('Use only the dedicated local backup fixture.');
const manifest=JSON.parse(readFileSync(backupDirectory+'/manifest.json'));
const root=mkdtempSync('/tmp/community-release-bind-check.');
try{
 const backup=join(root,'backup');mkdirSync(backup,{mode:0o700});
 for(const kind of ['file','directory']){
  const source=join(root,kind==='file'?'backend-config.txt':'storage');if(kind==='directory')mkdirSync(source);
  const path=kind==='file'?source:join(source,'fictional-file.txt');writeFileSync(path,'Fictional preserved bytes — no real data',{mode:0o600});const uid=statSync(path).uid;
  const mount={Type:'bind',Source:source,Kind:kind};archiveMount(manifest.archiveImage??manifest.image,mount,backup,kind+'.tar.gz');rmSync(source,{recursive:true});if(kind==='directory')mkdirSync(source);
  archiveMount(manifest.archiveImage??manifest.image,mount,backup,kind+'.tar.gz',true);assert.equal(readFileSync(path,'utf8'),'Fictional preserved bytes — no real data');assert.equal(statSync(path).mode&0o777,0o600);assert.equal(statSync(path).uid,uid);
 }
 console.log('PASS: actual Docker bind-file and bind-directory archive/restore; exact bytes, owner and private mode; no network.');
}finally{rmSync(root,{recursive:true,force:true});}
