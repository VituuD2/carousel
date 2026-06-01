import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCompactNumber(value?: number | null) {
  const number = value ?? 0;
  return new Intl.NumberFormat("en", { notation: "compact" }).format(number);
}

export function formatDateLabel(date?: string | null) {
  if (date) return date;
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date());
}

export function aspectRatioClass(value: string) {
  switch (value) {
    case "4:5":
      return "aspect-[4/5]";
    case "1.91:1":
      return "aspect-[1.91/1]";
    case "9:16":
      return "aspect-[9/16]";
    default:
      return "aspect-square";
  }
}

export function fitModeClass(value: string) {
  if (value === "contain" || value === "original") return "object-contain";
  return "object-cover";
}
