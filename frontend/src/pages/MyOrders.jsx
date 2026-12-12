
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './MyOrders.css'

const API = 'http://localhost:5272/api'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchOrders() {
      try {
        const token = localStorage.getItem('token')

        const response = await fetch(`${API}/orders/my-orders`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        if (!response.ok) {
          throw new Error('Unable to load your orders.')
        }

        const data = await response.json()
        setOrders(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  if (loading) {
    return <div className="my-orders-page"><p>Loading your orders...</p></div>
  }

  if (error) {
    return <div className="my-orders-page"><p>{error}</p></div>
  }

  return (
    <main className="my-orders-page">
      <div className="my-orders-header">
        <div>
          <span className="orders-eyebrow">YOUR ACCOUNT</span>
          <h1>My Orders</h1>
          <p>View your purchases and track their status.</p>
        </div>
        <Link to="/" className="orders-back-link">← Continue Shopping</Link>
      </div>

      {orders.length === 0 ? (
        <div className="no-orders">
          <h2>No orders yet!</h2>
          <p>Your placed orders will appear here.</p>
          <Link to="/">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <article className="customer-order-card" key={order.id}>
              <div className="customer-order-heading">
                <div>
                  <h2>Order #{order.id}</h2>
                  <p>
                    {order.orderDate
                      ? new Date(order.orderDate).toLocaleDateString()
                      : ''}
                  </p>
                </div>
                <span className={`order-status ${String(order.status || '').toLowerCase()}`}>
                  {order.status}
                </span>
              </div>

              <div className="customer-order-items">
                <h3>Items</h3>
                {order.items?.map((item, index) => (
                  <div className="customer-order-item" key={index}>
                    <span>{item.productName} × {item.quantity}</span>
                    <strong>₹{item.unitPrice * item.quantity}</strong>
                  </div>
                ))}
              </div>

              <div className="customer-order-footer">
                <div>
                  <p>Payment: {order.paymentMethod}</p>
                  <p>Payment Status: {order.paymentStatus}</p>
                  <p>Delivery Address: {order.shippingAddress}</p>
                </div>
                <div className="customer-order-total">
                  <span>Total Amount</span>
                  <strong>₹{order.totalAmount}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}

export default MyOrders
