namespace TalentTrack.Application.DTOs.Attempts;

public class AttemptResponse
{
    public Guid AttemptId { get; set; }
    public Guid? NextQuestionId { get; set; }
    public string? NextQuestionText { get; set; }
    public List<AttemptQuestionOptionDto> NextQuestionOptions { get; set; } = new();
    public bool IsComplete { get; set; }
    public double? FinalScore { get; set; }
}

public class AttemptQuestionOptionDto
{
    public Guid Id { get; set; }
    public string Text { get; set; } = string.Empty;
}
