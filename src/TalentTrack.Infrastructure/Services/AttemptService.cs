using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Attempts;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Domain.Enums;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class AttemptService : IAttemptService
{
    private readonly AppDbContext _context;

    public AttemptService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<AttemptResponse> StartAttemptAsync(StartAttemptRequest request, Guid traineeId)
    {
        var assessment = await _context.Assessments
            .Include(a => a.AssessmentQuestions)
            .ThenInclude(aq => aq.Question)
            .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(a => a.Id == request.AssessmentId);

        if (assessment is null)
        {
            throw new KeyNotFoundException("Assessment not found.");
        }

        var attempt = new Attempt
        {
            AssessmentId = request.AssessmentId,
            TraineeUserId = traineeId,
            StartedAt = DateTime.UtcNow,
            Score = 0
        };

        _context.Attempts.Add(attempt);
        await _context.SaveChangesAsync();

        var firstQuestion = assessment.AssessmentQuestions
            .Select(aq => aq.Question)
            .FirstOrDefault(q => q.Difficulty == QuestionDifficulty.Medium);

        if (firstQuestion is null)
        {
            firstQuestion = assessment.AssessmentQuestions.Select(aq => aq.Question).FirstOrDefault();
        }

        return BuildResponse(attempt.Id, firstQuestion, isComplete: firstQuestion is null);
    }

    public async Task<AttemptResponse> SubmitAnswerAsync(SubmitAnswerRequest request, Guid traineeId)
    {
        var attempt = await _context.Attempts
            .Include(a => a.Assessment)
            .ThenInclude(a => a.AssessmentQuestions)
            .ThenInclude(aq => aq.Question)
            .ThenInclude(q => q.Options)
            .Include(a => a.Answers)
            .FirstOrDefaultAsync(a => a.Id == request.AttemptId);

        if (attempt is null)
        {
            throw new KeyNotFoundException("Attempt not found.");
        }

        if (attempt.TraineeUserId != traineeId)
        {
            throw new UnauthorizedAccessException("This attempt does not belong to you.");
        }

        var question = attempt.Assessment.AssessmentQuestions
            .Select(aq => aq.Question)
            .FirstOrDefault(q => q.Id == request.QuestionId);

        if (question is null)
        {
            throw new KeyNotFoundException("Question not found in this assessment.");
        }

        bool isCorrect = false;
        if (question.Type == QuestionType.MultipleChoice && request.SelectedOptionId.HasValue)
        {
            var selectedOption = question.Options.FirstOrDefault(o => o.Id == request.SelectedOptionId.Value);
            isCorrect = selectedOption?.IsCorrect ?? false;
        }

        var answer = new Answer
        {
            AttemptId = attempt.Id,
            QuestionId = question.Id,
            TraineeResponseText = request.TraineeResponseText,
            IsCorrect = isCorrect,
            DifficultyAtTimeOfAsk = question.Difficulty
        };
        _context.Answers.Add(answer);

        await UpdateSkillProfileAsync(traineeId, question.SkillId, isCorrect);

        var nextDifficulty = isCorrect
            ? StepUp(question.Difficulty)
            : StepDown(question.Difficulty);

        var answeredQuestionIds = attempt.Answers.Select(a => a.QuestionId).Append(question.Id).ToHashSet();

        var candidateQuestions = attempt.Assessment.AssessmentQuestions
            .Select(aq => aq.Question)
            .Where(q => !answeredQuestionIds.Contains(q.Id))
            .ToList();

        var nextQuestion = candidateQuestions.FirstOrDefault(q => q.Difficulty == nextDifficulty)
            ?? candidateQuestions.FirstOrDefault();

        bool isComplete = nextQuestion is null;

        if (isComplete)
        {
            attempt.CompletedAt = DateTime.UtcNow;
            var totalAnswers = attempt.Answers.Count + 1;
            var correctAnswers = attempt.Answers.Count(a => a.IsCorrect) + (isCorrect ? 1 : 0);
            attempt.Score = totalAnswers > 0 ? (double)correctAnswers / totalAnswers * 100 : 0;
        }

        await _context.SaveChangesAsync();

        return BuildResponse(attempt.Id, nextQuestion, isComplete, isComplete ? attempt.Score : null);
    }

    private async Task UpdateSkillProfileAsync(Guid traineeId, Guid skillId, bool isCorrect)
    {
        var profile = await _context.SkillProfiles
            .FirstOrDefaultAsync(sp => sp.TraineeUserId == traineeId && sp.SkillId == skillId);

        const double weight = 0.2;
        var outcomeScore = isCorrect ? 100.0 : 0.0;

        if (profile is null)
        {
            profile = new SkillProfile
            {
                TraineeUserId = traineeId,
                SkillId = skillId,
                ProficiencyScore = outcomeScore,
                LastUpdatedAt = DateTime.UtcNow
            };
            _context.SkillProfiles.Add(profile);
        }
        else
        {
            profile.ProficiencyScore = (profile.ProficiencyScore * (1 - weight)) + (outcomeScore * weight);
            profile.LastUpdatedAt = DateTime.UtcNow;
        }
    }

    private static QuestionDifficulty StepUp(QuestionDifficulty current) =>
        current switch
        {
            QuestionDifficulty.Easy => QuestionDifficulty.Medium,
            QuestionDifficulty.Medium => QuestionDifficulty.Hard,
            _ => QuestionDifficulty.Hard
        };

    private static QuestionDifficulty StepDown(QuestionDifficulty current) =>
        current switch
        {
            QuestionDifficulty.Hard => QuestionDifficulty.Medium,
            QuestionDifficulty.Medium => QuestionDifficulty.Easy,
            _ => QuestionDifficulty.Easy
        };

    private static AttemptResponse BuildResponse(Guid attemptId, Question? question, bool isComplete, double? finalScore = null)
    {
        return new AttemptResponse
        {
            AttemptId = attemptId,
            NextQuestionId = question?.Id,
            NextQuestionText = question?.Text,
            NextQuestionOptions = question?.Options
                .Select(o => new AttemptQuestionOptionDto { Id = o.Id, Text = o.Text })
                .ToList() ?? new List<AttemptQuestionOptionDto>(),
            IsComplete = isComplete,
            FinalScore = finalScore
        };
    }
}
