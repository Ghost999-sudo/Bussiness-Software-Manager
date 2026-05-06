using BusinessManagerAPI.Models;
using BusinessManagerAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace BusinessManagerAPI.Controllers;

// This controller provides endpoints for AI-related functionalities, such as asking questions and retrieving insights.
[ApiController]
[Route("api/[controller]")]
public class AIController : ControllerBase
{
    private readonly AIService _aiService;
    private readonly BusinessSummaryService _summaryService;

    public AIController(AIService aiService, BusinessSummaryService summaryService)
    {
        _aiService = aiService;
        _summaryService = summaryService;
    }

    [HttpPost("query")]
    public async Task<IActionResult> Ask([FromBody] AIRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Question))
        {
            return BadRequest(new { error = "A question is required." });
        }

        try
        {
            var result = await _aiService.AskAsync(request.Question);
            return Ok(new { answer = result });
        }
        catch (InvalidOperationException ex)
        {
            return StatusCode(StatusCodes.Status503ServiceUnavailable, new { error = ex.Message });
        }
    }

    [HttpGet("insights")]
    public IActionResult GetInsights()
    {
        return Ok(new { insights = _summaryService.GetInsights() });
    }
}
