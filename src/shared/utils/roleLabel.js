const ROLE_LABELS = {"Tenaga Kerja": "Talent"};

// Ubah nama peran dari data jadi teks layar.
export function roleLabel(roleName) {
  if (ROLE_LABELS[roleName]) {
    return ROLE_LABELS[roleName];
  }
  return roleName;
}
