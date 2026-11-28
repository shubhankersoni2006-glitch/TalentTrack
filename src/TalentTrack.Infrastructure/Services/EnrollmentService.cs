using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Courses;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class EnrollmentService : IEnrollmentService
{
    private readonly AppDbContext _context;

    public EnrollmentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task EnrollAsync(Guid courseId, Guid traineeId)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course is null) throw new InvalidOperationException("Course not found.");

        var exists = await _context.CourseEnrollments.AnyAsync(e => e.CourseId == courseId && e.TraineeUserId == traineeId);
        if (exists) return;

        var enrollment = new CourseEnrollment { CourseId = courseId, TraineeUserId = traineeId };
        _context.CourseEnrollments.Add(enrollment);
        await _context.SaveChangesAsync();
    }

    public async Task<List<CourseResponse>> GetEnrolledCoursesForUserAsync(Guid traineeId)
    {
        var courses = await _context.CourseEnrollments
            .Where(e => e.TraineeUserId == traineeId)
            .Include(e => e.Course)
                .ThenInclude(c => c.Modules)
            .Include(e => e.Course)
                .ThenInclude(c => c.Ratings)
            .Include(e => e.Course)
                .ThenInclude(c => c.CreatedByUser)
            .Select(e => e.Course)
            .ToListAsync();

        var courseIds = courses.Select(c => c.Id).ToList();
        var ratingStats = await _context.CourseRatings
            .Where(r => courseIds.Contains(r.CourseId))
            .GroupBy(r => r.CourseId)
            .Select(g => new { CourseId = g.Key, AverageRating = g.Average(r => r.Rating), RatingCount = g.Count() })
            .ToListAsync();

        var ratingLookup = ratingStats.ToDictionary(x => x.CourseId, x => x);

        return courses.Select(c => new CourseResponse
        {
            Id = c.Id,
            Title = c.Title,
            Description = c.Description,
            CreatedByName = c.CreatedByUser.FullName,
            CreatedAt = c.CreatedAt,
            ModuleCount = c.Modules.Count,
            AverageRating = ratingLookup.TryGetValue(c.Id, out var stats) ? Math.Round(stats.AverageRating, 1) : 0,
            RatingCount = ratingLookup.TryGetValue(c.Id, out var cnt) ? cnt.RatingCount : 0
        }).ToList();
    }

    public async Task<(int enrolledCourses, int completedAssessments)> GetCountsForTraineeAsync(Guid traineeId)
    {
        var enrolled = await _context.CourseEnrollments.CountAsync(e => e.TraineeUserId == traineeId);
        var completed = await _context.Attempts.CountAsync(a => a.TraineeUserId == traineeId && a.CompletedAt != null);
        return (enrolled, completed);
    }
}
