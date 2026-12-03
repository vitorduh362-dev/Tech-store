// Tech Store — funcionalidades do trabalho final PWF

// Função auxiliar para localizar elementos pelo ID.
function getById(id) {
  return document.getElementById(id);
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function mostrarErro(elemento, mensagem) {
  elemento.innerHTML = `<p class="erro">${mensagem}</p>`;
}

function validarNumero(valor, permitirZero = false) {
  const numero = Number(valor);
  if (valor.trim() === "" || isNaN(numero) || !Number.isFinite(numero)) {
    return false;
  }
  return permitirZero ? numero >= 0 : numero > 0;
}

// 1 a 4 — cálculo, desconto por quantidade, frete e forma de pagamento.
function calcularCompra(evento) {
  evento.preventDefault();

  const preco = Number(getById("produto").value);
  const quantidadeTexto = getById("quantidade").value;
  const quantidade = parseInt(quantidadeTexto, 10);
  const cupom = getById("cupom").value.trim().toUpperCase();
  const entrega = getById("entrega").value;
  const pagamento = getById("pagamento").value;
  const resultado = getById("resultadoCompra");

  if (quantidadeTexto.trim() === "" || isNaN(quantidade) ||
      !Number.isInteger(Number(quantidadeTexto)) || quantidade <= 0 || quantidade > 99) {
    mostrarErro(resultado, "Informe uma quantidade inteira entre 1 e 99.");
    return;
  }

  const subtotal = preco * quantidade;
  let percentualDesconto = 0;

  if (quantidade >= 5) {
    percentualDesconto = 10;
  } else if (quantidade >= 3) {
    percentualDesconto = 5;
  }

  const descontoQuantidade = subtotal * percentualDesconto / 100;
  const valorComDesconto = subtotal - descontoQuantidade;

  // Frete grátis a partir de R$ 200 ou com cupom FRETE, exceto entrega expressa.
  let frete = 20;
  let mensagemFrete = "Frete: R$ 20,00";

  if (entrega !== "expressa" && (valorComDesconto >= 200 || cupom === "FRETE")) {
    frete = 0;
    mensagemFrete = "Frete grátis";
  } else if (entrega === "expressa") {
    frete = 35;
    mensagemFrete = "Entrega expressa: R$ 35,00";
  }

  const totalAntesPagamento = valorComDesconto + frete;
  let totalFinal = totalAntesPagamento;
  let mensagemPagamento = "";

  // switch obrigatório para identificar a forma de pagamento.
  switch (pagamento) {
    case "pix":
      totalFinal = totalAntesPagamento * 0.95;
      mensagemPagamento = "Desconto de 5% no Pix";
      break;
    case "debito":
      mensagemPagamento = "Débito: sem alteração";
      break;
    case "credito":
      totalFinal = totalAntesPagamento * 1.03;
      mensagemPagamento = "Acréscimo de 3% no crédito";
      break;
    default:
      mostrarErro(resultado, "Selecione uma forma de pagamento válida.");
      return;
  }

  resultado.innerHTML = `
    <h3>Resumo da compra</h3>
    <div class="linha-resumo"><span>Subtotal (${quantidade} unidade(s))</span><strong>${formatarMoeda(subtotal)}</strong></div>
    <div class="linha-resumo"><span>Desconto por quantidade (${percentualDesconto}%)</span><strong>${formatarMoeda(descontoQuantidade)}</strong></div>
    <div class="linha-resumo"><span>${mensagemFrete}</span><strong>${formatarMoeda(frete)}</strong></div>
    <div class="linha-resumo"><span>${mensagemPagamento}</span><strong>${formatarMoeda(totalFinal - totalAntesPagamento)}</strong></div>
    <div class="linha-resumo total"><span>Total final</span><strong>${formatarMoeda(totalFinal)}</strong></div>
    <p class="sucesso">Simulação realizada com sucesso.</p>
  `;
}

// 5 — for para apresentar parcelamentos de 1 a 12 vezes sem juros.
function calcularParcelas() {
  const valorTexto = getById("valorParcelar").value;
  const resultado = getById("resultadoParcelas");

  if (!validarNumero(valorTexto)) {
    mostrarErro(resultado, "Informe um valor numérico maior que zero.");
    return;
  }

  const valor = Number(valorTexto);
  let lista = "<strong>Opções disponíveis:</strong><ul>";

  for (let parcela = 1; parcela <= 12; parcela++) {
    const valorParcela = valor / parcela;
    lista += `<li>${parcela}x de ${formatarMoeda(valorParcela)} — total ${formatarMoeda(valor)}</li>`;
  }

  lista += "</ul>";
  resultado.innerHTML = lista;
}

// 6 — while para calcular os depósitos mensais necessários.
function planejarCompra() {
  const metaTexto = getById("metaCompra").value;
  const economiaTexto = getById("economiaMensal").value;
  const resultado = getById("resultadoPlanejamento");

  if (!validarNumero(metaTexto) || !validarNumero(economiaTexto)) {
    mostrarErro(resultado, "Informe valores numéricos maiores que zero nos dois campos.");
    return;
  }

  const meta = Number(metaTexto);
  const economia = Number(economiaTexto);
  let acumulado = 0;
  let mes = 0;
  let demonstrativo = "<strong>Economia mês a mês:</strong><ul>";

  while (acumulado < meta && mes < 1200) {
    mes++;
    acumulado += economia;
    demonstrativo += `<li>Mês ${mes}: ${formatarMoeda(acumulado)}</li>`;
  }

  if (acumulado >= meta) {
    resultado.innerHTML = `${demonstrativo}</ul><p class="resultado-positivo"><strong>Tempo necessário: ${mes} mês(es).</strong></p>`;
  } else {
    mostrarErro(resultado, "Não foi possível concluir o planejamento dentro do limite de 1.200 meses.");
  }
}

function limparSimulador() {
  getById("formCompra").reset();
  getById("quantidade").value = "";
  getById("resultadoCompra").innerHTML = "<h3>Resumo da compra</h3><p>O resultado aparecerá aqui após a simulação.</p>";
  getById("valorParcelar").value = "";
  getById("resultadoParcelas").innerText = "";
  getById("metaCompra").value = "";
  getById("economiaMensal").value = "";
  getById("resultadoPlanejamento").innerText = "";
}

// Personalização da saudação.
getById("formNome").addEventListener("submit", function(evento) {
  evento.preventDefault();
  const nome = getById("nomeUsuario").value.trim();
  if (nome === "") {
    getById("saudacao").innerText = "Digite seu nome para receber uma saudação.";
  } else {
    getById("saudacao").innerText = `Olá, ${nome}! Boas compras na Tech Store.`;
  }
});

// Alternância entre tema escuro e claro.
getById("btnTema").addEventListener("click", function() {
  document.body.classList.toggle("tema-claro");
  const temaClaroAtivo = document.body.classList.contains("tema-claro");
  getById("btnTema").innerText = temaClaroAtivo ? "Tema escuro" : "Tema claro";
});

// Exibir ou ocultar informações complementares.
getById("btnInformacoes").addEventListener("click", function() {
  const secao = getById("informacoes");
  const estaOculta = secao.hidden;
  secao.hidden = !estaOculta;
  getById("btnInformacoes").innerText = estaOculta ? "Ocultar informações" : "Mostrar informações";
});

// Eventos das ferramentas.
getById("formCompra").addEventListener("submit", calcularCompra);
getById("btnParcelar").addEventListener("click", calcularParcelas);
getById("btnPlanejar").addEventListener("click", planejarCompra);
getById("btnLimparCompra").addEventListener("click", limparSimulador);

// Limpeza geral de campos e resultados da aplicação.
getById("btnLimparTudo").addEventListener("click", function() {
  limparSimulador();
  getById("formNome").reset();
  getById("saudacao").innerText = "Personalize sua experiência informando seu nome.";
});
