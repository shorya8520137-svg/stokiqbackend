const express = require('express');
const router = express.Router();
const dispatchController = require('../controllers/dispatchController');

// POST /api/dispatch - Create new dispatch
router.post('/', dispatchController.createDispatch);

// POST /api/dispatch/create - Create new dispatch (frontend form alias)
router.post('/create', dispatchController.createDispatch);

// GET /api/dispatch - Get all dispatches with filters
// Example: /api/dispatch?warehouse=GGM_WH&status=Pending&dateFrom=2025-01-01&dateTo=2025-12-31&search=product&page=1&limit=50
router.get('/', dispatchController.getDispatches);

// PUT /api/dispatch/:id/status - Update dispatch status
router.put('/:id/status', dispatchController.updateDispatchStatus);

// GET /api/dispatch/warehouses - Get warehouse list for dropdown
router.get('/warehouses', dispatchController.getWarehouses);

// GET /api/dispatch/logistics - Get logistics list for dropdown
router.get('/logistics', dispatchController.getLogistics);

// GET /api/dispatch/processed-persons - Get processed persons list for dropdown
router.get('/processed-persons', dispatchController.getProcessedPersons);

// GET /api/dispatch/payment-modes - Get payment modes list for dropdown
router.get('/payment-modes', dispatchController.getPaymentModes);

// GET /api/dispatch/search-products - Search products for dispatch
// Example: /api/dispatch/search-products?query=samsung
router.get('/search-products', dispatchController.searchProducts);

// GET /api/dispatch/check-inventory - Check inventory availability
// Example: /api/dispatch/check-inventory?warehouse=GGM_WH&barcode=ABC123&qty=2
router.get('/check-inventory', dispatchController.checkInventory);

// GET /api/dispatch/suggestions/products - Get product suggestions for dispatch (legacy support)
// Example: /api/dispatch/suggestions/products?search=samsung&warehouse=GGM_WH
router.get('/suggestions/products', dispatchController.getProductSuggestions);

module.exports = router;
