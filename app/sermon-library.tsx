"use client";
import dynamic from "next/dynamic";

export const SermonLibrary = dynamic(() => import("./sermons-public").then(module => module.SermonLibrary));
