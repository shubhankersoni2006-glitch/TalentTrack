using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class QuestionOption : BaseEntity
{
    public string Text { get; set; } = string.Empty;
    public bool IsCorrect { get; set; }

    public Guid QuestionId { get; set; }
    public Question Question { get; set; } = null!;
}
