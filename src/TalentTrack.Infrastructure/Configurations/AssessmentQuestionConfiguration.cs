using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using TalentTrack.Domain.Entities;

namespace TalentTrack.Infrastructure.Configurations;

public class AssessmentQuestionConfiguration : IEntityTypeConfiguration<AssessmentQuestion>
{
    public void Configure(EntityTypeBuilder<AssessmentQuestion> builder)
    {
        builder.HasOne(aq => aq.Question)
            .WithMany(q => q.AssessmentQuestions)
            .HasForeignKey(aq => aq.QuestionId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(aq => new { aq.AssessmentId, aq.QuestionId }).IsUnique();
    }
}