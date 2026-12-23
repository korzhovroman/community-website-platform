import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {loadServer} from './load-server.mjs';
const root=new URL('../',import.meta.url);
function files(path){return readdirSync(path,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?files(join(path,entry.name)):[join(path,entry.name)]);}
test('distributable product has neutral content and no source congregation history or discovery routes',()=>{
 for(const path of files(fileURLToPath(new URL('app/',root))).filter(p=>/\.(tsx?|css)$/.test(p))){
  const source=readFileSync(path,'utf8');assert.doesNotMatch(source,/\/Users\/|\/home\/[^/]+\//,path);
  for(const email of source.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig)??[])assert.match(email,/@example\.invalid$/i,path);
 }
 const {defaultProfile}=loadServer(new URL('../app/profile/model.ts',import.meta.url));
 assert.equal(defaultProfile.name,'Community');for(const key of ['email','phone','address','worshipTimes','seoTitle','seoDescription'])assert.equal(defaultProfile[key],'');assert.deepEqual(defaultProfile.socialLinks,[]);assert.equal(defaultProfile.logoId,null);
 assert.deepEqual(loadServer(new URL('../app/archived-sermon-data.ts',import.meta.url)).archivedSermons,[]);
 for(const path of ['app/llms.txt','app/.well-known','app/agent-discovery.ts','app/public-agent-tools.tsx'])assert.equal(existsSync(new URL(path,root)),false,path);
 assert.match(readFileSync(new URL('LICENSE',root),'utf8'),/^MIT License/);
 assert.equal(JSON.parse(readFileSync(new URL('package.json',root))).license,'MIT');
 assert.doesNotMatch(readFileSync(new URL('UPSTREAM-MANIFEST.json',root),'utf8'),/\/Users\//);
});
