using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Assessments;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/course/{courseId}/[controller]")]
public class AssessmentController : ControllerBase
{
    private readonly IAssessmentService _assessmentService;

    public AssessmentController(IAssessmentService assessmentService)
    {
        _assessmentService = assessmentService;
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<List<AssessmentResponse>>> GetByCourse(Guid courseId)
    {
        var assessments = await _assessmentService.GetAssessmentsByCourseAsync(courseId);
        return Ok(assessments);
    }

    [HttpPost]
    [Authorize(Roles = "Trainer,Admin")]
    public async Task<ActionResult<AssessmentResponse>> Create(Guid courseId, CreateAssessmentRequest request)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue("sub")!);

        try
        {
            var assessment = await _assessmentService.CreateAssessmentAsync(courseId, request, userId);
            return CreatedAtAction(nameof(GetByCourse), new { courseId }, assessment);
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