function matchesLink(value: string, key: string) {
  return value === key || value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ł", "l").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") === key;
}

export function linkedSermonPreacher(items: readonly { preacher: string }[] | null, value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return items?.find(item => matchesLink(item.preacher, value))?.preacher;
}

export function linkedSermonSeries(items: readonly { series: string }[] | null, value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  return items?.find(item => item.series && matchesLink(item.series, value))?.series;
}
