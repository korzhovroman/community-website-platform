"use client";
import dynamic from "next/dynamic";

export const EventsPage = dynamic(() => import("./events-public").then(module => module.EventsPage));
export const EventDetailPage = dynamic(() => import("./events-public").then(module => module.EventDetailPage));
