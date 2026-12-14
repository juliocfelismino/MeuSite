using MeuSite.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // Garante que a pasta do banco exista antes de criar o arquivo
    var conn = db.Database.GetConnectionString();
    if (!string.IsNullOrWhiteSpace(conn))
    {
        var cs = new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder(conn);
        var caminho = Path.GetFullPath(cs.DataSource, app.Environment.ContentRootPath);
        var pasta = Path.GetDirectoryName(caminho);
        if (!string.IsNullOrEmpty(pasta))
            Directory.CreateDirectory(pasta);
    }

    db.Database.EnsureCreated();
}

// Garante que a pasta de uploads exista
Directory.CreateDirectory(Path.Combine(app.Environment.WebRootPath, "uploads"));

app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();

app.Run();
