
import Joi from "joi";

export const createMedicationSchema = Joi.object({
  name: Joi.string()
    .trim()
    .required(),

  genericName: Joi.string()
    .trim()
    .allow("")
    .optional(),

  dosage: Joi.string()
    .trim()
    .allow("")
    .optional(),

  form: Joi.string()
    .trim()
    .allow("")
    .optional(),

  price: Joi.number()
    .positive()
    .required(),

  stock: Joi.number()
    .integer()
    .min(0)
    .required(),

  pharmacyId: Joi.string()
    .hex()
    .length(24)
    .required(),

  description: Joi.string()
    .trim()
    .allow("")
    .optional()
});

export const updateMedicationSchema = Joi.object({
  price: Joi.number()
    .positive()
    .optional(),

  stock: Joi.number()
    .integer()
    .min(0)
    .optional(),

  description: Joi.string()
    .trim()
    .allow("")
    .optional()
}).min(1);
