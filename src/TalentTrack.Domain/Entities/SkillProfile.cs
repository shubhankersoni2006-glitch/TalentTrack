using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class SkillProfile : BaseEntity
{
    public Guid TraineeUserId { get; set; }
    public User TraineeUser { get; set; } = null!;

    public Guid SkillId { get; set; }
    public Skill Skill { get; set; } = null!;

    public double ProficiencyScore { get; set; }
    public DateTime LastUpdatedAt { get; set; } = DateTime.UtcNow;
}
