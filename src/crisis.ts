import { buildings, serviceCapacity } from './simulation.ts';
import { replayAt, type ReplayBranch } from './replay.ts';
import { branchOutcome } from './report.ts';

export const crisisDeadline = 12;
export const crisisTarget = { serviceHours: 36, activeServices: 3 };
export const essentialServices = buildings.filter(building => building.id !== 'grid');
export const crisisMaximum = essentialServices.length * crisisDeadline;

export function crisisResult(response: ReplayBranch, baseline: ReplayBranch) {
  // A reserve expiring at handoff still served the final millisecond of the mission.
  const beforeHandoff = replayAt(response, crisisDeadline - 1 / 3_600_000);
  const activeServices = essentialServices.filter(building => serviceCapacity(building.id, beforeHandoff) > 0).length;
  const score = branchOutcome(response, crisisDeadline);
  const original = branchOutcome(baseline, crisisDeadline);
  return {
    serviceHours: score.serviceHours,
    activeServices,
    teamsUsed: score.teamsUsed,
    advantage: score.serviceHours - original.serviceHours,
    stabilized: score.serviceHours + 1e-9 >= crisisTarget.serviceHours && activeServices >= crisisTarget.activeServices,
  };
}
