using BusinessManagerAPI.Models;

namespace BusinessManagerAPI.Services;

public class BusinessDataStore
{
    private readonly object _syncRoot = new();
    private readonly List<InventoryItem> _inventory;
    private readonly List<SaleRecord> _sales;
    private readonly List<MpesaPayment> _payments;

    private int _nextSaleId;
    private int _nextPaymentId;

    public BusinessDataStore()
    {
        _inventory =
        [
            new() { Id = 1, Name = "Unga Duma 2kg", Sku = "UNG-002", Qty = 4, MaxQty = 120, Price = 180, BuyPrice = 150, Supplier = "Unga Ltd" },
            new() { Id = 2, Name = "Cooking Oil 1L", Sku = "OIL-001", Qty = 11, MaxQty = 80, Price = 220, BuyPrice = 185, Supplier = "Bidco Africa" },
            new() { Id = 3, Name = "Sugar 1kg", Sku = "SUG-003", Qty = 22, MaxQty = 100, Price = 160, BuyPrice = 130, Supplier = "Mumias Sugar" },
            new() { Id = 4, Name = "Maize (90kg)", Sku = "MAZ-007", Qty = 3, MaxQty = 50, Price = 3800, BuyPrice = 3200, Supplier = "NCPB" },
            new() { Id = 5, Name = "Blueband 500g", Sku = "BBD-012", Qty = 8, MaxQty = 60, Price = 280, BuyPrice = 240, Supplier = "Unilever KE" },
            new() { Id = 6, Name = "Milk 500ml", Sku = "MLK-004", Qty = 30, MaxQty = 80, Price = 65, BuyPrice = 55, Supplier = "Brookside" },
            new() { Id = 7, Name = "Bread 400g", Sku = "BRD-009", Qty = 18, MaxQty = 50, Price = 55, BuyPrice = 42, Supplier = "Kenblest" },
        ];

        _sales =
        [
            CreateSeedSale(1, 2, "Cooking Oil 1L", 3, 660, "M-Pesa", DateTime.UtcNow.AddDays(-4).Date.AddHours(8).AddMinutes(45)),
            CreateSeedSale(2, 1, "Unga Duma 2kg", 5, 900, "Cash", DateTime.UtcNow.AddDays(-3).Date.AddHours(9).AddMinutes(10)),
            CreateSeedSale(3, 3, "Sugar 1kg", 2, 320, "M-Pesa", DateTime.UtcNow.AddDays(-2).Date.AddHours(9).AddMinutes(30)),
            CreateSeedSale(4, 7, "Bread 400g", 4, 220, "Cash", DateTime.UtcNow.AddDays(-1).Date.AddHours(10)),
            CreateSeedSale(5, 4, "Maize (90kg)", 1, 3800, "M-Pesa", DateTime.UtcNow.Date.AddHours(10).AddMinutes(20)),
            CreateSeedSale(6, 6, "Milk 500ml", 12, 780, "Cash", DateTime.UtcNow.Date.AddHours(11).AddMinutes(15)),
            CreateSeedSale(7, 2, "Cooking Oil 1L", 6, 1320, "M-Pesa", DateTime.UtcNow.Date.AddHours(12).AddMinutes(5)),
        ];

        _payments =
        [
            CreateSeedPayment(1, "+254 712 ***234", 4500, true, 5, DateTime.UtcNow.Date.AddHours(9).AddMinutes(14)),
            CreateSeedPayment(2, "+254 733 ***891", 12000, true, 6, DateTime.UtcNow.Date.AddHours(9).AddMinutes(32)),
            CreateSeedPayment(3, "+254 700 ***556", 2300, false, null, DateTime.UtcNow.Date.AddHours(10).AddMinutes(5)),
            CreateSeedPayment(4, "+254 722 ***007", 8750, true, 7, DateTime.UtcNow.Date.AddHours(10).AddMinutes(41)),
            CreateSeedPayment(5, "+254 711 ***320", 500, false, null, DateTime.UtcNow.Date.AddHours(11).AddMinutes(2)),
        ];

        _nextSaleId = _sales.Max(s => s.Id) + 1;
        _nextPaymentId = _payments.Max(p => p.Id) + 1;
    }

    public IReadOnlyList<SaleRecord> GetSales()
    {
        lock (_syncRoot)
        {
            return _sales
                .OrderByDescending(s => s.CreatedAt)
                .Select(CloneSale)
                .ToList();
        }
    }

