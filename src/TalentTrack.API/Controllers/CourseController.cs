using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Courses;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CourseController : ControllerBase
{
  private readonly ICourseService _courseService;

  public CourseController(ICourseService courseService)
  {
    _courseService = courseService;
  }

  [HttpGet]
  [Authorize]
  public async Task<ActionResult<List<CourseResponse>>> GetAll()
  {
    var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
    Guid? userId = null;
    if (Guid.TryParse(userIdString, out var parsed)) userId = parsed;
    var role = User.FindFirstValue(ClaimTypes.Role) ?? User.FindFirstValue("role");

    var courses = await _courseService.GetAllCoursesAsync(userId, role);
    return Ok(courses);
  }

  [HttpGet("{id}")]
  [Authorize]
  public async Task<ActionResult<CourseResponse>> GetById(Guid id)
  {
    var course = await _courseService.GetCourseByIdAsync(id);
    if (course is null)
    {
      return NotFound(new { message = "Course not found." });
    }
    return Ok(course);
  }

  [HttpPost]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<ActionResult<CourseResponse>> Create(CreateCourseRequest request)
  {
    var trainerId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    var course = await _courseService.CreateCourseAsync(request, trainerId);
    return CreatedAtAction(nameof(GetById), new { id = course.Id }, course);
  }

  [HttpDelete("{id}")]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<IActionResult> Delete(Guid id)
  {
    var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);

    try
    {
      var deleted = await _courseService.DeleteCourseAsync(id, userId);
      if (!deleted)
      {
        return NotFound(new { message = "Course not found." });
      }
      return NoContent();
    }
    catch (UnauthorizedAccessException)
    {
      return Forbid();
    }
  }
}

