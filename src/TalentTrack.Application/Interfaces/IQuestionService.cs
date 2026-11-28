using TalentTrack.Application.DTOs.Questions;

namespace TalentTrack.Application.Interfaces;

public interface IQuestionService
{
    Task<QuestionResponse> CreateQuestionAsync(Guid moduleId, CreateQuestionRequest request, Guid requestingUserId);
    Task<List<QuestionResponse>> GetQuestionsByModuleAsync(Guid moduleId);
    Task<bool> DeleteQuestionAsync(Guid questionId, Guid requestingUserId);
}