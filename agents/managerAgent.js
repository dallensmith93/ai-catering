const { buildInventoryPlan } = require("./inventoryAgent");
const { buildAssignments } = require("./scheduleAgent");
const { buildPricing } = require("./pricingAgent");

function buildEventPlan(event, menu, staff) {
  const inventory = buildInventoryPlan(event, menu);
  const schedule = buildAssignments(event, staff);
  const pricing = buildPricing(event, inventory, schedule);

  return {
    event,
    inventory,
    schedule,
    pricing,
    summary: {
      assignedStaff: schedule.assignments.length,
      inventoryItems: inventory.lineItems.length,
      totalFoodCost: inventory.totalCost,
      totalLaborCost: schedule.totalLaborCost,
      suggestedPrice: pricing.suggestedPrice,
      margin: pricing.margin,
      status: schedule.warnings.length ? "needs-attention" : "ready",
    },
  };
}

function createManagerAgent({ events, menu, staff }) {
  const eventPlans = events.map((event) => buildEventPlan(event, menu, staff));

  const totals = eventPlans.reduce(
    (accumulator, plan) => {
      accumulator.revenue += plan.pricing.suggestedPrice;
      accumulator.foodCost += plan.inventory.totalCost;
      accumulator.laborCost += plan.schedule.totalLaborCost;
      accumulator.events += 1;
      return accumulator;
    },
    { revenue: 0, foodCost: 0, laborCost: 0, events: 0 }
  );

  const warnings = eventPlans.flatMap((plan) =>
    plan.schedule.warnings.map((warning) => ({
      eventId: plan.event.id,
      eventName: plan.event.name,
      message: warning,
    }))
  );

  return {
    name: "ManagerAgent",
    overview: {
      events: totals.events,
      projectedRevenue: Number(totals.revenue.toFixed(2)),
      projectedFoodCost: Number(totals.foodCost.toFixed(2)),
      projectedLaborCost: Number(totals.laborCost.toFixed(2)),
      openWarnings: warnings.length,
    },
    warnings,
    eventPlans,
  };
}

module.exports = createManagerAgent;
