using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentTrack.Application.DTOs.AI;
using TalentTrack.Application.DTOs.Questions;
using TalentTrack.Application.Interfaces;

namespace TalentTrack.API.Controllers;

[ApiController]
[Route("api/module/{moduleId}/[controller]")]
public class QuestionController : ControllerBase
{
  private readonly IQuestionService _questionService;
  private readonly IQuestionGenerationService _generationService;

  public QuestionController(IQuestionService questionService, IQuestionGenerationService generationService)
  {
    _questionService = questionService;
    _generationService = generationService;
  }

  [HttpGet]
  [Authorize]
  public async Task<ActionResult<List<QuestionResponse>>> GetByModule(Guid moduleId)
  {
    var questions = await _questionService.GetQuestionsByModuleAsync(moduleId);
    return Ok(questions);
  }

  [HttpPost]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<ActionResult<QuestionResponse>> Create(Guid moduleId, CreateQuestionRequest request)
  {
    var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);
    try
    {
      var question = await _questionService.CreateQuestionAsync(moduleId, request, userId);
      return CreatedAtAction(nameof(GetByModule), new { moduleId }, question);
    }
    catch (KeyNotFoundException ex)
    {
      return NotFound(new { message = ex.Message });
    }
    catch (ArgumentException ex)
    {
      return BadRequest(new { message = ex.Message });
    }
    catch (UnauthorizedAccessException)
    {
      return Forbid();
    }
  }

  [HttpPost("generate")]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<ActionResult<GeneratedQuestionResponse>> Generate(Guid moduleId, GenerateQuestionRequest request)
  {
    try
    {
      var generated = await _generationService.GenerateQuestionAsync(request.Topic, request.Difficulty);
      return Ok(generated);
    }
    catch (Exception ex)
    {
      return StatusCode(500, new { message = "AI generation failed: " + ex.Message });
    }
  }

  [HttpDelete("{questionId}")]
  [Authorize(Roles = "Trainer,Admin")]
  public async Task<IActionResult> Delete(Guid moduleId, Guid questionId)
  {
    var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
        ?? User.FindFirstValue("sub")!);
    try
    {
      var deleted = await _questionService.DeleteQuestionAsync(questionId, userId);
      if (!deleted)
      {
        return NotFound(new { message = "Question not found." });
      }
      return NoContent();
    }
    catch (UnauthorizedAccessException)
    {
      return Forbid();
    }
  }
}
