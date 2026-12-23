"use client";
import {useRef,type ReactNode,type InvalidEvent,type FormEvent} from "react";
import {useLocale} from "./locale-provider";
import {editorialText} from "./editorial-text";
import type {Locale} from "./news-model";
export function editorialValidationMessage(validity:ValidityState,locale:Locale,min:string,max:string){
 if(validity.valueMissing)return editorialText("Uzupełnij to pole.",locale);
 if(validity.typeMismatch)return editorialText("Wpisz poprawny adres.",locale);
 if(validity.rangeUnderflow)return editorialText("Wartość musi wynosić co najmniej {v0}.",locale,{v0:min});
 if(validity.rangeOverflow)return editorialText("Wartość nie może przekraczać {v0}.",locale,{v0:max});
 return editorialText("Sprawdź format i długość tego pola.",locale);
}
export function EditorialFormBoundary({children,className}:{children:ReactNode;className:string}){
 const {locale}=useLocale(),owned=useRef(new WeakSet<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>());
 function field(event:FormEvent|InvalidEvent){const target=event.target;return target instanceof HTMLInputElement||target instanceof HTMLSelectElement||target instanceof HTMLTextAreaElement?target:null;}
 function invalid(event:InvalidEvent){const target=field(event);if(!target||target.validity.customError&&!owned.current.has(target))return;target.setCustomValidity(editorialValidationMessage(target.validity,locale,target.getAttribute("min")??"",target.getAttribute("max")??""));owned.current.add(target);}
 function input(event:FormEvent){const target=field(event);if(target&&owned.current.has(target)){target.setCustomValidity("");owned.current.delete(target);}}
 return <div className={className} onInvalidCapture={invalid} onInputCapture={input} onChangeCapture={input}>{children}</div>;
}
