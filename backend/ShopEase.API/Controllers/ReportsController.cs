
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopEase.API.Data;

namespace ShopEase.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class ReportsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ReportsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("transactions")]
        public async Task<IActionResult> GetTransactions()
        {
            var transactions = await _context.Transactions
                .Select(t => new
                {
                    t.Id,
                    t.OrderId,
                    t.Amount,
                    t.PaymentMethod,
                    t.TransactionReference,
                    t.Status,
                    t.CreatedAt
                })
                .ToListAsync();

            return Ok(transactions);
        }
    }
}
