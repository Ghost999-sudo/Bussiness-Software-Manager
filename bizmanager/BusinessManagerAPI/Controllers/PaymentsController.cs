using BusinessManagerAPI.Models;
using BusinessManagerAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BusinessManagerAPI.Controllers;

[ApiController]
[Route("api/payments/mpesa")]
public class PaymentsController : ControllerBase
{
    private readonly BusinessDataStore _dataStore;

    public PaymentsController(BusinessDataStore dataStore)
    {
        _dataStore = dataStore;
    }

    [HttpGet]
    public IActionResult GetPayments()
    {
        return Ok(_dataStore.GetPayments());
    }

    [HttpPost("stk")]
    public IActionResult InitiateStkPush([FromBody] StkPushRequest request)
    {
        var payment = _dataStore.CreatePendingPayment(request);
        return Ok(new
        {
            message = "STK push request created",
            payment
        });
    }

    [HttpPost("match")]
    public IActionResult MatchPayment([FromBody] MatchPaymentRequest request)
    {
        var payment = _dataStore.MatchPayment(request.PaymentId, request.SaleId);
        if (payment is null)
        {
            return NotFound(new { error = "Payment not found." });
        }

        return Ok(new
        {
            message = "Payment matched successfully",
            payment
        });
    }
}
