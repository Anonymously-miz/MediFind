// tests/order tests/order.routes.test.js
import "../setup.js";
import request from "supertest";
import express from "express";
import Order from "../../src/models/order.model.js";
import { makePatient, makePharmacy, makeMedication } from "../helpers.js";
import { createOrder, getAllOrders, getOrderById, updateOrderStatus, cancelOrder } from "../../src/controllers/order.controller.js";

// --- Mock Person 1 auth for tests ---
// In real app, protect reads JWT. Here we inject req.user from a header.
// This lets us test PATIENT vs PHARMACY without JWT yet.
// On Day 9, delete this mock and use real protect.
const mockProtect = (req, res, next) => {
  const role = req.headers["x-test-role"] || "PATIENT";
  const userId = req.headers["x-test-user-id"];
  if (!userId) return res.status(401).json({ status: "error", error: { code: 401, type: "UNAUTHORIZED", message: "No test user" } });
  req.user = { id: userId, role };
  next();
};
const mockAuthorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ status: "error", error: { code: 403, type: "FORBIDDEN", message: "No permission" } });
  }
  next();
};



const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.post("/v1/orders", mockProtect, mockAuthorize("PATIENT"), createOrder);
  app.get("/v1/orders", mockProtect, mockAuthorize("PATIENT", "PHARMACY", "ADMIN"), getAllOrders);
  app.get("/v1/orders/:id", mockProtect, mockAuthorize("PATIENT", "PHARMACY", "ADMIN"), getOrderById);
  app.patch("/v1/orders/:id/status", mockProtect, mockAuthorize("PHARMACY"), updateOrderStatus);
  app.patch("/v1/orders/:id/cancel", mockProtect, mockAuthorize("PATIENT", "PHARMACY"), cancelOrder);
  return app;
};

describe("POST /v1/orders — Create", () => {
  test("PASS — creates order, calculates total, generates pickupCode", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med1 = await makeMedication(pharmacy._id, { price: 2500 });
    const med2 = await makeMedication(pharmacy._id, { name: "Ibuprofen", price: 1000 });

    const res = await request(app)
      .post("/v1/orders")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString())
      .send({
        prescriptionId: "rx_55401",
        pharmacyId: pharmacy._id.toString(),
        deliveryAddressId: "12 Main Street, Freetown",
        items: [
          { medicationId: med1._id.toString(), quantity: 2 }, // 5000
          { medicationId: med2._id.toString(), quantity: 1 }, // 1000
        ],
        note: "Call on arrival",
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("success");
    expect(res.body.data.order.totalPrice).toBe(6000);
    expect(res.body.data.order.pickupCode).toMatch(/^MF-/);
    expect(res.body.data.order.status).toBe("pending");
    expect(res.body.data.order.patientId).toBe(patient._id.toString());
    expect(res.body.meta.timestamp).toBeDefined();
    expect(res.body.meta.requestId).toBeDefined();
  });

  test("FAIL — pharmacy cannot create order (PATIENT only)", async () => {
    const app = buildApp();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    const res = await request(app)
      .post("/v1/orders")
      .set("x-test-role", "PHARMACY")
      .set("x-test-user-id", "674a1b2c3d4e5f6a7b8c9d12")
      .send({
        prescriptionId: "rx_1",
        pharmacyId: pharmacy._id.toString(),
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: med._id.toString(), quantity: 1 }],
      });

    expect(res.status).toBe(403);
    expect(res.body.status).toBe("error");
  });

  test("FAIL — user sends totalPrice", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    const res = await request(app)
      .post("/v1/orders")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString())
      .send({
        prescriptionId: "rx_1",
        pharmacyId: pharmacy._id.toString(),
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: med._id.toString(), quantity: 1 }],
        totalPrice: 9999,
      });

    expect(res.status).toBe(400);
    expect(res.body.error.type).toBe("VALIDATION_ERROR");
  });

  test("FAIL — pharmacy not found", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const fakePharmacyId = "674a1b2c3d4e5f6a7b8c9d99";

    const res = await request(app)
      .post("/v1/orders")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString())
      .send({
        prescriptionId: "rx_1",
        pharmacyId: fakePharmacyId,
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: med._id.toString(), quantity: 1 }],
      });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/Pharmacy/);
  });

  test("FAIL — medication not found", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();

    const res = await request(app)
      .post("/v1/orders")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString())
      .send({
        prescriptionId: "rx_1",
        pharmacyId: pharmacy._id.toString(),
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: "674a1b2c3d4e5f6a7b8c9d99", quantity: 1 }],
      });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toMatch(/Medication/);
  });

  test("FAIL — medication from different pharmacy", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacyA = await makePharmacy();
    const pharmacyB = await makePharmacy();
    const medFromB = await makeMedication(pharmacyB._id);

    const res = await request(app)
      .post("/v1/orders")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString())
      .send({
        prescriptionId: "rx_1",
        pharmacyId: pharmacyA._id.toString(), // A
        deliveryAddressId: "12 Main St",
        items: [{ medicationId: medFromB._id.toString(), quantity: 1 }], // from B
      });

    expect(res.status).toBe(400);
  });
});

