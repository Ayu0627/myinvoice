// routes/invoiceRoutes.js
const express = require('express');
const puppeteer = require('puppeteer');
const Invoice = require('../models/Invoice');
const auth = require('../middleware/authMiddleware'); // Import your authentication middleware

const router = express.Router();

// Create Invoice
router.post('/', auth, async (req, res) => {
  try {
    const newInvoice = new Invoice({
      user: req.user.id,
      products: req.body.products,
    });
    const savedInvoice = await newInvoice.save();
    res.status(201).json(savedInvoice);
  } catch (error) {
    console.error('Error saving invoice:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Generate PDF
// Note the addition of 'auth' middleware to protect this route.
router.get('/:id/pdf', auth, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    // Verify the invoice exists and belongs to the authenticated user
    if (!invoice || invoice.user.toString() !== req.user.id) {
      return res.status(404).json({ message: 'Invoice not found or unauthorized' });
    }

    const productsHtml = invoice.products.map(p => `
      <tr>
        <td>${p.name}</td>
        <td>${p.qty}</td>
        <td>${p.rate}</td>
        <td>${p.qty * p.rate}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <h1>Invoice</h1>
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Rate</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${productsHtml}
        </tbody>
      </table>
    `;

    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=invoice.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;