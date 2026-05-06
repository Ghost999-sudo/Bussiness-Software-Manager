namespace BusinessManagerAPI.Models;

public class SaleRecord
{
    public int Id { get; set; }
    public int? ProductId { get; set; }
    public string Product { get; set; } = string.Empty;
    public int Qty { get; set; }
    public decimal Total { get; set; }
    public string Method { get; set; } = "Cash";
    public string Time { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class RecordSaleRequest
{
    public int? ProductId { get; set; }
    public string? Product { get; set; }
    public int Qty { get; set; }
    public decimal Total { get; set; }
    public decimal? TotalAmount { get; set; }
    public string Method { get; set; } = "Cash";
    public DateTime? SavedAt { get; set; }
}

public class SyncSalesRequest
{
    public List<RecordSaleRequest> Sales { get; set; } = [];
}
