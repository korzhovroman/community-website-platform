export async function register(){
 if(process.env.LOCAL_ONLY!=="1")return;
 for(const name of ['SUPABASE_URL','NEXT_PUBLIC_SUPABASE_URL','PUBLIC_SITE_URL']){
  const value=process.env[name];if(!value)continue;
  const url=new URL(value);if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname))throw Error('Local development permits loopback URLs only: '+name);
 }
}
