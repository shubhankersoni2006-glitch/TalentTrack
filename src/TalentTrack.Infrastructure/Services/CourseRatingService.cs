using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Ratings;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Domain.Enums;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class CourseRatingService : ICourseRatingService
{
    private readonly AppDbContext _context;

    public CourseRatingService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CourseRatingResponse> CreateRatingAsync(Guid courseId, Guid userId, CreateCourseRatingRequest request)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course is null)
        {
            throw new KeyNotFoundException("Course not found.");
        }

        var user = await _context.Users.FindAsync(userId);
        if (user is null || user.Role != UserRole.Trainee)
        {
            throw new UnauthorizedAccessException("Only trainees can rate courses.");
        }

        if (!await HasCompletedCourseAsync(courseId, userId))
        {
            throw new InvalidOperationException("You can only rate a course after completing it.");
        }

        var existing = await _context.CourseRatings.FirstOrDefaultAsync(r => r.CourseId == courseId && r.UserId == userId);
        if (existing is not null)
        {
            throw new InvalidOperationException("You have already rated this course.");
        }

        if (request.Rating is < 1 or > 5)
        {
            throw new ArgumentOutOfRangeException(nameof(request.Rating), "Rating must be between 1 and 5.");
        }

        var rating = new CourseRating
        {
            CourseId = courseId,
            UserId = userId,
            Rating = request.Rating,
            UpdatedAt = DateTime.UtcNow
        };

        _context.CourseRatings.Add(rating);
        await _context.SaveChangesAsync();

        return await BuildResponseAsync(rating);
    }

    public async Task<CourseRatingResponse> UpdateRatingAsync(Guid courseId, Guid userId, UpdateCourseRatingRequest request)
    {
        if (request.Rating is < 1 or > 5)
        {
            throw new ArgumentOutOfRangeException(nameof(request.Rating), "Rating must be between 1 and 5.");
        }

        var rating = await _context.CourseRatings.FirstOrDefaultAsync(r => r.CourseId == courseId && r.UserId == userId);
        if (rating is null)
        {
            throw new KeyNotFoundException("Rating not found.");
        }

        rating.Rating = request.Rating;
        rating.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return await BuildResponseAsync(rating);
    }

    public async Task<double> GetAverageRatingAsync(Guid courseId)
    {
        var ratings = await _context.CourseRatings.Where(r => r.CourseId == courseId).ToListAsync();
        return ratings.Count == 0 ? 0 : ratings.Average(r => r.Rating);
    }

    public async Task<List<CourseRatingResponse>> GetRatingsByCourseAsync(Guid courseId)
    {
        var ratings = await _context.CourseRatings
            .Where(r => r.CourseId == courseId)
            .Include(r => r.User)
            .OrderByDescending(r => r.UpdatedAt)
            .ToListAsync();

        return ratings.Select(r => new CourseRatingResponse
        {
            Id = r.Id,
            CourseId = r.CourseId,
            UserId = r.UserId,
            UserName = r.User.FullName,
            Rating = r.Rating,
            CreatedAt = r.CreatedAt,
            UpdatedAt = r.UpdatedAt
        }).ToList();
    }

    public async Task<CourseRatingResponse?> GetUserRatingAsync(Guid courseId, Guid userId)
    {
        var rating = await _context.CourseRatings
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.CourseId == courseId && r.UserId == userId);

        return rating is null ? null : new CourseRatingResponse
        {
            Id = rating.Id,
            CourseId = rating.CourseId,
            UserId = rating.UserId,
            UserName = rating.User.FullName,
            Rating = rating.Rating,
            CreatedAt = rating.CreatedAt,
            UpdatedAt = rating.UpdatedAt
        };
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

    private async Task<CourseRatingResponse> BuildResponseAsync(CourseRating rating)
    {
        var user = await _context.Users.FindAsync(rating.UserId);
        return new CourseRatingResponse
        {
            Id = rating.Id,
            CourseId = rating.CourseId,
            UserId = rating.UserId,
            UserName = user?.FullName ?? string.Empty,
            Rating = rating.Rating,
            CreatedAt = rating.CreatedAt,
            UpdatedAt = rating.UpdatedAt
        };
    }
}
