using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EnrollmentController : ControllerBase
{
    private readonly IEnrollmentService _enrollmentService;

    public EnrollmentController(IEnrollmentService enrollmentService)
    {
        _enrollmentService = enrollmentService;
    }

    [HttpPost]
    [Authorize(Roles = "Trainee")]
    public async Task<IActionResult> Enroll([FromBody] Guid courseId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userId, out var traineeId)) return Forbid();

        await _enrollmentService.EnrollAsync(courseId, traineeId);
        return Ok();
    }

    [HttpGet("me")]
    [Authorize(Roles = "Trainee")]
    public async Task<IActionResult> GetMine()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userId, out var traineeId)) return Forbid();

        var courses = await _enrollmentService.GetEnrolledCoursesForUserAsync(traineeId);
        return Ok(courses);
    }

    [HttpGet("me/counts")]
    [Authorize(Roles = "Trainee")]
    public async Task<IActionResult> GetCounts()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userId, out var traineeId)) return Forbid();

        var counts = await _enrollmentService.GetCountsForTraineeAsync(traineeId);
        return Ok(new { coursesEnrolledCount = counts.enrolledCourses, assessmentsTakenCount = counts.completedAssessments });
    }
}
