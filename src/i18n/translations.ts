export type LanguageCode = 'pt' | 'en' | 'es';

export interface Translations {
  nav: {
    dashboard: string;
    cadastro: string;
    anamnese: string;
    sintonia: string;
    mesa: string;
    graficos: string;
    documentos: string;
    manual: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    loading: string;
    success: string;
    error: string;
    actions: string;
    patient: string;
    interagent: string;
    tutor: string;
    birthDate: string;
    phone: string;
    focus: string;
    stage1: string;
    stage2: string;
    singleStage: string;
    restInterval: string;
    pendulatedChart: string;
    crystalPotentializer: string;
    pyramidalAmplifier: string;
    quantumEmitter: string;
    benchPrint: string;
    activeEmissions: string;
    pendingTransition: string;
    plans: string;
    autoSaved: string;
    loadSavedPatientBtn: string;
    resumeInterruptedConsultation: string;
    stageAnamnesis: string;
    stageSensitivity: string;
    stageTable: string;
    help: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    activeSessions: string;
    newSession: string;
    recentPatients: string;
    searchPatient: string;
    emptyPatients: string;
    resumeTreatment: string;
    reevaluate: string;
    viewDocs: string;
    centralRoomsTitle: string;
    historyRecordsTitle: string;
    centralRoomsSubtitle: string;
    historyRecordsSubtitle: string;
    restoreDemoCases: string;
    newQuantumAttendance: string;
    activeRoomsTab: string;
    historyTab: string;
    continuousEmissionRooms: string;
    localPersistenceActive: string;
    transitionWindow: string;
    readyForPauseOrStage2: string;
    regenerationVitality: string;
    stage2OrDirectHarmonization: string;
    plateMonitorTitle: string;
    plateMonitorDesc: string;
    emitting: string;
    warningNotice: string;
    expired: string;
    noActivePlates: string;
    openQuantumTableInstruction: string;
    deadline: string;
    expectedWithdrawal: string;
    elapsed: string;
    registerWithdrawalAndComplete: string;
    extendDeadline: string;
    openBoard: string;
    extendPlateExposure: string;
    applyExtension: string;
    allFilter: string;
    transitionAlertFilter: string;
    regenerationFilter: string;
    noRoomsFound: string;
    startNewOrChangeFilter: string;
    resonanceTime: string;
    stageProgress: string;
    activeGeometries: string;
    physiologicalRest: string;
    medicinesInParallel: string;
    openBoardBtn: string;
    documentsBtn: string;
    diaryAndDreamsBtn: string;
    searchPatientPlaceholder: string;
    exportBackupJson: string;
    importBackupJson: string;
    noRecordsFound: string;
    masterRecord: string;
    noPhone: string;
    sessionsCountLabel: string;
    reevaluatePost: string;
    startNewConsultation: string;
    comparativeEvolution: string;
    before: string;
    after: string;
    bovisBiometer: string;
    hawkinsAgatha: string;
    auricProtection: string;
    neuralStress: string;
    clientPerception: string;
    level: string;
    points: string;
    noComparison: string;
    evolutionaryTimeline: string;
    completed: string;
    inProgress: string;
    report: string;
    withdrawnPlates: string;
    withdrawnOn: string;
    resumeTreatmentBtn: string;
    openDocumentsBtn: string;
    dob: string;
    stage1Title: string;
    restIntervalTitle: string;
    stage2Title: string;
    singleStageTitle: string;
    completedTitle: string;
    start12hRest: string;
    activateStage2: string;
    completeCycle: string;
    clinicalWindowAlertPrefix: string;
    cycle72hCompleted: string;
    transitionWindowReached: string;
    pause12hCompleted: string;
    cycle10DaysCompleted: string;
    directCycle10DaysCompleted: string;
    confirmActivation: string;
    moveToDraft: string;
    inPreparation: string;
    draftBannerMessage: string;
    evaluationDraftBanner: string;
    goToActivation: string;
    conclusionCardTitle: string;
    conclusionCardSubtitle: string;
    activateInQuantumRoom: string;
    copilotTitle: string;
    copilotSubtitle: string;
    copilotPlaceholder: string;
    sendToCopilot: string;
    incorporateSuggestion: string;
    protocolNotesTitle: string;
    listening: string;
    registerReassessment: string;
    postTreatmentEvaluation: string;
    evolutionTimeline: string;
    saveAssessment: string;
    saveAndCompleteTreatment: string;
    protocolModeLabel: string;
    continuousMode: string;
    stagedMode: string;
    totalDaysLabel: string;
    stage1HoursLabel: string;
    pauseHoursLabel: string;
    stage2DaysLabel: string;
    continuousBadge: string;
    antiCatharsisRecommended: string;
    processAntiCatharsis: string;
    antiCatharsisActivatedBtn: string;
    activeBadge: string;
    therapistPendulatedListTitle: string;
    concludePendulumSelectionBtn: string;
    concludePendulumSelectionDone: string;
    concludeAndRequestAI: string;
    concludeAndRequestAICompleted: string;
    acceptChart: string;
    ignoreChart: string;
    strategicSuggestionsTitle: string;
    strategicSuggestionsSubtitle: string;
    entrelacamentoTooltip: string;
    ancorarTooltip: string;
  };
  topnav: {
    manualAndGuide: string;
    myClinic: string;
    backupSync: string;
    newConsultation: string;
    activeEmissions: string;
    pendingTransition: string;
    exportBackup: string;
    restoreBackup: string;
    mergeRecords: string;
    replaceAll: string;
    restoringData: string;
    backupTitle: string;
    backupDesc: string;
    importMode: string;
    mergeDesc: string;
    replaceDesc: string;
  };
  anamnese: {
    title: string;
    subtitle: string;
    interagentType: string;
    human: string;
    pet: string;
    fullName: string;
    birthDate: string;
    phone: string;
    petSpecies: string;
    petBreed: string;
    petAge: string;
    petEnvironment: string;
    tutorName: string;
    hasGuardian: string;
    guardianName: string;
    guardianRelationship: string;
    guardianPhone: string;
    guardianAuthorized: string;
    relationships: {
      mae: string;
      pai: string;
      avó: string;
      tutor: string;
      legal: string;
    };
    speciesList: string[];
    therapeuticFocus: string;
    emotionalHistory: string;
    physicalSymptoms: string;
    medicalTreatments: string;
    clinicalNotes: string;
    aiCopilot: string;
    saveAnamnesis: string;
    etapa01: string;
    profileLocked: string;
    sectionTitle: string;
    sectionSubtitle: string;
    loadSavedPatient: string;
    clearForm: string;
    block1Title: string;
    block1TitlePet: string;
    block1Subtitle: string;
    block1SubtitlePet: string;
    humanButton: string;
    petButton: string;
    companyButton: string;
    petDataTitle: string;
    petNameLabel: string;
    speciesLabel: string;
    breedLabel: string;
    petAgeLabel: string;
    petAgeOptional: string;
    environmentLabel: string;
    tutorDataTitle: string;
    tutorNameLabel: string;
    tutorPhoneLabel: string;
    therapeuticFocusPlaceholder: string;
    therapeuticFocusPlaceholderPet: string;
    prosperityNote: string;
    hasGuardianCheckbox: string;
    guardianTitle: string;
    guardianTitlePet: string;
    guardianTitleMinor: string;
    minorBadge: string;
    guardianAuthorizedText: string;
    block2Title: string;
    block2Subtitle: string;
    startListening: string;
    pauseRecording: string;
    resumeRecording: string;
    stopAndExtract: string;
    transcribingAnalyzing: string;
    recordingActiveBadge: string;
    recordingPausedBadge: string;
    audioCapturedBadge: string;
    recordingHintActive: string;
    recordingHintPaused: string;
    recordingHintReview: string;
    vuMeterLabel: string;
    listeningRealtime: string;
    conferencePlayerTitle: string;
    reprocessAudio: string;
    transcriptLabel: string;
    transcriptActiveNote: string;
    transcriptPlaceholder: string;
    hearingRealtime: string;
    aiInsightsTitle: string;
    applySuggestions: string;
    suggestedFocus: string;
    suggestedCentralIntention: string;
    clinicalComplaintsSummary: string;
    psychosomaticMapping: string;
    highlightedOrgansAndChakras: string;
    block3Title: string;
    block3TitlePet: string;
    emotionalHistoryLabel: string;
    emotionalHistoryLabelPet: string;
    emotionalHistoryPlaceholder: string;
    emotionalHistoryPlaceholderPet: string;
    physicalSymptomsLabel: string;
    physicalSymptomsLabelPet: string;
    physicalSymptomsPlaceholder: string;
    physicalSymptomsPlaceholderPet: string;
    medicalTreatmentsLabel: string;
    medicalTreatmentsLabelPet: string;
    medicalTreatmentsPlaceholder: string;
    medicalTreatmentsPlaceholderPet: string;
    clinicalNotesLabel: string;
    clinicalNotesPlaceholder: string;
    clinicalNotesPlaceholderPet: string;
    lgpdTitle: string;
    lgpdTitlePet: string;
    registeredAt: string;
    lgpdText: string;
    lgpdTextPet: string;
    requiredFooterNote: string;
    requiredFooterNotePet: string;
    saveAndProceed: string;
    translateContent: string;
  };
  sintonia: {
    title: string;
    subtitle: string;
    bovisScale: string;
    hawkinsScale: string;
    auricField: string;
    stressLevel: string;
    subtleInterferences: string;
    chakras: string;
    systems: string;
    organs: string;
    lifeAreas: string;
    virtualBiometers: string;
    runEvaluation: string;
    timelineTitle: string;
    newReevaluationBtn: string;
    initialEvaluationBadge: string;
    reevaluationBadge: string;
    step02Header: string;
    focusLabel: string;
    open119BiometersBtn: string;
    showAllBlocksBtn: string;
    drawerModeBtn: string;
    editAnamnesisBtn: string;
    drawersBarTitle: string;
    expandAllBtn: string;
    collapseAllBtn: string;
    statusPending: string;
    statusAssessed: string;
    statusRegistered: string;
    confirmBalancedBtn: string;
    inBalanceStatus: string;
    balancedReportText: string;
    balancedHint: string;
    confirmChakrasBalancedBtn: string;
    chakrasBalancedReportText: string;
    chakrasBalancedHint: string;
    wellbeingTitle: string;
    wellbeingDesc: string;
    beforeCycleBtn: string;
    postCycleBtn: string;
    scaleDesc: string;
    notAssessedStatus: string;
    saveAndAdvanceBtn: string;
    registerReadingInRecord: string;
    consultedVirtualBiometers: string;
    dockTitle: string;
    activeLabel: string;
    readingAmpliation: string;
    fullMode: string;
    half1Mode: string;
    half2Mode: string;
    maximize: string;
    minimize: string;
    block1Sub: string;
    block1Title: string;
    block2Sub: string;
    block2Title: string;
    block3Sub: string;
    block3Title: string;
    block4Sub: string;
    block4Title: string;
    block5Sub: string;
    block5Title: string;
    block6Sub: string;
    block6Title: string;
    block7Sub: string;
    block7Title: string;
    block8Sub: string;
    block8Title: string;
    badges: {
      fields: string;
      alerts: string;
      colors: string;
      domains: string;
      organsCount: string;
    };
    block2: {
      bovisTitle: string;
      bovisAlert: string;
      bovisThreshold: string;
      bovisNormal: string;
      hawkinsLabel: string;
      stressNote: string;
      polarityTitle: string;
      yinLabel: string;
      yangLabel: string;
      radionicBoardLabel: string;
      stressTitle: string;
      canonicalLevel: string;
      zoneLabel: string;
      platformLabel: string;
    };
    block3: {
      familiar: string;
      affective: string;
      professional: string;
      financial: string;
      lifeMission: string;
      terrible: string;
      poor: string;
      good: string;
      excellent: string;
    };
    block4: {
      corpEgregore: string;
      corpCash: string;
      corpCommercial: string;
      corpGeobiology: string;
      bodyPhysical: string;
      bodyEtheric: string;
      bodyEmotional: string;
      bodyMental: string;
      affectedChakras: string;
    };
    block5: {
      stateHypo: string;
      stateNormal: string;
      stateHyper: string;
      stateNull: string;
      affectsPhysical: string;
      systemSub: string;
      systemTitle: string;
      signaledInAnamnesis: string;
      corpCoronario: { name: string; sanskrit: string; gland: string };
      corpFrontal: { name: string; sanskrit: string; gland: string };
      corpLaringeo: { name: string; sanskrit: string; gland: string };
      corpCardiaco: { name: string; sanskrit: string; gland: string };
      corpPlexo: { name: string; sanskrit: string; gland: string };
      corpSacro: { name: string; sanskrit: string; gland: string };
      corpBasico: { name: string; sanskrit: string; gland: string };
      humCoronario: { name: string; sanskrit: string; gland: string };
      humFrontal: { name: string; sanskrit: string; gland: string };
      humLaringeo: { name: string; sanskrit: string; gland: string };
      humCardiaco: { name: string; sanskrit: string; gland: string };
      humPlexo: { name: string; sanskrit: string; gland: string };
      humSacro: { name: string; sanskrit: string; gland: string };
      humBasico: { name: string; sanskrit: string; gland: string };
    };
    block6: {
      auraProtection: string;
      open0: string;
      medium50: string;
      closed100: string;
      auraSize: string;
      shrunken: string;
      regular: string;
      expanded: string;
      crossReading: string;
      missingColors: string;
      excessColors: string;
      missingColorsLabel: string;
      excessColorsLabel: string;
      missingColorsTitle: string;
      excessColorsTitle: string;
      noMissingColors: string;
      noExcessColors: string;
      hideExtraColors: string;
      showExtraColors: string;
      noneMissingBadge: string;
      noneExcessBadge: string;
    };
    block7: {
      spiritualDisturbancesTitle: string;
      implantsTitle: string;
      karmicTitle: string;
      virtuesTitle: string;
      activeVirtuesSubtitle: string;
      anchorVirtuesSubtitle: string;
      customPlaceholder: string;
      customImplantPlaceholder: string;
      customKarmicPlaceholder: string;
      customActiveVirtuePlaceholder: string;
      customAnchorVirtuePlaceholder: string;
      addBtn: string;
    };
    block8: {
      instructionNote: string;
      systemsTabAll: string;
      tableSystem: string;
      tableEnergy: string;
      tableStatus: string;
      tableActions: string;
      fillHealthyDefaults: string;
      bovisIndicatorLabel: string;
      criticalAlert: string;
      minThreshold: string;
      balance: string;
      blockASystems: string;
      blockASub: string;
      blockBOrgans: string;
      blockBSub: string;
      timeLabel: string;
      unitLabel: string;
      hoursUnit: string;
      daysUnit: string;
      monthsUnit: string;
      imbalancePercentHeader: string;
      energyHeader: string;
      organsSystemsAttention: string;
      signaledAnamnesis: string;
      subjectiveNoteLabel: string;
      subjectiveNotePlaceholder: string;
    };
  };
  mesa: {
    title: string;
    addChartPanel: string;
    sacredGeometryArch: string;
    antiCatharsisAlert: string;
    unifiedPanel: string;
    testemunho: string;
    quantumCommand: string;
    activeTimer: string;
    withdrawChart: string;
    solfeggioFreq: string;
    therapeuticKits: string;
    applyKit: string;
    saveKit: string;
    printBench: string;
    vibrationalResonators: string;
    grabovoiCodes: string;
    sumKitToBoard: string;
    sumSelectedKits: string;
    stage2ActivatedBackToRooms: string;
  };
  documentos: {
    title: string;
    therapistReport: string;
    patientGuide: string;
    downloadDocx: string;
    downloadPdf: string;
    shareWhatsapp: string;
    outputLanguage: string;
    ethicalDisclaimer: string;
  };
  manual: {
    title: string;
    chapter1: string;
    chapter2: string;
    chapter3: string;
    chapter4: string;
    chapter5: string;
    chapter6: string;
  };
  systemsMap: Record<string, string>;
    pyramidMap: Record<string, string>;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  pt: {
    nav: {
      dashboard: 'Salas Ativas',
      cadastro: 'Cadastro',
      anamnese: 'Anamnese',
      sintonia: 'Sintonia',
      mesa: 'Mesa Radiônica',
      graficos: 'Gráficos Radiônicos',
      documentos: 'Documentos',
      manual: 'Manual & Glossário',
    },
    common: {
      save: 'Salvar',
      cancel: 'Cancelar',
      delete: 'Excluir',
      edit: 'Editar',
      loading: 'Carregando...',
      success: 'Sucesso!',
      error: 'Erro',
      actions: 'Ações',
      patient: 'Paciente',
      interagent: 'Interagente',
      tutor: 'Tutor / Responsável',
      birthDate: 'Data de Nascimento',
      phone: 'Telefone / WhatsApp',
      focus: 'Foco Terapêutico',
      stage1: 'Etapa 1 (Assepsia & Blindagem)',
      stage2: 'Etapa 2 (Regeneração & Vitalidade)',
      singleStage: 'Etapa Única (Harmonização Direta)',
      restInterval: 'Intervalo de Repouso (12h)',
      pendulatedChart: 'Gráfico Pendulado pelo Terapeuta',
      crystalPotentializer: 'Cristal Potencializador',
      pyramidalAmplifier: 'Amplificador & Ancoramento Piramidal',
      quantumEmitter: 'Emissor Quântico Ativo',
      benchPrint: 'Imprimir Testemunhos & Comandos (Mesa Física)',
      activeEmissions: 'Emissões Ativas',
      pendingTransition: 'Transição Pendente',
      plans: '💎 Planos',
      autoSaved: '☁️ Salvo automaticamente',
      loadSavedPatientBtn: '📂 Carregar Paciente Salvo...',
      resumeInterruptedConsultation: '🔄 Retomar Atendimento Interrompido',
      stageAnamnesis: 'Anamnese',
      stageSensitivity: 'Sintonia',
      stageTable: 'Mesa Radiônica',
      help: 'Ajuda',
    },
    dashboard: {
      title: 'Maestro Quântico · Sistema Integrado',
      subtitle: 'Radiestesia, Radiônica & Ressonância Harmônica',
      activeSessions: 'Sessões e Salas Ativas',
      newSession: '+ Nova Sessão / Atendimento',
      recentPatients: 'Interagentes Recentes',
      searchPatient: 'Buscar interagente por nome ou telefone...',
      emptyPatients: 'Nenhum interagente cadastrado no momento.',
      resumeTreatment: 'Retomar Tratamento na Mesa',
      reevaluate: 'Nova Reavaliação (Pós-Tratamento)',
      viewDocs: 'Ver Documentos',
      centralRoomsTitle: 'Central de Salas Quânticas Ativas',
      historyRecordsTitle: 'Prontuários & Histórico Concluído',
      centralRoomsSubtitle: 'Monitoramento contínuo das ondas escalares em ressonância, cronômetro clínico em tempo real e alertas automáticos para janelas de transição do Protocolo Anti-Catarse.',
      historyRecordsSubtitle: 'Cadastro mestre de pacientes, histórico comparativo Antes × Depois (ANSAE + RHEN), reavaliações pós-tratamento e backup completo em JSON.',
      restoreDemoCases: 'Restaurar Casos Demo',
      newQuantumAttendance: '+ Novo Atendimento Quântico',
      activeRoomsTab: 'Salas Ativas',
      historyTab: 'Prontuários & Histórico Concluído',
      continuousEmissionRooms: 'Salas em Emissão Contínua',
      localPersistenceActive: 'Persistência local ativa · Sincronia 24h',
      transitionWindow: 'Em Janela de Transição',
      readyForPauseOrStage2: 'Prontos para pausa de 12h ou Etapa 2',
      regenerationVitality: 'Em Regeneração & Vitalidade',
      stage2OrDirectHarmonization: 'Etapa 2 ou Harmonização Direta',
      plateMonitorTitle: 'Monitor de Placas & Emissões Ativas',
      plateMonitorDesc: 'Controle em tempo real dos prazos de exposição sobre os gráficos radiônicos, com semáforo de saturação e registro de retirada no prontuário.',
      emitting: 'Em emissão',
      warningNotice: 'Aviso prévio',
      expired: 'Vencida(s)',
      noActivePlates: 'Nenhuma placa radiônica com cronômetro ativo no momento.',
      openQuantumTableInstruction: 'Abra a Mesa Quântica de qualquer consulente e clique em "Ativar Cronômetro na Mesa" no gráfico desejado para monitorar a contagem regressiva e alertas de retirada aqui.',
      deadline: 'Prazo',
      expectedWithdrawal: 'Retirada prevista',
      elapsed: 'decorrido',
      registerWithdrawalAndComplete: 'Registrar Retirada & Concluir',
      extendDeadline: 'Prorrogar Prazo',
      openBoard: 'Abrir Mesa →',
      extendPlateExposure: 'Prorrogar exposição da placa',
      applyExtension: 'Aplicar Prorrogação',
      allFilter: 'Todas',
      transitionAlertFilter: 'Alerta de Transição',
      regenerationFilter: 'Regeneração',
      noRoomsFound: 'Nenhuma Sala Quântica encontrada neste filtro.',
      startNewOrChangeFilter: 'Inicie um novo atendimento ou altere o filtro para visualizar todas as salas.',
      resonanceTime: 'Tempo em Ressonância',
      stageProgress: 'Progresso da Etapa',
      activeGeometries: 'Geometrias ativas',
      physiologicalRest: 'Repouso fisiológico (sem emissão ativa)',
      medicinesInParallel: 'Medicamento(s) Energético(s) em transmissão paralela',
      openBoardBtn: 'Abrir Mesa',
      documentsBtn: 'Documentos',
      diaryAndDreamsBtn: 'Diário & Sonhos (IA)',
      searchPatientPlaceholder: 'Buscar paciente por nome ou telefone...',
      exportBackupJson: 'Exportar Backup (.json)',
      importBackupJson: 'Importar Backup (.json)',
      noRecordsFound: 'Nenhum prontuário encontrado para esta busca.',
      masterRecord: 'Prontuário Mestre',
      noPhone: 'Sem telefone',
      sessionsCountLabel: 'sessão(ões)',
      reevaluatePost: 'Reavaliar (Pós-Tratamento)',
      startNewConsultation: 'Iniciar Novo Atendimento',
      comparativeEvolution: 'Comparativo Evolutivo: Antes',
      before: 'Antes',
      after: 'Depois',
      bovisBiometer: 'Biômetro Bovis',
      hawkinsAgatha: 'Hawkins / Ágatha',
      auricProtection: 'Proteção Áurica',
      neuralStress: 'Estresse Neural (0–9)',
      clientPerception: 'Percepção Consulente',
      level: 'nível',
      points: 'pts',
      noComparison: 'Sem comparativo',
      evolutionaryTimeline: 'Linha do Tempo de Atendimentos & Ciclos',
      completed: 'Concluído',
      inProgress: 'Em andamento',
      confirmActivation: '▶️ Confirmar Ativação na Sala Ativa',
      moveToDraft: '⏸️ Mover para Rascunho',
      inPreparation: 'Em Preparação (Rascunhos)',
      draftBannerMessage: 'Este atendimento está em modo Rascunho (Em Preparação) e ainda não iniciou o cronômetro na Sala Ativa.',
      evaluationDraftBanner: '⚠️ Em avaliação (Rascunho) — Aguardando ativação manual do terapeuta.',
      goToActivation: 'Ir para ativação ↓',
      conclusionCardTitle: 'Concluir Avaliação e Ativar Ressonância',
      conclusionCardSubtitle: '"Após pendular todos os gráficos e complementar com os biômetros do Dock, ative o tratamento na Sala Quântica."',
      activateInQuantumRoom: '▶️ Ativar na Sala Quântica (Iniciar Ressonância)',
      copilotTitle: 'Copiloto IA & Deliberação Clínica (Pré-Ativação)',
      copilotSubtitle: 'Chat de supervisão clínica e refinamento vibracional com IA após a pendulação.',
      copilotPlaceholder: 'Digite sua observação da pendulação ou fale ao microfone (ex.: Pensei em ajustar a proteção áurica...)',
      sendToCopilot: 'Enviar ao Copiloto',
      incorporateSuggestion: '+ Incorporar sugestão às notas do protocolo',
      protocolNotesTitle: 'Notas e Ajustes Clínicos do Protocolo',
      listening: 'Ouvindo... Fale sua observação para o Copiloto.',
      registerReassessment: '📊 Registrar Reavaliação',
      postTreatmentEvaluation: '🏁 Avaliação Pós-Tratamento',
      evolutionTimeline: 'Evolução & Histórico de Aferições',
      saveAssessment: 'Salvar Aferição Evolutiva',
      saveAndCompleteTreatment: 'Salvar & Concluir Tratamento',
      report: 'Relato',
      withdrawnPlates: 'Placas retiradas / concluídas',
      withdrawnOn: 'retirada em',
      resumeTreatmentBtn: 'Retomar Tratamento',
      openDocumentsBtn: 'Abrir Documentos',
      stage1Title: 'Etapa 1: Desobstrução & Blindagem',
      restIntervalTitle: 'Intervalo Fisiológico de Repouso',
      stage2Title: 'Etapa 2: Regeneração Celular & Alta Vitalidade',
      singleStageTitle: 'Etapa Única: Harmonização Direta & Vitalidade',
      completedTitle: 'Ciclo Terapêutico Concluído',
      start12hRest: 'Iniciar Intervalo 12h',
      activateStage2: 'Ativar Etapa 2',
      completeCycle: 'Concluir Ciclo',
      clinicalWindowAlertPrefix: 'Alerta de Janela Clínica: ',
      cycle72hCompleted: 'Ciclo de 72h concluído — Iniciar pausa obrigatória de 12h antes da Etapa 2.',
      transitionWindowReached: 'Janela de transição atingida (≥ 48h de assepsia) — Pronto para Intervalo de 12h e Etapa 2.',
      pause12hCompleted: 'Pausa de 12h concluída — Campo apto para ativação da Etapa 2.',
      cycle10DaysCompleted: 'Ciclo de 10 dias concluído — Realizar nova aferição de Bovis.',
      directCycle10DaysCompleted: 'Ciclo direto de 10 dias concluído.',
      dob: 'Nasc.',
      protocolModeLabel: 'Modo do Protocolo',
      continuousMode: 'Simultâneo / Contínuo',
      stagedMode: 'Em Etapas (Anti-Catarse)',
      totalDaysLabel: 'Duração Total (dias)',
      stage1HoursLabel: 'Etapa 1 (horas)',
      pauseHoursLabel: 'Pausa (horas)',
      stage2DaysLabel: 'Etapa 2 (dias)',
      continuousBadge: 'Protocolo Contínuo',
      antiCatharsisRecommended: 'Protocolo Anti-Catarse Recomendado — Modo Escalonado em 2 Etapas',
      processAntiCatharsis: 'Ativar Protocolo Anti-Catarse',
      antiCatharsisActivatedBtn: 'Protocolo Anti-Catarse Ativado',
      activeBadge: 'Ativo',
      therapistPendulatedListTitle: 'Lista de Gráficos Pendulados pelo Terapeuta',
      concludePendulumSelectionBtn: '✓ Concluir Seleção no Pêndulo & Ver Sugestões Estratégicas',
      concludePendulumSelectionDone: '✓ Concluído: Seleção no Pêndulo & Ver Sugestões Estratégicas',
      concludeAndRequestAI: '✓ Concluir Seleção no Pêndulo & Solicitar Sugestões da IA',
      concludeAndRequestAICompleted: '✓ Concluído: Seleção no Pêndulo & Solicitar Sugestões da IA',
      acceptChart: 'Aceitar / Adicionar à Mesa',
      ignoreChart: 'Ignorar',
      strategicSuggestionsTitle: 'Sugestões Estratégicas do Motor (Sob Demanda)',
      strategicSuggestionsSubtitle: 'Geradas considerando os gráficos pendulados, o momento do atendimento e as notas do Copiloto IA.',
      entrelacamentoTooltip: 'Representa o momento de fechamento da preparação: após posicionar o testemunho na mesa física e conferir as geometrias selecionadas, o terapeuta formaliza o início do acompanhamento para registro no painel.',
      ancorarTooltip: 'Linguagem simbólica da radiônica para o momento em que o terapeuta conclui a intenção verbal na bancada. No sistema digital, clicar neste botão registra o horário de início, ativa o cronômetro da sala no Dashboard e organiza o acompanhamento do ciclo (não há emissão física pelo servidor).',
    },
    topnav: {
      manualAndGuide: 'Manual & Guia',
      myClinic: 'Minha Clínica',
      backupSync: 'Backup / Sinc.',
      newConsultation: '+ Novo Atendimento',
      activeEmissions: 'Emissões Ativas',
      pendingTransition: 'Transição',
      exportBackup: 'Exportar Cópia de Segurança (.json)',
      restoreBackup: 'Restaurar Backup (.json)',
      mergeRecords: 'Mesclar registros',
      replaceAll: 'Substituir tudo',
      restoringData: 'Restaurando dados...',
      backupTitle: 'Backup Multi-dispositivo',
      backupDesc: 'Empacota pacientes, sessões, perfil da clínica, biômetros personalizados, edições de setores e gráficos em um único arquivo .json.',
      importMode: 'Modo de importação',
      mergeDesc: 'Preserva seus atendimentos atuais e incorpora novidades do arquivo recebido.',
      replaceDesc: 'Substitui os dados deste aparelho exatamente pelo conteúdo do backup.',
    },
    anamnese: {
      title: 'Formulário de Cadastro de Pacientes / Interagentes & Anamnese',
      subtitle: 'Identificação completa com suporte a Responsável Legal / Tutor para menores de 18 anos e Pets (Saúde Animal)',
      interagentType: 'Tipo de Interagente',
      human: 'Humano',
      pet: 'Pet / Saúde Animal',
      fullName: 'Nome Completo do Interagente / Paciente',
      birthDate: 'Data de Nascimento',
      phone: 'Telefone / WhatsApp Principal',
      petSpecies: 'Espécie do Pet',
      petBreed: 'Raça / Variante',
      petAge: 'Idade Atual do Pet',
      petEnvironment: 'Ambiente / Espaço de Convivência',
      tutorName: 'Nome do Tutor Responsável',
      hasGuardian: 'Possui Responsável Legal / Curador / Tutor',
      guardianName: 'Nome Completo do Responsável Legal / Tutor',
      guardianRelationship: 'Vínculo / Parentesco',
      guardianPhone: 'Telefone / WhatsApp do Responsável',
      guardianAuthorized: 'Atendimento autorizado pelo responsável legal / tutor',
      relationships: {
        mae: 'Mãe',
        pai: 'Pai',
        avó: 'Avó / Avô',
        tutor: 'Tutor do Pet',
        legal: 'Responsável Legal',
      },
      speciesList: ['Cão', 'Gato', 'Ave', 'Equino', 'Felino', 'Outro'],
      therapeuticFocus: 'Foco Terapêutico Principal',
      emotionalHistory: 'Histórico Emocional / Psicoemocional',
      physicalSymptoms: 'Sintomas Físicos Relatados',
      medicalTreatments: 'Tratamentos Médicos / Veterinários em Andamento',
      clinicalNotes: 'Notas Clínicas Adicionais',
      aiCopilot: 'Copilot IA: Sintetizar a partir da Escuta Ativa',
      saveAnamnesis: 'Salvar Cadastro & Iniciar Sintonia',
      etapa01: 'Etapa Clínica 01 · Anamnese, Escuta Ativa & Copiloto IA',
      profileLocked: '🔒 Perfil vinculado ao cadastro',
      sectionTitle: 'Anamnese e Intenção Central',
      sectionSubtitle: 'Ative a escuta ativa por voz em tempo real ou preencha manualmente o testemunho informacional para calibrar a leitura radiestésica.',
      loadSavedPatient: 'Carregar paciente salvo...',
      clearForm: 'Limpar Ficha',
      block1Title: 'Identificação e Foco do Atendimento',
      block1TitlePet: 'Identificação, Dados do Pet/Tutor e Foco do Atendimento',
      block1Subtitle: 'Preencha primeiro a identificação e a queixa principal — o Copiloto IA usará esses dados como contexto da consulta.',
      block1SubtitlePet: 'Modo Veterinário Integrativo ativo: preencha os dados do animal, tutor e foco para contextualizar a escuta e a Sintonia.',
      humanButton: 'Pessoa (Humano)',
      petButton: 'Animal (PET)',
      companyButton: 'Empresa / Negócio',
      petDataTitle: 'Dados do Pet',
      petNameLabel: 'Nome do Animal *',
      speciesLabel: 'Espécie *',
      breedLabel: 'Raça',
      petAgeLabel: 'Idade',
      petAgeOptional: 'Idade (opcional)',
      environmentLabel: 'Ambiente Doméstico',
      tutorDataTitle: 'Dados do Tutor Responsável',
      tutorNameLabel: 'Nome Completo do Tutor *',
      tutorPhoneLabel: 'WhatsApp / Contato do Tutor',
      therapeuticFocusPlaceholder: 'Ex.: Equilíbrio Neuroemocional, Vitalidade e Prosperidade Profissional',
      therapeuticFocusPlaceholderPet: 'Ex.: Ansiedade de separação, alergia de pele e vitalidade articular',
      prosperityNote: 'Se o foco incluir prosperidade, finanças ou carreira, o algoritmo habilita o arquétipo Turbilhão com Prosperador na Etapa 2.',
      hasGuardianCheckbox: 'Possui Responsável Legal / Curador (Idosos ou Pacientes Tutelados)',
      guardianTitle: 'Responsável Legal / Curador',
      guardianTitlePet: 'Dados do Tutor / Responsável',
      guardianTitleMinor: 'Responsável Legal (Menor de 18 Anos)',
      minorBadge: 'Menor de Idade',
      guardianAuthorizedText: 'Atendimento solicitado e autorizado pelo responsável legal/tutor',
      block2Title: 'Escuta Ativa & Copiloto IA (Atendimento Presencial)',
      block2Subtitle: 'Transcreva a conversa da consulta usando o nome e foco acima como contexto para preencher os campos detalhados abaixo.',
      startListening: 'Iniciar Escuta Ativa',
      pauseRecording: 'Pausar Gravação',
      resumeRecording: 'Retomar Gravação',
      stopAndExtract: 'Finalizar & Extrair Dados para Anamnese',
      transcribingAnalyzing: 'Transcrevendo e Analisando (IA)...',
      recordingActiveBadge: '● GRAVANDO ÁUDIO',
      recordingPausedBadge: 'GRAVAÇÃO PAUSADA',
      audioCapturedBadge: 'ÁUDIO CAPTURADO PARA CONFERÊNCIA',
      recordingHintActive: 'Microfone ativo · captando voz em tempo real',
      recordingHintPaused: 'Clique em "Retomar Gravação" para continuar',
      recordingHintReview: 'Reproduza abaixo para conferir ou clique em reprocessar',
      vuMeterLabel: 'Nível de Captação do Microfone (VU Meter)',
      listeningRealtime: 'Reconhecimento contínuo pt-BR ativo',
      conferencePlayerTitle: 'Player de Conferência da Consulta Gravada',
      reprocessAudio: 'Reprocessar Áudio com IA',
      transcriptLabel: 'Transcrição ao Vivo da Sessão (Editável ou Colada Manualmente)',
      transcriptActiveNote: 'Captando fala em tempo real: ',
      transcriptPlaceholder: 'A transcrição da fala aparecerá aqui automaticamente conforme o paciente relata seus sintomas e emoções, ou você pode colar/editar o texto diretamente...',
      hearingRealtime: 'Ouvindo: ',
      aiInsightsTitle: 'Insights Clínicos da Copiloto IA',
      applySuggestions: 'Aplicar Sugestões nos Campos da Anamnese',
      suggestedFocus: 'Foco Sugerido:',
      suggestedCentralIntention: 'Intenção Central Sugerida:',
      clinicalComplaintsSummary: 'Resumo das Queixas Clínicas Físicas:',
      psychosomaticMapping: 'Mapeamento Psicossomático:',
      highlightedOrgansAndChakras: 'Órgãos ANSAE & Chakras Destaque:',
      block3Title: 'Histórico Clínico Detalhado, Medicações, Observações & Consentimento LGPD',
      block3TitlePet: 'Histórico Clínico do Pet, Medicações, Observações & Consentimento',
      emotionalHistoryLabel: 'Histórico Emocional, Mental e Gatilhos Recentes',
      emotionalHistoryLabelPet: 'Comportamento, Rotina Emocional e Mudanças no Ambiente',
      emotionalHistoryPlaceholder: 'Ansiedade, luto, sobrecarga familiar/profissional, padrões de pensamento recorrentes, qualidade do sono...',
      emotionalHistoryPlaceholderPet: 'Medo de fogos/trovões, agitação, tristeza, mudança de residência, chegada de outro animal ou bebê, apego ao tutor...',
      physicalSymptomsLabel: 'Queixas Clínicas Físicas e Sinais Corporais',
      physicalSymptomsLabelPet: 'Queixas Físicas, Pele/Pelo e Sinais Observados',
      physicalSymptomsPlaceholder: 'Fadiga, dores musculares/cervicais, alterações digestivas, baixa imunidade, enxaqueca...',
      physicalSymptomsPlaceholderPet: 'Coceira, dermatite, queda de pelo, sensibilidade digestiva/renal, dor articular, falta de apetite ou prostração...',
      medicalTreatmentsLabel: 'Acompanhamento Médico / Medicações em Uso',
      medicalTreatmentsLabelPet: 'Acompanhamento Veterinário / Medicações em Uso',
      medicalTreatmentsPlaceholder: 'Descreva diagnósticos clínicos, acompanhamentos médicos ou medicações atuais...',
      medicalTreatmentsPlaceholderPet: 'Descreva diagnósticos veterinários, vermífugos, ração terapêutica ou medicações atuais do animal...',
      clinicalNotesLabel: 'Observações do Terapeuta & Estilo de Vida',
      clinicalNotesPlaceholder: 'Percepções iniciais durante a entrevista clínica, sono, rotina e hábitos...',
      clinicalNotesPlaceholderPet: 'Percepções sobre a sintonia do pet com o tutor e ambiente da casa...',
      lgpdTitle: 'Ciência e Consentimento (LGPD) *',
      lgpdTitlePet: 'Consentimento Ético Veterinário e LGPD do Tutor *',
      registeredAt: 'Registrado em ',
      lgpdText: 'Consulente ciente de que a Radiestesia Terapêutica atua como suporte vibracional integrativo complementar, não substituindo diagnóstico ou tratamento médico/psicológico, e autoriza o registro confidencial dos seus dados.',
      lgpdTextPet: 'Tutor responsável ciente de que a Radiestesia Terapêutica Veterinária atua estritamente como suporte vibracional integrativo complementar, não substituindo consulta, diagnóstico, exames ou tratamento do médico-veterinário, e autoriza o registro confidencial dos dados.',
      requiredFooterNote: 'Campos com * são obrigatórios para formatar o Testemunho Informacional.',
      requiredFooterNotePet: 'Preencha os campos com * (Pet, Tutor, Foco) e confirme o consentimento ético veterinário para avançar.',
      saveAndProceed: 'Salvar Anamnese & Avançar para Sintonia',
      translateContent: '🌐 Traduzir Conteúdo',
    },
    sintonia: {
      title: 'Sintonia Sensitiva & Ficha ANSAE/RHEN',
      subtitle: 'Varredura bioenergética dos 4 corpos sutis, 7 chakras, campo áurico, Bovis, Hawkins e 15 sistemas orgânicos',
      bovisScale: 'Biômetro de Bovis (Vitalidade)',
      hawkinsScale: 'Escala de Hawkins (Consciência)',
      auricField: 'Campo Áurico & Blindagem',
      stressLevel: 'Nível de Estresse Neural',
      subtleInterferences: 'Interferências Sutis Ativas',
      chakras: 'Sete Chakras Principais & Glândulas',
      systems: '15 Sistemas Fisiológicos ANSAE',
      organs: '38 Órgãos e Glândulas Analisados',
      lifeAreas: 'Áreas da Vida (RHEN)',
      virtualBiometers: 'Biômetros Virtuais (32 Pranchas)',
      runEvaluation: 'Executar Avaliação Completa & Avaliar Anti-Catarse',
      timelineTitle: 'Linha do Tempo de Ciclos & Acompanhamento Longitudinal',
      newReevaluationBtn: '+ Novo Pós-Tratamento / Reavaliação',
      initialEvaluationBadge: '#1 Avaliação Inicial',
      reevaluationBadge: 'Pós-Tratamento / Reavaliação',
      step02Header: 'ETAPA CLÍNICA 02 · FICHA COMPLETA ANSAE & RHEN',
      focusLabel: 'Foco:',
      open119BiometersBtn: 'Abrir 119 Biômetros Virtuais',
      showAllBlocksBtn: 'Exibir Todos os Blocos',
      drawerModeBtn: 'Modo Gavetas',
      editAnamnesisBtn: 'Editar Anamnese',
      drawersBarTitle: 'Ficha Completa ANSAE & RHEN — Gavetas Retráteis (8 Blocos)',
      expandAllBtn: 'Expandir Todos',
      collapseAllBtn: 'Recolher Todos',
      statusPending: 'Pendente',
      statusAssessed: 'Aferido',
      statusRegistered: 'Registrado',
      confirmBalancedBtn: '✓ Confirmar Corpos em Equilíbrio (0%)',
      inBalanceStatus: '✓ Em Equilíbrio',
      balancedReportText: 'Corpos Sutis aferidos em equilíbrio (0% de desequilíbrio / sem chakras afetados).',
      balancedHint: 'Indique se os corpos sutis encontram-se plenamente equilibrados (0%) ou ajuste individualmente abaixo.',
      confirmChakrasBalancedBtn: '✓ Confirmar Chakras e Glândulas Endócrinas Correspondentes em Equilíbrio (0%)',
      chakrasBalancedReportText: 'Chakras e Glândulas Endócrinas Correspondentes aferidos em equilíbrio (0% de desequilíbrio).',
      chakrasBalancedHint: 'Indique se os chakras e glândulas endócrinas correspondentes encontram-se plenamente equilibrados (0%) ou ajuste individualmente abaixo.',
      wellbeingTitle: 'Percepção de Bem-Estar do Consulente (0 a 10)',
      wellbeingDesc: 'Registre como o consulente percebe o próprio estado físico, emocional e vital para compor a Linha do Tempo Evolutiva no prontuário.',
      beforeCycleBtn: 'Antes do Ciclo',
      postCycleBtn: 'Pós-Ciclo / Retorno',
      scaleDesc: '0 = Mal-estar intenso · 10 = Bem-estar pleno',
      notAssessedStatus: 'Ainda não aferida',
      saveAndAdvanceBtn: 'Salvar Sintonia & Avançar para Mesa Radiônica →',
      dockTitle: 'DOCK DE BIÔMETROS INTERATIVO · SINTONIA',
      activeLabel: 'Ativo:',
      readingAmpliation: 'Ampliação de Leitura',
      fullMode: 'Inteiro',
      half1Mode: 'Metade 1',
      half2Mode: 'Metade 2',
      maximize: 'Maximizar Biômetro',
      minimize: 'Minimizar',
      block1Sub: 'VARREDURA INICIAL DE ABERTURA (PERGUNTA RAIZ)',
      block1Title: 'Onde Existem Problemas?',
      block2Sub: 'DIMENSÃO ESPIRITUAL & PSICOEMOCIONAL',
      block2Title: 'Biômetro de Bovis, Hawkins, Estresse, Polaridade & Mesa Radiônica',
      block3Sub: 'ÁREAS DA VIDA',
      block3Title: 'RHEN · 5 Pilares Vitais',
      block4Sub: 'CORPOS SUTIS & ENERGÉTICOS / EGRÉGORA, CAIXA, COMERCIAL & GEOBIOLOGIA',
      block4Title: '4 Dimensões Corporativas & Governança',
      block5Sub: 'CENTROS DE FORÇA (7 CHAKRAS) / ESTRATÉGIA, CAIXA, EQUIPE & GOVERNANÇA',
      block5Title: '7 Centros Operacionais da Empresa',
      block6Sub: 'BIOENERGÉTICA ÁURICA',
      block6Title: 'Campo Áurico & Cromoterapia',
      block7Sub: 'INTERFERÊNCIAS SUTIS',
      block7Title: 'Varredura Espiritual, Implantes, Carma & Virtudes',
      block8Sub: 'ANATOMIA E FISIOLOGIA ENERGÉTICA',
      block8Title: '15 Sistemas Orgânicos e 38 Órgãos / Glândulas (ANSAE)',
      badges: {
        fields: 'campo(s)',
        alerts: 'alerta(s)',
        colors: 'cor(es)',
        domains: 'domínio(s)',
        organsCount: 'órgão(s)',
      },
      registerReadingInRecord: '✅ Registrar Leitura no Prontuário',
      consultedVirtualBiometers: 'Biômetros Virtuais Consultados',
      block2: {
        bovisTitle: 'Biômetro de Bovis',
        bovisAlert: 'Abaixo de 6.500 Å — Campo vulnerável (Modo Escalonado será ativado)',
        bovisThreshold: '6.500 Å (Limiar)',
        bovisNormal: 'Acima de 6.500 Å — Campo equilibrado e vitalizado',
        hawkinsLabel: 'Escala de Hawkins / Ágatha (20–1000 Hz)',
        stressNote: 'Nível ≥ 4 indica hiperatividade simpática e aciona contenção Anti-Catarse.',
        polarityTitle: 'Polaridade Yin / Yang (%)',
        yinLabel: '% Yin (Retração)',
        yangLabel: '% Yang (Expansão)',
        radionicBoardLabel: 'Mesa Radiônica Indicada (Pêndulo)',
        stressTitle: 'Nível de Estresse & Sobrecarga Neural (0–9)',
        canonicalLevel: 'Nível Canônico:',
        zoneLabel: 'Zona:',
        platformLabel: 'Patamar:',
      },
      block3: {
        familiar: 'Familiar',
        affective: 'Relacionamento Afetivo',
        professional: 'Profissional',
        financial: 'Financeiro',
        lifeMission: 'Missão de Vida',
        terrible: 'Péssimo',
        poor: 'Ruim',
        good: 'Bom',
        excellent: 'Excelente',
      },
      block4: {
        corpEgregore: 'Egrégora & Propósito',
        corpCash: 'Fluxo Financeiro & Caixa',
        corpCommercial: 'Comercial & Negociações',
        corpGeobiology: 'Ambiente Físico & Geobiologia',
        bodyPhysical: 'Corpo Físico',
        bodyEtheric: 'Corpo Etérico / Vital',
        bodyEmotional: 'Corpo Emocional / Astral',
        bodyMental: 'Corpo Mental',
        affectedChakras: 'Chakras afetados:',
      },
      block5: {
        stateHypo: 'Hipo',
        stateNormal: 'Normal',
        stateHyper: 'Hiper',
        stateNull: 'Nulo',
        affectsPhysical: 'Afeta físico',
        systemSub: 'Sistema Endócrino & Sutis',
        systemTitle: '7 Chakras & Glândulas Endócrinas Correspondentes',
        signaledInAnamnesis: 'Sinalizado na Anamnese',
        corpCoronario: { name: 'Coronário (Missão & Proteção)', sanskrit: 'Missão', gland: 'Governança & Valores' },
        corpFrontal: { name: 'Frontal (Estratégia & Inovação)', sanskrit: 'Estratégia', gland: 'Visão de Futuro & P&D' },
        corpLaringeo: { name: 'Laríngeo (Marketing & Comunicação)', sanskrit: 'Comunicação', gland: 'Marca & Posicionamento' },
        corpCardiaco: { name: 'Cardíaco (Equipe & Clientes)', sanskrit: 'Cultura', gland: 'Clima Organizacional' },
        corpPlexo: { name: 'Plexo Solar (Gestão & Liderança)', sanskrit: 'Gestão', gland: 'Tomada de Decisão & Diretoria' },
        corpSacro: { name: 'Sacro (Produtividade & Parcerias)', sanskrit: 'Produtividade', gland: 'Fluxo Operacional & Contratos' },
        corpBasico: { name: 'Base (Caixa & Estrutura)', sanskrit: 'Estrutura', gland: 'Saúde Financeira / Caixa & Imóvel' },
        humCoronario: { name: 'Coronário', sanskrit: 'Sahasrara', gland: 'Pineal' },
        humFrontal: { name: 'Frontal', sanskrit: 'Ajna', gland: 'Hipófise' },
        humLaringeo: { name: 'Laríngeo', sanskrit: 'Vishuddha', gland: 'Tireoide' },
        humCardiaco: { name: 'Cardíaco', sanskrit: 'Anahata', gland: 'Timo' },
        humPlexo: { name: 'Plexo Solar', sanskrit: 'Manipura', gland: 'Pâncreas / Adrenais' },
        humSacro: { name: 'Sacro', sanskrit: 'Svadhisthana', gland: 'Gônadas' },
        humBasico: { name: 'Base', sanskrit: 'Muladhara', gland: 'Suprarrenais' },
      },
      block6: {
        auraProtection: 'Proteção da Aura',
        open0: 'Aberta 0%',
        medium50: 'Média 50%',
        closed100: 'Fechada 100%',
        auraSize: 'Tamanho do Campo Áurico',
        shrunken: 'Encolhida',
        regular: 'Regular',
        expanded: 'Expandida',
        crossReading: 'LEITURA CRUZADA: CORES DA AURA × CHAKRAS CORRESPONDENTES',
        missingColors: 'Em Falta:',
        excessColors: 'Em Excesso:',
        missingColorsLabel: 'Em Falta:',
        excessColorsLabel: 'Em Excesso:',
        missingColorsTitle: 'Cores em Falta (mín. 3)',
        excessColorsTitle: 'Cores em Excesso (mín. 3)',
        noMissingColors: '✓ Nenhuma cor em falta',
        noExcessColors: '✓ Nenhuma cor em excesso',
        hideExtraColors: '− Ocultar Tonalidades Extras',
        showExtraColors: '+ Tonalidades Extras (Rosa, Dourado, Branco, Cinza, Marrom, Preto)',
        noneMissingBadge: '✓ Pleno',
        noneExcessBadge: '✓ Pleno',
      },
      block7: {
        spiritualDisturbancesTitle: 'Distúrbios Espirituais & Interferências Sutis',
        implantsTitle: 'Implantes Detectados',
        karmicTitle: 'Comprometimentos Cármicos',
        virtuesTitle: 'VIRTUDES & ASPECTOS A APRIMORAR',
        activeVirtuesSubtitle: 'Virtudes Ativas do Consultado (Forças a Utilizar a seu Favor)',
        anchorVirtuesSubtitle: 'Virtudes & Aspectos a Aprimorar (Ancoragem na Sessão)',
        customPlaceholder: 'Adicionar outro distúrbio espiritual...',
        customImplantPlaceholder: 'Outro implante...',
        customKarmicPlaceholder: 'Outro registro cármico...',
        customActiveVirtuePlaceholder: 'Outra virtude ativa do consultado...',
        customAnchorVirtuePlaceholder: 'Outra virtude ou aspecto a aprimorar...',
        addBtn: '+ Incluir',
      },
      block8: {
        instructionNote: 'Informe o % de Desequilíbrio e a Energia de Saúde em Ångströms (0 a 18.000 Å, passo 500). Valores < 6.500 Å acionam o Protocolo Anti-Catarse automaticamente.',
        systemsTabAll: 'Todos os 15 Sistemas (38)',
        tableSystem: 'Sistema / Órgão',
        tableEnergy: 'Energia (Å)',
        tableStatus: 'Status / Tônus',
        tableActions: 'Ações',
        fillHealthyDefaults: 'Preencher Padrão Saudável (9.500 Å)',
        bovisIndicatorLabel: 'Indicador Bovis (Å):',
        criticalAlert: '< 6.500 Å · Alerta Crítico',
        minThreshold: '6.500 Å · Limiar Mínimo',
        balance: '≥ 7.000 Å · Equilíbrio',
        blockASystems: 'Bloco A · 15 Sistemas Orgânicos (Aferição Sistêmica ANSAE)',
        blockASub: 'Registro direto de % Desequilíbrio e Energia de Saúde (Å)',
        blockBOrgans: 'Bloco B · 38 Órgãos e Glândulas (Detalhamento Anatômico ANSAE)',
        blockBSub: 'Energia (Å) ao lado de % Desequilíbrio',
        timeLabel: 'Tempo',
        unitLabel: 'Unidade',
        hoursUnit: 'horas',
        daysUnit: 'dias',
        monthsUnit: 'meses',
        imbalancePercentHeader: '% Desequilíbrio',
        energyHeader: 'Energia (Å)',
        organsSystemsAttention: '{organsCount} órgão(s) · {systemsCount} sistema(s) em atenção',
        signaledAnamnesis: 'Sinalizado na Anamnese',
        subjectiveNoteLabel: 'Breve relato subjetivo do consulente (opcional)',
        subjectiveNotePlaceholder: 'Ex.: Dormiu melhor após a desimpregnação, redução da pressão no peito, mais disposição...',
      },
    },
    mesa: {
      title: 'Mesa Radiônica & Ressonância Harmônica',
      addChartPanel: '+ Incluir Gráfico Pendulado pelo Terapeuta',
      sacredGeometryArch: 'Arquitetura de Geometrias Sagradas',
      antiCatharsisAlert: 'Protocolo Anti-Catarse (Escalonamento Seguro)',
      unifiedPanel: 'Painel de Testemunhos Calibrados & Comandos Quânticos de Ativação',
      testemunho: 'Testemunho Informacional',
      quantumCommand: 'Comando Quântico de Ativação',
      activeTimer: 'Cronômetro Ativo na Mesa',
      withdrawChart: 'Registrar Retirada',
      solfeggioFreq: 'Gerador de Frequências Solfeggio & Schumann',
      therapeuticKits: 'Kits Terapêuticos Prontos (1 Clique)',
      applyKit: 'Aplicar Kit na Mesa',
      saveKit: '+ Salvar Protocolo Atual como Kit',
      printBench: '🖨️ Imprimir Testemunhos & Comandos (Mesa Física)',
      vibrationalResonators: 'Ressonadores Frequenciais (Hz) & Cromoterapia',
      grabovoiCodes: 'Sequências Numéricas de Grabovoi Penduladas',
      sumKitToBoard: '+ Somar Kit à Mesa',
      sumSelectedKits: '✨ Somar Kits Selecionados na Mesa',
      stage2ActivatedBackToRooms: '✓ Etapa 2 Ativada — Voltar para Salas Ativas',
    },
    documentos: {
      title: 'Central Documental Padrão Maestro v2.0',
      therapistReport: 'Relatório Técnico (Terapeuta)',
      patientGuide: 'Guia de Orientação (Consulente / Tutor)',
      downloadDocx: 'Baixar .DOCX (Editável)',
      downloadPdf: 'Baixar .PDF Oficial',
      shareWhatsapp: 'Compartilhar Resumo no WhatsApp',
      outputLanguage: 'Idioma do Guia do Paciente / Tutor',
      ethicalDisclaimer: 'Ressalva Ética Integrativa: A Radiestesia Terapêutica (ANSAE/RHEN), a Ressonância Harmônica e as práticas vibracionais descritas neste documento atuam estritamente como suporte integrativo complementar, não substituindo consultas, diagnósticos, exames ou tratamentos médicos e psicológicos convencionais. Registro tratado sob sigilo terapêutico conforme a LGPD.',
    },
    manual: {
      title: 'Manual do Usuário & Guia de Referência Vivo',
      chapter1: 'Fluxo Clínico Completo',
      chapter2: 'Guia de Biômetros',
      chapter3: 'Gráficos & Kits Terapêuticos',
      chapter4: 'Boas Práticas & Padrão Maestro',
      chapter5: 'Novidades & Changelog',
      chapter6: 'Glossário Maestro (A–Z)',
    },
    systemsMap: {
      'SC': '[SC] Sistema Cardiovascular',
      'SD': '[SD] Sistema Digestório',
      'SEnd': '[SEnd] Sistema Endócrino',
      'SExc': '[SExc] Sistema Excretor',
      'SI': '[SI] Sistema Imunológico',
      'SL': '[SL] Sistema Linfático',
      'SNC': '[SNC] Sistema Nervoso Central',
      'SNP': '[SNP] Sistema Nervoso Periférico',
      'SRep': '[SRep] Sistema Reprodutor',
      'SResp': '[SResp] Sistema Respiratório',
      'SS': '[SS] Sistema Sensorial',
      'SU': '[SU] Sistema Urinário',
      'SEsq': '[SEsq] Sistema Esquelético',
      'SM': '[SM] Sistema Muscular',
      'ST': '[ST] Sistema Tegumentar',
    },
    pyramidMap: {
      'nenhum': 'Nenhum (Apenas Placa / Cristal)',
      'queops': 'Pirâmide de Quéops (Ancoramento & Condensação Cósmica)',
      'cristal': 'Pirâmide de Cristal (Amplificação de Frequência & Clareza)',
      'cobre': 'Pirâmide de Cobre (Condutividade & Materialização Física)',
    },
  },
  en: {
    nav: {
      dashboard: 'Active Rooms',
      cadastro: 'Registry',
      anamnese: 'Anamnesis',
      sintonia: 'Tunings',
      mesa: 'Radionic Board',
      graficos: 'Radionic Charts',
      documentos: 'Documents',
      manual: 'Manual & Glossary',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      loading: 'Loading...',
      success: 'Success!',
      error: 'Error',
      actions: 'Actions',
      patient: 'Patient',
      interagent: 'Interagent',
      tutor: 'Legal Guardian / Tutor',
      birthDate: 'Date of Birth',
      phone: 'Phone / WhatsApp',
      focus: 'Therapeutic Focus',
      stage1: 'Stage 1 (Asepsis & Shielding)',
      stage2: 'Stage 2 (Regeneration & Vitality)',
      singleStage: 'Single Stage (Direct Harmonization)',
      restInterval: 'Rest Interval (12h)',
      pendulatedChart: 'Therapist Pendulated Chart',
      crystalPotentializer: 'Potentializing Crystal',
      pyramidalAmplifier: 'Pyramidal Amplifier & Anchoring',
      quantumEmitter: 'Active Quantum Emitter',
      benchPrint: 'Print Testimonies & Commands (Physical Board)',
      activeEmissions: 'Active Emissions',
      pendingTransition: 'Pending Transition',
      plans: '💎 Plans',
      autoSaved: '☁️ Auto-saved',
      loadSavedPatientBtn: '📂 Load Saved Patient...',
      resumeInterruptedConsultation: '🔄 Resume Interrupted Consultation',
      stageAnamnesis: 'Anamnesis',
      stageSensitivity: 'Tuning',
      stageTable: 'Radionic Board',
      help: 'Help',
    },
    dashboard: {
      title: 'Quantum Maestro · Integrated System',
      subtitle: 'Radiesthesia, Radionics & Harmonic Resonance',
      activeSessions: 'Active Sessions & Rooms',
      newSession: '+ New Session / Consultation',
      recentPatients: 'Recent Interagents',
      searchPatient: 'Search interagent by name or phone...',
      emptyPatients: 'No interagents registered at the moment.',
      resumeTreatment: 'Resume Treatment on Board',
      reevaluate: 'New Reevaluation (Post-Treatment)',
      viewDocs: 'View Documents',
      centralRoomsTitle: 'Active Quantum Rooms Central',
      historyRecordsTitle: 'Medical Records & Completed History',
      centralRoomsSubtitle: 'Continuous monitoring of resonant scalar waves, real-time clinical timer and automatic alerts for Anti-Catharsis Protocol transition windows.',
      historyRecordsSubtitle: 'Master patient registry, Before × After comparative history (ANSAE + RHEN), post-treatment reevaluations and complete JSON backup.',
      restoreDemoCases: 'Restore Demo Cases',
      newQuantumAttendance: '+ New Quantum Consultation',
      activeRoomsTab: 'Active Rooms',
      historyTab: 'Records & Completed History',
      continuousEmissionRooms: 'Continuous Emission Rooms',
      localPersistenceActive: 'Active local persistence · 24h sync',
      transitionWindow: 'In Transition Window',
      readyForPauseOrStage2: 'Ready for 12h pause or Stage 2',
      regenerationVitality: 'In Regeneration & Vitality',
      stage2OrDirectHarmonization: 'Stage 2 or Direct Harmonization',
      plateMonitorTitle: 'Plate Monitor & Active Emissions',
      plateMonitorDesc: 'Real-time control of exposure deadlines on radionic charts, with saturation traffic light and withdrawal logging in records.',
      emitting: 'Emitting',
      warningNotice: 'Early warning',
      expired: 'Expired',
      noActivePlates: 'No radionic chart with active timer at the moment.',
      openQuantumTableInstruction: 'Open any client Quantum Board and click "Activate Board Timer" on the desired chart to monitor countdown and withdrawal alerts here.',
      deadline: 'Deadline',
      expectedWithdrawal: 'Expected withdrawal',
      elapsed: 'elapsed',
      registerWithdrawalAndComplete: 'Register Withdrawal & Complete',
      extendDeadline: 'Extend Deadline',
      openBoard: 'Open Board →',
      extendPlateExposure: 'Extend plate exposure',
      applyExtension: 'Apply Extension',
      allFilter: 'All',
      transitionAlertFilter: 'Transition Alert',
      regenerationFilter: 'Regeneration',
      noRoomsFound: 'No Quantum Rooms found under this filter.',
      startNewOrChangeFilter: 'Start a new consultation or change the filter to view all rooms.',
      resonanceTime: 'Resonance Time',
      stageProgress: 'Stage Progress',
      activeGeometries: 'Active geometries',
      physiologicalRest: 'Physiological rest (no active emission)',
      medicinesInParallel: 'Energetic Medicine(s) in parallel transmission',
      openBoardBtn: 'Open Board',
      documentsBtn: 'Documents',
      diaryAndDreamsBtn: 'Diary & Dreams (AI)',
      searchPatientPlaceholder: 'Search patient by name or phone...',
      exportBackupJson: 'Export Backup (.json)',
      importBackupJson: 'Import Backup (.json)',
      noRecordsFound: 'No records found for this search.',
      masterRecord: 'Master Record',
      noPhone: 'No phone',
      sessionsCountLabel: 'session(s)',
      reevaluatePost: 'Reevaluate (Post-Treatment)',
      startNewConsultation: 'Start New Consultation',
      comparativeEvolution: 'Evolutionary Comparison: Before',
      before: 'Before',
      after: 'After',
      bovisBiometer: 'Bovis Biometer',
      hawkinsAgatha: 'Hawkins / Agatha',
      auricProtection: 'Auric Protection',
      neuralStress: 'Neural Stress (0–9)',
      clientPerception: 'Client Perception',
      level: 'level',
      points: 'pts',
      noComparison: 'No comparison',
      evolutionaryTimeline: 'Consultations Timeline & Cycles',
      completed: 'Completed',
      inProgress: 'In progress',
      confirmActivation: '▶️ Confirm Activation in Active Room',
      moveToDraft: '⏸️ Move to Draft',
      inPreparation: 'In Preparation (Drafts)',
      draftBannerMessage: 'This consultation is in Draft mode (In Preparation) and has not started the resonance timer in the Active Room yet.',
      evaluationDraftBanner: '⚠️ Under evaluation (Draft) — Waiting for therapist manual activation.',
      goToActivation: 'Go to activation ↓',
      conclusionCardTitle: 'Complete Evaluation & Activate Resonance',
      conclusionCardSubtitle: '"After pendulating all charts and completing with Dock biometers, activate the treatment in the Quantum Room."',
      activateInQuantumRoom: '▶️ Activate in Quantum Room (Start Resonance)',
      copilotTitle: 'AI Copilot & Clinical Deliberation (Pre-Activation)',
      copilotSubtitle: 'Clinical supervision chat and vibrational refinement with AI after dowsing.',
      copilotPlaceholder: 'Type your dowsing observation or speak into the mic (e.g., I thought of adjusting auric protection...)',
      sendToCopilot: 'Send to Copilot',
      incorporateSuggestion: '+ Incorporate suggestion into protocol notes',
      protocolNotesTitle: 'Protocol Clinical Notes & Adjustments',
      listening: 'Listening... Speak your observation for the Copilot.',
      registerReassessment: '📊 Register Reassessment',
      postTreatmentEvaluation: '🏁 Post-Treatment Evaluation',
      evolutionTimeline: 'Evolution & Assessment History',
      saveAssessment: 'Save Evolutionary Assessment',
      saveAndCompleteTreatment: 'Save & Complete Treatment',
      report: 'Report',
      withdrawnPlates: 'Withdrawn / completed plates',
      withdrawnOn: 'withdrawn on',
      resumeTreatmentBtn: 'Resume Treatment',
      openDocumentsBtn: 'Open Documents',
      stage1Title: 'Stage 1: Asepsis & Shielding',
      restIntervalTitle: 'Physiological Rest Interval',
      stage2Title: 'Stage 2: Cellular Regeneration & High Vitality',
      singleStageTitle: 'Single Stage: Direct Harmonization & Vitality',
      completedTitle: 'Therapeutic Cycle Completed',
      start12hRest: 'Start 12h Rest',
      activateStage2: 'Activate Stage 2',
      completeCycle: 'Complete Cycle',
      clinicalWindowAlertPrefix: 'Clinical Window Alert: ',
      cycle72hCompleted: '72h cycle completed — Start mandatory 12h pause before Stage 2.',
      transitionWindowReached: 'Transition window reached (≥ 48h asepsis) — Ready for 12h Interval and Stage 2.',
      pause12hCompleted: '12h pause completed — Field fit for Stage 2 activation.',
      cycle10DaysCompleted: '10-day cycle completed — Perform new Bovis measurement.',
      directCycle10DaysCompleted: 'Direct 10-day cycle completed.',
      dob: 'DOB',
      protocolModeLabel: 'Protocol Mode',
      continuousMode: 'Simultaneous / Continuous',
      stagedMode: 'Staged (Anti-Catharsis)',
      totalDaysLabel: 'Total Duration (days)',
      stage1HoursLabel: 'Stage 1 (hours)',
      pauseHoursLabel: 'Pause (hours)',
      stage2DaysLabel: 'Stage 2 (days)',
      continuousBadge: 'Continuous Protocol',
      antiCatharsisRecommended: 'Anti-Catharsis Protocol Recommended — 2-Stage Mode',
      processAntiCatharsis: 'Activate Anti-Catharsis Protocol',
      antiCatharsisActivatedBtn: 'Anti-Catharsis Protocol Activated',
      activeBadge: 'Active',
      therapistPendulatedListTitle: 'Therapist Pendulated Charts List',
      concludePendulumSelectionBtn: '✓ Conclude Pendulum Selection & View Strategic Suggestions',
      concludePendulumSelectionDone: '✓ Completed: Pendulum Selection & View Strategic Suggestions',
      concludeAndRequestAI: '✓ Conclude Pendulum Selection & Request AI Suggestions',
      concludeAndRequestAICompleted: '✓ Completed: Pendulum Selection & Request AI Suggestions',
      acceptChart: 'Accept / Add to Board',
      ignoreChart: 'Ignore',
      strategicSuggestionsTitle: 'Engine Strategic Suggestions (On-Demand)',
      strategicSuggestionsSubtitle: 'Generated considering pendulated charts, consultation moment and AI Copilot notes.',
      entrelacamentoTooltip: 'Represents the closing moment of preparation: after positioning the witness on the physical board and reviewing selected geometries, the therapist formalizes the start of tracking for dashboard registration.',
      ancorarTooltip: 'Symbolic radionics language for when the therapist completes verbal intention at the bench. In the digital system, clicking this button records the start time, activates the room timer on the Dashboard, and organizes cycle tracking (no physical emission by the server).',
    },
    topnav: {
      manualAndGuide: 'Manual & Guide',
      myClinic: 'My Clinic',
      backupSync: 'Backup / Sync',
      newConsultation: '+ New Consultation',
      activeEmissions: 'Active Emissions',
      pendingTransition: 'Transition',
      exportBackup: 'Export Backup Copy (.json)',
      restoreBackup: 'Restore Backup (.json)',
      mergeRecords: 'Merge records',
      replaceAll: 'Replace all',
      restoringData: 'Restoring data...',
      backupTitle: 'Multi-device Backup',
      backupDesc: 'Packages patients, sessions, clinic profile, custom biometers, sector edits and charts into a single .json file.',
      importMode: 'Import mode',
      mergeDesc: 'Preserves your current consultations and incorporates new items from the received file.',
      replaceDesc: 'Replaces this device data exactly with the backup content.',
    },
    anamnese: {
      title: 'Patient / Interagent Registry & Anamnesis Form',
      subtitle: 'Complete identification with Legal Guardian / Tutor support for minors under 18 and Pets (Animal Health)',
      interagentType: 'Interagent Type',
      human: 'Human',
      pet: 'Pet / Animal Health',
      fullName: 'Full Name of Interagent / Patient',
      birthDate: 'Date of Birth',
      phone: 'Primary Phone / WhatsApp',
      petSpecies: 'Pet Species',
      petBreed: 'Breed / Variant',
      petAge: 'Current Pet Age',
      petEnvironment: 'Environment / Living Space',
      tutorName: 'Responsible Tutor Name',
      hasGuardian: 'Has Legal Guardian / Curator / Tutor',
      guardianName: 'Full Name of Legal Guardian / Tutor',
      guardianRelationship: 'Relationship / Kinship',
      guardianPhone: 'Guardian Phone / WhatsApp',
      guardianAuthorized: 'Treatment authorized by legal guardian / tutor',
      relationships: {
        mae: 'Mother',
        pai: 'Father',
        avó: 'Grandmother / Grandfather',
        tutor: 'Pet Tutor',
        legal: 'Legal Guardian',
      },
      speciesList: ['Dog', 'Cat', 'Bird', 'Equine', 'Feline', 'Other'],
      therapeuticFocus: 'Main Therapeutic Focus',
      emotionalHistory: 'Emotional / Psychoemotional History',
      physicalSymptoms: 'Reported Physical Symptoms',
      medicalTreatments: 'Ongoing Medical / Veterinary Treatments',
      clinicalNotes: 'Additional Clinical Notes',
      aiCopilot: 'AI Copilot: Synthesize from Active Listening',
      saveAnamnesis: 'Save Registry & Start Tuning',
      etapa01: 'Clinical Stage 01 · Anamnesis, Active Listening & AI Copilot',
      profileLocked: '🔒 Profile locked to saved record',
      sectionTitle: 'Anamnesis and Central Intention',
      sectionSubtitle: 'Activate real-time voice active listening or manually fill in the informational testimony to calibrate radionic reading.',
      loadSavedPatient: 'Load saved patient...',
      clearForm: 'Clear Form',
      block1Title: 'Identification and Consultation Focus',
      block1TitlePet: 'Identification, Pet/Tutor Data and Consultation Focus',
      block1Subtitle: 'Fill in the identification and main complaint first — the AI Copilot will use this data as consultation context.',
      block1SubtitlePet: 'Active Integrative Veterinary mode: fill in animal, tutor and focus data to contextualize listening and Tuning.',
      humanButton: 'Person (Human)',
      petButton: 'Animal (PET)',
      companyButton: 'Company / Business',
      petDataTitle: 'Pet Data',
      petNameLabel: 'Pet Name *',
      speciesLabel: 'Species *',
      breedLabel: 'Breed',
      petAgeLabel: 'Age',
      petAgeOptional: 'Age (optional)',
      environmentLabel: 'Home Environment',
      tutorDataTitle: 'Responsible Tutor Data',
      tutorNameLabel: 'Full Name of Tutor *',
      tutorPhoneLabel: 'WhatsApp / Tutor Contact',
      therapeuticFocusPlaceholder: 'Ex.: Neuroemotional Balance, Vitality and Professional Prosperity',
      therapeuticFocusPlaceholderPet: 'Ex.: Separation anxiety, skin allergy and joint vitality',
      prosperityNote: 'If focus includes prosperity, finances or career, the algorithm enables the Whirlwind with Prosperator archetype in Stage 2.',
      hasGuardianCheckbox: 'Has Legal Guardian / Curator (Elderly or Tutored Patients)',
      guardianTitle: 'Legal Guardian / Curator',
      guardianTitlePet: 'Tutor / Responsible Data',
      guardianTitleMinor: 'Legal Guardian (Under 18 Years Old)',
      minorBadge: 'Minor',
      guardianAuthorizedText: 'Consultation requested and authorized by legal guardian / tutor',
      block2Title: 'Active Listening & AI Copilot (In-Person Consultation)',
      block2Subtitle: 'Transcribe the consultation conversation using the name and focus above as context to fill in the detailed fields below.',
      startListening: 'Start Active Listening',
      pauseRecording: 'Pause Recording',
      resumeRecording: 'Resume Recording',
      stopAndExtract: 'Finalize & Extract Data for Anamnesis',
      transcribingAnalyzing: 'Transcribing and Analyzing (AI)...',
      recordingActiveBadge: '● RECORDING AUDIO',
      recordingPausedBadge: 'RECORDING PAUSED',
      audioCapturedBadge: 'AUDIO CAPTURED FOR REVIEW',
      recordingHintActive: 'Microphone active · capturing voice in real time',
      recordingHintPaused: 'Click "Resume Recording" to continue',
      recordingHintReview: 'Playback below to review or click reprocess',
      vuMeterLabel: 'Microphone Capture Level (VU Meter)',
      listeningRealtime: 'Continuous pt-BR recognition active',
      conferencePlayerTitle: 'Recorded Consultation Conference Player',
      reprocessAudio: 'Reprocess Audio with AI',
      transcriptLabel: 'Live Session Transcription (Editable or Manually Pasted)',
      transcriptActiveNote: 'Capturing speech in real time: ',
      transcriptPlaceholder: 'Speech transcription will appear here automatically as the patient reports symptoms and emotions, or you can paste/edit text directly...',
      hearingRealtime: 'Listening: ',
      aiInsightsTitle: 'AI Copilot Clinical Insights',
      applySuggestions: 'Apply Suggestions to Anamnesis Fields',
      suggestedFocus: 'Suggested Focus:',
      suggestedCentralIntention: 'Suggested Central Intention:',
      clinicalComplaintsSummary: 'Physical Clinical Complaints Summary:',
      psychosomaticMapping: 'Psychosomatic Mapping:',
      highlightedOrgansAndChakras: 'ANSAE Organs & Highlighted Chakras:',
      block3Title: 'Detailed Clinical History, Medications, Observations & LGPD Consent',
      block3TitlePet: 'Pet Clinical History, Medications, Observations & Consent',
      emotionalHistoryLabel: 'Emotional, Mental History and Recent Triggers',
      emotionalHistoryLabelPet: 'Behavior, Emotional Routine and Environment Changes',
      emotionalHistoryPlaceholder: 'Anxiety, grief, family/professional overload, recurring thought patterns, sleep quality...',
      emotionalHistoryPlaceholderPet: 'Fear of fireworks/thunder, restlessness, sadness, moving home, arrival of another animal or baby, attachment to tutor...',
      physicalSymptomsLabel: 'Physical Clinical Complaints and Body Signs',
      physicalSymptomsLabelPet: 'Physical Complaints, Skin/Coat and Observed Signs',
      physicalSymptomsPlaceholder: 'Fatigue, muscle/neck pain, digestive changes, low immunity, migraine...',
      physicalSymptomsPlaceholderPet: 'Itching, dermatitis, hair loss, digestive/renal sensitivity, joint pain, lack of appetite or prostration...',
      medicalTreatmentsLabel: 'Medical Follow-up / Medications in Use',
      medicalTreatmentsLabelPet: 'Veterinary Follow-up / Medications in Use',
      medicalTreatmentsPlaceholder: 'Describe clinical diagnoses, medical follow-ups or current medications...',
      medicalTreatmentsPlaceholderPet: 'Describe veterinary diagnoses, dewormers, therapeutic diet or current animal medications...',
      clinicalNotesLabel: 'Therapist Observations & Lifestyle',
      clinicalNotesPlaceholder: 'Initial perceptions during clinical interview, sleep, routine and habits...',
      clinicalNotesPlaceholderPet: 'Perceptions about the pet’s tuning with the tutor and house environment...',
      lgpdTitle: 'Science and Consent (LGPD) *',
      lgpdTitlePet: 'Veterinary Ethical Consent and Tutor LGPD *',
      registeredAt: 'Registered at ',
      lgpdText: 'Client aware that Therapeutic Radiesthesia acts as a complementary integrative vibrational support, not replacing medical/psychological diagnosis or treatment, and authorizes the confidential recording of their data.',
      lgpdTextPet: 'Responsible tutor aware that Veterinary Therapeutic Radiesthesia acts strictly as a complementary integrative vibrational support, not replacing veterinary consultation, diagnosis, exams or treatment, and authorizes the confidential data recording.',
      requiredFooterNote: 'Fields marked with * are required to format the Informational Testimony.',
      requiredFooterNotePet: 'Fill in the fields with * (Pet, Tutor, Focus) and confirm veterinary ethical consent to proceed.',
      saveAndProceed: 'Save Anamnesis & Proceed to Tuning',
      translateContent: '🌐 Translate Content',
    },
    sintonia: {
      title: 'Sensitive Tuning & ANSAE/RHEN Sheet',
      subtitle: 'Bioenergetic scan of 4 subtle bodies, 7 chakras, auric field, Bovis, Hawkins and 15 organic systems',
      bovisScale: 'Bovis Biometer (Vitality)',
      hawkinsScale: 'Hawkins Scale (Consciousness)',
      auricField: 'Auric Field & Shielding',
      stressLevel: 'Neural Stress Level',
      subtleInterferences: 'Active Subtle Interferences',
      chakras: 'Seven Main Chakras & Glands',
      systems: '15 ANSAE Physiological Systems',
      organs: '38 Analyzed Organs and Glands',
      lifeAreas: 'Life Areas (RHEN)',
      virtualBiometers: 'Virtual Biometers (32 Boards)',
      runEvaluation: 'Run Complete Evaluation & Anti-Catharsis',
      timelineTitle: 'Cycles Timeline & Longitudinal Tracking',
      newReevaluationBtn: '+ New Post-Treatment / Reevaluation',
      initialEvaluationBadge: '#1 Initial Evaluation',
      reevaluationBadge: 'Post-Treatment / Reevaluation',
      step02Header: 'CLINICAL STAGE 02 · COMPLETE ANSAE & RHEN SHEET',
      focusLabel: 'Focus:',
      open119BiometersBtn: 'Open 119 Virtual Biometers',
      showAllBlocksBtn: 'Show All Blocks',
      drawerModeBtn: 'Drawer Mode',
      editAnamnesisBtn: 'Edit Anamnesis',
      drawersBarTitle: 'Complete ANSAE & RHEN Sheet — Retractable Drawers (8 Blocks)',
      expandAllBtn: 'Expand All',
      collapseAllBtn: 'Collapse All',
      statusPending: 'Pending',
      statusAssessed: 'Assessed',
      statusRegistered: 'Registered',
      confirmBalancedBtn: 'Confirm Bodies in Balance (0%)',
      inBalanceStatus: '✓ In Balance',
      balancedReportText: 'Subtle bodies assessed in balance (0% imbalance / no affected chakras).',
      balancedHint: 'Indicate if subtle bodies are fully balanced (0%) or adjust individually below.',
      confirmChakrasBalancedBtn: '✓ Confirm Corresponding Chakras & Endocrine Glands in Balance (0%)',
      chakrasBalancedReportText: 'Corresponding Chakras & Endocrine Glands assessed in balance (0% imbalance).',
      chakrasBalancedHint: 'Indicate if corresponding chakras and endocrine glands are fully balanced (0%) or adjust individually below.',
      wellbeingTitle: 'Client Well-being Perception (0 to 10)',
      wellbeingDesc: 'Record how the client perceives their own physical, emotional and vital state to compose the Evolutionary Timeline in the record.',
      beforeCycleBtn: 'Before Cycle',
      postCycleBtn: 'Post-Cycle / Return',
      scaleDesc: '0 = Severe malaise · 10 = Full well-being',
      notAssessedStatus: 'Not assessed yet',
      saveAndAdvanceBtn: 'Save Tuning & Proceed to Radionic Board →',
      dockTitle: 'INTERACTIVE BIOMETERS DOCK · TUNING',
      activeLabel: 'Active:',
      readingAmpliation: 'Reading Magnification',
      fullMode: 'Full',
      half1Mode: 'Half 1',
      half2Mode: 'Half 2',
      maximize: 'Maximize Biometer',
      minimize: 'Minimize',
      block1Sub: 'INITIAL OPENING SWEEP (ROOT QUESTION)',
      block1Title: 'Where Do Problems Exist?',
      block2Sub: 'SPIRITUAL & PSYCHOEMOTIONAL DIMENSION',
      block2Title: 'Bovis Biometer, Hawkins, Stress, Polarity & Radionic Board',
      block3Sub: 'LIFE AREAS',
      block3Title: 'RHEN · 5 Vital Pillars',
      block4Sub: 'SUBTLE & ENERGETIC BODIES / EGREGORE, CASH, COMMERCIAL & GEOBIOLOGY',
      block4Title: '4 Corporate Dimensions & Governance',
      block5Sub: 'FORCE CENTERS (7 CHAKRAS) / STRATEGY, CASH, TEAM & GOVERNANCE',
      block5Title: '7 Operational Centers of the Company',
      block6Sub: 'AURIC BIOENERGETICS',
      block6Title: 'Auric Field & Color Therapy',
      block7Sub: 'SUBTLE INTERFERENCES',
      block7Title: 'Spiritual Sweep, Implants, Karma & Virtues',
      block8Sub: 'ANATOMY AND ENERGETIC PHYSIOLOGY',
      block8Title: '15 Organic Systems and 38 Organs / Glands (ANSAE)',
      badges: {
        fields: 'field(s)',
        alerts: 'alert(s)',
        colors: 'color(s)',
        domains: 'domain(s)',
        organsCount: 'organ(s)',
      },
      registerReadingInRecord: '✅ Register Reading in Record',
      consultedVirtualBiometers: 'Consulted Virtual Biometers',
      block2: {
        bovisTitle: 'Bovis Biometer',
        bovisAlert: 'Below 6,500 Å — Vulnerable field (Staged Mode will be activated)',
        bovisThreshold: '6,500 Å (Threshold)',
        bovisNormal: 'Above 6,500 Å — Balanced and vitalized field',
        hawkinsLabel: 'Hawkins / Agatha Scale (20–1000 Hz)',
        stressNote: 'Level ≥ 4 indicates sympathetic hyperactivity and triggers Anti-Catharsis containment.',
        polarityTitle: 'Yin / Yang Polarity (%)',
        yinLabel: '% Yin (Retraction)',
        yangLabel: '% Yang (Expansion)',
        radionicBoardLabel: 'Suggested Radionic Board (Pendulum)',
        stressTitle: 'Neural Stress Level & Overload (0–9)',
        canonicalLevel: 'Canonical Level:',
        zoneLabel: 'Zone:',
        platformLabel: 'Platform:',
      },
      block3: {
        familiar: 'Family',
        affective: 'Affective Relationship',
        professional: 'Professional',
        financial: 'Financial',
        lifeMission: 'Life Mission',
        terrible: 'Terrible',
        poor: 'Poor',
        good: 'Good',
        excellent: 'Excellent',
      },
      block4: {
        corpEgregore: 'Egregore & Purpose',
        corpCash: 'Financial Flow & Cash',
        corpCommercial: 'Commercial & Negotiations',
        corpGeobiology: 'Physical Environment & Geobiology',
        bodyPhysical: 'Physical Body',
        bodyEtheric: 'Etheric / Vital Body',
        bodyEmotional: 'Emotional / Astral Body',
        bodyMental: 'Mental Body',
        affectedChakras: 'Affected Chakras:',
      },
      block5: {
        stateHypo: 'Hypo',
        stateNormal: 'Normal',
        stateHyper: 'Hyper',
        stateNull: 'Null',
        affectsPhysical: 'Affects physical',
        systemSub: 'Endocrine & Subtle System',
        systemTitle: '7 Chakras & Corresponding Endocrine Glands',
        signaledInAnamnesis: 'Signaled in Anamnesis',
        corpCoronario: { name: 'Crown (Mission & Protection)', sanskrit: 'Mission', gland: 'Governance & Values' },
        corpFrontal: { name: 'Third Eye (Strategy & Innovation)', sanskrit: 'Strategy', gland: 'Future Vision & R&D' },
        corpLaringeo: { name: 'Throat (Marketing & Communication)', sanskrit: 'Communication', gland: 'Brand & Positioning' },
        corpCardiaco: { name: 'Heart (Team & Clients)', sanskrit: 'Culture', gland: 'Organizational Climate' },
        corpPlexo: { name: 'Solar Plexus (Management & Leadership)', sanskrit: 'Management', gland: 'Decision Making & Board' },
        corpSacro: { name: 'Sacral (Productivity & Partnerships)', sanskrit: 'Productivity', gland: 'Operational Flow & Contracts' },
        corpBasico: { name: 'Root (Cash & Structure)', sanskrit: 'Structure', gland: 'Financial Health / Cash & Real Estate' },
        humCoronario: { name: 'Crown', sanskrit: 'Sahasrara', gland: 'Pineal' },
        humFrontal: { name: 'Third Eye', sanskrit: 'Ajna', gland: 'Pituitary' },
        humLaringeo: { name: 'Throat', sanskrit: 'Vishuddha', gland: 'Thyroid' },
        humCardiaco: { name: 'Heart', sanskrit: 'Anahata', gland: 'Thymus' },
        humPlexo: { name: 'Solar Plexus', sanskrit: 'Manipura', gland: 'Pancreas / Adrenals' },
        humSacro: { name: 'Sacral', sanskrit: 'Svadhisthana', gland: 'Gonads' },
        humBasico: { name: 'Root', sanskrit: 'Muladhara', gland: 'Adrenals' },
      },
      block6: {
        auraProtection: 'Aura Protection',
        open0: 'Open 0%',
        medium50: 'Medium 50%',
        closed100: 'Closed 100%',
        auraSize: 'Auric Field Size',
        shrunken: 'Shrunken',
        regular: 'Regular',
        expanded: 'Expanded',
        crossReading: 'CROSS READING: AURA COLORS × CORRESPONDING CHAKRAS',
        missingColors: 'Missing:',
        excessColors: 'In Excess:',
        missingColorsLabel: 'Missing:',
        excessColorsLabel: 'In Excess:',
        missingColorsTitle: 'Missing Colors (min. 3)',
        excessColorsTitle: 'Excess Colors (min. 3)',
        noMissingColors: '✓ No missing colors',
        noExcessColors: '✓ No excess colors',
        hideExtraColors: '− Hide Extra Shades',
        showExtraColors: '+ Extra Shades (Pink, Gold, White, Gray, Brown, Black)',
        noneMissingBadge: '✓ Full',
        noneExcessBadge: '✓ Full',
      },
      block7: {
        spiritualDisturbancesTitle: 'Spiritual Disturbances & Subtle Interferences',
        implantsTitle: 'Detected Implants',
        karmicTitle: 'Karmic Commitments',
        virtuesTitle: 'VIRTUES & ASPECTS TO ENHANCE',
        activeVirtuesSubtitle: 'Client Active Virtues (Strengths to Use in Your Favor)',
        anchorVirtuesSubtitle: 'Virtues & Aspects to Improve (Session Anchoring)',
        customPlaceholder: 'Add another spiritual disturbance...',
        customImplantPlaceholder: 'Other implant...',
        customKarmicPlaceholder: 'Other karmic record...',
        customActiveVirtuePlaceholder: 'Other client active virtue...',
        customAnchorVirtuePlaceholder: 'Other virtue or aspect to improve...',
        addBtn: '+ Add',
      },
      block8: {
        instructionNote: 'Enter the % Imbalance and Health Energy in Ångströms (0 to 18,000 Å, step 500). Values < 6,500 Å automatically trigger the Anti-Catharsis Protocol.',
        systemsTabAll: 'All 15 Systems (38)',
        tableSystem: 'System / Organ',
        tableEnergy: 'Energy (Å)',
        tableStatus: 'Status / Tone',
        tableActions: 'Actions',
        fillHealthyDefaults: 'Fill Healthy Standard (9,500 Å)',
        bovisIndicatorLabel: 'Bovis Indicator (Å):',
        criticalAlert: '< 6.500 Å · Critical Alert',
        minThreshold: '6.500 Å · Minimum Threshold',
        balance: '≥ 7.000 Å · Balance',
        blockASystems: 'Block A · 15 Organic Systems (ANSAE Systemic Assessment)',
        blockASub: 'Direct record of % Imbalance and Health Energy (Å)',
        blockBOrgans: 'Block B · 38 Organs and Glands (ANSAE Anatomical Detail)',
        blockBSub: 'Energy (Å) next to % Imbalance',
        timeLabel: 'Time',
        unitLabel: 'Unit',
        hoursUnit: 'hours',
        daysUnit: 'days',
        monthsUnit: 'months',
        imbalancePercentHeader: '% Imbalance',
        energyHeader: 'Energy (Å)',
        organsSystemsAttention: '{organsCount} organ(s) · {systemsCount} system(s) in attention',
        signaledAnamnesis: 'Signaled in Anamnesis',
        subjectiveNoteLabel: 'Brief subjective client report (optional)',
        subjectiveNotePlaceholder: 'Ex.: Slept better after clearing, chest pressure reduction, more energy...',
      },
    },
    mesa: {
      title: 'Radionic Board & Harmonic Resonance',
      addChartPanel: '+ Add Therapist Pendulated Chart',
      sacredGeometryArch: 'Sacred Geometry Architecture',
      antiCatharsisAlert: 'Anti-Catharsis Protocol (Safe Scaling)',
      unifiedPanel: 'Calibrated Testimonies & Activation Quantum Commands Panel',
      testemunho: 'Informational Testimony',
      quantumCommand: 'Activation Quantum Command',
      activeTimer: 'Active Board Timer',
      withdrawChart: 'Register Withdrawal',
      solfeggioFreq: 'Solfeggio & Schumann Frequency Generator',
      therapeuticKits: 'Ready Therapeutic Kits (1 Click)',
      applyKit: 'Apply Kit on Board',
      saveKit: '+ Save Current Protocol as Kit',
      printBench: '🖨️ Print Testimonies & Commands (Physical Board)',
      vibrationalResonators: 'Vibrational Resonators (Hz) & Chromotherapy',
      grabovoiCodes: 'Pendulated Grabovoi Number Sequences',
      sumKitToBoard: '+ Add Kit to Board',
      sumSelectedKits: '✨ Add Selected Kits to Board',
      stage2ActivatedBackToRooms: '✓ Stage 2 Activated — Return to Active Rooms',
    },
    documentos: {
      title: 'Maestro Document Central v2.0',
      therapistReport: 'Technical Report (Therapist)',
      patientGuide: 'Guidance Guide (Client / Tutor)',
      downloadDocx: 'Download .DOCX (Editable)',
      downloadPdf: 'Download Official .PDF',
      shareWhatsapp: 'Share Summary on WhatsApp',
      outputLanguage: 'Patient / Tutor Guide Language',
      ethicalDisclaimer: 'Integrative Ethical Disclaimer: Therapeutic Radiesthesia (ANSAE/RHEN), Harmonic Resonance and the vibrational practices described herein act strictly as complementary integrative support, not replacing conventional medical and psychological consultations, diagnostics, exams, or treatments. Handled under therapeutic confidentiality according to GDPR/LGPD.',
    },
    manual: {
      title: 'User Manual & Living Reference Guide',
      chapter1: 'Complete Clinical Flow',
      chapter2: 'Biometers Guide',
      chapter3: 'Charts & Therapeutic Kits',
      chapter4: 'Best Practices & Maestro Standard',
      chapter5: 'News & Changelog',
      chapter6: 'Maestro Glossary (A–Z)',
    },
    systemsMap: {
      'SC': '[CS] Cardiovascular System',
      'SD': '[DS] Digestive System',
      'SEnd': '[EndS] Endocrine System',
      'SExc': '[ExcS] Excretory System',
      'SI': '[IS] Immune System',
      'SL': '[LS] Lymphatic System',
      'SNC': '[CNS] Central Nervous System',
      'SNP': '[PNS] Peripheral Nervous System',
      'SRep': '[RepS] Reproductive System',
      'SResp': '[RespS] Respiratory System',
      'SS': '[SensS] Sensory System',
      'SU': '[US] Urinary System',
      'SEsq': '[SkelS] Skeletal System',
      'SM': '[MS] Muscular System',
      'ST': '[IntS] Integumentary System',
    },
    pyramidMap: {
      'nenhum': 'None (Plate / Crystal Only)',
      'queops': 'Cheops Pyramid (Anchoring & Cosmic Condensation)',
      'cristal': 'Crystal Pyramid (Frequency Amplification & Clarity)',
      'cobre': 'Copper Pyramid (Conductivity & Physical Materialization)',
    },
  },
  es: {
    nav: {
      dashboard: 'Salas Activas',
      cadastro: 'Registro',
      anamnese: 'Anamnesis',
      sintonia: 'Sintonía',
      mesa: 'Mesa Radiónica',
      graficos: 'Gráficos Radiónicos',
      documentos: 'Documentos',
      manual: 'Manual y Glosario',
    },
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      edit: 'Editar',
      loading: 'Cargando...',
      success: '¡Éxito!',
      error: 'Error',
      actions: 'Acciones',
      patient: 'Paciente',
      interagent: 'Interagente',
      tutor: 'Tutor / Representante Legal',
      birthDate: 'Fecha de Nacimiento',
      phone: 'Teléfono / WhatsApp',
      focus: 'Enfoque Terapéutico',
      stage1: 'Etapa 1 (Asepsia y Blindaje)',
      stage2: 'Etapa 2 (Regeneración y Vitalidad)',
      singleStage: 'Etapa Única (Armonización Directa)',
      restInterval: 'Intervalo de Reposo (12h)',
      pendulatedChart: 'Gráfico Pendulado por el Terapeuta',
      crystalPotentializer: 'Cristal Potenciador',
      pyramidalAmplifier: 'Amplificador y Anclaje Piramidal',
      quantumEmitter: 'Emisor Cuántico Activo',
      benchPrint: 'Imprimir Testimonios y Comandos (Mesa Física)',
      activeEmissions: 'Emisiones Activas',
      pendingTransition: 'Transición Pendiente',
      plans: '💎 Planes',
      autoSaved: '☁️ Guardado automáticamente',
      loadSavedPatientBtn: '📂 Cargar Paciente Guardado...',
      resumeInterruptedConsultation: '🔄 Retomar Consulta Interrumpida',
      stageAnamnesis: 'Anamnesis',
      stageSensitivity: 'Sintonía',
      stageTable: 'Mesa Radiónica',
      help: 'Ayuda',
    },
    dashboard: {
      title: 'Maestro Cuántico · Sistema Integrado',
      subtitle: 'Radiestesia, Radiónica y Resonancia Armónica',
      activeSessions: 'Sesiones y Salas Activas',
      newSession: '+ Nueva Sesión / Consulta',
      recentPatients: 'Interagentes Recientes',
      searchPatient: 'Buscar interagente por nombre o teléfono...',
      emptyPatients: 'Ningún interagente registrado en este momento.',
      resumeTreatment: 'Retomar Tratamiento en Mesa',
      reevaluate: 'Nueva Reevaluación (Post-Tratamiento)',
      viewDocs: 'Ver Documentos',
      centralRoomsTitle: 'Central de Salas Cuánticas Activas',
      historyRecordsTitle: 'Historial Clínico y Expedientes Completados',
      centralRoomsSubtitle: 'Monitoreo continuo de ondas escalares en resonancia, cronómetro clínico en tiempo real y alertas automáticas para ventanas de transición del Protocolo Anti-Catarsis.',
      historyRecordsSubtitle: 'Registro maestro de pacientes, historial comparativo Antes × Después (ANSAE + RHEN), reevaluaciones post-tratamiento y respaldo completo en JSON.',
      restoreDemoCases: 'Restaurar Casos Demo',
      newQuantumAttendance: '+ Nueva Consulta Cuántica',
      activeRoomsTab: 'Salas Activas',
      historyTab: 'Expedientes e Historial Completado',
      continuousEmissionRooms: 'Salas en Emisión Continua',
      localPersistenceActive: 'Persistencia local activa · Sincronia 24h',
      transitionWindow: 'En Ventana de Transición',
      readyForPauseOrStage2: 'Listos para pausa de 12h o Etapa 2',
      regenerationVitality: 'En Regeneración y Vitalidad',
      stage2OrDirectHarmonization: 'Etapa 2 o Armonización Directa',
      plateMonitorTitle: 'Monitor de Placas y Emisiones Activas',
      plateMonitorDesc: 'Control en tiempo real de los plazos de exposición sobre los gráficos radiónicos, con semáforo de saturación y registro de retirada en expediente.',
      emitting: 'En emisión',
      warningNotice: 'Aviso previo',
      expired: 'Vencida(s)',
      noActivePlates: 'Ninguna placa radiónica con cronómetro activo en este momento.',
      openQuantumTableInstruction: 'Abra la Mesa Cuántica de cualquier consulente y haga clic en "Activar Temporizador en Mesa" en el gráfico deseado para monitorear la cuenta regresiva y alertas de retirada aquí.',
      deadline: 'Plazo',
      expectedWithdrawal: 'Retirada prevista',
      elapsed: 'transcurrido',
      registerWithdrawalAndComplete: 'Registrar Retirada y Concluir',
      extendDeadline: 'Prorrogar Plazo',
      openBoard: 'Abrir Mesa →',
      extendPlateExposure: 'Prorrogar exposición de la placa',
      applyExtension: 'Aplicar Prórroga',
      allFilter: 'Todas',
      transitionAlertFilter: 'Alerta de Transición',
      regenerationFilter: 'Regeneración',
      noRoomsFound: 'Ninguna Sala Cuántica encontrada con este filtro.',
      startNewOrChangeFilter: 'Inicie una nueva consulta o cambie el filtro para ver todas las salas.',
      resonanceTime: 'Tiempo en Resonancia',
      stageProgress: 'Progreso de la Etapa',
      activeGeometries: 'Geometrías activas',
      physiologicalRest: 'Reposo fisiológico (sin emisión activa)',
      medicinesInParallel: 'Medicamento(s) Energético(s) en transmisión paralela',
      openBoardBtn: 'Abrir Mesa',
      documentsBtn: 'Documentos',
      diaryAndDreamsBtn: 'Diario y Sueños (IA)',
      searchPatientPlaceholder: 'Buscar paciente por nombre o teléfono...',
      exportBackupJson: 'Exportar Respaldo (.json)',
      importBackupJson: 'Importar Respaldo (.json)',
      noRecordsFound: 'Ningún expediente encontrado para esta búsqueda.',
      masterRecord: 'Expediente Maestro',
      noPhone: 'Sin teléfono',
      sessionsCountLabel: 'sesión(es)',
      reevaluatePost: 'Reevaluar (Post-Tratamiento)',
      startNewConsultation: 'Iniciar Nueva Consulta',
      comparativeEvolution: 'Comparativo Evolutivo: Antes',
      before: 'Antes',
      after: 'Después',
      bovisBiometer: 'Biómetro Bovis',
      hawkinsAgatha: 'Hawkins / Ágatha',
      auricProtection: 'Protección Áurica',
      neuralStress: 'Estrés Neural (0–9)',
      clientPerception: 'Percepción Consulente',
      level: 'nivel',
      points: 'pts',
      noComparison: 'Sin comparativo',
      evolutionaryTimeline: 'Línea de Tiempo de Consultas y Ciclos',
      completed: 'Completado',
      inProgress: 'En curso',
      confirmActivation: '▶️ Confirmar Activación en Sala Activa',
      moveToDraft: '⏸️ Mover a Borrador',
      inPreparation: 'En Preparación (Borradores)',
      draftBannerMessage: 'Esta consulta está en modo Borrador (En Preparación) y aún no ha iniciado el temporizador en la Sala Activa.',
      evaluationDraftBanner: '⚠️ En evaluación (Borrador) — Esperando activación manual del terapeuta.',
      goToActivation: 'Ir a activación ↓',
      conclusionCardTitle: 'Completar Evaluación y Activar Resonancia',
      conclusionCardSubtitle: '"Después de pendular todos los gráficos y complementar con los biómetros del Dock, active el tratamiento en la Sala Cuántica."',
      activateInQuantumRoom: '▶️ Activar en Sala Cuántica (Iniciar Resonancia)',
      copilotTitle: 'Copiloto IA & Deliberación Clínica (Pré-Activación)',
      copilotSubtitle: 'Chat de supervisión clínica y refinamiento vibracional con IA tras la radiestesia.',
      copilotPlaceholder: 'Escribe tu observación de radiestesia o habla por el micrófono (ej.: Pensé en ajustar la protección áurica...)',
      sendToCopilot: 'Enviar al Copiloto',
      incorporateSuggestion: '+ Incorporar sugerencia a las notas del protocolo',
      protocolNotesTitle: 'Notas y Ajustes Clínicos del Protocolo',
      listening: 'Escuchando... Habla tu observación para el Copiloto.',
      registerReassessment: '📊 Registrar Reevaluación',
      postTreatmentEvaluation: '🏁 Evaluación Post-Tratamiento',
      evolutionTimeline: 'Evolución e Historial de Evaluaciones',
      saveAssessment: 'Guardar Evaluación Evolutiva',
      saveAndCompleteTreatment: 'Guardar y Concluir Tratamiento',
      report: 'Relato',
      withdrawnPlates: 'Placas retiradas / concluidas',
      withdrawnOn: 'retirada en',
      resumeTreatmentBtn: 'Retomar Tratamiento',
      openDocumentsBtn: 'Abrir Documentos',
      stage1Title: 'Etapa 1: Asepsia y Blindaje',
      restIntervalTitle: 'Intervalo Fisiológico de Reposo',
      stage2Title: 'Etapa 2: Regeneración Celular y Alta Vitalidad',
      singleStageTitle: 'Etapa Única: Armonización Directa y Vitalidad',
      completedTitle: 'Ciclo Terapéutico Completado',
      start12hRest: 'Iniciar Intervalo 12h',
      activateStage2: 'Activar Etapa 2',
      completeCycle: 'Concluir Ciclo',
      clinicalWindowAlertPrefix: 'Alerta de Ventana Clínica: ',
      cycle72hCompleted: 'Ciclo de 72h completado — Iniciar pausa obligatoria de 12h antes de la Etapa 2.',
      transitionWindowReached: 'Ventana de transición alcanzada (≥ 48h de asepsia) — Listo para Intervalo de 12h y Etapa 2.',
      pause12hCompleted: 'Pausa de 12h completada — Campo apto para activación de la Etapa 2.',
      cycle10DaysCompleted: 'Ciclo de 10 días completado — Realizar nueva medición de Bovis.',
      directCycle10DaysCompleted: 'Ciclo directo de 10 días completado.',
      dob: 'Nac.',
      protocolModeLabel: 'Modo de Protocolo',
      continuousMode: 'Simultáneo / Continuo',
      stagedMode: 'Por Etapas (Anti-Catarsis)',
      totalDaysLabel: 'Duración Total (días)',
      stage1HoursLabel: 'Etapa 1 (horas)',
      pauseHoursLabel: 'Pausa (horas)',
      stage2DaysLabel: 'Etapa 2 (días)',
      continuousBadge: 'Protocolo Continuo',
      antiCatharsisRecommended: 'Protocolo Anti-Catarsis Recomendado — Modo Escalonado en 2 Etapas',
      processAntiCatharsis: 'Activar Protocolo Anti-Catarsis',
      antiCatharsisActivatedBtn: 'Protocolo Anti-Catarsis Activado',
      activeBadge: 'Activo',
      therapistPendulatedListTitle: 'Lista de Gráficos Pendulados por el Terapeuta',
      concludePendulumSelectionBtn: '✓ Concluir Selección en el Péndulo & Ver Sugerencias Estratégicas',
      concludePendulumSelectionDone: '✓ Completado: Selección en el Péndulo & Ver Sugerencias Estratégicas',
      concludeAndRequestAI: '✓ Concluir Selección en Péndulo y Solicitar Sugerencias de IA',
      concludeAndRequestAICompleted: '✓ Completado: Selección en Péndulo y Solicitar Sugerencias de IA',
      acceptChart: 'Aceptar / Añadir a la Mesa',
      ignoreChart: 'Ignorar',
      strategicSuggestionsTitle: 'Sugerencias Estratégicas del Motor (Bajo Demanda)',
      strategicSuggestionsSubtitle: 'Generadas considerando los gráficos pendulados, el momento de la consulta y las notas del Copiloto IA.',
      entrelacamentoTooltip: 'Representa el momento de cierre de la preparación: después de posicionar el testigo en la mesa física y verificar las geometrías seleccionadas, el terapeuta formaliza el inicio del seguimiento para registro en el panel.',
      ancorarTooltip: 'Lenguaje simbólico de la radiónica para el momento en que el terapeuta concluye la intención verbal en la bancada. En el sistema digital, hacer clic en este botón registra la hora de inicio, activa el cronógrafo de la sala en el Dashboard y organiza el seguimiento del ciclo (no hay emisión física por el servidor).',
    },
    topnav: {
      manualAndGuide: 'Manual y Guía',
      myClinic: 'Mi Clínica',
      backupSync: 'Backup / Sinc.',
      newConsultation: '+ Nueva Consulta',
      activeEmissions: 'Emisiones Activas',
      pendingTransition: 'Transición',
      exportBackup: 'Exportar Copia de Seguridad (.json)',
      restoreBackup: 'Restaurar Respaldo (.json)',
      mergeRecords: 'Fusionar registros',
      replaceAll: 'Reemplazar todo',
      restoringData: 'Restaurando datos...',
      backupTitle: 'Respaldo Multi-dispositivo',
      backupDesc: 'Empaqueta pacientes, sesiones, perfil de la clínica, biómetros personalizados, ediciones de sectores y gráficos en un solo archivo .json.',
      importMode: 'Modo de importación',
      mergeDesc: 'Preserva tus consultas actuales e incorpora novedades del archivo recibido.',
      replaceDesc: 'Sustituye los datos de este aparato exactamente por el contenido del respaldo.',
    },
    anamnese: {
      title: 'Formulario de Registro de Pacientes / Interagentes y Anamnesis',
      subtitle: 'Identificación completa con soporte de Tutor / Representante Legal para menores de 18 años y Mascotas (Salud Animal)',
      interagentType: 'Tipo de Interagente',
      human: 'Humano',
      pet: 'Mascota / Salud Animal',
      fullName: 'Nombre Completo del Interagente / Paciente',
      birthDate: 'Fecha de Nacimiento',
      phone: 'Teléfono / WhatsApp Principal',
      petSpecies: 'Especie de la Mascota',
      petBreed: 'Raza / Variante',
      petAge: 'Edad Actual de la Mascota',
      petEnvironment: 'Entorno / Espacio de Convivencia',
      tutorName: 'Nombre del Tutor Responsable',
      hasGuardian: 'Posee Tutor / Representante Legal / Curador',
      guardianName: 'Nombre Completo del Tutor / Representante Legal',
      guardianRelationship: 'Vínculo / Parentesco',
      guardianPhone: 'Teléfono / WhatsApp del Responsable',
      guardianAuthorized: 'Tratamiento autorizado por el tutor / representante legal',
      relationships: {
        mae: 'Madre',
        pai: 'Padre',
        avó: 'Abuela / Abuelo',
        tutor: 'Tutor de la Mascota',
        legal: 'Representante Legal',
      },
      speciesList: ['Perro', 'Gato', 'Ave', 'Equino', 'Felino', 'Otro'],
      therapeuticFocus: 'Enfoque Terapéutico Principal',
      emotionalHistory: 'Historial Emocional / Psicoemocional',
      physicalSymptoms: 'Síntomas Físicos Reportados',
      medicalTreatments: 'Tratamientos Médicos / Veterinarios en Curso',
      clinicalNotes: 'Notas Clínicas Adicionales',
      aiCopilot: 'Copilot IA: Sintetizar desde la Escucha Activa',
      saveAnamnesis: 'Guardar Registro e Iniciar Sintonía',
      etapa01: 'Etapa Clínica 01 · Anamnesis, Escucha Activa y Copiloto IA',
      profileLocked: '🔒 Perfil vinculado al registro guardado',
      sectionTitle: 'Anamnesis e Intención Central',
      sectionSubtitle: 'Active la escucha activa por voz en tiempo real o complete manualmente el testimonio informacional para calibrar la lectura radiónica.',
      loadSavedPatient: 'Cargar paciente guardado...',
      clearForm: 'Limpiar Ficha',
      block1Title: 'Identificación y Enfoque de la Consulta',
      block1TitlePet: 'Identificación, Datos de la Mascota/Tutor y Enfoque de la Consulta',
      block1Subtitle: 'Complete primero la identificación y la queja principal — el Copiloto IA usará estos datos como contexto de la consulta.',
      block1SubtitlePet: 'Modo Veterinario Integrativo activo: complete los datos del animal, tutor y enfoque para contextualizar la escucha y la Sintonía.',
      humanButton: 'Persona (Humano)',
      petButton: 'Animal (Mascota)',
      companyButton: 'Empresa / Negocio',
      petDataTitle: 'Datos de la Mascota',
      petNameLabel: 'Nombre de la Mascota *',
      speciesLabel: 'Especie *',
      breedLabel: 'Raza',
      petAgeLabel: 'Edad',
      petAgeOptional: 'Edad (opcional)',
      environmentLabel: 'Entorno Doméstico',
      tutorDataTitle: 'Datos del Tutor Responsable',
      tutorNameLabel: 'Nombre Completo del Tutor *',
      tutorPhoneLabel: 'WhatsApp / Contacto del Tutor',
      therapeuticFocusPlaceholder: 'Ej.: Equilibrio Neuroemocional, Vitalidad y Prosperidad Profesional',
      therapeuticFocusPlaceholderPet: 'Ej.: Ansiedad por separación, alergia en la piel y vitalidad articular',
      prosperityNote: 'Si el enfoque incluye prosperidad, finanzas o carrera, el algoritmo habilita el arquetipo Torbellino con Prosperador en la Etapa 2.',
      hasGuardianCheckbox: 'Posee Representante Legal / Curador (Anteriores o Pacientes Tutelados)',
      guardianTitle: 'Representante Legal / Curador',
      guardianTitlePet: 'Datos del Tutor / Responsable',
      guardianTitleMinor: 'Representante Legal (Menor de 18 Años)',
      minorBadge: 'Menor de Edad',
      guardianAuthorizedText: 'Consulta solicitada y autorizada por el representante legal / tutor',
      block2Title: 'Escucha Activa y Copiloto IA (Consulta Presencial)',
      block2Subtitle: 'Transcriba la conversación de la consulta usando el nombre y enfoque anteriores como contexto para completar los campos detallados a continuación.',
      startListening: 'Iniciar Escucha Activa',
      pauseRecording: 'Pausar Grabación',
      resumeRecording: 'Reanudar Grabación',
      stopAndExtract: 'Finalizar y Extraer Datos para Anamnesis',
      transcribingAnalyzing: 'Transcribiendo y Analizando (IA)...',
      recordingActiveBadge: '● GRABANDO AUDIO',
      recordingPausedBadge: 'GRABACIÓN PAUSADA',
      audioCapturedBadge: 'AUDIO CAPTURED FOR REVIEW',
      recordingHintActive: 'Micrófono activo · captando voz en tiempo real',
      recordingHintPaused: 'Haga clic en "Reanudar Grabación" para continuar',
      recordingHintReview: 'Reproduzca abajo para revisar o haga clic en reprocesar',
      vuMeterLabel: 'Nivel de Captación del Micrófono (VU Meter)',
      listeningRealtime: 'Reconocimiento continuo pt-BR activo',
      conferencePlayerTitle: 'Reproductor de Conferencia de Consulta Grabada',
      reprocessAudio: 'Reprocesar Audio con IA',
      transcriptLabel: 'Transcripción en Vivo de la Sesión (Editable o Pegada Manualmente)',
      transcriptActiveNote: 'Capturando voz en tiempo real: ',
      transcriptPlaceholder: 'La transcripción de voz aparecerá aquí automáticamente a medida que el paciente relata sus síntomas y emociones, o puede pegar/editar el texto directamente...',
      hearingRealtime: 'Escuchando: ',
      aiInsightsTitle: 'Perspectivas Clínicas del Copiloto IA',
      applySuggestions: 'Aplicar Sugerencias a los Campos de Anamnesis',
      suggestedFocus: 'Enfoque Sugerido:',
      suggestedCentralIntention: 'Intención Central Sugerida:',
      clinicalComplaintsSummary: 'Resumen de Quejas Clínicas Físicas:',
      psychosomaticMapping: 'Mapeo Psicosomático:',
      highlightedOrgansAndChakras: 'Órganos ANSAE y Chakras Destacados:',
      block3Title: 'Historial Clínico Detalhado, Medicamentos, Observaciones y Consentimiento LGPD',
      block3TitlePet: 'Historial Clínico de la Mascota, Medicamentos, Observaciones y Consentimiento',
      emotionalHistoryLabel: 'Historial Emocional, Mental y Desencadenantes Recientes',
      emotionalHistoryLabelPet: 'Comportamiento, Rutina Emocional y Cambios en el Entorno',
      emotionalHistoryPlaceholder: 'Ansiedad, duelo, sobrecarga familiar/profesional, patrones de pensamiento recurrentes, calidad del sueño...',
      emotionalHistoryPlaceholderPet: 'Miedo a fuegos/truenos, agitación, tristeza, mudanza, llegada de otro animal o bebé, apego al tutor...',
      physicalSymptomsLabel: 'Quejas Clínicas Físicas y Signos Corporales',
      physicalSymptomsLabelPet: 'Quejas Físicas, Piel/Pelo y Signos Observados',
      physicalSymptomsPlaceholder: 'Fatiga, dolores musculares/cervicales, alteraciones digestivas, baja inmunidad, migraña...',
      physicalSymptomsPlaceholderPet: 'Picazón, dermatitis, caída de pelo, sensibilidad digestiva/renal, dolor articular, falta de apetito o postración...',
      medicalTreatmentsLabel: 'Seguimiento Médico / Medicamentos en Uso',
      medicalTreatmentsLabelPet: 'Seguimiento Veterinario / Medicamentos en Uso',
      medicalTreatmentsPlaceholder: 'Describa diagnósticos clínicos, seguimientos médicos o medicamentos actuales...',
      medicalTreatmentsPlaceholderPet: 'Describa diagnósticos veterinarios, antiparasitarios, dieta terapéutica o medicamentos actuales del animal...',
      clinicalNotesLabel: 'Observaciones del Terapeuta y Estilo de Vida',
      clinicalNotesPlaceholder: 'Percepciones iniciales durante la entrevista clínica, sueño, rutina y hábitos...',
      clinicalNotesPlaceholderPet: 'Percepciones sobre la sintonía de la mascota con el tutor y entorno de la casa...',
      lgpdTitle: 'Ciencia y Consentimiento (LGPD) *',
      lgpdTitlePet: 'Consentimiento Ético Veterinario y LGPD del Tutor *',
      registeredAt: 'Registrado el ',
      lgpdText: 'Consultante consciente de que la Radiestesia Terapêutica actúa como soporte vibracional integrativo complementario, sin sustituir diagnóstico o tratamiento médico/psicológico, y autoriza el registro confidencial de sus datos.',
      lgpdTextPet: 'Tutor responsable consciente de que la Radiestesia Terapêutica Veterinaria actúa estrictamente como soporte vibracional integrativo complementario, sin sustituir consulta, diagnóstico, exámenes o tratamiento del médico veterinario, y autoriza el registro confidencial de los datos.',
      requiredFooterNote: 'Los campos con * son obligatorios para formatear el Testimonio Informacional.',
      requiredFooterNotePet: 'Complete los campos con * (Mascota, Tutor, Enfoque) y confirme el consentimiento ético veterinario para avanzar.',
      saveAndProceed: 'Guardar Anamnesis y Avanzar a Sintonía',
      translateContent: '🌐 Traducir Contenido',
    },
    sintonia: {
      title: 'Sintonía Sensitiva y Ficha ANSAE/RHEN',
      subtitle: 'Escaneo bioenergético de los 4 cuerpos sutiles, 7 chakras, campo áurico, Bovis, Hawkins y 15 sistemas orgánicos',
      bovisScale: 'Biómetro de Bovis (Vitalidad)',
      hawkinsScale: 'Escala de Hawkins (Consciencia)',
      auricField: 'Campo Áurico y Blindaje',
      stressLevel: 'Nivel de Estrés Neural',
      subtleInterferences: 'Interferencias Sutiles Activas',
      chakras: 'Siete Chakras Principales y Glándulas',
      systems: '15 Sistemas Fisiológicos ANSAE',
      organs: '38 Órganos y Glándulas Analizados',
      lifeAreas: 'Áreas de la Vida (RHEN)',
      virtualBiometers: 'Biómetros Virtuales (32 Planchas)',
      runEvaluation: 'Ejecutar Evaluación Completa y Anti-Catarsis',
      timelineTitle: 'Línea de Tiempo de Ciclos y Seguimiento Longitudinal',
      newReevaluationBtn: '+ Nuevo Pos-Tratamiento / Reevaluación',
      initialEvaluationBadge: '#1 Evaluación Inicial',
      reevaluationBadge: 'Pos-Tratamiento / Reevaluación',
      step02Header: 'ETAPA CLÍNICA 02 · FICHA COMPLETA ANSAE Y RHEN',
      focusLabel: 'Enfoque:',
      open119BiometersBtn: 'Abrir 119 Biómetros Virtuales',
      showAllBlocksBtn: 'Mostrar Todos los Bloques',
      drawerModeBtn: 'Modo Gavetas',
      editAnamnesisBtn: 'Editar Anamnese',
      drawersBarTitle: 'Ficha Completa ANSAE y RHEN — Gavetas Retráctiles (8 Bloques)',
      expandAllBtn: 'Expandir Todo',
      collapseAllBtn: 'Contraer Todo',
      statusPending: 'Pendiente',
      statusAssessed: 'Evaluado',
      statusRegistered: 'Registrado',
      confirmBalancedBtn: 'Confirmar Cuerpos en Equilibrio (0%)',
      inBalanceStatus: '✓ En Equilibrio',
      balancedReportText: 'Cuerpos sutiles evaluados en equilibrio (0% de desequilibrio / sin chakras afectados).',
      balancedHint: 'Indique si los cuerpos sutiles están plenamente equilibrados (0%) o ajústelos individualmente.',
      confirmChakrasBalancedBtn: '✓ Confirmar Chakras y Glándulas Endocrinas Correspondientes en Equilibrio (0%)',
      chakrasBalancedReportText: 'Chakras y Glándulas Endocrinas Correspondientes evaluados en equilibrio (0% de desequilibrio).',
      chakrasBalancedHint: 'Indique si los chakras y glándulas endocrinas correspondientes se encuentran plenamente equilibrados (0%) o ajuste individualmente abajo.',
      wellbeingTitle: 'Percepción de Bienestar del Consulente (0 a 10)',
      wellbeingDesc: 'Registre cómo el consulente percibe su propio estado físico, emocional y vital para componer la Línea de Tiempo Evolutiva en el historial.',
      beforeCycleBtn: 'Antes del Ciclo',
      postCycleBtn: 'Post-Ciclo / Retorno',
      scaleDesc: '0 = Malestar intenso · 10 = Bienestar pleno',
      notAssessedStatus: 'Aún no evaluada',
      saveAndAdvanceBtn: 'Guardar Sintonía y Avanzar a Mesa Radiónica →',
      dockTitle: 'DOCK DE BIÓMETROS INTERACTIVO · SINTONÍA',
      activeLabel: 'Activo:',
      readingAmpliation: 'Amplificación de Lectura',
      fullMode: 'Entero',
      half1Mode: 'Mitad 1',
      half2Mode: 'Mitad 2',
      maximize: 'Maximizar Biómetro',
      minimize: 'Minimizar',
      block1Sub: 'BARRIDA INICIAL DE APERTURA (PREGUNTA RAÍZ)',
      block1Title: '¿Dónde Existen Problemas?',
      block2Sub: 'DIMENSIÓN ESPIRITUAL Y PSICOEMOCIONAL',
      block2Title: 'Biómetro de Bovis, Hawkins, Estrés, Polaridad y Mesa Radiónica',
      block3Sub: 'ÁREAS DE LA VIDA',
      block3Title: 'RHEN · 5 Pilares Vitales',
      block4Sub: 'CUERPOS SUTILES Y ENERGÉTICOS / EGREGORA, CAJA, COMERCIAL Y GEOBIOLOGÍA',
      block4Title: '4 Dimensiones Corporativas y Gobernanza',
      block5Sub: 'CENTROS DE FUERZA (7 CHAKRAS) / ESTRATEGIA, CAJA, EQUIPO Y GOBERNANZA',
      block5Title: '7 Centros Operacionales de la Empresa',
      block6Sub: 'BIOENERGÉTICA ÁURICA',
      block6Title: 'Campo Áurico y Cromoterapia',
      block7Sub: 'INTERFERENCIAS SUTILES',
      block7Title: 'Barrida Espiritual, Implantes, Karma y Virtudes',
      block8Sub: 'ANATOMÍA Y FISIOLOGÍA ENERGÉTICA',
      block8Title: '15 Sistemas Orgánicos y 38 Órganos / Glándulas (ANSAE)',
      badges: {
        fields: 'campo(s)',
        alerts: 'alerta(s)',
        colors: 'color(es)',
        domains: 'dominio(s)',
        organsCount: 'órgano(s)',
      },
      registerReadingInRecord: '✅ Registrar Lectura en el Historial',
      consultedVirtualBiometers: 'Biómetros Virtuales Consultados',
      block2: {
        bovisTitle: 'Biómetro de Bovis',
        bovisAlert: 'Por debajo de 6.500 Å — Campo vulnerable (Se activará el Modo Escalonado)',
        bovisThreshold: '6.500 Å (Umbral)',
        bovisNormal: 'Por encima de 6.500 Å — Campo equilibrado y vitalizado',
        hawkinsLabel: 'Escala de Hawkins / Ágatha (20–1000 Hz)',
        stressNote: 'Nivel ≥ 4 indica hiperactividad simpática y activa contención Anti-Catarsis.',
        polarityTitle: 'Polaridad Yin / Yang (%)',
        yinLabel: '% Yin (Retracción)',
        yangLabel: '% Yang (Expansión)',
        radionicBoardLabel: 'Mesa Radiónica Sugerida (Péndulo)',
        stressTitle: 'Nivel de Estrés y Sobrecarga Neural (0–9)',
        canonicalLevel: 'Nivel Canónico:',
        zoneLabel: 'Zona:',
        platformLabel: 'Plataforma:',
      },
      block3: {
        familiar: 'Familiar',
        affective: 'Relación Afectiva',
        professional: 'Profesional',
        financial: 'Financiero',
        lifeMission: 'Misión de Vida',
        terrible: 'Pésimo',
        poor: 'Malo',
        good: 'Bueno',
        excellent: 'Excelente',
      },
      block4: {
        corpEgregore: 'Egregora y Propósito',
        corpCash: 'Flujo Financiero y Caja',
        corpCommercial: 'Comercial y Negociaciones',
        corpGeobiology: 'Ambiente Físico y Geobiología',
        bodyPhysical: 'Cuerpo Físico',
        bodyEtheric: 'Cuerpo Etérico / Vital',
        bodyEmotional: 'Cuerpo Emocional / Astral',
        bodyMental: 'Cuerpo Mental',
        affectedChakras: 'Chakras afectados:',
      },
      block5: {
        stateHypo: 'Hipo',
        stateNormal: 'Normal',
        stateHyper: 'Hiper',
        stateNull: 'Nulo',
        affectsPhysical: 'Afecta físico',
        systemSub: 'Sistema Endocrino y Sutil',
        systemTitle: '7 Chakras y Glándulas Endocrinas Correspondientes',
        signaledInAnamnesis: 'Señalado en la Anamnesis',
        corpCoronario: { name: 'Coronario (Misión y Protección)', sanskrit: 'Misión', gland: 'Gobernanza y Valores' },
        corpFrontal: { name: 'Frontal (Estrategia e Innovación)', sanskrit: 'Estrategia', gland: 'Visión de Futuro y I+D' },
        corpLaringeo: { name: 'Laríngeo (Marketing y Comunicación)', sanskrit: 'Comunicación', gland: 'Marca y Posicionamiento' },
        corpCardiaco: { name: 'Cardíaco (Equipo y Clientes)', sanskrit: 'Cultura', gland: 'Clima Organizacional' },
        corpPlexo: { name: 'Plexo Solar (Gestión y Liderazgo)', sanskrit: 'Gestión', gland: 'Toma de Decisiones y Directorio' },
        corpSacro: { name: 'Sacro (Productividad y Alianzas)', sanskrit: 'Productividad', gland: 'Flujo Operacional y Contratos' },
        corpBasico: { name: 'Base (Caja y Estructura)', sanskrit: 'Estructura', gland: 'Salud Financiera / Caja e Inmueble' },
        humCoronario: { name: 'Coronario', sanskrit: 'Sahasrara', gland: 'Pineal' },
        humFrontal: { name: 'Frontal', sanskrit: 'Ajna', gland: 'Pituitaria' },
        humLaringeo: { name: 'Laríngeo', sanskrit: 'Vishuddha', gland: 'Tiroides' },
        humCardiaco: { name: 'Cardíaco', sanskrit: 'Anahata', gland: 'Timo' },
        humPlexo: { name: 'Plexo Solar', sanskrit: 'Manipura', gland: 'Páncreas / Adrenales' },
        humSacro: { name: 'Sacro', sanskrit: 'Svadhisthana', gland: 'Gónadas' },
        humBasico: { name: 'Base', sanskrit: 'Muladhara', gland: 'Suprarrenales' },
      },
      block6: {
        auraProtection: 'Protección del Aura',
        open0: 'Abierta 0%',
        medium50: 'Media 50%',
        closed100: 'Cerrada 100%',
        auraSize: 'Tamaño del Campo Áurico',
        shrunken: 'Encogido',
        regular: 'Regular',
        expanded: 'Expandido',
        crossReading: 'LECTURA CRUZADA: COLORES DEL AURA × CHAKRAS CORRESPONDIENTES',
        missingColors: 'Faltantes:',
        excessColors: 'En Exceso:',
        missingColorsLabel: 'En Falta:',
        excessColorsLabel: 'En Exceso:',
        missingColorsTitle: 'Colores Faltantes (mín. 3)',
        excessColorsTitle: 'Colores en Exceso (mín. 3)',
        noMissingColors: '✓ Ningún color faltante',
        noExcessColors: '✓ Ningún color en exceso',
        hideExtraColors: '− Ocultar Tonalidades Extras',
        showExtraColors: '+ Tonalidades Extras (Rosa, Dorado, Blanco, Gris, Marrón, Negro)',
        noneMissingBadge: '✓ Pleno',
        noneExcessBadge: '✓ Pleno',
      },
      block7: {
        spiritualDisturbancesTitle: 'Disturbios Espirituales e Interferencias Sutiles',
        implantsTitle: 'Implantes Detectados',
        karmicTitle: 'Compromisos Kármicos',
        virtuesTitle: 'VIRTUDES Y ASPECTOS A MEJORAR',
        activeVirtuesSubtitle: 'Virtudes Activas del Consulente (Fuerzas a Utilizar a su Favor)',
        anchorVirtuesSubtitle: 'Virtudes y Aspectos a Mejorar (Anclaje en la Sesión)',
        customPlaceholder: 'Añadir otro trastorno espiritual...',
        customImplantPlaceholder: 'Otro implante...',
        customKarmicPlaceholder: 'Otro registro kármico...',
        customActiveVirtuePlaceholder: 'Otra virtud activa del consultante...',
        customAnchorVirtuePlaceholder: 'Otra virtud o aspecto a mejorar...',
        addBtn: '+ Incluir',
      },
      block8: {
        instructionNote: 'Informe el % de Desequilibrio y la Energía de Salud en Ångströms (0 a 18.000 Å, paso 500). Valores < 6.500 Å activan automáticamente el Protocolo Anti-Catarsis.',
        systemsTabAll: 'Todos los 15 Sistemas (38)',
        tableSystem: 'Sistema / Órgano',
        tableEnergy: 'Energía (Å)',
        tableStatus: 'Estado / Tono',
        tableActions: 'Acciones',
        fillHealthyDefaults: 'Rellenar Estándar Saludable (9.500 Å)',
        bovisIndicatorLabel: 'Indicador Bovis (Å):',
        criticalAlert: '< 6.500 Å · Alerta Crítico',
        minThreshold: '6.500 Å · Umbral Mínimo',
        balance: '≥ 7.000 Å · Equilibrio',
        blockASystems: 'Bloque A · 15 Sistemas Orgánicos (Evaluación Sistémica ANSAE)',
        blockASub: 'Registro directo de % Desequilibrio y Energía de Salud (Å)',
        blockBOrgans: 'Bloque B · 38 Órganos y Glándulas (Detalle Anatómico ANSAE)',
        blockBSub: 'Energía (Å) junto al % Desequilibrio',
        timeLabel: 'Tiempo',
        unitLabel: 'Unidad',
        hoursUnit: 'horas',
        daysUnit: 'días',
        monthsUnit: 'meses',
        imbalancePercentHeader: '% Desequilibrio',
        energyHeader: 'Energía (Å)',
        organsSystemsAttention: '{organsCount} órgano(s) · {systemsCount} sistema(s) en atención',
        signaledAnamnesis: 'Señalado en la Anamnese',
        subjectiveNoteLabel: 'Breve reporte subjetivo del consulente (opcional)',
        subjectiveNotePlaceholder: 'Ej.: Durmió mejor tras la desimpregnación, reducción de la presión en el pecho, más energía...',
      },
    },
    mesa: {
      title: 'Mesa Radiónica y Resonancia Armónica',
      addChartPanel: '+ Incluir Gráfico Pendulado por el Terapeuta',
      sacredGeometryArch: 'Arquitectura de Geometrías Sagradas',
      antiCatharsisAlert: 'Protocolo Anti-Catarsis (Escalamiento Seguro)',
      unifiedPanel: 'Panel de Testimonios Calibrados y Comandos Cuánticos de Activación',
      testemunho: 'Testimonio Informacional',
      quantumCommand: 'Comando Cuántico de Activación',
      activeTimer: 'Temporizador Activo en Mesa',
      withdrawChart: 'Registrar Retirada',
      solfeggioFreq: 'Generador de Frecuencias Solfeggio y Schumann',
      therapeuticKits: 'Kits Terapéuticos Listos (1 Clic)',
      applyKit: 'Aplicar Kit en Mesa',
      saveKit: '+ Guardar Protocolo Actual como Kit',
      printBench: '🖨️ Imprimir Testimonios y Comandos (Mesa Física)',
      vibrationalResonators: 'Resonadores Frecuenciales (Hz) y Cromoterapia',
      grabovoiCodes: 'Secuencias Numéricas de Grabovoi Penduladas',
      sumKitToBoard: '+ Sumar Kit a la Mesa',
      sumSelectedKits: '✨ Sumar Kits Seleccionados a la Mesa',
      stage2ActivatedBackToRooms: '✓ Etapa 2 Activada — Volver a Salas Activas',
    },
    documentos: {
      title: 'Central Documental Estándar Maestro v2.0',
      therapistReport: 'Informe Técnico (Terapeuta)',
      patientGuide: 'Guía de Orientación (Consulente / Tutor)',
      downloadDocx: 'Descargar .DOCX (Editable)',
      downloadPdf: 'Descargar .PDF Oficial',
      shareWhatsapp: 'Compartir Resumen en WhatsApp',
      outputLanguage: 'Idioma de la Guía del Paciente / Tutor',
      ethicalDisclaimer: 'Aviso Ético Integrativo: La Radiestesia Terapéutica (ANSAE/RHEN), la Resonancia Armónica y las prácticas vibracionales descritas en este documento actúan estrictamente como soporte integrativo complementario, sin sustituir consultas, diagnósticos, exámenes o tratamientos médicos y psicológicos convencionales. Registro tratado bajo secreto terapéutico según la normativa de protección de datos.',
    },
    manual: {
      title: 'Manual de Usuario y Guía de Referencia Viva',
      chapter1: 'Flujo Clínico Completo',
      chapter2: 'Guía de Biómetros',
      chapter3: 'Gráficos y Kits Terapéuticos',
      chapter4: 'Buenas Prácticas y Estándar Maestro',
      chapter5: 'Novedades y Changelog',
      chapter6: 'Glosario Maestro (A–Z)',
    },
    systemsMap: {
      'SC': '[SC] Sistema Cardiovascular',
      'SD': '[SD] Sistema Digestivo',
      'SEnd': '[SEnd] Sistema Endocrino',
      'SExc': '[SExc] Sistema Excretor',
      'SI': '[SI] Sistema Inmunológico',
      'SL': '[SL] Sistema Linfático',
      'SNC': '[SNC] Sistema Nervioso Central',
      'SNP': '[SNP] Sistema Nervioso Periférico',
      'SRep': '[SRep] Sistema Reproductor',
      'SResp': '[SResp] Sistema Respiratorio',
      'SS': '[SS] Sistema Sensorial',
      'SU': '[SU] Sistema Urinario',
      'SEsq': '[SEsq] Sistema Esquelético',
      'SM': '[SM] Sistema Muscular',
      'ST': '[ST] Sistema Tegumentario',
    },
    pyramidMap: {
      'nenhum': 'Ninguno (Solo Placa / Cristal)',
      'queops': 'Pirámide de Keops (Anclaje y Condensación Cósmica)',
      'cristal': 'Pirámide de Cristal (Amplificación de Frecuencia y Claridad)',
      'cobre': 'Pirámide de Cobre (Conductividad y Materialización Física)',
    },
  },
};

