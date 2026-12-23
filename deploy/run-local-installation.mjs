// Start the application only against the named disposable Supabase fixture.
import {readFileSync,chmodSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const directory=process.env.LOCAL_SETUP_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-setup-check.'))throw Error('Use a dedicated /tmp/community-setup-check.* directory.');
if((process.env.SETUP_TOKEN??'').length<32)throw Error('Supply an owner-only SETUP_TOKEN with at least 32 characters.');
chmodSync(directory+'/status.json',0o600);
const status=JSON.parse(readFileSync(directory+'/status.json','utf8'));
if(status.API_URL!=='http://127.0.0.1:55881')throw Error('This runner accepts only the local test fixture on port 55881.');
const require=createRequire(import.meta.url);
const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'dev','--webpack','-H','127.0.0.1','-p','43900'],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:'inherit',env:{...process.env,SUPABASE_URL:status.API_URL,SUPABASE_ANON_KEY:status.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:status.SERVICE_ROLE_KEY,PUBLIC_SITE_URL:'http://127.0.0.1:43900',LOCAL_ONLY:'1',EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill(signal));
child.on('exit',code=>process.exit(code??0));
