import {spawn,execFileSync} from 'node:child_process';
export function docker(args){return execFileSync('docker',args,{encoding:'utf8',maxBuffer:8*1024*1024,stdio:['ignore','pipe','pipe']});}
export function inspect(names){return JSON.parse(docker(['inspect',...names]));}
export async function command(program,args,options={}){
 const child=spawn(program,args,{...options,stdio:options.stdio??'inherit'});
 const forward=new Map(['SIGINT','SIGTERM'].map(signal=>[signal,()=>child.kill(signal)]));for(const [signal,handler] of forward)process.once(signal,handler);
 try{const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',resolve);});if(code!==0)throw Error(program+' failed (exit '+code+').');}finally{for(const [signal,handler] of forward)process.removeListener(signal,handler);}
}
