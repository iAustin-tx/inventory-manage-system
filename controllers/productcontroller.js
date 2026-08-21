const Product = require('../models/products');
const sendEmail = require('../middleware/emailsender');
//create a product
exports.createProduct = async (req, res) => {
    try {
const { name, size, description, price, quantity, color } = req.body;

 if (!name || !size || !description || price === undefined || quantity === undefined) {
 return res.status(400).json({   message: 'Please provide name, size, description, price, and quantity' });
        }

const product = new Product({ name, size, description, price, quantity, color });

 await product.save();
// Generate a six-digit OTP for the product notification.
const otp = Math.floor(100000 + Math.random() * 900000);
// send email notification to the admin that a new product has been created
const subject = 'New Product Created';
const text = `A new product has been created. Here is your OTP: ${otp}\n\nName: ${name}\nSize: ${size}\nDescription: ${description}\nPrice: ${price}`;

await sendEmail('adeboyeseun200@gmail.com', subject, text);


res.status(201).json({ message: 'Product created successfully', product });
 } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Error creating product', error: error.message });
    }
};

//create a product with image upload
exports.createProductWithImage = async (req, res) => {
  try {
    const requiredFields = ['name', 'size', 'description', 'price', 'quantity'];
    const missingFields = requiredFields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || value === '';
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: 'Please provide all required fields',
        missingFields
      });
    }

    if (!req.file) {
        return res.status(400).json({ message: 'Please upload an image' });
    }

    const { name, size, image, description, price, quantity, color } = req.body;
    const product = new Product({
      name,
      size,
      description,
      price,
      quantity,
      color,
      image: req.file.path //save the image path to the database
    });

    await product.save();
    res.status(201).json({ message: 'Product created successfully', product });
  } catch (error) {
    res.status(500).json({ message: 'Error creating product', error: error.message });
  }
};


//update a product
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params; //where id is the product id to be updated
        const { name, size, description, price, quantity, color } = req.body;

        const product = await Product.findByIdAndUpdate(id, { name, size, description, price, quantity, color }, { new: true });
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.status(200).json({ message: 'Product updated successfully', product });
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error: error.message });
    }
};


exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ message: 'Product retrieved successfully', product });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving product', error: error.message });
  }
};


exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json({ message: 'Products retrieved successfully', products });
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving products', error: error.message });
    }
}
