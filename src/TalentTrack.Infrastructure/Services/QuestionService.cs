using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Questions;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Domain.Enums;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class QuestionService : IQuestionService
{
    private readonly AppDbContext _context;

    public QuestionService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<QuestionResponse> CreateQuestionAsync(Guid moduleId, CreateQuestionRequest request, Guid requestingUserId)
    {
        var module = await _context.Modules
            .Include(m => m.Course)
            .FirstOrDefaultAsync(m => m.Id == moduleId);

        if (module is null)
        {
            throw new KeyNotFoundException("Module not found.");
        }

        if (module.Course.CreatedByUserId != requestingUserId)
        {
            throw new UnauthorizedAccessException("Only the trainer who owns this course can add questions.");
        }

        var skill = await _context.Skills.FindAsync(request.SkillId);
        if (skill is null)
        {
            throw new KeyNotFoundException("Skill not found.");
        }

        if (!Enum.TryParse<QuestionType>(request.Type, ignoreCase: true, out var parsedType))
        {
            throw new ArgumentException("Invalid question type. Must be MultipleChoice or Subjective.");
        }

        if (!Enum.TryParse<QuestionDifficulty>(request.Difficulty, ignoreCase: true, out var parsedDifficulty))
        {
            throw new ArgumentException("Invalid difficulty. Must be Easy, Medium, or Hard.");
        }

        var question = new Question
        {
            Text = request.Text,
            Type = parsedType,
            Difficulty = parsedDifficulty,
            ModuleId = moduleId,
            SkillId = request.SkillId,
            IsAIGenerated = false,
            Options = request.Options.Select(o => new QuestionOption
            {
                Text = o.Text,
                IsCorrect = o.IsCorrect
            }).ToList()
        };

        _context.Questions.Add(question);
        await _context.SaveChangesAsync();

        return new QuestionResponse
        {
            Id = question.Id,
            Text = question.Text,
            Type = question.Type.ToString(),
            Difficulty = question.Difficulty.ToString(),
            SkillName = skill.Name,
            IsAIGenerated = question.IsAIGenerated,
            Options = question.Options.Select(o => new QuestionOptionResponse
            {
                Id = o.Id,
                Text = o.Text,
                IsCorrect = o.IsCorrect
            }).ToList()
        };
    }

    public async Task<List<QuestionResponse>> GetQuestionsByModuleAsync(Guid moduleId)
    {
        return await _context.Questions
            .Where(q => q.ModuleId == moduleId)
            .Include(q => q.Skill)
            .Include(q => q.Options)
            .Select(q => new QuestionResponse
            {
                Id = q.Id,
                Text = q.Text,
                Type = q.Type.ToString(),
                Difficulty = q.Difficulty.ToString(),
                SkillName = q.Skill.Name,
                IsAIGenerated = q.IsAIGenerated,
                Options = q.Options.Select(o => new QuestionOptionResponse
                {
                    Id = o.Id,
                    Text = o.Text,
                    IsCorrect = o.IsCorrect
                }).ToList()
            })
            .ToListAsync();
    }

    public async Task<bool> DeleteQuestionAsync(Guid questionId, Guid requestingUserId)
    {
        var question = await _context.Questions
            .Include(q => q.Module)
            .ThenInclude(m => m.Course)
            .FirstOrDefaultAsync(q => q.Id == questionId);

        if (question is null)
        {
            return false;
        }

        if (question.Module.Course.CreatedByUserId != requestingUserId)
        {
            throw new UnauthorizedAccessException("Only the trainer who owns this course can delete its questions.");
        }

        _context.Questions.Remove(question);
        await _context.SaveChangesAsync();
        return true;
    }
}