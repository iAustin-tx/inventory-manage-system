const express = require('express');
const rateLimit = require('express-rate-limit');
const app = express();
const dotenv = require('dotenv');

const productRoute = require('./Routes/productroutes');
const userRoute = require('./Routes/userroutes');
const connectDB = require('./Config/databaseconfig');

dotenv.config();

app.use(express.json());

// Apply one shared limit to every endpoint. Clients receive HTTP 429 when exceeded.
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many requests. Please try again later.' }
}));

app.use('/products', productRoute);
app.use('/users', userRoute);

connectDB();

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});
