import net from 'node:net';
import tls from 'node:tls';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
export function certificates(directory){
 mkdirSync(directory,{recursive:true,mode:0o700});
 const run=args=>execFileSync('openssl',args,{cwd:directory,stdio:'ignore'});
 run(['req','-x509','-newkey','rsa:2048','-nodes','-keyout','ca.key','-out','ca.pem','-days','1','-subj','/CN=Disposable local SMTP CA']);
 for(const name of ['localhost','wrong.invalid']){
  run(['req','-new','-newkey','rsa:2048','-nodes','-keyout',name+'.key','-out',name+'.csr','-subj','/CN='+name]);
  writeFileSync(join(directory,name+'.ext'),'subjectAltName=DNS:'+name+'\nextendedKeyUsage=serverAuth\n');
  run(['x509','-req','-in',name+'.csr','-CA','ca.pem','-CAkey','ca.key','-CAcreateserial','-out',name+'.pem','-days','1','-extfile',name+'.ext']);
 }
 run(['req','-x509','-newkey','rsa:2048','-nodes','-keyout','untrusted.key','-out','untrusted.pem','-days','1','-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost']);
}
export async function localTlsMail({directory,mode='starttls',certificate='localhost',password='fictional-password',rejectRecipient=false,requireAuth=true}){
 const credentials={key:readFileSync(join(directory,certificate+'.key')),cert:readFileSync(join(directory,certificate+'.pem')),minVersion:'TLSv1.2'};
 const context=tls.createSecureContext(credentials),sockets=new Set(),messages=[],auth=[],commands=[];
 function attach(socket,encrypted=false,greet=true){
  sockets.add(socket);socket.on('error',()=>{});socket.once('close',()=>sockets.delete(socket));let buffer='',data=null,recipient='',authenticated=false;
  if(greet)socket.write('220 localhost disposable SMTP\r\n');
  function read(chunk){buffer+=chunk.toString();let index;while((index=buffer.indexOf('\r\n'))>=0){const line=buffer.slice(0,index);buffer=buffer.slice(index+2);
   if(data!==null){if(line==='.') {messages.push({recipient,text:data,encrypted,authenticated});data=null;socket.write('250 Stored locally\r\n');}else data+=line+'\r\n';continue;}
   const verb=line.split(' ')[0].toUpperCase();commands.push({verb,encrypted});
   if(verb==='EHLO'||verb==='HELO')socket.write('250-localhost\r\n'+(!encrypted&&mode==='starttls'?'250-STARTTLS\r\n':'')+'250 AUTH PLAIN\r\n');
   else if(verb==='STARTTLS'&&mode==='starttls'&&!encrypted){socket.write('220 Begin TLS\r\n');socket.removeListener('data',read);const secure=new tls.TLSSocket(socket,{isServer:true,secureContext:context});attach(secure,true,false);return;}
   else if(verb==='AUTH'){const parts=Buffer.from(line.slice('AUTH PLAIN '.length),'base64').toString().split('\0');authenticated=parts[1]==='fictional-user'&&parts[2]===password;auth.push({encrypted,accepted:authenticated});socket.write(authenticated?'235 Authenticated\r\n':'535 Incorrect credentials\r\n');}
   else if(verb==='MAIL'){if(requireAuth&&!authenticated)socket.write('530 Authentication required\r\n');else socket.write('250 Sender accepted\r\n');}
   else if(verb==='RCPT'){recipient=line.match(/<([^>]+)>/)?.[1]??'';socket.write(!rejectRecipient&&recipient.endsWith('@example.invalid')?'250 Recipient accepted\r\n':'550 Recipient refused\r\n');}
   else if(verb==='DATA'){data='';socket.write('354 End with a dot\r\n');}
   else if(verb==='QUIT')socket.end('221 Bye\r\n');
   else if(verb==='RSET'||verb==='NOOP')socket.write('250 OK\r\n');
   else socket.write('500 Unsupported\r\n');
  }}socket.on('data',read);
 }
 const server=mode==='tls'?tls.createServer(credentials,s=>attach(s,true)):net.createServer(s=>attach(s));
 server.on('tlsClientError',()=>{});await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 return{port:server.address().port,messages,auth,commands,close:async()=>{for(const socket of sockets)socket.destroy();await new Promise(resolve=>server.close(resolve));}};
}
