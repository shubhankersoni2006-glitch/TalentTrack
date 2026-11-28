using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using TalentTrack.Application.DTOs.Auth;
using TalentTrack.Domain.Enums;
using TalentTrack.Infrastructure.Persistence;
using TalentTrack.Infrastructure.Services;
using Xunit;

namespace TalentTrack.Tests;

public class AuthServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static IConfiguration CreateConfig()
    {
        var settings = new Dictionary<string, string?>
        {
            { "Jwt:Key", "Test-Secret-Key-For-Unit-Tests-Only-Not-Used-In-Production" },
            { "Jwt:Issuer", "TestIssuer" },
            { "Jwt:Audience", "TestAudience" },
            { "Jwt:ExpiryMinutes", "60" }
        };
        return new ConfigurationBuilder().AddInMemoryCollection(settings).Build();
    }

    [Fact]
    public async Task RegisterAsync_WithValidData_CreatesUserAndReturnsToken()
    {
        var context = CreateContext();
        var service = new AuthService(context, CreateConfig());

        var request = new RegisterRequest
        {
            FullName = "Test Trainer",
            Email = "test.trainer@example.com",
            Password = "SecurePass123!",
            Role = "Trainer"
        };

        var result = await service.RegisterAsync(request);

        Assert.NotNull(result.Token);
        Assert.Equal("Test Trainer", result.FullName);
        Assert.Equal("Trainer", result.Role);
    }

    [Fact]
    public async Task RegisterAsync_WithDuplicateEmail_ThrowsException()
    {
        var context = CreateContext();
        var service = new AuthService(context, CreateConfig());

        var request = new RegisterRequest
        {
            FullName = "First User",
            Email = "duplicate@example.com",
            Password = "SecurePass123!",
            Role = "Trainee"
        };

        await service.RegisterAsync(request);

        var duplicateRequest = new RegisterRequest
        {
            FullName = "Second User",
            Email = "duplicate@example.com",
            Password = "AnotherPass456!",
            Role = "Trainee"
        };

        await Assert.ThrowsAsync<InvalidOperationException>(() => service.RegisterAsync(duplicateRequest));
    }

    [Fact]
    public async Task RegisterAsync_HashesPasswordCorrectly()
    {
        var context = CreateContext();
        var service = new AuthService(context, CreateConfig());

        var request = new RegisterRequest
        {
            FullName = "Hash Test",
            Email = "hashtest@example.com",
            Password = "PlainTextPassword123!",
            Role = "Trainee"
        };

        await service.RegisterAsync(request);

        var storedUser = await context.Users.FirstAsync(u => u.Email == "hashtest@example.com");

        Assert.NotEqual("PlainTextPassword123!", storedUser.PasswordHash);
        Assert.True(BCrypt.Net.BCrypt.Verify("PlainTextPassword123!", storedUser.PasswordHash));
    }

    [Fact]
    public async Task LoginAsync_WithCorrectCredentials_ReturnsToken()
    {
        var context = CreateContext();
        var service = new AuthService(context, CreateConfig());

        await service.RegisterAsync(new RegisterRequest
        {
            FullName = "Login Test",
            Email = "logintest@example.com",
            Password = "CorrectPassword123!",
            Role = "Trainee"
        });

        var result = await service.LoginAsync(new LoginRequest
        {
            Email = "logintest@example.com",
            Password = "CorrectPassword123!"
        });

        Assert.NotNull(result.Token);
    }

    [Fact]
    public async Task LoginAsync_WithWrongPassword_ThrowsUnauthorized()
    {
        var context = CreateContext();
        var service = new AuthService(context, CreateConfig());

        await service.RegisterAsync(new RegisterRequest
        {
            FullName = "Wrong Pass Test",
            Email = "wrongpass@example.com",
            Password = "CorrectPassword123!",
            Role = "Trainee"
        });

        await Assert.ThrowsAsync<UnauthorizedAccessException>(() => service.LoginAsync(new LoginRequest
        {
            Email = "wrongpass@example.com",
            Password = "WrongPassword999!"
        }));
    }
}
