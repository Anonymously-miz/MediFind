import { Router } from 'express';
import * as searchController from '../controllers/search.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import {
  validateSearch,
  validateSearchPharmacies,
  validateSearchPharmacyMedications,
} from '../validation/search.validation.js';
 
const router = Router();
 
// Every search route needs a logged-in user (PATIENT, PHARMACY or ADMIN)
router.use(protect);
 
router.get('/', validateSearch, searchController.searchMedications);
router.get('/pharmacies', validateSearchPharmacies, searchController.searchPharmacies);
router.get('/medications', validateSearchPharmacyMedications, searchController.searchPharmacyMedications);
 
export default router;
