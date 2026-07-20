export interface StageDef {
  n: string;
  label: string;
  path: string;
}

export const STAGES: StageDef[] = [
  { n: "01", label: "Parse", path: "/parse" },
  { n: "02", label: "Matrix", path: "/matrix" },
  { n: "03", label: "Themes", path: "/themes" },
  { n: "04", label: "Draft", path: "/draft" },
  { n: "05", label: "Red team", path: "/red-team" },
  { n: "06", label: "Gates", path: "/gates" },
];