describe("GET /v1/orders — List & Get One", () => {
  test("PASS — PATIENT sees only own orders", async () => {
    const app = buildApp();
    const patientA = await makePatient();
    const patientB = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);

    // Order for A
    await Order.create({
      prescriptionId: "rx_A",
      patientId: patientA._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "A St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-AAA001",
    });
    // Order for B
    await Order.create({
      prescriptionId: "rx_B",
      patientId: patientB._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "B St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-BBB001",
    });

    const res = await request(app)
      .get("/v1/orders")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patientA._id.toString());

    expect(res.status).toBe(200);
    expect(res.body.data.orders.length).toBe(1);
    expect(res.body.data.orders[0].prescriptionId).toBe("rx_A");
    expect(res.body.data.pagination.total).toBe(1);
  });

  test("PASS — get one order by id", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const order = await Order.create({
      prescriptionId: "rx_1",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-GET001",
    });

    const res = await request(app)
      .get(`/v1/orders/${order._id}`)
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString());

    expect(res.status).toBe(200);
    expect(res.body.data.order._id).toBe(order._id.toString());
  });

  test("FAIL — PATIENT cannot see another patient's order", async () => {
    const app = buildApp();
    const patientA = await makePatient();
    const patientB = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const orderA = await Order.create({
      prescriptionId: "rx_A",
      patientId: patientA._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "A St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-AAA002",
    });

    const res = await request(app)
      .get(`/v1/orders/${orderA._id}`)
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patientB._id.toString());

    expect(res.status).toBe(403);
  });

  test("FAIL — get order with fake id '123' returns 404 not crash", async () => {
    const app = buildApp();
    const patient = await makePatient();

    const res = await request(app)
      .get("/v1/orders/123")
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString());

    expect(res.status).toBe(404);
  });
});

