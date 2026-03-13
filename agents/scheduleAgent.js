const ROLE_RULES = [
  {
    role: "Chef",
    minimum: 1,
    ratio: 40,
    preferredSkill: "hot-line",
  },
  {
    role: "Server",
    minimum: 2,
    ratio: 25,
    preferredSkill: "service",
  },
  {
    role: "Bartender",
    minimum: 0,
    ratio: 60,
    preferredSkill: "bar",
    requiredWhen: (event) => event.serviceStyle !== "dropoff",
  },
  {
    role: "Coordinator",
    minimum: 1,
    ratio: 150,
    preferredSkill: "leadership",
  },
];

function shiftHours(event) {
  const serviceHours = event.durationHours;
  return serviceHours + 2;
}

function hoursBetween(dateA, dateB) {
  return Math.abs(new Date(dateA).getTime() - new Date(dateB).getTime()) / 36e5;
}

function isAvailableForEvent(staffMember, event) {
  return !staffMember.bookedEvents.some((bookedEvent) => {
    return (
      bookedEvent.date === event.date &&
      hoursBetween(bookedEvent.startTime, event.startTime) < bookedEvent.durationHours
    );
  });
}

function scoreStaff(staffMember, role, event) {
  let score = 0;

  if (staffMember.role === role.role) {
    score += 5;
  }

  if (staffMember.skills.includes(role.preferredSkill)) {
    score += 3;
  }

  if (staffMember.maxGuestsPerShift >= event.guestCount) {
    score += 2;
  }

  return score;
}

function buildAssignments(event, staff) {
  const availableStaff = staff.filter((member) => isAvailableForEvent(member, event));
  const assignments = [];
  const warnings = [];
  const reservedStaffIds = new Set();

  for (const role of ROLE_RULES) {
    if (role.requiredWhen && !role.requiredWhen(event)) {
      continue;
    }

    const needed = Math.max(role.minimum, Math.ceil(event.guestCount / role.ratio));
    const candidates = availableStaff
      .filter((member) => member.role === role.role && !reservedStaffIds.has(member.id))
      .sort((a, b) => scoreStaff(b, role, event) - scoreStaff(a, role, event));

    const selected = candidates.slice(0, needed);

    selected.forEach((member) => {
      reservedStaffIds.add(member.id);
      assignments.push({
        eventId: event.id,
        staffId: member.id,
        name: member.name,
        role: member.role,
        shiftHours: shiftHours(event),
        hourlyRate: member.hourlyRate,
        laborCost: Number((shiftHours(event) * member.hourlyRate).toFixed(2)),
      });
    });

    if (selected.length < needed) {
      warnings.push(
        `Need ${needed - selected.length} more ${role.role.toLowerCase()}(s) for ${event.name}.`
      );
    }
  }

  return {
    agent: "ScheduleAgent",
    eventId: event.id,
    assignments,
    warnings,
    totalLaborCost: Number(
      assignments.reduce((sum, item) => sum + item.laborCost, 0).toFixed(2)
    ),
  };
}

module.exports = {
  buildAssignments,
};
