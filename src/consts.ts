/** Site-wide contact details and derived links. */

export const SITE_URL = "https://laurennunespsi.com";

export const CRP = "CRP 06/172464";

export const WHATSAPP_NUMBER = "5515997541483";
export const WHATSAPP_DISPLAY = "+55 15 99754-1483";
const WHATSAPP_MESSAGE =
  "Olá, Lauren! Vi seu site e gostaria de saber mais sobre a terapia online.";
/** Pre-filled for visitors who arrived from a Google Ads click (see BaseLayout). */
const WHATSAPP_AD_MESSAGE =
  "Olá, Lauren! Vi seu site no Google e gostaria de saber mais sobre a terapia online.";

const whatsappUrl = (number: string, message?: string) =>
  `https://wa.me/${number}` +
  (message ? `?text=${encodeURIComponent(message)}` : "");

export const WHATSAPP_URL = whatsappUrl(WHATSAPP_NUMBER, WHATSAPP_MESSAGE);

export const INSTAGRAM_HANDLE = "@laurennunespsi";
export const INSTAGRAM_URL = "https://www.instagram.com/laurennunespsi/";

export const GOOGLE_REVIEWS_URL = "https://share.google/tV6vLHvMFLBiJjUnM";

/** Dedicated line for TELA Saúde Petrobras (/tela-seguro-petrobras). */
const TELA_WHATSAPP_NUMBER = "5511956602498";
export const TELA_WHATSAPP_URL = whatsappUrl(TELA_WHATSAPP_NUMBER);
export const TELA_WHATSAPP_DISPLAY = "+55 11 95660-2498";

/**
 * Query parameters Google Ads appends to the landing URL. Any of them marks the
 * visit (for the rest of the browser session) as coming from an ad.
 */
export const GOOGLE_ADS_CLICK_PARAMS = ["gclid", "gbraid", "wbraid"];

/**
 * Each WhatsApp link's ad-visitor variant, keyed by its default href: same
 * number, message flagging that the visitor found the site through Google.
 */
export const WHATSAPP_AD_URLS: Record<string, string> = {
  [WHATSAPP_URL]: whatsappUrl(WHATSAPP_NUMBER, WHATSAPP_AD_MESSAGE),
  [TELA_WHATSAPP_URL]: whatsappUrl(TELA_WHATSAPP_NUMBER, WHATSAPP_AD_MESSAGE),
};
