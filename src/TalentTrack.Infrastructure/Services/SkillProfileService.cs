using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.SkillProfiles;
using TalentTrack.Application.Interfaces;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class SkillProfileService : ISkillProfileService
{
    private readonly AppDbContext _context;

    public SkillProfileService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<SkillProfileResponse>> GetMyProfilesAsync(Guid traineeId)
    {
        return await _context.SkillProfiles
            .Where(sp => sp.TraineeUserId == traineeId)
            .Include(sp => sp.Skill)
            .Select(sp => new SkillProfileResponse
            {
                SkillName = sp.Skill.Name,
                ProficiencyScore = sp.ProficiencyScore,
                LastUpdatedAt = sp.LastUpdatedAt
            })
            .ToListAsync();
    }
}
