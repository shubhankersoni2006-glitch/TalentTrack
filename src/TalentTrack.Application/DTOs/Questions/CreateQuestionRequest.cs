namespace TalentTrack.Application.DTOs.Questions;

public class CreateQuestionRequest
{
    public string Text { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // "MultipleChoice" or "Subjective"
    public string Difficulty { get; set; } = string.Empty; // "Easy", "Medium", "Hard"
    public Guid SkillId { get; set; }
    public List<CreateQuestionOptionRequest> Options { get; set; } = new();
}

public class CreateQuestionOptionRequest
{
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }
}