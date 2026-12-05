export function formatCardNumber(value: string) {
  return value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}

export function formatCardExpiry(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function isValidTestPayment(cardNumber: string, expiry: string, cvc: string, now = new Date()) {
  if (cardNumber.replace(/\D/g, "") !== "4242424242424242" || !/^\d{3}$/.test(cvc)) return false;

  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(expiry);
  if (!match) return false;

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const expiryEnd = new Date(year, month, 0);
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  return expiryEnd >= currentMonthStart;
}
