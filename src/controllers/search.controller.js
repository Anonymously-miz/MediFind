import * as searchService from '../services/search.service.js';
import { sendSuccess } from '../utils/response.js';
 
//here are the search controllers
export const searchMedications = async (req, res) => {
  const { results, total, matchType, didYouMean, pagination } = await searchService.searchMedications(req.validatedQuery);
  return sendSuccess(res, { data: { results, total, matchType, didYouMean }, pagination });
};
 
export const searchPharmacies = async (req, res) => {
  const { results, total, pagination } = await searchService.searchPharmacies(req.validatedQuery);
  return sendSuccess(res, { data: { results, total }, pagination });
};
 
export const searchPharmacyMedications = async (req, res) => {
  const { results, total, matchType, didYouMean, pagination } = await searchService.searchPharmacyMedications(req.validatedQuery);
  return sendSuccess(res, { data: { results, total, matchType, didYouMean }, pagination });
};
