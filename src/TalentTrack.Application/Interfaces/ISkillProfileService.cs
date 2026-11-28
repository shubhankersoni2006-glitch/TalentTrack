using TalentTrack.Application.DTOs.SkillProfiles;

namespace TalentTrack.Application.Interfaces;

public interface ISkillProfileService
{
    Task<List<SkillProfileResponse>> GetMyProfilesAsync(Guid traineeId);
}
