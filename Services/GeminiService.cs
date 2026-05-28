using System.Text;
using System.Text.Json;

namespace AptitudeApp.API.Services;

public class GeminiService
{
    private readonly HttpClient _http;
    private readonly string _apiKey;

    public GeminiService(IHttpClientFactory factory, IConfiguration config)
    {
        _http = factory.CreateClient();
        _apiKey = config["Gemini:ApiKey"]!;
    }

    public async Task<string> AnalyzeAnswers(List<QuestionAnswerPair> pairs)
    {
        var sb = new StringBuilder();
        sb.AppendLine("You are an expert psychologist and HR analyst. Analyze the following aptitude test answers and return a JSON report.");
        sb.AppendLine("For each quotient, provide: score (0-100), summary (2-3 sentences), strengths (list), improvements (list).");
        sb.AppendLine("Also provide an overall_summary (paragraph), top_strengths (3 items), top_improvements (3 items), career_recommendations (3 roles).");
        sb.AppendLine("Return ONLY valid JSON. No markdown. No explanation outside JSON.");
        sb.AppendLine("\nQuestions and Answers:");

        foreach (var pair in pairs)
            sb.AppendLine($"[{pair.QuotientType}] Q: {pair.Question}\nA: {pair.Answer}\n");

        var requestBody = new
        {
            contents = new[]
            {
                new { parts = new[] { new { text = sb.ToString() } } }
            }
        };

        var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={_apiKey}";
        var response = await _http.PostAsync(url,
            new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json"));

        var raw = await response.Content.ReadAsStringAsync();
        using var doc = JsonDocument.Parse(raw);
        return doc.RootElement
            .GetProperty("candidates")[0]
            .GetProperty("content")
            .GetProperty("parts")[0]
            .GetProperty("text")
            .GetString() ?? "{}";
    }
}

public record QuestionAnswerPair(string QuotientType, string Question, string Answer);