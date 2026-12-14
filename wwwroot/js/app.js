const api = "/api";
let postAtual = null;

const lista = document.getElementById("lista-posts");
const detalhe = document.getElementById("detalhe-post");
const secaoPosts = document.getElementById("posts");
const secaoNovo = document.getElementById("novo");


async function carregarPosts() {
  const res = await fetch(`${api}/posts`);
  const posts = await res.json();
  lista.innerHTML = posts.map(p => `
    <article class="card">
      ${p.imagemUrl ? `<div class="foto"><img src="${p.imagemUrl}" alt="${p.titulo}" /></div>` : ""}
      <div class="card-corpo">
        <h3>${p.titulo}</h3>
        <p class="tags">${new Date(p.dataPublicacao).toLocaleDateString("pt-BR")} · ${p.comentarios.length} comentário(s)</p>
        <p>${p.resumo}</p>
        <div class="acoes">
          <button onclick="abrirPost(${p.id})">Ler mais</button>
          <button class="secundario" onclick="editarPost(${p.id})">Editar</button>
          <button class="perigo" onclick="excluirPost(${p.id})">Excluir</button>
        </div>
      </div>
    </article>
  `).join("") || '<p class="vazio">Nenhum post ainda.</p>';
}

function preverImagem(e) {
  const img = document.getElementById("previa-imagem");
  const file = e.target.files[0];
  if (!file) {
    img.style.display = "none";
    img.removeAttribute("src");
    return;
  }
  img.src = URL.createObjectURL(file);
  img.style.display = "block";
}


async function enviarImagem() {
  const input = document.getElementById("novo-imagem");
  if (!input.files.length) return null;

  const dados = new FormData();
  dados.append("arquivo", input.files[0]);

  const res = await fetch(`${api}/uploads`, { method: "POST", body: dados });
  if (!res.ok) throw new Error("Falha no upload da imagem");
  const json = await res.json();
  return json.url;
}

async function salvarPost(e) {
  e.preventDefault();
  const msg = document.getElementById("msg-post");
  const id = document.getElementById("post-id").value;
  const editando = id !== "";

  msg.textContent = editando ? "Salvando..." : "Publicando...";

  try {
    const imagemNova = await enviarImagem();

    const corpo = {
      id: editando ? Number(id) : 0,
      titulo: document.getElementById("novo-titulo").value,
      resumo: document.getElementById("novo-resumo").value,
      conteudo: document.getElementById("novo-conteudo").value,
      imagemUrl: imagemNova ?? (editando ? postAtual?.imagemUrl ?? null : null)
    };

    const res = await fetch(
      editando ? `${api}/posts/${id}` : `${api}/posts`,
      {
        method: editando ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo)
      }
    );

    if (!res.ok) throw new Error();

    limparFormPost();
    msg.textContent = editando ? "Post atualizado!" : "Post publicado!";
    await carregarPosts();
    secaoPosts.scrollIntoView({ behavior: "smooth" });
  } catch {
    msg.textContent = "Não foi possível salvar. Tente de novo.";
  }
}

async function editarPost(id) {
  const res = await fetch(`${api}/posts/${id}`);
  const p = await res.json();
  postAtual = p;

  document.getElementById("post-id").value = p.id;
  document.getElementById("novo-titulo").value = p.titulo;
  document.getElementById("novo-resumo").value = p.resumo;
  document.getElementById("novo-conteudo").value = p.conteudo;
  document.getElementById("novo-imagem").value = "";

  const previa = document.getElementById("previa-imagem");
  if (p.imagemUrl) {
    previa.src = p.imagemUrl;
    previa.style.display = "block";
  } else {
    previa.style.display = "none";
    previa.removeAttribute("src");
  }

  

  document.getElementById("titulo-form").textContent = "Editar post";
  document.getElementById("btn-salvar").textContent = "Salvar alterações";
  document.getElementById("msg-post").textContent = "";

  detalhe.hidden = true;
  secaoPosts.hidden = false;
  secaoNovo.hidden = false;

  secaoNovo.scrollIntoView({ behavior: "smooth" });
}

function limparFormPost() {
  document.getElementById("post-id").value = "";
  document.getElementById("novo-titulo").value = "";
  document.getElementById("novo-resumo").value = "";
  document.getElementById("novo-conteudo").value = "";
  document.getElementById("novo-imagem").value = "";

  const img = document.getElementById("previa-imagem");
  img.style.display = "none";
  img.removeAttribute("src");

  document.getElementById("titulo-form").textContent = "Novo post";
  document.getElementById("btn-salvar").textContent = "Publicar";
  document.getElementById("msg-post").textContent = "";
  postAtual = null;
}

async function excluirPost(id) {
  if (!confirm("Excluir este post e todos os comentários dele?")) return;
  await fetch(`${api}/posts/${id}`, { method: "DELETE" });
  carregarPosts();
}

async function abrirPost(id) {
  const res = await fetch(`${api}/posts/${id}`);
  postAtual = await res.json();

  secaoPosts.hidden = true;
  secaoNovo.hidden = true;
  detalhe.hidden = false;

  document.getElementById("titulo-post").textContent = postAtual.titulo;
  document.getElementById("data-post").textContent =
    new Date(postAtual.dataPublicacao).toLocaleDateString("pt-BR");
  document.getElementById("conteudo-post").textContent = postAtual.conteudo;

  const foto = document.getElementById("foto-post");
  if (postAtual.imagemUrl) {
    foto.src = postAtual.imagemUrl;
    foto.alt = postAtual.titulo;
    foto.hidden = false;
  } else {
    foto.hidden = true;
    foto.removeAttribute("src");
  }

  renderComentarios();
  detalhe.scrollIntoView({ behavior: "smooth" });
}


function renderComentarios() {
  const box = document.getElementById("comentarios");
  box.innerHTML = postAtual.comentarios.map(c => `
    <div class="comentario">
      <header>
        <strong>${c.autor}</strong>
        <small>${new Date(c.dataCriacao).toLocaleString("pt-BR")}</small>
      </header>
      <p>${c.texto}</p>
      <div class="acoes">
        <button class="secundario" onclick="editarComentario(${c.id})">Editar</button>
        <button class="perigo" onclick="excluirComentario(${c.id})">Excluir</button>
      </div>
    </div>
  `).join("") || '<p class="vazio">Sem comentários ainda.</p>';
}

async function enviarComentario(e) {
  e.preventDefault();
  await fetch(`${api}/comentarios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      autor: document.getElementById("autor").value,
      texto: document.getElementById("texto").value,
      postId: postAtual.id
    })
  });
  document.getElementById("autor").value = "";
  document.getElementById("texto").value = "";
  abrirPost(postAtual.id);
}

async function editarComentario(id) {
  const c = postAtual.comentarios.find(x => x.id === id);
  const novo = prompt("Editar comentário:", c.texto);
  if (!novo) return;
  await fetch(`${api}/comentarios/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...c, texto: novo })
  });
  abrirPost(postAtual.id);
}

async function excluirComentario(id) {
  if (!confirm("Excluir este comentário?")) return;
  await fetch(`${api}/comentarios/${id}`, { method: "DELETE" });
  abrirPost(postAtual.id);
}



function voltar() {
  detalhe.hidden = true;
  secaoPosts.hidden = false;
  secaoNovo.hidden = false;
  carregarPosts();
  secaoPosts.scrollIntoView({ behavior: "smooth" });
}

carregarPosts();
