function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function renderOverview(overview) {
  const container = document.getElementById("overviewCards");
  const items = [
    { label: "Events", value: overview.events },
    { label: "Projected Revenue", value: formatCurrency(overview.projectedRevenue) },
    { label: "Food Cost", value: formatCurrency(overview.projectedFoodCost) },
    { label: "Labor Cost", value: formatCurrency(overview.projectedLaborCost) },
  ];

  container.innerHTML = items
    .map(
      (item) => `
        <article class="stat-card">
          <span>${item.label}</span>
          <strong>${item.value}</strong>
        </article>
      `
    )
    .join("");
}

function renderEvents(eventPlans) {
  const container = document.getElementById("eventGrid");
  container.innerHTML = eventPlans
    .map(
      (plan) => `
        <article class="event-card">
          <div class="event-card-top">
            <div>
              <p class="event-date">${formatDate(plan.event.date)}</p>
              <h3>${plan.event.name}</h3>
            </div>
            <span class="status ${plan.summary.status}">${plan.summary.status.replace("-", " ")}</span>
          </div>
          <p class="muted">${plan.event.client} at ${plan.event.venue}</p>
          <div class="metric-row">
            <div><span>Guests</span><strong>${plan.event.guestCount}</strong></div>
            <div><span>Assigned</span><strong>${plan.summary.assignedStaff}</strong></div>
            <div><span>Margin</span><strong>${plan.summary.margin}%</strong></div>
          </div>
          <div class="metric-row">
            <div><span>Food</span><strong>${formatCurrency(plan.summary.totalFoodCost)}</strong></div>
            <div><span>Labor</span><strong>${formatCurrency(plan.summary.totalLaborCost)}</strong></div>
            <div><span>Quote</span><strong>${formatCurrency(plan.summary.suggestedPrice)}</strong></div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderSchedules(eventPlans) {
  const container = document.getElementById("scheduleList");
  container.innerHTML = eventPlans
    .map(
      (plan) => `
        <article class="list-card">
          <h3>${plan.event.name}</h3>
          ${plan.schedule.assignments
            .map(
              (assignment) => `
                <div class="list-row">
                  <span>${assignment.name} | ${assignment.role}</span>
                  <strong>${formatCurrency(assignment.laborCost)}</strong>
                </div>
              `
            )
            .join("")}
        </article>
      `
    )
    .join("");
}

function renderInventory(eventPlans) {
  const container = document.getElementById("inventoryList");
  container.innerHTML = eventPlans
    .map(
      (plan) => `
        <article class="list-card">
          <h3>${plan.event.name}</h3>
          ${plan.inventory.lineItems
            .map(
              (item) => `
                <div class="list-row">
                  <span>${item.item} | ${item.plannedQuantity} ${item.unit}</span>
                  <strong>${formatCurrency(item.estimatedCost)}</strong>
                </div>
              `
            )
            .join("")}
        </article>
      `
    )
    .join("");
}

function renderPricing(eventPlans) {
  const container = document.getElementById("pricingGrid");
  container.innerHTML = eventPlans
    .map(
      (plan) => `
        <article class="pricing-card">
          <h3>${plan.event.name}</h3>
          <div class="pricing-value">${formatCurrency(plan.pricing.suggestedPrice)}</div>
          <p class="muted">${formatCurrency(plan.pricing.pricePerGuest)} per guest</p>
          <div class="pricing-breakdown">
            <span>Gross Profit: ${formatCurrency(plan.pricing.grossProfit)}</span>
            <span>Margin: ${plan.pricing.margin}%</span>
          </div>
          <ul class="rationale-list">
            ${plan.pricing.rationale.map((line) => `<li>${line}</li>`).join("")}
          </ul>
        </article>
      `
    )
    .join("");
}

function renderWarnings(warnings) {
  const warningCount = document.getElementById("warningCount");
  warningCount.textContent = `${warnings.length} warning${warnings.length === 1 ? "" : "s"}`;

  const container = document.getElementById("warningsList");
  if (!warnings.length) {
    container.innerHTML = document.getElementById("emptyWarningsTemplate").innerHTML;
    return;
  }

  container.innerHTML = warnings
    .map(
      (warning) => `
        <article class="warning-card">
          <strong>${warning.eventName}</strong>
          <p>${warning.message}</p>
        </article>
      `
    )
    .join("");
}

async function loadDashboard() {
  const response = await fetch("/api/dashboard");
  const data = await response.json();

  renderOverview(data.overview);
  renderEvents(data.eventPlans);
  renderSchedules(data.eventPlans);
  renderInventory(data.eventPlans);
  renderPricing(data.eventPlans);
  renderWarnings(data.warnings);
}

loadDashboard().catch((error) => {
  document.body.innerHTML = `<pre class="error-state">${error.message}</pre>`;
});
