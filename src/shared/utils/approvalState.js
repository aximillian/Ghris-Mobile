const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Cari langkah approval.
function findStep(approvals, status) {
  for (const step of approvals) {
    if (step.Status === status) {
      return step;
    }
  }
  return null;
}

// Baca keadaan approval.
export function readApprovalState(item) {
  let approvals = item.approvals;
  if (!approvals) {
    approvals = [];
  }
  let approverRole = null;
  if (item.currentApprover && item.currentApprover.role) {
    approverRole = item.currentApprover.role.RoleName;
  }

  let rejectionLevel = null;
  let rejectionNotes = null;
  const rejectedStep = findStep(approvals, "rejected");
  if (rejectedStep) {
    rejectionLevel = "lead";
    if (rejectedStep.ApprovalLevel === 2) {
      rejectionLevel = "hr";
    }
    rejectionNotes = rejectedStep.Notes;
  }

  let waitingFor = null;
  let waitingSince = null;
  if (item.ApprovalStatus === "pending") {
    waitingFor = "Lead";
    waitingSince = item.createdAt;
    const pendingStep = findStep(approvals, "pending");
    if (pendingStep && pendingStep.ApprovalLevel === 2) {
      waitingFor = "HR";
    } else if (!pendingStep && approverRole === "HR") {
      waitingFor = "HR";
    }
  }
  if (item.ApprovalStatus === "approved_lead") {
    waitingFor = "HR";
    waitingSince = item.updatedAt;
    const leadStep = findStep(approvals, "approved");
    if (leadStep && leadStep.ActedAt) {
      waitingSince = leadStep.ActedAt;
    }
  }

  return {
    rejectionLevel: rejectionLevel,
    rejectionNotes: rejectionNotes,
    waitingFor: waitingFor,
    waitingSince: waitingSince,
  };
}

// Teks peran penolak.
export function rejectedByText(rejectionLevel) {
  if (rejectionLevel === "hr") {
    return "Rejected by HR";
  }
  if (rejectionLevel === "lead") {
    return "Rejected by Lead";
  }
  return "";
}

// Hari penuh sejak waktu itu.
export function daysSince(value) {
  return Math.floor((Date.now() - new Date(value).getTime()) / ONE_DAY_MS);
}

// Teks lama menunggu.
export function formatWaiting(waitingFor, waitingSince) {
  let text = "Waiting for HR";
  if (waitingFor === "Lead") {
    text = "Waiting for your Lead";
  }
  if (!waitingSince) {
    return text;
  }
  const days = daysSince(waitingSince);
  if (days === 1) {
    text = `${text} · 1 day`;
  } else if (days > 1) {
    text = `${text} · ${days} days`;
  }
  return text;
}
