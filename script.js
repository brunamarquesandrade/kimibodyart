// número que recebe os pedidos
const WHATSAPP = "5553981067056";

// preço 0 aparece como "a consultar"
const produtos = [
  { nome: "Argola espiral", categoria: "Argolas", foto: "img/argola-espiral.jpg", preco: 0 },
  { nome: "Argola com correntes", categoria: "Argolas", foto: "img/argola-correntes.jpg", preco: 0 },
  { nome: "Argolas estrela", categoria: "Argolas", foto: "img/argolas-estrela.jpg", preco: 0 },
  { nome: "Topo morcego", categoria: "Topos", foto: "img/topo-morcego.jpg", preco: 0 },
  { nome: "Coração com espinhos", categoria: "Argolas", foto: "img/coracao-espinhos.jpg", preco: 0 },
  { nome: "Pingente lua e estrela", categoria: "Correntes e pingentes", foto: "img/pingente-lua.jpg", preco: 0 },
  { nome: "Corrente dourada", categoria: "Ouro", foto: "img/corrente-dourada.jpg", preco: 0 },
  { nome: "Spikes para sobrancelha", categoria: "Transversal", foto: "img/spikes.jpg", preco: 0 }
];

const sacola = {}; // { posição do produto: quantidade }
const pegar = (id) => document.getElementById(id);
const linkZap = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

function formatarPreco(valor) {
  if (!valor) return "Preço a consultar";
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function mostrarProdutos(categoria) {
  let html = "";

  produtos.forEach((produto, i) => {
    if (categoria !== "Tudo" && produto.categoria !== categoria) return;
    html += `
      <article class="card">
        <img src="${produto.foto}" alt="${produto.nome}">
        <p>${produto.nome}<br>${formatarPreco(produto.preco)}</p>
        <button data-add="${i}">Adicionar à sacola</button>
      </article>`;
  });

  // algumas pastas ainda não têm peças
  if (!html) {
    const link = linkZap("Quero ver o catálogo de " + categoria);
    html = `<p>Peças de ${categoria} sob consulta. <a href="${link}" target="_blank" rel="noopener">Pedir pelo WhatsApp</a></p>`;
  }

  pegar("grid").innerHTML = html;

  document.querySelectorAll("#filtros button").forEach((botao) => {
    botao.classList.toggle("on", botao.textContent === categoria);
  });
}

function atualizarSacola() {
  const itens = Object.entries(sacola);
  let quantidade = 0;
  let total = 0;
  let faltaPreco = false;
  let html = "";

  itens.forEach(([i, qtd]) => {
    const produto = produtos[i];
    quantidade += qtd;
    total += qtd * produto.preco;
    if (!produto.preco) faltaPreco = true;
    html += `<div class="item"><span>${qtd}x ${produto.nome}</span><button data-del="${i}" aria-label="Remover um">−</button></div>`;
  });

  pegar("qtd").textContent = quantidade;
  pegar("itens").innerHTML = html || "<p>Sua sacola está vazia.</p>";

  if (!itens.length) pegar("total").textContent = "";
  else if (faltaPreco) pegar("total").textContent = "Total a confirmar";
  else pegar("total").textContent = "Total: " + formatarPreco(total);
}

// botões de filtro
const categorias = ["Tudo", ...new Set(produtos.map((p) => p.categoria))];
categorias.forEach((categoria) => {
  const botao = document.createElement("button");
  botao.textContent = categoria;
  botao.onclick = () => mostrarProdutos(categoria);
  pegar("filtros").appendChild(botao);
});

// pastas levam para o catálogo já filtrado
document.querySelectorAll(".pasta").forEach((pasta) => {
  pasta.onclick = () => {
    mostrarProdutos(pasta.dataset.cat);
    pegar("catalogo").scrollIntoView({ behavior: "smooth" });
  };
});

// adicionar e remover da sacola
document.addEventListener("click", (evento) => {
  const { add, del } = evento.target.dataset;

  if (add !== undefined) {
    sacola[add] = (sacola[add] || 0) + 1;
    atualizarSacola();
    pegar("sacola").classList.add("aberto");
  }

  if (del !== undefined) {
    sacola[del]--;
    if (sacola[del] === 0) delete sacola[del];
    atualizarSacola();
  }
});

pegar("abrir").onclick = () => pegar("sacola").classList.add("aberto");
pegar("fechar").onclick = () => pegar("sacola").classList.remove("aberto");

pegar("finalizar").onclick = () => {
  const itens = Object.entries(sacola);
  if (!itens.length) return;

  const pedido = itens.map(([i, qtd]) => `${qtd}x ${produtos[i].nome}`).join("\n");
  window.open(linkZap("Olá! Quero encomendar:\n" + pedido), "_blank");
};

mostrarProdutos("Tudo");
atualizarSacola();

// seções aparecem conforme a rolagem
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => e.isIntersecting && e.target.classList.add("visivel"));
  });
  document.querySelectorAll("section").forEach((secao) => {
    secao.classList.add("surge");
    observador.observe(secao);
  });
}
