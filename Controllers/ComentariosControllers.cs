using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MeuSite.Data;
using MeuSite.Models;

namespace MeuSite.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ComentariosController : ControllerBase
{
    private readonly AppDbContext _db;
    public ComentariosController(AppDbContext db) => _db = db;

    [HttpGet("post/{postId:int}")]
    public async Task<ActionResult<List<Comentario>>> PorPost(int postId) =>
        await _db.Comentarios.Where(c => c.PostId == postId)
            .OrderByDescending(c => c.DataCriacao).ToListAsync();

    [HttpPost]
    public async Task<ActionResult<Comentario>> Criar(Comentario comentario)
    {
        if (!await _db.Posts.AnyAsync(p => p.Id == comentario.PostId))
            return BadRequest("Post não encontrado.");

        comentario.Id = 0;
        comentario.DataCriacao = DateTime.Now;
        _db.Comentarios.Add(comentario);
        await _db.SaveChangesAsync();
        return Ok(comentario);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Editar(int id, Comentario comentario)
    {
        if (id != comentario.Id) return BadRequest();
        _db.Entry(comentario).State = EntityState.Modified;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var c = await _db.Comentarios.FindAsync(id);
        if (c is null) return NotFound();
        _db.Comentarios.Remove(c);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
