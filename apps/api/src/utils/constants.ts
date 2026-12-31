// What: Project-wide fixed values — EKMATRO source (docs MAINTENANCE §1.4).
// Why: role string ("passengers") route, middleware ar DB te alada alada
//      likhle typo hobe; type-safe const theke import korle bhul ghore na.
// How: `as const` object theke value + union type duitai pawa jay.

/** Role value gulo DB te lowercase — web navbar/sidebar ei value compare kore. */
export const ROLES = {
  PASSENGER: "passengers",
  OPERATOR: "operators",
  ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
