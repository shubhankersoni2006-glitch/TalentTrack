using Microsoft.EntityFrameworkCore;
using TalentTrack.Application.DTOs.Modules;
using TalentTrack.Application.Interfaces;
using TalentTrack.Domain.Entities;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class ModuleService : IModuleService
{
  private readonly AppDbContext _context;

  public ModuleService(AppDbContext context)
  {
    _context = context;
  }

  public async Task<ModuleResponse> CreateModuleAsync(Guid courseId, CreateModuleRequest request, Guid requestingUserId)
  {
    var course = await _context.Courses.FindAsync(courseId);
    if (course is null)
    {
      throw new KeyNotFoundException("Course not found.");
    }

    if (course.CreatedByUserId != requestingUserId)
    {
      throw new UnauthorizedAccessException("Only the trainer who owns this course can add modules.");
    }

    var module = new Module
    {
      Title = request.Title,
      Order = request.Order,
      CourseId = courseId
    };

    _context.Modules.Add(module);
    await _context.SaveChangesAsync();

    return new ModuleResponse
    {
      Id = module.Id,
      Title = module.Title,
      Order = module.Order,
      CourseId = module.CourseId
    };
  }

  public async Task<List<ModuleResponse>> GetModulesByCourseAsync(Guid courseId)
  {
    return await _context.Modules
        .Where(m => m.CourseId == courseId)
        .OrderBy(m => m.Order)
        .Select(m => new ModuleResponse
        {
          Id = m.Id,
          Title = m.Title,
          Order = m.Order,
          CourseId = m.CourseId
        })
        .ToListAsync();
  }

  public async Task<bool> DeleteModuleAsync(Guid moduleId, Guid requestingUserId)
  {
    var module = await _context.Modules
        .Include(m => m.Course)
        .FirstOrDefaultAsync(m => m.Id == moduleId);

    if (module is null)
    {
      return false;
    }

    if (module.Course.CreatedByUserId != requestingUserId)
    {
      throw new UnauthorizedAccessException("Only the trainer who owns this course can delete its modules.");
    }

    _context.Modules.Remove(module);
    await _context.SaveChangesAsync();
    return true;
  }
}

