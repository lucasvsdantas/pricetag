// Pasta das imagens, relativa ao HTML (pages/cartaz.html)
const PASTA_IMG = "../img/";

// Para cada tipo de cartaz: imagem de fundo e altura da faixa do topo (%), por orientação
const MODELOS = {
    DeP: {
        V: { img: "DE_POR_V.jpg", topo: 15.4 },
        H: { img: "DE_POR_H.jpg", topo: 22.7 }
    },
    Aplicativo: {
        V: { img: "app-cartoes-v.png", topo: 25.6 },
        H: { img: "app-cartoes-h.png", topo: 34.1 }
    }
};
// Tipos que reaproveitam o modelo de outro, até ter a imagem própria
MODELOS.Parcelamento = MODELOS.Aplicativo;

function interligar(idCampo, idPreview, padrao = "") {
    const campo = document.getElementById(idCampo);
    const alvo = document.getElementById(idPreview);

    const atualizar = () => alvo.textContent = campo.value || padrao;

    campo.addEventListener("input", atualizar);
    campo.addEventListener("change", atualizar);
    atualizar();
}

// Formato, tipo e campanha: mudam a aparência do cartaz
function atualizarCartaz() {
    const cartaz = document.getElementById("campo-preview");
    const formato = document.getElementById("campo-formato").value;   // ex: "A3V"
    const tipo = document.getElementById("campo-tipo").value;         // ex: "DeP"
    const campanha = document.getElementById("campo-campanha").value; // ex: "Oferta"

    const orientacao = formato.slice(-1);                             // "V" ou "H"

    // Se o tipo ainda não tem modelo cadastrado, usa o DE/POR para o preview não quebrar
    const modelo = (MODELOS[tipo] || MODELOS.DeP)[orientacao];

    // Classes: o CSS usa para tamanho, proporção e cores
    cartaz.className = `cartaz ${formato} ${tipo} ${campanha}`;

    // Imagem e faixa do topo: vêm da tabela
    cartaz.style.backgroundImage = `url(${PASTA_IMG}${modelo.img})`;
    cartaz.style.setProperty("--topo", modelo.topo + "%");
    ajustarPreco();
}

// Menor escala permitida para o preço (0.5 = metade do tamanho original)
const ESCALA_MIN = 0.5;

function ajustarPreco() {
    const preco = document.getElementById("prev-preco");
    const area = preco.parentElement;                 // .prev-conteudo

    // Volta ao estado original para medir o tamanho "natural" do texto
    preco.classList.remove("quebra");
    preco.style.setProperty("--escala", 1);

    // Largura útil = largura da área menos o padding lateral
    const estilo = getComputedStyle(area);
    const disponivel = area.clientWidth
                     - parseFloat(estilo.paddingLeft)
                     - parseFloat(estilo.paddingRight);
    const natural = preco.scrollWidth;

    if (natural <= disponivel) return;                // cabe: mantém o tamanho cheio

    // Arredonda para baixo para evitar estourar por frações de pixel
    const escala = Math.floor((disponivel / natural) * 100) / 100;

    if (escala >= ESCALA_MIN) {
        preco.style.setProperty("--escala", escala);  // reduz a fonte
    } else {
        preco.style.setProperty("--escala", ESCALA_MIN);
        preco.classList.add("quebra");                // limite atingido: permite quebrar
    }
}

function configurarPagina() {
    const formato = document.getElementById("campo-formato").value;   // ex: "A4H"
    const tamanho = formato.slice(0, 2);                              // "A4"
    const orientacao = formato.endsWith("V") ? "portrait" : "landscape";

    let estilo = document.getElementById("estilo-pagina");
    if (!estilo) {
        estilo = document.createElement("style");
        estilo.id = "estilo-pagina";
        document.head.appendChild(estilo);
    }
    estilo.textContent = `@page { size: ${tamanho} ${orientacao}; margin: 0; }`;
}

document.addEventListener("DOMContentLoaded", function () {

    // ----- Campo Preço (máscara + preview) -----
    const campoPreco = document.getElementById("campo-preco");
    const prevPreco = document.getElementById("prev-preco");

    campoPreco.addEventListener("input", function () {
        let valor = this.value.replace(/\D/g, "");

        if (valor === "") {
            this.value = "";
            prevPreco.textContent = "R$ 0,00";
            ajustarPreco();
            return;
        }

        valor = Number(valor) / 100;

        this.value = valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });

        prevPreco.textContent = this.value;
        ajustarPreco();
    });

    // ----- Demais campos de texto -----
    interligar("campo-detalhes", "prev-detalhes", "Nome do produto");
    interligar("campo-complemento", "prev-complemento");

    // ----- Formato, tipo e campanha -----
    ["campo-formato", "campo-tipo", "campo-campanha"].forEach(id =>
        document.getElementById(id).addEventListener("change", atualizarCartaz)
    );
    atualizarCartaz();   // estado inicial
    configurarPagina();


    document.getElementById("btn-pdf").addEventListener("click", () => {
        const tituloOriginal = document.title;
        const nome = document.getElementById("campo-detalhes").value || "cartaz";
        document.title = `Cartaz - ${nome}`;            // vira o nome sugerido do arquivo

        window.print();

        document.title = tituloOriginal;
    });
});