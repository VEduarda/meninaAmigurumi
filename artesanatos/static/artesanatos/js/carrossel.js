const API_ARTESANATOS = "/api/artesanatos/";

function criarPlaceholderSvg(texto = "Sem imagem") {
    const box = document.createElement("div");
    box.className = "placeholder-img";
    box.innerHTML = `
        <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="3"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <path d="M21 15l-5-5L5 21"></path>
        </svg>
    `;
    const span = document.createElement("span");
    span.textContent = texto;
    box.appendChild(span);
    return box;
}

function slidesPorTela() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 920) return 2;
    return 3;
}

function inicializarCarrossel({ track, prevBtn, nextBtn, dotsContainer, totalSlides }) {
    let indice = 0;

    function atualizar() {
        const visiveis = slidesPorTela();
        const maxIndice = Math.max(0, totalSlides - visiveis);
        if (indice > maxIndice) indice = maxIndice;

        const primeiroSlide = track.querySelector(".carousel-slide");
        if (primeiroSlide) {
            const gap = 18;
            const largura = primeiroSlide.getBoundingClientRect().width + gap;
            track.style.transform = `translateX(-${indice * largura}px)`;
        } else {
            track.style.transform = "translateX(0)";
        }

        if (prevBtn) prevBtn.disabled = indice <= 0;
        if (nextBtn) nextBtn.disabled = indice >= maxIndice;

        if (dotsContainer) {
            dotsContainer.innerHTML = "";
            const totalPaginas = maxIndice + 1;
            if (totalPaginas > 1) {
                for (let i = 0; i < totalPaginas; i++) {
                    const dot = document.createElement("button");
                    dot.type = "button";
                    dot.className = "carousel-dot" + (i === indice ? " active" : "");
                    dot.setAttribute("aria-label", `Slide ${i + 1}`);
                    dot.onclick = () => {
                        indice = i;
                        atualizar();
                    };
                    dotsContainer.appendChild(dot);
                }
            }
        }
    }

    if (prevBtn) {
        prevBtn.onclick = () => {
            if (indice > 0) {
                indice -= 1;
                atualizar();
            }
        };
    }

    if (nextBtn) {
        nextBtn.onclick = () => {
            const maxIndice = Math.max(0, totalSlides - slidesPorTela());
            if (indice < maxIndice) {
                indice += 1;
                atualizar();
            }
        };
    }

    window.addEventListener("resize", atualizar);
    requestAnimationFrame(atualizar);
}
