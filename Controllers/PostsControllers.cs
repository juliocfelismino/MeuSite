using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MeuSite.Data;
using MeuSite.Models;

namespace MeuSite.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PostsController : ControllerBase
{
    private readonly AppDbContext _db;
    public PostsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<Post>>> Listar() =>
        await _db.Posts.Include(p => p.Comentarios)
            .OrderByDescending(p => p.DataPublicacao).ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Post>> Buscar(int id)
    {
        var post = await _db.Posts.Include(p => p.Comentarios)
            .FirstOrDefaultAsync(p => p.Id == id);
        return post is null ? NotFound() : post;
    }

    [HttpPost]
    public async Task<ActionResult<Post>> Criar(Post post)
    {
        post.Id = 0;
        post.DataPublicacao = DateTime.Now;
        post.Comentarios = new();
        _db.Posts.Add(post);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(Buscar), new { id = post.Id }, post);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Editar(int id, Post post)
    {
        if (id != post.Id) return BadRequest();
        _db.Entry(post).State = EntityState.Modified;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Excluir(int id)
    {
        var post = await _db.Posts.FindAsync(id);
        if (post is null) return NotFound();
        _db.Posts.Remove(post);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
