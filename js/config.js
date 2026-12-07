/**
 * RESENHA DO LUKINHAS — Configuração Central do Site
 * --------------------------------------------------------------------------
 * Edite este arquivo para atualizar agenda de shows, número de WhatsApp para
 * contratações, links das plataformas, blocos musicais, fotos e contatos.
 * Tudo aqui reflete automaticamente na página sem precisar mexer no HTML.
 */

window.RESENHA_CONFIG = {
  brand: {
    name: "Resenha do Lukinhas",
    shortName: "Resenha do Lukinhas",
    heroWord: "RESENHA",
    handle: "@resenhadolukinhas",
    origin: "Todo o Brasil",
    tagline: "Do pagode entre amigos pro coro da pista inteira."
  },

  links: {
    instagram: "https://www.instagram.com/resenhadolukinhas/",
    linktree: "https://linktr.ee/ResenhadoLukinhas",
    youtube: "https://www.youtube.com/@resenhadolukinhas",
    spotify: "https://open.spotify.com/intl-pt/artist/4m2Z0E2xzxwUzBKgOifWQk",
    apple: "https://music.apple.com/br/artist/resenha-do-lukinhas/1824717958",
    deezer: "https://www.deezer.com/br/artist/335041371",
    soundcloud: "https://soundcloud.com/resenhadolukinhas",
    tiktok: "https://www.tiktok.com/@resenhadolukinhas",
    whatsapp:
      "https://api.whatsapp.com/send?phone=5551983175662&text=Ol%C3%A1%2C%20gostaria%20de%20maiores%20informa%C3%A7%C3%B5es%20para%20contratar%20a%20Resenha%20do%20Lukinhas%20para%20meu%20evento!"
  },

  booking: {
    // Para ativar o envio direto no WhatsApp, informe DDI + DDD + número
    // apenas com dígitos. Exemplo para Porto Alegre/RS: "5551999999999"
    whatsappNumber: "5551983175662",
    fallbackLabel: "Linktree Oficial"
  },

  featuredVideo: {
    title: "BLOCO 03 — AO VIVO",
    subtitle: "ÚLTIMO LANÇAMENTO • RESENHA DO LUKINHAS",
    youtubeId: "s53zyRjDhR4",
    thumbnail: "https://i.ytimg.com/vi/s53zyRjDhR4/maxresdefault.jpg",
    fallbackThumbnail: "assets/images/lukinhas-video-thumb.jpg",
    trackIndex: 2,
    youtubeUrl: "https://www.youtube.com/watch?v=s53zyRjDhR4"
  },

  tracks: [
    {
      id: "bloco-01",
      number: "01",
      shortTitle: "Meu Erro • Palpite",
      title: "Bloco 01 — Ao Vivo",
      subtitle: "Meu Erro • Amor Eterno • Caça e Caçador • Sobrenatural • Palavras ao Vento • Palpite • Mal Acostumado • Caixa Postal",
      duration: "09:57",
      mood: "Ao Vivo",
      accent: "#E01923",
      audioSrc: "assets/audio/bloco-01.mp3",
      cover: "assets/images/cover-bloco-1.jpg",
      listenUrl: "https://www.youtube.com/watch?v=9LOibVbGLas"
    },
    {
      id: "bloco-02",
      number: "02",
      shortTitle: "Cheia de Manias • Liberdade",
      title: "Bloco 02 — Ao Vivo",
      subtitle: "Essa Tal Liberdade • É Tarde Demais • Que Se Chama Amor • Meu Jeito de Ser • Tô Fazendo Falta • Cheia de Manias",
      duration: "08:30",
      mood: "Ao Vivo",
      accent: "#F7C600",
      audioSrc: "assets/audio/bloco-02.mp3",
      cover: "assets/images/cover-bloco-2.jpg",
      listenUrl: "https://www.youtube.com/watch?v=171ih3omqBE"
    },
    {
      id: "bloco-03",
      number: "03",
      shortTitle: "Perfume • Temporal",
      title: "Bloco 03 — Ao Vivo",
      subtitle: "Perfume • Temporal • Mina de Fé • Só no Final • Radar • Um Minuto • Pura Adrenalina • Toda Noite Eu",
      duration: "11:39",
      mood: "Ao Vivo",
      accent: "#4A6B2F",
      audioSrc: "assets/audio/bloco-03.mp3",
      cover: "assets/images/cover-bloco-3.jpg",
      listenUrl: "https://www.youtube.com/watch?v=s53zyRjDhR4"
    },
    {
      id: "bloco-04",
      number: "04",
      shortTitle: "Sou o Cara • Tchau e Bença",
      title: "Bloco 04 — Ao Vivo",
      subtitle: "Sou o Cara pra Você • Que Situação • Para de Pirraça • Eternamente Feliz • A Gente Pega Fogo • É de Arrepiar • Pro Meu Mundo Girar • Tchau e Bença • Vergonha na Cara",
      duration: "10:53",
      mood: "Ao Vivo",
      accent: "#F7C600",
      audioSrc: "assets/audio/bloco-04.mp3",
      cover: "assets/images/cover-bloco-4.jpg",
      listenUrl: "https://www.youtube.com/watch?v=rXP868Bw4lY"
    }
  ],

  agenda: [
    {
      id: "show-poa",
      variant: "olive",
      month: "DEZEMBRO",
      event: "TARDEZINHA NA ORLA",
      day: "05",
      uf: "RS",
      city: "PORTO ALEGRE",
      status: "Roda 360°",
      ctaAction: "instagram"
    },
    {
      id: "show-viamao",
      variant: "forest",
      month: "DEZEMBRO",
      event: "RODA DA RESENHA",
      day: "12",
      uf: "RS",
      city: "VIAMÃO",
      status: "Pagode Completo",
      ctaAction: "instagram"
    },
    {
      id: "show-xangrila",
      variant: "olive",
      month: "DEZEMBRO",
      event: "SUNSET PÉ NA AREIA",
      day: "19",
      uf: "RS",
      city: "XANGRI-LÁ",
      status: "Litoral Norte",
      ctaAction: "linktree"
    },
    {
      id: "show-canoas",
      variant: "forest",
      month: "DEZEMBRO",
      event: "PAGODE NO QUINTAL",
      day: "26",
      uf: "RS",
      city: "CANOAS",
      status: "Especial da Casa",
      ctaAction: "instagram"
    },
    {
      id: "show-capao",
      variant: "olive",
      month: "DEZEMBRO",
      event: "ESPECIAL DE VERÃO",
      day: "27",
      uf: "RS",
      city: "CAPÃO DA CANOA",
      status: "Temporada",
      ctaAction: "linktree"
    },
    {
      id: "show-privado",
      variant: "forest",
      month: "JANEIRO",
      event: "DATA ABERTA P/ EVENTOS",
      day: "02",
      uf: "RS",
      city: "SUA CIDADE",
      status: "Reserve Agora",
      ctaAction: "booking"
    }
  ],

  showFormats: [
    {
      id: "roda-360",
      badge: "Mais Pedido",
      accent: "yellow",
      title: "Roda 360° — A Verdadeira Resenha",
      duration: "2h a 3h de show",
      description:
        "O público colado com a banda em formato circular, clima de quintal moderno e interação do começo ao último acorde.",
      highlights: [
        "Repertório personalizado (90s, 2000 e atuais)",
        "Formato dinâmico para bares, sunset e festas",
        "Estrutura enxuta com pressão sonora de palco"
      ]
    },
    {
      id: "palco-festival",
      badge: "Alto Impacto",
      accent: "red",
      title: "Show de Palco & Festival",
      duration: "1h30 a 2h30 de show",
      description:
        "Entrada de impacto, medleys sem deixar a pista esfriar e dinâmica feita para levantar grandes públicos.",
      highlights: [
        "Blocos contínuos com viradas de energia",
        "Ideal para casas noturnas, feiras e festivais",
        "Presença de palco extrovertida e comunicativa"
      ]
    },
    {
      id: "casamentos-aniversarios",
      badge: "Celebração",
      accent: "green",
      title: "Casamentos & Aniversários",
      duration: "2h a 4h (com intervalos)",
      description:
        "Transformamos a pista da sua festa no melhor momento da noite, unindo gerações no mesmo refrão.",
      highlights: [
        "Acolhimento de pedidos especiais dos anfitriões",
        "Transição suave do acústico ao baile pra frente",
        "Pontualidade e alinhamento técnico completo"
      ]
    },
    {
      id: "corporativo-formaturas",
      badge: "Eventos",
      accent: "olive",
      title: "Corporativo & Formaturas",
      duration: "Formato sob medida",
      description:
        "Energia positiva e zero monotonia para confraternizações, lançamentos e bailes de formatura em todo o Brasil.",
      highlights: [
        "Equipe preparada para rider e cronograma rígido",
        "Clima alto-astral para equipes e convidados",
        "Atendimento ágil via Linktree / WhatsApp"
      ]
    }
  ],

  gallery: [
    {
      id: "gal-0",
      image: "assets/images/show-palco-aberto.jpg",
      alt: "Lukinhas de braços abertos no palco com o banjo diante da multidão",
      tag: "Show Ao Vivo",
      caption: "Braços abertos no palco com a galera lotando a pista."
    },
    {
      id: "gal-show-1",
      image: "assets/images/show-palco-luz.jpg",
      alt: "Lukinhas tocando banjo sorrindo sob luzes roxas no palco",
      tag: "Energia de Palco",
      caption: "Banjo estralando e sorriso solto no meio do show."
    },
    {
      id: "gal-show-2",
      image: "assets/images/show-palco-banjo.jpg",
      alt: "Lukinhas de óculos escuros sorrindo e tocando banjo no palco",
      tag: "Resenha Ao Vivo",
      caption: "Alto-astral e pagode pra frente em qualquer palco."
    },
    {
      id: "gal-show-3",
      image: "assets/images/show-palco-voz.jpg",
      alt: "Lukinhas cantando ao microfone com o banjo e percussão ao fundo",
      tag: "Coro da Galera",
      caption: "Voz, banjo e percussão puxando o refrão com a pista inteira."
    },
    {
      id: "gal-1",
      image: "assets/images/foto-01.jpg",
      alt: "Lukinhas erguendo o banjo no estúdio com camiseta preta da Resenha",
      tag: "Palco & Banjo",
      caption: "Lukinhas puxando o coro com o banjo lá no alto."
    },
    {
      id: "gal-2",
      image: "assets/images/foto-02.jpg",
      alt: "Lukinhas sorrindo e tocando banjo sentado com camiseta amarela",
      tag: "Energia Solar",
      caption: "Sorriso solto e cavaco estralando do começo ao fim."
    },
    {
      id: "gal-3",
      image: "assets/images/foto-03.jpg",
      alt: "Lukinhas de camiseta branca sorrindo e apontando para a câmera",
      tag: "Resenha Pra Frente",
      caption: "Conexão direta com a galera que canta junto."
    },
    {
      id: "gal-4",
      image: "assets/images/foto-04.jpg",
      alt: "Lukinhas de camiseta azul comemorando com o punho erguido",
      tag: "Clima de Roda",
      caption: "Quando o refrão pega e ninguém fica parado."
    },
    {
      id: "gal-5",
      image: "assets/images/foto-05.jpg",
      alt: "Lukinhas em estúdio segurando o banjo e olhando para a câmera",
      tag: "Ensaio Oficial",
      caption: "Preparando os novos blocos ao vivo para os palcos."
    },
    {
      id: "gal-6",
      image: "assets/images/foto-06.jpg",
      alt: "Lukinhas sentado tocando banjo com visual descontraído",
      tag: "Bastidores",
      caption: "Samba de raiz com pegada moderna do começo ao fim."
    }
  ],

  contacts: [
    {
      badge: "SHOWS",
      lines: [
        {
          text: "WhatsApp: (51) 98317-5662",
          href: "https://api.whatsapp.com/send?phone=5551983175662&text=Ol%C3%A1%2C%20gostaria%20de%20maiores%20informa%C3%A7%C3%B5es%20para%20contratar%20a%20Resenha%20do%20Lukinhas%20para%20meu%20evento!"
        },
        {
          text: "linktr.ee/ResenhadoLukinhas",
          href: "https://linktr.ee/ResenhadoLukinhas"
        },
        "Shows em todo o Brasil"
      ]
    },
    {
      badge: "IMPRENSA",
      lines: [
        {
          text: "@resenhadolukinhas",
          href: "https://www.instagram.com/resenhadolukinhas/"
        },
        "Press kit, entrevistas & releases"
      ]
    },
    {
      badge: "PARCERIAS",
      lines: [
        "DM no Instagram ou WhatsApp",
        "Festas, marcas & collabs em todo o Brasil"
      ]
    }
  ]
};
