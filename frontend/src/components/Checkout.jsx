
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Checkout({ cart, cartTotal }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  async function handleCheckout(e) {
    e.preventDefault()

    if (cart.length === 0) {
      alert('Your cart is empty!')
      return
    }

    const token = localStorage.getItem('token')

    if (!token) {
      alert('Please login before placing an order.')
      navigate('/login')
      return
    }

    try {
      setLoading(true)

      const response = await fetch('http://localhost:5272/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          shippingAddress: address,
          phone,
          paymentMethod,
          items: cart.map(item => ({
            productId: item.id,
            quantity: item.quantity
          }))
        })
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.message || 'Unable to place order.')
        return
      }

      alert(`Order placed successfully! Order ID: ${data.orderId}`)
      navigate('/')
      window.location.reload()

    } catch (error) {
      console.error(error)
      alert('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      {cart.length === 0 ? (
        <div>
          <h2>Your cart is empty!</h2>
          <Link to="/">Continue Shopping</Link>
        </div>
      ) : (
        <div className="checkout-content">
          <form className="checkout-form" onSubmit={handleCheckout}>
            <h2>Delivery Details</h2>

            <label>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
            />

            <label>Delivery Address</label>
            <textarea
              value={address}
              onChange={e => setAddress(e.target.value)}
              required
            />

            <h2>Payment Method</h2>

            <select
              value={paymentMethod}
              onChange={e => setPaymentMethod(e.target.value)}
            >
              <option>Cash on Delivery</option>
              <option>UPI (Demo)</option>
            </select>

            <button type="submit" disabled={loading}>
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </form>

          <div className="checkout-summary">
            <h2>Order Summary</h2>

            {cart.map(item => (
              <p key={item.id}>
                {item.name} × {item.quantity}
                <span> ₹{item.price * item.quantity}</span>
              </p>
            ))}

            <h3>Total: ₹{cartTotal}</h3>
          </div>
        </div>
      )}

      <Link to="/">← Back to Shopping</Link>
    </div>
  )
}

export default Checkout
