import {resolveContentCopy} from "./content-locale";
import type {SupportItem} from "./support-model";
import type {Locale} from "./news-model";
export function supportCopy(item:SupportItem,locale:Locale){
 const hasBody=Object.values(item.translations).some(copy=>copy.title.trim()&&copy.body.trim());
 return resolveContentCopy(item,locale,copy=>!!copy.title.trim()&&!!copy.excerpt.trim()&&(!item.imageUrl||!!copy.imageAlt.trim())&&(!hasBody||!!copy.body.trim()));
}
