using Microsoft.AspNetCore.Mvc;

namespace MeuSite.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UploadsController : ControllerBase
{
    private readonly IWebHostEnvironment _env;
    public UploadsController(IWebHostEnvironment env) => _env = env;

    [HttpPost]
    [RequestSizeLimit(8_000_000)]
    public async Task<IActionResult> Enviar(IFormFile arquivo)
    {
        if (arquivo is null || arquivo.Length == 0)
            return BadRequest("Nenhum arquivo enviado.");

        var permitidos = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        var ext = Path.GetExtension(arquivo.FileName).ToLowerInvariant();
        if (!permitidos.Contains(ext))
            return BadRequest("Formato não permitido. Use jpg, png, gif ou webp.");

        var pasta = Path.Combine(_env.WebRootPath, "uploads");
        Directory.CreateDirectory(pasta);

        var nome = $"{Guid.NewGuid():N}{ext}";
        var caminho = Path.Combine(pasta, nome);

        using (var stream = System.IO.File.Create(caminho))
            await arquivo.CopyToAsync(stream);

        return Ok(new { url = $"/uploads/{nome}" });
    }
}
