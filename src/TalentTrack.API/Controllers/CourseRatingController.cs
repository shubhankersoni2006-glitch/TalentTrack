using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.Ratings;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CourseRatingController : ControllerBase
{
    private readonly ICourseRatingService _ratingService;

    public CourseRatingController(ICourseRatingService ratingService)
    {
        _ratingService = ratingService;
    }

    [HttpPost("{courseId}")]
    [Authorize(Roles = "Trainee")]
    public async Task<ActionResult<CourseRatingResponse>> Create(Guid courseId, CreateCourseRatingRequest request)
    {
        var userId = GetUserId();
        try
        {
            var rating = await _ratingService.CreateRatingAsync(courseId, userId, request);
            return Created($"/api/CourseRating/{courseId}", rating);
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
        catch (ArgumentOutOfRangeException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{courseId}")]
    [Authorize(Roles = "Trainee")]
    public async Task<ActionResult<CourseRatingResponse>> Update(Guid courseId, UpdateCourseRatingRequest request)
    {
        var userId = GetUserId();
        try
        {
            var rating = await _ratingService.UpdateRatingAsync(courseId, userId, request);
            return Ok(rating);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (ArgumentOutOfRangeException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{courseId}/average")]
    [Authorize]
    public async Task<ActionResult<double>> GetAverage(Guid courseId)
    {
        var average = await _ratingService.GetAverageRatingAsync(courseId);
        return Ok(average);
    }

    [HttpGet("{courseId}")]
    [Authorize]
    public async Task<ActionResult<List<CourseRatingResponse>>> GetByCourse(Guid courseId)
    {
        var ratings = await _ratingService.GetRatingsByCourseAsync(courseId);
        return Ok(ratings);
    }

    [HttpGet("{courseId}/me")]
    [Authorize(Roles = "Trainee")]
    public async Task<ActionResult<CourseRatingResponse>> GetUserRating(Guid courseId)
    {
        var userId = GetUserId();
        var rating = await _ratingService.GetUserRatingAsync(courseId, userId);
        return Ok(rating);
    }

    private Guid GetUserId()
    {
        return Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub")!);
    }
}
