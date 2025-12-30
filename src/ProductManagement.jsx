import React, { useState, useEffect } from 'react';
import { ShoppingCart, ArrowLeft, Edit2, Trash2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/home';
const ORDER_API_BASE_URL = 'http://localhost:8080/api';

export default function ProductManagement() {
  const [activeTab, setActiveTab] = useState('home');
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    customerName: '',
    emailId: ''
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    productName: '',
    productDescription: '',
    productPrice: '',
    productCategory: '',
    productQuantity: '1',
    productDate: '',
    image: null
  });
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProducts();
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      const data = await response.json();
      setProducts(data);
      setError('');
    } catch (err) {
      setError('Failed to fetch products');
      console.error(err);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchProducts();
      return;
    }

    if (searchTerm.length <= 3) {
      setError('Please enter more than 3 characters to search');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_BASE_URL}/products/search?name=${encodeURIComponent(searchTerm)}`
      );

      if (response.ok) {
        const data = await response.json();
        setProducts(data);
        setError('');
      } else {
        const errorText = await response.text();
        setError(errorText || 'No products found');
        setProducts([]);
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Search failed');
      setProducts([]);
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (editingProduct) {
      setEditingProduct((prev) => ({ ...prev, [name]: value }));
    } else {
      setNewProduct((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (editingProduct) {
        setEditingProduct((prev) => ({ ...prev, image: file }));
      } else {
        setNewProduct((prev) => ({ ...prev, image: file }));
      }
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddProduct = async () => {
    if (!newProduct.productName || !newProduct.productPrice || !newProduct.productCategory) {
      setError('Please fill in all required fields (Name, Price, Category)');
      return;
    }

    if (!newProduct.image) {
      setError('Please select an image');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();

    let formattedDate = null;
    if (newProduct.productDate) {
      const [year, month, day] = newProduct.productDate.split('-');
      formattedDate = `${day}-${month}-${year}`;
    }

    const quantity = newProduct.productQuantity ? parseInt(newProduct.productQuantity) : 1;

    const productData = {
      productName: newProduct.productName,
      productDescription: newProduct.productDescription || '',
      productPrice: parseFloat(newProduct.productPrice),
      productCategory: newProduct.productCategory,
      productQuantity: quantity
    };

    if (formattedDate) {
      productData.productDate = formattedDate;
    }

    const productBlob = new Blob([JSON.stringify(productData)], {
      type: 'application/json'
    });

    formData.append('product', productBlob);
    formData.append('image', newProduct.image);

    try {
      const response = await fetch(`${API_BASE_URL}/addProduct`, {
        method: 'POST',
        body: formData
      });

      const responseText = await response.text();

      if (response.ok) {
        setSuccess('Product added successfully!');
        setError('');
        setNewProduct({
          productName: '',
          productDescription: '',
          productPrice: '',
          productCategory: '',
          productQuantity: '1',
          productDate: '',
          image: null
        });
        setImagePreview(null);
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(`Failed to add product: ${responseText}`);
      }
    } catch (err) {
      setError(`Error adding product: ${err.message}`);
      console.error('Error details:', err);
    }
    setLoading(false);
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct.productName || !editingProduct.productPrice) {
      setError('Please fill in required fields');
      return;
    }

    setLoading(true);
    const formData = new FormData();

    let formattedDate = null;
    if (editingProduct.productDate) {
      const [year, month, day] = editingProduct.productDate.split('-');
      formattedDate = `${day}-${month}-${year}`;
    }

    const productData = {
      productId: editingProduct.productId,
      productName: editingProduct.productName,
      productDescription: editingProduct.productDescription,
      productPrice: parseFloat(editingProduct.productPrice),
      productCategory: editingProduct.productCategory,
      productQuantity: parseInt(editingProduct.productQuantity) || 0,
      productDate: formattedDate
    };

    formData.append(
      'product',
      new Blob([JSON.stringify(productData)], { type: 'application/json' })
    );

    if (editingProduct.image && typeof editingProduct.image !== 'string') {
      formData.append('image', editingProduct.image);
    } else {
      const emptyBlob = new Blob([''], { type: 'image/png' });
      formData.append('image', emptyBlob, 'placeholder.png');
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/updateProduct/${editingProduct.productId}`,
        {
          method: 'PUT',
          body: formData
        }
      );

      if (response.ok) {
        setSuccess('Product updated successfully!');
        setError('');
        setEditingProduct(null);
        setImagePreview(null);
        setSelectedProduct(null);
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to update product');
      }
    } catch (err) {
      setError('Error updating product');
      console.error(err);
    }
    setLoading(false);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/deleteProduct/${productId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setSuccess('Product deleted successfully!');
        setError('');
        setSelectedProduct(null);
        setEditingProduct(null);
        fetchProducts();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to delete product');
      }
    } catch (err) {
      setError('Error deleting product');
      console.error(err);
    }
    setLoading(false);
  };

  const viewProductDetails = (product) => {
    setSelectedProduct(product);
    setEditingProduct(null);
  };

  const startEditingProduct = (product) => {
    let formattedDate = '';
    if (product.productDate) {
      try {
        const dateStr = product.productDate.toString();
        if (dateStr.includes('-')) {
          formattedDate = dateStr.split('T')[0];
        } else {
          const date = new Date(product.productDate);
          if (!isNaN(date.getTime())) {
            formattedDate = date.toISOString().split('T')[0];
          }
        }
      } catch (e) {
        console.error('Date parsing error:', e);
        formattedDate = '';
      }
    }

    setEditingProduct({
      ...product,
      productDate: formattedDate,
      image: null
    });
    if (product.productId) {
      setImagePreview(`${API_BASE_URL}/getImage/${product.productId}`);
    }
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const getTotalPrice = () => {
    return cart
      .reduce(
        (total, item) =>
          total + parseFloat(item.productPrice) * item.quantity,
        0
      )
      .toFixed(2);
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${ORDER_API_BASE_URL}/products/orders`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
        setError('');
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setOrders([]);
    }
    setLoading(false);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      setError('Your cart is empty');
      return;
    }
    setShowCheckoutModal(true);
  };

  const handlePlaceOrder = async () => {
    if (!customerInfo.customerName || !customerInfo.emailId) {
      setError('Please fill in all customer details');
      return;
    }

    setLoading(true);

    const orderRequest = {
      CustomerName: customerInfo.customerName,
      EmailId: customerInfo.emailId,
      items: cart.map((item) => ({
        ProductId: item.productId,
        Quantity: item.quantity
      }))
    };

    try {
      const response = await fetch(
        `${ORDER_API_BASE_URL}/products/placeOrder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderRequest)
        }
      );

      if (response.ok) {
        const orderResponse = await response.json();
        setSuccess(
          `Order placed successfully! Order ID: ${orderResponse.orderId}`
        );
        setError('');
        setCart([]);
        setCustomerInfo({ customerName: '', emailId: '' });
        setShowCheckoutModal(false);
        setTimeout(() => setSuccess(''), 5000);
      } else {
        setError('Failed to place order');
      }
    } catch (err) {
      setError(`Error placing order: ${err.message}`);
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <button
                onClick={() => {
                  setActiveTab('home');
                  setSelectedProduct(null);
                  setEditingProduct(null);
                }}
                className={`text-sm font-medium ${
                  activeTab === 'home'
                    ? 'text-gray-900 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                } pb-1`}
              >
                Home
              </button>
              <button
                onClick={() => {
                  setActiveTab('addProduct');
                  setSelectedProduct(null);
                  setEditingProduct(null);
                }}
                className={`text-sm font-medium ${
                  activeTab === 'addProduct'
                    ? 'text-gray-900 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                } pb-1`}
              >
                Add Product
              </button>
              <button
                onClick={() => {
                  setActiveTab('orders');
                  setSelectedProduct(null);
                  setEditingProduct(null);
                }}
                className={`text-sm font-medium ${
                  activeTab === 'orders'
                    ? 'text-gray-900 border-b-2 border-indigo-600'
                    : 'text-gray-600 hover:text-gray-900'
                } pb-1`}
              >
                Orders
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  setActiveTab('cart');
                  setSelectedProduct(null);
                  setEditingProduct(null);
                }}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 relative"
              >
                <ShoppingCart size={20} />
                <span className="text-sm font-medium">Cart</span>
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {cart.length}
                  </span>
                )}
              </button>

              {activeTab === 'home' &&
                !selectedProduct &&
                !editingProduct && (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Type to search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      onClick={handleSearch}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
                    >
                      Search
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        {activeTab === 'home' && (
          <div>
            {!selectedProduct && !editingProduct ? (
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-6">
                  Products
                </h1>
                {loading ? (
                  <div className="text-center py-12">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product, index) => (
                      <div
                        key={product.productId || index}
                        onClick={() => viewProductDetails(product)}
                        className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden cursor-pointer"
                      >
                        <div className="h-48 bg-gray-200 flex items-center justify-center">
                          <img
                            src={`${API_BASE_URL}/getImage/${product.productId}`}
                            alt={product.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-lg text-gray-900 mb-1 truncate">
                            {product.productName}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                            {product.productDescription}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="text-indigo-600 font-bold text-xl">
                              ${product.productPrice}
                            </span>
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              {product.productCategory}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : editingProduct ? (
              <div className="max-w-2xl mx-auto">
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    setImagePreview(null);
                    setSelectedProduct(null);
                  }}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                >
                  <ArrowLeft size={20} />
                  Back
                </button>

                <h1 className="text-3xl font-bold text-gray-900 mb-6">
                  Edit Product
                </h1>
                <div className="bg-white rounded-lg shadow p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      name="productName"
                      value={editingProduct.productName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="productDescription"
                      value={editingProduct.productDescription}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price *
                      </label>
                      <input
                        type="number"
                        name="productPrice"
                        value={editingProduct.productPrice}
                        onChange={handleInputChange}
                        step="0.01"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category *
                      </label>
                      <input
                        type="text"
                        name="productCategory"
                        value={editingProduct.productCategory}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        name="productQuantity"
                        value={editingProduct.productQuantity}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date
                      </label>
                      <input
                        type="date"
                        name="productDate"
                        value={editingProduct.productDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Image (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    />
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="mt-4 w-full h-48 object-cover rounded-md"
                      />
                    )}
                  </div>
                  <div className="flex gap-4">
                    <button
                      onClick={handleUpdateProduct}
                      disabled={loading}
                      className="flex-1 bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700"
                    >
                      {loading ? 'Updating...' : 'Update'}
                    </button>
                    <button
                      onClick={() => {
                        setEditingProduct(null);
                        setImagePreview(null);
                        setSelectedProduct(null);
                      }}
                      className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-md hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                >
                  <ArrowLeft size={20} />
                  Back
                </button>

                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="h-96 bg-gray-200 flex items-center justify-center">
                      <img
                        src={`${API_BASE_URL}/getImage/${selectedProduct.productId}`}
                        alt={selectedProduct.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 flex flex-col">
                      <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        {selectedProduct.productName}
                      </h1>
                      <div className="mb-4">
                        <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                          {selectedProduct.productCategory}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-6">
                        {selectedProduct.productDescription}
                      </p>
                      <div className="mb-6">
                        <div className="text-4xl font-bold text-indigo-600 mb-2">
                          ${selectedProduct.productPrice}
                        </div>
                        <div className="text-sm text-gray-600">
                          Stock: {selectedProduct.productQuantity}
                        </div>
                      </div>
                      <div className="mt-auto space-y-3">
                        <button
                          onClick={() => addToCart(selectedProduct)}
                          className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700"
                        >
                          Add to Cart
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => startEditingProduct(selectedProduct)}
                            className="flex items-center justify-center gap-2 bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600"
                          >
                            <Edit2 size={18} />
                            Update
                          </button>
                          <button
                            onClick={() =>
                              handleDeleteProduct(selectedProduct.productId)
                            }
                            className="flex items-center justify-center gap-2 bg-red-500 text-white py-2 rounded-md hover:bg-red-600"
                          >
                            <Trash2 size={18} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'addProduct' && (
          <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              Add Product
            </h1>
            <div className="bg-white rounded-lg shadow p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  name="productName"
                  value={newProduct.productName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="productDescription"
                  value={newProduct.productDescription}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price *
                  </label>
                  <input
                    type="number"
                    name="productPrice"
                    value={newProduct.productPrice}
                    onChange={handleInputChange}
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    name="productCategory"
                    value={newProduct.productCategory}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    name="productQuantity"
                    value={newProduct.productQuantity}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    name="productDate"
                    value={newProduct.productDate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Image *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mt-4 w-full h-48 object-cover rounded-md"
                  />
                )}
              </div>
              <button
                onClick={handleAddProduct}
                disabled={loading}
                className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add Product'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Orders</h1>
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : orders.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500 text-lg">No orders yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order, index) => (
  <div
    key={order.OrderId || index}
    className="bg-white rounded-lg shadow p-6"
  >
    <div className="flex justify-between items-start mb-4">
      <div>
        <h3 className="text-xl font-bold text-gray-900">
          Order #{order.OrderId}
        </h3>
        <p className="text-sm text-gray-600">
          Customer: {order.CostumerName}
        </p>
        <p className="text-sm text-gray-600">
          Email: {order.EmailId}
        </p>
        <p className="text-sm text-gray-600">
          Date: {order.Date}
        </p>
      </div>
      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
        {order.Status}
      </span>
    </div>

    <div className="border-t pt-4">
      <h4 className="font-semibold mb-2">Items:</h4>
      <div className="space-y-2">
        {order.OrderItemResponse &&
          order.OrderItemResponse.map((item, idx) => (
            <div
              key={`${order.OrderId}-${item.ProductName}-${idx}`}
              className="flex justify-between text-sm"
            >
              <span>
                {item.ProductName} x {item.Quantity}
              </span>
              <span className="font-semibold">
                ${item.TotalPrice}
              </span>
            </div>
          ))}
      </div>
      <div className="border-t mt-4 pt-4 flex justify-between font-bold">
        <span>Total:</span>
        <span className="text-indigo-600">
          $
          {order.OrderItemResponse
            ?.reduce(
              (sum, item) => sum + parseFloat(item.TotalPrice || 0),
              0
            )
            .toFixed(2)}
        </span>
      </div>
    </div>
  </div>
))}

              </div>
            )}
          </div>
        )}

        {activeTab === 'cart' && (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Cart</h1>
            {cart.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500 text-lg">Your cart is empty</p>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow">
                <div className="divide-y">
                  {cart.map((item, index) => (
                    <div
                      key={item.productId || index}
                      className="p-4 flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-20 h-20 bg-gray-200 rounded">
                          <img
                            src={`${API_BASE_URL}/getImage/${item.productId}`}
                            alt={item.productName}
                            className="w-full h-full object-cover rounded"
                          />
                        </div>
                        <div>
                          <h3 className="font-semibold">{item.productName}</h3>
                          <p className="text-sm text-gray-600">
                            ${item.productPrice}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.quantity - 1
                              )
                            }
                            className="px-3 py-1 bg-gray-200 rounded"
                          >
                            -
                          </button>
                          <span className="w-12 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.productId,
                                item.quantity + 1
                              )
                            }
                            className="px-3 py-1 bg-gray-200 rounded"
                          >
                            +
                          </button>
                        </div>
                        <div className="w-24 text-right font-semibold">
                          $
                          {(
                            item.productPrice * item.quantity
                          ).toFixed(2)}
                        </div>
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 bg-gray-50 border-t">
                  <div className="flex justify-between mb-4">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-indigo-600">
                      ${getTotalPrice()}
                    </span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700"
                  >
                    Checkout
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-2xl font-bold mb-4">Checkout</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={customerInfo.customerName}
                  onChange={(e) =>
                    setCustomerInfo((prev) => ({
                      ...prev,
                      customerName: e.target.value
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={customerInfo.emailId}
                  onChange={(e) =>
                    setCustomerInfo((prev) => ({
                      ...prev,
                      emailId: e.target.value
                    }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Items total:</span>
                <span className="text-sm font-semibold text-indigo-600">
                  ${getTotalPrice()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Placing...' : 'Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
