// Utilitaires d'affichage partagés par les pages de la refonte

// Paires pastel (fond / texte) reprises de la maquette
const PASTELS: Array<[string, string]> = [
  ["#F9C6D6", "#8A0F43"],
  ["#D9D3F5", "#3E2C8F"],
  ["#FBD3BC", "#8A3A12"],
  ["#C9EEF0", "#155E66"],
  ["#FCE6B0", "#7A5300"],
  ["#F6CFC9", "#8C2E22"],
  ["#D5DAE2", "#2B3445"],
  ["#DCDAFB", "#4338CA"],
];

export const pastelFor = (seed: string = ""): { bg: string; fg: string } => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const [bg, fg] = PASTELS[h % PASTELS.length];
  return { bg, fg };
};

export const initials = (firstname?: string, name?: string) =>
  `${(firstname || "").charAt(0)}${(name || "").charAt(0)}`.toUpperCase() || "?";

// URL d'une image stockée par le backend (ex. "uploads/xxx.jpg")
export const imageSrc = (imageUrl?: string | null) => {
  if (!imageUrl) return "";
  if (/^(data:|https?:|blob:)/.test(imageUrl)) return imageUrl;
  return `${process.env.REACT_APP_API_URL}/${imageUrl}`;
};

export const seekLabel = (preferredGender?: string) => {
  switch (preferredGender) {
    case "homme":
      return "Des hommes";
    case "femme":
      return "Des femmes";
    case "both":
      return "Hommes et femmes";
    default:
      return "—";
  }
};

export const genderLabel = (gender?: string) =>
  gender === "homme" ? "Homme" : gender === "femme" ? "Femme" : gender || "—";

export const passionsList = (passions: unknown): string[] => {
  if (Array.isArray(passions)) return passions.map(String).filter(Boolean);
  if (typeof passions === "string")
    return passions
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
  return [];
};

export const formatTime = (date: string | Date) =>
  new Date(date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

export const formatDayLabel = (date: string | Date) => {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(d, today)) return "Aujourd’hui";
  if (same(d, yesterday)) return "Hier";
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
};

// Heure si aujourd'hui, sinon date courte
export const formatShortDate = (date: string | Date) => {
  const d = new Date(date);
  if (d.toDateString() === new Date().toDateString()) return formatTime(d);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};
