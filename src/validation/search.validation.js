import Joi from 'joi';
import { AppError } from '../utils/AppError.js';
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../utils/search.constants.js';
 
const paginationKeys = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
};
 
const medicationName = Joi.string().trim().min(2).max(100);
 
// GET /v1/search?medication=Paracetamol&city=Freetown&maxPrice=3000
const searchSchema = Joi.object({
  medication: medicationName.required(),
  city: Joi.string().trim().max(100),
  maxPrice: Joi.number().min(0),
  // Patients want medicines that are in stock. Send false to see sold-out ones too.
  inStockOnly: Joi.boolean().default(true),
  ...paginationKeys,
});
 
// GET /v1/search/pharmacies?city=Freetown
const searchPharmaciesSchema = Joi.object({
  city: Joi.string().trim().max(100),
  ...paginationKeys,
});
 
// GET /v1/search/medications?pharmacyId=...&medication=Paracetamol
const searchPharmacyMedicationsSchema = Joi.object({
  pharmacyId: Joi.string().hex().length(24).required(),
  medication: medicationName,
  // A pharmacy's catalogue shows everything by default, with an inStock flag on each item.
  inStockOnly: Joi.boolean().default(false),
  ...paginationKeys,
});
 
/**
 * Checks the query string against a Joi schema, then stops the request with a 400 if it is wrong.
 * Joi turns text such as "3000" or "true" into numbers and booleans, and fills in defaults.
 * Express 5 does not let us overwrite req.query, so the clean values go on req.validatedQuery.
 */
const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query, { abortEarly: false, stripUnknown: true });
 
  if (error) {
    const errors = error.details.map((detail) => ({
      field: detail.path.join('.') || 'query',
      message: detail.message.replace(/"/g, ''),
    }));
    return next(new AppError('Validation failed', 400, errors));
  }
 
  req.validatedQuery = value;
  return next();
};
 
export const validateSearch = validateQuery(searchSchema);
export const validateSearchPharmacies = validateQuery(searchPharmaciesSchema);
export const validateSearchPharmacyMedications = validateQuery(searchPharmacyMedicationsSchema);
