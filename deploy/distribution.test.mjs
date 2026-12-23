import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {releaseFiles} from './server/release.mjs';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {loadServer} from './load-server.mjs';
const root=new URL('../',import.meta.url);
function files(path){return readdirSync(path,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(join(path,entry.name)):[join(path,entry.name)]);}
test('distributable product has neutral content and no source congregation history',()=>{
 for(const path of files(fileURLToPath(new URL('app/',root))).filter(p=>/\.(tsx?|css)$/.test(p))){
  const source=readFileSync(path,'utf8');assert.doesNotMatch(source,/\/Users\/|\/home\/[^/]+\//,path);
  for(const email of source.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig)??[])assert.match(email,/@example\.invalid$/i,path);
 }
 const {defaultProfile}=loadServer(new URL('../app/profile/model.ts',import.meta.url));
 assert.equal(defaultProfile.name,'Community');for(const key of ['email','phone','address','worshipTimes','seoTitle','seoDescription'])assert.equal(defaultProfile[key],'');assert.deepEqual(defaultProfile.socialLinks,[]);assert.equal(defaultProfile.logoId,null);
 assert.deepEqual(loadServer(new URL('../app/archived-sermon-data.ts',import.meta.url)).archivedSermons,[]);
 assert.match(readFileSync(new URL('LICENSE',root),'utf8'),/^MIT License/);
 assert.equal(JSON.parse(readFileSync(new URL('package.json',root))).license,'MIT');
 assert.doesNotMatch(readFileSync(new URL('UPSTREAM-MANIFEST.json',root),'utf8'),/\/Users\//);
});

test('public source inventory excludes private root notes and preserves public documentation',()=>{
 const dir=mkdtempSync(join(tmpdir(),'community-public-docs.'));
 try{
  writeFileSync(join(dir,'.gitignore'),readFileSync(new URL('../.gitignore',import.meta.url)));
  writeFileSync(join(dir,'PRIVATE-NOTES.md'),'Local private notes');
  const docs=['README.md','README.uk.md','README.pl.md','CONTRIBUTING.md','SECURITY.md','SUPPORT.md','CODE_OF_CONDUCT.md','CHANGELOG.md','FEATURES.md','SPECIFICATION.md'];
  for(const name of docs)writeFileSync(join(dir,name),'Public documentation');
  assert.deepEqual(releaseFiles(dir),['.gitignore',...docs].sort());
 }finally{rmSync(dir,{recursive:true,force:true});}
});
