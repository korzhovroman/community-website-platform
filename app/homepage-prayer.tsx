"use client";
import dynamic from "next/dynamic";

// Keep the restored prayer widget in its own bundle while retaining server rendering.
export const HomepagePrayer = dynamic(() => import("./weekly-prayer-public").then(module => module.WeeklyPrayerCard));