export function translateTherapeuticFocus(focus: string, language: LanguageCode): string {
  if (!focus) return '';
  if (language === 'pt') return focus;
  const map: Record<string, Record<LanguageCode, string>> = {
    'Tratar com radiestesia a Dermatite.': {
      pt: 'Tratar com radiestesia a Dermatite.',
      en: 'Treat Dermatitis with radiesthesia.',
      es: 'Tratar con radiestesia la Dermatitis.',
    },
    'Regeneração Celular, Alta Vitalidade e Expansão de Prosperidade Profissional': {
      pt: 'Regeneração Celular, Alta Vitalidade e Expansão de Prosperidade Profissional',
      en: 'Cellular Regeneration, High Vitality and Professional Prosperity Expansion',
      es: 'Regeneración Celular, Alta Vitalidad y Expansión de Prosperidad Profesional',
    },
  };
  return map[focus.trim()]?.[language] || focus;
}

export function translateClinicalField(text: string, language: LanguageCode): string {
  if (!text || language === 'pt') return text;
  const trimmed = text.trim();
  const map: Record<string, Record<LanguageCode, string>> = {
    // Rock (Pet Demo Case)
    'Ele possui de forma recorrente, rosna com maior frequência para sua perna direita, simulando mordê-la. Quando ele tem essa reção, é como uma crise.': {
      pt: 'Ele possui de forma recorrente, rosna com maior frequência para sua perna direita, simulando mordê-la. Quando ele tem essa reção, é como uma crise.',
      en: 'He recurrently growls more frequently at his right leg, simulating biting it. When he has this reaction, it is like a seizure/crisis.',
      es: 'De forma recurrente, gruñe con mayor frecuencia hacia su pierna derecha, simulando morderla. Cuando tiene esta reacción, es como una crisis.',
    },
    'Acredito que o motivo dessas crises esteja relacionado a uma dermatite na região das coxas.': {
      pt: 'Acredito que o motivo dessas crises esteja relacionado a uma dermatite na região das coxas.',
      en: 'I believe the reason for these episodes is related to dermatitis in the thigh area.',
      es: 'Creo que el motivo de estas crisis está relacionado con una dermatitis en la región de los muslos.',
    },
    'Nenhuma medicação em uso.': {
      pt: 'Nenhuma medicação em uso.',
      en: 'No medications in use.',
      es: 'Ninguna medicación en uso.',
    },
    'O Rock, a excessão de momentos de crise, por conta dessa dermatite. É muito ativo; se alimenta bem; dorme bem; muito ativo.': {
      pt: 'O Rock, a excessão de momentos de crise, por conta dessa dermatite. É muito ativo; se alimenta bem; dorme bem; muito ativo.',
      en: 'Rock, except during flare-up moments caused by this dermatitis, is very active; eats well; sleeps well; very active.',
      es: 'Rock, a excepción de los momentos de crisis por esta dermatitis, es muy activo; se alimenta bien; duerme bien; muy activo.',
    },

    // José Marcos
    'Após concluir a etapa inicial de desobstrução e repouso de 12h, relata leveza mental significativa, maior clareza nas decisões e redução acentuada da ansiedade.': {
      pt: 'Após concluir a etapa inicial de desobstrução e repouso de 12h, relata leveza mental significativa, maior clareza nas decisões e redução acentuada da ansiedade.',
      en: 'After completing the initial asepsis and 12h rest stage, he reports significant mental lightness, greater clarity in decisions and marked reduction in anxiety.',
      es: 'Tras concluir la etapa inicial de asepsia y el reposo de 12h, reporta ligereza mental significativa, mayor claridad en las decisiones y marcada reducción de la ansiedad.',
    },
    'Recuperação gradual do vigor físico; leve desconforto lombar residual em fase de estabilização.': {
      pt: 'Recuperação gradual do vigor físico; leve desconforto lombar residual em fase de estabilização.',
      en: 'Gradual recovery of physical vigor; mild residual lumbar discomfort in stabilization phase.',
      es: 'Recuperación gradual del vigor físico; leve molestia lumbar residual en fase de estabilización.',
    },
    'Check-up cardiológico anual em dia, prática de fisioterapia postural preventiva.': {
      pt: 'Check-up cardiológico anual em dia, prática de fisioterapia postural preventiva.',
      en: 'Annual cardiological check-up up to date, practice of preventive postural physiotherapy.',
      es: 'Chequeo cardiológico anual al día, práctica de fisioterapia postural preventiva.',
    },
    'Campo estabilizado após Etapa 1. Atualmente em Etapa 2 com Turbilhão com Prosperador ativo para projetos profissionais.': {
      pt: 'Campo estabilizado após Etapa 1. Atualmente em Etapa 2 com Turbilhão com Prosperador ativo para projetos profissionais.',
      en: 'Field stabilized after Stage 1. Currently in Stage 2 with active Whirlwind with Prosperator for professional projects.',
      es: 'Campo estabilizado tras la Etapa 1. Actualmente en Etapa 2 con Torbellino con Prosperador activo para proyectos profesionales.',
    },

    // Rossana
    'Relata esgotamento por sobrecarga familiar e profissional nos últimos 6 meses, sensação de absorver tensões do ambiente, insônia intermitente e aperto no plexo solar.': {
      pt: 'Relata esgotamento por sobrecarga familiar e profissional nos últimos 6 meses, sensação de absorver tensões do ambiente, insônia intermitente e aperto no plexo solar.',
      en: 'Reports exhaustion due to family and professional overload over the last 6 months, feeling of absorbing environmental tensions, intermittent insomnia and tightness in the solar plexus.',
      es: 'Reporta agotamiento por sobrecarga familiar y profesional en los últimos 6 meses, sensación de absorber tensiones del ambiente, insomnio intermitente y opresión en el plexo solar.',
    },
    'Fadiga matinal persistente, tensão cervical, digestão lenta após situações de estresse e queda da imunidade recorrente.': {
      pt: 'Fadiga matinal persistente, tensão cervical, digestão lenta após situações de estresse e queda da imunidade recorrente.',
      en: 'Persistent morning fatigue, cervical tension, slow digestion after stress situations and recurring immunity drop.',
      es: 'Fatiga matinal persistente, tensión cervical, digestión lenta tras situaciones de estrés y caída de inmunidad recurrente.',
    },
    'Acompanhamento clínico endocrinológico regular e reposição de vitamina D3 prescrita por médico.': {
      pt: 'Acompanhamento clínico endocrinológico regular e reposição de vitamina D3 prescrita por médico.',
      en: 'Regular endocrinological clinical monitoring and vitamin D3 replacement prescribed by a doctor.',
      es: 'Seguimiento clínico endocrinológico regular y reposición de vitamina D3 prescrita por un médico.',
    },
    'Paciente altamente empática com permeabilidade áurica reduzida. Priorizar assepsia antes de estímulo vital.': {
      pt: 'Paciente altamente empática com permeabilidade áurica reduzida. Priorizar assepsia antes de estímulo vital.',
      en: 'Highly empathetic patient with reduced auric permeability. Prioritize asepsis before vital stimulation.',
      es: 'Paciente altamente empática con permeabilidad áurica reducida. Priorizar assepsia antes del estímulo vital.',
    },
  };
  return map[trimmed]?.[language] || text;
}

