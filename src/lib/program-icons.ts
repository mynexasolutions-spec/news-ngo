// Icons a programme can use. `value` is what is stored in the database; the matching lucide
// component is looked up in components/landing-views.tsx (programIcons).
export const PROGRAM_ICON_OPTIONS = [
  { value: "laptop", label: "Computer" },
  { value: "user-round", label: "Person" },
  { value: "book-open", label: "Books" },
  { value: "heart-pulse", label: "Health" },
  { value: "sprout", label: "Plant" },
  { value: "graduation-cap", label: "Graduation" },
  { value: "hand-heart", label: "Care" },
  { value: "users", label: "Community" },
  { value: "baby", label: "Children" },
  { value: "stethoscope", label: "Medical" },
  { value: "utensils", label: "Food" },
  { value: "briefcase", label: "Jobs" },
  { value: "droplets", label: "Water" },
  { value: "sparkles", label: "General" },
] as const;

export type ProgramIconName = (typeof PROGRAM_ICON_OPTIONS)[number]["value"];

export const isProgramIcon = (v: string): v is ProgramIconName => PROGRAM_ICON_OPTIONS.some((o) => o.value === v);
