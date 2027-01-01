import {
  ArchetypeConfig,
  ClientArchetype,
  DietConfig,
  DietOption,
  HiddenTrait,
  LabPersonality,
  LeagueConfig,
  NarrativeEvent,
  ObjectiveConfig,
  ObjectiveId,
  RestConfig,
  RestOption,
  RivalCoach,
  TrainingConfig,
  TrainingOption,
} from './types';

export const TRAINING_OPTIONS: Record<TrainingOption, TrainingConfig> = {
  fuerza_baja: {
    id: 'fuerza_baja',
    label: 'Fuerza baja',
    cost: 5,
    shortDesc: 'Cargas moderadas y técnica cuidada.',
    expectedNote: 'Progreso constante en fuerza con poco desgaste.',
    musculo: 2,
    grasa: -1,
    fuerza: 4,
    moral: 2,
    fatiga: 6,
    riesgo: 2,
  },
  fuerza_alta: {
    id: 'fuerza_alta',
    label: 'Fuerza alta',
    cost: 15,
    shortDesc: 'Series pesadas cerca del límite.',
    expectedNote: 'Sube fuerte la fuerza, pero exige buena recuperación.',
    musculo: 3,
    grasa: -1,
    fuerza: 8,
    moral: 1,
    fatiga: 18,
    riesgo: 14,
  },
  volumen: {
    id: 'volumen',
    label: 'Volumen',
    cost: 15,
    shortDesc: 'Muchas series para buscar tamaño muscular.',
    expectedNote: 'Gran estímulo de músculo; pide comida y descanso.',
    musculo: 7,
    grasa: 0,
    fuerza: 3,
    moral: 0,
    fatiga: 20,
    riesgo: 11,
  },
  definicion: {
    id: 'definicion',
    label: 'Definición',
    cost: 10,
    shortDesc: 'Ritmo alto, circuitos y cardio final.',
    expectedNote: 'Baja grasa rápido, aunque puede agotar el ánimo.',
    musculo: 0,
    grasa: -6,
    fuerza: -1,
    moral: -2,
    fatiga: 14,
    riesgo: 7,
  },
  descanso: {
    id: 'descanso',
    label: 'Descanso',
    cost: 0,
    shortDesc: 'Semana suave de movilidad y paseos.',
    expectedNote: 'Recupera al cuerpo y calma las molestias.',
    musculo: 0,
    grasa: 0,
    fuerza: 0,
    moral: 5,
    fatiga: -24,
    riesgo: -16,
  },
};

export const TRAINING_LIST: TrainingConfig[] = [
  TRAINING_OPTIONS.fuerza_baja,
  TRAINING_OPTIONS.fuerza_alta,
  TRAINING_OPTIONS.volumen,
  TRAINING_OPTIONS.definicion,
  TRAINING_OPTIONS.descanso,
];

export const DIET_OPTIONS: Record<DietOption, DietConfig> = {
  alta_proteina: {
    id: 'alta_proteina',
    label: 'Alta proteína',
    cost: 40,
    shortDesc: 'Comida limpia con buena ración de proteína.',
    expectedNote: 'Apoya el crecimiento y la recuperación muscular.',
    musculoMod: 3,
    grasaMod: -1,
    fuerzaMod: 2,
    moral: 3,
    fatiga: -6,
    riesgo: -3,
  },
  equilibrada: {
    id: 'equilibrada',
    label: 'Equilibrada',
    cost: 20,
    shortDesc: 'Platos caseros medidos y sostenibles.',
    expectedNote: 'Mantiene la energía sin castigar el bolsillo.',
    musculoMod: 1,
    grasaMod: -1,
    fuerzaMod: 1,
    moral: 1,
    fatiga: -2,
    riesgo: -1,
  },
  ahorro: {
    id: 'ahorro',
    label: 'Ahorro',
    cost: 0,
    shortDesc: 'Comida básica y raciones justas.',
    expectedNote: 'Cuida el dinero, pero frena el progreso físico.',
    musculoMod: -3,
    grasaMod: -1,
    fuerzaMod: -2,
    moral: -4,
    fatiga: 7,
    riesgo: 4,
  },
  comida_basura: {
    id: 'comida_basura',
    label: 'Comida basura',
    cost: 5,
    shortDesc: 'Fritangas, refrescos y cenas sin control.',
    expectedNote: 'Sube el ánimo hoy, pero añade grasa y pesadez.',
    musculoMod: 0,
    grasaMod: 5,
    fuerzaMod: -1,
    moral: 5,
    fatiga: 8,
    riesgo: 5,
  },
};

