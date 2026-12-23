import 'server-only';
import nodemailer from 'nodemailer';
import type {Smtp} from './model';
export function smtpTransport(smtp:Smtp){
 return nodemailer.createTransport({host:smtp.host==='localhost'?'127.0.0.1':smtp.host,port:smtp.port,
  secure:smtp.security==='tls',requireTLS:smtp.security==='starttls',ignoreTLS:smtp.security==='local',
  tls:{minVersion:'TLSv1.2',rejectUnauthorized:true,...(smtp.host==='localhost'?{servername:'localhost'}:{})},
  ...(smtp.user?{auth:{user:smtp.user,pass:smtp.password}}:{}),
  connectionTimeout:5000,greetingTimeout:5000,socketTimeout:5000,dnsTimeout:5000,
  disableFileAccess:true,disableUrlAccess:true,logger:false,debug:false});
}
