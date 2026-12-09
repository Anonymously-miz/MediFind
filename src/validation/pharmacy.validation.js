import Joi from "joi";

export const createPharmacySchema = Joi.object({
  name: Joi.string().trim().required(),
  address: Joi.string().trim().required(),
  phone: Joi.string().trim().required(),
  email: Joi.string().email().required(),
  ownerId: Joi.string().required(),
  isOpen: Joi.boolean().optional(),
});

export const updatePharmacySchema = Joi.object({
  name: Joi.string().trim().optional(),
  address: Joi.string().trim().optional(),
  phone: Joi.string().trim().optional(),
  email: Joi.string().email().optional(),
  isOpen: Joi.boolean().optional(),
}).min(1);

export const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    next();
  };
};