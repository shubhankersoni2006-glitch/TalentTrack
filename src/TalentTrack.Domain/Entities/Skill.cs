using TalentTrack.Domain.Common;

namespace TalentTrack.Domain.Entities;

public class Skill : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    public ICollection<Question> Questions { get; set; } = new List<Question>();
    public ICollection<SkillProfile> SkillProfiles { get; set; } = new List<SkillProfile>();
}
