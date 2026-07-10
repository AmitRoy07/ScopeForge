import { describe, expect, it } from "vitest";

import {
  calculateEstimate,
  type EstimateFeature,
} from "@/lib/estimate-engine";

const features: EstimateFeature[] = [
  {
    id: "basic-simple",
    name: "Basic simple",
    baseHours: 4,
    complexity: "SIMPLE",
    tierMin: "BASIC",
  },
  {
    id: "standard-standard",
    name: "Standard standard",
    baseHours: 8,
    complexity: "STANDARD",
    tierMin: "STANDARD",
  },
  {
    id: "premium-complex",
    name: "Premium complex",
    baseHours: 10,
    complexity: "COMPLEX",
    tierMin: "PREMIUM",
  },
];

describe("calculateEstimate", () => {
  it("returns zero totals when no features are selected", () => {
    const result = calculateEstimate(features, [], 100);

    expect(result.totalHours).toBe(0);
    expect(result.totalCost).toBe(0);
    expect(result.basicTier.features).toHaveLength(0);
  });

  it("calculates one selected basic feature", () => {
    const result = calculateEstimate(features, ["basic-simple"], 50);

    expect(result.basicTier.totalHours).toBe(4);
    expect(result.standardTier.totalHours).toBe(4);
    expect(result.premiumTier.totalCost).toBe(200);
  });

  it("applies standard complexity multiplier", () => {
    const result = calculateEstimate(features, ["standard-standard"], 100);

    expect(result.basicTier.totalHours).toBe(0);
    expect(result.standardTier.totalHours).toBe(10);
    expect(result.standardTier.totalCost).toBe(1000);
  });

  it("applies complex complexity multiplier", () => {
    const result = calculateEstimate(features, ["premium-complex"], 100);

    expect(result.premiumTier.totalHours).toBe(15);
    expect(result.premiumTier.totalCost).toBe(1500);
  });

  it("groups all selected features by tier minimum", () => {
    const result = calculateEstimate(
      features,
      ["basic-simple", "standard-standard", "premium-complex"],
      100,
    );

    expect(result.basicTier.totalHours).toBe(4);
    expect(result.standardTier.totalHours).toBe(14);
    expect(result.premiumTier.totalHours).toBe(29);
    expect(result.totalCost).toBe(2900);
  });

  it("handles tier boundary cases independently", () => {
    const result = calculateEstimate(
      features,
      ["basic-simple", "premium-complex"],
      25,
    );

    expect(result.basicTier.features.map((feature) => feature.id)).toEqual([
      "basic-simple",
    ]);
    expect(result.standardTier.features.map((feature) => feature.id)).toEqual([
      "basic-simple",
    ]);
    expect(result.premiumTier.features.map((feature) => feature.id)).toEqual([
      "basic-simple",
      "premium-complex",
    ]);
  });
});
