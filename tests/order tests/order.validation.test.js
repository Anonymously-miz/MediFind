// tests/order.validation.test.js
import { validateCreateOrder, validateUpdateStatus } from "../tests/src/validation/order.validation.js";

describe("validateCreateOrder — MVP", () => {
  const validBody = {
    prescriptionId: "rx_55401",
    pharmacyId: "674a1b2c3d4e5f6a7b8c9d0e",
    deliveryAddressId: "12 Main Street, Freetown",
    items: [{ medicationId: "674a1b2c3d4e5f6a7b8c9d0f", quantity: 2 }],
    note: "Call on arrival",
  };

  test("PASS — valid order with 1 item", () => {
    const { error } = validateCreateOrder(validBody);
    expect(error).toBeUndefined();
  });

  test("PASS — valid order with 2 items", () => {
    const body = {
      ...validBody,
      items: [
        { medicationId: "674a1b2c3d4e5f6a7b8c9d0f", quantity: 2 },
        { medicationId: "674a1b2c3d4e5f6a7b8c9d10", quantity: 1 },
      ],
    };
    const { error } = validateCreateOrder(body);
    expect(error).toBeUndefined();
  });

  test("FAIL — missing prescriptionId", () => {
    const { prescriptionId, ...body } = validBody;
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
    expect(error.details[0].message).toMatch(/prescriptionId/);
  });

  test("FAIL — missing pharmacyId", () => {
    const { pharmacyId, ...body } = validBody;
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — missing deliveryAddressId", () => {
    const { deliveryAddressId, ...body } = validBody;
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — items empty array", () => {
    const { error } = validateCreateOrder({ ...validBody, items: [] });
    expect(error).toBeDefined();
    expect(error.details[0].message).toMatch(/at least 1/);
  });

  test("FAIL — items missing", () => {
    const { items, ...body } = validBody;
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — item missing medicationId", () => {
    const body = { ...validBody, items: [{ quantity: 2 }] };
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — quantity 0", () => {
    const body = { ...validBody, items: [{ medicationId: "674a1b2c3d4e5f6a7b8c9d0f", quantity: 0 }] };
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
    expect(error.details[0].message).toMatch(/at least 1/);
  });

  test("FAIL — quantity negative", () => {
    const body = { ...validBody, items: [{ medicationId: "674a1b2c3d4e5f6a7b8c9d0f", quantity: -1 }] };
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — quantity not integer (2.5)", () => {
    const body = { ...validBody, items: [{ medicationId: "674a1b2c3d4e5f6a7b8c9d0f", quantity: 2.5 }] };
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — user sends totalPrice (backend-generated)", () => {
    const { error } = validateCreateOrder({ ...validBody, totalPrice: 9999 });
    expect(error).toBeDefined();
    expect(error.details[0].message).toMatch(/totalPrice/);
  });

  test("FAIL — user sends pickupCode", () => {
    const { error } = validateCreateOrder({ ...validBody, pickupCode: "MF-FAKE" });
    expect(error).toBeDefined();
  });

  test("FAIL — user sends status", () => {
    const { error } = validateCreateOrder({ ...validBody, status: "ready" });
    expect(error).toBeDefined();
  });

  test("FAIL — user sends patientId", () => {
    const { error } = validateCreateOrder({ ...validBody, patientId: "674a1b2c3d4e5f6a7b8c9d12" });
    expect(error).toBeDefined();
  });

  test("FAIL — note too long (201 chars)", () => {
    const body = { ...validBody, note: "a".repeat(201) };
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });

  test("FAIL — old field drugId should be rejected (renamed to medicationId)", () => {
    const body = {
      prescriptionId: "rx_1",
      pharmacyId: "674a1b2c3d4e5f6a7b8c9d0e",
      deliveryAddressId: "12 Main St",
      items: [{ drugId: "674a...", quantity: 1 }], // wrong name
    };
    const { error } = validateCreateOrder(body);
    expect(error).toBeDefined();
  });
});

describe("validateUpdateStatus — MVP", () => {
  test("PASS — confirmed", () => {
    const { error } = validateUpdateStatus({ status: "confirmed" });
    expect(error).toBeUndefined();
  });

  test("PASS — ready, picked_up, cancelled, pending", () => {
    for (const s of ["pending", "ready", "picked_up", "cancelled"]) {
      const { error } = validateUpdateStatus({ status: s });
      expect(error).toBeUndefined();
    }
  });

  test("FAIL — invalid status 'shipped'", () => {
    const { error } = validateUpdateStatus({ status: "shipped" });
    expect(error).toBeDefined();
  });

  test("FAIL — invalid status 'delivered' (old word)", () => {
    const { error } = validateUpdateStatus({ status: "delivered" });
    expect(error).toBeDefined();
  });

  test("FAIL — missing status", () => {
    const { error } = validateUpdateStatus({});
    expect(error).toBeDefined();
  });
});