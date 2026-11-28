using TalentTrack.Application.DTOs.Feedbacks;

namespace TalentTrack.Application.Interfaces;

public interface ICourseFeedbackService
{
    Task<CourseFeedbackResponse> CreateFeedbackAsync(Guid courseId, Guid userId, CreateCourseFeedbackRequest request);
    Task<CourseFeedbackResponse> UpdateFeedbackAsync(Guid courseId, Guid userId, UpdateCourseFeedbackRequest request);
    Task<List<CourseFeedbackResponse>> GetFeedbackByCourseAsync(Guid courseId);
    Task<List<CourseFeedbackResponse>> GetTrainerFeedbackAsync(Guid courseId);
}
