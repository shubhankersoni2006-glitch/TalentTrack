using TalentTrack.Application.DTOs.Attempts;

namespace TalentTrack.Application.Interfaces;

public interface IAttemptService
{
    Task<AttemptResponse> StartAttemptAsync(StartAttemptRequest request, Guid traineeId);
    Task<AttemptResponse> SubmitAnswerAsync(SubmitAnswerRequest request, Guid traineeId);
}