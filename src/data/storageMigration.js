// Convert legacy district-branded browser state deliberately: keep harmless preferences,
// but discard district-specific auth/store data so it cannot appear in Nagpur.
const migrations = [
  ["jlg-lang", "ngp-lang"],
  ["jlg-theme", "ngp-theme"],
  ["jlg-font-scale", "ngp-font-scale"],
];

export function migrateLegacyStorage(storage = null) {
  try {
    if (globalThis.document) {
      globalThis.document.cookie = "vandeMataramToken=; path=/; max-age=0; SameSite=Lax";
      globalThis.document.cookie = "ngpPrototypeToken=; path=/; max-age=0; SameSite=Lax";
    }
  } catch {
    // Cookie access is optional; prototype state must still initialize.
  }

  if (!storage) {
    try {
      storage = globalThis.localStorage;
    } catch {
      return;
    }
  }
  if (!storage) return;

  try {
    for (const [legacyKey, currentKey] of migrations) {
      const legacyValue = storage.getItem(legacyKey);
      if (storage.getItem(currentKey) == null && legacyValue != null) {
        storage.setItem(currentKey, legacyValue);
      }
      storage.removeItem(legacyKey);
    }

    // Do not carry legacy district authentication or sample records forward.
    storage.removeItem("ngp-auth-token");
    storage.removeItem("jlg-grievance-auth");
    storage.removeItem("jlg-grievance-store-v2");
    storage.removeItem("ngp-grievance-store-v2");
    for (let index = storage.length - 1; index >= 0; index -= 1) {
      const key = storage.key(index);
      if (key?.startsWith("jlg-")) storage.removeItem(key);
    }

    // Older prototype builds could serialize sample passwords or JWTs in the profile.
    const authKey = "ngp-grievance-auth";
    const rawUser = storage.getItem(authKey);
    if (rawUser) {
      try {
        const savedUser = JSON.parse(rawUser);
        if (!savedUser || typeof savedUser !== "object" || Array.isArray(savedUser)) {
          storage.removeItem(authKey);
        } else {
          for (const key of ["password", "token", "jwt", "jwtToken"]) delete savedUser[key];
          storage.setItem(authKey, JSON.stringify(savedUser));
        }
      } catch {
        storage.removeItem(authKey);
      }
    }
  } catch {
    // Private browsing/storage restrictions should not prevent app startup.
  }
}