export const DIET_LIST: DietConfig[] = [
  DIET_OPTIONS.alta_proteina,
  DIET_OPTIONS.equilibrada,
  DIET_OPTIONS.ahorro,
  DIET_OPTIONS.comida_basura,
];

export const REST_OPTIONS: Record<RestOption, RestConfig> = {
  normal: {
    id: 'normal',
    label: 'Normal',
    cost: 0,
    shortDesc: 'Sueño habitual entre trabajo y casa.',
    expectedNote: 'Descanso suficiente solo si no abusas de carga.',
    musculoBonus: 0,
    fuerzaBonus: 0,
    moral: 0,
    fatiga: 0,
    riesgo: 0,
  },
  extra: {
    id: 'extra',
    label: 'Extra',
    cost: 25,
    shortDesc: 'Siestas, masaje local y horarios estrictos.',
    expectedNote: 'Acelera la recuperación y protege articulaciones.',
    musculoBonus: 1,
    fuerzaBonus: 1,
    moral: 4,
    fatiga: -14,
    riesgo: -10,
  },
};

export const REST_LIST: RestConfig[] = [
  REST_OPTIONS.normal,
  REST_OPTIONS.extra,
];

export const OBJECTIVES: Record<ObjectiveId, ObjectiveConfig> = {
  salud: {
    id: 'salud',
    label: 'Salud',
    shortLabel: 'Salud',
    targetValue: 35,
    weeklyFee: 20,
    description: 'Cuidar el cuerpo, bajar algo de peso y ganar hábito.',
    pressureNote: 'Exigencia muy baja.',
    isCompetition: false,
  },
  estetica: {
    id: 'estetica',
    label: 'Estética',
    shortLabel: 'Estética',
    targetValue: 50,
    weeklyFee: 25,
    description: 'Mejorar presencia física y bajar grasa con calma.',
    pressureNote: 'Exigencia moderada.',
    isCompetition: false,
  },
  rehabilitacion: {
    id: 'rehabilitacion',
    label: 'Rehabilitación',
    shortLabel: 'Rehab.',
    targetValue: 40,
    weeklyFee: 30,
    description: 'Recuperar confianza articular y moverse sin dolor.',
    pressureNote: 'Exigencia baja y progresiva.',
    isCompetition: false,
  },
  autoestima: {
    id: 'autoestima',
    label: 'Autoestima',
    shortLabel: 'Autoestima',
    targetValue: 42,
    weeklyFee: 20,
    description: 'Sentirse mejor al espejo y crear constancia real.',
    pressureNote: 'Exigencia suave.',
    isCompetition: false,
  },
  rendimiento: {
    id: 'rendimiento',
    label: 'Rendimiento',
    shortLabel: 'Rendimiento',
    targetValue: 62,
    weeklyFee: 35,
    description: 'Subir marcas y condición general con cabeza.',
    pressureNote: 'Exigencia alta y equilibrada.',
    isCompetition: false,
  },
  competir_local: {
    id: 'competir_local',
    label: 'Competir local',
    shortLabel: 'Local',
    targetValue: 68,
    weeklyFee: 40,
    description: 'Prepararse para una tarima de barrio exigente.',
    pressureNote: 'Exigencia muy alta.',
    isCompetition: true,
  },
  competir_regional: {
    id: 'competir_regional',
    label: 'Competir regional',
    shortLabel: 'Regional',
    targetValue: 80,
    weeklyFee: 50,
    description: 'Ir a por el Campeonato Regional que salva el gimnasio.',
    pressureNote: 'Exigencia máxima.',
    isCompetition: true,
  },
  competir_nacional: {
    id: 'competir_nacional',
    label: 'Competir nacional',
    shortLabel: 'Nacional',
    targetValue: 90,
    weeklyFee: 60,
    description: 'Medirse contra los mejores gimnasios del país.',
    pressureNote: 'Exigencia élite.',
    isCompetition: true,
  },
};

