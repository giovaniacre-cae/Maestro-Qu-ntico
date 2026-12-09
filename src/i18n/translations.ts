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
      'SC': 'Sistema Circulatório',
      'SD': 'Sistema Digestivo',
      'SEnd': 'Sistema Endócrino',
      'SExc': 'Sistema Excretor / Urinário',
      'SI': 'Sistema Imunológico / Linfático',
      'SL': 'Sistema Locomotor / Esquelético',
      'SNC': 'Sistema Nervoso Central',
      'SNP': 'Sistema Nervoso Periférico',
      'SRep': 'Sistema Reprodutor',
      'SResp': 'Sistema Respiratório',
      'SS': 'Sistema Sensorial',
      'SU': 'Sistema Tegumentar / Pele',
      'SEsq': 'Sistema Esquelético',
      'SM': 'Sistema Muscular',
      'ST': 'Sistema Termorregulador',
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
      'SC': 'Circulatory System',
      'SD': 'Digestive System',
      'SEnd': 'Endocrine System',
      'SExc': 'Excretory / Urinary System',
      'SI': 'Immunological / Lymphatic System',
      'SL': 'Locomotor / Skeletal System',
      'SNC': 'Central Nervous System',
      'SNP': 'Peripheral Nervous System',
      'SRep': 'Reproductive System',
      'SResp': 'Respiratory System',
      'SS': 'Sensory System',
      'SU': 'Tegumentary / Skin System',
      'SEsq': 'Skeletal System',
      'SM': 'Muscular System',
      'ST': 'Thermoregulatory System',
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
      'SC': 'Sistema Circulatorio',
      'SD': 'Sistema Digestivo',
      'SEnd': 'Sistema Endocrino',
      'SExc': 'Sistema Excretor / Urinario',
      'SI': 'Sistema Inmunológico / Linfático',
      'SL': 'Locomotor / Esquelético',
      'SNC': 'Sistema Nervioso Central',
      'SNP': 'Sistema Nervioso Periférico',
      'SRep': 'Sistema Reproductor',
      'SResp': 'Sistema Respiratorio',
      'SS': 'Sistema Sensorial',
      'SU': 'Sistema Tegumentario / Piel',
      'SEsq': 'Sistema Esquelético',
      'SM': 'Sistema Muscular',
      'ST': 'Sistema Termorregulador',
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
