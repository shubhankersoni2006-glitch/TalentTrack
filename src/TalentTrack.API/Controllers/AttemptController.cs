using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Attempts;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AttemptController : ControllerBase
{
  private readonly IAttemptService _attemptService;

  public AttemptController(IAttemptService attemptService)
  {
    _attemptService = attemptService;
  }

  [HttpPost("start")]
  [Authorize(Roles = "Trainee")]
  public async Task<ActionResult<AttemptResponse>> Start(StartAttemptRequest request)
  {
    var traineeId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    try
    {
      var response = await _attemptService.StartAttemptAsync(request, traineeId);
      return Ok(response);
    }
    catch (KeyNotFoundException ex)
    {
      return NotFound(new { message = ex.Message });
    }
  }

  [HttpPost("answer")]
  [Authorize(Roles = "Trainee")]
  public async Task<ActionResult<AttemptResponse>> SubmitAnswer(SubmitAnswerRequest request)
  {
    var traineeId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    try
    {
      var response = await _attemptService.SubmitAnswerAsync(request, traineeId);
      return Ok(response);
    }
    catch (KeyNotFoundException ex)
    {
      return NotFound(new { message = ex.Message });
    }
    catch (UnauthorizedAccessException)
    {
      return Forbid();
    }
  }
}

