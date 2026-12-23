"use client";
import {useCallback} from "react";
import {useLocale} from "./locale-provider";
import {editorialText} from "./editorial-text";
export function useEditorialText(){
 const {locale}=useLocale();
 return useCallback((source:string|undefined,values:Record<string,string|number|undefined>={})=>editorialText(source,locale,values),[locale]);
}
