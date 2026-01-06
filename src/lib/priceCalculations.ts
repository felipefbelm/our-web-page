/**
 * Centralizes price calculation logic to ensure consistency
 * across frontend and backend
 */

export interface PriceCalculationInput {
  priceUSD: number;
  exchangeRate: number;
  margin: number;
  pwaDiscount?: number;
  isPWAUser?: boolean;
}

export interface PriceCalculationResult {
  baseBRL: number;
  priceBeforeDiscount: number;
  finalPrice: number;
  pwaDiscountApplied: number;
}

export function calculateServicePrice(input: PriceCalculationInput): PriceCalculationResult {
  const { priceUSD, exchangeRate, margin, pwaDiscount = 0, isPWAUser = false } = input;
  
  // Step 1: USD to BRL
  const baseBRL = priceUSD * exchangeRate;
  
  // Step 2: Apply margin
  const priceBeforeDiscount = parseFloat((baseBRL * (1 + margin / 100)).toFixed(2));
  
  // Step 3: Apply PWA discount if applicable
  let finalPrice = priceBeforeDiscount;
  let pwaDiscountApplied = 0;
  
  if (isPWAUser && pwaDiscount > 0) {
    pwaDiscountApplied = pwaDiscount;
    finalPrice = parseFloat((priceBeforeDiscount * (1 - pwaDiscount / 100)).toFixed(2));
  }
  
  return {
    baseBRL: parseFloat(baseBRL.toFixed(2)),
    priceBeforeDiscount,
    finalPrice,
    pwaDiscountApplied
  };
}

export function getMarginForService(
  serviceMargin: number | null | undefined,
  globalMargin: number
): number {
  // Use individual margin if explicitly set (including 0), otherwise use global
  return (serviceMargin !== null && serviceMargin !== undefined)
    ? Number(serviceMargin)
    : globalMargin;
}
