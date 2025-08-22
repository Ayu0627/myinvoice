// src/pages/AddProduct.tsx
import React, { useState } from 'react';
import axios from 'axios';

const AddProduct = () => {
  const [products, setProducts] = useState([{ name: '', qty: 0, rate: 0 }]);

  const handleAddProduct = () => {
    setProducts([...products, { name: '', qty: 0, rate: 0 }]);
  };

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const newProducts = [...products];
    newProducts[index] = { ...newProducts[index], [e.target.name]: e.target.value };
    setProducts(newProducts);
  };

  const handleGenerateInvoice = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please log in first.');
        return;
    }
    try {
        // Step 1: Save the invoice data to the backend
        const saveRes = await axios.post(
            'http://localhost:5000/api/invoices',
            { products },
            { headers: { 'x-auth-token': token } }
        );
        const invoiceId = saveRes.data._id;
        console.log(`Invoice saved with ID: ${invoiceId}`);

        // Step 2: Request the generated PDF from the backend
        const pdfRes = await axios.get(`http://localhost:5000/api/invoices/${invoiceId}/pdf`, {
            responseType: 'blob', // Crucial for downloading files
            headers: { 'x-auth-token': token }
        });

        // Step 3: Create a link and trigger the download
        const url = window.URL.createObjectURL(new Blob([pdfRes.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `invoice-${invoiceId}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error('Invoice generation failed:', error);
        alert('Invoice generation failed. Please try again.');
    }
};
    

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Add Products</h2>
      {products.map((product, index) => (
        <div key={index} className="flex gap-2 mb-2">
          <input
            name="name"
            placeholder="Product Name"
            value={product.name}
            onChange={(e) => handleChange(index, e)}
          />
          <input
            name="qty"
            type="number"
            placeholder="Quantity"
            value={product.qty}
            onChange={(e) => handleChange(index, e)}
          />
          <input
            name="rate"
            type="number"
            placeholder="Rate"
            value={product.rate}
            onChange={(e) => handleChange(index, e)}
          />
        </div>
      ))}
      <button onClick={handleAddProduct} className="bg-green-500 text-white p-2 rounded mr-2">
        Add Another Product
      </button>
      <button onClick={handleGenerateInvoice} className="bg-blue-500 text-white p-2 rounded">
        Generate PDF Invoice
      </button>
    </div>
  );
};

export default AddProduct;