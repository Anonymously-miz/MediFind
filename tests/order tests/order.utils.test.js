// tests/order.utils.test.js
import { calculateTotal } from "../test/src/utils/calculateTotal.js";
import { generatePickupCode } from "../test/src/utils/generatePickupCode.js";

describe("calculateTotal — MVP items array", () => {
  test("1 item: 2 x 2500 = 5000", () => {
    expect(calculateTotal([{ quantity: 2, price: 2500 }])).toBe(5000);
  });

  test("2 items: 2x2500 + 1x1000 = 6000", () => {
    expect(
      calculateTotal([
        { quantity: 2, price: 2500 },
        { quantity: 1, price: 1000 },
      ])
    ).toBe(6000);
  });

  test("3 items", () => {
    expect(
      calculateTotal([
        { quantity: 1, price: 1000 },
        { quantity: 3, price: 500 },
        { quantity: 2, price: 2000 },
      ])
    ).toBe(6500);
  });

  test("Empty array = 0", () => {
    expect(calculateTotal([])).toBe(0);
  });
});

describe("generatePickupCode", () => {
  test("Starts with MF-", () => {
    expect(generatePickupCode().startsWith("MF-")).toBe(true);
  });

  test("Length is 9 (MF- + 6 chars)", () => {
    expect(generatePickupCode().length).toBe(9);
  });

  test("Two codes are different (random)", () => {
    const a = generatePickupCode();
    const b = generatePickupCode();
    // Very unlikely to be same — if this fails, random is broken
    expect(a).not.toBe(b);
  });

  test("Only A-Z + 0-9 after MF-", () => {
    const code = generatePickupCode().slice(3);
    expect(code).toMatch(/^[A-Z0-9]{6}$/);
  });
});