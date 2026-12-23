"use client";
import dynamic from "next/dynamic";

export const HomepageNewsletterForm = dynamic(() => import("./homepage-newsletter-fields").then(module => module.HomepageNewsletterForm));
