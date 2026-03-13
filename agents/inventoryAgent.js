const CATEGORY_PORTIONS = {
  appetizer: 1.1,
  main: 1,
  side: 1,
  dessert: 0.85,
  beverage: 1.4,
};

function roundUnits(value) {
  return Math.ceil(value * 10) / 10;
}

function buildInventoryPlan(event, menuItems) {
  const selectedMenuItems = menuItems.filter((item) =>
    event.menuItemIds.includes(item.id)
  );

  const lineItems = selectedMenuItems.map((item) => {
    const portionsPerGuest = CATEGORY_PORTIONS[item.category] || 1;
    const adjustedGuests = event.guestCount * (1 + event.bufferPercent / 100);
    const quantity = roundUnits(adjustedGuests * portionsPerGuest);
    const estimatedCost = Number((quantity * item.costPerServing).toFixed(2));

    return {
      id: item.id,
      item: item.item,
      category: item.category,
      servingsPerGuest: portionsPerGuest,
      plannedQuantity: quantity,
      unit: "servings",
      estimatedCost,
    };
  });

  const totalCost = Number(
    lineItems.reduce((sum, item) => sum + item.estimatedCost, 0).toFixed(2)
  );

  return {
    agent: "InventoryAgent",
    eventId: event.id,
    lineItems,
    totalCost,
    notes: [
      `Includes a ${event.bufferPercent}% overage buffer.`,
      "Quantities are based on selected menu categories and guest count.",
    ],
  };
}

module.exports = {
  buildInventoryPlan,
};
