"use client";
import {mapGroupsMessages} from "./site-pages/map-groups-messages";
import {designExtensionMessages} from "./design/extension-messages";
import {useLocale} from "./locale-provider";
import {builderUiMessages} from "./builder-ui-messages";
export function useBuilderText(){const {locale,t}=useLocale();return (source:string)=>((mapGroupsMessages[source]??designExtensionMessages[source])?(locale==="PL"?source:(mapGroupsMessages[source]??designExtensionMessages[source])[({UA:0,EN:1,DE:2,ES:3} as const)[locale]]):builderUiMessages[source]?.[locale])??t(source);}
