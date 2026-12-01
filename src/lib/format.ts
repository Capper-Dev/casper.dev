export const formatNumber = new Intl.NumberFormat("da-DK").format;

export const pad2 = (n: number) => String(n).padStart(2, "0");
