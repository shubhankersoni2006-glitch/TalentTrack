using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;
using TalentTrack.Application.DTOs.Profiles;
using TalentTrack.Application.Interfaces;
using TalentTrack.Infrastructure.Persistence;

namespace TalentTrack.Infrastructure.Services;

public class ProfileService : IProfileService
{
    private const long MaxFileSize = 2 * 1024 * 1024;
    private static readonly IReadOnlyDictionary<string, string> AllowedImageTypes =
        new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            [".jpg"] = "image/jpeg",
            [".jpeg"] = "image/jpeg",
            [".png"] = "image/png"
        };

    private readonly AppDbContext _context;
    private readonly IHostEnvironment _environment;

    public ProfileService(AppDbContext context, IHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    public async Task<ProfileResponse?> GetProfileAsync(Guid userId)
    {
        var user = await _context.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        return user is null ? null : MapProfile(user);
    }

    public async Task<ProfileResponse> UploadProfilePictureAsync(
        Guid userId,
        Stream fileStream,
        string fileName,
        string contentType,
        long fileSize)
    {
        ValidateFile(fileName, contentType, fileSize);

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new KeyNotFoundException("User not found.");

        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        var storedFileName = $"{Guid.NewGuid():N}{extension}";
        var uploadDirectory = GetUploadDirectory();
        Directory.CreateDirectory(uploadDirectory);

        var filePath = Path.Combine(uploadDirectory, storedFileName);
        await using (var output = File.Create(filePath))
        {
            await fileStream.CopyToAsync(output);
        }

        var previousPath = user.ProfilePicturePath;
        user.ProfilePicturePath = $"/uploads/profile/{storedFileName}";

        try
        {
            await _context.SaveChangesAsync();
        }
        catch
        {
            DeleteStoredFile(user.ProfilePicturePath);
            throw;
        }

        DeleteStoredFile(previousPath);
        return MapProfile(user);
    }

    public async Task RemoveProfilePictureAsync(Guid userId)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId)
            ?? throw new KeyNotFoundException("User not found.");

        var previousPath = user.ProfilePicturePath;
        if (previousPath is null)
        {
            return;
        }

        user.ProfilePicturePath = null;
        await _context.SaveChangesAsync();
        DeleteStoredFile(previousPath);
    }

    private static void ValidateFile(string fileName, string contentType, long fileSize)
    {
        if (fileSize <= 0)
        {
            throw new ArgumentException("Please select an image file.");
        }

        if (fileSize > MaxFileSize)
        {
            throw new ArgumentException("Profile pictures must be 2 MB or smaller.");
        }

        var extension = Path.GetExtension(fileName);
        if (!AllowedImageTypes.TryGetValue(extension, out var expectedContentType)
            || !string.Equals(contentType, expectedContentType, StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException("Only JPG, JPEG, and PNG images are allowed.");
        }
    }

    private string GetUploadDirectory() =>
        Path.Combine(_environment.ContentRootPath, "wwwroot", "uploads", "profile");

    private void DeleteStoredFile(string? profilePicturePath)
    {
        if (string.IsNullOrWhiteSpace(profilePicturePath))
        {
            return;
        }

        var fileName = Path.GetFileName(profilePicturePath);
        var filePath = Path.Combine(GetUploadDirectory(), fileName);
        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }
    }

    private static ProfileResponse MapProfile(TalentTrack.Domain.Entities.User user) => new()
    {
        Id = user.Id,
        FullName = user.FullName,
        Email = user.Email,
        Role = user.Role.ToString(),
        ProfilePicturePath = user.ProfilePicturePath
    };
}
