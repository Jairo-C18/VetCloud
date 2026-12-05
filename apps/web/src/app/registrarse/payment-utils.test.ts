import { describe, expect, it } from "vitest";
import { formatCardExpiry, formatCardNumber, isValidTestPayment } from "./payment-utils";

describe("payment form helpers", () => {
  it("formats card digits in groups and caps the input at 16 digits", () => {
    expect(formatCardNumber("4242 4242 4242 4242 99")).toBe("4242 4242 4242 4242");
  });

  it("formats expiry as MM/YY", () => {
    expect(formatCardExpiry("1228")).toBe("12/28");
  });

  it("accepts the test card with a future expiry and three-digit CVC", () => {
    expect(isValidTestPayment("4242 4242 4242 4242", "12/28", "123", new Date(2026, 11, 4))).toBe(true);
  });

  it("rejects other cards, invalid CVCs, and expired cards", () => {
    const now = new Date(2026, 11, 4);

    expect(isValidTestPayment("4111 1111 1111 1111", "12/28", "123", now)).toBe(false);
    expect(isValidTestPayment("4242 4242 4242 4242", "12/28", "12", now)).toBe(false);
    expect(isValidTestPayment("4242 4242 4242 4242", "11/26", "123", now)).toBe(false);
  });
});
