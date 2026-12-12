import { useParams, Link } from 'react-router-dom'

function ProductDetails({ products, addToCart }) {
  const { id } = useParams()

  // Find the selected product using its ID
  const product = products.find(
    (item) => item.id === Number(id)
  )

  // Handle invalid product IDs
  if (!product) {
    return (
      <div className="product-details">
        <h2>Product not found</h2>
        <Link to="/">Back to Products</Link>
      </div>
    )
  }

  return (
    <div className="product-details">
      <Link to="/">← Back to Products</Link>

      <div className="details-content">
        <div className="details-image">
          {product.image}
        </div>

        <div className="details-info">
          <h1>{product.name}</h1>

          <p>Category: {product.category}</p>

          <h2>₹{product.price}</h2>

          <p>{product.description}</p>

          <button onClick={() => addToCart(product)}>
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductDetails