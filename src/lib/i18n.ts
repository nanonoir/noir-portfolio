export const SUPPORTED_LANGUAGES = ["es", "en"] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export type LocalizedString = Record<Language, string>;

export type Dictionary = {
  meta: {
    siteName: string;
    role: string;
    description: string;
  };
  navigation: {
    about: string;
    projects: string;
    community: string;
    stack: string;
    contact: string;
    resume: string;
    changeToEnglish: string;
    changeToSpanish: string;
    lightTheme: string;
    darkTheme: string;
    homeLabel: string;
    menuLabel: string;
    closeMenuLabel: string;
    themeToggleLabel: string;
    languageToggleLabel: string;
    primaryNavigationLabel: string;
    stickyNavigationLabel: string;
    mobileNavigationLabel: string;
    drawerLabel: string;
  };
  hero: {
    label: string;
    headline: string;
    /** Fragment of `headline` under the animated highlighter. */
    highlightFragment: string;
    description: string;
    /** Phrases of `description` set in full ink; the rest of the paragraph is muted. */
    descriptionEmphasis: string[];
    ctaContact: string;
    ctaProjects: string;
    metric: string;
    metricPrefix: string;
    illustrationPhrase: string;
    portraitAlt: string;
  };
  about: {
    label: string;
    title: string;
    introHeading: string;
    paragraphs: string[];
    educationHeading: string;
    educationInstitution: string;
    educationDetail: string;
    diplomaCta: string;
    resumeCta: string;
    capabilitiesLabel: string;
    capabilities: string[];
    characterLabel: string;
    characterReactionLabel: string;
  };
  projects: {
    label: string;
    title: string;
    description: string;
    caseStudy: string;
    github: string;
    live: string;
    inProduction: string;
    inDevelopment: string;
    videoPlaceholder: string;
    playLabel: string;
    pauseLabel: string;
    previousMediaLabel: string;
    nextMediaLabel: string;
    mediaProgress: string;
    showcaseLabel: string;
    indexLabel: string;
    previousProjectLabel: string;
    nextProjectLabel: string;
    stackLabel: string;
    statusLabel: string;
  };
  community: {
    title: string;
    /** Secondary line under the title. */
    description: string;
    carouselLabel: string;
    previousLabel: string;
    nextLabel: string;
    /** `{current}` and `{total}` are replaced with the photo's position. */
    goToLabel: string;
    slides: Record<
      "devlightsPresentation" | "devlightsPrizes" | "devlightsJury" | "neatechStage" | "neatechTeam" | "neatechTrophy",
      { alt: string; caption: string }
    >;
  };
  stack: {
    label: string;
    title: string;
    description: string;
  };
  contact: {
    label: string;
    title: string;
    /** Fragment of the title under the animated highlighter. */
    titleHighlight: string;
    description: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submit: string;
    errorMessage: string;
    successMessage: string;
    linksLabel: string;
  };
  meeting: {
    title: string;
    descriptionFromService: string;
    descriptionFromContact: string;
    disclaimer: string;
    fields: {
      name: string;
      email: string;
      phone: string;
      reason: string;
      message: string;
      date: string;
      time: string;
    };
    dateTime: {
      title: string;
      open: string;
      selected: string;
      previousMonth: string;
      nextMonth: string;
      calendarLabel: string;
      timezoneLabel: string;
      confirm: string;
      cancel: string;
    };
    reasons: {
      project: string;
      job: string;
      general: string;
    };
    actions: {
      confirm: string;
      loading: string;
      back: string;
      backToForm: string;
      close: string;
      retry: string;
      whatsapp: string;
    };
    availability: {
      loading: string;
      empty: string;
      error: string;
    };
    success: {
      title: string;
      message: string;
    };
    error: {
      title: string;
      message: string;
      slotUnavailable: string;
    };
    contact: {
      title: string;
      subtitle: string;
      cta: string;
    };
    whatsapp: {
      intro: string;
      service: string;
      name: string;
      email: string;
      phone: string;
      reason: string;
      schedule: string;
      message: string;
    };
  };
  meet: {
    action: {
      title: string;
      confirm: string;
      propose: string;
      decline: string;
      acceptProposal: string;
      invalid: string;
      expired: string;
      unavailable: string;
      success: string;
      replay: string;
      error: string;
      submit: string;
      submitting: string;
      backHome: string;
      proposalDescription: string;
      proposalSelectSlot: string;
      proposalSelectedSlot: string;
      proposalSlotUnverified: string;
      proposalSlotUnavailable: string;
      proposalInvalid: string;
      proposalLinkNotActive: string;
      proposalTemporarilyUnavailable: string;
      proposalSuccessDescription: string;
      proposalReplayDescription: string;
      confirmDescription: string;
      declineDescription: string;
      declineReasonLabel: string;
      declineReasonHint: string;
      acceptProposalDescription: string;
      actionSuccessDescription: string;
      actionReplayDescription: string;
      actionTemporarilyUnavailable: string;
      actionDeliveryWarningDescription: string;
      deliveryWarning: string;
      proposalDeliveryWarningDescription: string;
    };
  };
  forms: {
    common: {
      namePlaceholder: string;
      emailPlaceholder: string;
      phonePlaceholder: string;
      messagePlaceholder: string;
      requiredFieldsMessage: string;
      submit: string;
      submitting: string;
    };
    errors: {
      required: string;
      email: string;
      name: string;
      phone: string;
      url: string;
      messageMax: string;
      messageMin: string;
      brandRequired: string;
      submission: string;
      dateRequired: string;
      timeRequired: string;
      phoneRequired: string;
      reasonRequired: string;
      slotUnavailable: string;
      timezoneRequired: string;
    };
    success: {
      fallbacks: {
        name: string;
        email: string;
        phone: string;
        message: string;
        date: string;
        time: string;
        optional: string;
      };
    };
  };
  modals: {
    closeLabel: string;
    diplomaTitle: string;
    resumeTitle: string;
    directAccessLabel: string;
    resumeDownloadLabel: string;
    resumeOpenLabel: string;
  };
  footer: {
    name: string;
    role: string;
    tagline: string;
    socialLabel: string;
    navigationHeading: string;
    navigation: {
      home: string;
      projects: string;
      about: string;
      hackathons: string;
      stack: string;
      contact: string;
    };
    projectsHeading: string;
    contactHeading: string;
    contact: {
      email: string;
      whatsApp: string;
      downloadResume: string;
    };
    stack: string;
    copyright: string;
    copyrightPrefix: string;
  };
};

