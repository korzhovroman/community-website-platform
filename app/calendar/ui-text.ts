"use client";
import {registrationMessages} from "./registration-messages";
import {timeZoneText,timeZoneMessages} from "../time-zone-messages";
import {useCallback} from "react";
import {useLocale} from "../locale-provider";
import {calendarUiMessages} from "./ui-messages";
export function useCalendarText(){const {locale,t}=useLocale();return useCallback((source:string)=>timeZoneMessages[source]?timeZoneText(source,locale):(registrationMessages[source]?(locale==="PL"?source:registrationMessages[source][({UA:0,EN:1,DE:2,ES:3} as const)[locale]]):calendarUiMessages[source]?.[locale])??t(source),[locale,t]);}
