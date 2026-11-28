using TalentTrack.Application.DTOs.Assessments;

namespace TalentTrack.Application.Interfaces;

public interface IAssessmentService
{
    Task<AssessmentResponse> CreateAssessmentAsync(Guid courseId, CreateAssessmentRequest request, Guid requestingUserId);
    Task<List<AssessmentResponse>> GetAssessmentsByCourseAsync(Guid courseId);
}