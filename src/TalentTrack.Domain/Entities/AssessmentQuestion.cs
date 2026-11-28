using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class AssessmentQuestion : BaseEntity
{
    public Guid AssessmentId { get; set; }
    public Assessment Assessment { get; set; } = null!;

    public Guid QuestionId { get; set; }
    public Question Question { get; set; } = null!;
}