    public IReadOnlyList<InventoryItem> GetInventory()
    {
        lock (_syncRoot)
        {
            return _inventory
                .Select(item => new InventoryItem
                {
                    Id = item.Id,
                    Name = item.Name,
                    Sku = item.Sku,
                    Qty = item.Qty,
                    MaxQty = item.MaxQty,
                    Price = item.Price,
                    BuyPrice = item.BuyPrice,
                    Supplier = item.Supplier
                })
                .ToList();
        }
    }

    public IReadOnlyList<MpesaPayment> GetPayments()
    {
        lock (_syncRoot)
        {
            return _payments
                .OrderByDescending(p => p.CreatedAt)
                .Select(ClonePayment)
                .ToList();
        }
    }

    public SaleRecord RecordSale(RecordSaleRequest request)
    {
        lock (_syncRoot)
        {
            var inventoryItem = request.ProductId.HasValue
                ? _inventory.FirstOrDefault(item => item.Id == request.ProductId.Value)
                : _inventory.FirstOrDefault(item => string.Equals(item.Name, request.Product, StringComparison.OrdinalIgnoreCase));

            var timestamp = request.SavedAt?.ToUniversalTime() ?? DateTime.UtcNow;
            var total = request.TotalAmount ?? request.Total;
            var sale = new SaleRecord
            {
                Id = _nextSaleId++,
                ProductId = inventoryItem?.Id ?? request.ProductId,
                Product = inventoryItem?.Name ?? request.Product?.Trim() ?? "Unknown product",
                Qty = request.Qty,
                Total = total,
                Method = string.IsNullOrWhiteSpace(request.Method) ? "Cash" : request.Method,
                Time = timestamp.ToLocalTime().ToString("HH:mm"),
                CreatedAt = timestamp
            };

            _sales.Add(sale);

            if (inventoryItem is not null)
            {
                inventoryItem.Qty = Math.Max(0, inventoryItem.Qty - request.Qty);
            }

            return CloneSale(sale);
        }
    }

    public List<SaleRecord> SyncSales(IEnumerable<RecordSaleRequest> sales)
    {
        lock (_syncRoot)
        {
            return sales.Select(RecordSale).ToList();
        }
    }

    public MpesaPayment CreatePendingPayment(StkPushRequest request)
    {
        lock (_syncRoot)
        {
            var payment = new MpesaPayment
            {
                Id = _nextPaymentId++,
                Phone = request.Phone,
                Amount = request.Amount,
                Time = DateTime.Now.ToString("HH:mm"),
                Matched = false,
                CreatedAt = DateTime.UtcNow
            };

            _payments.Add(payment);
            return ClonePayment(payment);
        }
    }

    public MpesaPayment? MatchPayment(int paymentId, int? saleId)
    {
        lock (_syncRoot)
        {
            var payment = _payments.FirstOrDefault(item => item.Id == paymentId);
            if (payment is null)
            {
                return null;
            }

            payment.Matched = true;
            payment.SaleId = saleId;
            return ClonePayment(payment);
        }
    }

    private static SaleRecord CreateSeedSale(int id, int? productId, string product, int qty, decimal total, string method, DateTime createdAt)
    {
        return new SaleRecord
        {
            Id = id,
            ProductId = productId,
            Product = product,
            Qty = qty,
            Total = total,
            Method = method,
            Time = createdAt.ToLocalTime().ToString("HH:mm"),
            CreatedAt = createdAt
        };
    }

    private static MpesaPayment CreateSeedPayment(int id, string phone, decimal amount, bool matched, int? saleId, DateTime createdAt)
    {
        return new MpesaPayment
        {
            Id = id,
            Phone = phone,
            Amount = amount,
            Matched = matched,
            SaleId = saleId,
            Time = createdAt.ToLocalTime().ToString("HH:mm"),
            CreatedAt = createdAt
        };
    }

    private static SaleRecord CloneSale(SaleRecord sale)
    {
        return new SaleRecord
        {
            Id = sale.Id,
            ProductId = sale.ProductId,
            Product = sale.Product,
            Qty = sale.Qty,
            Total = sale.Total,
            Method = sale.Method,
            Time = sale.Time,
            CreatedAt = sale.CreatedAt
        };
    }

    private static MpesaPayment ClonePayment(MpesaPayment payment)
    {
        return new MpesaPayment
        {
            Id = payment.Id,
            Phone = payment.Phone,
            Amount = payment.Amount,
            Time = payment.Time,
            Matched = payment.Matched,
            SaleId = payment.SaleId,
            CreatedAt = payment.CreatedAt
        };
    }
}
