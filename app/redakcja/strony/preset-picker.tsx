"use client";
import {useLocale} from "../../locale-provider";
import {useBuilderText} from "../../builder-ui-text";
import {pagePresetIds,presetTitle,presetDescription,type PagePresetId} from "../../site-pages/presets";
export function PagePresetPicker({disabled,onChoose}:{disabled:boolean;onChoose:(id:PagePresetId)=>void}){
 const {locale}=useLocale(),t=useBuilderText();
 return <section className="builder-presets" aria-label={t("Gotowe układy stron")}>
  <h2>{t("Zacznij od gotowego układu")}</h2><p>{t("Układ tworzy edytowalne treści w pięciu językach. Sprawdź teksty przed publikacją. Nic nie zapisuje się automatycznie.")}</p>
  <div className="builder-preset-grid">{pagePresetIds.map(id=><button type="button" key={id} disabled={disabled} onClick={()=>onChoose(id)}><strong>{presetTitle(id,locale)}</strong><span>{presetDescription(id,locale)}</span></button>)}</div>
  <p>{t("Możesz też zacząć od pustej strony. Kontakty pochodzą z opublikowanego profilu, a listy z opublikowanych materiałów.")}</p>
 </section>;
}
