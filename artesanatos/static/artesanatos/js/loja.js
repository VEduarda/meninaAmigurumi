document.addEventListener("DOMContentLoaded", () => {
    const track = document.getElementById("public-carousel-track");
    const prevBtn = document.getElementById("public-prev");
    const nextBtn = document.getElementById("public-next");
    const dotsContainer = document.getElementById("public-dots");
    const vazioEl = document.getElementById("public-empty");
    const countProdutosEl = document.getElementById("loja-qtd-produtos");
    const countCategoriasEl = document.getElementById("loja-qtd-categorias");

    const modalDetalhe = document.getElementById("modal-detalhe-publico");
    const detalheConteudo = document.getElementById("detalhe-publico-conteudo");
    const fecharDetalheBtn = document.getElementById("fechar-detalhe-publico");

    function abrirDetalhe(item) {
        detalheConteudo.innerHTML = "";

        if (item.imagem) {
            const img = document.createElement("img");
            img.className = "detail-modal-img";
            img.src = item.imagem;
            img.alt = item.descricao;
            detalheConteudo.appendChild(img);
        }

        const cat = document.createElement("span");
        cat.className = "card-category";
        cat.textContent = item.classificacao;

        const titulo = document.createElement("h3");
        titulo.style.margin = "10px 0 6px";
        titulo.textContent = item.descricao;

        const estoque = document.createElement("p");
        estoque.style.margin = "0 0 8px";
        estoque.style.color = "var(--text-muted)";
        estoque.textContent = `Disponível em estoque: ${item.quant} ${item.quant === 1 ? "unidade" : "unidades"}.`;

        const dica = document.createElement("p");
        dica.style.margin = "0";
        dica.style.fontSize = "0.9rem";
        dica.textContent = "Para encomendar ou saber mais sobre esta peça, entre em contato pelos canais abaixo.";

        detalheConteudo.append(cat, titulo, estoque, dica);
        modalDetalhe.classList.add("open");
    }

    if (fecharDetalheBtn) {
        fecharDetalheBtn.onclick = () => modalDetalhe.classList.remove("open");
    }
    if (modalDetalhe) {
        modalDetalhe.addEventListener("click", (e) => {
            if (e.target === modalDetalhe) modalDetalhe.classList.remove("open");
        });
    }

    async function carregarVitrine() {
        try {
            const resposta = await fetch(API_ARTESANATOS);
            const dados = await resposta.json();
            const disponiveis = (dados.artesanatos || []).filter((item) => item.disponivel);

            if (countProdutosEl) {
                countProdutosEl.textContent = disponiveis.length;
            }
            if (countCategoriasEl) {
                const categorias = new Set(disponiveis.map((item) => item.classificacao));
                countCategoriasEl.textContent = categorias.size;
            }

            track.innerHTML = "";

            if (disponiveis.length === 0) {
                vazioEl.style.display = "block";
                inicializarCarrossel({
                    track,
                    prevBtn,
                    nextBtn,
                    dotsContainer,
                    totalSlides: 0,
                });
                return;
            }

            vazioEl.style.display = "none";

            for (const item of disponiveis) {
                const slide = document.createElement("div");
                slide.className = "carousel-slide";

                const card = document.createElement("article");
                card.className = "product-card";

                const media = document.createElement("div");
                media.className = "card-media";
                media.onclick = () => abrirDetalhe(item);

                if (item.imagem) {
                    const img = document.createElement("img");
                    img.src = item.imagem;
                    img.alt = item.descricao;
                    media.appendChild(img);
                } else {
                    media.appendChild(criarPlaceholderSvg());
                }

                const badgeStatus = document.createElement("span");
                badgeStatus.className = "badge-status badge-disponivel";
                badgeStatus.textContent = "Disponível";
                media.appendChild(badgeStatus);

                const body = document.createElement("div");
                body.className = "card-body";

                const categoria = document.createElement("span");
                categoria.className = "card-category";
                categoria.textContent = item.classificacao;

                const titulo = document.createElement("h3");
                titulo.className = "card-title";
                titulo.textContent = item.descricao;

                const meta = document.createElement("p");
                meta.className = "card-meta";
                meta.textContent = `${item.quant} ${item.quant === 1 ? "unidade disponível" : "unidades disponíveis"}`;

                body.append(categoria, titulo, meta);

                const actions = document.createElement("div");
                actions.className = "card-actions";
                const btnVer = document.createElement("button");
                btnVer.type = "button";
                btnVer.className = "btn btn-secondary btn-sm";
                btnVer.textContent = "Ver detalhes";
                btnVer.onclick = () => abrirDetalhe(item);
                actions.appendChild(btnVer);

                card.append(media, body, actions);
                slide.appendChild(card);
                track.appendChild(slide);
            }

            inicializarCarrossel({
                track,
                prevBtn,
                nextBtn,
                dotsContainer,
                totalSlides: disponiveis.length,
            });
        } catch (erro) {
            vazioEl.textContent = "Não foi possível carregar os produtos no momento.";
            vazioEl.style.display = "block";
        }
    }

    carregarVitrine();
});
