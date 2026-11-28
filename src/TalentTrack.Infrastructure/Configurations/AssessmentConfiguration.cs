using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Configurations;

public class AssessmentConfiguration : IEntityTypeConfiguration<Assessment>
{
    public void Configure(EntityTypeBuilder<Assessment> builder)
    {
        builder.Property(a => a.Title).IsRequired().HasMaxLength(200);

        builder.HasMany(a => a.AssessmentQuestions)
            .WithOne(aq => aq.Assessment)
            .HasForeignKey(aq => aq.AssessmentId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(a => a.Attempts)
            .WithOne(at => at.Assessment)
            .HasForeignKey(at => at.AssessmentId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}