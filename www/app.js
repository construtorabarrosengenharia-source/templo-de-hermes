(() => {
  'use strict';

  // =========================================================
  // 1. CONSTANTS, CITIES & PERSISTENT SETTINGS
  // =========================================================
  const CITIES = {
    irece: { key: 'irece', name: 'Irecê, BA', lat: -11.3042, lon: -41.8558, elev: 722 },
    barra: { key: 'barra', name: 'Barra, BA', lat: -11.0894, lon: -43.1417, elev: 405 }
  };

  const DEFAULT_CONFIG = {
    city: 'irece',
    leoBirth: '2025-06-09',
    times: {
      morning: '06:30',
      noon: '12:00',
      evening: '18:00',
      night: '21:00'
    },
    notifsEnabled: true
  };

  const STORAGE_KEYS = {
    config: 'templo_hermes_config_v1',
    logs: 'templo_hermes_logs_v1'
  };

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.config);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_CONFIG,
        ...parsed,
        times: { ...DEFAULT_CONFIG.times, ...(parsed.times || {}) }
      };
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
    }
  }

  function saveConfig(cfg) {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(cfg));
  }

  function loadLogs() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.logs) || '{}');
    } catch {
      return {};
    }
  }

  function saveLogs(logs) {
    localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
  }

  function dateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatTime(date) {
    if (!date || isNaN(date.getTime())) return '--:--';
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }

  function formatFullDatePt(date) {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function dayOfYear(date) {
    const start = new Date(date.getFullYear(), 0, 0);
    const diff = date - start + ((start.getTimezoneOffset() - date.getTimezoneOffset()) * 60000);
    return Math.floor(diff / 86400000);
  }

  // =========================================================
  // 2. HERMETIC, KABBALISTIC & MASONIC MATRICES (WITH PRACTICAL TRANSLATIONS)
  // =========================================================
  const SEFIROT_BY_DOW = [
    {
      dow: 0, planet: 'Sol', planetKey: 'Sun', sefira: 'Tiphereth',
      practical: 'O Centro, a Clareza e a Presença Plena — recarregar a energia e estar inteiro com a família',
      forcaTone: 'Recarrega a tua clareza sem culpa. Desliga a urgência operacional das obras para que a tua visão de líder amanheça afiada amanhã.',
      belezaTone: 'Oferece à Emily presença indivisa e calor de companhia, sem celular na mão nem pauta de boletos ou logística.'
    },
    {
      dow: 1, planet: 'Lua', planetKey: 'Moon', sefira: 'Yesod',
      practical: 'A Fundação Mental — o terreno dos hábitos, da rotina e do clima emocional que sustenta toda a semana',
      forcaTone: 'Define as 3 entregas inegociáveis da semana na Barros Engenharia antes de abrir o WhatsApp. Quem projeta a segunda-feira não vira refém de urgências.',
      belezaTone: 'Alinha a rota da semana com a Emily em uma conversa leve e clara — prevenir desencontros hoje protege a paz de quarta-feira.'
    },
    {
      dow: 2, planet: 'Marte', planetKey: 'Mars', sefira: 'Gevurah',
      practical: 'O Rigor, a Disciplina e o Corte — impor limites firmes, eliminar distrações e proteger o lar',
      forcaTone: 'Resolve hoje pela manhã aquela pendência travada, cobrança ou decisão técnica em Barra ou Irecê que vem drenando a tua energia.',
      belezaTone: 'Usa a tua firmeza como escudo a favor da Emily: corta ruídos externos e tensões da rua antes que atravessem a porta de casa.'
    },
    {
      dow: 3, planet: 'Mercúrio', planetKey: 'Mercury', sefira: 'Hod',
      practical: 'A Lógica, o Método e a Comunicação Clara — processos limpos, planilhas exatas e zero ruído',
      forcaTone: 'Envia instruções objetivas com prazos e números fechados para equipe, fornecedores e clientes. Clareza no método elimina retrabalho.',
      belezaTone: 'Pratica escuta limpa com a Emily: pergunta diretamente "o que posso assumir hoje para deixar o teu dia mais leve?" e ouve até o fim.'
    },
    {
      dow: 4, planet: 'Júpiter', planetKey: 'Jupiter', sefira: 'Chesed',
      practical: 'A Expansão, a Visão Grande e a Generosidade Estratégica — pensar grande e cultivar boas parcerias',
      forcaTone: 'Faz um movimento de expansão hoje: contata um cliente, parceiro ou investidor entregando valor técnico acima do combinado.',
      belezaTone: 'Antecipa-te a uma necessidade prática da Emily com generosidade, surpreendendo-a com cuidado antes que ela precise pedir.'
    },
    {
      dow: 5, planet: 'Vênus', planetKey: 'Venus', sefira: 'Netzach',
      practical: 'A Vitória pelo Magnetismo e Elegância — vencer pela excelência e pelo acabamento fino, sem desgaste',
      forcaTone: 'Mantém o padrão alto até o último minuto do expediente: revisa o detalhe final de um projeto ou laudo com capricho impecável.',
      belezaTone: 'Quebra o piloto automático da semana com um gesto deliberado de leveza, elogio sincero ou momento a dois com a Emily.'
    },
    {
      dow: 6, planet: 'Saturno', planetKey: 'Saturn', sefira: 'Binah',
      practical: 'A Estrutura, a Paciência e o Tempo de Cura — desacelerar para que tudo o que construíste ganhe resistência',
      forcaTone: 'Respeita o tempo de cura do concreto: faz uma limpeza rápida de 10 minutos na mesa ou nas anotações e fecha a mente profissional.',
      belezaTone: 'Desacelera o relógio ao lado da Emily: partilhem um café calmo ou uma atividade simples sem pressa e sem cobranças.'
    }
  ];

  const PRINCIPLES = [
    {
      name: 'Mentalismo',
      translation: 'Tudo nasce primeiro na mente antes de ganhar forma na matéria',
      quote: 'O Todo é Mente; a obra que se ergue no terreno já foi primeiro vencida na clareza do teu pensamento.',
      titlePrefix: 'O Projeto Mental',
      actionCue: 'Visualiza o resultado limpo antes de agir e evita reagir no impulso.'
    },
    {
      name: 'Correspondência',
      translation: 'O teu estado interno espelha-se diretamente no teu trabalho e no teu lar',
      quote: 'O que está dentro é como o que está fora; a ordem da tua mente dita o prumo da tua casa e das tuas obras.',
      titlePrefix: 'O Espelho da Ordem',
      actionCue: 'Organiza o ambiente e a tua postura interna para transformar o clima ao redor.'
    },
    {
      name: 'Vibração',
      translation: 'A firmeza e a energia que tu emites contagiam toda a equipe e a família',
      quote: 'Nada está parado; tudo vibra. O líder que sustenta serenidade firme eleva o padrão de todos à sua volta.',
      titlePrefix: 'A Frequência do Líder',
      actionCue: 'Eleva deliberadamente o teu tônus de calma e autoridade serena.'
    },
    {
      name: 'Polaridade',
      translation: 'Podes virar a chave interna da tensão para a calma e da pressa para o foco',
      quote: 'Tudo tem dois polos; ansiedade e clareza são a mesma força em graus diferentes — o Mestre sabe virar a chave.',
      titlePrefix: 'A Chave dos Polos',
      actionCue: 'Ao notar cansaço ou irritação, muda conscientemente para o polo da calma estratégica.'
    },
    {
      name: 'Ritmo',
      translation: 'Respeitar os ciclos de ação e pausa para manter alta performance sem esgotar',
      quote: 'Tudo tem fluxo e refluxo; quem domina o ritmo produz com vigor na obra e descansa inteiro no lar.',
      titlePrefix: 'O Compasso das Marés',
      actionCue: 'Protege teus blocos de execução intensa e respeita a hora exata de desacelerar.'
    },
    {
      name: 'Causa e Efeito',
      translation: 'Nenhum resultado é sorte; excelência e lucro são frutos de método constante',
      quote: 'Toda Causa tem o seu Efeito; o sucesso sólido não depende do acaso, mas da precisão de cada pequeno passo.',
      titlePrefix: 'A Lei da Semeadura',
      actionCue: 'Planta uma causa de rigor hoje para colher previsibilidade amanhã.'
    },
    {
      name: 'Gênero',
      translation: 'Equilibrar a força ativa (decidir e agir) com a inteligência receptiva (escutar e observar)',
      quote: 'O Gênero está em tudo; a maestria surge quando o pulso firme que executa sabe ouvir o que o ambiente revela.',
      titlePrefix: 'O Equilíbrio das Forças',
      actionCue: 'Escuta 70% para captar detalhes ocultos e fala 30% com decisão precisa.'
    }
  ];

  const TOOLS = [
    { name: 'O Prumo', translation: 'Retidão, critério técnico e estabilidade que não inclina diante da pressão' },
    { name: 'O Nível', translation: 'Equilíbrio horizontal, parceria justa e calma sem postura defensiva' },
    { name: 'O Esquadro', translation: 'Decisões exatas em ângulo reto, transparência e alinhamento de rota' },
    { name: 'O Maço', translation: 'Força de vontade aplicada para tirar planos do papel com vigor' },
    { name: 'O Cinzel', translation: 'Precisão cirúrgica para cortar distrações, excessos e retrabalho' },
    { name: 'A Trolha', translation: 'Unir pessoas, suavizar arestas e assentar a paz no lar e na equipe' },
    { name: 'Régua de 24 Polegadas', translation: 'Divisão inteligente das horas entre obra, família e descanso' },
    { name: 'O Compasso', translation: 'Expandir o teu alcance nos negócios sem jamais perder o centro moral' }
  ];

  const CHALDEAN_ORDER = [
    { key: 'Saturn', name: 'Saturno', advice: 'Revisão técnica, estruturas, contas e disciplina silenciosa' },
    { key: 'Jupiter', name: 'Júpiter', advice: 'Negociações, vendas, expansão, propostas e parcerias' },
    { key: 'Mars', name: 'Marte', advice: 'Destravar pendências difíceis, cobrar prazos e ação direta' },
    { key: 'Sun', name: 'Sol', advice: 'Liderança, reuniões decisivas, visibilidade e autoridade' },
    { key: 'Venus', name: 'Vênus', advice: 'Conexão com Emily, estética de projetos, carisma e harmonia' },
    { key: 'Mercury', name: 'Mercúrio', advice: 'Laudos, Revit, planilhas, mensagens claras e organização' },
    { key: 'Moon', name: 'Lua', advice: 'Cuidado com Léo, rotina do lar, intuição e descanso' }
  ];

  // =========================================================
  // 3. LÉO AGE CALCULATOR & DYNAMIC DEVELOPMENT GUIDANCE
  // =========================================================
  function calculateAgeDetail(birthStr, refDate = new Date()) {
    const parts = (birthStr || '2025-06-09').split('-').map(Number);
    const birth = new Date(parts[0], (parts[1] || 6) - 1, parts[2] || 9);
    let years = refDate.getFullYear() - birth.getFullYear();
    let months = refDate.getMonth() - birth.getMonth();
    let days = refDate.getDate() - birth.getDate();

    if (days < 0) {
      const prevMonthDays = new Date(refDate.getFullYear(), refDate.getMonth(), 0).getDate();
      days += prevMonthDays;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }
    const totalMonths = Math.max(0, years * 12 + months);
    const label = years > 0
      ? `${years}a ${months}m ${days}d`
      : `${months}m ${days}d`;
    const fullLabel = years > 0
      ? `${years} ${years === 1 ? 'ano' : 'anos'}, ${months} ${months === 1 ? 'mês' : 'meses'} e ${days} ${days === 1 ? 'dia' : 'dias'}`
      : `${months} ${months === 1 ? 'mês' : 'meses'} e ${days} ${days === 1 ? 'dia' : 'dias'}`;
    return { years, months, days, totalMonths, label, fullLabel };
  }

  function getLeoPractice(age, principle, tool) {
    const m = age.totalMonths;
    if (m < 19) {
      const bank = [
        `Desce ao chão no nível dos olhos do Léo por 15 minutos sem celular. Deixa-o empilhar blocos ou transportar objetos leves enquanto narras cada ação com voz grave e calma.`,
        `Na hora de um limite ou frustração dele hoje, usa ${tool.name} (${tool.translation.toLowerCase()}): mantém o olhar tranquilo, voz baixa e postura inabalável para regular a emoção dele por espelhamento.`,
        `Estimula a fala e a curiosidade sensorial: mostra duas texturas ou objetos reais (uma folha, água, madeira), pronuncia o nome devagar e aguarda a tentativa de resposta dele com um sorriso largo.`,
        `Cria um micro-ritual fixo hoje (no reencontro do fim da tarde ou antes de dormir): o mesmo abraço firme no peito e cinco respirações calmas para ancorar a segurança dele.`
      ];
      return bank[(dayOfYear(new Date()) + principle.name.length) % bank.length];
    } else if (m < 25) {
      const bank = [
        `Dá ao Léo uma "missão de ajudante" segura hoje (guardar um brinquedo ou levar algo leve até a Emily). Celebrar pequenas conquistas constrói a autoconfiança dele.`,
        `Aplica o princípio de ${principle.name} na prática: faz uma brincadeira de causa e efeito ou encaixe nomeando cores e ações com frases curtas e claras.`,
        `No fim da tarde, reduz deliberadamente o ritmo da casa 30 minutos antes do sono, usando a tua presença firme e serena como âncora para a transição dele.`
      ];
      return bank[dayOfYear(new Date()) % bank.length];
    } else {
      const bank = [
        `Convida o Léo para uma pequena construção juntos (blocos, desenho ou jardim) explicando com paciência o passo a passo — aplicando ${tool.name} na educação dele.`,
        `Reserva 15 minutos de conversa olho no olho perguntando o que ele mais gostou no dia e validando o esforço dele, não apenas o resultado.`
      ];
      return bank[dayOfYear(new Date()) % bank.length];
    }
  }

  // =========================================================
  // 4. REAL ASTRONOMICAL ENGINE (astronomy-engine + Offline Fallback)
  // =========================================================
  function hasAstroEngine() {
    return typeof window.Astronomy !== 'undefined' && typeof window.Astronomy.MoonPhase === 'function';
  }

  function getMoonPhaseMeta(angleDeg) {
    const a = ((angleDeg % 360) + 360) % 360;
    const illum = Math.round(((1 - Math.cos(a * Math.PI / 180)) / 2) * 100);
    const lunarAge = ((a / 360) * 29.530588).toFixed(1);

    let name, alchemy, alchemyTr, advice, isMajor = false;
    if (a < 22.5 || a >= 337.5) {
      name = 'Lua Nova';
      alchemy = 'Albedo';
      alchemyTr = 'Clareza e Semente: mente limpa para lançar metas e novos projetos';
      advice = 'Momento ideal para definir intenções limpas, estruturar propostas novas e plantar hábitos na fundação da semana.';
      isMajor = a < 10 || a >= 350;
    } else if (a < 67.5) {
      name = 'Lua Crescente';
      alchemy = 'Albedo';
      alchemyTr = 'Purificação Ativa: dar os primeiros passos concretos sem dispersão';
      advice = 'A energia está em ascensão. Transforma o plano mental em primeiras ações concretas na obra e na rotina.';
    } else if (a < 112.5) {
      name = 'Quarto Crescente';
      alchemy = 'Citrinitas';
      alchemyTr = 'Visão e Tração: superar resistências e acelerar decisões';
      advice = 'Fase de impulso e ajuste de rota. Enfrenta obstáculos técnicos de frente e acelera a tração comercial.';
      isMajor = Math.abs(a - 90) < 10;
    } else if (a < 157.5) {
      name = 'Lua Gibosa Crescente';
      alchemy = 'Citrinitas';
      alchemyTr = 'Refinamento Estratégico: ajustar detalhes antes da colheita';
      advice = 'Os projetos ganham corpo. Revisa planilhas, prazos e acabamento fino antes das entregas principais.';
    } else if (a < 202.5) {
      name = 'Lua Cheia';
      alchemy = 'Rubedo';
      alchemyTr = 'Acabamento Fino e Plenitude: colher resultados e blindar o emocional';
      advice = 'Máxima iluminação e emoções à flor da pele. Capricha nas entregas finais e redobra a serenidade em casa com Emily e Léo.';
      isMajor = Math.abs(a - 180) < 10;
    } else if (a < 247.5) {
      name = 'Lua Gibosa Minguante';
      alchemy = 'Rubedo';
      alchemyTr = 'Partilha e Consolidação: colher aprendizados e organizar entregas';
      advice = 'Excelente janela para agradecer parceiros, revisar o que funcionou bem e compartilhar conhecimento.';
    } else if (a < 292.5) {
      name = 'Quarto Minguante';
      alchemy = 'Nigredo';
      alchemyTr = 'Limpeza Profunda: cortar excessos, revisar custos e encerrar pendências';
      advice = 'Hora de passar o Cinzel: elimina tarefas inúteis, reduz desperdícios e limpa o terreno para o próximo ciclo.';
      isMajor = Math.abs(a - 270) < 10;
    } else {
      name = 'Lua Minguante Balsâmica';
      alchemy = 'Nigredo';
      alchemyTr = 'Recolhimento e Cura: soltar o entulho mental e poupar energia';
      advice = 'Evita forçar inícios apressados. Encerra ciclos abertos, descansa a mente e prepara o terreno silenciosamente.';
    }

    return { angle: a, illum, lunarAge, name, alchemy, alchemyTr, advice, isMajor };
  }

  // Fallback solar & lunar calculation if astronomy-engine hasn't been bundled yet
  function fallbackAstro(date, city) {
    // Synodic moon approximation from known New Moon (2000-01-06 18:14 UTC)
    const knownNew = Date.UTC(2000, 0, 6, 18, 14, 0);
    const synodic = 29.53058867;
    const days = (date.getTime() - knownNew) / 86400000;
    const frac = ((days % synodic) + synodic) % synodic / synodic;
    const moon = getMoonPhaseMeta(frac * 360);

    // Approximate sunrise/sunset for Bahia (~-11 deg latitude)
    const doy = dayOfYear(date);
    const seasonalShiftMin = Math.round(Math.sin((doy - 80) * 2 * Math.PI / 365) * 24);
    const lonOffsetMin = Math.round((-45 - city.lon) * -4); // relative to UTC-3 (-45 deg)
    const sunrise = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 5, 42 + seasonalShiftMin + lonOffsetMin);
    const sunset = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 17, 48 - seasonalShiftMin + lonOffsetMin);
    const nextSunrise = new Date(sunrise.getTime() + 86400000);

    return {
      engine: 'Matemático Offline',
      moon,
      sunrise,
      sunset,
      nextSunrise,
      events: [
        {
          icon: '🌗',
          title: `${moon.name} (${moon.illum}% iluminada)`,
          dateLabel: 'Hoje',
          advice: moon.advice
        }
      ],
      headlineEvent: {
        title: `${moon.name} • ${moon.illum}% de Luz`,
        advice: moon.advice,
        isSpecial: moon.isMajor
      }
    };
  }

  function computeAstronomy(date, city) {
    if (!hasAstroEngine()) return fallbackAstro(date, city);

    try {
      const A = window.Astronomy;
      const obs = new A.Observer(city.lat, city.lon, city.elev);
      const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 1, 0);

      const phaseAngle = A.MoonPhase(date);
      const illumObj = A.Illumination(A.Body.Moon, date);
      const moon = getMoonPhaseMeta(phaseAngle);
      moon.illum = Math.round(illumObj.phase_fraction * 100);

      const srObj = A.SearchRiseSet(A.Body.Sun, obs, +1, startOfDay, 1);
      const ssObj = A.SearchRiseSet(A.Body.Sun, obs, -1, startOfDay, 1);
      const nextDay = new Date(startOfDay.getTime() + 86400000);
      const nsrObj = A.SearchRiseSet(A.Body.Sun, obs, +1, nextDay, 1);

      const sunrise = srObj ? srObj.date : new Date(date.getFullYear(), date.getMonth(), date.getDate(), 5, 45);
      const sunset = ssObj ? ssObj.date : new Date(date.getFullYear(), date.getMonth(), date.getDate(), 17, 45);
      const nextSunrise = nsrObj ? nsrObj.date : new Date(sunrise.getTime() + 86400000);

      // Major upcoming events
      const events = [];

      // Next Full & New Moon
      const nextFull = A.SearchMoonPhase(180, date, 32);
      const nextNew = A.SearchMoonPhase(0, date, 32);
      const daysToFull = nextFull ? (nextFull.date - date) / 86400000 : 99;
      const daysToNew = nextNew ? (nextNew.date - date) / 86400000 : 99;

      // Lunar Apsis (Perigee -> Supermoon check)
      let isSupermoonNear = false;
      try {
        const apsis = A.SearchLunarApsis(date);
        if (apsis && apsis.kind === 0 && nextFull && Math.abs(apsis.time.date - nextFull.date) < 2.5 * 86400000 && daysToFull <= 3) {
          isSupermoonNear = true;
        }
      } catch {}

      if (nextFull) {
        events.push({
          icon: '🌕',
          title: isSupermoonNear ? 'Superlua Cheia à Vista' : 'Próxima Lua Cheia (Rubedo)',
          dateLabel: nextFull.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
          advice: 'Pico de visibilidade e emoção. Ótima para concluir entregas com capricho e blindar o diálogo em casa.'
        });
      }
      if (nextNew) {
        events.push({
          icon: '🌑',
          title: 'Próxima Lua Nova (Albedo)',
          dateLabel: nextNew.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
          advice: 'Portal de novos ciclos. Prepare o projeto mental das metas que deseja tirar do papel.'
        });
      }

      // Seasons (Equinoxes & Solstices)
      let seasonNear = null;
      try {
        const seasons = A.Seasons(date.getFullYear());
        const seasonList = [
          { name: 'Equinócio de Outono (Hem. Sul)', time: seasons.mar_equinox.date, advice: 'Equilíbrio exato entre luz e sombra — dia de calibrar a Régua entre trabalho e família.' },
          { name: 'Solstício de Inverno (Hem. Sul)', time: seasons.jun_solstice.date, advice: 'Noite mais longa do ano — momento de recolhimento estratégico e fortalecimento das bases.' },
          { name: 'Equinócio de Primavera (Hem. Sul)', time: seasons.sep_equinox.date, advice: 'Renovação e equilíbrio — excelente para semear novas obras e parcerias.' },
          { name: 'Solstício de Verão (Hem. Sul)', time: seasons.dec_solstice.date, advice: 'Auge solar na Bahia — energia máxima de vitalidade, clareza e expansão.' }
        ];
        let nearest = null;
        for (const s of seasonList) {
          const diffDays = (s.time - date) / 86400000;
          if (Math.abs(diffDays) <= 2) seasonNear = s;
          if (diffDays >= -1 && (!nearest || s.time < nearest.time)) nearest = s;
        }
        if (nearest) {
          events.push({
            icon: '☀️',
            title: nearest.name,
            dateLabel: nearest.time.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
            advice: nearest.advice
          });
        }
      } catch {}

      // Next Lunar & Solar Eclipse
      let eclipseNear = null;
      try {
        const lunarEc = A.SearchLunarEclipse(date);
        const solarEc = A.SearchGlobalSolarEclipse(date);
        const candidates = [];
        if (lunarEc && lunarEc.peak) {
          candidates.push({ type: 'Eclipse Lunar', date: lunarEc.peak.date, kind: lunarEc.kind });
        }
        if (solarEc && solarEc.peak) {
          candidates.push({ type: 'Eclipse Solar', date: solarEc.peak.date, kind: solarEc.kind });
        }
        candidates.sort((a, b) => a.date - b.date);
        if (candidates.length) {
          const ec = candidates[0];
          const diffDays = Math.round((ec.date - date) / 86400000);
          if (Math.abs(diffDays) <= 3) eclipseNear = ec;
          events.push({
            icon: '🌘',
            title: `Próximo ${ec.type}`,
            dateLabel: `${ec.date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })} (em ${Math.max(0, diffDays)}d)`,
            advice: 'Eclipses sinalizam viradas de chave estruturais. Evite decisões impulsivas na véspera e observe o que se revela.'
          });
        }
      } catch {}

      // Ruling planet visibility note
      const dowPlanet = SEFIROT_BY_DOW[date.getDay()];
      if (!['Sun', 'Moon'].includes(dowPlanet.planetKey)) {
        try {
          const elong = A.Elongation(A.Body[dowPlanet.planetKey], date);
          const pos = elong.elongation < 15
            ? 'próximo ao Sol (energia mais interna e silenciosa)'
            : elong.visibility === 'morning'
              ? `visível ao amanhecer (${Math.round(elong.elongation)}° do Sol — força de iniciativa cedo)`
              : `brilhando ao entardecer (${Math.round(elong.elongation)}° do Sol — força de fechamento e brilho)`;
          events.unshift({
            icon: '🪐',
            title: `Planeta Regente: ${dowPlanet.planet}`,
            dateLabel: 'Hoje',
            advice: `${dowPlanet.planet} está ${pos}.`
          });
        } catch {}
      }

      // Determine Headline Signal for Today
      let headlineEvent = {
        title: `${moon.name} • ${moon.illum}% iluminada`,
        advice: moon.advice,
        isSpecial: moon.isMajor
      };
      if (eclipseNear) {
        headlineEvent = {
          title: `⚡ Janela de ${eclipseNear.type}`,
          advice: 'Período raro de realinhamento celeste. Observe com calma antes de tomar decisões irreversíveis e proteja o equilíbrio emocional do lar.',
          isSpecial: true
        };
      } else if (seasonNear) {
        headlineEvent = {
          title: `☀️ ${seasonNear.name}`,
          advice: seasonNear.advice,
          isSpecial: true
        };
      } else if (isSupermoonNear) {
        headlineEvent = {
          title: `🌕 Janela de Superlua (${moon.illum}%)`,
          advice: 'Lua no ponto mais próximo da Terra: emoções amplificadas. Usa a força para concluir obras com brilho e mantém voz serena em casa.',
          isSpecial: true
        };
      }

      return {
        engine: 'Astronomy Engine (Precisão Real)',
        moon,
        sunrise,
        sunset,
        nextSunrise,
        events,
        headlineEvent
      };
    } catch (err) {
      console.warn('Astro fallback triggered:', err);
      return fallbackAstro(date, city);
    }
  }

  // Compute 24 Real Planetary Hours (12 diurnal + 12 nocturnal)
  function computePlanetaryHours(date, astro) {
    const dowPlanetKey = SEFIROT_BY_DOW[date.getDay()].planetKey;
    const startIdx = CHALDEAN_ORDER.findIndex(p => p.key === dowPlanetKey);

    const dayMs = astro.sunset.getTime() - astro.sunrise.getTime();
    const nightMs = astro.nextSunrise.getTime() - astro.sunset.getTime();
    const dayHourLen = dayMs / 12;
    const nightHourLen = nightMs / 12;

    const hours = [];
    for (let i = 0; i < 24; i++) {
      const planet = CHALDEAN_ORDER[(startIdx + i) % 7];
      const isDay = i < 12;
      const start = isDay
        ? new Date(astro.sunrise.getTime() + i * dayHourLen)
        : new Date(astro.sunset.getTime() + (i - 12) * nightHourLen);
      const end = isDay
        ? new Date(astro.sunrise.getTime() + (i + 1) * dayHourLen)
        : new Date(astro.sunset.getTime() + (i - 11) * nightHourLen);
      hours.push({ index: i + 1, isDay, start, end, planet });
    }

    const nowMs = date.getTime();
    let current = hours.find(h => nowMs >= h.start.getTime() && nowMs < h.end.getTime());
    if (!current) {
      // Before sunrise -> last nocturnal hour of previous cycle approximated
      current = hours[hours.length - 1];
    }

    // Find best diurnal business window (Jupiter or Sun)
    const bestBiz = hours.find(h => h.isDay && (h.planet.key === 'Jupiter' || h.planet.key === 'Sun')) || hours[0];

    return { hours, current, bestBiz };
  }

  // Draw clean SVG Moon accurately reflecting phase angle
  function buildMoonSvg(angleDeg, size = 64) {
    const a = ((angleDeg % 360) + 360) % 360;
    const r = 26;
    const cx = 32;
    const cy = 32;
    // Waxing (0..180): right side lit. Waning (180..360): left side lit.
    const rad = a * Math.PI / 180;
    const rx = Math.abs(Math.cos(rad)) * r;
    const isWaxing = a <= 180;
    const outerSweep = isWaxing ? 1 : 0;
    const innerSweep = (a < 90 || (a > 180 && a < 270)) ? (isWaxing ? 0 : 1) : (isWaxing ? 1 : 0);

    let litPath = '';
    if (a > 4 && a < 356) {
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx.toFixed(2)} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;
    }

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f7e39c" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#06131c" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <circle cx="${cx}" cy="${cy}" r="31" fill="url(#moonGlow)"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0c2233" stroke="rgba(212,175,55,0.45)" stroke-width="1.5"/>
        ${litPath ? `<path d="${litPath}" fill="#f2d680"/>` : ''}
      </svg>
    `;
  }

  // =========================================================
  // 5. DAILY TEACHING SYNTHESIS
  // =========================================================
  function generateDailyRitual(date, cfg) {
    const city = CITIES[cfg.city] || CITIES.irece;
    const sefira = SEFIROT_BY_DOW[date.getDay()];
    const doy = dayOfYear(date);
    // Shift by week number so Mondays/Tuesdays never repeat the same principle
    const principle = PRINCIPLES[(doy + Math.floor(doy / 7)) % PRINCIPLES.length];
    const tool = TOOLS[doy % TOOLS.length];
    const astro = computeAstronomy(date, city);
    const planetaryHours = computePlanetaryHours(date, astro);
    const leoAge = calculateAgeDetail(cfg.leoBirth, date);

    const teachingTitle = `${principle.titlePrefix} sob ${tool.name}`;
    const teachingBody =
      `Hoje, a regência de ${sefira.planet} em ${sefira.sefira} (${sefira.practical.split('—')[0].trim()}) ` +
      `cruza-se com a ${astro.moon.name} em fase de ${astro.moon.alchemy} (${astro.moon.alchemyTr.split(':')[0].trim()}). ` +
      `Aplica ${tool.name} (${tool.translation.toLowerCase()}) junto ao Princípio de ${principle.name}: ${principle.actionCue}`;

    const colForca =
      `${sefira.forcaTone} Usa ${tool.name} agora — janela de ouro hoje na Hora de ${planetaryHours.bestBiz.planet.name} ` +
      `(${formatTime(planetaryHours.bestBiz.start)}–${formatTime(planetaryHours.bestBiz.end)}).`;

    const colBeleza =
      `${sefira.belezaTone} Pelo Princípio de ${principle.name}, lembra-te: ${principle.translation.toLowerCase()}.`;

    const colSabedoria = getLeoPractice(leoAge, principle, tool);

    return {
      date,
      key: dateKey(date),
      city,
      sefira,
      principle,
      tool,
      astro,
      planetaryHours,
      leoAge,
      teachingTitle,
      teachingBody,
      columns: {
        forca: colForca,
        beleza: colBeleza,
        sabedoria: colSabedoria
      }
    };
  }

  // =========================================================
  // 6. CAPACITOR NATIVE LOCAL NOTIFICATIONS (ANDROID)
  // =========================================================
  function getNativeNotifications() {
    if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) {
      return window.Capacitor.Plugins.LocalNotifications;
    }
    return null;
  }

  async function initNativeNotifications(cfg) {
    const LN = getNativeNotifications();
    const pill = document.getElementById('notif-status-pill');

    if (!LN) {
      if (pill) {
        pill.textContent = 'Modo Navegador (Prévia)';
        pill.className = 'status-pill status-warn';
      }
      return false;
    }

    try {
      // Create High-Priority Android Notification Channel
      await LN.createChannel({
        id: 'templo_hermes_daily',
        name: 'Templo de Hermes — Rituais Diários',
        description: 'Ensinamentos herméticos, sinais astronômicos e lembretes das 3 Colunas',
        importance: 4,
        visibility: 1,
        vibration: true
      });

      // Register Interactive Direct Action Buttons on Android Notification Shade
      await LN.registerActionTypes({
        types: [
          {
            id: 'TEMPLO_COLUMNS',
            actions: [
              { id: 'mark_forca', title: '✓ Força' },
              { id: 'mark_beleza', title: '✓ Beleza' },
              { id: 'mark_sabedoria', title: '✓ Sabedoria' }
            ]
          }
        ]
      });

      // Listen when user taps a button directly on the notification shade
      LN.addListener('localNotificationActionPerformed', (event) => {
        const actionId = event.actionId;
        const targetKey = (event.notification && event.notification.extra && event.notification.extra.dateKey) || dateKey(new Date());
        if (actionId === 'mark_forca') markColumnFromNotif(targetKey, 'forca');
        if (actionId === 'mark_beleza') markColumnFromNotif(targetKey, 'beleza');
        if (actionId === 'mark_sabedoria') markColumnFromNotif(targetKey, 'sabedoria');
      });

      const perm = await LN.checkPermissions();
      if (perm.display === 'granted') {
        if (pill) {
          pill.textContent = 'Ativo no Android ✓';
          pill.className = 'status-pill status-ok';
        }
        return true;
      } else {
        if (pill) {
          pill.textContent = 'Aguardando Permissão';
          pill.className = 'status-pill status-warn';
        }
        return false;
      }
    } catch (e) {
      console.warn('Notification init error:', e);
      return false;
    }
  }

  function markColumnFromNotif(key, col) {
    const logs = loadLogs();
    if (!logs[key]) logs[key] = { forca: false, beleza: false, sabedoria: false, note: '' };
    logs[key][col] = true;
    saveLogs(logs);
    renderTodayColumns();
    renderHistory();
    showToast(`Coluna marcada via notificação ✓`);
  }

  function buildScheduleDate(baseDate, hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), h || 6, m || 30, 0);
  }

  async function scheduleNext7Days(cfg, interactive = false) {
    const LN = getNativeNotifications();
    if (!LN) {
      if (interactive) showToast('Instale o APK no Android para ativar alertas nativos.');
      return;
    }

    try {
      const perm = await LN.requestPermissions();
      if (perm.display !== 'granted') {
        showToast('Permissão de notificações negada no Android.');
        return;
      }

      // Cancel previously scheduled alerts to prevent duplicates
      const pending = await LN.getPending();
      if (pending && pending.notifications && pending.notifications.length > 0) {
        await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
      }

      const now = new Date();
      const batch = [];

      for (let offset = 0; offset < 7; offset++) {
        const targetDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 9, 0, 0);
        const ritual = generateDailyRitual(targetDay, cfg);
        const idBase = (offset + 1) * 100;

        // 1. Morning Ritual (Expandable BigTextStyle + 3 Action Buttons)
        const tMorning = buildScheduleDate(targetDay, cfg.times.morning);
        if (tMorning > now) {
          batch.push({
            id: idBase + 1,
            title: `🏛️ ${ritual.sefira.sefira} (${ritual.sefira.planet}) • ${ritual.astro.moon.name}`,
            body: `${ritual.teachingTitle} — ${ritual.astro.headlineEvent.title}`,
            largeBody:
              `${ritual.sefira.sefira} (${ritual.sefira.practical.split('—')[0].trim()}) + ${ritual.principle.name}.\n` +
              `✦ Céus: ${ritual.astro.headlineEvent.title} (${ritual.astro.moon.alchemy}).\n` +
              `• Força: ${ritual.columns.forca}\n` +
              `• Beleza: ${ritual.columns.beleza}\n` +
              `• Sabedoria (Léo ${ritual.leoAge.label}): ${ritual.columns.sabedoria}`,
            channelId: 'templo_hermes_daily',
            actionTypeId: 'TEMPLO_COLUMNS',
            smallIcon: 'ic_stat_hermes',
            iconColor: '#D4AF37',
            extra: { dateKey: ritual.key },
            schedule: { at: tMorning, allowWhileIdle: true }
          });
        }

        // 2. Noon Plumb Check
        const tNoon = buildScheduleDate(targetDay, cfg.times.noon);
        if (tNoon > now) {
          batch.push({
            id: idBase + 2,
            title: `📐 Checagem de Prumo — ${ritual.tool.name}`,
            body: `Melhor janela hoje: Hora de ${ritual.planetaryHours.bestBiz.planet.name} (${formatTime(ritual.planetaryHours.bestBiz.start)}). Mantém o foco na Barros Engenharia.`,
            channelId: 'templo_hermes_daily',
            smallIcon: 'ic_stat_hermes',
            iconColor: '#D4AF37',
            extra: { dateKey: ritual.key },
            schedule: { at: tNoon, allowWhileIdle: true }
          });
        }

        // 3. Evening Portal do Lar (Polarity Switch)
        const tEvening = buildScheduleDate(targetDay, cfg.times.evening);
        if (tEvening > now) {
          batch.push({
            id: idBase + 3,
            title: `🏡 Portal do Lar — Chave da Polaridade`,
            body: `Deixa o estresse das obras fora da porta. Entra inteiro para Emily e Léo (${ritual.leoAge.label}).`,
            largeBody: `Hora de virar a chave antes de cruzar o umbral de casa.\n• Emily: ${ritual.columns.beleza}\n• Léo: ${ritual.columns.sabedoria}`,
            channelId: 'templo_hermes_daily',
            actionTypeId: 'TEMPLO_COLUMNS',
            smallIcon: 'ic_stat_hermes',
            iconColor: '#D4AF37',
            extra: { dateKey: ritual.key },
            schedule: { at: tEvening, allowWhileIdle: true }
          });
        }

        // 4. Night Temple Closure
        const tNight = buildScheduleDate(targetDay, cfg.times.night);
        if (tNight > now) {
          batch.push({
            id: idBase + 4,
            title: `🌙 Fechamento do Templo`,
            body: `Marca as tuas 3 Colunas de hoje e registra 1 linha no Diário do Construtor.`,
            channelId: 'templo_hermes_daily',
            actionTypeId: 'TEMPLO_COLUMNS',
            smallIcon: 'ic_stat_hermes',
            iconColor: '#D4AF37',
            extra: { dateKey: ritual.key },
            schedule: { at: tNight, allowWhileIdle: true }
          });
        }

        // 5. Special Astronomical Priority Alert (if Moon Quarter/Eclipse/Solstice)
        if (ritual.astro.headlineEvent.isSpecial) {
          const tAstro = new Date(targetDay.getFullYear(), targetDay.getMonth(), targetDay.getDate(), 8, 15, 0);
          if (tAstro > now) {
            batch.push({
              id: idBase + 5,
              title: `✦ Alerta Celeste: ${ritual.astro.headlineEvent.title}`,
              body: ritual.astro.headlineEvent.advice,
              largeBody: `${ritual.astro.headlineEvent.title}\n${ritual.astro.headlineEvent.advice}`,
              channelId: 'templo_hermes_daily',
              smallIcon: 'ic_stat_hermes',
              iconColor: '#38BDF8',
              extra: { dateKey: ritual.key },
              schedule: { at: tAstro, allowWhileIdle: true }
            });
          }
        }
      }

      if (batch.length > 0) {
        await LN.schedule({ notifications: batch });
      }

      const pill = document.getElementById('notif-status-pill');
      if (pill) {
        pill.textContent = `${batch.length} alertas ativos ✓`;
        pill.className = 'status-pill status-ok';
      }
      if (interactive) {
        showToast(`${batch.length} notificações agendadas para os próximos 7 dias!`);
      }
    } catch (err) {
      console.error('Schedule error:', err);
      if (interactive) showToast('Erro ao agendar alertas no dispositivo.');
    }
  }

  async function sendTestNotification(ritual) {
    const LN = getNativeNotifications();
    if (!LN) {
      showToast('Prévia (Web): No APK, o alerta toca em 5s com botões diretos.');
      return;
    }
    try {
      const perm = await LN.requestPermissions();
      if (perm.display !== 'granted') {
        showToast('Ative a permissão de notificações do Android.');
        return;
      }
      const in5s = new Date(Date.now() + 5000);
      await LN.schedule({
        notifications: [
          {
            id: 9999,
            title: `🏛️ Teste: ${ritual.sefira.sefira} • ${ritual.astro.moon.name}`,
            body: `Arrasta para baixo para expandir e testar os botões das 3 Colunas.`,
            largeBody:
              `${ritual.teachingTitle}\n` +
              `✦ Céus: ${ritual.astro.headlineEvent.title}\n` +
              `• Força: ${ritual.columns.forca}\n` +
              `• Beleza: ${ritual.columns.beleza}\n` +
              `• Sabedoria: ${ritual.columns.sabedoria}`,
            channelId: 'templo_hermes_daily',
            actionTypeId: 'TEMPLO_COLUMNS',
            smallIcon: 'ic_stat_hermes',
            iconColor: '#D4AF37',
            extra: { dateKey: ritual.key },
            schedule: { at: in5s, allowWhileIdle: true }
          }
        ]
      });
      showToast('Alerta de teste disparará em 5 segundos!');
    } catch (e) {
      showToast('Não foi possível agendar o teste.');
    }
  }

  async function clearAllNotifications() {
    const LN = getNativeNotifications();
    if (!LN) {
      showToast('Modo navegador: nenhum alerta nativo pendente.');
      return;
    }
    try {
      const pending = await LN.getPending();
      if (pending && pending.notifications && pending.notifications.length) {
        await LN.cancel({ notifications: pending.notifications.map(n => ({ id: n.id })) });
      }
      const pill = document.getElementById('notif-status-pill');
      if (pill) {
        pill.textContent = 'Pausado';
        pill.className = 'status-pill status-warn';
      }
      showToast('Notificações pausadas.');
    } catch {}
  }

  // =========================================================
  // 7. UI RENDERING & STATE MANAGEMENT
  // =========================================================
  let config = loadConfig();
  let currentRitual = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  function calculateStreak(logs) {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const entry = logs[dateKey(d)];
      if (entry && (entry.forca || entry.beleza || entry.sabedoria)) {
        streak++;
      } else if (i === 0) {
        continue; // allow today to still be in progress
      } else {
        break;
      }
    }
    return streak;
  }

  function renderTodayColumns() {
    const logs = loadLogs();
    const key = currentRitual.key;
    const entry = logs[key] || { forca: false, beleza: false, sabedoria: false, note: '' };

    let doneCount = 0;
    ['forca', 'beleza', 'sabedoria'].forEach(col => {
      const el = document.getElementById(`col-${col}`);
      if (el) el.classList.toggle('done', !!entry[col]);
      if (entry[col]) doneCount++;
    });

    const pct = Math.round((doneCount / 3) * 100);
    document.getElementById('daily-progress-fill').style.width = `${pct}%`;
    document.getElementById('daily-progress-text').textContent = `${doneCount}/3`;

    const streak = calculateStreak(logs);
    document.getElementById('streak-badge').textContent = `🔥 ${streak} ${streak === 1 ? 'dia' : 'dias'}`;
  }

  function renderHistory() {
    const logs = loadLogs();
    const container = document.getElementById('journal-history-list');
    const keys = Object.keys(logs).sort().reverse().slice(0, 14);

    if (keys.length === 0) {
      container.innerHTML = `<p class="muted">Nenhum registro salvo ainda. Marca as tuas colunas ou escreve acima para iniciar o teu histórico.</p>`;
      return;
    }

    container.innerHTML = keys.map(k => {
      const item = logs[k];
      const badges = [
        item.forca ? '✓ Força' : '○ Força',
        item.beleza ? '✓ Beleza' : '○ Beleza',
        item.sabedoria ? '✓ Sabedoria' : '○ Sabedoria'
      ].join('  •  ');
      const noteHtml = item.note
        ? `<p class="prose" style="margin-top:5px;font-size:12.5px;">${escapeHtml(item.note)}</p>`
        : `<p class="muted" style="margin:4px 0 0;font-size:11.5px;">Sem nota escrita.</p>`;
      return `
        <div class="history-item">
          <div class="history-head">
            <span>${k.split('-').reverse().join('/')}</span>
            <span style="font-size:11px;color:#9cb3c4;">${badges}</span>
          </div>
          ${noteHtml}
        </div>
      `;
    }).join('');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function renderApp() {
    const now = new Date();
    currentRitual = generateDailyRitual(now, config);
    const r = currentRitual;

    // Header
    const formattedDate = formatFullDatePt(now);
    document.getElementById('header-date').textContent = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
    document.getElementById('city-label').textContent = r.city.name;
    document.getElementById('hours-city-tag').textContent = r.city.name;

    // Hero card
    document.getElementById('sefira-regency').textContent = `${r.sefira.planet} em ${r.sefira.sefira}`;
    document.getElementById('leo-age-badge').textContent = `Léo: ${r.leoAge.label}`;
    document.getElementById('teaching-title').textContent = r.teachingTitle;
    document.getElementById('sefira-translation').textContent = `${r.sefira.sefira}: ${r.sefira.practical}.`;
    document.getElementById('hermetic-quote').textContent = `"${r.principle.quote}"`;
    document.getElementById('teaching-body').textContent = r.teachingBody;

    // Matrix chips
    document.getElementById('chip-principle').textContent = r.principle.name;
    document.getElementById('chip-principle-tr').textContent = r.principle.translation;
    document.getElementById('chip-tool').textContent = r.tool.name;
    document.getElementById('chip-tool-tr').textContent = r.tool.translation;
    document.getElementById('chip-alchemy').textContent = `${r.astro.moon.alchemy} (${r.astro.moon.name})`;
    document.getElementById('chip-alchemy-tr').textContent = r.astro.moon.alchemyTr;
    document.getElementById('chip-hour').textContent = `Hora de ${r.planetaryHours.current.planet.name}`;
    document.getElementById('chip-hour-tr').textContent = `${formatTime(r.planetaryHours.current.start)}–${formatTime(r.planetaryHours.current.end)} • ${r.planetaryHours.current.planet.advice}`;

    // Sky card (Home)
    document.getElementById('sky-moon-pct').textContent = `${r.astro.moon.illum}% Lua`;
    document.getElementById('mini-moon-svg').innerHTML = buildMoonSvg(r.astro.moon.angle, 60);
    document.getElementById('sky-event-title').textContent = r.astro.headlineEvent.title;
    document.getElementById('sky-event-advice').textContent = r.astro.headlineEvent.advice;

    // 3 Columns texts
    document.getElementById('text-forca').textContent = r.columns.forca;
    document.getElementById('text-beleza').textContent = r.columns.beleza;
    document.getElementById('title-sabedoria').textContent = `Coluna da Sabedoria — Léo (${r.leoAge.fullLabel})`;
    document.getElementById('text-sabedoria').textContent = r.columns.sabedoria;
    renderTodayColumns();

    // Tab 2: Céus
    document.getElementById('astro-engine-mode').textContent = r.astro.engine;
    document.getElementById('full-moon-svg').innerHTML = buildMoonSvg(r.astro.moon.angle, 66);
    document.getElementById('astro-moon-name').textContent = `${r.astro.moon.name} — Fase ${r.astro.moon.alchemy}`;
    document.getElementById('astro-moon-detail').textContent = `Idade lunar: ${r.astro.moon.lunarAge} dias • ${r.astro.moon.alchemyTr}`;
    document.getElementById('astro-sunrise').textContent = formatTime(r.astro.sunrise);
    document.getElementById('astro-sunset').textContent = formatTime(r.astro.sunset);
    document.getElementById('astro-illum').textContent = `${r.astro.moon.illum}%`;

    const eventsEl = document.getElementById('celestial-events-list');
    eventsEl.innerHTML = r.astro.events.map(ev => `
      <div class="history-item">
        <div class="history-head">
          <span>${ev.icon} ${ev.title}</span>
          <span style="color:#38bdf8;font-size:11px;">${ev.dateLabel}</span>
        </div>
        <p class="muted" style="margin:0;">${ev.advice}</p>
      </div>
    `).join('');

    const hoursEl = document.getElementById('planetary-hours-list');
    hoursEl.innerHTML = r.planetaryHours.hours.map(h => {
      const isCurr = h.index === r.planetaryHours.current.index;
      return `
        <div class="hour-row ${isCurr ? 'current' : ''}">
          <div>
            <span class="hour-time">${formatTime(h.start)}–${formatTime(h.end)}</span>
            <span style="margin-left:8px;" class="hour-planet">${h.isDay ? '☀️' : '🌙'} ${h.planet.name}${isCurr ? ' (AGORA)' : ''}</span>
          </div>
          <div class="hour-tag">${h.planet.advice.split(',')[0]}</div>
        </div>
      `;
    }).join('');

    // Tab 3: Journal
    document.getElementById('journal-date-label').textContent = r.key.split('-').reverse().join('/');
    const logs = loadLogs();
    document.getElementById('journal-input').value = (logs[r.key] && logs[r.key].note) || '';
    renderHistory();

    // Tab 4: Settings controls
    document.getElementById('time-morning').value = config.times.morning;
    document.getElementById('time-noon').value = config.times.noon;
    document.getElementById('time-evening').value = config.times.evening;
    document.getElementById('time-night').value = config.times.night;
    document.getElementById('select-city').value = config.city;
    document.getElementById('input-leo-birth').value = config.leoBirth;
  }

  // =========================================================
  // 8. EVENT LISTENERS & BOOTSTRAP
  // =========================================================
  function bindEvents() {
    // Bottom Tabs
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
      });
    });

    // City Quick Toggle
    document.getElementById('btn-toggle-city').addEventListener('click', () => {
      config.city = config.city === 'irece' ? 'barra' : 'irece';
      saveConfig(config);
      renderApp();
      showToast(`Coordenadas calibradas para ${CITIES[config.city].name}`);
    });

    // 3 Columns Toggle
    ['forca', 'beleza', 'sabedoria'].forEach(col => {
      document.getElementById(`col-${col}`).addEventListener('click', () => {
        const logs = loadLogs();
        const key = currentRitual.key;
        if (!logs[key]) logs[key] = { forca: false, beleza: false, sabedoria: false, note: '' };
        logs[key][col] = !logs[key][col];
        saveLogs(logs);
        renderTodayColumns();
        renderHistory();
      });
    });

    // Journal Save
    document.getElementById('btn-save-journal').addEventListener('click', () => {
      const logs = loadLogs();
      const key = currentRitual.key;
      if (!logs[key]) logs[key] = { forca: false, beleza: false, sabedoria: false, note: '' };
      logs[key].note = document.getElementById('journal-input').value.trim();
      saveLogs(logs);
      renderHistory();
      showToast('Registro salvo no Diário do Construtor ✓');
    });

    // Settings updates
    const saveSettingsFromUI = () => {
      config.times.morning = document.getElementById('time-morning').value || '06:30';
      config.times.noon = document.getElementById('time-noon').value || '12:00';
      config.times.evening = document.getElementById('time-evening').value || '18:00';
      config.times.night = document.getElementById('time-night').value || '21:00';
      config.city = document.getElementById('select-city').value || 'irece';
      config.leoBirth = document.getElementById('input-leo-birth').value || '2025-06-09';
      saveConfig(config);
      renderApp();
    };

    ['select-city', 'input-leo-birth'].forEach(id => {
      document.getElementById(id).addEventListener('change', () => {
        saveSettingsFromUI();
        showToast('Configurações atualizadas ✓');
      });
    });

    document.getElementById('btn-sync-notifs').addEventListener('click', async () => {
      saveSettingsFromUI();
      await scheduleNext7Days(config, true);
    });

    document.getElementById('btn-test-notif').addEventListener('click', async () => {
      await sendTestNotification(currentRitual);
    });

    document.getElementById('btn-clear-notifs').addEventListener('click', async () => {
      await clearAllNotifications();
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    renderApp();
    bindEvents();
    const granted = await initNativeNotifications(config);
    if (granted && config.notifsEnabled) {
      // Silently refresh the rolling 7-day schedule whenever the app is opened
      scheduleNext7Days(config, false);
    }
  });
})();
