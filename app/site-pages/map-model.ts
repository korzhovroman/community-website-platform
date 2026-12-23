export type MapPoint={latitude:number;longitude:number};
export function parseMapPoint(input:unknown):MapPoint{
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).sort().join()!=='latitude,longitude')throw Error('Sprawdź współrzędne mapy.');
 const {latitude,longitude}=input as MapPoint;
 if(typeof latitude!=='number'||typeof longitude!=='number'||!Number.isFinite(latitude)||!Number.isFinite(longitude)||latitude < -85||latitude>85||longitude < -180||longitude>180)throw Error('Sprawdź współrzędne mapy.');
 return {latitude,longitude};
}
export function mapLinks(point:MapPoint,zoom:number){
 const {latitude,longitude}=parseMapPoint(point);
 if(!Number.isInteger(zoom)||zoom<3||zoom>18)throw Error('Sprawdź powiększenie mapy.');
 const half=180/2**zoom,latHalf=half/2;
 const bbox=[Math.max(-180,longitude-half),Math.max(-85,latitude-latHalf),Math.min(180,longitude+half),Math.min(85,latitude+latHalf)];
 const embed=new URL('https://www.openstreetmap.org/export/embed.html');embed.search=new URLSearchParams({bbox:bbox.join(','),layer:'mapnik',marker:latitude+','+longitude}).toString();
 const link=new URL('https://www.openstreetmap.org/');link.search=new URLSearchParams({mlat:String(latitude),mlon:String(longitude)}).toString();link.hash='map='+zoom+'/'+latitude+'/'+longitude;
 return {embed:embed.href,link:link.href};
}
