
/* =====================================
   MABEN - ORGANIZAÇÃO ECONÔMICA
   JAVASCRIPT PRINCIPAL
===================================== */

// CARREGAR DADOS SALVOS

let movimentacoes = [];

try {
    movimentacoes = JSON.parse(
        localStorage.getItem("maben_dados")
    ) || [];
} catch (erro) {
    movimentacoes = [];
}

// ELEMENTOS HTML

const form = document.getElementById("form");
const descricao = document.getElementById("descricao");
const valor = document.getElementById("valor");
const tipo = document.getElementById("tipo");
const categoria = document.getElementById("categoria");
const data = document.getElementById("data");
const lista = document.getElementById("lista");

// DATA ATUAL

data.value = new Date().toLocaleDateString("en-CA");

// FORMATAR MOEDA

function moeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// SALVAR DADOS

function salvar() {
    localStorage.setItem(
        "maben_dados",
        JSON.stringify(movimentacoes)
    );

    atualizar();
}

// ADICIONAR MOVIMENTAÇÃO

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const nome = descricao.value.trim();
    const valorNumerico = Number(valor.value);
    const tipoSelecionado = tipo.value;
    const categoriaSelecionada = categoria.value;
    const dataSelecionada = data.value;

    // VALIDAR CAMPOS

    if (!nome || !dataSelecionada ||
        !Number.isFinite(valorNumerico) ||
        valorNumerico <= 0) {

        alert("Preencha todos os campos corretamente!");
        return;
    }

    // CRIAR MOVIMENTAÇÃO

    const movimentacao = {
        id: Date.now() + Math.random(),
        descricao: nome,
        valor: valorNumerico,
        tipo: tipoSelecionado,
        categoria: categoriaSelecionada,
        data: dataSelecionada
    };

    // ADICIONAR À LISTA

    movimentacoes.push(movimentacao);

    // SALVAR

    salvar();

    // LIMPAR FORMULÁRIO

    form.reset();

    data.value = new Date().toLocaleDateString("en-CA");

});

// EXCLUIR MOVIMENTAÇÃO

function excluir(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir esta movimentação?"
    );

    if (!confirmar) return;

    movimentacoes = movimentacoes.filter(
        item => item.id !== id
    );

    salvar();
}

// ATUALIZAR PAINEL FINANCEIRO

function atualizar() {

    let receitas = 0;
    let despesas = 0;

    // SOMAR RECEITAS E DESPESAS

    movimentacoes.forEach(item => {

        if (item.tipo === "entrada") {
            receitas += Number(item.valor);
        }

        if (item.tipo === "saida") {
            despesas += Number(item.valor);
        }

    });

    const saldo = receitas - despesas;

    // ATUALIZAR VALORES NA TELA

    document.getElementById("saldo").textContent =
        moeda(saldo);

    document.getElementById("receitas").textContent =
        moeda(receitas);

    document.getElementById("despesas").textContent =
        moeda(despesas);

    // ATUALIZAR HISTÓRICO

    lista.innerHTML = "";

    if (movimentacoes.length === 0) {

        lista.innerHTML = `
            <tr>
                <td colspan="6" class="empty">
                    Nenhuma movimentação cadastrada.
                </td>
            </tr>
        `;

        return;
    }

    // ORDENAR POR DATA

    const ordenadas = [...movimentacoes].sort(
        (a, b) => b.data.localeCompare(a.data)
    );

    // MOSTRAR MOVIMENTAÇÕES

    ordenadas.forEach(item => {

        const linha = document.createElement("tr");

        // DESCRIÇÃO

        const tdDescricao = document.createElement("td");
        tdDescricao.textContent = item.descricao;

        // CATEGORIA

        const tdCategoria = document.createElement("td");
        tdCategoria.textContent = item.categoria;

        // DATA

        const tdData = document.createElement("td");
        tdData.textContent = item.data
            .split("-")
            .reverse()
            .join("/");

        // TIPO

        const tdTipo = document.createElement("td");

        const etiqueta = document.createElement("span");

        etiqueta.className = "tag " + item.tipo;

        etiqueta.textContent =
            item.tipo === "entrada" ? "Receita" : "Despesa";

        tdTipo.appendChild(etiqueta);

        // VALOR

        const tdValor = document.createElement("td");

        tdValor.textContent =
            (item.tipo === "entrada" ? "+ " : "- ") +
            moeda(item.valor);

        tdValor.style.color =
            item.tipo === "entrada" ? "#1769AA" : "#D94C62";

        // BOTÃO EXCLUIR

        const tdAcao = document.createElement("td");

        const botao = document.createElement("button");

        botao.textContent = "Excluir";
        botao.className = "delete";

        botao.addEventListener("click", function() {
            excluir(item.id);
        });

        tdAcao.appendChild(botao);

        // ADICIONAR ELEMENTOS À LINHA

        [
            tdDescricao,
            tdCategoria,
            tdData,
            tdTipo,
            tdValor,
            tdAcao
        ].forEach(elemento => {
            linha.appendChild(elemento);
        });

        lista.appendChild(linha);

    });

}

// INICIAR SISTEMA

atualizar();

console.log("MABEN iniciado com sucesso!");