export const OBJECTIVE_LIST: ObjectiveConfig[] = [
  OBJECTIVES.salud,
  OBJECTIVES.autoestima,
  OBJECTIVES.rehabilitacion,
  OBJECTIVES.estetica,
  OBJECTIVES.rendimiento,
  OBJECTIVES.competir_local,
  OBJECTIVES.competir_regional,
  OBJECTIVES.competir_nacional,
];

export const ARCHETYPES: Record<ClientArchetype, ArchetypeConfig> = {
  veterano_terco: {
    id: 'veterano_terco',
    label: 'Veterano terco',
    personalityLabel: 'Orgulloso y metódico',
    unlockLeague: 'local',
    ceilingMin: 55,
    ceilingMax: 74,
    baseAgeMin: 40,
    baseAgeMax: 52,
    ambientLines: [
      '«Llevo más años en esto que tú en la escuela. No me cambies la rutina.»',
      '«Aquí se viene a mover hierro, no a mirar gráficas.»',
      '«Mientras no me toques el lunes de pecho, hablamos.»',
    ],
    raiseAcceptLine: '«Por fin alguien que entrena en serio. Vamos a ello.»',
    raiseResistLine: '«A mi edad no me gustan los experimentos raros. Pero te sigo esta semana.»',
    lowerInsultedLine: '«¿Que no puedo? Yo he levantado más que tú con una mano.»',
    lowerRelievedLine: '«Bueno... tampoco hace falta hacerse el héroe todos los días.»',
    reportHintLine: 'Se quejó del volumen otra vez. Es de los que no cambian de rutina fácil.',
    storyTemplates: [
      'Lleva 20 años pisando salas de hierro y no se fía de los entrenadores jóvenes.',
      'Trabajó en la obra y presume de no haber faltado nunca a una sesión.',
    ],
    initialStats: { musculo: 48, grasa: 34, fuerza: 52, moral: 60, fatiga: 22 },
  },
  adolescente_ansioso: {
    id: 'adolescente_ansioso',
    label: 'Adolescente ansioso',
    personalityLabel: 'Impulsivo e inseguro',
    unlockLeague: 'local',
    ceilingMin: 58,
    ceilingMax: 84,
    baseAgeMin: 17,
    baseAgeMax: 19,
    ambientLines: [
      '«¿Cuánto me falta para estar marcado?»',
      '«Vi un vídeo ayer que decía que si no fallo no crezco... ¿es verdad?»',
      '«Quiero llegar fuerte antes del verano, míster.»',
    ],
    raiseAcceptLine: '«¿En serio? ¡Vale, voy a darlo todo!»',
    raiseResistLine: '«Uff... no sé si me da la cabeza para tanto ahora mismo.»',
    lowerInsultedLine: '«¿Entonces no sirvo? Bueno...»',
    lowerRelievedLine: '«Uf, menos mal. Me estaba agobiando pensando que no llegaba.»',
    reportHintLine: 'Progresa rápido pero se desanima con cualquier derrota. Cuidado con la moral.',
    storyTemplates: [
      'Quiere resultados ya y se compara cada día con gente de internet.',
      'Es su primer gimnasio serio; tiene energía de sobra pero poca paciencia.',
    ],
    initialStats: { musculo: 28, grasa: 26, fuerza: 28, moral: 64, fatiga: 16 },
  },
  influencer_confiado: {
    id: 'influencer_confiado',
    label: 'Influencer confiado',
    personalityLabel: 'Exigente y pendiente de la imagen',
    unlockLeague: 'local',
    ceilingMin: 50,
    ceilingMax: 78,
    baseAgeMin: 22,
    baseAgeMax: 27,
    ambientLines: [
      '«Esto lo subo a historias, ¿sí?»',
      '«Necesito un cambio brutal en doce semanas para mi canal.»',
      '«Con buena luz ya parezco otro, solo falta volumen.»',
    ],
    raiseAcceptLine: '«Brutal, eso va a dar unas visitas increíbles. Cuenta conmigo.»',
    raiseResistLine: '«Mira que si me lesiono se me cae el contenido...»',
    lowerInsultedLine: '«¿Me estás diciendo que no doy la talla? Mis seguidores se van a reír.»',
    lowerRelievedLine: '«Vale, lo venderemos como una fase de enfoque inteligente.»',
    reportHintLine: 'Está más pendiente del espejo y de la cámara que de la técnica real.',
    storyTemplates: [
      'Vive de redes sociales y prometió una transformación épica a sus seguidores.',
      'Entrena bien si se siente protagonista, pero odia que cuestionen su nivel.',
    ],
    initialStats: { musculo: 40, grasa: 24, fuerza: 36, moral: 70, fatiga: 18 },
  },
  oficinista_quemado: {
    id: 'oficinista_quemado',
    label: 'Oficinista quemado',
    personalityLabel: 'Cansado pero agradecido',
    unlockLeague: 'local',
    ceilingMin: 36,
    ceilingMax: 62,
    baseAgeMin: 34,
    baseAgeMax: 44,
    ambientLines: [
      '«Hoy casi no dormí. ¿Puedo saltarme el entrenamiento?»',
      '«Entre reuniones y niños apenas llego a respirar.»',
      '«Solo quiero volver a casa sin dolor de espalda.»',
    ],
    raiseAcceptLine: '«Bueno... intentaré organizarme mejor para cumplirte.»',
    raiseResistLine: '«Imposible con este horario, entrenador. Voy al límite ya.»',
    lowerInsultedLine: '«Entiendo... es que tampoco doy mucho más ahora.»',
    lowerRelievedLine: '«Gracias, de verdad. Necesitaba que alguien me dijera que no hace falta correr tanto.»',
    reportHintLine: 'Llega con la cabeza llena del trabajo y le cuesta recuperar entre sesiones.',
    storyTemplates: [
      'Pasa diez horas frente a la pantalla y llega al gimnasio agotado cada tarde.',
      'Busca salud y un respiro del estrés laboral antes que cualquier trofeo.',
    ],
    initialStats: { musculo: 26, grasa: 46, fuerza: 24, moral: 48, fatiga: 32 },
  },
  geneticamente_dotado_vago: {
    id: 'geneticamente_dotado_vago',
    label: 'Genéticamente dotado vago',
    personalityLabel: 'Talento natural, poca constancia',
    unlockLeague: 'regional',
    ceilingMin: 76,
    ceilingMax: 95,
    baseAgeMin: 19,
    baseAgeMax: 24,
    ambientLines: [
      '«Si total, ya estoy bien así.»',
      '«¿Otra serie? Si ya salió fácil la primera.»',
      '«Mañana si eso me pongo en serio.»',
    ],
    raiseAcceptLine: '«¿Más? Bueno, si tú lo dices...»',
    raiseResistLine: '«Qué pereza, míster. Tampoco nos vamos a matar.»',
    lowerInsultedLine: '«Hombre, si quisiera podría barrer la sala entera.»',
    lowerRelievedLine: '«Mejor, así me sobra tarde.»',
    reportHintLine: 'Le sobra talento y le falta disciplina. Si no le aprietas, se estanca.',
    storyTemplates: [
      'Tiene una genética privilegiada que responde con poco esfuerzo, pero evita sufrir.',
      'Nunca ha necesitado esforzarse para destacar y se aburre en cuanto el plan baja.',
    ],
    initialStats: { musculo: 46, grasa: 22, fuerza: 48, moral: 58, fatiga: 10 },
  },
  ex_atleta_lesionado: {
    id: 'ex_atleta_lesionado',
    label: 'Ex-atleta lesionado',
    personalityLabel: 'Prudente y temeroso al fallo',
    unlockLeague: 'regional',
    ceilingMin: 60,
    ceilingMax: 86,
    baseAgeMin: 27,
    baseAgeMax: 35,
    ambientLines: [
      '«¿Y si me vuelvo a romper?»',
      '«Antes movía el doble sin pensar. Ahora escucho cada crujido.»',
      '«Quiero volver, pero bien.»',
    ],
    raiseAcceptLine: '«Si crees que la rodilla aguanta, confío en tu plan.»',
    raiseResistLine: '«No sé... ¿tú crees que puedo? No quiero pasar otra vez por quirófano.»',
    lowerInsultedLine: '«Duele aceptarlo, porque antes no me paraba nadie.»',
    lowerRelievedLine: '«Vale. Mejor ir despacio.»',
    reportHintLine: 'Sabe sufrir y entiende la técnica, pero frena de golpe cuando nota cualquier aviso.',
    storyTemplates: [
      'Compitió en categoría amateur hasta que una lesión grave lo apartó dos años.',
      'Conserva base muscular y respeto por el entrenamiento, pero arrastra miedo a recaer.',
    ],
    initialStats: { musculo: 44, grasa: 28, fuerza: 42, moral: 52, fatiga: 20 },
  },
};

