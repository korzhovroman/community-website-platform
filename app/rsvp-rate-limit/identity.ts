import {createHmac} from 'node:crypto';
import {isIP} from 'node:net';
export const rsvpBucketKey=(value:string,kind:string,secret:string,instance:string)=>createHmac('sha256',secret).update(JSON.stringify(['rsvp-attempt-v1',instance,kind,value])).digest('hex');
export function rsvpClientKey(request:Request,trusted:boolean,secret:string,instance:string):string|null {
 if(!trusted)return null;
 const address=request.headers.get('x-real-ip')?.trim()??'';
 const version=isIP(address);if(!version)throw Error('Missing trusted client address');
 const canonical=version===6?new URL('http://['+address+']/').hostname:address;
 return rsvpBucketKey(canonical,'client',secret,instance);
}
