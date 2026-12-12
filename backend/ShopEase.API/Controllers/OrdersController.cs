
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using ShopEase.API.Data;
using ShopEase.API.DTOs;
using ShopEase.API.Models;

namespace ShopEase.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        // Customer: Place order
        [HttpPost]
        public async Task<IActionResult> CreateOrder(OrderRequest request)
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            if (request.Items == null || !request.Items.Any())
                return BadRequest("Cart is empty.");

            if (string.IsNullOrWhiteSpace(request.ShippingAddress) ||
                string.IsNullOrWhiteSpace(request.Phone))
                return BadRequest("Delivery details are required.");

            var orderItems = new List<OrderItem>();
            decimal total = 0;

            foreach (var item in request.Items)
            {
                if (item.Quantity <= 0)
                    return BadRequest("Invalid quantity.");

                var product = await _context.Products
                    .FirstOrDefaultAsync(p =>
                        p.Id == item.ProductId && p.IsActive);

                if (product == null)
                    return BadRequest("Product not found.");

                if (product.Stock < item.Quantity)
                    return BadRequest($"Insufficient stock for {product.Name}.");

                total += product.Price * item.Quantity;

                orderItems.Add(new OrderItem
                {
                    ProductId = product.Id,
                    Quantity = item.Quantity,
                    UnitPrice = product.Price
                });

                product.Stock -= item.Quantity;
            }

            var order = new Order
            {
                UserId = userId,
                OrderDate = DateTime.UtcNow,
                TotalAmount = total,
                Status = "Placed",
                PaymentMethod = request.PaymentMethod,
                PaymentStatus = "Pending",
                ShippingAddress = request.ShippingAddress,
                Phone = request.Phone,
                OrderItems = orderItems
            };

            _context.Orders.Add(order);

            _context.Transactions.Add(new Transaction
            {
                Order = order,
                Amount = total,
                PaymentMethod = request.PaymentMethod,
                TransactionReference = Guid.NewGuid().ToString(),
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Order placed successfully.",
                orderId = order.Id,
                totalAmount = total
            });
        }

        // Customer: View own orders
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdValue, out int userId))
                return Unauthorized();

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.TotalAmount,
                    o.Status,
                    o.PaymentMethod,
                    o.PaymentStatus,
                    o.ShippingAddress,
                    o.Phone,

                    Items = o.OrderItems.Select(i => new
                    {
                        i.ProductId,
                        ProductName = i.Product.Name,
                        i.Quantity,
                        i.UnitPrice
                    })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // Admin: View all orders
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _context.Orders
                .Select(o => new
                {
                    o.Id,
                    o.OrderDate,
                    o.TotalAmount,
                    o.Status,
                    o.PaymentMethod,
                    o.PaymentStatus,
                    o.ShippingAddress,
                    o.Phone,
                    CustomerName = o.User.FullName,
                    CustomerEmail = o.User.Email,

                    Items = o.OrderItems.Select(i => new
                    {
                        i.ProductId,
                        ProductName = i.Product.Name,
                        i.Quantity,
                        i.UnitPrice
                    })
                })
                .ToListAsync();

            return Ok(orders);
        }

        // Admin: Update order status
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(
            int id, OrderStatusRequest request)
        {
            var order = await _context.Orders.FindAsync(id);

            if (order == null)
                return NotFound("Order not found.");

            var allowedStatuses = new[]
            {
                "Placed",
                "Shipped",
                "Delivered",
                "Cancelled"
            };

            if (!allowedStatuses.Contains(request.Status))
                return BadRequest("Invalid order status.");

            order.Status = request.Status;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Order status updated successfully."
            });
        }
    }
}
