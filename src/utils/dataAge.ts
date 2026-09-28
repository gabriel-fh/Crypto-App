const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// O carimbo honesto de um bloco com várias queries é o mais antigo: garante
// que estes dados têm pelo menos tanto tempo sem eleger uma fonte.
export const oldestTimestamp = (timestamps: (number | undefined)[]) =>
  timestamps.reduce<number | undefined>((oldest, timestamp) => {
    if (!timestamp) return oldest;
    return oldest == null || timestamp < oldest ? timestamp : oldest;
  }, undefined);

const pad = (value: number) => String(value).padStart(2, "0");

const clock = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Relativo enquanto é legível, data a partir daí: "há 72 horas" obriga a fazer conta.
export const formatDataAge = (timestamp: number) => {
  const elapsed = Math.max(0, Date.now() - timestamp);
  if (elapsed < MINUTE) return "de agora há pouco";
  if (elapsed < HOUR) return `de há ${Math.floor(elapsed / MINUTE)} min`;

  const date = new Date(timestamp);
  const today = new Date();
  if (isSameDay(date, today)) return `de hoje, ${clock(date)}`;

  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(date, yesterday)) return `de ontem, ${clock(date)}`;

  return `de ${pad(date.getDate())}/${pad(date.getMonth() + 1)}, ${clock(date)}`;
};
