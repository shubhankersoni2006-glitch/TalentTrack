using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Feedbacks;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Domain.Enums;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class CourseFeedbackService : ICourseFeedbackService
{
    private readonly AppDbContext _context;

    public CourseFeedbackService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CourseFeedbackResponse> CreateFeedbackAsync(Guid courseId, Guid userId, CreateCourseFeedbackRequest request)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course is null)
        {
            throw new KeyNotFoundException("Course not found.");
        }

        var user = await _context.Users.FindAsync(userId);
        if (user is null || user.Role != UserRole.Trainee)
        {
            throw new UnauthorizedAccessException("Only trainees can submit feedback.");
        }

        if (!await HasCompletedCourseAsync(courseId, userId))
        {
            throw new InvalidOperationException("You can only submit feedback after completing the course.");
        }

        var existing = await _context.CourseFeedbacks.FirstOrDefaultAsync(f => f.CourseId == courseId && f.UserId == userId);
        if (existing is not null)
        {
            throw new InvalidOperationException("You have already submitted feedback for this course.");
        }

        if (string.IsNullOrWhiteSpace(request.Comment))
        {
            throw new ArgumentException("Comment is required.");
        }

        var feedback = new CourseFeedback
        {
            CourseId = courseId,
            UserId = userId,
            Comment = request.Comment.Trim(),
            UpdatedAt = DateTime.UtcNow
        };

        _context.CourseFeedbacks.Add(feedback);
        await _context.SaveChangesAsync();

        return await BuildResponseAsync(feedback);
    }

    public async Task<CourseFeedbackResponse> UpdateFeedbackAsync(Guid courseId, Guid userId, UpdateCourseFeedbackRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Comment))
        {
            throw new ArgumentException("Comment is required.");
        }

        var feedback = await _context.CourseFeedbacks.FirstOrDefaultAsync(f => f.CourseId == courseId && f.UserId == userId);
        if (feedback is null)
        {
            throw new KeyNotFoundException("Feedback not found.");
        }

        feedback.Comment = request.Comment.Trim();
        feedback.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return await BuildResponseAsync(feedback);
    }

    public async Task<List<CourseFeedbackResponse>> GetFeedbackByCourseAsync(Guid courseId)
    {
        var feedbacks = await _context.CourseFeedbacks
            .Where(f => f.CourseId == courseId)
            .Include(f => f.User)
            .OrderByDescending(f => f.UpdatedAt)
            .ToListAsync();

        return feedbacks.Select(f => new CourseFeedbackResponse
        {
            Id = f.Id,
            CourseId = f.CourseId,
            UserId = f.UserId,
            UserName = f.User.FullName,
            Comment = f.Comment,
            CreatedAt = f.CreatedAt,
            UpdatedAt = f.UpdatedAt
        }).ToList();
    }

    public async Task<List<CourseFeedbackResponse>> GetTrainerFeedbackAsync(Guid courseId)
    {
        return await GetFeedbackByCourseAsync(courseId);
    }

    private async Task<bool> HasCompletedCourseAsync(Guid courseId, Guid userId)
    {
        var courseAssessments = await _context.Assessments.Where(a => a.CourseId == courseId).Select(a => a.Id).ToListAsync();
        if (courseAssessments.Count == 0)
        {
            return false;
        }

        return await _context.Attempts
            .Where(a => a.TraineeUserId == userId && courseAssessments.Contains(a.AssessmentId))
            .AnyAsync(a => a.CompletedAt != null && a.Score >= 50);
    }

    private async Task<CourseFeedbackResponse> BuildResponseAsync(CourseFeedback feedback)
    {
        var user = await _context.Users.FindAsync(feedback.UserId);
        return new CourseFeedbackResponse
        {
            Id = feedback.Id,
            CourseId = feedback.CourseId,
            UserId = feedback.UserId,
            UserName = user?.FullName ?? string.Empty,
            Comment = feedback.Comment,
            CreatedAt = feedback.CreatedAt,
            UpdatedAt = feedback.UpdatedAt
        };
    }
}
