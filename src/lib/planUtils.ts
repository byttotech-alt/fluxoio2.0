export type PlanTier = 'free' | 'pro' | 'enterprise';

export interface PlanLimits {
  maxUsers: number;
  maxContacts: number;
  maxSegments: number;
  advancedBI: boolean;
  integrations: boolean;
}

export const PLAN_LIMITS: Record<PlanTier, PlanLimits> = {
  free: {
    maxUsers: 3,
    maxContacts: 100,
    maxSegments: 1,
    advancedBI: false,
    integrations: false,
  },
  pro: {
    maxUsers: 10,
    maxContacts: Infinity,
    maxSegments: Infinity,
    advancedBI: true,
    integrations: true,
  },
  enterprise: {
    maxUsers: Infinity,
    maxContacts: Infinity,
    maxSegments: Infinity,
    advancedBI: true,
    integrations: true,
  }
};

export function getPlanLimits(plan: string | null | undefined): PlanLimits {
  const tier = (plan?.toLowerCase() || 'free') as PlanTier;
  return PLAN_LIMITS[tier] || PLAN_LIMITS.free;
}

export function canAddUser(currentUsers: number, plan: string | null | undefined): boolean {
  const limits = getPlanLimits(plan);
  return currentUsers < limits.maxUsers;
}

export function canAddContact(currentContacts: number, plan: string | null | undefined): boolean {
  const limits = getPlanLimits(plan);
  return currentContacts < limits.maxContacts;
}

export function isFeatureAvailable(feature: keyof PlanLimits, plan: string | null | undefined): boolean {
  const limits = getPlanLimits(plan);
  return !!limits[feature];
}
