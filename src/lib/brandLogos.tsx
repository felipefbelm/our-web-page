import { ComponentType } from "react";
import { WhatsAppLogo } from "@/components/icons/WhatsAppLogo";
import { TelegramLogo } from "@/components/icons/TelegramLogo";
import { GoogleLogo } from "@/components/icons/GoogleLogo";
import { InstagramLogo } from "@/components/icons/InstagramLogo";
import { FacebookLogo } from "@/components/icons/FacebookLogo";
import { TwitterLogo } from "@/components/icons/TwitterLogo";
import { AppleLogo } from "@/components/icons/AppleLogo";
import { AmazonLogo } from "@/components/icons/AmazonLogo";
import { NetflixLogo } from "@/components/icons/NetflixLogo";
import { SpotifyLogo } from "@/components/icons/SpotifyLogo";
import { MicrosoftLogo } from "@/components/icons/MicrosoftLogo";

type LogoComponent = ComponentType<{ className?: string }>;

// Map service codes to their brand logo components
const brandLogosMap: Record<string, LogoComponent> = {
  // Mensageiros
  'wa': WhatsAppLogo,
  'tg': TelegramLogo,
  
  // Redes Sociais
  'ig': InstagramLogo,
  'fb': FacebookLogo,
  'tw': TwitterLogo,
  
  // Tech Giants
  'go': GoogleLogo,
  'ap': AppleLogo,
  'ms': MicrosoftLogo,
  'am': AmazonLogo,
  
  // Streaming
  'nf': NetflixLogo,
  'sp': SpotifyLogo,
};

/**
 * Returns the brand logo component for a given service code if available.
 * Returns null if no brand logo exists for the service.
 */
export function getBrandLogo(serviceCode: string): LogoComponent | null {
  const code = serviceCode.toLowerCase().substring(0, 2);
  return brandLogosMap[code] || null;
}

/**
 * Check if a service has a brand logo available
 */
export function hasBrandLogo(serviceCode: string): boolean {
  const code = serviceCode.toLowerCase().substring(0, 2);
  return code in brandLogosMap;
}
