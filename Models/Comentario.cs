namespace MeuSite.Models;

public class Comentario
{
    public int Id { get; set; }
    public string Autor { get; set; } = string.Empty;
    public string Texto { get; set; } = string.Empty;
    public DateTime DataCriacao { get; set; } = DateTime.Now;
    public int PostId { get; set; }
    public Post? Post { get; set; }
}
