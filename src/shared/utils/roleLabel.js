// Nama role di data tetap "Tenaga Kerja"; di layar disebut "Talent"
// (glosarium UI-GUIDELINES A §10, sama dengan roleLabel() di CMS).
const ROLE_LABELS = {"Tenaga Kerja": "Talent"};

export const roleLabel = roleName => ROLE_LABELS[roleName] || roleName;
