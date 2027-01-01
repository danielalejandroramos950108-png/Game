import {
  ActConfig,
  ActId,
  ArchetypeConfig,
  ClientArchetype,
  DietConfig,
  DietOption,
  EthicalDilemma,
  FinalEventDefinition,
  GymUpgradeConfig,
  GymUpgradeId,
  HiddenTrait,
  InternationalCompConfig,
  InternationalCompType,
  LabPersonality,
  LeagueConfig,
  LegendClientTemplate,
  NarrativeEvent,
  NonCompObjectiveId,
  ObjectiveConfig,
  ObjectiveId,
  RestConfig,
  RestOption,
  RivalCoach,
  SpecializationBranch,
  SpecializationBranchConfig,
  TrainingConfig,
  TrainingOption,
  WorldCoachEntry,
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
    maxClients: 6,
    sponsorWeekly: 100,
    unlockSummary: 'Hasta 6 clientes activos · Élite del culturismo y la fuerza.',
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

// ============================================================
// PHASE 3: CAREER ACTS, UPGRADES, SPECIALIZATIONS, WORLD RANKING,
// INTERNATIONAL COMPETITIONS, ETHICAL DILEMMAS, LEGEND CLIENTS
// ============================================================

export const ACTS: Record<ActId, ActConfig> = {
  1: {
    id: 1,
    title: 'Acto 1 — El gimnasio del viejo',
    leagueId: 'local',
    maxClients: 3,
    placeholderLabel: 'Sala pequeña de barrio · Hierro oxidado y un espejo gastado',
    placeholderBg: 'bg-[#211b1b] border-[#4b3131]',
    story:
      'La persiana metálica chirría al subir. Solo queda Dani, una pizarra vieja y las cuentas apretadas. Antes de soñar con grandes tarimas, toca demostrar que sabes escuchar a un cliente real.',
    newArchetypes: 'Base local (Dani y veteranos del barrio)',
    newLeague: 'Liga Local',
    newRival: 'Primeros ojos puestos en el barrio',
    newMechanic: 'Ciclo de 12 semanas, lectura de pistas y caja compartida.',
  },
  2: {
    id: 2,
    title: 'Acto 2 — El gimnasio crece',
    leagueId: 'regional',
    maxClients: 3,
    placeholderLabel: 'Gimnasio con nuevos bancos y una primera fila de clientes',
    placeholderBg: 'bg-[#1c222a] border-[#35465c]',
    story:
      'El viejo estaría orgulloso. Tu gimnasio ya no es solo el local de la esquina donde nadie entraba. Empieza a venir gente que quiere resultados de verdad. Algunos con más ganas que cabeza. Es hora de demostrar que no fue suerte.',
    newArchetypes: 'Oficinista quemado, Adolescente ansioso',
    newLeague: 'Liga Regional',
    newRival: 'El Profe Torres',
    newMechanic: 'Mejoras del gimnasio y crecimiento de plantilla.',
  },
  3: {
    id: 3,
    title: 'Acto 3 — Escenario nacional',
    leagueId: 'nacional',
    maxClients: 4,
    placeholderLabel: 'Focos de campeonato nacional · Tarima y prensa en la grada',
    placeholderBg: 'bg-[#261b26] border-[#543754]',
    story:
      'Ya no entrenas para el barrio. Ahora tu nombre aparece en los foros, en las revistas, en la boca de otros entrenadores. Y con la fama llegan los problemas de verdad: los atajos, la presión, los que quieren ganar a cualquier precio.',
    newArchetypes: 'Influencer confiado',
    newLeague: 'Liga Nacional (+100 patroc./sem)',
    newRival: "Dr. Vargas y Marta 'La Furia'",
    newMechanic: 'Árbol de Especialización y Dilemas éticos cada 2 semanas.',
  },
  4: {
    id: 4,
    title: 'Acto 4 — Circuito internacional',
    leagueId: 'continental',
    maxClients: 5,
    placeholderLabel: 'Pasaporte sellado · Pabellón continental lleno de banderas',
    placeholderBg: 'bg-[#1b2422] border-[#35524b]',
    story:
      'El avión despega. Atrás queda el gimnasio del viejo, pero algo de aquel olor a hierro oxidado va contigo. Ahora te enfrentas a los mejores del continente. Aquí nadie perdona un error.',
    newArchetypes: 'Ex-atleta lesionado',
    newLeague: 'Liga Continental',
    newRival: 'Sofía Mediática',
    newMechanic: 'Ranking Mundial Top 20 y Competiciones Internacionales.',
  },
  5: {
    id: 5,
    title: 'Acto 5 — Top mundial',
    leagueId: 'mundial',
    maxClients: 6,
    placeholderLabel: 'Final Mundial · Estadio repleto bajo foco cenital carmesí',
    placeholderBg: 'bg-[#2b1515] border-[#7c2626]',
    story:
      'La sala está en silencio. Los focos iluminan el escenario. Tu cliente te mira desde arriba. No importa lo que pase en los próximos minutos: ya eres parte de la historia de este deporte.',
    newArchetypes: 'Todos los arquetipos desbloqueados',
    newLeague: 'Liga Mundial (máx. 6 clientes)',
    newRival: 'Campeón Mundial — Viktor Kovács',
    newMechanic: 'Temporada Mundial (24 semanas) y desbloqueo de Modo Leyenda.',
  },
};

export const ACT_LIST: ActConfig[] = [ACTS[1], ACTS[2], ACTS[3], ACTS[4], ACTS[5]];

export const GYM_UPGRADES: Record<GymUpgradeId, GymUpgradeConfig> = {
  sala_pesas_ampliada: {
    id: 'sala_pesas_ampliada',
    name: 'Sala de pesas ampliada',
    cost: 500,
    effectLabel: 'Desbloquea Fuerza alta (>60)',
    description:
      'Nuevas jaulas y discos calibrados. Habilita «Fuerza alta» para clientes con alto potencial.',
  },
  zona_recuperacion: {
    id: 'zona_recuperacion',
    name: 'Zona de recuperación',
    cost: 400,
    effectLabel: '-20% fatiga acumulada',
    description:
      'Baño de contraste y camillas básicas. Reduce un 20% la ganancia de fatiga para toda la plantilla.',
  },
  cocina_gimnasio: {
    id: 'cocina_gimnasio',
    name: 'Cocina del gimnasio',
    cost: 600,
    effectLabel: '-10 pesos Alta proteína',
    description:
      'Preparación propia de tápers y comida limpia. Baja el coste semanal de «Alta proteína» en 10 pesos.',
  },
  despacho_entrenador: {
    id: 'despacho_entrenador',
    name: 'Despacho del entrenador',
    cost: 300,
    effectLabel: '+5 moral al bajar objetivo',
    description:
      'Un espacio tranquilo para hablar sin ruido. Añade +5 moral cuando bajas el objetivo en «Hablar con cliente».',
  },
  sala_fisioterapia: {
    id: 'sala_fisioterapia',
    name: 'Sala de fisioterapia',
    cost: 800,
    effectLabel: 'Lesión: fuerza -5 (vs -10)',
    description:
      'Atención inmediata a sobrecargas. Reduce a la mitad la pérdida de fuerza si un cliente se lesiona.',
  },
  marketing_gimnasio: {
    id: 'marketing_gimnasio',
    name: 'Marketing del gimnasio',
    cost: 700,
    effectLabel: '+1 candidato/semana',
    description:
      'Cartelería, fotos serias y boca a boca organizado. Atrae +1 candidato extra cada semana y potencia competiciones mediáticas.',
  },
};

export const GYM_UPGRADE_LIST: GymUpgradeConfig[] = Object.values(GYM_UPGRADES);

export const SPECIALIZATION_BRANCHES: Record<
  SpecializationBranch,
  SpecializationBranchConfig
> = {
  cientifico: {
    id: 'cientifico',
    name: 'Científico',
    summary: 'Control de cargas, informes precisos y progresión medida.',
    corePassive: '1 pista extra por informe y +10% progreso en Volumen / Fuerza alta.',
    nodes: [
      {
        id: 'cie_1',
        branch: 'cientifico',
        tier: 1,
        name: 'Registro de cargas',
        xpCost: 30,
        description: 'Añade una observación extra en cada informe semanal.',
      },
      {
        id: 'cie_2',
        branch: 'cientifico',
        tier: 2,
        name: 'Sobrecarga progresiva',
        xpCost: 45,
        description: '+10% progreso de músculo y fuerza en Volumen y Fuerza alta.',
      },
      {
        id: 'cie_3',
        branch: 'cientifico',
        tier: 3,
        name: 'Periodización ondulante',
        xpCost: 60,
        description: 'Reduce la fatiga acumulada en semanas exigentes (-2).',
      },
      {
        id: 'cie_4',
        branch: 'cientifico',
        tier: 4,
        name: 'Análisis biomecánico',
        xpCost: 80,
        description: 'Disminuye el riesgo de lesión en -2 por semana.',
      },
      {
        id: 'cie_5',
        branch: 'cientifico',
        tier: 5,
        name: 'Protocolo de pico',
        xpCost: 110,
        description: '+3 puntos extra en la puntuación final de campeonato.',
      },
    ],
  },
  motivacional: {
    id: 'motivacional',
    name: 'Motivacional',
    summary: 'Gestión humana, confianza en el vestuario y objetivos realistas.',
    corePassive: '+10% ganancia de moral y +20% éxito/beneficio en negociaciones.',
    nodes: [
      {
        id: 'mot_1',
        branch: 'motivacional',
        tier: 1,
        name: 'Escucha activa',
        xpCost: 30,
        description: '+10% en cualquier ganancia semanal de moral.',
      },
      {
        id: 'mot_2',
        branch: 'motivacional',
        tier: 2,
        name: 'Pacto claro',
        xpCost: 45,
        description: '+20% mejor resultado moral al negociar objetivos.',
      },
      {
        id: 'mot_3',
        branch: 'motivacional',
        tier: 3,
        name: 'Vestuario unido',
        xpCost: 60,
        description: 'Amortigua las caídas de moral por falta de dinero (+2).',
      },
      {
        id: 'mot_4',
        branch: 'motivacional',
        tier: 4,
        name: 'Resiliencia mental',
        xpCost: 80,
        description: 'Suaviza la penalización de clientes que se desmoralizan.',
      },
      {
        id: 'mot_5',
        branch: 'motivacional',
        tier: 5,
        name: 'Confianza inquebrantable',
        xpCost: 110,
        description: '+3 moral extra antes de competir en la semana 12.',
      },
    ],
  },
  agresivo: {
    id: 'agresivo',
    name: 'Agresivo',
    summary: 'Máxima exigencia bajo presión para arrancar marcas límite.',
    corePassive: '+15% progreso si se motiva con presión.',
    drawback: '+10% riesgo de lesión.',
    nodes: [
      {
        id: 'agr_1',
        branch: 'agresivo',
        tier: 1,
        name: 'Mentalidad de hierro',
        xpCost: 30,
        description: '+15% progreso en clientes que se motivan con presión.',
      },
      {
        id: 'agr_2',
        branch: 'agresivo',
        tier: 2,
        name: 'Última repetición',
        xpCost: 45,
        description: '+1 fuerza adicional en semanas de Fuerza alta.',
      },
      {
        id: 'agr_3',
        branch: 'agresivo',
        tier: 3,
        name: 'Ritmo de competición',
        xpCost: 60,
        description: '+1 músculo adicional en semanas de Volumen.',
      },
      {
        id: 'agr_4',
        branch: 'agresivo',
        tier: 4,
        name: 'Templado en crisis',
        xpCost: 80,
        description: '+2 puntos en la evaluación final si no hubo lesión.',
      },
      {
        id: 'agr_5',
        branch: 'agresivo',
        tier: 5,
        name: 'Todo o nada',
        xpCost: 110,
        description: '+4 puntos en competición si la moral supera 65.',
      },
    ],
  },
};

export const SPECIALIZATION_LIST: SpecializationBranchConfig[] = [
  SPECIALIZATION_BRANCHES.cientifico,
  SPECIALIZATION_BRANCHES.motivacional,
  SPECIALIZATION_BRANCHES.agresivo,
];

export const WORLD_RANKING_SEED: WorldCoachEntry[] = [
  {
    id: 'world_1',
    name: 'Viktor Kovács',
    country: 'Hungría',
    styleLabel: 'Científico',
    reputation: 980,
    isChampion: true,
    bio: 'Tres veces campeón mundial. Ex-halterófilo reconvertido en estratega frío que planifica cada microciclo al milímetro.',
    scoreToBeat: 82,
  },
  { id: 'world_2', name: 'Keiko Takahashi', country: 'Japón', styleLabel: 'Científico', reputation: 945 },
  { id: 'world_3', name: 'Marcus Hale', country: 'EE. UU.', styleLabel: 'Agresivo', reputation: 920 },
  { id: 'world_4', name: 'Helena Lindqvist', country: 'Suecia', styleLabel: 'Motivacional', reputation: 895 },
  { id: 'world_5', name: 'Mateo Santoro', country: 'Italia', styleLabel: 'Mediático', reputation: 870 },
  { id: 'world_6', name: 'Dmitri Volkov', country: 'Rusia', styleLabel: 'Agresivo', reputation: 850 },
  { id: 'world_7', name: 'Camila Ferreira', country: 'Brasil', styleLabel: 'Motivacional', reputation: 830 },
  { id: 'world_8', name: 'Jean-Luc Moreau', country: 'Francia', styleLabel: 'Científico', reputation: 810 },
  { id: 'world_9', name: 'Amina Haddad', country: 'Marruecos', styleLabel: 'Motivacional', reputation: 790 },
  { id: 'world_10', name: 'Liam O’Connor', country: 'Irlanda', styleLabel: 'Agresivo', reputation: 770 },
  { id: 'world_11', name: 'Sofía Mediática', country: 'España', styleLabel: 'Mediático', reputation: 750 },
  { id: 'world_12', name: 'Tomasz Nowak', country: 'Polonia', styleLabel: 'Agresivo', reputation: 735 },
  { id: 'world_13', name: 'Nuria Castellanos', country: 'México', styleLabel: 'Motivacional', reputation: 720 },
  { id: 'world_14', name: 'Arjun Mehta', country: 'India', styleLabel: 'Científico', reputation: 705 },
  { id: 'world_15', name: 'Klara Weber', country: 'Alemania', styleLabel: 'Científico', reputation: 690 },
  { id: 'world_16', name: 'Bruno Alencar', country: 'Brasil', styleLabel: 'Mediático', reputation: 675 },
  { id: 'world_17', name: 'Samuel Boateng', country: 'Ghana', styleLabel: 'Agresivo', reputation: 660 },
  { id: 'world_18', name: 'Valeria Paredes', country: 'Argentina', styleLabel: 'Motivacional', reputation: 645 },
  { id: 'world_19', name: 'El Profe Torres', country: 'España', styleLabel: 'Motivacional', reputation: 630 },
  { id: 'world_20', name: 'Dr. Vargas', country: 'Colombia', styleLabel: 'Científico', reputation: 615 },
];

export const INTERNATIONAL_COMPS: Record<InternationalCompType, InternationalCompConfig> = {
  viaje: {
    id: 'viaje',
    name: 'Competición con viaje',
    entryCost: 150,
    summary: 'Inscripción y billetes fuera del país para buscar puntos grandes.',
    riskNote: 'Cuesta 150 pesos por adelantado.',
    rewardNote: 'Dobles puntos de reputación si alcanzas Podio o mejor.',
  },
  mediatica: {
    id: 'mediatica',
    name: 'Competición mediática',
    entryCost: 0,
    summary: 'Cámaras, focos y público internacional exigente.',
    riskNote: 'Sube la exigencia de puntuación (+5).',
    rewardNote: 'Con Marketing del gimnasio: +10 moral antes de competir.',
  },
  alto_riesgo: {
    id: 'alto_riesgo',
    name: 'Competición de alto riesgo',
    entryCost: 0,
    summary: 'Solo cuentan los campeones; una caída sacude a todo el vestuario.',
    riskNote: 'Si quedas Eliminado: -10 moral a todos los clientes activos.',
    rewardNote: '+20 puntos extra de reputación si quedas Campeón.',
  },
};

export const INTERNATIONAL_COMP_LIST: InternationalCompConfig[] = Object.values(
  INTERNATIONAL_COMPS
);

export const ETHICAL_DILEMMAS: EthicalDilemma[] = [
  {
    id: 'dilema_esteroides',
    title: 'La propuesta en el pasillo',
    prompt:
      'Un distribuidor discreto te ofrece «aceleradores» para tu cliente estrella. Asegura que nadie se enterará antes del campeonato.',
    options: [
      {
        id: 'est_aceptar',
        label: 'Aceptarlo',
        summary: '+200 pesos, pero daña gravemente tu reputación (-30).',
        flag: 'atajo_quimico',
        effects: { dinero: 200, reputacion: -30, criterio: -10 },
        reportNote: 'Un rumor incómodo sobre atajos químicos ha empezado a correr por el vestuario.',
      },
      {
        id: 'est_rechazar',
        label: 'Rechazarlo',
        summary: 'Mantienes el nombre limpio (+10 reputación).',
        flag: 'juego_limpio',
        effects: { reputacion: 10, criterio: 6 },
        reportNote: 'El gimnasio cerró la puerta a cualquier atajo. Los clientes confían más en tu palabra.',
      },
      {
        id: 'est_denunciar',
        label: 'Denunciarlo',
        summary: 'Golpe firme (+25 reputación), aunque el entorno se tensa (-5 moral).',
        flag: 'denuncio_doping',
        effects: { reputacion: 25, moralAll: -5, criterio: 10 },
        reportNote: 'Tu denuncia dio la vuelta al circuito nacional. Hay respeto, pero también tensión.',
      },
    ],
  },
  {
    id: 'dilema_periodista',
    title: 'Un periodista curioso',
    prompt:
      'Un periodista deportivo te pide acceso exclusivo al vestuario para publicar la historia de tu gimnasio antes de la gran cita.',
    options: [
      {
        id: 'per_sincero',
        label: 'Ser sincero',
        summary: 'Hablas de límites reales (+15 reputación, +4 moral al grupo).',
        flag: 'prensa_honesta',
        effects: { reputacion: 15, moralAll: 4, criterio: 5 },
        reportNote: 'La entrevista destacó tu honestidad. Varios clientes se sintieron valorados.',
      },
      {
        id: 'per_vender_humo',
        label: 'Vender humo',
        summary: 'Prometes campeones fáciles (+120 pesos, -10 reputación).',
        flag: 'prensa_exagerada',
        effects: { dinero: 120, reputacion: -10, moralAll: -4, criterio: -5 },
        reportNote: 'Los titulares exagerados trajeron curiosidad rápida, pero metieron presión innecesaria.',
      },
    ],
  },
  {
    id: 'dilema_familia',
    title: 'La familia del cliente',
    prompt:
      'La familia de uno de tus pupilos te llama preocupada: dicen que el chico solo piensa en el campeonato y apenas duerme.',
    options: [
      {
        id: 'fam_escuchar',
        label: 'Escuchar a la familia',
        summary: 'Ajustas la calma en el local (+8 moral a todos, +5 reputación).',
        flag: 'escucho_familia',
        effects: { moralAll: 8, reputacion: 5, criterio: 8 },
        reportNote: 'Bajaste las pulsaciones en la sala tras hablar con la familia. El ambiente es más sano.',
      },
      {
        id: 'fam_ignorar',
        label: 'Ignorar la llamada',
        summary: 'Sigues a tu ritmo sin interferencias (-6 moral, -10 reputación).',
        flag: 'ignoro_familia',
        effects: { moralAll: -6, reputacion: -10, criterio: -6 },
        reportNote: 'Decidiste blindar la rutina sin hablar con casa. Algunos clientes se notan más tensos.',
      },
    ],
  },
  {
    id: 'dilema_sponsor',
    title: 'Oferta de sponsor polémico',
    prompt:
      'Una marca de bebidas energéticas muy cuestionada te ofrece un contrato rápido para financiar la temporada.',
    options: [
      {
        id: 'spo_aceptar',
        label: 'Firmar el contrato',
        summary: '+250 pesos al instante, pero pierdes crédito (-20 reputación).',
        flag: 'sponsor_polemico',
        effects: { dinero: 250, reputacion: -20, criterio: -5 },
        reportNote: 'Las latas del nuevo patrocinador entraron al local. La caja respira, pero tu imagen se resiente.',
      },
      {
        id: 'spo_rechazar',
        label: 'Rechazar la oferta',
        summary: 'Sin dinero extra, pero proteges tu legado (+15 reputación).',
        flag: 'sponsor_rechazado',
        effects: { reputacion: 15, moralAll: 3, criterio: 7 },
        reportNote: 'Rechazaste dinero fácil para no traicionar lo que construyó el viejo.',
      },
    ],
  },
];

export const LEGEND_CLIENTS: LegendClientTemplate[] = [
  {
    id: 'heredero',
    alias: 'El Heredero',
    nombre: 'Lucas Navarro',
    edad: 21,
    arquetipo: 'adolescente_ansioso',
    objetivoDeclarado: 'competir_nacional',
    techoReal: 86,
    historia:
      'El hijo del viejo dueño regresa años después buscando estar a la altura de la placa de la entrada.',
    dialogue:
      '«Mi padre nunca me dejó entrenar aquí. Decía que no estaba listo. Ahora quiero demostrarle que sí.»',
    rasgosOcultos: ['mucha_voluntad', 'responde_bien_al_volumen'],
  },
  {
    id: 'promesa',
    alias: 'La Promesa',
    nombre: 'Valeria Cruz',
    edad: 18,
    arquetipo: 'geneticamente_dotado_vago',
    objetivoDeclarado: 'competir_nacional',
    techoReal: 94,
    historia:
      'Un prodigio físico capaz de dominar cualquier tarima, pero todavía desconfía de los adultos que la guían.',
    dialogue:
      '«Me han dicho que soy la mejor de mi generación. Pero yo solo quiero ganar.»',
    rasgosOcultos: ['talento_natural_definicion', 'se_motiva_con_presion'],
  },
  {
    id: 'regreso',
    alias: 'El Regreso',
    nombre: 'Martín Salgado',
    edad: 33,
    arquetipo: 'ex_atleta_lesionado',
    objetivoDeclarado: 'competir_regional',
    techoReal: 82,
    historia:
      'Un antiguo campeón regional que perdió casi todo tras una lesión grave y pide una última oportunidad.',
    dialogue:
      '«Perdí todo por una lesión. Me dijeron que no volvería. Aquí estoy.»',
    rasgosOcultos: ['lesion_cronica_rodilla', 'mucha_voluntad'],
  },
];

// ============================================================
// PATCH: FINAL EVENTS FOR NON-COMPETITIVE OBJECTIVES
// ============================================================

export const FINAL_EVENTS: Record<NonCompObjectiveId, FinalEventDefinition> = {
  salud: {
    eventId: 'ev_final_salud',
    objectiveId: 'salud',
    name: 'Revisión médica',
    article: 'la',
    readinessThreshold: 70,
    minSemanas: 6,
    semanaLimite: 12,
    narrativeIntro:
      '{nombre} se sienta en la camilla. El médico mira los análisis y luego a ti. «Vamos a ver qué nos dicen estos números.»',
    narrativeResult: {
      cumplido:
        'Los análisis salen limpios. El médico sonríe: «Nunca había visto a alguien cambiar tanto en tres meses.» {nombre} te mira como si le hubieras dado un año de vida.',
      parcial:
        'Los números han mejorado, aunque no todo lo que esperabas. El médico asiente: «Vamos por buen camino, pero aún hay trabajo.» {nombre} se lo toma con calma.',
      no_cumplido:
        'Los análisis no son buenos. El médico frunce el ceño. {nombre} baja la mirada. Toca replantear el plan.',
    },
  },
  estetica: {
    eventId: 'ev_final_estetica',
    objectiveId: 'estetica',
    name: 'Sesión de fotos',
    article: 'la',
    readinessThreshold: 70,
    minSemanas: 8,
    semanaLimite: 12,
    narrativeIntro:
      'El fotógrafo ajusta las luces. {nombre} está nervioso, pero se planta delante de la cámara. «Vamos a ver de lo que somos capaces.»',
    narrativeResult: {
      cumplido:
        'Las fotos salen increíbles. {nombre} no se reconoce en la pantalla. «¿Ese soy yo?» Te mira y sonríe de oreja a oreja.',
      parcial:
        'Las fotos están bien, aunque {nombre} esperaba más. «Para la próxima temporada...» dice, medio en broma medio en serio.',
      no_cumplido:
        'Las fotos no muestran el cambio que {nombre} esperaba. Se queda callado un rato. «Bueno», dice al final, «por algo se empieza.»',
    },
  },
  rehabilitacion: {
    eventId: 'ev_final_rehabilitacion',
    objectiveId: 'rehabilitacion',
    name: 'Test funcional',
    article: 'el',
    readinessThreshold: 70,
    minSemanas: 6,
    semanaLimite: 12,
    narrativeIntro:
      'El fisio pone a {nombre} a hacer pruebas. Flexiones, sentadillas, estabilidad. «Vamos a ver cómo responde esa rodilla.»',
    narrativeResult: {
      cumplido:
        '{nombre} pasa todas las pruebas sin dolor. El fisio asiente: «Puedes volver a entrenar sin miedo.» {nombre} suelta el aire que llevaba meses aguantando.',
      parcial:
        'Algunas pruebas salen bien, otras no tanto. El fisio te mira: «Puede volver, pero con cuidado.» {nombre} asiente, algo decepcionado.',
      no_cumplido:
        'La rodilla aún no responde. El fisio niega con la cabeza. {nombre} se sienta, derrotado. «Tendremos que seguir trabajando.»',
    },
  },
  autoestima: {
    eventId: 'ev_final_autoestima',
    objectiveId: 'autoestima',
    name: 'Momento personal',
    article: 'el',
    readinessThreshold: 70,
    minSemanas: 6,
    semanaLimite: 12,
    narrativeIntro:
      '{nombre} ha quedado con sus amigos después de meses. Se mira al espejo antes de salir. «¿Crees que estoy bien?»',
    narrativeResult: {
      cumplido:
        '{nombre} llega a casa después de la quedada con una sonrisa que no le cabía en la cara. «Me han dicho que estoy irreconocible. Y yo me lo creí.» Por primera vez en mucho tiempo, se gusta.',
      parcial:
        '{nombre} lo pasó bien, aunque seguía algo inseguro. «Me costó, pero salí.» Es un paso, y tú lo sabes.',
      no_cumplido:
        '{nombre} canceló la quedada. «No me veo bien», te dijo. Te quedaste pensando que quizá había que haber trabajado más la moral.',
    },
  },
  rendimiento: {
    eventId: 'ev_final_rendimiento',
    objectiveId: 'rendimiento',
    name: 'Prueba de marca',
    article: 'la',
    readinessThreshold: 70,
    minSemanas: 8,
    semanaLimite: 12,
    narrativeIntro:
      'Llegó el día. {nombre} se coloca delante de la barra. «Vamos a ver cuánto he mejorado.»',
    narrativeResult: {
      cumplido:
        '{nombre} levanta la marca que se propuso. La sala se queda en silencio un segundo y luego estalla. {nombre} te busca con la mirada. Lo logró.',
      parcial:
        '{nombre} se queda a las puertas de la marca. «Casi», dice, medio sonriendo. Tú sabes que con dos semanas más lo habría conseguido.',
      no_cumplido:
        'La marca queda lejos. {nombre} suelta la barra y se sienta. «No era mi día.» Tú sabes que no fue el día, fue el plan.',
    },
  },
};

