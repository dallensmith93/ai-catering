function buildPricing(event, inventoryPlan, schedulePlan) {
  const baseFood = inventoryPlan.totalCost;
  const labor = schedulePlan.totalLaborCost;
  const venueComplexityMultiplier = 1 + event.complexity / 10;
  const demandMultiplier = 1 + event.seasonalDemand / 100;
  const serviceStyleMultiplier =
    {
      plated: 1.24,
      buffet: 1.12,
      dropoff: 1.05,
      stations: 1.2,
    }[event.serviceStyle] || 1.1;

  const subtotal = (baseFood + labor + event.fixedCosts) * venueComplexityMultiplier;
  const suggestedPrice = Number(
    (subtotal * demandMultiplier * serviceStyleMultiplier * 1.18).toFixed(2)
  );
  const pricePerGuest = Number((suggestedPrice / event.guestCount).toFixed(2));
  const grossProfit = Number((suggestedPrice - baseFood - labor - event.fixedCosts).toFixed(2));
  const margin = Number(((grossProfit / suggestedPrice) * 100).toFixed(1));

  return {
    agent: "PricingAgent",
    eventId: event.id,
    inputs: {
      foodCost: baseFood,
      laborCost: labor,
      fixedCosts: event.fixedCosts,
      complexity: event.complexity,
      seasonalDemand: event.seasonalDemand,
      serviceStyle: event.serviceStyle,
    },
    suggestedPrice,
    pricePerGuest,
    grossProfit,
    margin,
    rationale: [
      `Complexity multiplier: ${venueComplexityMultiplier.toFixed(2)}x`,
      `Demand multiplier: ${demandMultiplier.toFixed(2)}x`,
      `Service style multiplier: ${serviceStyleMultiplier.toFixed(2)}x`,
    ],
  };
}

module.exports = {
  buildPricing,
};
