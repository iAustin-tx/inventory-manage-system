const express = require('express');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router(); //

//import the product controller
const productController = require('../controllers/productcontroller');

//define the routes
router.post('/createproduct', protect, productController.createProduct);
router.post('/createproductwithimage',
  protect,
  upload.single('image'),
  productController.createProductWithImage
);

router.put('/updateproduct/:id', protect, productController.updateProduct);
router.get('/getproductbyid/:id', protect, productController.getProductById);
router.get('/getallproducts', protect, productController.getAllProducts);

//export the router to be used in other files
module.exports = router;