export function translateDynamicLabel(text: string, language: LanguageCode): string {
  return translateClinicalField(text, language);
}

export function translateHawkinsEntry(entry: { hz: number; shortLabel: string; label: string; emotion: string; zone: string }, language: LanguageCode) {
  if (language === 'pt') return entry;
  const map: Record<number, { shortLabel: string; label: string; emotion: string; zone: string }> = {
    20: {
      shortLabel: language === 'en' ? 'Shame' : 'Vergüenza',
      label: language === 'en' ? 'Shame (20 Hz)' : 'Vergüenza (20 Hz)',
      emotion: language === 'en' ? 'Humiliation, self-deprecation, and deep retraction' : 'Humillación, autodepreciación y retracción profunda',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    30: {
      shortLabel: language === 'en' ? 'Guilt' : 'Culpa',
      label: language === 'en' ? 'Guilt (30 Hz)' : 'Culpa (30 Hz)',
      emotion: language === 'en' ? 'Self-punishment, remorse, and sense of condemnation' : 'Autopunición, remordimiento y sensación de condenación',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    50: {
      shortLabel: language === 'en' ? 'Apathy' : 'Apatía',
      label: language === 'en' ? 'Apathy (50 Hz)' : 'Apatía (50 Hz)',
      emotion: language === 'en' ? 'Hopelessness, discouragement, and vital paralysis' : 'Desesperanza, desánimo y parálisis vital',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    75: {
      shortLabel: language === 'en' ? 'Grief' : 'Tristeza',
      label: language === 'en' ? 'Grief (75 Hz)' : 'Tristeza (75 Hz)',
      emotion: language === 'en' ? 'Mourning, sorrow, and loss of energetic tone' : 'Duelo, pesar y pérdida de tono energético',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    100: {
      shortLabel: language === 'en' ? 'Fear' : 'Miedo',
      label: language === 'en' ? 'Fear (100 Hz)' : 'Miedo (100 Hz)',
      emotion: language === 'en' ? 'Anxiety, insecurity, and hypervigilance' : 'Ansiedad, inseguridad e hipervigilancia',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    125: {
      shortLabel: language === 'en' ? 'Desire' : 'Deseo',
      label: language === 'en' ? 'Desire (125 Hz)' : 'Deseo (125 Hz)',
      emotion: language === 'en' ? 'Deprivation, attachment, and compulsion for control' : 'Carencia, apego y compulsión por el control',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    150: {
      shortLabel: language === 'en' ? 'Anger' : 'Ira',
      label: language === 'en' ? 'Anger (150 Hz)' : 'Ira (150 Hz)',
      emotion: language === 'en' ? 'Irritation, frustration, and inflammatory conflict' : 'Irritación, frustración y conflicto inflamatorio',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    175: {
      shortLabel: language === 'en' ? 'Pride' : 'Orgullo',
      label: language === 'en' ? 'Pride (175 Hz)' : 'Orgullo (175 Hz)',
      emotion: language === 'en' ? 'Defensive rigidity and resistance to vulnerability' : 'Rigidez defensiva y resistencia a la vulnerabilidad',
      zone: language === 'en' ? 'Contraction' : 'Contracción',
    },
    200: {
      shortLabel: language === 'en' ? 'Courage' : 'Coraje',
      label: language === 'en' ? 'Courage (200 Hz)' : 'Coraje (200 Hz)',
      emotion: language === 'en' ? 'Threshold of integrity, truth, and empowerment' : 'Umbral de la integridad, la verdad y el empoderamiento',
      zone: language === 'en' ? 'Neutrality' : 'Neutralidad',
    },
    250: {
      shortLabel: language === 'en' ? 'Neutrality' : 'Neutralidad',
      label: language === 'en' ? 'Neutrality (250 Hz)' : 'Neutralidad (250 Hz)',
      emotion: language === 'en' ? 'Serene detachment, trust, and clinical flexibility' : 'Desapego sereno, confianza y flexibilidad clínica',
      zone: language === 'en' ? 'Neutrality' : 'Neutralidad',
    },
    310: {
      shortLabel: language === 'en' ? 'Willingness' : 'Buena Voluntad',
      label: language === 'en' ? 'Willingness (310 Hz)' : 'Buena Voluntad (310 Hz)',
      emotion: language === 'en' ? 'Constructive openness, cooperation, and regenerative optimism' : 'Apertura constructiva, cooperación y optimismo regenerativo',
      zone: language === 'en' ? 'Neutrality' : 'Neutralidad',
    },
    350: {
      shortLabel: language === 'en' ? 'Acceptance' : 'Aceptación',
      label: language === 'en' ? 'Acceptance (350 Hz)' : 'Aceptación (350 Hz)',
      emotion: language === 'en' ? 'Transcendence, forgiveness, and serene responsibility' : 'Trascendencia, perdón y responsabilidad serena',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    400: {
      shortLabel: language === 'en' ? 'Reason' : 'Razón',
      label: language === 'en' ? 'Reason (400 Hz)' : 'Razón (400 Hz)',
      emotion: language === 'en' ? 'Mental clarity, discernment, and scientific coherence' : 'Claridad mental, discernimiento y coherencia científica',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    500: {
      shortLabel: language === 'en' ? 'Love' : 'Amor',
      label: language === 'en' ? 'Love (500 Hz)' : 'Amor (500 Hz)',
      emotion: language === 'en' ? 'Unconditional compassion, welcoming, and deep healing' : 'Compasión incondicional, acogimiento y sanación profunda',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    520: {
      shortLabel: language === 'en' ? 'Surrender' : 'Entrega',
      label: language === 'en' ? 'Surrender (520 Hz)' : 'Entrega (520 Hz)',
      emotion: language === 'en' ? 'Full spiritual trust and harmonic surrender' : 'Confianza espiritual plena y rendición armónica',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    540: {
      shortLabel: language === 'en' ? 'Joy' : 'Alegría',
      label: language === 'en' ? 'Joy (540 Hz)' : 'Alegría (540 Hz)',
      emotion: language === 'en' ? 'Luminous serenity, lightness, and synchronicity' : 'Serenidad luminosa, ligereza y sincronicidad',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    580: {
      shortLabel: language === 'en' ? 'Wholeness' : 'Plenitud',
      label: language === 'en' ? 'Wholeness (580 Hz)' : 'Plenitud (580 Hz)',
      emotion: language === 'en' ? 'Inner wholeness and integration of body, mind, and spirit' : 'Entereza interior e integración de cuerpo, mente y espíritu',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    600: {
      shortLabel: language === 'en' ? 'Peace' : 'Paz',
      label: language === 'en' ? 'Peace (600 Hz)' : 'Paz (600 Hz)',
      emotion: language === 'en' ? 'Full silence, bliss, and non-duality' : 'Silencio pleno, bienaventuranza y no dualidad',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    700: {
      shortLabel: language === 'en' ? 'Enlightenment' : 'Iluminación',
      label: language === 'en' ? 'Enlightenment (700 Hz)' : 'Iluminación (700 Hz)',
      emotion: language === 'en' ? 'Expanded consciousness, superior lucidity, and unity' : 'Consciencia expandida, lucidez superior y unidad',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    800: {
      shortLabel: language === 'en' ? 'Gratitude / Full Enlightenment' : 'Gratitud / Iluminación Plena',
      label: language === 'en' ? 'Gratitude / Full Enlightenment (800 Hz)' : 'Gratitud / Iluminación Plena (800 Hz)',
      emotion: language === 'en' ? 'Cosmic reverence, pure gratitude, and full irradiation' : 'Reverencia cósmica, gratitud pura e irradiación plena',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
    1000: {
      shortLabel: language === 'en' ? 'Christ Consciousness / Supreme Enlightenment' : 'Conciencia Crística / Iluminación Suprema',
      label: language === 'en' ? 'Christ Consciousness / Supreme Enlightenment (1000 Hz)' : 'Conciencia Crística / Iluminación Suprema (1000 Hz)',
      emotion: language === 'en' ? 'Christic fullness, universal love, and supreme coherence' : 'Plenitud crística, amor universal y coherencia suprema',
      zone: language === 'en' ? 'Expansion' : 'Expansión',
    },
  };
  return map[entry.hz] || entry;
}

export function translateAuricColor(name: string, language: LanguageCode): string {
  if (language === 'pt') return name;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Vermelho': { en: 'Red', es: 'Rojo' },
    'Laranja': { en: 'Orange', es: 'Naranja' },
    'Amarelo': { en: 'Yellow', es: 'Amarillo' },
    'Verde': { en: 'Green', es: 'Verde' },
    'Azul Claro': { en: 'Light Blue', es: 'Azul Claro' },
    'Índigo': { en: 'Indigo', es: 'Índigo' },
    'Violeta': { en: 'Violet', es: 'Violeta' },
    'Rosa': { en: 'Pink', es: 'Rosa' },
    'Dourado': { en: 'Gold', es: 'Dorado' },
    'Branco': { en: 'White', es: 'Blanco' },
    'Cinza': { en: 'Gray', es: 'Gris' },
    'Marrom': { en: 'Brown', es: 'Marrón' },
    'Preto': { en: 'Black', es: 'Negro' },
    'Nenhuma cor em falta': { en: 'No missing colors', es: 'Ningún color faltante' },
    'Nenhuma cor em excesso': { en: 'No excess colors', es: 'Ningún color en exceso' },
  };
  return map[name]?.[language === 'en' ? 'en' : 'es'] || name;
}

export function translateInterference(item: string, language: LanguageCode): string {
  if (language === 'pt') return item;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Miasmas & Impregnações Densas': { en: 'Miasms & Dense Impregnations', es: 'Miasmas e Impregnaciones Densas' },
    'Formas-Pensamento Autogeradas': { en: 'Self-Generated Thought-Forms', es: 'Formas-Pensamiento Autogeneradas' },
    'Inveja / Carga Eletromagnética Externa': { en: 'Envy / External Electromagnetic Charge', es: 'Envidia / Carga Electromagnética Externa' },
    'Geobiologia / Rede Hartmann': { en: 'Geobiology / Hartmann Grid', es: 'Geobiología / Red Hartmann' },
    'Cordões Energéticos Parasitas': { en: 'Parasitic Energy Cords', es: 'Cordones Energéticos Parásitos' },
  };
  return map[item]?.[language === 'en' ? 'en' : 'es'] || item;
}

export function translateImplant(item: string, language: LanguageCode): string {
  if (language === 'pt') return item;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Chip / Dispositivo Astral': { en: 'Chip / Astral Device', es: 'Chip / Dispositivo Astral' },
    'Selo de Limitação Mental': { en: 'Mental Limitation Seal', es: 'Sello de Limitación Mental' },
    'Implante Emocional no Plexo': { en: 'Emotional Implant in Plexus', es: 'Implante Emocional en el Plexo' },
    'Bloqueio Vocal / Laríngeo': { en: 'Vocal / Laryngeal Block', es: 'Bloqueo Vocal / Laríngeo' },
  };
  return map[item]?.[language === 'en' ? 'en' : 'es'] || item;
}

export function translateKarmic(item: string, language: LanguageCode): string {
  if (language === 'pt') return item;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Voto de Escassez / Pobreza': { en: 'Vow of Scarcity / Poverty', es: 'Voto de Escasez / Pobreza' },
    'Contrato de Autossacrifício': { en: 'Self-Sacrifice Contract', es: 'Contrato de Autosacrificio' },
    'Pendência Ancestral Familiar': { en: 'Family Ancestral Pendency', es: 'Pendencia Ancestral Familiar' },
    'Pacto de Culpa / Expiação': { en: 'Guilt / Expiation Pact', es: 'Pacto de Culpa / Expiación' },
  };
  return map[item]?.[language === 'en' ? 'en' : 'es'] || item;
}

export function translateVirtue(item: string, language: LanguageCode): string {
  if (language === 'pt') return item;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Coragem': { en: 'Courage', es: 'Coraje' },
    'Discernimento': { en: 'Discernment', es: 'Discernimiento' },
    'Fé & Entrega': { en: 'Faith & Surrender', es: 'Fe y Entrega' },
    'Empatia': { en: 'Empathy', es: 'Empatía' },
    'Resiliência': { en: 'Resilience', es: 'Resiliencia' },
    'Criatividade': { en: 'Creativity', es: 'Creatividad' },
    'Honestidade': { en: 'Honesty', es: 'Honestidad' },
    'Generosidade': { en: 'Generosity', es: 'Generosidad' },
    'Serenidade': { en: 'Serenity', es: 'Serenidad' },
    'Perdão': { en: 'Forgiveness', es: 'Perdón' },
    'Vitalidade': { en: 'Vitality', es: 'Vitalidad' },
    'Prosperidade Ética': { en: 'Ethical Prosperity', es: 'Prosperidad Ética' },
    'Amor Incondicional': { en: 'Unconditional Love', es: 'Amor Incondicional' },
    'Paciência': { en: 'Patience', es: 'Paciencia' },
    'Autoconfiança': { en: 'Self-Confidence', es: 'Autoconfianza' },
    'Limites Saudáveis': { en: 'Healthy Boundaries', es: 'Límites Saludables' },
  };
  return map[item]?.[language === 'en' ? 'en' : 'es'] || item;
}

export function translateOrgan(name: string, language: LanguageCode): string {
  if (language === 'pt') return name;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Coração': { en: 'Heart', es: 'Corazón' },
    'Vasos Sanguíneos & Microcirculação': { en: 'Blood Vessels & Microcirculation', es: 'Vasos Sanguíneos y Microcirculación' },
    'Estômago': { en: 'Stomach', es: 'Estómago' },
    'Fígado': { en: 'Liver', es: 'Hígado' },
    'Vesícula Biliar': { en: 'Gallbladder', es: 'Vesícula Biliar' },
    'Intestino Delgado': { en: 'Small Intestine', es: 'Intestino Delgado' },
    'Intestino Grosso': { en: 'Large Intestine', es: 'Intestino Grueso' },
    'Glândula Pineal': { en: 'Pineal Gland', es: 'Glándula Pineal' },
    'Hipófise (Pituitária)': { en: 'Pituitary Gland', es: 'Hipófisis (Pituitaria)' },
    'Tireoide': { en: 'Thyroid', es: 'Tiroides' },
    'Paratireoides': { en: 'Parathyroids', es: 'Paratiroides' },
    'Timo': { en: 'Thymus', es: 'Timo' },
    'Pâncreas Endócrino': { en: 'Endocrine Pancreas', es: 'Páncreas Endocrino' },
    'Glândulas Suprarrenais': { en: 'Adrenal Glands', es: 'Glándulas Suprarrenales' },
    'Glândulas Sudoríparas': { en: 'Sweat Glands', es: 'Glándulas Sudoríparas' },
    'Reto & Excreção Intestinal': { en: 'Rectum & Intestinal Excretion', es: 'Recto y Excreción Intestinal' },
    'Medula Óssea': { en: 'Bone Marrow', es: 'Médula Ósea' },
    'Baço': { en: 'Spleen', es: 'Bazo' },
    'Linfonodos': { en: 'Lymph Nodes', es: 'Ganglios Linfáticos' },
    'Vasos Linfáticos': { en: 'Lymphatic Vessels', es: 'Vasos Linfáticos' },
    'Tonsilas (Amígdalas)': { en: 'Tonsils', es: 'Amígdalas' },
    'Cérebro (Córtex & Límbico)': { en: 'Brain (Cortex & Limbic)', es: 'Cerebro (Córtex y Límbico)' },
    'Cerebelo': { en: 'Cerebellum', es: 'Cerebelo' },
    'Medula Espinhal': { en: 'Spinal Cord', es: 'Médula Espinal' },
    'Nervos Cranianos': { en: 'Cranial Nerves', es: 'Nervios Craneales' },
    'Sistema Autônomo / Nervo Vago': { en: 'Autonomic System / Vagus Nerve', es: 'Sistema Autónomo / Nervio Vago' },
    'Gônadas (Ovários / Testículos)': { en: 'Gonads (Ovaries / Testicles)', es: 'Gónadas (Ovarios / Testículos)' },
    'Útero / Próstata': { en: 'Uterus / Prostate', es: 'Útero / Próstata' },
    'Pulmões': { en: 'Lungs', es: 'Pulmones' },
    'Brônquios': { en: 'Bronchi', es: 'Bronquios' },
    'Laringe & Traqueia': { en: 'Larynx & Trachea', es: 'Laringe y Tráquea' },
    'Olhos (Visão)': { en: 'Eyes (Vision)', es: 'Ojos (Visión)' },
    'Ouvidos (Audição & Labirinto)': { en: 'Ears (Hearing & Labyrinth)', es: 'Oídos (Audición y Laberinto)' },
    'Rins': { en: 'Kidneys', es: 'Riñones' },
    'Bexiga & Ureteres': { en: 'Bladder & Ureters', es: 'Vejiga y Uréteres' },
    'Coluna Vertebral & Articulações': { en: 'Spine & Joints', es: 'Columna Vertebral y Articulaciones' },
    'Fibras Musculares & Fáscias': { en: 'Muscle Fibers & Fascia', es: 'Fibras Musculares y Fascias' },
    'Pele & Anexos Cutâneos': { en: 'Skin & Cutaneous Appendages', es: 'Piel y Anexos Cutáneos' },
    'Pele, Pelagem, Coxins e Garras': { en: 'Skin, Coat, Paw Pads and Claws', es: 'Piel, Pelaje, Almohadillas y Garras' },
    'Ossos, Articulações e Coluna / Quadril': { en: 'Bones, Joints and Spine / Hips', es: 'Huesos, Articulaciones y Columna / Cadera' },
    'Ouvidos / Canal Auditivo': { en: 'Ears / Ear Canal', es: 'Oídos / Canal Auditivo' },
    'Dentes / Gengivas (Cavidade Oral)': { en: 'Teeth / Gums (Oral Cavity)', es: 'Dientes / Encías (Cavidad Oral)' },
    'Apêndice': { en: 'Appendix', es: 'Apéndice' },
    'Testículos': { en: 'Testicles', es: 'Testículos' },
    'Ovários': { en: 'Ovaries', es: 'Ovarios' },
    'Útero': { en: 'Uterus', es: 'Útero' },
    'Próstata': { en: 'Prostate', es: 'Próstata' },
    'Testículos (N/A - Castrado)': { en: 'Testicles (N/A - Neutered)', es: 'Testículos (N/A - Castrado)' },
    'Próstata (N/A - Castrado)': { en: 'Prostate (N/A - Neutered)', es: 'Próstata (N/A - Castrado)' },
    'Ovários (N/A - Castrada)': { en: 'Ovaries (N/A - Neutered)', es: 'Ovarios (N/A - Castrada)' },
    'Útero (N/A - Castrada)': { en: 'Uterus (N/A - Neutered)', es: 'Útero (N/A - Castrada)' },
  };
  return map[name]?.[language === 'en' ? 'en' : 'es'] || name;
}

export function translateChakraShortName(ch: string, language: LanguageCode): string {
  if (language === 'pt') return ch;
  const map: Record<string, Record<'en' | 'es', string>> = {
    'Coronário': { en: 'Crown', es: 'Coronario' },
    'Frontal': { en: 'Third Eye', es: 'Frontal' },
    'Laríngeo': { en: 'Throat', es: 'Laríngeo' },
    'Cardíaco': { en: 'Heart', es: 'Cardíaco' },
    'Plexo Solar': { en: 'Solar Plexus', es: 'Plexo Solar' },
    'Sacro': { en: 'Sacral', es: 'Sacro' },
    'Básico': { en: 'Root', es: 'Básico' },
  };
  return map[ch]?.[language === 'en' ? 'en' : 'es'] || ch;
}
