namespace TalentTrack.Application.DTOs.Assessments;

public class CreateAssessmentRequest
{
    public string Title { get; set; } = string.Empty;
    public List<Guid> QuestionIds { get; set; } = new();
}