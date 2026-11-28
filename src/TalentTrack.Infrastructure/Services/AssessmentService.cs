using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Assessments;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class AssessmentService : IAssessmentService
{
    private readonly AppDbContext _context;

    public AssessmentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AssessmentResponse> CreateAssessmentAsync(Guid courseId, CreateAssessmentRequest request, Guid requestingUserId)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course is null)
        {
            throw new KeyNotFoundException("Course not found.");
        }

        if (course.CreatedByUserId != requestingUserId)
        {
            throw new UnauthorizedAccessException("Only the trainer who owns this course can create assessments.");
        }

        var assessment = new Assessment
        {
            Title = request.Title,
            CourseId = courseId,
            AssessmentQuestions = request.QuestionIds.Select(qId => new AssessmentQuestion
            {
                QuestionId = qId
            }).ToList()
        };

        _context.Assessments.Add(assessment);
        await _context.SaveChangesAsync();

        return new AssessmentResponse
        {
            Id = assessment.Id,
            Title = assessment.Title,
            CourseId = assessment.CourseId,
            QuestionCount = assessment.AssessmentQuestions.Count
        };
    }

    public async Task<List<AssessmentResponse>> GetAssessmentsByCourseAsync(Guid courseId)
    {
        return await _context.Assessments
            .Where(a => a.CourseId == courseId)
            .Include(a => a.AssessmentQuestions)
            .Select(a => new AssessmentResponse
            {
                Id = a.Id,
                Title = a.Title,
                CourseId = a.CourseId,
                QuestionCount = a.AssessmentQuestions.Count
            })
            .ToListAsync();
    }
}