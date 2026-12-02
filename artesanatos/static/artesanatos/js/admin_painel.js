document.addEventListener("DOMContentLoaded", () => {
    const hamburgerBtn = document.getElementById("hamburger-btn");
    const hamburgerMenu = document.getElementById("hamburger-menu");
    const menuIrCadastrar = document.getElementById("menu-ir-cadastrar");
    const menuIrConsultar = document.getElementById("menu-ir-consultar");

    const secaoCadastrar = document.getElementById("secao-cadastrar");
    const secaoConsultar = document.getElementById("secao-consultar");
    const categoriasContainer = document.getElementById("categorias-container");

    const formularioCriar = document.getElementById("formulario-criar");
    const inputImagemCriar = document.getElementById("imagem");
    const previewCriarWrap = document.getElementById("preview-criar-wrap");
    const previewCriar = document.getElementById("preview-criar");
    const mensagemErro = document.getElementById("mensagem");
    const mensagemSucesso = document.getElementById("sucesso");

    const buscaInput = document.getElementById("busca");
    const btnLimparBusca = document.getElementById("btn-limpar-busca");
    const formConsultaId = document.getElementById("form-consulta-id");
    const consultaIdInput = document.getElementById("consulta-id");
    const mensagemConsulta = document.getElementById("mensagem-consulta");
    const consultaResultado = document.getElementById("consulta-resultado");
    const consultaDetalhes = document.getElementById("consulta-detalhes");

    const modalEditar = document.getElementById("modal-editar");
    const formularioEditar = document.getElementById("formulario-editar");
    const editId = document.getElementById("edit-id");
    const editDescricao = document.getElementById("edit-descricao");
    const editClassificacao = document.getElementById("edit-classificacao");
    const editQuant = document.getElementById("edit-quant");
    const editDisponivel = document.getElementById("edit-disponivel");
    const editImagem = document.getElementById("edit-imagem");
    const previewEditWrap = document.getElementById("preview-edit-wrap");
    const previewEdit = document.getElementById("preview-edit");
    const removerImagemRow = document.getElementById("remover-imagem-row");
    const editRemoverImagem = document.getElementById("edit-remover-imagem");
    const mensagemEditar = document.getElementById("mensagem-editar");

    function mostrarAlerta(elemento, texto) {
        elemento.textContent = texto;
        elemento.classList.toggle("visible", Boolean(texto));
    }

    function mostrarSucesso(texto) {
        mostrarAlerta(mensagemErro, "");
        mostrarAlerta(mensagemSucesso, texto);
        if (texto) {
            setTimeout(() => mostrarAlerta(mensagemSucesso, ""), 3500);
        }
    }

    // Menu Hambúrguer
    if (hamburgerBtn && hamburgerMenu) {
        hamburgerBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const aberto = hamburgerMenu.classList.toggle("open");
            hamburgerBtn.setAttribute("aria-expanded", String(aberto));
        });

        document.addEventListener("click", (e) => {
            if (!hamburgerMenu.contains(e.target) && e.target !== hamburgerBtn) {
                hamburgerMenu.classList.remove("open");
                hamburgerBtn.setAttribute("aria-expanded", "false");
            }
        });
    }

    if (menuIrCadastrar) {
        menuIrCadastrar.addEventListener("click", () => {
            hamburgerMenu.classList.remove("open");
            secaoCadastrar.scrollIntoView({ behavior: "smooth", block: "start" });
            document.getElementById("descricao").focus();
        });
    }

    if (menuIrConsultar) {
        menuIrConsultar.addEventListener("click", () => {
            hamburgerMenu.classList.remove("open");
            secaoConsultar.scrollIntoView({ behavior: "smooth", block: "start" });
            buscaInput.focus();
        });
    }

    // Pré-visualização de imagem
    inputImagemCriar.addEventListener("change", () => {
        const arquivo = inputImagemCriar.files[0];
        if (arquivo) {
            previewCriar.src = URL.createObjectURL(arquivo);
            previewCriarWrap.classList.add("visible");
        } else {
            previewCriar.removeAttribute("src");
            previewCriarWrap.classList.remove("visible");
        }
    });

    editImagem.addEventListener("change", () => {
        const arquivo = editImagem.files[0];
        if (arquivo) {
            previewEdit.src = URL.createObjectURL(arquivo);
            previewEditWrap.classList.add("visible");
            editRemoverImagem.checked = false;
        }
    });

    // Criar card de produto (admin)
    function criarCardProduto(item) {
        const card = document.createElement("article");
        card.className = "product-card" + (item.disponivel ? "" : " indisponivel");

        const media = document.createElement("div");
        media.className = "card-media";
        media.onclick = () => abrirModalEdicao(item);

        if (item.imagem) {
            const img = document.createElement("img");
            img.src = item.imagem;
            img.alt = item.descricao;
            media.appendChild(img);
        } else {
            media.appendChild(criarPlaceholderSvg());
        }

        const badgeId = document.createElement("span");
        badgeId.className = "badge-id";
        badgeId.textContent = "#" + item.id;

        const badgeStatus = document.createElement("span");
        badgeStatus.className = "badge-status " + (item.disponivel ? "badge-disponivel" : "badge-indisponivel");
        badgeStatus.textContent = item.disponivel ? "Disponível" : "Indisponível";

        media.append(badgeId, badgeStatus);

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
        meta.textContent = `Estoque: ${item.quant} ${item.quant === 1 ? "unidade" : "unidades"}`;

        body.append(categoria, titulo, meta);

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const btnToggle = document.createElement("button");
        btnToggle.type = "button";
        btnToggle.className = "btn btn-toggle btn-sm";
        btnToggle.textContent = item.disponivel ? "Indisponibilizar" : "Disponibilizar";
        btnToggle.onclick = () => alternarDisponibilidade(item);

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "btn btn-secondary btn-sm";
        btnEditar.textContent = "Editar";
        btnEditar.onclick = () => abrirModalEdicao(item);

        const btnDeletar = document.createElement("button");
        btnDeletar.type = "button";
        btnDeletar.className = "btn btn-danger btn-sm";
        btnDeletar.textContent = "Deletar";
        btnDeletar.onclick = () => deletarArtesanato(item);

        actions.append(btnToggle, btnEditar, btnDeletar);
        card.append(media, body, actions);
        return card;
    }

    // Agrupar e renderizar carrosséis por categoria (conforme protótipo)
    function renderizarPorCategorias(itens) {
        categoriasContainer.innerHTML = "";

        if (itens.length === 0) {
            const vazio = document.createElement("div");
            vazio.className = "empty-state";
            vazio.textContent = "Nenhum artesanato encontrado.";
            categoriasContainer.appendChild(vazio);
            return;
        }

        const grupos = new Map();
        for (const item of itens) {
            const chave = item.classificacao || "Outros";
            if (!grupos.has(chave)) grupos.set(chave, []);
            grupos.get(chave).push(item);
        }

        for (const [categoria, lista] of grupos.entries()) {
            const secao = document.createElement("section");
            secao.className = "category-section";

            const heading = document.createElement("div");
            heading.className = "category-heading";

            const titulo = document.createElement("div");
            titulo.className = "category-badge-title";
            const nomeSpan = document.createElement("span");
            nomeSpan.textContent = categoria;
            const countSpan = document.createElement("span");
            countSpan.className = "category-count";
            countSpan.textContent = `${lista.length} ${lista.length === 1 ? "item" : "itens"}`;
            titulo.append(nomeSpan, countSpan);

            const controls = document.createElement("div");
            controls.className = "carousel-controls";

            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "carousel-btn";
            prevBtn.setAttribute("aria-label", `Anterior em ${categoria}`);
            prevBtn.textContent = "‹";

            const nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "carousel-btn";
            nextBtn.setAttribute("aria-label", `Próximo em ${categoria}`);
            nextBtn.textContent = "›";

            controls.append(prevBtn, nextBtn);
            heading.append(titulo, controls);

            const wrapper = document.createElement("div");
            wrapper.className = "carousel-wrapper";

            const viewport = document.createElement("div");
            viewport.className = "carousel-viewport";

            const track = document.createElement("div");
            track.className = "carousel-track";

            for (const item of lista) {
                const slide = document.createElement("div");
                slide.className = "carousel-slide";
                slide.appendChild(criarCardProduto(item));
                track.appendChild(slide);
            }

            const dots = document.createElement("div");
            dots.className = "carousel-dots";

            viewport.appendChild(track);
            wrapper.append(viewport, dots);
            secao.append(heading, wrapper);
            categoriasContainer.appendChild(secao);

            inicializarCarrossel({
                track,
                prevBtn,
                nextBtn,
                dotsContainer: dots,
                totalSlides: lista.length,
            });
        }
    }

    async function carregarArtesanatos() {
        const termo = buscaInput.value.trim();
        const url = termo ? `${API_ARTESANATOS}?busca=${encodeURIComponent(termo)}` : API_ARTESANATOS;
        const resposta = await fetch(url);
        const dados = await resposta.json();
        renderizarPorCategorias(dados.artesanatos || []);
    }

    // Cadastrar (POST /api/artesanatos/)
    formularioCriar.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mostrarAlerta(mensagemErro, "");

        const descricao = document.getElementById("descricao").value;
        const classificacao = document.getElementById("classificacao").value;
        const quant = document.getElementById("quant").value;
        const disponivel = document.getElementById("disponivel").checked;
        const arquivo = inputImagemCriar.files[0];

        let opcoes;
        if (arquivo) {
            const formData = new FormData();
            formData.append("descricao", descricao);
            formData.append("classificacao", classificacao);
            formData.append("quant", quant);
            formData.append("disponivel", String(disponivel));
            formData.append("imagem", arquivo);
            opcoes = { method: "POST", body: formData };
        } else {
            opcoes = {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    descricao,
                    classificacao,
                    quant,
                    disponivel,
                }),
            };
        }

        const resposta = await fetch(API_ARTESANATOS, opcoes);
        const dados = await resposta.json();

        if (resposta.status === 201) {
            formularioCriar.reset();
            document.getElementById("disponivel").checked = true;
            previewCriar.removeAttribute("src");
            previewCriarWrap.classList.remove("visible");
            mostrarSucesso(`"${dados.descricao}" cadastrado com sucesso!`);
            await carregarArtesanatos();
        } else {
            mostrarAlerta(mensagemErro, dados.erro || "Erro ao cadastrar artesanato.");
        }
    });

    // Consultar por ID (GET /api/artesanatos/<id>/)
    function renderizarResultadoConsulta(dados) {
        consultaDetalhes.innerHTML = "";
        if (dados.imagem) {
            const img = document.createElement("img");
            img.className = "consulta-thumb";
            img.src = dados.imagem;
            img.alt = dados.descricao;
            consultaDetalhes.appendChild(img);
        }

        const info = document.createElement("div");
        info.style.flex = "1";

        const cat = document.createElement("span");
        cat.className = "card-category";
        cat.textContent = dados.classificacao;

        const titulo = document.createElement("h3");
        titulo.style.margin = "6px 0 4px";
        titulo.textContent = `#${dados.id} — ${dados.descricao}`;

        const detalhe = document.createElement("p");
        detalhe.style.margin = "0 0 10px";
        detalhe.style.color = "var(--text-muted)";
        detalhe.textContent = `Quantidade: ${dados.quant} | Status: ${dados.disponivel ? "Disponível" : "Indisponível"}`;

        const botoes = document.createElement("div");
        botoes.className = "row-inline";

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.className = "btn btn-secondary btn-sm";
        btnEditar.textContent = "Editar";
        btnEditar.onclick = () => abrirModalEdicao(dados);

        const btnDeletar = document.createElement("button");
        btnDeletar.type = "button";
        btnDeletar.className = "btn btn-danger btn-sm";
        btnDeletar.textContent = "Deletar";
        btnDeletar.onclick = () => deletarArtesanato(dados);

        botoes.append(btnEditar, btnDeletar);
        info.append(cat, titulo, detalhe, botoes);
        consultaDetalhes.appendChild(info);
        consultaResultado.classList.add("visible");
    }

    formConsultaId.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mostrarAlerta(mensagemConsulta, "");
        const id = consultaIdInput.value.trim();

        if (!id) {
            consultaResultado.classList.remove("visible");
            mostrarAlerta(mensagemConsulta, "Informe um ID para consultar.");
            return;
        }

        const resposta = await fetch(`${API_ARTESANATOS}${encodeURIComponent(id)}/`);
        const dados = await resposta.json();

        if (!resposta.ok) {
            consultaResultado.classList.remove("visible");
            mostrarAlerta(mensagemConsulta, dados.erro || "Artesanato não encontrado.");
            return;
        }

        renderizarResultadoConsulta(dados);
    });

    // Alterar disponibilidade rápida (PUT)
    async function alternarDisponibilidade(item) {
        const resposta = await fetch(`${API_ARTESANATOS}${item.id}/`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ disponivel: !item.disponivel }),
        });
        if (resposta.ok) {
            mostrarSucesso(`Status de "${item.descricao}" atualizado.`);
            await carregarArtesanatos();
        }
    }

    // Modal de Edição (PUT)
    function abrirModalEdicao(item) {
        mostrarAlerta(mensagemEditar, "");
        editId.value = item.id;
        editDescricao.value = item.descricao;
        const temOpcao = Array.from(editClassificacao.options).some(
            (opt) => opt.value === item.classificacao
        );
        if (!temOpcao && item.classificacao) {
            const extra = document.createElement("option");
            extra.value = item.classificacao;
            extra.textContent = item.classificacao;
            editClassificacao.appendChild(extra);
        }
        editClassificacao.value = item.classificacao || "Outros";
        editQuant.value = item.quant;
        editDisponivel.checked = Boolean(item.disponivel);
        editImagem.value = "";
        editRemoverImagem.checked = false;

        if (item.imagem) {
            previewEdit.src = item.imagem;
            previewEditWrap.classList.add("visible");
            removerImagemRow.style.display = "flex";
        } else {
            previewEdit.removeAttribute("src");
            previewEditWrap.classList.remove("visible");
            removerImagemRow.style.display = "none";
        }

        modalEditar.classList.add("open");
    }

    function fecharModalEdicao() {
        modalEditar.classList.remove("open");
    }

    document.getElementById("fechar-modal").addEventListener("click", fecharModalEdicao);
    document.getElementById("cancelar-editar").addEventListener("click", fecharModalEdicao);
    modalEditar.addEventListener("click", (e) => {
        if (e.target === modalEditar) fecharModalEdicao();
    });

    formularioEditar.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        mostrarAlerta(mensagemEditar, "");

        const id = editId.value;
        const arquivo = editImagem.files[0];

        let opcoes;
        if (arquivo) {
            const formData = new FormData();
            formData.append("descricao", editDescricao.value);
            formData.append("classificacao", editClassificacao.value);
            formData.append("quant", editQuant.value);
            formData.append("disponivel", String(editDisponivel.checked));
            formData.append("imagem", arquivo);
            opcoes = { method: "PUT", body: formData };
        } else {
            opcoes = {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    descricao: editDescricao.value,
                    classificacao: editClassificacao.value,
                    quant: editQuant.value,
                    disponivel: editDisponivel.checked,
                    remover_imagem: editRemoverImagem.checked,
                }),
            };
        }

        const resposta = await fetch(`${API_ARTESANATOS}${id}/`, opcoes);
        const dados = await resposta.json();

        if (resposta.ok) {
            fecharModalEdicao();
            mostrarSucesso(`"${dados.descricao}" atualizado com sucesso!`);
            if (consultaResultado.classList.contains("visible") && Number(consultaIdInput.value) === dados.id) {
                renderizarResultadoConsulta(dados);
            }
            await carregarArtesanatos();
        } else {
            mostrarAlerta(mensagemEditar, dados.erro || "Erro ao atualizar artesanato.");
        }
    });

    // Deletar (DELETE)
    async function deletarArtesanato(item) {
        if (!confirm(`Deseja realmente deletar "${item.descricao}"?`)) {
            return;
        }
        const resposta = await fetch(`${API_ARTESANATOS}${item.id}/`, { method: "DELETE" });
        if (resposta.status === 204) {
            if (consultaResultado.classList.contains("visible") && Number(consultaIdInput.value) === item.id) {
                consultaResultado.classList.remove("visible");
            }
            mostrarSucesso(`"${item.descricao}" deletado com sucesso.`);
            await carregarArtesanatos();
        }
    }

    // Busca em tempo real
    let buscaTimer;
    buscaInput.addEventListener("input", () => {
        clearTimeout(buscaTimer);
        buscaTimer = setTimeout(carregarArtesanatos, 220);
    });

    if (btnLimparBusca) {
        btnLimparBusca.addEventListener("click", () => {
            buscaInput.value = "";
            consultaIdInput.value = "";
            consultaResultado.classList.remove("visible");
            mostrarAlerta(mensagemConsulta, "");
            carregarArtesanatos();
        });
    }

    carregarArtesanatos();
});
