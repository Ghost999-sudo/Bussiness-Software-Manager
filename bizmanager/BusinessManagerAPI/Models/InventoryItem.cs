namespace BusinessManagerAPI.Models;

public class InventoryItem
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public int Qty { get; set; }
    public int MaxQty { get; set; }
    public decimal Price { get; set; }
    public decimal BuyPrice { get; set; }
    public string Supplier { get; set; } = string.Empty;
}
