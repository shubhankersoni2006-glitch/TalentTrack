namespace TalentTrack.Application.DTOs.Assessments;

public class AssessmentResponse
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public Guid CourseId { get; set; }
    public int QuestionCount { get; set; }
}