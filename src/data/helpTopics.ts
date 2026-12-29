export interface HelpTopic {
  id: string;
  category: 'dashboard' | 'anamnesis' | 'sensitivity' | 'quantum-table' | 'radionic-charts' | 'documents';
  title: Record<'pt' | 'en' | 'es', string>;
  keywords: string[];
  explanation: Record<'pt' | 'en' | 'es', string>;
  steps: Record<'pt' | 'en' | 'es', string[]>;
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'fluxo-atendimento',
    category: 'dashboard',
    title: {
      pt: 'Fluxo Completo de Atendimento (Anamnese → Sintonia → Mesa → Documentos)',
      en: 'Complete Consultation Flow (Anamnesis → Tuning → Board → Documents)',
      es: 'Flujo Completo de Atención (Anamnesis → Sintonía → Mesa → Documentos)',
    },
    keywords: ['fluxo', 'atendimento', 'anamnese', 'sintonia', 'mesa', 'documentos', 'etapas', 'passo a passo'],
    explanation: {
      pt: 'O Maestro Quântico opera através de 4 pilares sequenciais e integrados: 1. Cadastro e Anamnese (escuta ativa ou preenchimento da queixa); 2. Sintonia & Biômetros (varredura de Bovis, Hawkins, chakras e sistema ANSAE); 3. Mesa Radiônica (ativação de geometrias sagradas, kits, cristais e emissão quântica); 4. Central Documental (relatório técnico para o terapeuta e guia em A4/PDF para o consulente).',
      en: 'Maestro Quântico operates through 4 sequential and integrated pillars: 1. Registry & Anamnesis (active listening or complaint filling); 2. Tuning & Biometers (scanning Bovis, Hawkins, chakras, and ANSAE system); 3. Radionic Board (activating sacred geometries, kits, crystals, and quantum emission); 4. Document Center (technical report for the therapist and A4/PDF guide for the client).',
      es: 'Maestro Quântico opera a través de 4 pilares secuenciales e integrados: 1. Registro y Anamnesis (escucha activa o llenado de quejas); 2. Sintonía & Biómetros (escaneo de Bovis, Hawkins, chakras y sistema ANSAE); 3. Mesa Radiónica (activación de geometrías sagradas, kits, cristales y emisión cuántica); 4. Centro Documental (informe técnico para el terapeuta y guía A4/PDF para el consultante).',
    },
    steps: {
      pt: [
        '1. Inicie um novo atendimento clicando em "+ Novo Atendimento" no topo ou no painel de Salas Ativas.',
        '2. Preencha a Ficha de Anamnese ou utilize a Escuta Ativa com Copiloto IA para extrair insights da fala.',
        '3. Avance para a aba Sintonia para aferir o Biômetro de Bovis, Escala de Hawkins e a Ficha ANSAE/RHEN.',
        '4. Prossiga para a Mesa Radiônica para carregar gráficos, kits terapêuticos e iniciar o cronômetro de emissão.',
        '5. Conclua na Central Documental gerando o Relatório Técnico ou o Guia de Orientação ao Consulente.',
      ],
      en: [
        '1. Start a new consultation by clicking "+ New Consultation" at the top or active rooms dashboard.',
        '2. Fill out the Anamnesis form or use Active Listening with AI Copilot to extract speech insights.',
        '3. Proceed to the Tuning tab to assess the Bovis Biometer, Hawkins Scale, and ANSAE/RHEN sheet.',
        '4. Move to the Radionic Board to load charts, therapeutic kits, and start the emission timer.',
        '5. Finish at the Document Center by generating the Technical Report or Client Guidance Guide.',
      ],
      es: [
        '1. Inicie una nueva atención haciendo clic en "+ Nueva Atención" en la parte superior o en el panel de salas activas.',
        '2. Complete la ficha de anamnesis o use la escucha activa con Copiloto IA para extraer ideas del discurso.',
        '3. Avance a la pestaña Sintonía para evaluar el biómetro de Bovis, la escala de Hawkins y la ficha ANSAE/RHEN.',
        '4. Continúe en la Mesa Radiónica para cargar gráficos, kits terapéuticos e iniciar el temporizador de emisión.',
        '5. Concluya en el Centro Documental generando el informe técnico o la guía de orientación al consultante.',
      ],
    },
  },
  {
    id: 'perfis-atendimento',
    category: 'anamnesis',
    title: {
      pt: 'Perfis de Atendimento (Pessoa/Humano, Animal/PET e Empresa/Negócio)',
      en: 'Attendance Profiles (Human, Pet / Animal, and Business / Company)',
      es: 'Perfiles de Atención (Persona/Humano, Animal/PET y Empresa/Negocio)',
    },
    keywords: ['humano', 'pet', 'animal', 'empresa', 'negocio', 'tutor', 'menor', 'curador', 'responsavel'],
    explanation: {
      pt: 'O sistema suporta três perfis completos de interagentes: Humano (com suporte opcional a Responsável Legal / Curador / Menor de idade), Animal/PET (com dados do animal, espécie, raça, ambiente e dados do tutor responsável) e Empresa/Negócio (com foco organizacional, fluxo de caixa, governança e egrégora corporativa).',
      en: 'The system supports three complete interagent profiles: Human (with optional Legal Guardian / Curator / Minor support), Animal / PET (with animal data, species, breed, environment, and responsible tutor details), and Business / Company (with organizational focus, cash flow, governance, and corporate egregore).',
      es: 'El sistema admite tres perfiles completos de interagentes: Humano (con soporte opcional para Responsable Legal / Tutor / Menor de edad), Animal/PET (con datos del animal, especie, raza, ambiente y datos del tutor responsable) y Empresa/Negocio (con enfoque organizacional, flujo de caja, gobernanza y egrégora corporativa).',
    },
    steps: {
      pt: [
        '1. Na aba Anamnese, clique no botão de perfil desejado: Pessoa (Humano), Animal (PET) ou Empresa / Negócio.',
        '2. Preencha os campos específicos habilitados dinamicamente (como espécie e tutor para pets, ou foco de governança e caixa para empresas).',
        '3. Confirme o consentimento ético e os dados para que o testemunho informacional seja calibrado corretamente.',
      ],
      en: [
        '1. On the Anamnesis tab, click the desired profile button: Person (Human), Animal (PET), or Business / Company.',
        '2. Fill in the specific fields dynamically enabled (such as species and tutor for pets, or governance and cash flow focus for businesses).',
        '3. Confirm ethical consent and data so the informational witness is calibrated correctly.',
      ],
      es: [
        '1. En la pestaña Anamnesis, haga clic en el botón de perfil deseado: Persona (Humano), Animal (PET) o Empresa / Negocio.',
        '2. Complete los campos específicos habilitados dinámicamente (como especie y tutor para mascotas, o enfoque de gobernanza y caja para empresas).',
        '3. Confirme el consentimiento ético y los datos para que el testigo informacional se calibre correctamente.',
      ],
    },
  },
  {
    id: 'anti-catarse-bovis',
    category: 'sensitivity',
    title: {
      pt: 'Biômetro de Bovis & Protocolo Anti-Catarse (Escalonamento Seguro)',
      en: 'Bovis Biometer & Anti-Catharsis Protocol (Safe Staging)',
      es: 'Biómetro de Bovis & Protocolo Anti-Catarsis (Escalonamiento Seguro)',
    },
    keywords: ['bovis', 'anti-catarse', 'escalonado', 'etapa 1', 'etapa 2', 'limpeza', 'vitalizacao', '6500'],
    explanation: {
      pt: 'O Biômetro de Bovis mede a vitalidade bioenergética em Ångströms. Valores abaixo de 6.500 Å indicam campo vulnerável, hiperestesia ou sobrecarga emocional/espiritual, ativando automaticamente o Protocolo Anti-Catarse em duas etapas: Etapa 1 (foco exclusivo em assepsia, desobstrução e blindagem por 48h a 72h, seguida de 12h de repouso fisiológico) e Etapa 2 (regeneração celular e alta vitalidade). Valores acima de 6.500 Å permitem harmonização direta em etapa única.',
      en: 'The Bovis Biometer measures bioenergetic vitality in Ångströms. Values below 6,500 Å indicate a vulnerable field, hyperesthesia, or emotional/spiritual overload, automatically activating the Anti-Catharsis Protocol in two stages: Stage 1 (exclusive focus on asepsis, clearance, and shielding for 48h to 72h, followed by 12h of physiological rest) and Stage 2 (cellular regeneration and high vitality). Values above 6,500 Å allow direct harmonization in a single stage.',
      es: 'El biómetro de Bovis mide la vitalidad bioenergética en Ångströms. Los valores inferiores a 6500 Å indican un campo vulnerable, hiperestesia o sobrecarga emocional/espiritual, activando automáticamente el Protocolo Anti-Catarsis en dos etapas: Etapa 1 (enfoque exclusivo en asepsia, limpieza y blindaje durante 48h a 72h, seguido de 12h de reposo fisiológico) y Etapa 2 (regeneración celular y alta vitalidad). Los valores superiores a 6500 Å permiten una armonización directa en una sola etapa.',
    },
    steps: {
      pt: [
        '1. Na aba Sintonia, aferira o Biômetro de Bovis do interagente.',
        '2. Se a leitura for inferior a 6.500 Å, o sistema ativa o Modo Escalonado (Anti-Catarse).',
        '3. Ative primeiro a Etapa 1 (Limpeza & Blindagem) por 48h a 72h.',
        '4. Realize o intervalo de repouso fisiológico de 12h quando indicado.',
        '5. Prossiga para a Etapa 2 (Regeneração & Alta Vitalidade).',
      ],
      en: [
        '1. On the Tuning tab, assess the interagent\'s Bovis Biometer reading.',
        '2. If the reading is below 6,500 Å, the system activates Staged Mode (Anti-Catharsis).',
        '3. First activate Stage 1 (Cleaning & Shielding) for 48h to 72h.',
        '4. Perform the 12h physiological rest interval when indicated.',
        '5. Proceed to Stage 2 (Regeneration & High Vitality).',
      ],
      es: [
        '1. En la pestaña Sintonía, evalúe el biómetro de Bovis del interagente.',
        '2. Si la lectura es inferior a 6500 Å, el sistema activa el Modo Escalonado (Anti-Catarsis).',
        '3. Active primero la Etapa 1 (Limpieza y Blindaje) durante 48h a 72h.',
        '4. Realice el intervalo de reposo fisiológico de 12h cuando se indique.',
        '5. Avance a la Etapa 2 (Regeneración y Alta Vitalidad).',
      ],
    },
  },
  {
    id: 'biometros-virtuais',
    category: 'sensitivity',
    title: {
      pt: 'Uso dos 119 Biômetros Virtuais & Registro de Leituras',
      en: 'Using the 119 Virtual Biometers & Reading Registry',
      es: 'Uso de los 119 Biómetros Virtuales & Registro de Lecturas',
    },
    keywords: ['biometros', 'virtuais', 'pranchas', 'relogio', 'radiestesia', 'leituras', 'registro'],
    explanation: {
      pt: 'O Maestro Quântico inclui 32 pranchas oficiais e um acervo interativo de 119 biômetros virtuais cobrindo chakras, corpos sutis, florais, cromoterapia, astrologia, cristais, geobiologia e medicina integrativa. Cada biômetro possui ampliação de leitura (Inteiro, Metade 1, Metade 2) e botões para registrar a leitura diretamente no prontuário.',
      en: 'Maestro Quântico includes 32 official charts and an interactive collection of 119 virtual biometers covering chakras, subtle bodies, flower remedies, chromotherapy, astrology, crystals, geobiology, and integrative medicine. Each biometer features reading magnification (Full, Half 1, Half 2) and buttons to log the reading directly into the clinical record.',
      es: 'Maestro Quântico incluye 32 tableros oficiales y una colección interactiva de 119 biómetros virtuales que cubren chakras, cuerpos sutiles, flores, cromoterapia, astrología, cristales, geobiología y medicina integrativa. Cada biómetro cuenta con ampliación de lectura (Entero, Mitad 1, Mitad 2) y botones para registrar la lectura directamente en el expediente clínico.',
    },
    steps: {
      pt: [
        '1. Na aba Sintonia, clique no botão "Abrir 119 Biômetros Virtuais" ou use o Dock Interativo.',
        '2. Selecione o biômetro de interesse na lista organizada por categorias.',
        '3. Utilize a ampliação de leitura (Metades) para examinar setores específicos com precisão radiestésica.',
        '4. Clique em "Registrar Leitura no Prontuário" para salvar os dados no dossiê.',
      ],
      en: [
        '1. On the Tuning tab, click "Open 119 Virtual Biometers" or use the Interactive Dock.',
        '2. Select the biometer of interest from the categorized list.',
        '3. Use reading magnification (Halves) to examine specific sectors with radionic precision.',
        '4. Click "Register Reading in Record" to save data to the dossier.',
      ],
      es: [
        '1. En la pestaña Sintonía, haga clic en "Abrir 119 Biómetros Virtuales" o use el dock interactivo.',
        '2. Seleccione el biómetro de interés de la lista organizada por categorías.',
        '3. Utilice la ampliación de lectura (Mitades) para examinar sectores específicos con precisión radiestésica.',
        '4. Haga clic en "Registrar Leitura no Prontuário" para guardar los datos en el expediente.',
      ],
    },
  },
  {
    id: 'ansae-sistemica',
    category: 'sensitivity',
    title: {
      pt: 'Aferição Sistêmica e Orgânica ANSAE (15 Sistemas e 38 Órgãos/Glândulas)',
      en: 'ANSAE Systemic & Organic Assessment (15 Systems and 38 Organs/Glands)',
      es: 'Evaluación Sistémica y Orgánica ANSAE (15 Sistemas y 38 Órganos/Glándulas)',
    },
    keywords: ['ansae', 'sistemas', 'orgaos', 'glandulas', 'desequilibrio', 'angstroms', 'fisiologia'],
    explanation: {
      pt: 'A Anatomia e Fisiologia Energética (ANSAE) permite registrar o % de desequilíbrio e a energia específica em Ångströms (0 a 18.000 Å) para 15 sistemas fisiológicos e 38 órgãos/glândulas, identificando focos sutis de hipo ou hiperativação energética e acionando alertas clínicos automáticos.',
      en: 'Energy Anatomy and Physiology (ANSAE) allows recording the % imbalance and specific energy in Ångströms (0 to 18,000 Å) for 15 physiological systems and 38 organs/glands, identifying subtle foci of hypo- or hyper-activation and triggering automatic clinical alerts.',
      es: 'La Anatomía y Fisiología Energética (ANSAE) permite registrar el % de desequilibrio y la energía específica en Ångströms (0 a 18 000 Å) para 15 sistemas fisiológicos y 38 órganos/glándulas, identificando focos sutiles de hipo o hiperactivación energética y activando alertas clínicas automáticas.',
    },
    steps: {
      pt: [
        '1. Na aba Sintonia, abra o Bloco 8 (Anatomia Energética ANSAE).',
        '2. Preencha o percentual de desequilíbrio e a energia em Ångströms para os sistemas e órgãos avaliados.',
        '3. Utilize o botão "Preencher Padrão Saudável" para calibrações rápidas.',
        '4. O sistema destacará automaticamente os pontos em atenção com base na leitura pendulada.',
      ],
      en: [
        '1. On the Tuning tab, open Block 8 (ANSAE Energy Anatomy).',
        '2. Fill in the imbalance percentage and energy in Ångströms for evaluated systems and organs.',
        '3. Use the "Fill Healthy Default" button for quick calibrations.',
        '4. The system will automatically highlight items needing attention based on pendulum readings.',
      ],
      es: [
        '1. En la pestaña Sintonía, abra el Bloque 8 (Anatomía Energética ANSAE).',
        '2. Complete el porcentaje de desequilibrio y la energía en Ångströms para los sistemas y órganos evaluados.',
        '3. Utilice el botón "Preencher Padrão Saudável" para calibraciones rápidas.',
        '4. El sistema destacará automáticamente los elementos que requieren atención según la lectura pendular.',
      ],
    },
  },
  {
    id: 'kits-terapeuticos',
    category: 'quantum-table',
    title: {
      pt: 'Kits Terapêuticos Prontos & Soma Sem Duplicidade',
      en: 'Ready Therapeutic Kits & Non-Duplication Board Summation',
      es: 'Kits Terapéuticos Listos & Suma Sin Duplicidad en la Mesa',
    },
    keywords: ['kits', 'terapeuticos', 'soma', '1 clique', 'combinar', 'somar kit', 'mesa', 'duplicidade'],
    explanation: {
      pt: 'Os Kits Terapêuticos reúnem combinações clínicas prontas e validadas para limpeza, defesa, vitalidade, prosperidade e negócios. Cada card possui o botão "+ Somar Kit à Mesa", que adiciona e mescla os gráficos desse kit aos já presentes na mesa sem apagar os anteriores. Também é possível marcar caixas de "Combinar" para seleção em lote e somar múltiplos kits através do botão superior "✨ Somar Kits Selecionados na Mesa".',
      en: 'Therapeutic Kits bundle ready-made validated clinical combinations for cleaning, defense, vitality, prosperity, and business. Each card features a "+ Add Kit to Board" button that adds and merges the kit\'s charts with existing ones without erasing previous ones. You can also check "Combine" boxes for batch selection and sum multiple kits via the top "✨ Add Selected Kits to Board" button.',
      es: 'Los kits terapéuticos reúnen combinaciones clínicas listas y validadas para limpieza, defensa, vitalidad, prosperidad y negocios. Cada tarjeta cuenta con el botón "+ Sumar Kit a la Mesa", que añade y fusiona los gráficos de ese kit con los ya existentes sin borrar los anteriores. También es posible marcar casillas de "Combinar" para selección por lotes y sumar varios kits con el botón superior "✨ Sumar Kits Selecionados a la Mesa".',
    },
    steps: {
      pt: [
        '1. Na Mesa Radiônica, localize a seção de Kits Terapêuticos Prontos.',
        '2. Clique em "+ Somar Kit à Mesa" em qualquer card para incorporar seus gráficos instantaneamente à mesa.',
        '3. Para somar vários kits em lote, marque a caixa "Combinar" nos cards desejados e clique no botão superior "✨ Somar Kits Selecionados na Mesa".',
      ],
      en: [
        '1. On the Radionic Board, locate the Ready Therapeutic Kits section.',
        '2. Click "+ Add Kit to Board" on any card to instantly incorporate its charts into the board.',
        '3. To batch-add multiple kits, check the "Combine" box on desired cards and click the top "✨ Add Selected Kits to Board" button.',
      ],
      es: [
        '1. En la Mesa Radiónica, busque la sección de Kits Terapéuticos Listos.',
        '2. Haga clic en "+ Sumar Kit a la Mesa" en cualquier tarjeta para incorporar sus gráficos instantáneamente.',
        '3. Para sumar varios kits por lotes, marque la casilla "Combinar" en las tarjetas deseadas y haga clic en el botón superior "✨ Sumar Kits Selecionados a la Mesa".',
      ],
    },
  },
  {
    id: 'graficos-cristais-piramide',
    category: 'quantum-table',
    title: {
      pt: 'Inclusão de Gráficos Pendulados, Cristais e Amplificador Piramidal (357°)',
      en: 'Including Pendulated Charts, Crystals, and Pyramidal Amplifier (357°)',
      es: 'Inclusión de Gráficos Pendulados, Cristales y Amplificador Piramidal (357°)',
    },
    keywords: ['graficos', 'pendulados', 'cristais', 'piramide', 'norte magnetico', '357', 'amplificador', 'mesa'],
    explanation: {
      pt: 'O terapeuta pode incluir qualquer gráfico radiônico do catálogo, associar cristais de potencialização (Quartzo Branco, Turmalina Negra, Ametista, etc.) e ancorar a emissão com o Amplificador Piramidal orientado ao Norte Magnético exato (357°), garantindo máxima coerência e potência escalar na transmissão.',
      en: 'The therapist can include any radionic chart from the catalog, associate potentizing crystals (White Quartz, Black Tourmaline, Amethyst, etc.), and anchor the emission with the Pyramidal Amplifier oriented to the exact Magnetic North (357°), ensuring maximum coherence and scalar power in transmission.',
      es: 'El terapeuta puede incluir cualquier gráfico radiónico del catálogo, asociar cristales de potencialización (Cuarzo Blanco, Turmalina Negra, Ametista, etc.) y anclar la emisión con el Amplificador Piramidal orientado al Norte Magnético exacto (357°), garantizando máxima coherencia y potencia escalar.',
    },
    steps: {
      pt: [
        '1. Na Mesa Radiônica, clique no botão "+ Incluir Gráfico Pendulado pelo Terapeuta".',
        '2. Escolha o gráfico radiônico, a etapa de alocação (Etapa 1, Etapa 2 ou Única) e o cristal potencializador.',
        '3. Configure o tempo de emissão (horas, dias ou meses) e o alinhamento com o Norte Magnético (357°).',
        '4. Confirme para adicionar o gráfico com cronômetro ativo na mesa.',
      ],
      en: [
        '1. On the Radionic Board, click "+ Include Pendulated Chart by Therapist".',
        '2. Choose the radionic chart, allocation stage (Stage 1, Stage 2, or Single), and potentizing crystal.',
        '3. Configure the emission time (hours, days, or months) and Magnetic North alignment (357°).',
        '4. Confirm to add the chart with an active countdown timer on the board.',
      ],
      es: [
        '1. En la Mesa Radiónica, haga clic en "+ Incluir Gráfico Pendulado por el Terapeuta".',
        '2. Elija el gráfico radiónico, la etapa de asignación (Etapa 1, Etapa 2 o Única) y el cristal potencializador.',
        '3. Configure el tiempo de emisión (horas, días o meses) y la alineación con el Norte Magnético (357°).',
        '4. Confirme para agregar el gráfico con un temporizador activo en la mesa.',
      ],
    },
  },
  {
    id: 'testemunhos-comandos',
    category: 'quantum-table',
    title: {
      pt: 'Painel de Testemunhos & Comandos Cinéticos de Ativação',
      en: 'Witness Panel & Kinetic Activation Commands',
      es: 'Panel de Testigos & Comandos Cinéticos de Activación',
    },
    keywords: ['testemunho', 'informacional', 'comando', 'cinetico', 'ativacao', 'pendulo', 'mesa'],
    explanation: {
      pt: 'O testemunho informacional unifica os dados do interagente (nome completo, data de nascimento e telefone/endereço) gerando a base radiestésica para ressonância. Os Comandos Cinéticos de Ativação fornecem as diretrizes exatas para o operador ativar a mesa mentalmente ou por radiestesia física.',
      en: 'The informational witness unifies interagent data (full name, birth date, and phone/address) generating the radionic basis for resonance. Kinetic Activation Commands provide exact guidelines for the operator to activate the board mentally or via physical dowsing.',
      es: 'El testigo informacional unifica los datos del interagente (nombre completo, fecha de nacimiento y teléfono/dirección) generando la base radiestésica para la resonancia. Los comandos cinéticos de activación proporcionan pautas exactas para que el operador active la mesa mentalmente o mediante radiestesia física.',
    },
    steps: {
      pt: [
        '1. Localize o Painel Unificado de Testemunhos e Comandos na Mesa Radiônica.',
        '2. Revise o testemunho informacional gerado com base na anamnese.',
        '3. Execute os movimentos cinéticos recomendados com o pêndulo sobre a mesa para abrir o portal de emissão.',
      ],
      en: [
        '1. Locate the Unified Witness and Commands Panel on the Radionic Board.',
        '2. Review the informational witness generated based on the anamnesis.',
        '3. Execute the recommended kinetic movements with the pendulum over the board to open the emission portal.',
      ],
      es: [
        '1. Localice el panel unificado de testigos y comandos en la Mesa Radiónica.',
        '2. Revise el testigo informacional generado en función de la anamnesis.',
        '3. Ejecute los movimientos cinéticos recomendados con el péndulo sobre la mesa para abrir el portal de emisión.',
      ],
    },
  },
  {
    id: 'bancada-fisica-916',
    category: 'radionic-charts',
    title: {
      pt: 'Modo Bancada Física Guiada & Cards de Vibração 9:16',
      en: 'Guided Physical Bench Mode & 9:16 Vibration Cards',
      es: 'Modo Banco Físico Guiado & Tarjetas de Vibración 9:16',
    },
    keywords: ['bancada', 'fisica', 'impressao', 'testemunhos', 'recortaveis', 'cards', '9:16', 'solfeggio'],
    explanation: {
      pt: 'O modo Bancada Física permite imprimir testemunhos recortáveis e comandos cinéticos para montagem de uma bancada física com placas de cobre ou papel. Além disso, os cards de vibração em proporção 9:16 auxiliam na emissão visual via telas ou meditação associadas a frequências Solfeggio.',
      en: 'The Physical Bench mode allows printing cut-out witnesses and kinetic commands to assemble a physical bench with copper or paper plates. In addition, 9:16 vibration cards assist with visual emission via screens or meditation combined with Solfeggio frequencies.',
      es: 'El modo Banco Físico permite imprimir testigos recortables y comandos cinéticos para ensamblar un banco físico con placas de cobre o papel. Además, las tarjetas de vibración en proporción 9:16 ayudan en la emisión visual a través de pantallas o meditación combinadas con frecuencias Solfeggio.',
    },
    steps: {
      pt: [
        '1. Na Mesa Radiônica ou na aba Gráficos Radiônicos, clique em "Imprimir Testemunhos & Comandos (Mesa Física)".',
        '2. Utilize o layout de impressão otimizado para recortar o testemunho e posicionar sobre a placa de cobre.',
        '3. Explore os cards 9:16 e geradores de frequência Solfeggio (432Hz, 528Hz, 741Hz) para suporte vibracional paralelo.',
      ],
      en: [
        '1. On the Radionic Board or Radionic Charts tab, click "Print Witnesses & Commands (Physical Bench)".',
        '2. Use the optimized print layout to cut out the witness and place it on the copper plate.',
        '3. Explore the 9:16 cards and Solfeggio frequency generators (432Hz, 528Hz, 741Hz) for parallel vibrational support.',
      ],
      es: [
        '1. En la Mesa Radiónica o en la pestaña Gráficos Radiónicos, haga clic en "Imprimir Testigos & Comandos (Mesa Física)".',
        '2. Utilice el diseño de impresión optimizado para recortar el testigo y colocarlo sobre la placa de cobre.',
        '3. Explore las tarjetas 9:16 y los generadores de frecuencia Solfeggio (432Hz, 528Hz, 741Hz) para soporte vibracional paralelo.',
      ],
    },
  },
  {
    id: 'relatorio-vs-guia',
    category: 'documents',
    title: {
      pt: 'Geração de Relatório Técnico do Terapeuta vs. Guia de Orientação ao Consulente (A4/PDF)',
      en: 'Therapist Technical Report vs. Client Guidance Guide Generation (A4/PDF)',
      es: 'Generación de Informe Técnico del Terapeuta vs. Guía de Orientación al Consultante (A4/PDF)',
    },
    keywords: ['relatorio', 'tecnico', 'guia', 'consulente', 'pdf', 'docx', 'a4', 'whatsapp'],
    explanation: {
      pt: 'A Central Documental produz dois relatórios distintos: o Relatório Técnico (para uso clínico do terapeuta, contendo todas as métricas ANSAE/RHEN e geometrias ativas) e o Guia de Orientação ao Consulente / Tutor (redigido em linguagem acolhedora e orientativa). Ambos podem ser exportados em PDF A4 oficial, DOCX editável ou compartilhados via WhatsApp.',
      en: 'The Document Center produces two distinct reports: the Technical Report (for clinical use by the therapist, containing all ANSAE/RHEN metrics and active geometries) and the Client / Tutor Guidance Guide (written in a welcoming, guiding tone). Both can be exported as official A4 PDF, editable DOCX, or shared via WhatsApp.',
      es: 'El Centro Documental produce dos informes distintos: el Informe Técnico (para uso clínico del terapeuta, con todas las métricas ANSAE/RHEN y geometrías activas) y la Guía de Orientación al Consultante / Tutor (redactada en un tono acogedor y orientativo). Ambos se pueden exportar en PDF A4 oficial, DOCX editable o compartir por WhatsApp.',
    },
    steps: {
      pt: [
        '1. Acesse a aba Documentos no menu superior.',
        '2. Alterne entre as abas Relatório Técnico e Guia de Orientação ao Consulente.',
        '3. Selecione o idioma de saída desejado (PT, EN ou ES).',
        '4. Clique em "Baixar .PDF Oficial", "Baixar .DOCX" ou "Compartilhar Resumo no WhatsApp".',
      ],
      en: [
        '1. Access the Documents tab in the top menu.',
        '2. Switch between the Technical Report and Client Guidance Guide tabs.',
        '3. Select the desired output language (PT, EN, or ES).',
        '4. Click "Download Official .PDF", "Download .DOCX", or "Share Summary on WhatsApp".',
      ],
      es: [
        '1. Acceda a la pestaña Documentos en el menú superior.',
        '2. Alterne entre las pestañas Informe Técnico y Guía de Orientación al Consultante.',
        '3. Seleccione el idioma de salida deseado (PT, EN o ES).',
        '4. Haga clic en "Descargar .PDF Oficial", "Descargar .DOCX" o "Compartir Resumen en WhatsApp".',
      ],
    },
  },
  {
    id: 'auto-save-backup',
    category: 'dashboard',
    title: {
      pt: 'Auto-Save, Recuperação em Segundo Plano e Exportação/Backup de Dados',
      en: 'Auto-Save, Background Recovery, and Data Export / Backup',
      es: 'Auto-Save, Recuperación en Segundo Plano y Exportación/Copia de Seguridad',
    },
    keywords: ['auto-save', 'salvamento', 'backup', 'restaurar', 'json', 'recuperacao', 'salas ativas', 'segundo plano'],
    explanation: {
      pt: 'O Maestro Quântico salva automaticamente todas as alterações no armazenamento local do navegador (LocalStorage) em tempo real. A central de Salas Ativas monitora cronômetros e janelas de transição em segundo plano, e a ferramenta de Backup Completo permite exportar e restaurar todos os prontuários, biômetros e kits em um único arquivo .json.',
      en: 'Maestro Quântico automatically saves all changes to the browser\'s local storage (LocalStorage) in real-time. The Active Rooms center monitors countdowns and transition windows in the background, and the Full Backup tool allows exporting and restoring all records, biometers, and kits into a single .json file.',
      es: 'Maestro Quântico guarda automáticamente todos los cambios en el almacenamiento local del navegador (LocalStorage) en tiempo real. El centro de salas activas monitorea temporizadores y ventanas de transición en segundo plano, y la herramienta de copia de seguridad completa permite exportar y restaurar todos los expedientes, biómetros y kits en un solo archivo .json.',
    },
    steps: {
      pt: [
        '1. Observe o indicador "☁️ Salvo automaticamente" no cabeçalho superior durante o preenchimento.',
        '2. No menu "Backup / Sinc." no topo, clique em "Exportar Cópia de Segurança (.json)" para salvar seus dados.',
        '3. Para migrar ou restaurar em outro dispositivo, utilize o botão "Restaurar Backup" escolhendo entre os modos Mesclar ou Substituir.',
      ],
      en: [
        '1. Notice the "☁️ Auto-saved" indicator in the top header while working.',
        '2. In the "Backup / Sync" menu at the top, click "Export Backup (.json)" to save your data.',
        '3. To migrate or restore on another device, use the "Restore Backup" button choosing between Merge or Replace modes.',
      ],
      es: [
        '1. Observe el indicador "☁️ Guardado automático" en el encabezado superior mientras trabaja.',
        '2. En el menú "Backup / Sinc." en la parte superior, haga clic en "Exportar Copia de Seguridad (.json)" para guardar sus datos.',
        '3. Para migrar o restaurar en otro dispositivo, use el botón "Restaurar Backup" eligiendo entre los modos Mezclar o Reemplazar.',
      ],
    },
  },
  {
    id: 'entrelacamento-e-selamento',
    category: 'quantum-table',
    title: {
      pt: 'Entrelaçamento e Selamento Energético',
      en: 'Entanglement and Energy Sealing',
      es: 'Entrelazamiento y Sellado Energético',
    },
    keywords: ['entrelacamento', 'selamento', 'preparacao', 'testemunho', 'mesa fisica'],
    explanation: {
      pt: 'Representa o momento de fechamento da preparação: após posicionar o testemunho na mesa física e conferir as geometrias selecionadas, o terapeuta formaliza o início do acompanhamento para registro no painel.',
      en: 'Represents the preparation closing moment: after positioning the witness on the physical board and reviewing selected geometries, the therapist formalizes the start of monitoring for panel registration.',
      es: 'Representa el momento de cierre de la preparación: tras posicionar el testigo en la mesa física y verificar las geometrías seleccionadas, el terapeuta formaliza el inicio del seguimiento para su registro en el panel.',
    },
    steps: {
      pt: [
        '1. Verifique se o testemunho informacional está preenchido corretamente.',
        '2. Posicione fisicamente o testemunho na mesa se estiver operando com suporte físico.',
        '3. Conclua com o ancoragem para iniciar formalmente o ciclo do interagente.',
      ],
      en: [
        '1. Verify if the informational witness is filled out correctly.',
        '2. Physically position the witness on the board if operating with physical support.',
        '3. Conclude with anchoring to formally start the interagent cycle.',
      ],
      es: [
        '1. Verifique que el testigo informacional esté completo correctamente.',
        '2. Posicione físicamente el testigo en la mesa si opera con soporte físico.',
        '3. Concluya con el anclaje para iniciar formalmente el ciclo del consultante.',
      ],
    },
  },
  {
    id: 'ancorar-intencao-colapsar-onda',
    category: 'quantum-table',
    title: {
      pt: 'Ancorar Intenção e Colapsar Onda (Ativação da Sala)',
      en: 'Anchor Intention & Collapse Wave (Room Activation)',
      es: 'Anclar Intención & Colapsar Onda (Activación de Sala)',
    },
    keywords: ['ancorar', 'intencao', 'colapsar', 'onda', 'cronometro', 'dashboard', 'sala quântica'],
    explanation: {
      pt: 'Linguagem simbólica da radiônica para o momento em que o terapeuta conclui a intenção mental e verbal na bancada. No sistema digital, clicar neste botão registra o horário de início, ativa o cronômetro da sala no Dashboard e organiza o acompanhamento do ciclo (não há emissão física pelo servidor).',
      en: 'Radionic symbolic language for the moment the therapist concludes mental and verbal intention at the bench. In the digital system, clicking this button records the start time, activates the room stopwatch on the Dashboard, and organizes cycle monitoring (there is no physical server emission).',
      es: 'Lenguaje simbólico de la radiónica para el momento en que el terapeuta concluye la intención mental y verbal en la mesa. En el sistema digital, hacer clic en este botón registra la hora de inicio, activa el cronógrafo de la sala en el Dashboard y organiza el seguimiento del ciclo (no hay emisión física por el servidor).',
    },
    steps: {
      pt: [
        '1. Conclua a seleção de gráficos e remédios sutis na Mesa Radiônica.',
        '2. Sintonize mentalmente com a intenção terapêutica.',
        '3. Clique em Ancorar Intenção e Colapsar Onda para iniciar o cronômetro, salvar o registro nas Salas Ativas e dar início ao ciclo.',
      ],
      en: [
        '1. Complete the selection of charts and subtle remedies on the Radionic Board.',
        '2. Tune in mentally with the therapeutic intention.',
        '3. Click Anchor Intention & Collapse Wave to start the stopwatch, save the record in Active Rooms, and begin the cycle.',
      ],
      es: [
        '1. Complete la selección de gráficos y remedios sutiles en la Mesa Radiónica.',
        '2. Sintonice mentalmente con la intención terapéutica.',
        '3. Haga clic en Anclar Intención y Colapsar Onda para iniciar el cronómetro, guardar el registro en Salas Activas e iniciar el ciclo.',
      ],
    },
  },
  {
    id: 'remedios-sutis-posologia',
    category: 'quantum-table',
    title: {
      pt: 'Remédios Sutis Programados & Regimes de Posologia (Contínuo e Diário)',
      en: 'Programmed Subtle Remedies & Posology Regimes (Continuous & Daily)',
      es: 'Remedios Sutiles Programados & Regímenes de Posología (Continuo y Diario)',
    },
    keywords: ['remedios', 'sutis', 'florais', 'posologia', 'continuo', 'diario', 'fracionado', 'alarmes'],
    explanation: {
      pt: 'Permite programar remédios sutis (Florais de Bach, Saint Germain, Fitoenergética, etc.) com regimes contínuos ou diários/fracionados (ex.: 1 hora por dia durante 25 dias), calculando automaticamente horários de referência, alarmes persistentes e relatórios para impressão física.',
      en: 'Allows programming subtle remedies (Bach Flowers, Saint Germain, Phytoenergetics, etc.) with continuous or daily/fractionated regimens (e.g., 1 hour per day for 25 days), automatically calculating reference times, persistent alarms, and physical print reports.',
      es: 'Permite programar remedios sutiles (Flores de Bach, Saint Germain, Fitoenergética, etc.) con regímenes continuos o diarios/fracionados (ej.: 1 hora al día durante 25 días), calculando automáticamente horarios de referencia, alarmas persistentes y reportes para impresión física.',
    },
    steps: {
      pt: [
        '1. Selecione a categoria e os florais desejados na Mesa Radiônica.',
        '2. No bloco de Posologia Sutil, escolha entre Modo Contínuo ou Modo Diário / Fracionado.',
        '3. Defina duração, dias e horário de referência para alarmes e lembretes.',
        '4. Ative a emissão quântica e utilize os botões de impressão de testemunhos ou cópia de comandos.',
      ],
      en: [
        '1. Select the category and desired remedies on the Radionic Board.',
        '2. In the Subtle Posology block, choose between Continuous Mode or Daily / Fractionated Mode.',
        '3. Set duration, days, and reference time for alarms and reminders.',
        '4. Activate quantum emission and use the witness printing or command copying buttons.',
      ],
      es: [
        '1. Seleccione la categoría y los remedios deseados en la Mesa Radiónica.',
        '2. En el bloque de Posología Sutil, elija entre Modo Continuo o Modo Diario / Fraccionado.',
        '3. Defina duración, días y hora de referencia para alarmas y recordatorios.',
        '4. Active la emisión cuántica y utilice los botones de impresión de testigos o copiado de comandos.',
      ],
    },
  },
  {
    id: 'escuta-ativa-ai',
    category: 'anamnesis',
    title: {
      pt: 'Escuta Ativa & Copiloto IA de Anamnese',
      en: 'Active Listening & AI Copilot for Anamnesis',
      es: 'Escucha Activa & Copiloto IA de Anamnese',
    },
    keywords: ['escuta', 'ativa', 'copiloto', 'ia', 'anamnese', 'insights', 'transcricao'],
    explanation: {
      pt: 'A Escuta Ativa com Copiloto IA analisa o relato livre da queixa do interagente, extraindo automaticamente insights clínicos, focos prioritários, sugestões de florais e recomendações de gráficos radiônicos para acelerar o preenchimento da anamnese.',
      en: 'Active Listening with AI Copilot analyzes the interagent free-text complaint, automatically extracting clinical insights, priority focuses, floral suggestions, and radionic chart recommendations to speed up anamnesis filling.',
      es: 'La Escucha Activa con Copiloto IA analiza el relato libre de la queja del consultante, extrayendo automáticamente ideas clínicas, enfoques prioritarios, sugerencias florales y recomendaciones de gráficos radiónicos.',
    },
    steps: {
      pt: [
        '1. Na aba Anamnese, clique em "Escuta Ativa & Copiloto IA".',
        '2. Digite ou cole o relato do interagente (ou utilize o microfone se disponível).',
        '3. Clique em analisar para que o sistema extraia insights e sugira caminhos terapêuticos.',
      ],
      en: [
        '1. On the Anamnesis tab, click "Active Listening & AI Copilot".',
        '2. Type or paste the interagent statement (or use microphone if available).',
        '3. Click analyze for the system to extract insights and suggest therapeutic paths.',
      ],
      es: [
        '1. En la pestaña Anamnesis, haga clic en "Escucha Activa & Copiloto IA".',
        '2. Escriba o pegue el relato del consultante (o use el micrófono si está disponible).',
        '3. Haga clic en analizar para que el sistema extraiga ideas y sugiera caminos terapéuticos.',
      ],
    },
  },
];
