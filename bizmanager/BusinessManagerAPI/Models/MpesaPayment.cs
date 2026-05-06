namespace BusinessManagerAPI.Models;

public class MpesaPayment
{
    public int Id { get; set; }
    public string Phone { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Time { get; set; } = string.Empty;
    public bool Matched { get; set; }
    public int? SaleId { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class StkPushRequest
{
    public string Phone { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Ref { get; set; } = string.Empty;
}

public class MatchPaymentRequest
{
    public int PaymentId { get; set; }
    public int? SaleId { get; set; }
}
