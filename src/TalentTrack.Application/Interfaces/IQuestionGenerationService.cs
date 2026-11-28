using TalentTrack.Application.DTOs.AI;

namespace TalentTrack.Application.Interfaces;

public interface IQuestionGenerationService
{
    Task<GeneratedQuestionResponse> GenerateQuestionAsync(string topic, string difficulty);
}
