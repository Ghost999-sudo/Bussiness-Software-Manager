using BusinessManagerAPI.Models;
using BusinessManagerAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BusinessManagerAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SalesController : ControllerBase
{
    private readonly BusinessDataStore _dataStore;

    public SalesController(BusinessDataStore dataStore)
    {
        _dataStore = dataStore;
    }

    [HttpGet]
    public IActionResult GetSales()
    {
        return Ok(_dataStore.GetSales());
    }

    [HttpPost]
    public IActionResult RecordSale([FromBody] RecordSaleRequest sale)
    {
        var savedSale = _dataStore.RecordSale(sale);
        return Ok(new
        {
            message = "Sale recorded successfully",
            sale = savedSale
        });
    }

    [HttpPost("sync")]
    public IActionResult SyncSales([FromBody] SyncSalesRequest request)
    {
        var syncedSales = _dataStore.SyncSales(request.Sales);
        return Ok(new
        {
            message = $"Synced {syncedSales.Count} offline sale(s)",
            sales = syncedSales
        });
    }
}
