using System.Globalization;
using BusinessManagerAPI.Models;

namespace BusinessManagerAPI.Services;

public class BusinessSummaryService
{
    private readonly BusinessDataStore _dataStore;

    public BusinessSummaryService(BusinessDataStore dataStore)
    {
        _dataStore = dataStore;
    }

    public string BuildBusinessContext()
    {
        var sales = _dataStore.GetSales();
        var inventory = _dataStore.GetInventory();
        var payments = _dataStore.GetPayments();

        var totalRevenue = sales.Sum(sale => sale.Total);
        var totalProfit = sales.Sum(sale => sale.Total - EstimateCost(sale, inventory));
        var topProduct = sales
            .GroupBy(sale => sale.Product)
            .Select(group => new { Product = group.Key, Units = group.Sum(item => item.Qty), Revenue = group.Sum(item => item.Total) })
            .OrderByDescending(group => group.Units)
            .FirstOrDefault();

        var lowestSalesDay = sales
            .GroupBy(sale => sale.CreatedAt.ToLocalTime().ToString("dddd", CultureInfo.InvariantCulture))
            .Select(group => new { Day = group.Key, Revenue = group.Sum(item => item.Total) })
            .OrderBy(group => group.Revenue)
            .FirstOrDefault();

        var lowStockItems = inventory
            .Where(item => item.Qty <= Math.Ceiling(item.MaxQty * 0.25m))
            .OrderBy(item => item.Qty)
            .ToList();

        var unmatchedPayments = payments.Where(payment => !payment.Matched).ToList();
        var topMethod = sales
            .GroupBy(sale => sale.Method)
            .Select(group => new { Method = group.Key, Count = group.Count() })
            .OrderByDescending(group => group.Count)
            .FirstOrDefault();

        return $"""
Business Snapshot
Date generated: {DateTime.Now:yyyy-MM-dd HH:mm}
Recorded sales count: {sales.Count}
Total recorded revenue: {FormatKes(totalRevenue)}
Estimated gross profit: {FormatKes(totalProfit)}
Top-selling product: {topProduct?.Product ?? "No sales yet"} ({topProduct?.Units ?? 0} units, {FormatKes(topProduct?.Revenue ?? 0m)})
Lowest sales day: {lowestSalesDay?.Day ?? "No sales data"}
Top payment method: {topMethod?.Method ?? "No payment method data"}
Unmatched M-Pesa payments: {unmatchedPayments.Count} totalling {FormatKes(unmatchedPayments.Sum(payment => payment.Amount))}
Low stock products: {FormatLowStock(lowStockItems)}
Inventory highlights:
{string.Join(Environment.NewLine, inventory.Select(item => $"- {item.Name}: {item.Qty} in stock, sell {FormatKes(item.Price)}, buy {FormatKes(item.BuyPrice)}"))}
Recent sales:
{string.Join(Environment.NewLine, sales.Take(10).Select(sale => $"- {sale.CreatedAt.ToLocalTime():ddd HH:mm}: {sale.Product}, qty {sale.Qty}, total {FormatKes(sale.Total)}, method {sale.Method}"))}
Recent M-Pesa transactions:
{string.Join(Environment.NewLine, payments.Take(10).Select(payment => $"- {payment.CreatedAt.ToLocalTime():HH:mm}: {payment.Phone}, {FormatKes(payment.Amount)}, matched={payment.Matched}"))}
""";
    }

    public IReadOnlyList<string> GetInsights()
    {
        var sales = _dataStore.GetSales();
        var inventory = _dataStore.GetInventory();
        var payments = _dataStore.GetPayments();

        var topProduct = sales
            .GroupBy(sale => sale.Product)
            .Select(group => new { Product = group.Key, Units = group.Sum(item => item.Qty) })
            .OrderByDescending(group => group.Units)
            .FirstOrDefault();

        var totalRevenue = sales.Sum(sale => sale.Total);
        var totalProfit = sales.Sum(sale => sale.Total - EstimateCost(sale, inventory));
        var margin = totalRevenue <= 0 ? 0 : Math.Round((totalProfit / totalRevenue) * 100, 1);

        var lowStock = inventory
            .Where(item => item.Qty <= Math.Ceiling(item.MaxQty * 0.25m))
            .OrderBy(item => item.Qty)
            .FirstOrDefault();

        var unmatchedPayments = payments.Where(payment => !payment.Matched).ToList();

        return
        [
            topProduct is null
                ? "No sales recorded yet, so the AI assistant does not have enough data to rank products."
                : $"{topProduct.Product} is currently the top seller at {topProduct.Units} units.",
            $"Estimated gross profit is {FormatKes(totalProfit)} on {FormatKes(totalRevenue)} revenue, a margin of about {margin}%.",
            lowStock is null
                ? "No products are currently below the low-stock threshold."
                : $"{lowStock.Name} is the most urgent restock item with only {lowStock.Qty} units left.",
            unmatchedPayments.Count == 0
                ? "All M-Pesa payments are currently matched to sales."
                : $"{unmatchedPayments.Count} M-Pesa payment(s) are still unmatched, worth {FormatKes(unmatchedPayments.Sum(payment => payment.Amount))}."
        ];
    }

    private static decimal EstimateCost(SaleRecord sale, IReadOnlyList<InventoryItem> inventory)
    {
        var item = inventory.FirstOrDefault(product =>
            product.Id == sale.ProductId ||
            string.Equals(product.Name, sale.Product, StringComparison.OrdinalIgnoreCase));

        return item is null ? 0m : item.BuyPrice * sale.Qty;
    }

    private static string FormatKes(decimal value)
    {
        return $"KES {value:N0}";
    }

    private static string FormatLowStock(IEnumerable<InventoryItem> lowStockItems)
    {
        var items = lowStockItems.ToList();
        if (items.Count == 0)
        {
            return "None";
        }

        return string.Join(", ", items.Select(item => $"{item.Name} ({item.Qty} left)"));
    }
}