export const ARCHETYPE_LIST: ArchetypeConfig[] = Object.values(ARCHETYPES);

export const HIDDEN_TRAIT_META: Record<
  HiddenTrait,
  { label: string; reportHint: string }
> = {
  responde_bien_al_volumen: {
    label: 'Responde bien al volumen',
    reportHint: 'Asimila las semanas de muchas series mejor que la mayoría.',
  },
  se_sobreentrena_facil: {
    label: 'Se sobreentrena fácil',
    reportHint: 'Con poco que suba la carga ya empieza a arrastrar las piernas.',
  },
  necesita_proteina_extra: {
    label: 'Necesita proteína extra',
    reportHint: 'Necesita más proteína de la que come. Se le nota en la recuperación.',
  },
  metabolismo_lento: {
    label: 'Metabolismo lento',
    reportHint: 'Le cuesta más de lo normal bajar kilos en la báscula.',
  },
  se_desmoraliza_con_derrotas: {
    label: 'Se desmoraliza fácil',
    reportHint: 'Una mala semana le hunde la cabeza más de lo que aparenta.',
  },
  se_motiva_con_presion: {
    label: 'Se motiva con presión',
    reportHint: 'Cuando siente exigencia real se crece en vez de arrugarse.',
  },
  lesion_cronica_rodilla: {
    label: 'Lesión crónica de rodilla',
    reportHint: 'Tiene la rodilla tocada. Si le metes volumen alto, se va a resentir.',
  },
  talento_natural_definicion: {
    label: 'Talento natural para definir',
    reportHint: 'Afila la silueta enseguida cuando ordena la comida y el cardio.',
  },
  poca_disciplina: {
    label: 'Poca disciplina',
    reportHint: 'Se salta detalles en cuanto nadie le está mirando.',
  },
  mucha_voluntad: {
    label: 'Mucha voluntad',
    reportHint: 'Aunque vaya justo de fuerzas, no se rinde a mitad de serie.',
  },
};

