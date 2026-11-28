namespace TalentTrack.Application.DTOs.AI;

public class GenerateQuestionRequest
{
    public string Topic { get; set; } = string.Empty;
    public string Difficulty { get; set; } = string.Empty;
    public Guid SkillId { get; set; }
}
