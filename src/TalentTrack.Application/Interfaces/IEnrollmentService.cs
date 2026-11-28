using TalentTrack.Application.DTOs.Courses;

namespace TalentTrack.Application.Interfaces;

public interface IEnrollmentService
{
    Task EnrollAsync(Guid courseId, Guid traineeId);
    Task<List<CourseResponse>> GetEnrolledCoursesForUserAsync(Guid traineeId);
    Task<(int enrolledCourses, int completedAssessments)> GetCountsForTraineeAsync(Guid traineeId);
}
