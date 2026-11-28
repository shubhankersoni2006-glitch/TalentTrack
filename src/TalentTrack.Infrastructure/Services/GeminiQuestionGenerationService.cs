using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using TalentTrack.Application.DTOs.AI;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.Infrastructure.Services;

public class GeminiQuestionGenerationService : IQuestionGenerationService
{
    private readonly HttpClient _httpClient;
    private readonly string _apiKey;

    public GeminiQuestionGenerationService(HttpClient httpClient, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _apiKey = configuration["Gemini:ApiKey"]
            ?? throw new InvalidOperationException("Gemini API key not configured.");
    }

    public async Task<GeneratedQuestionResponse> GenerateQuestionAsync(string topic, string difficulty)
    {
        var prompt = $@"Generate one multiple-choice question about the topic ""{topic}"" at {difficulty} difficulty level.
Respond ONLY with valid JSON in exactly this format, no markdown, no extra text:
{{
  ""text"": ""the question text"",
  ""options"": [
    {{ ""text"": ""option 1"", ""isCorrect"": true }},
    {{ ""text"": ""option 2"", ""isCorrect"": false }},
    {{ ""text"": ""option 3"", ""isCorrect"": false }},
    {{ ""text"": ""option 4"", ""isCorrect"": false }}
  ]
}}";

        var requestBody = new
        {
            contents = new[]
            {
                new { parts = new[] { new { text = prompt } } }
            }
        };

        var url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={_apiKey}";

        var response = await _httpClient.PostAsync(url,
            new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json"));

        var responseJson = await response.Content.ReadAsStringAsync();

        if (!response.IsSuccessStatusCode)
        {
            throw new InvalidOperationException($"Gemini API error ({(int)response.StatusCode}): {responseJson}");
        }

        using var doc = JsonDocument.Parse(responseJson);

        var rawText = doc.RootElement
            .GetProperty("candidates")[0]
            .GetProperty("content")
            .GetProperty("parts")[0]
            .GetProperty("text")
            .GetString() ?? "";

        var cleanedText = rawText.Trim();
        if (cleanedText.StartsWith("```json")) cleanedText = cleanedText[7..];
        if (cleanedText.StartsWith("```")) cleanedText = cleanedText[3..];
        if (cleanedText.EndsWith("```")) cleanedText = cleanedText[..^3];
        cleanedText = cleanedText.Trim();

        var generated = JsonSerializer.Deserialize<GeneratedQuestionResponse>(cleanedText, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        return generated ?? throw new InvalidOperationException("AI did not return a valid question.");
    }
}
