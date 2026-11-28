using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Modules;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/course/{courseId}/[controller]")]
public class ModuleController : ControllerBase
{
  private readonly IModuleService _moduleService;

  public ModuleController(IModuleService moduleService)
  {
    _moduleService = moduleService;
  }

  [HttpGet]
  [Authorize]
  public async Task<ActionResult<List<ModuleResponse>>> GetByCourse(Guid courseId)
  {
    var modules = await _moduleService.GetModulesByCourseAsync(courseId);
    return Ok(modules);
  }

  [HttpPost]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<ActionResult<ModuleResponse>> Create(Guid courseId, CreateModuleRequest request)
  {
    var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    try
    {
      var module = await _moduleService.CreateModuleAsync(courseId, request, userId);
      return CreatedAtAction(nameof(GetByCourse), new { courseId }, module);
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

  [HttpDelete("{moduleId}")]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<IActionResult> Delete(Guid courseId, Guid moduleId)
  {
    var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    try
    {
      var deleted = await _moduleService.DeleteModuleAsync(moduleId, userId);
      if (!deleted)
      {
        return NotFound(new { message = "Module not found." });
      }
      return NoContent();
    }
    catch (UnauthorizedAccessException)
    {
      return Forbid();
    }
  }
}

