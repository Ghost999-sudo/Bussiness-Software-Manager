using BusinessManagerAPI.Options;
using Microsoft.Extensions.Options;
using OpenAI.Chat;

namespace BusinessManagerAPI.Services;

public class AIService
{
    private const string SystemInstructions =
        """
        You are a business analyst AI for a Kenyan SME dashboard.
        Answer using only the business data provided to you.
        Use clear recommendations, reference KES for money, and never invent missing facts.
        If the data is not sufficient to answer fully, say what data is missing.
        """;

    private readonly BusinessSummaryService _summaryService;
    private readonly OpenAIOptions _options;

    public AIService(IOptions<OpenAIOptions> options, BusinessSummaryService summaryService)
    {
        _summaryService = summaryService;
        _options = options.Value;
    }

    public async Task<string> AskAsync(string userQuestion)
    {
        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            throw new InvalidOperationException(
                "OpenAI is not configured yet. Add your API key under OpenAI:ApiKey in appsettings.json, appsettings.Development.json, or user secrets.");
        }

        var model = string.IsNullOrWhiteSpace(_options.Model) ? "gpt-4o-mini" : _options.Model;
        var client = new ChatClient(model: model, apiKey: _options.ApiKey);
        var businessContext = _summaryService.BuildBusinessContext();
        List<ChatMessage> messages =
        [
            new SystemChatMessage(SystemInstructions),
            new UserChatMessage($"Business Data:\n{businessContext}\n\nQuestion: {userQuestion}")
        ];

        ChatCompletion response = await client.CompleteChatAsync(messages);
        var answer = string.Join(
            Environment.NewLine + Environment.NewLine,
            response.Content
                .Select(content => content.Text)
                .Where(text => !string.IsNullOrWhiteSpace(text)));

        return string.IsNullOrWhiteSpace(answer)
            ? "The AI service returned an empty answer. Please try again."
            : answer;
    }
}
