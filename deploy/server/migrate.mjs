import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {serverConfig} from './config.mjs';
export function migrationScript(root){
 const paths=readdirSync(resolve(root,'supabase/migrations')).filter(x=>/^\d{12,14}_[a-z0-9_]+\.sql$/.test(x)).sort();if(!paths.length)throw Error('No migrations found.');
 let sql="\\set ON_ERROR_STOP on\nselect pg_advisory_lock(192837461);\n";
 sql+="select to_regclass('community_deploy.migrations') is not null as has_ledger \\gset\n\\if :has_ledger\n\\else\nselect (to_regclass('public.platform_installation') is null and not exists(select 1 from pg_tables where schemaname='public') and not exists(select 1 from auth.users) and not exists(select 1 from storage.objects)) as is_fresh \\gset\n\\if :is_fresh\ncreate schema community_deploy; revoke all on schema community_deploy from public,anon,authenticated; create table community_deploy.migrations(name text primary key,sha256 text not null,applied_at timestamptz not null default now());\n\\else\n\\echo Refusing an untracked or populated database. Use a fresh dedicated Supabase.\ndo $$begin raise exception 'Refusing an untracked or populated database';end$$;\n\\endif\n\\endif\n";
 for(const name of paths){const body=readFileSync(resolve(root,'supabase/migrations',name),'utf8'),hash=createHash('sha256').update(body).digest('hex');
  sql+=`select exists(select 1 from community_deploy.migrations where name='${name}') as applied, not exists(select 1 from community_deploy.migrations where name='${name}' and sha256<>'${hash}') as unchanged \\gset\n\\if :unchanged\n\\else\n\\echo Migration checksum mismatch: ${name}\ndo $$begin raise exception 'Migration checksum mismatch';end$$;\n\\endif\n\\if :applied\n\\else\nbegin;\n${body}\ninsert into community_deploy.migrations(name,sha256) values('${name}','${hash}');\ncommit;\n\\endif\n`;
 }
 return sql+'select pg_advisory_unlock(192837461);\n';
}
export async function migrate(root){const c=serverConfig(root),child=spawn('docker',['exec','-i',c.database,'psql','-X','-U','postgres','-d','postgres','-q'],{stdio:['pipe','inherit','inherit']});child.stdin.on('error',()=>{});child.stdin.end(migrationScript(root));const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});if(code!==0)throw Error('Migration failed; do not start a newer application.');}