export const HIDDEN_TRAIT_LIST: HiddenTrait[] = Object.keys(
  HIDDEN_TRAIT_META
) as HiddenTrait[];

export const LEAGUES: LeagueConfig[] = [
  {
    id: 'local',
    label: 'Local',
    minRep: 0,
    maxRep: 199,
    maxClients: 3,
    sponsorWeekly: 0,
    unlockSummary: 'Hasta 3 clientes activos · Arquetipos base.',
  },
  {
    id: 'regional',
    label: 'Regional',
    minRep: 200,
    maxRep: 399,
    maxClients: 3,
    sponsorWeekly: 0,
    unlockSummary: 'Desbloquea Dotado vago y Ex-atleta lesionado.',
  },
  {
    id: 'nacional',
    label: 'Nacional',
    minRep: 400,
    maxRep: 699,
    maxClients: 4,
    sponsorWeekly: 100,
    unlockSummary: 'Patrocinador +100 pesos/sem · Hasta 4 clientes activos.',
  },
  {
    id: 'continental',
    label: 'Continental',
    minRep: 700,
    maxRep: 899,
    maxClients: 5,
    sponsorWeekly: 100,
    unlockSummary: 'Hasta 5 clientes activos · Rivales en máxima forma.',
  },
  {
    id: 'mundial',
    label: 'Mundial',
    minRep: 900,
    maxRep: 1000,
    maxClients: 5,
    sponsorWeekly: 100,
    unlockSummary: 'Élite del culturismo y la fuerza.',
  },
];

