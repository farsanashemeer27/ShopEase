
import { useState, useEffect } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import ProductDetails from './components/ProductDetails'
import Login from './components/Login'
import Register from './components/Register'
import Checkout from './components/Checkout'
import Admin from './pages/Admin'
import MyOrders from './pages/MyOrders'



function App() {
  const [currentUser, setCurrentUser] = useState(
    () => JSON.parse(localStorage.getItem('user') || 'null')
  )

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  fetch("http://localhost:5272/api/products")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to load products");
      }
      return response.json();
    })
    .then((data) => setProducts(data))
    .catch((error) => console.error(error))
    .finally(() => setLoading(false));
}, []);
useEffect(() => {
  const updateUser = () => {
    setCurrentUser(JSON.parse(localStorage.getItem('user') || 'null'))
  }

  window.addEventListener('authChanged', updateUser)

  return () => window.removeEventListener('authChanged', updateUser)
}, [])
  const [cart, setCart] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  // Add a product to the cart
  function addToCart(product) {
    setCart((currentCart) => {
      const existingProduct = currentCart.find(
        (item) => item.id === product.id
      )

      if (existingProduct) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...currentCart, { ...product, quantity: 1 }]
    })
  }

  // Calculate total cart items
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Calculate total cart price
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  // Update product quantity
  function updateQuantity(id, change) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  // Remove product from cart
  function removeFromCart(id) {
    setCart((currentCart) =>
      currentCart.filter((item) => item.id !== id)
    )
  }

  // Filter products based on search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory
  })

  return (
    <BrowserRouter>
      <Routes>

        {/* Homepage Route */}
        <Route
          path="/"
          element={
            <div className="app">

              {/* Navigation bar */}
              <nav className="navbar">
                <h2 className="logo">
                  ShopEase<span>.</span>
                </h2>

               <div className="nav-links">
  <a href="#home">Home</a>
  <a href="#products">Products</a>
  <a href="#categories">Categories</a>

  {localStorage.getItem('token') ? (
    <>
      <Link to="/my-orders">My Orders</Link>

      <button onClick={() => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  setCurrentUser(null)
  window.dispatchEvent(new Event('authChanged'))
  }}>
      Logout
       </button>
    </>
  ) : (
    <>
      <Link to="/login">Login</Link>
      <Link to="/register">Register</Link>
    </>
  )}

  {currentUser?.role === 'Admin' && (
  <Link to="/admin">Admin Dashboard</Link>
)}
</div>

                <a href="#cart" className="cart">
                  🛒 Cart ({cartCount})
                </a>
              </nav>

              {/* Hero section */}
              <section className="hero" id="home">
                <div className="hero-content">
                  <p className="tagline">WELCOME TO SHOPEASE</p>

                  <h1>
                    Everything You Need,
                    <br />
                    All in One Place.
                  </h1>

                  <p>
                    Discover amazing products at affordable prices.
                    Start shopping today!
                  </p>

                  <a href="#products" className="shop-button">
                    Shop Now →
                  </a>
                </div>

                <div className="hero-image">
                  🛍️
                </div>
              </section>

              {/* Categories */}
              <section className="categories" id="categories">
                <h2>Shop by Category</h2>

                <div className="category-list">
                  {['All', 'Electronics', 'Fashion', 'Home'].map((item) => (
                    <button
                      key={item}
                      className={category === item ? 'active' : ''}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </section>

              {/* Products */}
              <section className="products-section" id="products">
                <div className="section-heading">
                  <div>
                    <h2>Featured Products</h2>
                    <p>Explore our latest collection</p>
                  </div>

                  <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="product-grid">
                  {loading && <p>Loading products...</p>}
                  {filteredProducts.map((product) => (
                    <div className="product-card" key={product.id}>
                      <div className="product-image">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name}
                               onError={(e) => {
                                 e.target.style.display = 'none';
                                 
                               }} />
                        ) : (
                          "🛍️"
                      )}

                        
                      </div>

                      <div className="product-info">
                        <p className="product-category">
                          {product.category}
                        </p>

                        <h3>{product.name}</h3>

                        <p className="description">
                          {product.description}
                        </p>

                        <div className="product-bottom">
                          <strong>
                            ₹{product.price.toLocaleString('en-IN')}
                          </strong>

                          <button onClick={() => addToCart(product)}>
                            Add to Cart
                          </button>
                        </div>

                        {/* Product Details Link */}
                        <Link
                          to={`/product/${product.id}`}
                          className="details-link"
                        >
                          View Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredProducts.length === 0 && (
                  <p className="no-products">
                    No products found.
                  </p>
                )}
              </section>

              {/* Shopping Cart */}
              <section className="cart-section" id="cart">
                <h2>Your Shopping Cart</h2>

                {cart.length === 0 ? (
                  <p>Your cart is empty. Start shopping!</p>
                ) : (
                  <>
                    {cart.map((item) => (
                      <div className="cart-item" key={item.id}>
                        <div>
                          <h3>
                            {item.name}
                          </h3>

                          <p>
                            ₹{item.price.toLocaleString('en-IN')} each
                          </p>
                        </div>

                        <div className="quantity-controls">
                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                          >
                            -
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                          >
                            +
                          </button>
                        </div>

                        <strong>
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </strong>

                        <button
                          className="remove-button"
                          onClick={() => removeFromCart(item.id)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                    <h3 className="cart-total">
                      Total: ₹{cartTotal.toLocaleString('en-IN')}
                    </h3>
                    <Link
  to={localStorage.getItem('token') ? "/checkout" : "/login"}
  className="checkout-link"
>
  {localStorage.getItem('token')
    ? "Proceed to Checkout"
    : "Login to Place Order"}
</Link>
                  </>
                )}
              </section>

              {/* Footer */}
              <footer>
                <h2>ShopEase.</h2>
                <p>Your everyday shopping destination.</p>
                <p>© 2026 ShopEase. All rights reserved.</p>
              </footer>

            </div>
          }
        />

        {/* Product Details Route */}
        <Route
          path="/product/:id"
          element={
            <ProductDetails
              products={products}
              addToCart={addToCart}
            />
          }
        />
        {/* Login Route */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/checkout" element={<Checkout cart={cart} cartTotal={cartTotal} />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/my-orders" element={<MyOrders />} />
  

      </Routes>
    </BrowserRouter>
  )
}

export default App
