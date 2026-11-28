using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Courses;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class CourseService : ICourseService
{
    private readonly AppDbContext _context;

    public CourseService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CourseResponse> CreateCourseAsync(CreateCourseRequest request, Guid trainerId)
    {
        var trainer = await _context.Users.FindAsync(trainerId);
        if (trainer is null)
        {
            throw new InvalidOperationException("Trainer not found.");
        }

        var course = new Course
        {
            Title = request.Title,
            Description = request.Description,
            CreatedByUserId = trainerId
        };

        _context.Courses.Add(course);
        await _context.SaveChangesAsync();

        return new CourseResponse
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description,
            CreatedByName = trainer.FullName,
            CreatedAt = course.CreatedAt,
            ModuleCount = 0,
            AverageRating = 0,
            RatingCount = 0
        };
    }

    public async Task<List<CourseResponse>> GetAllCoursesAsync(Guid? requestingUserId, string? requestingUserRole)
    {
        IQueryable<Domain.Entities.Course> query = _context.Courses
            .Include(c => c.CreatedByUser)
            .Include(c => c.Modules);

        // If the requesting user is a Trainer (but not Admin), only return courses they created
        if (!string.IsNullOrWhiteSpace(requestingUserRole) && requestingUserRole.Equals("Trainer", StringComparison.OrdinalIgnoreCase))
        {
            if (requestingUserId.HasValue)
            {
                query = query.Where(c => c.CreatedByUserId == requestingUserId.Value);
            }
        }

        var courses = await query.ToListAsync();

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
            RatingCount = ratingLookup.TryGetValue(c.Id, out var countStats) ? countStats.RatingCount : 0
        }).ToList();
    }

    public async Task<CourseResponse?> GetCourseByIdAsync(Guid courseId)
    {
        var course = await _context.Courses
            .Include(c => c.CreatedByUser)
            .Include(c => c.Modules)
            .FirstOrDefaultAsync(c => c.Id == courseId);

        if (course is null)
        {
            return null;
        }

        var ratingStats = await _context.CourseRatings
            .Where(r => r.CourseId == courseId)
            .GroupBy(r => r.CourseId)
            .Select(g => new { AverageRating = g.Average(r => r.Rating), RatingCount = g.Count() })
            .FirstOrDefaultAsync();

        return new CourseResponse
        {
            Id = course.Id,
            Title = course.Title,
            Description = course.Description,
            CreatedByName = course.CreatedByUser.FullName,
            CreatedAt = course.CreatedAt,
            ModuleCount = course.Modules.Count,
            AverageRating = ratingStats is null ? 0 : Math.Round(ratingStats.AverageRating, 1),
            RatingCount = ratingStats?.RatingCount ?? 0
        };
    }

    public async Task<bool> DeleteCourseAsync(Guid courseId, Guid requestingUserId)
    {
        var course = await _context.Courses.FindAsync(courseId);
        if (course is null)
        {
            return false;
        }

        if (course.CreatedByUserId != requestingUserId)
        {
            throw new UnauthorizedAccessException("Only the trainer who created this course can delete it.");
        }

        _context.Courses.Remove(course);
        await _context.SaveChangesAsync();
        return true;
    }
}