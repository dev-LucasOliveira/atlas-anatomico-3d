export const LAB_REGIONS = [
  { id: 'all', label: 'Todos', labels: { pt: 'Todos', en: 'All', la: 'Omnia' } },
  {
    id: 'head_neck',
    label: 'Cabeça & Pescoço',
    labels: { pt: 'Cabeça & Pescoço', en: 'Head & Neck', la: 'Caput et Collum' },
  },
  { id: 'neuro', label: 'Neuro', labels: { pt: 'Neuro', en: 'Neuro', la: 'Neuro' } },
  {
    id: 'thorax_heart',
    label: 'Tórax & Coração',
    labels: { pt: 'Tórax & Coração', en: 'Thorax & Heart', la: 'Thorax et Cor' },
  },
  {
    id: 'abdomen_pelvis',
    label: 'Abdome & Pelve',
    labels: { pt: 'Abdome & Pelve', en: 'Abdomen & Pelvis', la: 'Abdomen et Pelvis' },
  },
  { id: 'limbs', label: 'Membros', labels: { pt: 'Membros', en: 'Limbs', la: 'Membra' } },
];

export const LAB_SPECIMENS = [
  {
    id: 'head_sagittal',
    title: {
      pt: 'Cabeça & Nariz (Corte Sagital)',
      en: 'Head & Nasal Cavity (Sagittal)',
      la: 'Caput et Cavitas Nasi (Sectio Sagittalis)',
    },
    subtitle: {
      pt: 'Seios paranasais, conchas nasais, faringe, palato e encéfalo em corte mediano.',
      en: 'Paranasal sinuses, nasal conchae, pharynx, palate, and encephalon in midsagittal section.',
      la: 'Sinus paranasales, conchae nasales, pharynx, palatum et encephalon in sectione mediana.',
    },
    region: 'head_neck',
    type: {
      pt: 'Corte Sagital',
      en: 'Sagittal Section',
      la: 'Sectio Sagittalis',
    },
    modelPath: '/models/sections/head-sagittal.glb',
    thumbnail: '/thumbnails/head-sagittal.webp',
    tags: [
      'cabeça',
      'pescoço',
      'nariz',
      'cavidade nasal',
      'seios paranasais',
      'faringe',
      'corte sagital',
      'otorrino',
      'vias aéreas',
    ],
    targetHeight: 1.05,
    rotationY: -Math.PI / 2,
    defaultCamera: {
      position: [0, 0.92, 1.55],
      target: [0, 0.9, 0],
    },
    credits: {
      title: 'Man Hummus',
      author: 'AnatomyNUIG',
      source: 'Sketchfab',
      license: 'CC BY 4.0',
      url: 'https://sketchfab.com/3d-models/man-hummus-f799d3a3ef4045778f6af8a711646ad2',
    },
    pins: [
      {
        id: 'sec:head:frontal_sinus',
        number: 1,
        pin2d: [-0.21, 1.19],
        names: { pt: 'Seio Frontal', en: 'Frontal Sinus', la: 'Sinus frontalis' },
        summary:
          'Cavidade pneumática localizada no osso frontal, acima das órbitas, revestida por mucosa respiratória.',
        function:
          'Reduz o peso do crânio, aquece e umidifica o ar inspirado e atua na ressonância vocal.',
      },
      {
        id: 'sec:head:sphenoid_sinus',
        number: 2,
        pin2d: [-0.06, 1.09],
        names: { pt: 'Seio Esfenoidal', en: 'Sphenoid Sinus', la: 'Sinus sphenoidalis' },
        summary:
          'Cavidade paranasal situada no corpo do osso esfenoide, logo abaixo da sela turca e da hipófise.',
        function:
          'Drena no recesso esfenoetmoidal e mantém relação anatômica crítica com a hipófise e o nervo óptico.',
      },
      {
        id: 'sec:head:superior_concha',
        number: 3,
        pin2d: [-0.14, 1.09],
        names: {
          pt: 'Concha Nasal Superior',
          en: 'Superior Nasal Concha',
          la: 'Concha nasalis superior',
        },
        summary: 'Projeção óssea superior do osso etmoide na parede lateral da cavidade nasal.',
        function:
          'Delimita o meato nasal superior, onde drenam as células etmoidais posteriores, e auxilia na olfação.',
      },
      {
        id: 'sec:head:middle_concha',
        number: 4,
        pin2d: [-0.14, 1.05],
        names: {
          pt: 'Concha Nasal Média',
          en: 'Middle Nasal Concha',
          la: 'Concha nasalis media',
        },
        summary: 'Projeção intermediária do osso etmoide recoberta por mucosa respiratória.',
        function:
          'Recobre o meato nasal médio, principal via de drenagem dos seios frontal, maxilar e etmoidais anteriores.',
      },
      {
        id: 'sec:head:inferior_concha',
        number: 5,
        pin2d: [-0.15, 1.01],
        names: {
          pt: 'Concha Nasal Inferior',
          en: 'Inferior Nasal Concha',
          la: 'Concha nasalis inferior',
        },
        summary: 'Osso independente situado na porção inferior da parede lateral da cavidade nasal.',
        function:
          'Aumenta a superfície de contato com o ar e recobre o meato nasal inferior (drenagem do ducto nasolacrimal).',
      },
      {
        id: 'sec:head:nasopharynx',
        number: 6,
        pin2d: [-0.04, 0.98],
        names: {
          pt: 'Parte Nasal da Faringe (Nasofaringe)',
          en: 'Nasopharynx',
          la: 'Pars nasalis pharyngis',
        },
        summary:
          'Porção superior da faringe localizada posteriormente às coanas e acima do palato mole.',
        function:
          'Conduz o ar da cavidade nasal para a orofaringe e abriga a tonsila faríngea e o óstio da tuba auditiva.',
      },
      {
        id: 'sec:head:auditory_tube',
        number: 7,
        pin2d: [-0.07, 1.01],
        names: {
          pt: 'Óstio Faríngeo da Tuba Auditiva',
          en: 'Pharyngeal Opening of Auditory Tube',
          la: 'Ostium pharyngeum tubae auditivae',
        },
        summary: 'Abertura localizada na parede lateral da nasofaringe, delimitada pelo toro tubário.',
        function:
          'Comunica a nasofaringe com a cavidade timpânica, equalizando a pressão na orelha média.',
      },
      {
        id: 'sec:head:palate',
        number: 8,
        pin2d: [-0.16, 0.95],
        names: {
          pt: 'Palato Duro e Palato Mole',
          en: 'Hard and Soft Palate',
          la: 'Palatum durum et molle',
        },
        summary:
          'Teto da cavidade oral que a separa da cavidade nasal; anterior ósseo (duro) e posterior muscular (mole).',
        function:
          'Separa as vias digestória e respiratória; o palato mole eleva-se na deglutição para fechar a nasofaringe.',
      },
      {
        id: 'sec:head:tongue',
        number: 9,
        pin2d: [-0.15, 0.89],
        names: { pt: 'Língua', en: 'Tongue', la: 'Lingua' },
        summary:
          'Órgão muscular móvel no assoalho da cavidade oral composto por músculos intrínsecos e extrínsecos.',
        function: 'Participa da mastigação, gustação, deglutição e articulação da fala.',
      },
      {
        id: 'sec:head:corpus_callosum',
        number: 10,
        pin2d: [0.04, 1.21],
        names: { pt: 'Corpo Caloso', en: 'Corpus Callosum', la: 'Corpus callosum' },
        summary: 'Maior comissura de substância branca do encéfalo (rostro, joelho, tronco e esplênio).',
        function:
          'Integra e coordena informações sensitivas, motoras e cognitivas entre os hemisférios cerebrais direito e esquerdo.',
      },
      {
        id: 'sec:head:third_ventricle',
        number: 11,
        pin2d: [0.03, 1.15],
        names: { pt: 'Terceiro Ventrículo', en: 'Third Ventricle', la: 'Ventriculus tertius' },
        summary: 'Cavidade mediana estreita do diencéfalo situada entre os dois tálamos.',
        function:
          'Recebe líquor dos ventrículos laterais (forame interventricular) e drena para o aqueduto do mesencéfalo.',
      },
      {
        id: 'sec:head:pons',
        number: 12,
        pin2d: [0.03, 1.09],
        names: { pt: 'Ponte', en: 'Pons', la: 'Pons' },
        summary: 'Porção média e anterior proeminente do tronco encefálico, entre o mesencéfalo e o bulbo.',
        function:
          'Conecta o córtex cerebral ao cerebelo, abriga núcleos de nervos cranianos (V–VIII) e participa do controle respiratório.',
      },
      {
        id: 'sec:head:medulla',
        number: 13,
        pin2d: [0.06, 1.02],
        names: {
          pt: 'Bulbo (Medula Oblonga)',
          en: 'Medulla Oblongata',
          la: 'Medulla oblongata',
        },
        summary: 'Porção inferior do tronco encefálico, contínua com a medula espinal no forame magno.',
        function:
          'Controla funções vitais autonômicas (frequência cardíaca, pressão arterial e respiração) e reflexos de deglutição/tosse.',
      },
      {
        id: 'sec:head:cerebellum',
        number: 14,
        pin2d: [0.14, 1.06],
        names: { pt: 'Cerebelo (Árvore da Vida)', en: 'Cerebellum', la: 'Cerebellum' },
        summary:
          'Localizado na fossa posterior, exibe no corte sagital a substância branca ramificada ("arbor vitae").',
        function: 'Coordena equilíbrio, postura, tônus muscular e precisão dos movimentos motores.',
      },
    ],
  },
  {
    id: 'brain_midsagittal',
    title: {
      pt: 'Encéfalo Vascular (Corte Mediano)',
      en: 'Vascular Brain (Midsagittal)',
      la: 'Encephalon Vasculare (Sectio Mediana)',
    },
    subtitle: {
      pt: 'Irrigação arterial medial, corpo caloso, ventrículos, tronco encefálico e cerebelo.',
      en: 'Medial arterial supply, corpus callosum, ventricles, brainstem, and cerebellum.',
      la: 'Irrigatio arterialis medialis, corpus callosum, ventriculi, truncus encephali et cerebellum.',
    },
    region: 'neuro',
    type: {
      pt: 'Corte Mediano Vascular',
      en: 'Vascular Midsagittal',
      la: 'Sectio Mediana Vascularis',
    },
    modelPath: '/models/sections/brain-midsagittal.glb',
    thumbnail: '/thumbnails/brain-midsagittal.webp',
    tags: [
      'neuro',
      'neuroanatomia',
      'encéfalo',
      'cérebro',
      'vascular',
      'artérias',
      'corte mediano',
      'tronco encefálico',
      'cerebelo',
    ],
    targetHeight: 0.95,
    rotationY: 0,
    defaultCamera: {
      position: [0, 0.92, 1.45],
      target: [0, 0.9, 0],
    },
    credits: {
      title: 'Vascular Brain Model - Midsagittal Section',
      author: 'larevalo',
      source: 'Sketchfab',
      license: 'CC BY 4.0',
      url: 'https://sketchfab.com/3d-models/vascular-brain-model---midsagittal-section-e9b73c9fa3d3485aa7ac0b0797ea1e0b',
    },
    pins: [
      {
        id: 'sec:brain:aca',
        number: 1,
        pin2d: [-0.14, 1.07],
        names: {
          pt: 'Artéria Cerebral Anterior / Pericalosa',
          en: 'Anterior Cerebral / Pericallosal Artery',
          la: 'Arteria cerebri anterior',
        },
        summary: 'Ramo terminal da artéria carótida interna que contorna o joelho e o tronco do corpo caloso.',
        function:
          'Irriga a face medial dos lobos frontal e parietal (incluindo a área motora/sensitiva do membro inferior).',
      },
      {
        id: 'sec:brain:corpus_callosum',
        number: 2,
        pin2d: [-0.04, 1.05],
        names: { pt: 'Corpo Caloso', en: 'Corpus Callosum', la: 'Corpus callosum' },
        summary: 'Feixe espesso de fibras comissurais dividido em rostro, joelho, tronco e esplênio.',
        function: 'Comunicação inter-hemisférica entre áreas corticais homólogas.',
      },
      {
        id: 'sec:brain:fornix',
        number: 3,
        pin2d: [-0.02, 0.99],
        names: { pt: 'Fórnix', en: 'Fornix', la: 'Fornix' },
        summary:
          'Feixe arqueado de fibras de substância branca situado abaixo do corpo caloso e do septo pelúcido.',
        function:
          'Principal via eferente do hipocampo para os corpos mamilares, essencial na consolidação da memória.',
      },
      {
        id: 'sec:brain:thalamus',
        number: 4,
        pin2d: [-0.01, 0.93],
        names: { pt: 'Tálamo e Aderência Intertalâmica', en: 'Thalamus', la: 'Thalamus' },
        summary: 'Grande massa ovoide de substância cinzenta que forma a parede lateral do terceiro ventrículo.',
        function:
          'Estação de retransmissão e filtragem de quase todas as vias sensitivas (exceto olfação) para o córtex.',
      },
      {
        id: 'sec:brain:midbrain',
        number: 5,
        pin2d: [0.01, 0.85],
        names: {
          pt: 'Mesencéfalo e Aqueduto Cerebral',
          en: 'Midbrain & Cerebral Aqueduct',
          la: 'Mesencephalon',
        },
        summary: 'Segmento superior do tronco encefálico com colículos superiores/inferiores e aqueduto de Sylvius.',
        function:
          'Reflexos visuais e auditivos, controle oculomotor (NC III e IV) e passagem de líquor ao 4º ventrículo.',
      },
      {
        id: 'sec:brain:pons',
        number: 6,
        pin2d: [-0.03, 0.77],
        names: { pt: 'Ponte', en: 'Pons', la: 'Pons' },
        summary: 'Porção média do tronco encefálico situada anteriormente ao quarto ventrículo.',
        function: 'Via de comunicação córtico-ponto-cerebelar e sede de núcleos dos nervos cranianos V a VIII.',
      },
      {
        id: 'sec:brain:medulla',
        number: 7,
        pin2d: [0.03, 0.65],
        names: {
          pt: 'Bulbo (Medula Oblonga)',
          en: 'Medulla Oblongata',
          la: 'Medulla oblongata',
        },
        summary: 'Segmento caudal do tronco encefálico contínuo com a medula espinal.',
        function: 'Centros vitais cardiorrespiratórios e decussação das pirâmides motoras.',
      },
      {
        id: 'sec:brain:fourth_ventricle',
        number: 8,
        pin2d: [0.05, 0.78],
        names: { pt: 'Quarto Ventrículo', en: 'Fourth Ventricle', la: 'Ventriculus quartus' },
        summary: 'Cavidade em forma de tenda entre a ponte/bulbo (anterior) e o cerebelo (posterior).',
        function:
          'Drena o líquor para o espaço subaracnóideo pelas aberturas mediana (Magendie) e laterais (Luschka).',
      },
      {
        id: 'sec:brain:cerebellum',
        number: 9,
        pin2d: [0.14, 0.75],
        names: { pt: 'Cerebelo (Árvore da Vida)', en: 'Cerebellum', la: 'Cerebellum' },
        summary: 'Corte mediano do verme cerebelar mostrando as folhas corticais e a substância branca central.',
        function: 'Equilíbrio, coordenação motora fina e aprendizagem motora.',
      },
      {
        id: 'sec:brain:calcarine',
        number: 10,
        pin2d: [0.24, 0.92],
        names: {
          pt: 'Sulco Calcarino (Lobo Occipital)',
          en: 'Calcarine Sulcus',
          la: 'Sulcus calcarinus',
        },
        summary: 'Sulco profundo na face medial do lobo occipital, entre o cúneo e o giro lingual.',
        function: 'Localização do córtex visual primário (área 17 de Brodmann).',
      },
    ],
  },
];

