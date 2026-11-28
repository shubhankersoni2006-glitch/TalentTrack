namespace TalentTrack.Application.DTOs.SkillProfiles;

public class SkillProfileResponse
{
    public string SkillName { get; set; } = string.Empty;
    public double ProficiencyScore { get; set; }
    public DateTime LastUpdatedAt { get; set; }
}
