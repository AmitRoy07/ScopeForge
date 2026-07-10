export type EstimateComplexity = "SIMPLE" | "STANDARD" | "COMPLEX";
export type EstimateTier = "BASIC" | "STANDARD" | "PREMIUM";

export type EstimateFeature = {
  id: string;
  name: string;
  baseHours: number;
  complexity: EstimateComplexity;
  tierMin: EstimateTier;
};

export type TierEstimate = {
  tier: EstimateTier;
  features: EstimateFeature[];
  totalHours: number;
  totalCost: number;
};

export type EstimateResult = {
  basicTier: TierEstimate;
  standardTier: TierEstimate;
  premiumTier: TierEstimate;
  totalHours: number;
  totalCost: number;
};

const complexityMultipliers: Record<EstimateComplexity, number> = {
  SIMPLE: 1,
  STANDARD: 1.25,
  COMPLEX: 1.5,
};

const tierRank: Record<EstimateTier, number> = {
  BASIC: 1,
  STANDARD: 2,
  PREMIUM: 3,
};

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

function calculateFeatureHours(feature: EstimateFeature) {
  return feature.baseHours * complexityMultipliers[feature.complexity];
}

function buildTierEstimate(
  tier: EstimateTier,
  selectedFeatures: EstimateFeature[],
  hourlyRate: number,
): TierEstimate {
  const tierFeatures = selectedFeatures.filter(
    (feature) => tierRank[feature.tierMin] <= tierRank[tier],
  );
  const totalHours = tierFeatures.reduce(
    (sum, feature) => sum + calculateFeatureHours(feature),
    0,
  );

  return {
    tier,
    features: tierFeatures,
    totalHours,
    totalCost: roundMoney(totalHours * hourlyRate),
  };
}

export function calculateEstimate(
  features: EstimateFeature[],
  selectedFeatureIds: string[],
  hourlyRate: number,
): EstimateResult {
  const selectedIds = new Set(selectedFeatureIds);
  const selectedFeatures = features.filter((feature) => selectedIds.has(feature.id));
  const basicTier = buildTierEstimate("BASIC", selectedFeatures, hourlyRate);
  const standardTier = buildTierEstimate("STANDARD", selectedFeatures, hourlyRate);
  const premiumTier = buildTierEstimate("PREMIUM", selectedFeatures, hourlyRate);

  return {
    basicTier,
    standardTier,
    premiumTier,
    totalHours: premiumTier.totalHours,
    totalCost: premiumTier.totalCost,
  };
}