const REGION_MAP = Object.fromEntries(LAB_REGIONS.map((r) => [r.id, r]));

const LAB_REGION_TO_CATALOG_SYSTEM = {
  neuro: 'nervous',
  thorax_heart: 'organs',
  abdomen_pelvis: 'organs',
  head_neck: 'organs',
  limbs: 'muscular',
};

const LAB_REGION_TO_CATALOG_REGION = {
  head_neck: 'head',
  neuro: 'head',
  thorax_heart: 'trunk',
  abdomen_pelvis: 'trunk',
  limbs: 'upper_limb',
};

export function normalizeLabSearchText(text) {
  return (text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function getLabRegionLabel(regionId, language = 'pt') {
  const region = REGION_MAP[regionId];
  if (!region) return regionId ?? '';
  return region.labels?.[language] ?? region.labels?.pt ?? region.label ?? '';
}

export function getSpecimenTitle(specimen, language = 'pt') {
  if (!specimen) return '';
  if (typeof specimen.title === 'string') return specimen.title;
  return specimen.title?.[language] ?? specimen.title?.pt ?? '';
}

export function getSpecimenSubtitle(specimen, language = 'pt') {
  if (!specimen?.subtitle) return '';
  if (typeof specimen.subtitle === 'string') return specimen.subtitle;
  return specimen.subtitle?.[language] ?? specimen.subtitle?.pt ?? '';
}

export function getSpecimenType(specimen, language = 'pt') {
  if (!specimen?.type) return '';
  if (typeof specimen.type === 'string') return specimen.type;
  return specimen.type?.[language] ?? specimen.type?.pt ?? '';
}

export function getLabSpecimenById(id) {
  return LAB_SPECIMENS.find((specimen) => specimen.id === id) ?? null;
}

export function labPinToCatalogEntry(specimen, pin) {
  if (!specimen || !pin) return null;
  return {
    id: pin.id,
    system: LAB_REGION_TO_CATALOG_SYSTEM[specimen.region] ?? 'organs',
    region: LAB_REGION_TO_CATALOG_REGION[specimen.region] ?? 'head',
    names: pin.names,
    summary: { pt: pin.summary, en: pin.summary, la: pin.summary },
    functionText: { pt: pin.function, en: pin.function, la: pin.function },
    connections: [],
    isSectionStructure: true,
    sectionPieceId: specimen.id,
  };
}

export function labSpecimenToCatalogEntry(specimen) {
  if (!specimen) return null;
  const titleObj =
    typeof specimen.title === 'string'
      ? { pt: specimen.title, en: specimen.title, la: specimen.title }
      : specimen.title;
  const pinNames = (specimen.pins ?? []).map((p) => p.names?.pt).filter(Boolean).join(', ');
  const subtitlePt = getSpecimenSubtitle(specimen, 'pt');
  const subtitleEn = getSpecimenSubtitle(specimen, 'en');
  const subtitleLa = getSpecimenSubtitle(specimen, 'la');
  const summaryPt = subtitlePt
    ? `${subtitlePt}${pinNames ? ` Estruturas mapeadas: ${pinNames}.` : ''}`
    : pinNames;
  const typePt = getSpecimenType(specimen, 'pt');
  const typeEn = getSpecimenType(specimen, 'en');
  const typeLa = getSpecimenType(specimen, 'la');
  return {
    id: `lab-specimen:${specimen.id}`,
    system: LAB_REGION_TO_CATALOG_SYSTEM[specimen.region] ?? 'organs',
    region: LAB_REGION_TO_CATALOG_REGION[specimen.region] ?? 'head',
    names: titleObj,
    summary: { pt: summaryPt, en: subtitleEn || summaryPt, la: subtitleLa || summaryPt },
    functionText: {
      pt: `Peça anatômica de laboratório (${typePt}) da região ${getLabRegionLabel(specimen.region, 'pt')}.`,
      en: `Laboratory anatomical specimen (${typeEn}) — ${getLabRegionLabel(specimen.region, 'en')}.`,
      la: `Specimen anatomicum (${typeLa}).`,
    },
    connections: [],
    isSectionStructure: true,
    sectionPieceId: specimen.id,
  };
}

export function searchLabSpecimens(specimens = LAB_SPECIMENS, { query = '', region = 'all' } = {}) {
  const normalizedQuery = normalizeLabSearchText(query.trim());

  return specimens
    .filter((specimen) => region === 'all' || specimen.region === region)
    .map((specimen) => {
      if (!normalizedQuery) {
        return { specimen, matchedPins: [] };
      }

      const titleFields =
        typeof specimen.title === 'string'
          ? [specimen.title]
          : [specimen.title?.pt, specimen.title?.en, specimen.title?.la];

      const subtitleFields =
        typeof specimen.subtitle === 'string'
          ? [specimen.subtitle]
          : [specimen.subtitle?.pt, specimen.subtitle?.en, specimen.subtitle?.la];

      const typeFields =
        typeof specimen.type === 'string'
          ? [specimen.type]
          : [specimen.type?.pt, specimen.type?.en, specimen.type?.la];

      const specimenHaystack = normalizeLabSearchText(
        [
          ...titleFields,
          ...subtitleFields,
          ...typeFields,
          specimen.region,
          getLabRegionLabel(specimen.region, 'pt'),
          getLabRegionLabel(specimen.region, 'en'),
          getLabRegionLabel(specimen.region, 'la'),
          ...(specimen.tags ?? []),
        ].join(' '),
      );

      const matchedPins = (specimen.pins ?? []).filter((pin) => {
        const pinHaystack = normalizeLabSearchText(
          [pin.names?.pt, pin.names?.en, pin.names?.la, pin.summary, pin.function].join(' '),
        );
        return pinHaystack.includes(normalizedQuery);
      });

      const matchesSpecimen = specimenHaystack.includes(normalizedQuery);

      if (!matchesSpecimen && matchedPins.length === 0) {
        return null;
      }

      return { specimen, matchedPins };
    })
    .filter(Boolean);
}
