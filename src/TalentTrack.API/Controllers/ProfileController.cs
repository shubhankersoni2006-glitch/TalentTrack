using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Profiles;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly IProfileService _profileService;

    public ProfileController(IProfileService profileService)
    {
        _profileService = profileService;
    }

    [HttpGet("me")]
    public async Task<ActionResult<ProfileResponse>> GetMyProfile()
    {
        var profile = await _profileService.GetProfileAsync(GetCurrentUserId());
        return profile is null ? NotFound(new { message = "User not found." }) : Ok(profile);
    }

    [HttpPost("picture")]
    [RequestSizeLimit(2 * 1024 * 1024 + 64 * 1024)]
    public async Task<ActionResult<ProfileResponse>> UploadProfilePicture([FromForm] IFormFile file)
    {
        try
        {
            await using var fileStream = file.OpenReadStream();
            var profile = await _profileService.UploadProfilePictureAsync(
                GetCurrentUserId(), fileStream, file.FileName, file.ContentType, file.Length);
            return Ok(profile);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    [HttpDelete("picture")]
    public async Task<IActionResult> RemoveProfilePicture()
    {
        try
        {
            await _profileService.RemoveProfilePictureAsync(GetCurrentUserId());
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    private Guid GetCurrentUserId() => Guid.Parse(
        User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub")!);
}
