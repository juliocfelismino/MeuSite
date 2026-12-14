namespace MeuSite.Models;

public class Post
{
    public int Id { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Resumo { get; set; } = string.Empty;
    public string Conteudo { get; set; } = string.Empty;
    public string? ImagemUrl { get; set; }
    public DateTime DataPublicacao { get; set; } = DateTime.Now;
    public List<Comentario> Comentarios { get; set; } = new();
}
