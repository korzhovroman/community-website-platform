import type {Locale} from '../news-model';
const messages:Record<Locale,string>={
 PL:'Zbyt wiele prób. Odczekaj {seconds} s i spróbuj ponownie.',
 UA:'Забагато спроб. Зачекайте {seconds} с і спробуйте знову.',
 EN:'Too many attempts. Wait {seconds} s and try again.',
 DE:'Zu viele Versuche. Warte {seconds} s und versuche es erneut.',
 ES:'Demasiados intentos. Espera {seconds} s e inténtalo de nuevo.'
};
export function rsvpRetryMessage(locale:Locale,seconds:number){
 const value=Number.isFinite(seconds)?Math.max(1,Math.min(600,Math.ceil(seconds))):60;
 return messages[locale].replace('{seconds}',String(value));
}
