using TalentTrack.Application.DTOs.Courses;

namespace TalentTrack.Application.Interfaces;

public interface ICourseService
{
    Task<CourseResponse> CreateCourseAsync(CreateCourseRequest request, Guid trainerId);
    Task<List<CourseResponse>> GetAllCoursesAsync(Guid? requestingUserId, string? requestingUserRole);
    Task<CourseResponse?> GetCourseByIdAsync(Guid courseId);
    Task<bool> DeleteCourseAsync(Guid courseId, Guid requestingUserId);
}