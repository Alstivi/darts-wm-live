export function formatDeDecimal(value: number, digits = 2): string {
  return value.toFixed(digits).replace(".", ",");
}

export function formatCheckoutStat(pct: number, hits: number, attempts: number): string {
  return `${formatDeDecimal(pct, 1)}% (${hits}/${attempts})`;
}

export function formatTimeDe(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return "--:--";
  }
}
