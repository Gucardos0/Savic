/* SAVIC — scripts do site institucional */

/** Menu responsivo (celular) */
function iniciarMenu() {
  const botao = document.querySelector('.menu-botao');
  const menu = document.getElementById('menu');

  const alternar = (aberto) => {
    menu.classList.toggle('aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  };

  botao.addEventListener('click', () => alternar(!menu.classList.contains('aberto')));
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => alternar(false)));
}

/** Animação de entrada dos elementos ao rolar a página */
function iniciarRevelacao() {
  const alvos = document.querySelectorAll('.revelar');
  alvos.forEach((el) => el.classList.add('revelar'));

  if (!('IntersectionObserver' in window)) {
    alvos.forEach((el) => el.classList.add('visivel'));
    return;
  }

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('visivel');
      observador.unobserve(entrada.target);
    });
  }, { threshold: 0.15 });

  alvos.forEach((el) => observador.observe(el));
}

/** Botões "voluntário" e "parceiro" já escolhem o assunto do formulário */
function iniciarAtalhosDeAssunto() {
  const campo = document.getElementById('assunto');
  document.querySelectorAll('[data-assunto]').forEach((link) => {
    link.addEventListener('click', () => { campo.value = link.dataset.assunto; });
  });
}

/** Projetos: ao clicar no cartão, abre a janela com os detalhes */
function iniciarProjetos() {
  const janelas = document.querySelectorAll('dialog.projeto');

  document.querySelectorAll('.card[data-abrir]').forEach((card) => {
    card.addEventListener('click', () => {
      document.getElementById(card.dataset.abrir).showModal();
      document.body.classList.add('travado');
    });
  });

  janelas.forEach((janela) => {
    janela.querySelectorAll('[data-fechar]').forEach((el) => el.addEventListener('click', () => janela.close()));
    // Clique fora do conteúdo (no fundo escuro) também fecha
    janela.addEventListener('click', (evento) => { if (evento.target === janela) janela.close(); });
    janela.addEventListener('close', () => document.body.classList.remove('travado'));
  });
}

/** Cria a janela de foto ampliada, caso ela não esteja no HTML */
function criarLightbox() {
  const janela = document.createElement('dialog');
  janela.className = 'lightbox';
  janela.id = 'lightbox';
  janela.setAttribute('aria-label', 'Foto ampliada');
  janela.innerHTML = `
    <button class="lightbox__fechar" type="button" data-fechar-foto aria-label="Fechar foto">&times;</button>
    <button class="lightbox__nav lightbox__nav--anterior" type="button" data-anterior aria-label="Foto anterior">&#8249;</button>
    <div class="lightbox__quadro"></div>
    <button class="lightbox__nav lightbox__nav--proxima" type="button" data-proxima aria-label="Próxima foto">&#8250;</button>
    <p class="lightbox__rodape"><span class="lightbox__legenda"></span><span class="lightbox__contador"></span></p>`;
  document.body.append(janela);
  return janela;
}

/** Galeria: ao clicar em uma foto, ela abre ampliada, com setas para navegar */
function iniciarGaleria() {
  const lightbox = document.getElementById('lightbox') || criarLightbox();
  const quadro = lightbox.querySelector('.lightbox__quadro');
  const legenda = lightbox.querySelector('.lightbox__legenda');
  const contador = lightbox.querySelector('.lightbox__contador');
  const anterior = lightbox.querySelector('[data-anterior]');
  const proxima = lightbox.querySelector('[data-proxima]');
  let itens = [];
  let atual = 0;

  const mostrar = (indice) => {
    atual = (indice + itens.length) % itens.length;
    const item = itens[atual];
    const imagem = item.querySelector('img');
    quadro.replaceChildren();

    if (imagem) {
      const ampliada = document.createElement('img');
      ampliada.src = imagem.dataset.grande || imagem.src;
      ampliada.alt = imagem.alt;
      quadro.append(ampliada);
      legenda.textContent = imagem.alt;
    } else {
      const vazio = document.createElement('div');
      vazio.className = 'foto lightbox__vazio';
      vazio.textContent = item.textContent.trim();
      quadro.append(vazio);
      legenda.textContent = '';
    }
    contador.textContent = `${atual + 1} / ${itens.length}`;
  };

  document.querySelectorAll('.galeria').forEach((galeria) => {
    const lista = [...galeria.querySelectorAll('.galeria__item')];
    lista.forEach((item, indice) => item.addEventListener('click', () => {
      itens = lista;
      anterior.hidden = proxima.hidden = lista.length < 2;
      mostrar(indice);
      lightbox.showModal();
    }));
  });

  anterior.addEventListener('click', () => mostrar(atual - 1));
  proxima.addEventListener('click', () => mostrar(atual + 1));
  lightbox.querySelector('[data-fechar-foto]').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('keydown', (evento) => {
    if (evento.key === 'ArrowLeft') mostrar(atual - 1);
    if (evento.key === 'ArrowRight') mostrar(atual + 1);
  });
  // Clicar no fundo escuro também fecha
  lightbox.addEventListener('click', (evento) => {
    if (evento.target === lightbox || evento.target === quadro) lightbox.close();
  });
}

