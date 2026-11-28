using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Feedbacks;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CourseFeedbackController : ControllerBase
{
    private readonly ICourseFeedbackService _feedbackService;

    public CourseFeedbackController(ICourseFeedbackService feedbackService)
    {
        _feedbackService = feedbackService;
    }

    [HttpPost("{courseId}")]
    [Authorize(Roles = "Trainee")]
    public async Task<ActionResult<CourseFeedbackResponse>> Create(Guid courseId, CreateCourseFeedbackRequest request)
    {
        var userId = GetUserId();
        try
        {
            var feedback = await _feedbackService.CreateFeedbackAsync(courseId, userId, request);
            return Created($"/api/CourseFeedback/{courseId}", feedback);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{courseId}")]
    [Authorize(Roles = "Trainee")]
    public async Task<ActionResult<CourseFeedbackResponse>> Update(Guid courseId, UpdateCourseFeedbackRequest request)
    {
        var userId = GetUserId();
        try
        {
            var feedback = await _feedbackService.UpdateFeedbackAsync(courseId, userId, request);
            return Ok(feedback);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{courseId}")]
    [Authorize]
    public async Task<ActionResult<List<CourseFeedbackResponse>>> GetByCourse(Guid courseId)
    {
        var feedbacks = await _feedbackService.GetFeedbackByCourseAsync(courseId);
        return Ok(feedbacks);
    }

    [HttpGet("{courseId}/trainer")]
    [Authorize(Roles = "Trainer,Admin")]
    public async Task<ActionResult<List<CourseFeedbackResponse>>> GetTrainerFeedback(Guid courseId)
    {
        var feedbacks = await _feedbackService.GetTrainerFeedbackAsync(courseId);
        return Ok(feedbacks);
    }

    private Guid GetUserId()
    {
        return Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub")!);
    }
}
