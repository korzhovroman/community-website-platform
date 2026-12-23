"use client";
import { ArrowRight } from "lucide-react";

export function HomepageNewsletterForm({ label, button, note, invalid }: { label: string; button: string; note: string; invalid: string }) {
  return <form onSubmit={event => event.preventDefault()}><label htmlFor="newsletter-email">{label}</label><div><input id="newsletter-email" type="email" placeholder="contact@example.invalid" onInvalid={event => event.currentTarget.setCustomValidity(invalid)} onInput={event => event.currentTarget.setCustomValidity("")} required/><button>{button} <ArrowRight/></button></div><small>{note}</small></form>;
}