export const INITIAL_RIVALS: RivalCoach[] = [
  {
    id: 'rival_vargas',
    name: 'Dr. Vargas',
    style: 'cientifico',
    styleLabel: 'Científico',
    reputation: 140,
    quoteWin: '«Buen trabajo con ese chico. Los números acompañaron esta vez.»',
    quoteLoss: '«Los datos no mienten. Tu chico va corto de recuperación.»',
    lastMessage: null,
  },
  {
    id: 'rival_marta',
    name: "Marta 'La Furia'",
    style: 'agresivo',
    styleLabel: 'Agresivo',
    reputation: 260,
    quoteWin: '«Bien ganado, pero la próxima no te lo pondré fácil.»',
    quoteLoss: '«En mi gimnasio no lloramos. Entrenamos.»',
    lastMessage: null,
  },
  {
    id: 'rival_torres',
    name: 'El Profe Torres',
    style: 'motivacional',
    styleLabel: 'Motivacional',
    reputation: 420,
    quoteWin: '«Se notó confianza en el escenario. Así se entrena una mente.»',
    quoteLoss: '«El cuerpo escucha a la mente. Y tu chico anda distraído.»',
    lastMessage: null,
  },
  {
    id: 'rival_sofia',
    name: 'Sofía Mediática',
    style: 'mediatico',
    styleLabel: 'Mediático',
    reputation: 640,
    quoteWin: '«Buena foto en el podio. A ver si aguantáis el ritmo viral.»',
    quoteLoss: '«Tu cliente da juego en redes. Lástima que no en el escenario.»',
    lastMessage: null,
  },
];

export const CANDIDATE_NAMES = [
  'Mateo Ruiz',
  'Lucía Navarro',
  'Carlos Vega',
  'Álvaro Serrano',
  'Paula Ortega',
  'Javier Morales',
  'Elena Pardo',
  'Hugo Castro',
  'Diego Herrera',
  'Sergio Gil',
  'Nadia Romero',
  'Rubén Vidal',
];

