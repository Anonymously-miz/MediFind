
import * as medicationService from "../services/medication.service.js";

// CREATE
export const createMedication = async (req, res, next) => {
  try {

    // The authenticated pharmacy must match the
    // pharmacy supplied in the request.
    if (
      String(req.user.pharmacyId) !==
      String(req.body.pharmacyId)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage this pharmacy"
      });
    }

    const medication = await medicationService.createMedication(
      req.body
    );

    return res.status(201).json({
      success: true,
      message: "Medication created successfully",
      data: medication
    });

  } catch (error) {
    next(error);
  }
};


// GET ALL
export const getMedications = async (req, res, next) => {
  try {

    const medications = await medicationService.getMedications();

    return res.status(200).json({
      success: true,
      count: medications.length,
      data: medications
    });

  } catch (error) {
    next(error);
  }
};


// GET ONE
export const getMedicationById = async (req, res, next) => {
  try {

    const { id } = req.params;

    const medication = await medicationService.getMedicationById(id);

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: medication
    });

  } catch (error) {
    next(error);
  }
};


// UPDATE
export const updateMedication = async (req, res, next) => {
  try {

    const { id } = req.params;

    const medication = await medicationService.updateMedication(
      id,
      req.body,
      req.user.pharmacyId
    );

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found in your pharmacy"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medication updated successfully",
      data: medication
    });

  } catch (error) {
    next(error);
  }
};


// DELETE
export const deleteMedication = async (req, res, next) => {
  try {

    const { id } = req.params;

    const medication = await medicationService.deleteMedication(
      id,
      req.user.pharmacyId
    );

    if (!medication) {
      return res.status(404).json({
        success: false,
        message: "Medication not found in your pharmacy"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Medication removed from pharmacy inventory"
    });

  } catch (error) {
    next(error);
  }
};
