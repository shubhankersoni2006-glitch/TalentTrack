using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.SkillProfiles;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SkillProfileController : ControllerBase
{
    private readonly ISkillProfileService _skillProfileService;

    public SkillProfileController(ISkillProfileService skillProfileService)
    {
        _skillProfileService = skillProfileService;
    }

    [HttpGet("me")]
    [Authorize(Roles = "Trainee")]
    public async Task<ActionResult<List<SkillProfileResponse>>> GetMyProfiles()
    {
        var traineeId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub")!);

        var profiles = await _skillProfileService.GetMyProfilesAsync(traineeId);
        return Ok(profiles);
    }
}
