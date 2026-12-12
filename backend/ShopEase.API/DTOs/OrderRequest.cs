namespace ShopEase.API.DTOs
{
    public class OrderRequest
    {
        public string ShippingAddress { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public string PaymentMethod { get; set; } = "Cash on Delivery";

        public List<OrderItemRequest> Items { get; set; } = new();
    }

    public class OrderItemRequest
    {
        public int ProductId { get; set; }

        public int Quantity { get; set; }
    }
}