/** Carrossel de projetos: setas, barra de progresso e estado das setas */
function iniciarCarrossel() {
  const carrossel = document.querySelector('.carrossel');
  if (!carrossel) return;

  const lista = carrossel.querySelector('.cards');
  const topo = document.querySelector('.projetos__topo');
  const anterior = document.querySelector('[data-carrossel="anterior"]');
  const proximo = document.querySelector('[data-carrossel="proximo"]');
  const barra = carrossel.querySelector('.carrossel__progresso span');
  const folga = 4;

  const atualizar = () => {
    const maximo = lista.scrollWidth - lista.clientWidth;
    const semRolagem = maximo <= folga;
    carrossel.toggleAttribute('data-sem-rolagem', semRolagem);
    topo.toggleAttribute('data-sem-rolagem', semRolagem);
    anterior.disabled = lista.scrollLeft <= folga;
    proximo.disabled = lista.scrollLeft >= maximo - folga;
    barra.style.width = `${(lista.clientWidth / lista.scrollWidth) * 100}%`;
    barra.style.transform = `translateX(${(lista.scrollLeft / lista.clientWidth) * 100}%)`;
  };

  const mover = (sentido) => {
    const cartao = lista.querySelector('.card');
    const passo = cartao.offsetWidth + parseFloat(getComputedStyle(lista).columnGap || 0);
    const visiveis = Math.max(1, Math.floor(lista.clientWidth / passo));
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    lista.scrollBy({ left: sentido * passo * visiveis, behavior: reduzido ? 'auto' : 'smooth' });
  };

  anterior.addEventListener('click', () => mover(-1));
  proximo.addEventListener('click', () => mover(1));
  lista.addEventListener('scroll', atualizar, { passive: true });
  window.addEventListener('resize', atualizar);
  atualizar();
}

/** Vídeo: toca na própria página quando houver endereço de incorporação (data-embed) */
function iniciarVideo() {
  const player = document.querySelector('.video__player');
  if (!player || !player.dataset.embed) return;

  player.addEventListener('click', (evento) => {
    evento.preventDefault();
    const quadro = document.createElement('iframe');
    quadro.src = player.dataset.embed;
    quadro.title = 'Vídeo sobre a SAVIC';
    quadro.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    quadro.allowFullscreen = true;
    player.replaceChildren(quadro);
  }, { once: true });
}

/** Formulário de contato (envio via Formspree) */
function iniciarFormulario() {
  const form = document.getElementById('formulario');
  const status = form.querySelector('.formulario__status');
  const botao = form.querySelector('button[type="submit"]');
  const textoBotao = botao.textContent;

  const mostrar = (mensagem, tipo) => {
    status.textContent = mensagem;
    status.className = `formulario__status ${tipo}`;
  };

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    let valido = true;
    form.querySelectorAll('[required]').forEach((campo) => {
      const ok = campo.checkValidity();
      campo.classList.toggle('invalido', !ok);
      if (!ok) valido = false;
    });
    if (!valido) return mostrar('Preencha todos os campos com um e-mail válido.', 'erro');

    botao.disabled = true;
    botao.textContent = 'Enviando...';

    try {
      const resposta = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!resposta.ok) throw new Error(`Erro ${resposta.status}`);
      form.reset();
      mostrar('Mensagem enviada. Obrigado pelo contato!', 'ok');
    } catch (erro) {
      console.error('Falha ao enviar o formulário:', erro);
      mostrar('Não foi possível enviar. Tente novamente ou escreva para savic.savic.org@gmail.com.', 'erro');
    } finally {
      botao.disabled = false;
      botao.textContent = textoBotao;
    }
  });
}

document.getElementById('ano').textContent = new Date().getFullYear();
[iniciarMenu, iniciarRevelacao, iniciarAtalhosDeAssunto, iniciarVideo, iniciarProjetos, iniciarCarrossel, iniciarGaleria, iniciarFormulario]
  .forEach((funcao) => {
    try { funcao(); } catch (erro) { console.error(`Erro em ${funcao.name}:`, erro); }
  });