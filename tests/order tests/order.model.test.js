// tests/order.model.test.js
import "../tests/setup.js";
import Order from "../test/src/models/order.model.js";
import { makePatient, makePharmacy, makeMedication } from "../test/helpers.js";

describe("Order Model — MVP", () => {
  test("PASS — saves with items array, patientId, prescriptionId", async () => {
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    const order = await Order.create({
      prescriptionId: "rx_55401",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main Street",
      items: [{ medicationId: med._id, quantity: 2 }],
      totalPrice: 5000,
      pickupCode: "MF-TEST01",
      note: "Call",
    });

    expect(order.status).toBe("pending"); // default
    expect(order.items.length).toBe(1);
    expect(order.items[0].quantity).toBe(2);
    expect(order.createdAt).toBeDefined();
  });

  test("FAIL — missing prescriptionId", async () => {
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    await expect(
      Order.create({
        patientId: patient._id,
        pharmacyId: pharmacy._id,
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: med._id, quantity: 1 }],
        totalPrice: 2500,
        pickupCode: "MF-TEST02",
      })
    ).rejects.toThrow(/prescriptionId/);
  });

  test("FAIL — items empty array", async () => {
    const patient = await makePatient();
    const pharmacy = await makePharmacy();

    await expect(
      Order.create({
        prescriptionId: "rx_1",
        patientId: patient._id,
        pharmacyId: pharmacy._id,
        deliveryAddressId: "12 Main St",
        items: [],
        totalPrice: 0,
        pickupCode: "MF-TEST03",
      })
    ).rejects.toThrow(/at least 1/);
  });

  test("FAIL — invalid status 'delivered'", async () => {
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    await expect(
      Order.create({
        prescriptionId: "rx_1",
        patientId: patient._id,
        pharmacyId: pharmacy._id,
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: med._id, quantity: 1 }],
        totalPrice: 2500,
        pickupCode: "MF-TEST04",
        status: "delivered", // old word — must fail
      })
    ).rejects.toThrow();
  });

  test("FAIL — duplicate pickupCode (unique)", async () => {
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    await Order.create({
      prescriptionId: "rx_1",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-DUP001",
    });

    await expect(
      Order.create({
        prescriptionId: "rx_2",
        patientId: patient._id,
        pharmacyId: pharmacy._id,
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: med._id, quantity: 1 }],
        totalPrice: 2500,
        pickupCode: "MF-DUP001", // same code
      })
    ).rejects.toThrow();
  });
});