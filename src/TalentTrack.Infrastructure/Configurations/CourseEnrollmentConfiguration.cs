using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Configurations;

public class CourseEnrollmentConfiguration : IEntityTypeConfiguration<CourseEnrollment>
{
    public void Configure(EntityTypeBuilder<CourseEnrollment> builder)
    {
        builder.HasIndex(e => new { e.CourseId, e.TraineeUserId }).IsUnique();

        builder.HasOne(e => e.Course)
            .WithMany()
            .HasForeignKey(e => e.CourseId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(e => e.TraineeUser)
            .WithMany()
            .HasForeignKey(e => e.TraineeUserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