export const dictionaries: Record<Language, Dictionary> = {
  es: {
    meta: {
      siteName: "Nahuel Nicolás Noir",
      role: "Full Stack Developer & AI Engineer",
      description:
        "Portfolio de Nahuel Nicolás Noir, Full Stack Developer y AI Engineer. Aplicaciones web, plataformas SaaS y agentes de IA, construidos desde la idea hasta producción.",
    },
    navigation: {
      about: "Sobre mí",
      projects: "Proyectos",
      community: "Comunidad",
      stack: "Stack",
      contact: "Contacto",
      resume: "CV",
      changeToEnglish: "Change to English",
      changeToSpanish: "Cambiar a Español",
      lightTheme: "Tema Claro",
      darkTheme: "Tema Oscuro",
      homeLabel: "Ir al inicio",
      menuLabel: "Abrir menú",
      closeMenuLabel: "Cerrar menú",
      themeToggleLabel: "Cambiar tema",
      languageToggleLabel: "Cambiar idioma a inglés",
      primaryNavigationLabel: "Navegación principal",
      stickyNavigationLabel: "Navegación fija",
      mobileNavigationLabel: "Navegación móvil",
      drawerLabel: "Menú de navegación",
    },
    hero: {
      label: "FULL STACK DEVELOPER | AI ENGINEER",
      headline: "Construyendo productos con IA desde la idea hasta producción.",
      highlightFragment: "desde la idea",
      description:
        "Combino desarrollo full stack, agentes de IA y criterio de producto para convertir procesos y necesidades de negocio en software real: medible, testeado y en producción.",
      descriptionEmphasis: ["agentes de IA", "criterio de producto", "software real"],
      ctaContact: "Contacto",
      ctaProjects: "Ver proyectos",
      metric: "+3 años desarrollando software",
      metricPrefix: "+3",
      illustrationPhrase: "Presentando en la hackIAthon de Devlights",
      portraitAlt: "Nahuel Noir presentando en la hackIAthon de Devlights",
    },
    about: {
      label: "— PERFIL",
      title: "Sobre mí",
      introHeading:
        "Soy Nahuel Noir, Full Stack Developer y AI Engineer: construyo aplicaciones web, plataformas SaaS y agentes de IA desde la idea hasta producción.",
      paragraphs: [
        "Trabajo de punta a punta: entiendo el problema, diseño la arquitectura, desarrollo frontend y backend, integro IA donde aporta valor y me aseguro de que todo funcione en producción.",
        "Desarrollé agentes de IA con LangGraph que redujeron más de un 34% la carga de trabajo diaria de negocios, optimicé aplicaciones hasta acelerar su carga inicial un 94% y mantengo sistemas con 99,9% de disponibilidad, monitoreados en tiempo real con Grafana y Sentry.",
        "Trabajo con SDD y TDD, coordino equipos y uso agentes de IA en mi flujo diario para entregar más rápido sin resignar calidad.",
      ],
      educationHeading: "Educación — Técnico en Desarrollo de Software",
      educationInstitution: "Instituto Educativo Económico Nacional (I.E.N.)",
      educationDetail: "2023–2025 · Finalizado · GPA 8.50 / 10",
      diplomaCta: "Ver título",
      resumeCta: "CV",
      capabilitiesLabel: "CAPACIDADES END-TO-END",
      capabilities: [
        "Requisitos",
        "UI/UX",
        "Frontend",
        "Backend",
        "APIs",
        "Bases de datos",
        "Deploy",
        "Agentes de IA",
        "RAG",
      ],
      characterLabel: "Ilustración de Nahuel trabajando en su laptop",
      characterReactionLabel: "Sorprender a Nahuel",
    },
    projects: {
      label: "— PROYECTOS",
      title: "Trabajos seleccionados",
      description:
        "Productos en producción con IA, arquitectura escalable y resultados medibles.",
      caseStudy: "Ver caso",
      github: "GitHub",
      live: "Ver sitio",
      inProduction: "En producción",
      inDevelopment: "Actualmente en desarrollo...",
      videoPlaceholder: "Video placeholder del proyecto",
      playLabel: "Reproducir media",
      pauseLabel: "Pausar media",
      previousMediaLabel: "Ver media anterior",
      nextMediaLabel: "Ver media siguiente",
      mediaProgress: "Media {current} de {total}",
      showcaseLabel: "Proyectos seleccionados",
      indexLabel: "Elegir proyecto",
      previousProjectLabel: "Ver proyecto anterior",
      nextProjectLabel: "Ver proyecto siguiente",
      stackLabel: "Stack",
      statusLabel: "Estado",
    },
    community: {
      title: "Ganador en dos Hackathons",
      description: "Tercer puesto en NEA Tech 2026 y en la hackIAthon de Devlights",
      carouselLabel: "Fotos de los hackathons",
      previousLabel: "Ver foto anterior",
      nextLabel: "Ver foto siguiente",
      goToLabel: "Ver foto {current} de {total}",
      slides: {
        devlightsPresentation: {
          alt: "Nahuel presenta el proyecto de su equipo ante el público, con micrófono, junto a sus cuatro compañeros",
          caption: "hackIAthon de Devlights — Presentación del proyecto",
        },
        devlightsPrizes: {
          alt: "Los cinco integrantes del equipo sonríen con sus premios y el cartel de reconocimiento",
          caption: "hackIAthon de Devlights — El equipo con sus premios",
        },
        devlightsJury: {
          alt: "El equipo posa junto a un miembro del jurado frente al escenario",
          caption: "hackIAthon de Devlights — Con el jurado",
        },
        neatechStage: {
          alt: "El equipo sobre el escenario de NEA Tech con el trofeo y el cheque del premio",
          caption: "NEA Tech 2026 — Premiación en el escenario",
        },
        neatechTeam: {
          alt: "El equipo premiado posa en el escenario de NEA Tech frente a la pantalla del evento",
          caption: "NEA Tech 2026 — El equipo premiado",
        },
        neatechTrophy: {
          alt: "Trofeo de NEA Tech 2026 sostenido en una mano",
          caption: "NEA Tech 2026 — El trofeo",
        },
      },
    },
    stack: {
      label: "— STACK",
      title: "Toolbox",
      description: "Herramientas con las que diseño, construyo, despliego y opero productos con IA.",
    },
    contact: {
      label: "— CONTACTO",
      title: "Construyamos algo útil.",
      titleHighlight: "útil.",
      description: "",
      emailLabel: "Email",
      emailPlaceholder: "tu@email.com",
      messageLabel: "Mensaje",
      messagePlaceholder: "Cuéntame brevemente sobre tu proyecto…",
      submit: "Enviar mensaje",
      errorMessage: "No se pudo enviar el mensaje. Intentá nuevamente o escribime por WhatsApp.",
      successMessage: "Recibí tu mensaje. Te responderé pronto.",
      linksLabel: "Canales de contacto",
    },
    meeting: {
      title: "Agendar llamada",
      descriptionFromService: "Elegí un día y horario disponible para solicitar una reunión sobre tu proyecto.",
      descriptionFromContact:
        "Completá tus datos y elegí un horario disponible para solicitar una reunión breve.",
      disclaimer:
        "La reunión quedará pendiente de confirmación. Si el horario sigue disponible, te voy a enviar la convocatoria con el enlace de Google Meet.",
      fields: {
        name: "Nombre",
        email: "Email",
        phone: "WhatsApp / Teléfono",
        reason: "Motivo de la llamada",
        message: "Mensaje adicional",
        date: "Fecha",
        time: "Horario disponible",
      },
      dateTime: {
        title: "Elegí fecha y horario",
        open: "Elegir fecha y horario",
        selected: "Horario seleccionado",
        previousMonth: "Mes anterior",
        nextMonth: "Mes siguiente",
        calendarLabel: "Calendario de disponibilidad",
        timezoneLabel: "Horario local",
        confirm: "Confirmar horario",
        cancel: "Cancelar",
      },
      reasons: {
        project: "Proyecto / servicio",
        job: "Oportunidad laboral",
        general: "Consulta general",
      },
      actions: {
        confirm: "Confirmar solicitud",
        loading: "Solicitando reunión...",
        back: "Volver",
        backToForm: "Volver al formulario",
        close: "Cerrar",
        retry: "Reintentar",
        whatsapp: "Continuar por WhatsApp →",
      },
      availability: {
        loading: "Buscando horarios disponibles...",
        empty: "No hay horarios disponibles para este día. Elegí otra fecha.",
        error:
          "No se pudieron cargar los horarios disponibles. Intentá nuevamente o contactame por WhatsApp.",
      },
      success: {
        title: "Reunión solicitada con éxito",
        message:
          "Recibí tu solicitud. En las próximas horas voy a confirmar la disponibilidad y enviarte la convocatoria con el enlace de Google Meet, o te voy a proponer otro horario.",
      },
      error: {
        title: "Error al solicitar reunión",
        message: "No se pudo solicitar la reunión. Intentá nuevamente o contactame por WhatsApp.",
        slotUnavailable: "Ese horario ya no está disponible. Elegí otro horario para solicitar la reunión.",
      },
      contact: {
        title: "¿Buscás un Full Stack Developer o AI Engineer para tu equipo o proyecto?",
        subtitle: "Agendemos una llamada breve para conversar próximos pasos.",
        cta: "Agendar llamada",
      },
      whatsapp: {
        intro: "Hola Nahuel, quiero solicitar una reunión.",
        service: "Servicio",
        name: "Nombre",
        email: "Correo",
        phone: "WhatsApp",
        reason: "Motivo",
        schedule: "Horario solicitado",
        message: "Mensaje",
      },
    },
    meet: {
      action: {
        title: "Acción de reunión",
        confirm: "Confirmar reunión",
        propose: "Proponer otro horario",
        decline: "Rechazar reunión",
        acceptProposal: "Aceptar horario propuesto",
        invalid: "Este enlace no es válido",
        expired: "Este enlace venció",
        unavailable: "La acción no está disponible",
        success: "Acción completada",
        replay: "Esta acción ya fue completada",
        error: "No se pudo completar la acción",
        submit: "Continuar",
        submitting: "Procesando…",
        backHome: "Volver al portfolio",
        proposalDescription: "Elegí un nuevo día y horario disponible para enviar una propuesta.",
        proposalSelectSlot: "Elegí un día y horario disponible.",
        proposalSelectedSlot: "Horario propuesto",
        proposalSlotUnverified: "No podemos confirmar este horario en este momento. Elegí otro horario o intentá más tarde.",
        proposalSlotUnavailable: "Este horario ya no está disponible. Elegí otro horario.",
        proposalInvalid: "No se pudo validar el horario seleccionado. Elegí otro horario e intentá nuevamente.",
        proposalLinkNotActive: "Este enlace no es válido, venció o ya fue utilizado.",
        proposalTemporarilyUnavailable: "No se pudo enviar la propuesta en este momento. Intentá nuevamente más tarde.",
        proposalSuccessDescription: "La nueva propuesta fue enviada correctamente.",
        proposalReplayDescription: "Esta propuesta ya había sido enviada. No se realizó ningún cambio adicional.",
        confirmDescription: "Confirmá esta reunión para reservar el horario seleccionado.",
        declineDescription: "Podés rechazar esta reunión. El motivo es opcional.",
        declineReasonLabel: "Motivo del rechazo",
        declineReasonHint: "Opcional. Compartí contexto útil para la otra persona.",
        acceptProposalDescription: "Aceptá el horario propuesto para confirmar la reunión.",
        actionSuccessDescription: "La acción se completó correctamente.",
        actionReplayDescription: "Esta acción ya había sido completada. No se realizó ningún cambio adicional.",
        actionTemporarilyUnavailable: "No se pudo completar esta acción en este momento. Intentá nuevamente más tarde.",
        actionDeliveryWarningDescription: "La acción fue guardada, pero no se pudo confirmar la entrega de seguimiento.",
        deliveryWarning: "Entrega sin confirmar",
        proposalDeliveryWarningDescription: "La propuesta fue guardada, pero no se pudo confirmar la entrega de la notificación.",
      },
    },
    forms: {
      common: {
        namePlaceholder: "Coloca tu nombre completo",
        emailPlaceholder: "Coloca tu mail principal",
        phonePlaceholder: "Coloca tu WhatsApp o teléfono",
        messagePlaceholder: "Contame brevemente qué necesitás…",
        requiredFieldsMessage: "Completá los campos obligatorios para enviar tu solicitud.",
        submit: "Enviar solicitud",
        submitting: "Enviando solicitud…",
      },
      errors: {
        required: "Este campo es obligatorio.",
        email: "Ingresá un correo válido.",
        name: "Ingresá un nombre válido.",
        phone: "Ingresá un teléfono válido.",
        url: "Ingresá una URL válida.",
        messageMax: "El mensaje no puede superar los 500 caracteres.",
        messageMin: "El mensaje debe tener al menos 10 caracteres.",
        brandRequired: "Indicá el nombre de la marca o empresa.",
        submission: "No se pudo enviar la solicitud. Intentá nuevamente o contactame por WhatsApp.",
        dateRequired: "Seleccioná una fecha.",
        timeRequired: "Seleccioná un horario.",
        phoneRequired: "Ingresá un WhatsApp o teléfono de contacto.",
        reasonRequired: "Seleccioná un motivo.",
        slotUnavailable: "Ese horario ya no está disponible.",
        timezoneRequired: "No se pudo identificar una zona horaria válida.",
      },
      success: {
        fallbacks: {
          name: "Nombre no indicado",
          email: "Correo no indicado",
          phone: "Teléfono no indicado",
          message: "Sin mensaje adicional",
          date: "Fecha no seleccionada",
          time: "Horario no seleccionado",
          optional: "No indicado",
        },
      },
    },
    modals: {
      closeLabel: "Cerrar modal",
      diplomaTitle: "Título",
      resumeTitle: "CV",
      directAccessLabel: "Abrir o descargar documento",
      resumeDownloadLabel: "Descargar",
      resumeOpenLabel: "Abrir en nueva pestaña",
    },
    footer: {
      name: "Nahuel Nicolás Noir",
      role: "Full Stack Developer | AI Engineer",
      tagline: "Construyo aplicaciones web, plataformas SaaS y agentes de IA, desde la idea hasta producción.",
      socialLabel: "Redes y contacto directo",
      navigationHeading: "Navegación",
      navigation: {
        home: "Inicio",
        projects: "Proyectos",
        about: "Sobre mí",
        hackathons: "Hackathons",
        stack: "Stack",
        contact: "Contacto",
      },
      projectsHeading: "Proyectos",
      contactHeading: "Contacto",
      contact: {
        email: "Email",
        whatsApp: "WhatsApp",
        downloadResume: "Descargar CV →",
      },
      stack: "TypeScript · JavaScript · React · Next.js · Node.js · NestJS · PostgreSQL · LangGraph",
      copyright: "© 2026 Nahuel Nicolás Noir · Corrientes, Argentina",
      copyrightPrefix: "©",
    },
  },
  en: {
    meta: {
      siteName: "Nahuel Nicolas Noir",
      role: "Full-Stack Developer",
      description:
        "Portfolio of Nahuel Noir, Full-Stack Developer. Digital products, frontend, backend, and automation built from idea to production.",
    },
    navigation: {
      about: "About Me",
      projects: "Projects",
      community: "Community",
      stack: "Stack",
      contact: "Contact",
      resume: "Resume",
      changeToEnglish: "Change to English",
      changeToSpanish: "Cambiar a Español",
      lightTheme: "Light Theme",
      darkTheme: "Dark Theme",
      homeLabel: "Go to top",
      menuLabel: "Open menu",
      closeMenuLabel: "Close menu",
      themeToggleLabel: "Toggle theme",
      languageToggleLabel: "Change language to Spanish",
      primaryNavigationLabel: "Primary navigation",
      stickyNavigationLabel: "Sticky navigation",
      mobileNavigationLabel: "Mobile navigation",
      drawerLabel: "Navigation menu",
    },
    hero: {
      label: "FULL STACK DEVELOPER",
      headline: "Building digital products from idea to production.",
      highlightFragment: "from idea",
      description:
        "I combine frontend, backend, product design, and technical judgment to turn ideas, processes, and business needs into real software: documented, tested, and deployed.",
      descriptionEmphasis: ["product design", "technical judgment", "real software"],
      ctaContact: "Contact",
      ctaProjects: "View projects",
      metric: "+3 years building software",
      metricPrefix: "+3",
      illustrationPhrase: "Crafting digital solutions...",
      portraitAlt: "Nahuel Noir speaking into a microphone in front of his laptop",
    },
    about: {
      label: "— PROFILE",
      title: "About Me",
      introHeading:
        "I'm Nahuel Noir, a Full-Stack Developer focused on building digital products from idea to production.",
      paragraphs: [
        "I help turn ideas, business needs and internal processes into real software: clear interfaces, functional workflows, reliable backend logic and deployable solutions.",
        "My work starts by understanding the problem, defining what needs to be built and then shaping it into a product that is useful, maintainable and ready to grow.",
        "I care about clean user experiences, solid architecture and practical execution. Whether it is a landing page, an e-commerce platform, an internal tool or an automation, my goal is to build software that looks good, works well and solves a real need.",
      ],
      educationHeading: "Education — Software Development Technician",
      educationInstitution: "Instituto Económico Nacional (I.E.N.)",
      educationDetail: "2023–2025 · Completed · GPA 8.50 / 10",
      diplomaCta: "View diploma",
      resumeCta: "Resume",
      capabilitiesLabel: "END-TO-END CAPABILITIES",
      capabilities: [
        "Requirements",
        "UI/UX",
        "Frontend",
        "Backend",
        "APIs",
        "Databases",
        "Deploy",
        "Automation",
        "AI Workflows",
      ],
      characterLabel: "Illustration of Nahuel working at his laptop",
      characterReactionLabel: "Surprise Nahuel",
    },
    projects: {
      label: "— WORK",
      title: "Selected work",
      description: "Real products built with focus on experience, architecture and end-to-end functionality.",
      caseStudy: "Case study",
      github: "GitHub",
      live: "View live",
      inProduction: "In production",
      inDevelopment: "Currently in development...",
      videoPlaceholder: "Project video placeholder",
      playLabel: "Play media",
      pauseLabel: "Pause media",
      previousMediaLabel: "View previous media",
      nextMediaLabel: "View next media",
      mediaProgress: "Media {current} of {total}",
      showcaseLabel: "Selected projects",
      indexLabel: "Choose a project",
      previousProjectLabel: "View previous project",
      nextProjectLabel: "View next project",
      stackLabel: "Stack",
      statusLabel: "Status",
    },
    community: {
      title: "Winner of two hackathons",
      description: "Active member of the tech community",
      carouselLabel: "Hackathon photos",
      previousLabel: "View previous photo",
      nextLabel: "View next photo",
      goToLabel: "View photo {current} of {total}",
      slides: {
        devlightsPresentation: {
          alt: "Nahuel presents his team's project to the audience, holding a microphone, next to his four teammates",
          caption: "Devlights hackIAthon — Presenting the project",
        },
        devlightsPrizes: {
          alt: "The five team members smile with their prizes and the award sign",
          caption: "Devlights hackIAthon — The team with their prizes",
        },
        devlightsJury: {
          alt: "The team poses with a member of the jury in front of the stage",
          caption: "Devlights hackIAthon — With the jury",
        },
        neatechStage: {
          alt: "The team on the NEA Tech stage with the trophy and the prize cheque",
          caption: "NEA Tech 2026 — Award ceremony on stage",
        },
        neatechTeam: {
          alt: "The awarded team poses on the NEA Tech stage in front of the event screen",
          caption: "NEA Tech 2026 — The awarded team",
        },
        neatechTrophy: {
          alt: "NEA Tech 2026 trophy held in one hand",
          caption: "NEA Tech 2026 — The trophy",
        },
      },
    },
    stack: {
      label: "— STACK",
      title: "Toolbox",
      description: "Tools I use to design, build, optimize and ship digital products.",
    },
    contact: {
      label: "— CONTACT",
      title: "Let's build something useful.",
      titleHighlight: "useful.",
      description: "",
      emailLabel: "Email",
      emailPlaceholder: "you@email.com",
      messageLabel: "Message",
      messagePlaceholder: "Tell me briefly about your project…",
      submit: "Send message",
      errorMessage: "Your message could not be sent. Try again or contact me on WhatsApp.",
      successMessage: "I received your message. I will get back to you soon.",
      linksLabel: "Contact channels",
    },
    meeting: {
      title: "Schedule a call",
      descriptionFromService: "Choose an available day and time to request a meeting about your project.",
      descriptionFromContact:
        "Complete your details and choose an available time to request a brief meeting.",
      disclaimer:
        "The meeting will be pending confirmation. If the time is still available, I'll send you the invite with the Google Meet link.",
      fields: {
        name: "Name",
        email: "Email",
        phone: "WhatsApp / Phone",
        reason: "Call reason",
        message: "Additional message",
        date: "Date",
        time: "Available time",
      },
      dateTime: {
        title: "Choose a date and time",
        open: "Choose date and time",
        selected: "Selected time",
        previousMonth: "Previous month",
        nextMonth: "Next month",
        calendarLabel: "Availability calendar",
        timezoneLabel: "Local time",
        confirm: "Confirm time",
        cancel: "Cancel",
      },
      reasons: {
        project: "Project / service",
        job: "Job opportunity",
        general: "General inquiry",
      },
      actions: {
        confirm: "Confirm request",
        loading: "Requesting meeting...",
        back: "Back",
        backToForm: "Back to form",
        close: "Close",
        retry: "Retry",
        whatsapp: "Continue on WhatsApp →",
      },
      availability: {
        loading: "Searching available times...",
        empty: "No available times for this day. Choose another date.",
        error: "Could not load available times. Try again or contact me on WhatsApp.",
      },
      success: {
        title: "Meeting request sent successfully",
        message:
          "I received your request. In the next few hours I'll confirm availability and send you the invite with the Google Meet link, or I'll propose another time.",
      },
      error: {
        title: "Error requesting meeting",
        message: "Could not request the meeting. Try again or contact me on WhatsApp.",
        slotUnavailable: "That time is no longer available. Choose another time to request the meeting.",
      },
      contact: {
        title: "Interested in my profile or services?",
        subtitle: "Let's schedule a brief call to discuss next steps.",
        cta: "Schedule a call",
      },
      whatsapp: {
        intro: "Hi Nahuel, I want to request a meeting.",
        service: "Service",
        name: "Name",
        email: "Email",
        phone: "WhatsApp",
        reason: "Reason",
        schedule: "Requested time",
        message: "Message",
      },
    },
    meet: {
      action: {
        title: "Meeting action",
        confirm: "Confirm meeting",
        propose: "Propose another time",
        decline: "Decline meeting",
        acceptProposal: "Accept proposed time",
        invalid: "This link is invalid",
        expired: "This link has expired",
        unavailable: "This action is unavailable",
        success: "Action completed",
        replay: "This action was already completed",
        error: "The action could not be completed",
        submit: "Continue",
        submitting: "Processing…",
        backHome: "Back to portfolio",
        proposalDescription: "Choose a new available day and time to send a proposal.",
        proposalSelectSlot: "Choose an available day and time.",
        proposalSelectedSlot: "Proposed time",
        proposalSlotUnverified: "We cannot verify this time right now. Choose another time or try again later.",
        proposalSlotUnavailable: "This time is no longer available. Choose another time.",
        proposalInvalid: "The selected time could not be validated. Choose another time and try again.",
        proposalLinkNotActive: "This link is invalid, expired, or has already been used.",
        proposalTemporarilyUnavailable: "The proposal could not be sent right now. Try again later.",
        proposalSuccessDescription: "The new proposal was sent successfully.",
        proposalReplayDescription: "This proposal was already sent. No additional change was made.",
        confirmDescription: "Confirm this meeting to reserve the selected time.",
        declineDescription: "You can decline this meeting. A reason is optional.",
        declineReasonLabel: "Decline reason",
        declineReasonHint: "Optional. Share helpful context with the other person.",
        acceptProposalDescription: "Accept the proposed time to confirm the meeting.",
        actionSuccessDescription: "The action was completed successfully.",
        actionReplayDescription: "This action was already completed. No additional change was made.",
        actionTemporarilyUnavailable: "This action could not be completed right now. Try again later.",
        actionDeliveryWarningDescription: "The action was saved, but follow-up delivery could not be confirmed.",
        deliveryWarning: "Delivery unconfirmed",
        proposalDeliveryWarningDescription: "The proposal was saved, but notification delivery could not be confirmed.",
      },
    },
    forms: {
      common: {
        namePlaceholder: "Enter your full name",
        emailPlaceholder: "Enter your main email",
        phonePlaceholder: "Enter your WhatsApp or phone",
        messagePlaceholder: "Tell me briefly what you need…",
        requiredFieldsMessage: "Complete the required fields to send your request.",
        submit: "Send request",
        submitting: "Sending request…",
      },
      errors: {
        required: "This field is required.",
        email: "Enter a valid email address.",
        name: "Enter a valid name.",
        phone: "Enter a valid phone number.",
        url: "Enter a valid URL.",
        messageMax: "The message cannot exceed 500 characters.",
        messageMin: "The message must be at least 10 characters.",
        brandRequired: "Enter the brand or company name.",
        submission: "The request could not be sent. Try again or contact me on WhatsApp.",
        dateRequired: "Select a date.",
        timeRequired: "Select a time.",
        phoneRequired: "Enter a WhatsApp number or contact phone.",
        reasonRequired: "Select a reason.",
        slotUnavailable: "That time is no longer available.",
        timezoneRequired: "A valid time zone could not be identified.",
      },
      success: {
        fallbacks: {
          name: "Name not provided",
          email: "Email not provided",
          phone: "Phone not provided",
          message: "No additional message",
          date: "Date not selected",
          time: "Time not selected",
          optional: "Not provided",
        },
      },
    },
    modals: {
      closeLabel: "Close modal",
      diplomaTitle: "Diploma",
      resumeTitle: "Resume",
      directAccessLabel: "Open or download document",
      resumeDownloadLabel: "Download",
      resumeOpenLabel: "Open in new tab",
    },
    footer: {
      name: "Nahuel Nicolás Noir",
      role: "Full Stack Developer | AI Engineer",
      tagline: "I build web applications, SaaS platforms and AI agents, from idea to production.",
      socialLabel: "Social and direct contact",
      navigationHeading: "Navigation",
      navigation: {
        home: "Home",
        projects: "Projects",
        about: "About",
        hackathons: "Hackathons",
        stack: "Stack",
        contact: "Contact",
      },
      projectsHeading: "Projects",
      contactHeading: "Contact",
      contact: {
        email: "Email",
        whatsApp: "WhatsApp",
        downloadResume: "Download Resume →",
      },
      stack: "TypeScript · JavaScript · React · Next.js · Node.js · NestJS · PostgreSQL · LangGraph",
      copyright: "© 2026 Nahuel Nicolás Noir · Corrientes, Argentina",
      copyrightPrefix: "©",
    },
  },
};

export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_STORAGE_KEY = "nn-lang";
export const LANGUAGE_CHANGE_EVENT = "nn-lang-change";

export function isLanguage(value: string | null | undefined): value is Language {
  return SUPPORTED_LANGUAGES.includes(value as Language);
}

export function normalizeLanguage(value: string | null | undefined): Language {
  if (!value) {
    return DEFAULT_LANGUAGE;
  }

  const baseLanguage = value.toLowerCase().split("-")[0];

  return isLanguage(baseLanguage) ? baseLanguage : DEFAULT_LANGUAGE;
}

export function detectBrowserLanguage(navigatorLanguage?: string): Language {
  return normalizeLanguage(navigatorLanguage);
}

export function getDictionary(language: Language): Dictionary {
  return dictionaries[language];
}