describe("PATCH /v1/orders/:id/status — Status Flow", () => {
  const makePendingOrder = async () => {
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const order = await Order.create({
      prescriptionId: "rx_1",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: `MF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      status: "pending",
    });
    return { patient, pharmacy, order };
  };

  test("PASS — pending -> confirmed", async () => {
    const app = buildApp();
    const { order } = await makePendingOrder();
    const res = await request(app)
      .patch(`/v1/orders/${order._id}/status`)
      .set("x-test-role", "PHARMACY")
      .set("x-test-user-id", "674a1b2c3d4e5f6a7b8c9d12")
      .send({ status: "confirmed" });
    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe("confirmed");
  });

  test("PASS — full flow: pending -> confirmed -> ready -> picked_up", async () => {
    const app = buildApp();
    const { order } = await makePendingOrder();
    const pharmacyHeaders = { "x-test-role": "PHARMACY", "x-test-user-id": "674a1b2c3d4e5f6a7b8c9d12" };

    let res = await request(app).patch(`/v1/orders/${order._id}/status`).set(pharmacyHeaders).send({ status: "confirmed" });
    expect(res.status).toBe(200);

    res = await request(app).patch(`/v1/orders/${order._id}/status`).set(pharmacyHeaders).send({ status: "ready" });
    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe("ready");

    res = await request(app).patch(`/v1/orders/${order._id}/status`).set(pharmacyHeaders).send({ status: "picked_up" });
    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe("picked_up");
  });

  test("FAIL — pending -> picked_up (skipping) must fail", async () => {
    const app = buildApp();
    const { order } = await makePendingOrder();
    const res = await request(app)
      .patch(`/v1/orders/${order._id}/status`)
      .set("x-test-role", "PHARMACY")
      .set("x-test-user-id", "674a1b2c3d4e5f6a7b8c9d12")
      .send({ status: "picked_up" });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/Cannot change status from pending to picked_up/);
  });

  test("FAIL — backwards: confirmed -> pending must fail", async () => {
    const app = buildApp();
    const { order } = await makePendingOrder();
    const headers = { "x-test-role": "PHARMACY", "x-test-user-id": "674a1b2c3d4e5f6a7b8c9d12" };
    await request(app).patch(`/v1/orders/${order._id}/status`).set(headers).send({ status: "confirmed" });
    const res = await request(app).patch(`/v1/orders/${order._id}/status`).set(headers).send({ status: "pending" });
    expect(res.status).toBe(400);
  });

  test("FAIL — PATIENT cannot update status", async () => {
    const app = buildApp();
    const { patient, order } = await makePendingOrder();
    const res = await request(app)
      .patch(`/v1/orders/${order._id}/status`)
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString())
      .send({ status: "confirmed" });
    expect(res.status).toBe(403);
  });

  test("FAIL — invalid status 'delivered'", async () => {
    const app = buildApp();
    const { order } = await makePendingOrder();
    const res = await request(app)
      .patch(`/v1/orders/${order._id}/status`)
      .set("x-test-role", "PHARMACY")
      .set("x-test-user-id", "674a1b2c3d4e5f6a7b8c9d12")
      .send({ status: "delivered" });
    expect(res.status).toBe(400);
  });

  test("FAIL — picked_up is final, cannot change", async () => {
    const app = buildApp();
    const { order } = await makePendingOrder();
    const headers = { "x-test-role": "PHARMACY", "x-test-user-id": "674a1b2c3d4e5f6a7b8c9d12" };
    await request(app).patch(`/v1/orders/${order._id}/status`).set(headers).send({ status: "confirmed" });
    await request(app).patch(`/v1/orders/${order._id}/status`).set(headers).send({ status: "ready" });
    await request(app).patch(`/v1/orders/${order._id}/status`).set(headers).send({ status: "picked_up" });
    const res = await request(app).patch(`/v1/orders/${order._id}/status`).set(headers).send({ status: "cancelled" });
    expect(res.status).toBe(400);
  });
});

describe("PATCH /v1/orders/:id/cancel — Cancel", () => {
  test("PASS — PATIENT cancels pending order", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const order = await Order.create({
      prescriptionId: "rx_1",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-CAN001",
      status: "pending",
    });

    const res = await request(app)
      .patch(`/v1/orders/${order._id}/cancel`)
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString());

    expect(res.status).toBe(200);
    expect(res.body.data.order.status).toBe("cancelled");
  });

  test("FAIL — cannot cancel picked_up order", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const order = await Order.create({
      prescriptionId: "rx_1",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-CAN002",
      status: "picked_up",
    });

    const res = await request(app)
      .patch(`/v1/orders/${order._id}/cancel`)
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString());

    expect(res.status).toBe(400);
  });

  test("FAIL — cannot cancel already cancelled order", async () => {
    const app = buildApp();
    const patient = await makePatient();
    const pharmacy = await makePharmacy();
    const med = await makeMedication(pharmacy._id);
    const order = await Order.create({
      prescriptionId: "rx_1",
      patientId: patient._id,
      pharmacyId: pharmacy._id,
      deliveryAddressId: "12 Main St",
      items: [{ medicationId: med._id, quantity: 1 }],
      totalPrice: 2500,
      pickupCode: "MF-CAN003",
      status: "cancelled",
    });

    const res = await request(app)
      .patch(`/v1/orders/${order._id}/cancel`)
      .set("x-test-role", "PATIENT")
      .set("x-test-user-id", patient._id.toString());

    expect(res.status).toBe(400);
  });
});