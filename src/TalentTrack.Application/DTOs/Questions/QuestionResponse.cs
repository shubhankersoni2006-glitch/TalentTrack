namespace TalentTrack.Application.DTOs.Questions;

public class QuestionResponse
{
    public Guid Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
    public string SkillName { get; set; } = string.Empty;
    public bool IsAIGenerated { get; set; }
    public List<QuestionOptionResponse> Options { get; set; } = new();
}

public class QuestionOptionResponse
{
    public Guid Id { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}