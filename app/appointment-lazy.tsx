"use client";
import dynamic from "next/dynamic";

const AppointmentPage = dynamic(() => import("./umow-spotkanie/page"));

export default AppointmentPage;