export const NARRATIVE_EVENTS: Record<3 | 6 | 9, NarrativeEvent> = {
  3: {
    id: 'ev_sabado_amigos',
    week: 3,
    title: 'Sábado con amigos',
    prompt:
      'Es el cumpleaños de su mejor amigo. Dani lleva tres semanas cumpliendo a rajatabla y no se ha saltado ni una comida, pero se le nota con ganas de desconectar una noche.',
    daniQuote:
      '«Entrenador, si me dices que no voy, no voy. Solo era por cenar con los chavales... tú mandas.»',
    options: [
      {
        id: 'dejar_salir',
        label: 'Dejarle salir',
        summary: 'Respira un poco: sube el ánimo, se desvía la dieta.',
        effects: { moral: 10, grasa: 2, fatigaReal: -5, criterio: 4 },
        reportFollowUp:
          'El sábado salió con los amigos. Volvió más suelto y con otra cara, aunque la cena se notó un poco en la báscula.',
        keyMomentText: 'Le dejaste salir en la semana 3 para liberar presión.',
      },
      {
        id: 'prohibir_salir',
        label: 'Prohibirle salir',
        summary: 'Disciplina estricta: cuida la dieta, cae el ánimo.',
        effects: { moral: -9, grasa: -2, musculo: 1, fatigaReal: 4, criterio: -2 },
        reportFollowUp:
          'Se quedó en casa el sábado siguiendo la pauta al pie de la letra. Cumplió con la comida, pero vino el lunes serio y apagado.',
        keyMomentText: 'Le prohibiste salir en la semana 3 por mantener la dieta estricta.',
      },
    ],
  },
  6: {
    id: 'ev_suplementos',
    week: 6,
    title: 'Suplementos baratos',
    prompt:
      'Un conocido del barrio le ofrece a Dani unos botes sin etiqueta "para recuperar el doble" a precio de saldo. El dinero aprieta en el gimnasio y Dani espera tu decisión.',
    daniQuote:
      '«Me jura que es bueno, que lo toma todo el mundo en su curro. Si nos ahorra sufrimiento... pero yo de esto no entiendo.»',
    options: [
      {
        id: 'aceptar_suplementos',
        label: 'Aceptarlos',
        summary: 'Cuesta dinero, promete recuperación, pero hay riesgo.',
        effects: { dinero: -25, fatigaReal: -10, riesgoLesion: 9, fuerza: 3, criterio: -6 },
        reportFollowUp:
          'Empezó a tomar los botes baratos. Notó algo más de chispa al principio, pero no me gustó cómo se quejó del estómago el jueves.',
        keyMomentText: 'Aceptaste suplementos baratos sin control en la semana 6.',
        sideEffect: {
          chance: 0.65,
          moral: -6,
          fatigaReal: 14,
          riesgoLesion: 8,
          reportNote:
            'El viernes pasó mala noche por el bote barato y entrenó con mareos. Ahorrar así suele salir caro.',
        },
      },
      {
        id: 'rechazar_suplementos',
        label: 'Rechazarlos',
        summary: 'Sin gastos ni sorpresas. Confías en el trabajo real.',
        effects: { moral: 4, criterio: 6 },
        reportFollowUp:
          'Mandaste esos botes lejos del gimnasio. Dani se quedó más tranquilo al ver que no ibas a jugártela con su salud.',
        keyMomentText: 'Rechazaste suplementos dudosos en la semana 6.',
      },
    ],
  },
  9: {
    id: 'ev_bajon_animo',
    week: 9,
    title: 'Bajón de ánimo',
    prompt:
      'La recta final pesa. Dani se sienta en el banco de vestuario con las vendas en la mano. Siente la responsabilidad de salvar el gimnasio del viejo sobre los hombros.',
    daniQuote:
      '«A veces pienso que no llego, míster. Que os voy a fallar a todos y el gimnasio cerrará por mi culpa.»',
    options: [
      {
        id: 'bajar_objetivo_ev',
        label: 'Bajarle el objetivo',
        summary: 'Quita presión (baja un escalón) y levanta la moral.',
        effects: {
          moral: 12,
          fatigaReal: -8,
          riesgoLesion: -5,
          criterio: 5,
          changeObjective: 'rendimiento',
        },
        reportFollowUp:
          'Decidiste bajarle el listón para que volviera a disfrutar entrenando. Se le fue el agobio de golpe y trabajó más fluido.',
        keyMomentText: 'En el bajón de la semana 9 bajaste el objetivo para protegerle.',
      },
      {
        id: 'subir_intensidad_ev',
        label: 'Apretar y subir intensidad',
        summary: 'Más estímulo si aguanta, pero sube mucho el desgaste.',
        effects: {
          fuerza: 5,
          musculo: 4,
          moral: -6,
          fatigaReal: 14,
          riesgoLesion: 12,
          criterio: -4,
        },
        reportFollowUp:
          'Le pediste un último apretón en la semana más dura. Apretó los dientes y movió kilos, aunque terminó la sesión con el gesto torcido.',
        keyMomentText: 'En el bajón de la semana 9 decidiste apretar aún más la intensidad.',
      },
    ],
  },
};

export const LAB_PERSONALITIES: {
  id: LabPersonality;
  label: string;
  desc: string;
  moralSensitivity: number;
  fatiguePenalty: number;
}[] = [
  {
    id: 'inseguro',
    label: 'Inseguro (tipo Dani)',
    desc: 'Se esfuerza, pero se hunde rápido si se acumula fatiga o presión.',
    moralSensitivity: 1.3,
    fatiguePenalty: 1.15,
  },
  {
    id: 'equilibrado',
    label: 'Equilibrado',
    desc: 'Responde de forma regular a las cargas y a la recuperación.',
    moralSensitivity: 1.0,
    fatiguePenalty: 1.0,
  },
  {
    id: 'ambicioso',
    label: 'Ambicioso',
    desc: 'Tolera objetivos altos en moral, pero enmascara el riesgo físico.',
    moralSensitivity: 0.75,
    fatiguePenalty: 1.25,
  },
];
