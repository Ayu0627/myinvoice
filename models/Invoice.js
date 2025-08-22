// models/Invoice.js
const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: String,
  qty: Number,
  rate: Number,
});

const InvoiceSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  products: [ProductSchema],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Invoice', InvoiceSchema);