import Medication from '../models/medication.model.js';
import Pharmacy from '../models/pharmacy.model.js';
import { AppError } from '../utils/AppError.js';
import { escapeRegex, findSimilar } from '../utils/fuzzy.js';
import { buildPagination } from '../utils/pagination.js';
import { LOW_STOCK_THRESHOLD, MATCH_TYPE, VERIFIED_ONLY } from '../utils/search.constants.js';
 
const PHARMACY_FIELDS = 'name address city phone openingHours isVerified';
 
// ---------------------------------------------------------------- helpers
 
const containsPattern = (text) => new RegExp(escapeRegex(text), 'i');
 
/** Which pharmacies may appear: the ones in the city and, later, only verified ones. */
const pharmacyFilter = ({ city } = {}) => ({
  ...(city && { city: new RegExp(`^${escapeRegex(city)}$`, 'i') }),
  ...(VERIFIED_ONLY && { isVerified: true }),
});
 
/** Returns the allowed pharmacy ids, or null when there is no restriction at all. */
async function resolvePharmacyIds({ city }) {
  if (!city && !VERIFIED_ONLY) return null;
  return Pharmacy.distinct('_id', pharmacyFilter({ city }));
}
 
/** One page of medications, cheapest first, and the total number that match. */
async function queryPage(filter, { page, limit }) {
  const [medications, total] = await Promise.all([
    Medication.find(filter)
      .sort({ price: 1, name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Medication.countDocuments(filter),
  ]);
  return { medications, total };
}
 
/**
 * Finds medications that match the filter and, when given, the typed name.
 *  1. A partial, case-insensitive match, so "para" finds Paracetamol.
 *  2. If nothing matches, a spelling-tolerant match, so "paracetmol" still finds Paracetamol.
 */
async function findMedications(baseFilter, text, paging) {
  if (!text) {
    return { ...(await queryPage(baseFilter, paging)), matchType: MATCH_TYPE.DIRECT };
  }
 
  const direct = await queryPage({ ...baseFilter, name: containsPattern(text) }, paging);
  if (direct.total > 0) return { ...direct, matchType: MATCH_TYPE.DIRECT };
 
  // Nothing matched as typed. Compare with the names that exist inside the same filter.
  const names = await Medication.distinct('name', baseFilter);
  const similar = findSimilar(text, names);
  if (similar.length === 0) return { medications: [], total: 0, matchType: MATCH_TYPE.NONE };
 
  const fuzzy = await queryPage({ ...baseFilter, name: { $in: similar.map((match) => match.name) } }, paging);
  return { ...fuzzy, matchType: MATCH_TYPE.FUZZY, didYouMean: similar[0].name };
}
 
/* Pairs each medication with its pharmacy */
async function toResults(medications, knownPharmacies = []) {
  const pharmacyById = new Map(knownPharmacies.map((pharmacy) => [String(pharmacy._id), pharmacy]));
 
  const missing = [...new Set(medications.map((m) => String(m.pharmacyId)))].filter((id) => !pharmacyById.has(id));
  if (missing.length > 0) {
    const rows = await Pharmacy.find({ _id: { $in: missing } }).select(PHARMACY_FIELDS).lean();
    rows.forEach((pharmacy) => pharmacyById.set(String(pharmacy._id), pharmacy));
  }
 
  return medications.map((medication) => {
    const pharmacy = pharmacyById.get(String(medication.pharmacyId));
    return {
      medicationId: medication._id,
      name: medication.name,
      description: medication.description,
      price: medication.price,
      stock: medication.stock,
      inStock: medication.stock > 0,
      lowStock: medication.stock > 0 && medication.stock <= LOW_STOCK_THRESHOLD,
      pharmacyId: medication.pharmacyId,
      pharmacy: pharmacy
        ? {
            name: pharmacy.name,
            address: pharmacy.address,
            city: pharmacy.city,
            phone: pharmacy.phone,
            isVerified: pharmacy.isVerified,
          }
        : null,
    };
  });
}
 
const buildResponse = async (found, paging, knownPharmacies) => ({
  results: await toResults(found.medications, knownPharmacies),
  total: found.total,
  matchType: found.matchType,
  didYouMean: found.didYouMean,
  pagination: buildPagination(found.total, paging.page, paging.limit),
});
 
// ---------------------------------------------------------------- endpoints
 
/* GET /v1/search: where can I buy this medication? */
export async function searchMedications({ medication, city, maxPrice, inStockOnly, page, limit }) {
  const paging = { page, limit };
  const filter = {};
 
  if (inStockOnly) filter.stock = { $gt: 0 };
  if (maxPrice !== undefined) filter.price = { $lte: maxPrice };
 
  const pharmacyIds = await resolvePharmacyIds({ city });
  if (pharmacyIds) {
    if (pharmacyIds.length === 0) return buildResponse({ medications: [], total: 0, matchType: MATCH_TYPE.NONE }, paging);
    filter.pharmacyId = { $in: pharmacyIds };
  }
 
  return buildResponse(await findMedications(filter, medication, paging), paging);
}
 
/* GET /v1/search/pharmacies: which pharmacies are in this city? */
export async function searchPharmacies({ city, page, limit }) {
  const filter = pharmacyFilter({ city });
 
  const [pharmacies, total] = await Promise.all([
    Pharmacy.find(filter)
      .sort({ name: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Pharmacy.countDocuments(filter),
  ]);
 
  const results = pharmacies.map((pharmacy) => ({
    pharmacyId: pharmacy._id,
    name: pharmacy.name,
    address: pharmacy.address,
    city: pharmacy.city,
    phone: pharmacy.phone,
    openingHours: pharmacy.openingHours,
    isVerified: pharmacy.isVerified,
  }));
 
  return { results, total, pagination: buildPagination(total, page, limit) };
}
 
/* GET /v1/search/medications: what does this pharmacy sell? */
export async function searchPharmacyMedications({ pharmacyId, medication, inStockOnly, page, limit }) {
  const pharmacy = await Pharmacy.findById(pharmacyId).select(PHARMACY_FIELDS).lean();
  if (!pharmacy) throw new AppError('Pharmacy not found', 404);
 
  const paging = { page, limit };
  const filter = { pharmacyId: pharmacy._id };
  if (inStockOnly) filter.stock = { $gt: 0 };
 
  return buildResponse(await findMedications(filter, medication, paging), paging, [pharmacy]);
}
