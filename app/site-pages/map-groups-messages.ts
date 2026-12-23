import type {Locale} from "../news-model";
export const mapGroupsMessages:Record<string,readonly [string,string,string,string]>={
 "Sprawdź współrzędne mapy.":["Перевірте координати карти.","Check the map coordinates.","Prüfen Sie die Kartenkoordinaten.","Compruebe las coordenadas del mapa."],
 "Sprawdź powiększenie mapy.":["Перевірте масштаб карти.","Check the map zoom.","Prüfen Sie den Kartenzoom.","Compruebe el zoom del mapa."],
 "Mapa wspólnoty": [
  "Карта громади",
  "Community map",
  "Gemeindekarte",
  "Mapa de la comunidad"
 ],
 "Grupy": [
  "Групи",
  "Groups",
  "Gruppen",
  "Grupos"
 ],
 "Dodaj: Grupy": [
  "Додати: Групи",
  "Add: Groups",
  "Hinzufügen: Gruppen",
  "Añadir: Grupos"
 ],
 "Dodaj mapę": [
  "Додати карту",
  "Add map",
  "Karte hinzufügen",
  "Añadir mapa"
 ],
 "Powiększenie mapy": [
  "Масштаб карти",
  "Map zoom",
  "Kartenzoom",
  "Zoom del mapa"
 ],
 "Adres i punkt mapy pochodzą z opublikowanego profilu. Ustaw współrzędne w profilu wspólnoty.": [
  "Адреса та точка карти походять з опублікованого профілю. Задайте координати у профілі громади.",
  "The address and map point come from the published profile. Set coordinates in the community profile.",
  "Adresse und Kartenpunkt stammen aus dem veröffentlichten Profil. Legen Sie die Koordinaten im Gemeindeprofil fest.",
  "La dirección y el punto del mapa proceden del perfil publicado. Configure las coordenadas en el perfil de la comunidad."
 ],
 "Punkt na mapie": [
  "Точка на карті",
  "Map point",
  "Kartenpunkt",
  "Punto en el mapa"
 ],
 "Pokaż punkt na mapie": [
  "Показувати точку на карті",
  "Show map point",
  "Kartenpunkt anzeigen",
  "Mostrar punto en el mapa"
 ],
 "Szerokość geograficzna": [
  "Географічна широта",
  "Latitude",
  "Breitengrad",
  "Latitud"
 ],
 "Długość geograficzna": [
  "Географічна довгота",
  "Longitude",
  "Längengrad",
  "Longitud"
 ],
 "Wpisz współrzędne miejsca. Mapa na stronie używa wyłącznie opublikowanego profilu.": [
  "Введіть координати місця. Карта на сайті використовує лише опублікований профіль.",
  "Enter the location coordinates. The website map uses only the published profile.",
  "Geben Sie die Koordinaten ein. Die Website-Karte verwendet nur das veröffentlichte Profil.",
  "Introduzca las coordenadas. El mapa del sitio utiliza solo el perfil publicado."
 ],
 "Wczytaj mapę": [
  "Завантажити карту",
  "Load map",
  "Karte laden",
  "Cargar mapa"
 ],
 "Zamknij mapę": [
  "Закрити карту",
  "Close map",
  "Karte schließen",
  "Cerrar mapa"
 ],
 "Otwórz w OpenStreetMap": [
  "Відкрити в OpenStreetMap",
  "Open in OpenStreetMap",
  "In OpenStreetMap öffnen",
  "Abrir en OpenStreetMap"
 ],
 "Mapa jest wyłączona do czasu Twojej zgody. Jej wczytanie połączy przeglądarkę z OpenStreetMap, przekazując adres IP i współrzędne miejsca.": [
  "Карта вимкнена до вашої згоди. Завантаження з’єднає браузер з OpenStreetMap і передасть IP-адресу та координати місця.",
  "The map stays off until you choose to load it. Loading connects your browser to OpenStreetMap and shares your IP address and the location coordinates.",
  "Die Karte bleibt bis zu Ihrer Zustimmung ausgeschaltet. Beim Laden verbindet sich Ihr Browser mit OpenStreetMap und übermittelt Ihre IP-Adresse und die Ortskoordinaten.",
  "El mapa permanece desactivado hasta que decida cargarlo. La carga conecta su navegador con OpenStreetMap y comparte su dirección IP y las coordenadas del lugar."
 ],
 "Jeśli mapa się nie wyświetla, użyj linku do OpenStreetMap.": [
  "Якщо карта не відображається, скористайтеся посиланням на OpenStreetMap.",
  "If the map does not appear, use the OpenStreetMap link.",
  "Wenn die Karte nicht angezeigt wird, nutzen Sie den OpenStreetMap-Link.",
  "Si el mapa no aparece, utilice el enlace de OpenStreetMap."
 ],
 "Grupy pochodzą z opublikowanych, widocznych wpisów w sekcji Poznajmy się.": [
  "Групи походять з опублікованих видимих записів розділу «Познайоммося».",
  "Groups come from published, visible entries in the Get to know us section.",
  "Gruppen stammen aus veröffentlichten, sichtbaren Einträgen im Bereich Lernen Sie uns kennen.",
  "Los grupos proceden de entradas publicadas y visibles de la sección Conócenos."
 ]
};
export function mapGroupsText(source:string,locale:Locale){return locale==="PL"?source:mapGroupsMessages[source]?.[({UA:0,EN:1,DE:2,ES:3} as const)[locale]]??source;}
