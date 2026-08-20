const express = require('express');
//import authentication middleware
const { protect } = require('../middleware/auth');

//import authorization middleware
const { authorize } = require('../middleware/roles');

const router = express.Router(); //

//import the product controller
const productController = require('../controllers/productcontroller');

//define the routes
router.post('/createproduct', protect, authorize('superadmin'), productController.createProduct);

router.put('/updateproduct/:id', protect, authorize('superadmin'), productController.updateProduct);
router.get('/getproductbyid/:id', protect, productController.getProductById);
router.get('/getallproducts', protect, productController.getAllProducts);

//export the router to be used in other files
module.exports = router;
