import {isPageCoverId} from "../site-pages/model";
export {isPageCoverId};
export const pageCoverUrl=(id:unknown)=>isPageCoverId(id)?'/api/page-cover/'+id:null;
