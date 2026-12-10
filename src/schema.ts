/**
 * Shared JSON-LD identifiers. The practice and Lauren are described on
 * different pages and point at each other by `@id`, so the IDs are absolute and
 * must be identical everywhere.
 */
import { SITE_URL } from "./consts";

const HOME_URL = new URL("/", SITE_URL).href;
const ABOUT_URL = new URL("/sobre/", SITE_URL).href;

export const PRACTICE_ID = `${HOME_URL}#practice`;
export const PERSON_ID = `${ABOUT_URL}#lauren`;

/*
 * References carry type, name and url besides the `@id`: consumers read one page
 * at a time, so a bare `@id` defined on another page would resolve to nothing.
 */
export const practiceRef = {
  "@type": "Psychologist",
  "@id": PRACTICE_ID,
  name: "Lauren Nunes — Psicóloga",
  url: HOME_URL,
};

export const personRef = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Lauren Nunes",
  url: ABOUT_URL,
};
