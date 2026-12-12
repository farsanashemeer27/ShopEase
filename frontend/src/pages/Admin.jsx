
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './Admin.css'

const API = 'http://localhost:5272/api'

function Admin() {
  const token = localStorage.getItem('token')

  const [activeTab, setActiveTab] = useState('products')
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [transactions, setTransactions] = useState([])
  const [message, setMessage] = useState('')

  const emptyForm = {
    name: '',
    description: '',
    category: 'Electronics',
    price: '',
    stock: '',
    imageUrl: ''
  }

  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)

  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }

  async function loadData() {
    try {
      const [p, u, o, t] = await Promise.all([
        fetch(`${API}/products`),
        fetch(`${API}/users`, { headers }),
        fetch(`${API}/orders`, { headers }),
        fetch(`${API}/reports/transactions`, { headers })
      ])

      if (p.ok) setProducts(await p.json())
      if (u.ok) setUsers(await u.json())
      if (o.ok) setOrders(await o.json())
      if (t.ok) setTransactions(await t.json())
      else setTransactions([])
    } catch {
      setMessage('Unable to load dashboard data.')
    }
  }

  useEffect(() => {
    if (token) loadData()
  }, [])

  function handleFormChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function saveProduct(e) {
    e.preventDefault()

    const productData = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock)
    }

    try {
      const url = editingId
        ? `${API}/products/${editingId}`
        : `${API}/products`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(productData)
      })

      if (!response.ok) {
        alert((await response.text()) || 'Unable to save product.')
        return
      }

      alert(editingId ? 'Product updated!' : 'Product added!')
      setForm(emptyForm)
      setEditingId(null)
      await loadData()
    } catch {
      alert('Server connection failed.')
    }
  }

  function editProduct(product) {
    setForm({
      name: product.name,
      description: product.description || '',
      category: product.category,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl || ''
    })

    setEditingId(product.id)
    setActiveTab('products')
    window.scrollTo(0, 0)
  }

  async function deleteProduct(id) {
    if (!window.confirm('Delete this product?')) return

    const response = await fetch(`${API}/products/${id}`, {
      method: 'DELETE',
      headers
    })

    if (response.ok) {
      alert('Product deleted.')
      await loadData()
    } else {
      alert('Unable to delete product.')
    }
  }

  async function updateStatus(id, status) {
    const response = await fetch(`${API}/orders/${id}/status`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ status })
    })

    if (response.ok) {
      alert('Order status updated.')
      await loadData()
    } else {
      alert('Unable to update order status.')
    }
  }

  if (!token) {
    return (
      <div className="admin-login-message">
        <h2>Please login as Admin.</h2>
        <Link to="/login">Go to Login</Link>
      </div>
    )
  }

  const tabs = ['products', 'users', 'orders', 'transactions']

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <span className="admin-eyebrow">SHOPEASE MANAGEMENT</span>
          <h1>Admin Dashboard</h1>
          <p>Manage your store, customers and orders in one place.</p>
        </div>
        <Link to="/" className="admin-back-link">← Back to Shop</Link>
      </header>

      <section className="admin-stats">
        <div className="admin-stat-card">
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Registered Users</span>
          <strong>{users.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="admin-stat-card">
          <span>Transactions</span>
          <strong>{transactions.length}</strong>
        </div>
      </section>

      <nav className="admin-tabs">
        {tabs.map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? 'admin-tab active' : 'admin-tab'}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {message && <p className="admin-message">{message}</p>}

      {activeTab === 'products' && (
        <section className="admin-panel">
          <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

          <form className="admin-product-form" onSubmit={saveProduct}>
            <input name="name" placeholder="Product name"
              value={form.name} onChange={handleFormChange} required />

            <input name="description" placeholder="Description"
              value={form.description} onChange={handleFormChange} />

            <select name="category" value={form.category}
              onChange={handleFormChange}>
              <option>Electronics</option>
              <option>Fashion</option>
              <option>Home</option>
            </select>

            <input name="price" type="number" min="0.01"
              placeholder="Price" value={form.price}
              onChange={handleFormChange} required />

            <input name="stock" type="number" min="0"
              placeholder="Stock" value={form.stock}
              onChange={handleFormChange} required />

            <input name="imageUrl" placeholder="Image URL"
              value={form.imageUrl} onChange={handleFormChange} />

            <div className="admin-form-actions">
              <button type="submit" className="admin-primary-btn">
                {editingId ? 'Update Product' : 'Add Product'}
              </button>

              {editingId && (
                <button type="button" className="admin-secondary-btn"
                  onClick={() => {
                    setForm(emptyForm)
                    setEditingId(null)
                  }}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <h2 className="admin-section-heading">Product List</h2>
          <div className="admin-list">
            {products.map(product => (
              <div className="admin-product-row" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <p>₹{product.price} <span>•</span> Stock: {product.stock}</p>
                </div>
                <div className="admin-row-actions">
                  <button className="admin-edit-btn"
                    onClick={() => editProduct(product)}>Edit</button>
                  <button className="admin-delete-btn"
                    onClick={() => deleteProduct(product.id)}>Delete</button>
                </div>
              </div>
            ))}
            {products.length === 0 && <p className="admin-empty">No products found.</p>}
          </div>
        </section>
      )}

      {activeTab === 'users' && (
        <section className="admin-panel">
          <h2>Registered Users</h2>
          <div className="admin-list">
            {users.map(user => (
              <div className="admin-user-row" key={user.id}>
                <div className="admin-avatar">
                  {(user.fullName || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="admin-user-info">
                  <strong>{user.fullName}</strong>
                  <p>{user.email} · {user.phone}</p>
                </div>
                <span className="admin-role">{user.role}</span>
              </div>
            ))}
            {users.length === 0 && <p className="admin-empty">No users found.</p>}
          </div>
        </section>
      )}

      {activeTab === 'orders' && (
        <section className="admin-panel">
          <h2>Customer Orders</h2>
          <div className="admin-order-grid">
            {orders.map(order => (
              <div className="admin-order-card" key={order.id}>
                <div className="admin-order-heading">
                  <h3>Order #{order.id}</h3>
                  <span className="admin-role">{order.status}</span>
                </div>
                <p><strong>Customer:</strong> {order.customerName}</p>
                <p><strong>Email:</strong> {order.customerEmail}</p>
                <p><strong>Total:</strong> ₹{order.totalAmount}</p>
                <p><strong>Address:</strong> {order.shippingAddress}</p>

                <label className="admin-field-label">Update Order Status</label>
                <select
                  className="admin-status-select"
                  value={order.status}
                  onChange={e => updateStatus(order.id, e.target.value)}
                >
                  <option value="Placed">Placed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <h4>Order Items</h4>
                {order.items?.map((item, index) => (
                  <p className="admin-order-item" key={index}>
                    {item.productName} × {item.quantity}
                  </p>
                ))}
              </div>
            ))}
            {orders.length === 0 && <p className="admin-empty">No orders found.</p>}
          </div>
        </section>
      )}

      {activeTab === 'transactions' && (
        <section className="admin-panel">
          <h2>Transaction Report</h2>
          <div className="admin-list">
            {transactions.map(transaction => (
              <div className="admin-transaction-row" key={transaction.id}>
                <div>
                  <strong>Transaction #{transaction.id}</strong>
                  <p>Reference: {transaction.transactionReference}</p>
                  <p>Payment: {transaction.paymentMethod}</p>
                </div>
                <div className="admin-transaction-details">
                  <strong>₹{transaction.amount}</strong>
                  <span>{transaction.status}</span>
                </div>
              </div>
            ))}
            {transactions.length === 0 && <p className="admin-empty">No transactions found.</p>}
          </div>
        </section>
      )}
    </main>
  )
}

export default Admin
