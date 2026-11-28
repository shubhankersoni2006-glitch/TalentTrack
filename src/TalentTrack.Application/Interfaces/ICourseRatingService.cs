using TalentTrack.Application.DTOs.Ratings;

namespace TalentTrack.Application.Interfaces;

public interface ICourseRatingService
{
    Task<CourseRatingResponse> CreateRatingAsync(Guid courseId, Guid userId, CreateCourseRatingRequest request);
    Task<CourseRatingResponse> UpdateRatingAsync(Guid courseId, Guid userId, UpdateCourseRatingRequest request);
    Task<double> GetAverageRatingAsync(Guid courseId);
    Task<List<CourseRatingResponse>> GetRatingsByCourseAsync(Guid courseId);
    Task<CourseRatingResponse?> GetUserRatingAsync(Guid courseId, Guid userId);
}
