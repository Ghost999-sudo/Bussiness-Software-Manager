using BusinessManagerAPI.Options;
using BusinessManagerAPI.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader());
});

builder.Services.Configure<OpenAIOptions>(
    builder.Configuration.GetSection(OpenAIOptions.SectionName));

builder.Services.AddSingleton<BusinessDataStore>();
builder.Services.AddSingleton<BusinessSummaryService>();
builder.Services.AddScoped<AIService>();

var app = builder.Build();

app.UseCors("AllowAll");
app.MapControllers();

app.Run();
