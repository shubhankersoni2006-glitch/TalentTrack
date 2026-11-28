namespace TalentTrack.Application.DTOs.AI;

public class GeneratedQuestionResponse
{
    public string Text { get; set; } = string.Empty;
    public List<GeneratedOptionDto> Options { get; set; } = new();
}

public class GeneratedOptionDto
{
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}
