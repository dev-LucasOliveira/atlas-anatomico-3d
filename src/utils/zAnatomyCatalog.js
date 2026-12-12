const ORDINALS_PT = {
  First: 'Primeiro(a)',
  Second: 'Segundo(a)',
  Third: 'Terceiro(a)',
  Fourth: 'Quarto(a)',
  Fifth: 'Quinto(a)',
  Sixth: 'Sexto(a)',
  Seventh: 'Sétimo(a)',
  Eighth: 'Oitavo(a)',
  Ninth: 'Nono(a)',
  Tenth: 'Décimo(a)',
  Eleventh: 'Décimo(a) Primeiro(a)',
  Twelfth: 'Décimo(a) Segundo(a)',
};

const ORDINALS_EN = {
  First: '1st',
  Second: '2nd',
  Third: '3rd',
  Fourth: '4th',
  Fifth: '5th',
  Sixth: '6th',
  Seventh: '7th',
  Eighth: '8th',
  Ninth: '9th',
  Tenth: '10th',
  Eleventh: '11th',
  Twelfth: '12th',
};

const EXACT_BONE_TRANSLATIONS = {
  Incus: { pt: 'Bigorna (Ossículo)', la: 'Incus', region: 'head', group: 'ear' },
  Malleus: { pt: 'Martelo (Ossículo)', la: 'Malleus', region: 'head', group: 'ear' },
  Stapes: { pt: 'Estribo (Ossículo)', la: 'Stapes', region: 'head', group: 'ear' },
  Femur: { pt: 'Fêmur', la: 'Femur', region: 'lower_limb', group: 'lower_limb' },
  Fibula: { pt: 'Fíbula', la: 'Fibula', region: 'lower_limb', group: 'lower_limb' },
  Tibia: { pt: 'Tíbia', la: 'Tibia', region: 'lower_limb', group: 'lower_limb' },
  Patella: { pt: 'Patela', la: 'Patella', region: 'lower_limb', group: 'lower_limb' },
  'Hip bone': { pt: 'Osso do Quadril (Pelve)', la: 'Os coxae', region: 'trunk', group: 'pelvis' },
  Calcaneus: { pt: 'Calcâneo', la: 'Calcaneus', region: 'lower_limb', group: 'foot' },
  'Cuboid bone': { pt: 'Osso Cuboide', la: 'Os cuboideum', region: 'lower_limb', group: 'foot' },
  'Intermediate cuneiform bone': {
    pt: 'Osso Cuneiforme Intermédio',
    la: 'Os cuneiforme intermedium',
    region: 'lower_limb',
    group: 'foot',
  },
  'Lateral cuneiform bone': {
    pt: 'Osso Cuneiforme Lateral',
    la: 'Os cuneiforme laterale',
    region: 'lower_limb',
    group: 'foot',
  },
  'Medial cuneiform bone': {
    pt: 'Osso Cuneiforme Medial',
    la: 'Os cuneiforme mediale',
    region: 'lower_limb',
    group: 'foot',
  },
  'Navicular bone': { pt: 'Osso Navicular', la: 'Os naviculare', region: 'lower_limb', group: 'foot' },
  Talus: { pt: 'Tálus', la: 'Talus', region: 'lower_limb', group: 'foot' },
  'Sesamoid bones of foot': {
    pt: 'Ossos Sesamoides do Pé',
    la: 'Ossa sesamoidea pedis',
    region: 'lower_limb',
    group: 'foot',
  },
  Humerus: { pt: 'Úmero', la: 'Humerus', region: 'upper_limb', group: 'upper_limb' },
  Radius: { pt: 'Rádio', la: 'Radius', region: 'upper_limb', group: 'upper_limb' },
  Ulna: { pt: 'Ulna', la: 'Ulna', region: 'upper_limb', group: 'upper_limb' },
  Clavicle: { pt: 'Clavícula', la: 'Clavicula', region: 'upper_limb', group: 'shoulder' },
  Scapula: { pt: 'Escápula', la: 'Scapula', region: 'upper_limb', group: 'shoulder' },
  'Capitate bone': { pt: 'Osso Capitato', la: 'Os capitatum', region: 'upper_limb', group: 'hand' },
  'Hamate bone': { pt: 'Osso Hamato', la: 'Os hamatum', region: 'upper_limb', group: 'hand' },
  'Lunate bone': { pt: 'Osso Semilunar', la: 'Os lunatum', region: 'upper_limb', group: 'hand' },
  'Pisiform bone': { pt: 'Osso Pisiforme', la: 'Os pisiforme', region: 'upper_limb', group: 'hand' },
  'Scaphoid bone': { pt: 'Osso Escafoide', la: 'Os scaphoideum', region: 'upper_limb', group: 'hand' },
  'Trapezium bone': { pt: 'Osso Trapézio', la: 'Os trapezium', region: 'upper_limb', group: 'hand' },
  'Trapezoid bone': { pt: 'Osso Trapezoide', la: 'Os trapezoideum', region: 'upper_limb', group: 'hand' },
  'Triquetrum bone': { pt: 'Osso Piramidal', la: 'Os triquetrum', region: 'upper_limb', group: 'hand' },
  'Ethmoid bone': { pt: 'Osso Etmoide', la: 'Os ethmoidale', region: 'head', group: 'skull' },
  'Anterior cells of ethmoid bone': {
    pt: 'Células Etmoidais Anteriores',
    la: 'Cellulae ethmoidales anteriores',
    region: 'head',
    group: 'skull',
  },
  'Middle cells of ethmoid bone': {
    pt: 'Células Etmoidais Médias',
    la: 'Cellulae ethmoidales mediae',
    region: 'head',
    group: 'skull',
  },
  'Posterior cells of ethmoid bone': {
    pt: 'Células Etmoidais Posteriores',
    la: 'Cellulae ethmoidales posteriores',
    region: 'head',
    group: 'skull',
  },
  'Frontal bone': { pt: 'Osso Frontal', la: 'Os frontale', region: 'head', group: 'skull' },
  'Sinus of frontal bone': { pt: 'Seio Frontal', la: 'Sinus frontalis', region: 'head', group: 'skull' },
  'Inferior nasal concha bone': {
    pt: 'Concha Nasal Inferior',
    la: 'Concha nasalis inferior',
    region: 'head',
    group: 'skull',
  },
  'Lacrimal bone': { pt: 'Osso Lacrimal', la: 'Os lacrimale', region: 'head', group: 'skull' },
  Maxilla: { pt: 'Maxila', la: 'Maxilla', region: 'head', group: 'skull' },
  'Nasal bone': { pt: 'Osso Nasal', la: 'Os nasale', region: 'head', group: 'skull' },
  'Occipital bone': { pt: 'Osso Occipital', la: 'Os occipitale', region: 'head', group: 'skull' },
  'Palatine bone': { pt: 'Osso Palatino', la: 'Os palatinum', region: 'head', group: 'skull' },
  'Parietal bone': { pt: 'Osso Parietal', la: 'Os parietale', region: 'head', group: 'skull' },
  'Sphenoid bone': { pt: 'Osso Esfenoide', la: 'Os sphenoidale', region: 'head', group: 'skull' },
  'Sinus of sphenoid bone': { pt: 'Seio Esfenoidal', la: 'Sinus sphenoidalis', region: 'head', group: 'skull' },
  'Temporal bone': { pt: 'Osso Temporal', la: 'Os temporale', region: 'head', group: 'skull' },
  Vomer: { pt: 'Vômer', la: 'Vomer', region: 'head', group: 'skull' },
  'Zygomatic bone': { pt: 'Osso Zigomático', la: 'Os zygomaticum', region: 'head', group: 'skull' },
  'Hyoid bone': { pt: 'Osso Hioide', la: 'Os hyoideum', region: 'head', group: 'larynx' },
  Mandible: { pt: 'Mandíbula', la: 'Mandibula', region: 'head', group: 'skull' },
  'Arytenoid cartilage': {
    pt: 'Cartilagem Aritenoide',
    la: 'Cartilago arytenoidea',
    region: 'head',
    group: 'larynx',
  },
  'Corniculate cartilage': {
    pt: 'Cartilagem Corniculada',
    la: 'Cartilago corniculata',
    region: 'head',
    group: 'larynx',
  },
  'Cricoid cartilage': { pt: 'Cartilagem Cricoide', la: 'Cartilago cricoidea', region: 'head', group: 'larynx' },
  'Thyroid cartilage': {
    pt: 'Cartilagem Tireoide',
    la: 'Cartilago thyroidea',
    region: 'head',
    group: 'larynx',
  },
  'Lateral process of nasal septal cartilage': {
    pt: 'Cartilagem Nasal Lateral',
    la: 'Cartilago nasi lateralis',
    region: 'head',
    group: 'skull',
  },
  'Major alar cartilage': {
    pt: 'Cartilagem Alar Maior',
    la: 'Cartilago alaris major',
    region: 'head',
    group: 'skull',
  },
  'Nasal septal cartilage': {
    pt: 'Cartilagem do Septo Nasal',
    la: 'Cartilago septi nasi',
    region: 'head',
    group: 'skull',
  },
  'Body of sternum': { pt: 'Corpo do Esterno', la: 'Corpus sterni', region: 'trunk', group: 'thorax' },
  'Manubrium of sternum': { pt: 'Manúbrio do Esterno', la: 'Manubrium sterni', region: 'trunk', group: 'thorax' },
  'Xiphoid process': { pt: 'Processo Xifoide', la: 'Processus xiphoideus', region: 'trunk', group: 'thorax' },
  'Atlas (C1)': { pt: 'Atlas (Vértebra C1)', la: 'Atlas (C1)', region: 'head', group: 'spine' },
  'Axis (C2)': { pt: 'Áxis (Vértebra C2)', la: 'Axis (C2)', region: 'head', group: 'spine' },
  Sacrum: { pt: 'Sacro', la: 'Os sacrum', region: 'trunk', group: 'spine' },
  Coccyx: { pt: 'Cóccix', la: 'Os coccygis', region: 'trunk', group: 'spine' },
};

const GROUP_DESCRIPTIONS = {
  ear: {
    summary: {
      pt: 'Ossículo da orelha média localizado na cavidade timpânica do osso temporal.',
      en: 'Auditory ossicle located within the tympanic cavity of the temporal bone.',
    },
    functionText: {
      pt: 'Transmite e amplifica as vibrações sonoras da membrana timpânica até a janela oval da orelha interna.',
      en: 'Transmits and amplifies sound vibrations from the eardrum to the oval window of the inner ear.',
    },
  },
  skull: {
    summary: {
      pt: 'Estrutura óssea ou cartilaginosa integrante do crânio e do esqueleto facial.',
      en: 'Bony or cartilaginous structure forming part of the neurocranium or facial skeleton.',
    },
    functionText: {
      pt: 'Protege o encéfalo e órgãos sensoriais, estrutura as cavidades nasal e orbital e apoia a mastigação.',
      en: 'Protects the brain and sensory organs, shapes nasal and orbital cavities, and supports mastication.',
    },
  },
  larynx: {
    summary: {
      pt: 'Estrutura osteocartilaginosa da região anterior do pescoço ligada à laringe e à língua.',
      en: 'Osteocartilaginous structure in the anterior neck supporting the larynx and tongue.',
    },
    functionText: {
      pt: 'Mantém a via aérea aberta, participa da fonação (produção da voz) e auxilia na deglutição.',
      en: 'Keeps the airway patent, enables vocalization, and assists during swallowing.',
    },
  },
  teeth: {
    summary: {
      pt: 'Elemento dentário inserido no processo alveolar da maxila ou da mandíbula.',
      en: 'Tooth anchored within the alveolar socket of the maxilla or mandible.',
    },
    functionText: {
      pt: 'Realiza o corte, rasgamento ou trituração dos alimentos durante a mastigação.',
      en: 'Cuts, tears, or grinds food during mastication.',
    },
  },
  spine: {
    summary: {
      pt: 'Segmento ósseo da coluna vertebral articulado por discos intervertebrais e processos articulares.',
      en: 'Bony segment of the vertebral column articulated via intervertebral discs and facet joints.',
    },
    functionText: {
      pt: 'Sustenta a carga axial do corpo, permite mobilidade do tronco/pescoço e protege a medula espinal.',
      en: 'Bears axial body weight, enables trunk and neck mobility, and shields the spinal cord.',
    },
  },
  thorax: {
    summary: {
      pt: 'Componente ósseo ou cartilaginoso da caixa torácica anterior ou lateral.',
      en: 'Bony or cartilaginous component of the thoracic cage.',
    },
    functionText: {
      pt: 'Protege coração, pulmões e grandes vasos, além de permitir a expansão torácica na respiração.',
      en: 'Protects the heart, lungs, and great vessels while enabling chest expansion during breathing.',
    },
  },
  shoulder: {
    summary: {
      pt: 'Osso do cíngulo do membro superior (cintura escapular).',
      en: 'Bone of the pectoral (shoulder) girdle.',
    },
    functionText: {
      pt: 'Conecta o membro superior ao tronco e serve de âncora para os músculos do ombro e dorso.',
      en: 'Connects the upper limb to the trunk and anchors shoulder and back muscles.',
    },
  },
  upper_limb: {
    summary: {
      pt: 'Osso longo do membro superior entre o ombro, cotovelo e punho.',
      en: 'Long bone of the upper limb spanning the shoulder, elbow, and wrist.',
    },
    functionText: {
      pt: 'Atua como alavanca mecânica para posicionamento da mão e realização de movimentos finos e de força.',
      en: 'Acts as a lever for positioning the hand and performing both power and fine movements.',
    },
  },
  hand: {
    summary: {
      pt: 'Osso do carpo, metacarpo ou falange integrante do esqueleto da mão.',
      en: 'Carpal, metacarpal, or phalangeal bone forming the skeletal framework of the hand.',
    },
    functionText: {
      pt: 'Garante mobilidade, preensão de precisão e força para segurar e manipular objetos.',
      en: 'Provides dexterity, precision grip, and power grasp for manipulating objects.',
    },
  },
  pelvis: {
    summary: {
      pt: 'Osso plano e irregular formado pela fusão do ílio, ísquio e púbis no cíngulo pélvico.',
      en: 'Large irregular bone formed by fusion of the ilium, ischium, and pubis in the pelvic girdle.',
    },
    functionText: {
      pt: 'Transmite o peso do tronco aos membros inferiores e protege órgãos pélvicos.',
      en: 'Transfers trunk weight to the lower limbs and protects pelvic organs.',
    },
  },
  lower_limb: {
    summary: {
      pt: 'Osso principal de sustentação e alavanca do membro inferior.',
      en: 'Major weight-bearing and lever bone of the lower limb.',
    },
    functionText: {
      pt: 'Suporta o peso corporal em pé e possibilita locomoção, corrida e salto.',
      en: 'Supports upright body weight and enables walking, running, and jumping.',
    },
  },
  foot: {
    summary: {
      pt: 'Osso do tarso, metatarso ou falange integrante dos arcos plantares do pé.',
      en: 'Tarsal, metatarsal, or phalangeal bone forming the arches and toes of the foot.',
    },
    functionText: {
      pt: 'Absorve impactos, mantém o equilíbrio corporal e impulsiona a marcha.',
      en: 'Absorbs shock, maintains balance, and propels the body forward during gait.',
    },
  },
  muscle: {
    summary: {
      pt: 'Músculo esquelético estriado inserido por tendões ou aponeuroses para gerar força e movimento.',
      en: 'Striated skeletal muscle attaching via tendons or aponeuroses to produce force and movement.',
    },
    functionText: {
      pt: 'Contrai-se para movimentar articulações, manter a postura corporal e estabilizar segmentos ósseos.',
      en: 'Contracts to move joints, maintain posture, and stabilize skeletal segments.',
    },
  },
  fascia: {
    summary: {
      pt: 'Lâmina ou bainha de tecido conjuntivo fibroso (fáscia, septo, retináculo ou aponeurose) que envolve grupos musculares.',
      en: 'Fibrous connective tissue sheet (fascia, septum, retinaculum, or aponeurosis) enclosing muscle compartments.',
    },
    functionText: {
      pt: 'Compartimenta músculos, reduz atrito durante a contração e ancora tendões e vasos.',
      en: 'Compartmentalizes muscles, reduces friction during contraction, and anchors tendons and vessels.',
    },
  },
  bursa: {
    summary: {
      pt: 'Bolsa sinovial preenchida por líquido localizada entre tendões, músculos e proeminências ósseas.',
      en: 'Fluid-filled synovial sac positioned between tendons, muscles, and bony prominences.',
    },
    functionText: {
      pt: 'Amortece impactos e facilita o deslizamento suave dos tendões sobre os ossos.',
      en: 'Cushions impact and reduces friction as tendons glide over bones.',
    },
  },
  artery: {
    summary: {
      pt: 'Vaso sanguíneo arterial de parede elástica e muscular pertencente ao sistema cardiovascular.',
      en: 'Muscular, elastic arterial blood vessel of the cardiovascular system.',
    },
    functionText: {
      pt: 'Conduz sangue oxigenado (ou pulmonar) do coração para irrigar tecidos e órgãos.',
      en: 'Carries blood away from the heart to perfuse tissues and organs.',
    },
  },
  vein: {
    summary: {
      pt: 'Vaso sanguíneo venoso equipado com válvulas que auxiliam o retorno sanguíneo.',
      en: 'Venous blood vessel equipped with valves aiding unidirectional return.',
    },
    functionText: {
      pt: 'Retorna o sangue dos tecidos periféricos e órgãos de volta ao coração.',
      en: 'Returns blood from peripheral tissues and organs back toward the heart.',
    },
  },
  heart_vessel: {
    summary: {
      pt: 'Estrutura do sistema cardiovascular responsável pelo bombeamento e distribuição do sangue.',
      en: 'Cardiovascular structure responsible for pumping and distributing blood.',
    },
    functionText: {
      pt: 'Mantém a circulação sanguínea contínua entre os pulmões e todo o organismo.',
      en: 'Sustains continuous blood circulation between the lungs and the entire body.',
    },
  },
  organ: {
    summary: {
      pt: 'Órgão visceral responsável por funções metabólicas, respiratórias, digestórias ou excretoras.',
      en: 'Visceral organ performing vital metabolic, respiratory, digestive, or excretory functions.',
    },
    functionText: {
      pt: 'Atua na homeostase e manutenção das funções vitais do organismo.',
      en: 'Maintains systemic homeostasis and vital physiological functions.',
    },
  },
  brain: {
    summary: {
      pt: 'Estrutura do sistema nervoso central (córtex cerebral, núcleos da base, diencéfalo, tronco encefálico ou cerebelo).',
      en: 'Central nervous system structure (cerebral cortex, basal ganglia, diencephalon, brainstem, or cerebellum).',
    },
    functionText: {
      pt: 'Integra informações sensoriais, comanda a motricidade voluntária, equilíbrio, cognição, memória e funções autonômicas.',
      en: 'Integrates sensory input and coordinates motor control, balance, cognition, memory, and autonomic regulation.',
    },
  },
  nerve: {
    summary: {
      pt: 'Feixe neural periférico, raiz de nervo craniano ou cadeia ganglionar autonômica.',
      en: 'Peripheral nerve bundle, cranial nerve root, or autonomic ganglion chain.',
    },
    functionText: {
      pt: 'Conduz impulsos elétricos motores, sensitivos ou autonômicos entre o sistema nervoso central e os órgãos-alvo.',
      en: 'Transmits motor, sensory, or autonomic impulses between the central nervous system and target tissues.',
    },
  },
  ventricle: {
    summary: {
      pt: 'Cavidade encefálica ou estrutura produtora/condutora de líquido cerebrospinal (líquor).',
      en: 'Cerebral ventricular cavity or choroid structure producing and circulating cerebrospinal fluid (CSF).',
    },
    functionText: {
      pt: 'Produz e circula o líquor para proteção mecânica, amortecimento e homeostase química do encéfalo.',
      en: 'Produces and circulates CSF for mechanical cushioning and biochemical homeostasis of the brain.',
    },
  },
  sense_organ: {
    summary: {
      pt: 'Estrutura especializada dos órgãos dos sentidos (aparelho auditivo/vestibular ou aparelho lacrimal/ocular).',
      en: 'Specialized sensory apparatus structure (auditory/vestibular inner ear or lacrimal/ocular system).',
    },
    functionText: {
      pt: 'Capta estímulos sensoriais especiais (audição, equilíbrio) ou protege e lubrifica o bulbo ocular.',
      en: 'Transduces special sensory stimuli (hearing, balance) or lubricates and protects the eyeball.',
    },
  },
  meninges: {
    summary: {
      pt: 'Membrana conjuntiva meníngea (dura-máter, foice cerebral ou tentório cerebelar) que reveste e compartimenta o SNC.',
      en: 'Dural meningeal fold or sheath surrounding and compartmentalizing the central nervous system.',
    },
    functionText: {
      pt: 'Sustenta e protege mecanicamente o encéfalo e a medula espinal dentro do crânio e canal vertebral.',
      en: 'Mechanically stabilizes and protects the brain and spinal cord within the cranial vault and spinal canal.',
    },
  },
};

function translatePatternBone(baseName) {
  // Costelas: "First rib" .. "Twelfth rib"
  const ribMatch = baseName.match(/^([A-Za-z]+) rib$/);
  if (ribMatch) {
    const ord = ribMatch[1];
    const ordPt = ORDINALS_PT[ord] ?? ord;
    return {
      pt: `${ordPt.replace(/o\(a\)/g, 'a')} Costela`,
      en: `${ORDINALS_EN[ord] ?? ord} Rib`,
      la: `Costa (${ord})`,
      region: 'trunk',
      group: 'thorax',
    };
  }

  // Cartilagens costais: "Costal cartilage of first rib"
  const cartMatch = baseName.match(/^Costal cartilage of ([a-z]+) rib$/i);
  if (cartMatch) {
    const key = cartMatch[1][0].toUpperCase() + cartMatch[1].slice(1).toLowerCase();
    const ordPt = (ORDINALS_PT[key] ?? key).replace(/o\(a\)/g, 'a');
    return {
      pt: `Cartilagem Costal da ${ordPt} Costela`,
      en: `Costal Cartilage of ${ORDINALS_EN[key] ?? key} Rib`,
      la: `Cartilago costalis`,
      region: 'trunk',
      group: 'thorax',
    };
  }

  // Vértebras: "Vertebra C3", "Vertebra T12", "Vertebra L5"
  const vertMatch = baseName.match(/^Vertebra ([CTL])(\d+)$/);
  if (vertMatch) {
    const [, type, num] = vertMatch;
    const typeInfo = {
      C: { pt: 'Cervical', la: 'cervicalis', region: 'head' },
      T: { pt: 'Torácica', la: 'thoracica', region: 'trunk' },
      L: { pt: 'Lombar', la: 'lumbalis', region: 'trunk' },
    }[type];
    return {
      pt: `Vértebra ${type}${num} (${typeInfo.pt})`,
      en: `Vertebra ${type}${num}`,
      la: `Vertebra ${typeInfo.la} ${num}`,
      region: typeInfo.region,
      group: 'spine',
    };
  }

  // Metacarpos e Metatarsos: "First metacarpal bone", "Third metatarsal bone"
  const metaMatch = baseName.match(/^([A-Za-z]+) (metacarpal|metatarsal) bone$/);
  if (metaMatch) {
    const [, ord, kind] = metaMatch;
    const ordPt = (ORDINALS_PT[ord] ?? ord).replace(/\(a\)/g, '');
    const isFoot = kind === 'metatarsal';
    return {
      pt: `${ordPt} ${isFoot ? 'Metatarso' : 'Metacarpo'}`,
      en: `${ORDINALS_EN[ord] ?? ord} ${isFoot ? 'Metatarsal' : 'Metacarpal'}`,
      la: `Os ${isFoot ? 'metatarsale' : 'metacarpale'}`,
      region: isFoot ? 'lower_limb' : 'upper_limb',
      group: isFoot ? 'foot' : 'hand',
    };
  }

  // Falanges: "Proximal/Middle/Distal phalanx of first..fifth finger of hand/foot"
  const phalanxMatch = baseName.match(
    /^(Proximal|Middle|Distal) phalanx of ([a-z]+) finger of (hand|foot)$/i,
  );
  if (phalanxMatch) {
    const [, seg, ordRaw, limb] = phalanxMatch;
    const segPt = { Proximal: 'Falange Proximal', Middle: 'Falange Média', Distal: 'Falange Distal' }[seg];
    const segLa = { Proximal: 'Phalanx proximalis', Middle: 'Phalanx media', Distal: 'Phalanx distalis' }[seg];
    const fingerNum = { first: '1º', second: '2º', third: '3º', fourth: '4º', fifth: '5º' }[
      ordRaw.toLowerCase()
    ];
    const isFoot = limb.toLowerCase() === 'foot';
    return {
      pt: `${segPt} do ${fingerNum} Dedo ${isFoot ? 'do Pé' : 'da Mão'}`,
      en: `${seg} Phalanx of ${fingerNum} ${isFoot ? 'Toe' : 'Finger'}`,
      la: `${segLa} digiti ${isFoot ? 'pedis' : 'manus'}`,
      region: isFoot ? 'lower_limb' : 'upper_limb',
      group: isFoot ? 'foot' : 'hand',
    };
  }

  // Dentes: "Upper/Lower ... incisor/canine/premolar/molar tooth"
  const toothMatch = baseName.match(/^(Upper|Lower) (.+)$/);
  if (toothMatch) {
    const [, arch, rest] = toothMatch;
    const archPt = arch === 'Upper' ? 'Superior' : 'Inferior';
    const toothMap = {
      'medial incisor': { pt: 'Incisivo Central', la: 'Dens incisivus medialis' },
      'lateral incisor': { pt: 'Incisivo Lateral', la: 'Dens incisivus lateralis' },
      canine: { pt: 'Canino', la: 'Dens caninus' },
      'first premolar': { pt: 'Primeiro Pré-Molar', la: 'Dens premolaris primus' },
      'second premolar': { pt: 'Segundo Pré-Molar', la: 'Dens premolaris secundus' },
      'first molar tooth': { pt: 'Primeiro Molar', la: 'Dens molaris primus' },
      'second molar tooth': { pt: 'Segundo Molar', la: 'Dens molaris secundus' },
    };
    const mapped = toothMap[rest];
    if (mapped) {
      return {
        pt: `Dente ${mapped.pt} ${archPt}`,
        en: baseName,
        la: mapped.la,
        region: 'head',
        group: 'teeth',
      };
    }
  }

  return null;
}

function inferRegionFromName(name) {
  const n = name.toLowerCase();
  if (
    /capitis|cervical|colli|temporal|masseter|mandib|maxil|fac|nasal|orbit|auricul|tongue|gloss|pharyn|laryn|hyoid|ocular|orbicularis|zygomatic|frontalis|occipital|platysma|sternocleidomastoid|carotid|jugular/.test(
      n,
    )
  ) {
    return 'head';
  }
  if (
    /brach|antebrach|deltoid|wrist|hand|palm|carpal|metacarp|pollic|digiti manus|finger of hand|scapula|clavic|subclav|biceps brach|triceps brach|pronator|supinator|ulnar|radial|axillary/.test(
      n,
    )
  ) {
    return 'upper_limb';
  }
  if (
    /femor|crural|poplite|ankle|foot|plantar|tars|metatars|calcane|talus|patell|tibial|fibular|perone|glute|quadriceps|rectus femoris|vastus|sartorius|gracilis|adductor|gastrocnemius|soleus|saphenous|halluc/.test(
      n,
    )
  ) {
    return 'lower_limb';
  }
  return 'trunk';
}

const COMMON_MUSCLE_MAP = {
  Diaphragm: { pt: 'Diafragma', la: 'Diaphragma' },
  'Pectoralis major': { pt: 'Músculo Peitoral Maior', la: 'Musculus pectoralis major' },
  'Pectoralis minor': { pt: 'Músculo Peitoral Menor', la: 'Musculus pectoralis minor' },
  'Serratus anterior': { pt: 'Músculo Serrátil Anterior', la: 'Musculus serratus anterior' },
  'Latissimus dorsi': { pt: 'Músculo Latíssimo do Dorso', la: 'Musculus latissimus dorsi' },
  'Rhomboid major': { pt: 'Músculo Romboide Maior', la: 'Musculus rhomboideus major' },
  'Rhomboid minor': { pt: 'Músculo Romboide Menor', la: 'Musculus rhomboideus minor' },
  'Levator scapulae': { pt: 'Músculo Levantador da Escápula', la: 'Musculus levator scapulae' },
  'Rectus abdominis': { pt: 'Músculo Reto do Abdome', la: 'Musculus rectus abdominis' },
  'External oblique': { pt: 'Músculo Oblíquo Externo do Abdome', la: 'Musculus obliquus externus abdominis' },
  'External abdominal oblique': { pt: 'Músculo Oblíquo Externo do Abdome', la: 'Musculus obliquus externus abdominis' },
  'Internal oblique': { pt: 'Músculo Oblíquo Interno do Abdome', la: 'Musculus obliquus internus abdominis' },
  'Internal abdominal oblique': { pt: 'Músculo Oblíquo Interno do Abdome', la: 'Musculus obliquus internus abdominis' },
  'Transversus abdominis': { pt: 'Músculo Transverso do Abdome', la: 'Musculus transversus abdominis' },
  'Quadratus lumborum': { pt: 'Músculo Quadrado Lombar', la: 'Musculus quadratus lumborum' },
  'Gluteus maximus': { pt: 'Músculo Glúteo Máximo', la: 'Musculus gluteus maximus' },
  'Gluteus medius': { pt: 'Músculo Glúteo Médio', la: 'Musculus gluteus medius' },
  'Gluteus minimus': { pt: 'Músculo Glúteo Mínimo', la: 'Musculus gluteus minimus' },
  Piriformis: { pt: 'Músculo Piriforme', la: 'Musculus piriformis' },
  'Tensor fasciae latae': { pt: 'Músculo Tensor da Fáscia Lata', la: 'Musculus tensor fasciae latae' },
  'Psoas major': { pt: 'Músculo Psoas Maior', la: 'Musculus psoas major' },
  Iliacus: { pt: 'Músculo Ilíaco', la: 'Musculus iliacus' },
  'Rectus femoris': { pt: 'Músculo Reto Femoral', la: 'Musculus rectus femoris' },
  'Vastus lateralis': { pt: 'Músculo Vasto Lateral', la: 'Musculus vastus lateralis' },
  'Vastus medialis': { pt: 'Músculo Vasto Medial', la: 'Musculus vastus medialis' },
  'Vastus intermedius': { pt: 'Músculo Vasto Intermédio', la: 'Musculus vastus intermedius' },
  Sartorius: { pt: 'Músculo Sartório', la: 'Musculus sartorius' },
  Gracilis: { pt: 'Músculo Grácil', la: 'Musculus gracilis' },
  Pectineus: { pt: 'Músculo Pectíneo', la: 'Musculus pectineus' },
  'Adductor longus': { pt: 'Músculo Adutor Longo', la: 'Musculus adductor longus' },
  'Adductor brevis': { pt: 'Músculo Adutor Curto', la: 'Musculus adductor brevis' },
  'Adductor magnus': { pt: 'Músculo Adutor Magno', la: 'Musculus adductor magnus' },
  'Biceps femoris': { pt: 'Músculo Bíceps Femoral', la: 'Musculus biceps femoris' },
  Semitendinosus: { pt: 'Músculo Semitendíneo', la: 'Musculus semitendinosus' },
  Semimembranosus: { pt: 'Músculo Semimembranáceo', la: 'Musculus semimembranosus' },
  'Tibialis anterior': { pt: 'Músculo Tibial Anterior', la: 'Musculus tibialis anterior' },
  'Tibialis posterior': { pt: 'Músculo Tibial Posterior', la: 'Musculus tibialis posterior' },
  Gastrocnemius: { pt: 'Músculo Gastrocnêmio', la: 'Musculus gastrocnemius' },
  Soleus: { pt: 'Músculo Sóleo', la: 'Musculus soleus' },
  Sternocleidomastoid: { pt: 'Músculo Esternocleidomastóideo', la: 'Musculus sternocleidomastoideus' },
  Platysma: { pt: 'Músculo Platisma', la: 'Platysma' },
  Trapezius: { pt: 'Músculo Trapézio', la: 'Musculus trapezius' },
  Deltoid: { pt: 'Músculo Deltoide', la: 'Musculus deltoideus' },
  Supraspinatus: { pt: 'Músculo Supraespinal', la: 'Musculus supraspinatus' },
  Infraspinatus: { pt: 'Músculo Infraespinal', la: 'Musculus infraspinatus' },
  Subscapularis: { pt: 'Músculo Subescapular', la: 'Musculus subscapularis' },
  'Teres major': { pt: 'Músculo Redondo Maior', la: 'Musculus teres major' },
  'Teres minor': { pt: 'Músculo Redondo Menor', la: 'Musculus teres minor' },
  'Biceps brachii': { pt: 'Músculo Bíceps Braquial', la: 'Musculus biceps brachii' },
  Brachialis: { pt: 'Músculo Braquial', la: 'Musculus brachialis' },
  Coracobrachialis: { pt: 'Músculo Coracobraquial', la: 'Musculus coracobrachialis' },
  'Triceps brachii': { pt: 'Músculo Tríceps Braquial', la: 'Musculus triceps brachii' },
  Brachioradialis: { pt: 'Músculo Braquiorradial', la: 'Musculus brachioradialis' },
  'Pronator teres': { pt: 'Músculo Pronador Redondo', la: 'Musculus pronator teres' },
  Supinator: { pt: 'Músculo Supinador', la: 'Musculus supinator' },
  Masseter: { pt: 'Músculo Masseter', la: 'Musculus masseter' },
  Temporalis: { pt: 'Músculo Temporal', la: 'Musculus temporalis' },
  Buccinator: { pt: 'Músculo Bucinador', la: 'Musculus buccinator' },
};

const COMMON_VESSEL_MAP = {
  'Axillary vein': { pt: 'Veia Axilar', la: 'Vena axillaris' },
  'Axillary artery': { pt: 'Artéria Axilar', la: 'Arteria axillaris' },
  'Subclavian vein': { pt: 'Veia Subclávia', la: 'Vena subclavia' },
  'Subclavian artery': { pt: 'Artéria Subclávia', la: 'Arteria subclavia' },
  'Brachial vein': { pt: 'Veia Braquial', la: 'Vena brachialis' },
  'Brachial artery': { pt: 'Artéria Braquial', la: 'Arteria brachialis' },
  'Radial vein': { pt: 'Veia Radial', la: 'Vena radialis' },
  'Radial artery': { pt: 'Artéria Radial', la: 'Arteria radialis' },
  'Ulnar vein': { pt: 'Veia Ulnar', la: 'Vena ulnaris' },
  'Ulnar artery': { pt: 'Artéria Ulnar', la: 'Arteria ulnaris' },
  'Cephalic vein': { pt: 'Veia Cefálica', la: 'Vena cephalica' },
  'Basilic vein': { pt: 'Veia Basílica', la: 'Vena basilica' },
  'Internal jugular vein': { pt: 'Veia Jugular Interna', la: 'Vena jugularis interna' },
  'External jugular vein': { pt: 'Veia Jugular Externa', la: 'Vena jugularis externa' },
  'Internal carotid artery': { pt: 'Artéria Carótida Interna', la: 'Arteria carotis interna' },
  'External carotid artery': { pt: 'Artéria Carótida Externa', la: 'Arteria carotis externa' },
  'Left common carotid artery': { pt: 'Artéria Carótida Comum Esquerda', la: 'Arteria carotis communis sinistra' },
  'Right common carotid artery': { pt: 'Artéria Carótida Comum Direita', la: 'Arteria carotis communis dextra' },
  'Vertebral artery': { pt: 'Artéria Vertebral', la: 'Arteria vertebralis' },
  'Femoral artery': { pt: 'Artéria Femoral', la: 'Arteria femoralis' },
  'Deep femoral artery': { pt: 'Artéria Femoral Profunda', la: 'Arteria profunda femoris' },
  'Femoral vein': { pt: 'Veia Femoral', la: 'Vena femoralis' },
  'Great saphenous vein': { pt: 'Veia Safena Magna', la: 'Vena saphena magna' },
  'Small saphenous vein': { pt: 'Veia Safena Parva', la: 'Vena saphena parva' },
  'Popliteal artery': { pt: 'Artéria Poplítea', la: 'Arteria poplitea' },
  'Popliteal vein': { pt: 'Veia Poplítea', la: 'Vena poplitea' },
  'Anterior tibial artery': { pt: 'Artéria Tibial Anterior', la: 'Arteria tibialis anterior' },
  'Posterior tibial artery': { pt: 'Artéria Tibial Posterior', la: 'Arteria tibialis posterior' },
  'Common iliac artery': { pt: 'Artéria Ilíaca Comum', la: 'Arteria iliaca communis' },
  'External iliac artery': { pt: 'Artéria Ilíaca Externa', la: 'Arteria iliaca externa' },
  'Internal iliac artery': { pt: 'Artéria Ilíaca Interna', la: 'Arteria iliaca interna' },
  'Common iliac vein': { pt: 'Veia Ilíaca Comum', la: 'Vena iliaca communis' },
  'External iliac vein': { pt: 'Veia Ilíaca Externa', la: 'Vena iliaca externa' },
  'Internal iliac vein': { pt: 'Veia Ilíaca Interna', la: 'Vena iliaca interna' },
  'Renal artery': { pt: 'Artéria Renal', la: 'Arteria renalis' },
  'Renal vein': { pt: 'Veia Renal', la: 'Vena renalis' },
  'Superior mesenteric artery': { pt: 'Artéria Mesentérica Superior', la: 'Arteria mesenterica superior' },
  'Inferior mesenteric artery': { pt: 'Artéria Mesentérica Inferior', la: 'Arteria mesenterica inferior' },
  'Splenic artery': { pt: 'Artéria Esplênica', la: 'Arteria splenica' },
  'Celiac trunk': { pt: 'Tronco Celíaco', la: 'Truncus coeliacus' },
  'Azygos vein': { pt: 'Veia Ázigo', la: 'Vena azygos' },
  'Hepatic portal vein': { pt: 'Veia Porta Hepática', la: 'Vena portae hepatis' },
  'Left coronary artery': { pt: 'Artéria Coronária Esquerda', la: 'Arteria coronaria sinistra' },
  'Right coronary artery': { pt: 'Artéria Coronária Direita', la: 'Arteria coronaria dextra' },
  'Great cardiac vein': { pt: 'Veia Cardíaca Magna', la: 'Vena cardiaca magna' },
  'Middle cardiac vein': { pt: 'Veia Cardíaca Média', la: 'Vena cardiaca media' },
  'Left atrium': { pt: 'Átrio Esquerdo', la: 'Atrium sinistrum' },
  'Right atrium': { pt: 'Átrio Direito', la: 'Atrium dextrum' },
  'Left ventricle': { pt: 'Ventrículo Esquerdo', la: 'Ventriculus sinister' },
  'Right ventricle': { pt: 'Ventrículo Direito', la: 'Ventriculus dexter' },
  'Abdominal aorta': { pt: 'Aorta Abdominal', la: 'Aorta abdominalis' },
  'Ascending aorta': { pt: 'Aorta Ascendente', la: 'Aorta ascendens' },
  'Thoracic aorta': { pt: 'Aorta Torácica', la: 'Aorta thoracica' },
  'Aortic arch': { pt: 'Arco da Aorta', la: 'Arcus aortae' },
  'Superior vena cava': { pt: 'Veia Cava Superior', la: 'Vena cava superior' },
  'Inferior vena cava': { pt: 'Veia Cava Inferior', la: 'Vena cava inferior' },
};

function translateNonSkeletalStructure(baseName, system) {
  const cleanBase =
    baseName.startsWith('(') && baseName.endsWith(')')
      ? baseName.slice(1, -1).trim()
      : baseName.trim();
  const region = inferRegionFromName(cleanBase);

  if (system === 'muscular') {
    const withoutSuffix = cleanBase.replace(/\s+muscles?$/i, '').trim();
    const commonMatch = COMMON_MUSCLE_MAP[withoutSuffix] ?? COMMON_MUSCLE_MAP[cleanBase];

    const isBursa = /bursa/i.test(cleanBase);
    const isFascia = /fascia|septum|retinaculum|aponeurosis|arch|ligament/i.test(cleanBase);
    const group = isBursa ? 'bursa' : isFascia ? 'fascia' : 'muscle';

    if (commonMatch) {
      return { pt: commonMatch.pt, en: cleanBase, la: commonMatch.la, region, group };
    }

    const trailingMuscle = cleanBase.match(/^(.+?)\s+muscles?$/i);
    let la = trailingMuscle ? `Musculus ${trailingMuscle[1].toLowerCase()}` : cleanBase;

    let pt = cleanBase
      .replace(/Sternocostal head of pectoralis major muscle/gi, 'Cabeça Esternocostal do Músculo Peitoral Maior')
      .replace(/Clavicular head of pectoralis major muscle/gi, 'Cabeça Clavicular do Músculo Peitoral Maior')
      .replace(/Abdominal part of pectoralis major muscle/gi, 'Porção Abdominal do Músculo Peitoral Maior')
      .replace(/External abdominal oblique muscle/gi, 'Músculo Oblíquo Externo do Abdome')
      .replace(/Internal abdominal oblique muscle/gi, 'Músculo Oblíquo Interno do Abdome')
      .replace(/Acromial part of deltoid muscle/gi, 'Porção Acromial do Músculo Deltoide')
      .replace(/Clavicular part of deltoid muscle/gi, 'Porção Clavicular do Músculo Deltoide')
      .replace(/Spinal part of deltoid muscle/gi, 'Porção Espinhal do Músculo Deltoide')
      .replace(/Long head of biceps brachii/gi, 'Cabeça Longa do Bíceps Braquial')
      .replace(/Short head of biceps brachii/gi, 'Cabeça Curta do Bíceps Braquial')
      .replace(/Long head of triceps brachii/gi, 'Cabeça Longa do Tríceps Braquial')
      .replace(/Lateral head of triceps brachii/gi, 'Cabeça Lateral do Tríceps Braquial')
      .replace(/Medial head of triceps brachii/gi, 'Cabeça Medial do Tríceps Braquial')
      .replace(/pectoralis major/gi, 'Peitoral Maior')
      .replace(/pectoralis minor/gi, 'Peitoral Menor')
      .replace(/biceps brachii/gi, 'Bíceps Braquial')
      .replace(/triceps brachii/gi, 'Tríceps Braquial')
      .replace(/deltoid/gi, 'Deltoide')
      .replace(/trapezius/gi, 'Trapézio')
      .replace(/latissimus dorsi/gi, 'Latíssimo do Dorso')
      .replace(/rectus femoris/gi, 'Reto Femoral')
      .replace(/vastus lateralis/gi, 'Vasto Lateral')
      .replace(/vastus medialis/gi, 'Vasto Medial')
      .replace(/vastus intermedius/gi, 'Vasto Intermédio')
      .replace(/gastrocnemius/gi, 'Gastrocnêmio')
      .replace(/bursa/gi, 'Bolsa Sinovial')
      .replace(/fascia/gi, 'Fáscia')
      .replace(/aponeurosis/gi, 'Aponeurose')
      .replace(/retinaculum/gi, 'Retináculo')
      .replace(/septum/gi, 'Septo')
      .replace(/\bof\b/gi, 'de')
      .replace(/\bhead\b/gi, 'Cabeça')
      .replace(/\bpart\b/gi, 'Porção')
      .replace(/\bsuperficial\b/gi, 'Superficial')
      .replace(/\bdeep\b/gi, 'Profundo')
      .replace(/\banterior\b/gi, 'Anterior')
      .replace(/\bposterior\b/gi, 'Posterior')
      .replace(/\blateral\b/gi, 'Lateral')
      .replace(/\bmedial\b/gi, 'Medial');

    // Coloca "Músculo(s)" no início em português quando o nome terminava com "muscle(s)"
    if (/\s+muscles$/i.test(pt)) {
      pt = `Músculos ${pt.replace(/\s+muscles$/i, '').trim()}`;
    } else if (/\s+muscle$/i.test(pt)) {
      pt = `Músculo ${pt.replace(/\s+muscle$/i, '').trim()}`;
    }

    return { pt, en: cleanBase, la, region, group };
  }

  if (system === 'vascular') {
    const isVein = /vein|vena|venous|sinus/i.test(cleanBase);
    const isArtery = /artery|arteria|aorta|trunk|branch/i.test(cleanBase);
    const group = isVein ? 'vein' : isArtery ? 'artery' : 'heart_vessel';

    const exactVessel = COMMON_VESSEL_MAP[cleanBase];
    if (exactVessel) {
      return { pt: exactVessel.pt, en: cleanBase, la: exactVessel.la, region, group };
    }

    let la = cleanBase;
    const trailingVein = cleanBase.match(/^(.+?)\s+vein$/i);
    const trailingArtery = cleanBase.match(/^(.+?)\s+artery$/i);
    if (trailingVein) la = `Vena ${trailingVein[1].toLowerCase()}`;
    else if (trailingArtery) la = `Arteria ${trailingArtery[1].toLowerCase()}`;

    let pt = cleanBase
      .replace(/papillary muscle/gi, 'Músculo Papilar')
      .replace(/semilunar leaflet/gi, 'Cúspide Semilunar')
      .replace(/leaflet/gi, 'Cúspide')
      .replace(/pulmonary valve/gi, 'Valva Pulmonar')
      .replace(/atrioventricular valve/gi, 'Valva Atrioventricular')
      .replace(/pulmonary/gi, 'Pulmonar')
      .replace(/coronary/gi, 'Coronária')
      .replace(/cardiac/gi, 'Cardíaca')
      .replace(/carotid/gi, 'Carótida')
      .replace(/jugular/gi, 'Jugular')
      .replace(/axillary/gi, 'Axilar')
      .replace(/brachial/gi, 'Braquial')
      .replace(/subclavian/gi, 'Subclávia')
      .replace(/femoral/gi, 'Femoral')
      .replace(/popliteal/gi, 'Poplítea')
      .replace(/saphenous/gi, 'Safena')
      .replace(/iliac/gi, 'Ilíaca')
      .replace(/renal/gi, 'Renal')
      .replace(/left lung/gi, 'Pulmão Esquerdo')
      .replace(/right lung/gi, 'Pulmão Direito')
      .replace(/heart/gi, 'Coração')
      .replace(/branches/gi, 'Ramos')
      .replace(/branch/gi, 'Ramo')
      .replace(/\bof\b/gi, 'de')
      .replace(/\bsuperior\b/gi, 'Superior')
      .replace(/\binferior\b/gi, 'Inferior')
      .replace(/\banterior\b/gi, 'Anterior')
      .replace(/\bposterior\b/gi, 'Posterior')
      .replace(/\bcommon\b/gi, 'Comum')
      .replace(/\binternal\b/gi, 'Interna')
      .replace(/\bexternal\b/gi, 'Externa')
      .replace(/\bleft\b/gi, 'Esquerda')
      .replace(/\bright\b/gi, 'Direita');

    if (/\s+arteries$/i.test(pt)) {
      pt = `Artérias ${pt.replace(/\s+arteries$/i, '').trim()}`;
    } else if (/\s+artery$/i.test(pt)) {
      pt = `Artéria ${pt.replace(/\s+artery$/i, '').trim()}`;
    } else if (/\s+veins$/i.test(pt)) {
      pt = `Veias ${pt.replace(/\s+veins$/i, '').trim()}`;
    } else if (/\s+vein$/i.test(pt)) {
      pt = `Veia ${pt.replace(/\s+vein$/i, '').trim()}`;
    }

    return { pt, en: cleanBase, la, region, group };
  }

  if (system === 'nervous') {
    const cleanNeuro = cleanBase.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
    const regionNeuro = /spinal|sympathetic/i.test(cleanNeuro) ? 'trunk' : 'head';

    const exactNeuro = {
      'Fourth ventricle': { pt: 'Quarto Ventrículo', la: 'Ventriculus quartus', group: 'ventricle' },
      'Third ventricle': { pt: 'Terceiro Ventrículo', la: 'Ventriculus tertius', group: 'ventricle' },
      'Lateral ventricle': { pt: 'Ventrículo Lateral', la: 'Ventriculus lateralis', group: 'ventricle' },
      'Aqueduct of midbrain': { pt: 'Aqueduto do Mesencéfalo (de Sylvius)', la: 'Aqueductus mesencephali', group: 'ventricle' },
      'Choroid plexus': { pt: 'Plexo Corióideo', la: 'Plexus choroideus', group: 'ventricle' },
      'Medulla oblongata': { pt: 'Bulbo (Medula Oblonga)', la: 'Medulla oblongata', group: 'brain' },
      Olive: { pt: 'Oliva Bulbar', la: 'Oliva', group: 'brain' },
      'Pyramid of medulla oblongata': { pt: 'Pirâmide Bulbar', la: 'Pyramis medullae oblongatae', group: 'brain' },
      Pons: { pt: 'Ponte', la: 'Pons', group: 'brain' },
      Midbrain: { pt: 'Mesencéfalo', la: 'Mesencephalon', group: 'brain' },
      'Base of peduncle': { pt: 'Base do Pedúnculo Cerebral', la: 'Basis pedunculi cerebralis', group: 'brain' },
      'Interpeduncular fossa': { pt: 'Fossa Interpeduncular', la: 'Fossa interpeduncularis', group: 'brain' },
      'Superior colliculus': { pt: 'Colículo Superior', la: 'Colliculus superior', group: 'brain' },
      'Inferior colliculus': { pt: 'Colículo Inferior', la: 'Colliculus inferior', group: 'brain' },
      'Red nucleus': { pt: 'Núcleo Rubro', la: 'Nucleus ruber', group: 'brain' },
      Thalamus: { pt: 'Tálamo', la: 'Thalamus', group: 'brain' },
      Hypothalamus: { pt: 'Hipotálamo', la: 'Hypothalamus', group: 'brain' },
      Habenula: { pt: 'Habênula', la: 'Habenula', group: 'brain' },
      'Mamillary body': { pt: 'Corpo Mamilar', la: 'Corpus mamillare', group: 'brain' },
      'Lateral geniculate body': { pt: 'Corpo Geniculado Lateral', la: 'Corpus geniculatum laterale', group: 'brain' },
      'Medial geniculate body': { pt: 'Corpo Geniculado Medial', la: 'Corpus geniculatum mediale', group: 'brain' },
      'Optic chiasm': { pt: 'Quiasma Óptico', la: 'Chiasma opticum', group: 'nerve' },
      'Optic tract': { pt: 'Trato Óptico', la: 'Tractus opticus', group: 'nerve' },
      'Posterior commissure': { pt: 'Comissura Posterior', la: 'Commissura posterior', group: 'brain' },
      'Anterior commissure': { pt: 'Comissura Anterior', la: 'Commissura anterior', group: 'brain' },
      'Hippocampal commissure': { pt: 'Comissura do Hipocampo', la: 'Commissura fornicis', group: 'brain' },
      'Corpus callosum': { pt: 'Corpo Caloso', la: 'Corpus callosum', group: 'brain' },
      Fornix: { pt: 'Fórnix', la: 'Fornix', group: 'brain' },
      'Septum pellucidum': { pt: 'Septo Pelúcido', la: 'Septum pellucidum', group: 'brain' },
      'Stria terminalis': { pt: 'Estria Terminal', la: 'Stria terminalis', group: 'brain' },
      'Stria medullaris thalami': { pt: 'Estria Medular do Tálamo', la: 'Stria medullaris thalami', group: 'brain' },
      'White matter of telencephalon': { pt: 'Substância Branca do Telencéfalo', la: 'Substantia alba telencephali', group: 'brain' },
      'Amygdaloid body': { pt: 'Corpo Amigdaloide (Amígdala)', la: 'Corpus amygdaloideum', group: 'brain' },
      'Septal nuclei': { pt: 'Núcleos Septais', la: 'Nuclei septales', group: 'brain' },
      'Caudate nucleus': { pt: 'Núcleo Caudado', la: 'Nucleus caudatus', group: 'brain' },
      Putamen: { pt: 'Putâmen', la: 'Putamen', group: 'brain' },
      'Globus pallidus': { pt: 'Globo Pálido', la: 'Globus pallidus', group: 'brain' },
      'Lentiform nucleus': { pt: 'Núcleo Lentiforme', la: 'Nucleus lentiformis', group: 'brain' },
      Hippocampus: { pt: 'Hipocampo', la: 'Hippocampus', group: 'brain' },
      Cuneus: { pt: 'Cúneo', la: 'Cuneus', group: 'brain' },
      Precuneus: { pt: 'Pré-Cúneo', la: 'Praecuneus', group: 'brain' },
      Culmen: { pt: 'Cúlmen do Cerebelo', la: 'Culmen', group: 'brain' },
      Declive: { pt: 'Declive do Cerebelo', la: 'Declive', group: 'brain' },
      Flocculus: { pt: 'Flóculo do Cerebelo', la: 'Flocculus', group: 'brain' },
      'Central lobule': { pt: 'Lóbulo Central do Cerebelo', la: 'Lobulus centralis', group: 'brain' },
      'Wing of central lobule': { pt: 'Asa do Lóbulo Central', la: 'Ala lobuli centralis', group: 'brain' },
      'Folium of vermis': { pt: 'Fólio do Vérmis', la: 'Folium vermis', group: 'brain' },
      'Tuber of vermis': { pt: 'Túber do Vérmis', la: 'Tuber vermis', group: 'brain' },
      'Pyramis of vermis': { pt: 'Pirâmide do Vérmis', la: 'Pyramis vermis', group: 'brain' },
      'Uvula of vermis': { pt: 'Úvula do Vérmis', la: 'Uvula vermis', group: 'brain' },
      'Nodule of vermis': { pt: 'Nódulo do Vérmis', la: 'Nodulus vermis', group: 'brain' },
      'Lingula of cerebellum': { pt: 'Língula do Cerebelo', la: 'Lingula cerebelli', group: 'brain' },
      'Tonsil of cerebellum': { pt: 'Tonsila do Cerebelo', la: 'Tonsilla cerebelli', group: 'brain' },
      'Peduncle of flocculus': { pt: 'Pedúnculo do Flóculo', la: 'Pedunculus flocculi', group: 'brain' },
      'Superior cerebellar peduncle': { pt: 'Pedúnculo Cerebelar Superior', la: 'Pedunculus cerebellaris superior', group: 'brain' },
      'Lat_Fis-ant-Horizont': {
        pt: 'Ramo Horizontal Anterior do Sulco Lateral',
        en: 'Anterior Horizontal Ramus of Lateral Sulcus',
        la: 'Ramus anterior horizontalis sulci lateralis',
        group: 'brain',
      },
      'Lat_Fis-ant-Vertical': {
        pt: 'Ramo Ascendente Anterior do Sulco Lateral',
        en: 'Anterior Ascending Ramus of Lateral Sulcus',
        la: 'Ramus anterior ascendens sulci lateralis',
        group: 'brain',
      },
      'Lat_Fis-post': {
        pt: 'Ramo Posterior do Sulco Lateral (Fissura de Sylvius)',
        en: 'Posterior Ramus of Lateral Sulcus',
        la: 'Ramus posterior sulci lateralis',
        group: 'brain',
      },
      'Sulcus interm_prim-Jensen': {
        pt: 'Sulco Intermédio Primário (de Jensen)',
        en: 'Primary Intermediate Sulcus (of Jensen)',
        la: 'Sulcus intermedius primus',
        group: 'brain',
      },
      'Falx cerebri': { pt: 'Foice do Cérebro', la: 'Falx cerebri', group: 'meninges' },
      'Tentorium cerebelli': { pt: 'Tentório do Cerebelo', la: 'Tentorium cerebelli', group: 'meninges' },
      'Spinal dura': { pt: 'Dura-Máter Espinal', la: 'Dura mater spinalis', group: 'meninges' },
      'Ganglia of sympathetic trunk': { pt: 'Gânglios do Tronco Simpático', la: 'Ganglia trunci sympathici', group: 'nerve' },
      'Motor root of trigeminal nerve': { pt: 'Raiz Motora do Nervo Trigêmeo (NC V)', la: 'Radix motoria nervi trigemini', group: 'nerve' },
      'Sensory root of trigeminal nerve': { pt: 'Raiz Sensitiva do Nervo Trigêmeo (NC V)', la: 'Radix sensoria nervi trigemini', group: 'nerve' },
      'Cochlear nerve': { pt: 'Nervo Coclear (NC VIII)', la: 'Nervus cochlearis', group: 'nerve' },
      'Tympanic membrane': { pt: 'Membrana Timpânica (Tímpano)', la: 'Membrana tympanica', group: 'sense_organ' },
      Cochlea: { pt: 'Cóclea', la: 'Cochlea', group: 'sense_organ' },
      Vestibule: { pt: 'Vestíbulo da Orelha Interna', la: 'Vestibulum labyrinthi', group: 'sense_organ' },
      'Auditory tube': { pt: 'Tuba Auditiva (de Eustáquio)', la: 'Tuba auditiva', group: 'sense_organ' },
      'Lacrimal gland': { pt: 'Glândula Lacrimal', la: 'Glandula lacrimalis', group: 'sense_organ' },
      'Lacrimal sac': { pt: 'Saco Lacrimal', la: 'Saccus lacrimalis', group: 'sense_organ' },
      'Lacrimal canaliculus': { pt: 'Canalículo Lacrimal', la: 'Canaliculus lacrimalis', group: 'sense_organ' },
      'Ampulla of lacrimal canaliculus': { pt: 'Ampola do Canalículo Lacrimal', la: 'Ampulla canaliculi lacrimalis', group: 'sense_organ' },
      'Nasolacrimal duct': { pt: 'Ducto Nasolacrimal', la: 'Ductus nasolacrimalis', group: 'sense_organ' },
      'Suspensory ligament of eyeball': { pt: 'Ligamento Suspensor do Bulbo do Olho', la: 'Ligamentum suspensorium bulbi', group: 'sense_organ' },
    };

    if (exactNeuro[cleanNeuro]) {
      const m = exactNeuro[cleanNeuro];
      return {
        pt: m.pt,
        en: m.en ?? cleanNeuro,
        la: m.la,
        region: regionNeuro,
        group: m.group,
      };
    }

    const groupNeuro = /nerve|gangli|root/i.test(cleanNeuro)
      ? 'nerve'
      : /lacrimal|cochlea|vestibul|tympan|eyeball/i.test(cleanNeuro)
        ? 'sense_organ'
        : 'brain';

    let pt = cleanNeuro
      .replace(/^Straight gyrus \(Gyrus rectus\)$/i, 'Giro Reto')
      .replace(/^Insula \(.+\)$/i, 'Ínsula (Giro Subcentral e Sulcos)')
      .replace(/^Opercular part of inferior frontal gyrus$/i, 'Parte Opercular do Giro Frontal Inferior')
      .replace(/^Triangular part of inferior frontal gyrus$/i, 'Parte Triangular do Giro Frontal Inferior')
      .replace(/^Orbital part of inferior frontal gyrus$/i, 'Parte Orbital do Giro Frontal Inferior')
      .replace(/^Accessory nucleus of oculomotor nerve$/i, 'Núcleo Acessório do Nervo Oculomotor (Edinger-Westphal)')
      .replace(/^Nucleus of oculomotor nerve$/i, 'Núcleo do Nervo Oculomotor (NC III)')
      .replace(/^Nucleus of abducens nerve$/i, 'Núcleo do Nervo Abducente (NC VI)')
      .replace(/^Motor nucleus of facial nerve$/i, 'Núcleo Motor do Nervo Facial (NC VII)')
      .replace(/^Nucleus of accessory nerve$/i, 'Núcleo do Nervo Acessório (NC XI)')
      .replace(/^Superior salivatory nucleus$/i, 'Núcleo Salivatório Superior')
      .replace(/^Anterior cochlear nucleus$/i, 'Núcleo Coclear Anterior')
      .replace(/^Vestibular nuclei$/i, 'Núcleos Vestibulares')
      .replace(/gyrus and sulcus/gi, 'Giro e Sulco')
      .replace(/gyri/gi, 'Giros')
      .replace(/gyrus/gi, 'Giro')
      .replace(/sulci/gi, 'Sulcos')
      .replace(/sulcus/gi, 'Sulco')
      .replace(/lobule/gi, 'Lóbulo')
      .replace(/pole/gi, 'Polo')
      .replace(/plane/gi, 'Plano')
      .replace(/insula/gi, 'Ínsula')
      .replace(/cingulate/gi, 'do Cíngulo')
      .replace(/precentral/gi, 'Pré-Central')
      .replace(/postcentral/gi, 'Pós-Central')
      .replace(/paracentral/gi, 'Paracentral')
      .replace(/supramarginal/gi, 'Supramarginal')
      .replace(/angular/gi, 'Angular')
      .replace(/lingual/gi, 'Lingual')
      .replace(/calcarine/gi, 'Calcarino')
      .replace(/parieto-occipital/gi, 'Parieto-Occipital')
      .replace(/occipitotemporal/gi, 'Occipitotemporal')
      .replace(/frontopolar/gi, 'Frontopolar')
      .replace(/frontomarginal/gi, 'Frontomarginal')
      .replace(/intraparietal/gi, 'Intraparietal')
      .replace(/subparietal/gi, 'Subparietal')
      .replace(/collateral/gi, 'Colateral')
      .replace(/olfactory/gi, 'Olfatório')
      .replace(/circular/gi, 'Circular')
      .replace(/lunate/gi, 'Semilunar')
      .replace(/quadrangular/gi, 'Quadrangular')
      .replace(/semilunar/gi, 'Semilunar')
      .replace(/biventral/gi, 'Biventral')
      .replace(/gracile/gi, 'Grácil')
      .replace(/parahippocampal/gi, 'Para-Hipocampal')
      .replace(/H-shaped orbital/gi, 'Orbitais em H')
      .replace(/frontal/gi, 'Frontal')
      .replace(/parietal/gi, 'Parietal')
      .replace(/temporal/gi, 'Temporal')
      .replace(/occipital/gi, 'Occipital')
      .replace(/orbital/gi, 'Orbital')
      .replace(/central/gi, 'Central')
      .replace(/transverse/gi, 'Transverso')
      .replace(/middle/gi, 'Médio')
      .replace(/superior/gi, 'Superior')
      .replace(/inferior/gi, 'Inferior')
      .replace(/anterior/gi, 'Anterior')
      .replace(/posterior/gi, 'Posterior')
      .replace(/lateral/gi, 'Lateral')
      .replace(/medial/gi, 'Medial')
      .replace(/dorsal/gi, 'Dorsal')
      .replace(/ventral/gi, 'Ventral')
      .replace(/marginal/gi, 'Marginal')
      .replace(/posteroventral/gi, 'Póstero-Ventral')
      .replace(/\bpart\b/gi, 'Parte')
      .replace(/\bof\b/gi, 'da');

    // Reordena substantivo principal ("Giro", "Sulco", "Lóbulo", "Polo", "Plano") para o início em português
    const headReorder = pt.match(/^(.+?)\s+(Giro e Sulco|Giros|Giro|Sulcos|Sulco|Lóbulo|Polo|Plano)(\s*\(.+\))?$/i);
    if (headReorder) {
      const [, mods, headWord, paren] = headReorder;
      pt = `${headWord} ${mods.trim()}${paren ?? ''}`;
    }

    let la = cleanNeuro
      .replace(/\(.+\)/g, '')
      .trim();
    if (/\bgyrus$/i.test(la)) la = `Gyrus ${la.replace(/\s*gyrus$/i, '').toLowerCase()}`;
    else if (/\bgyri$/i.test(la)) la = `Gyri ${la.replace(/\s*gyri$/i, '').toLowerCase()}`;
    else if (/\bsulcus$/i.test(la)) la = `Sulcus ${la.replace(/\s*sulcus$/i, '').toLowerCase()}`;
    else if (/\bsulci$/i.test(la)) la = `Sulci ${la.replace(/\s*sulci$/i, '').toLowerCase()}`;
    else if (/\blobule$/i.test(la)) la = `Lobulus ${la.replace(/\s*lobule$/i, '').toLowerCase()}`;

    return { pt, en: cleanNeuro, la, region: regionNeuro, group: groupNeuro };
  }

  // Sistema visceral / órgãos
  const organExact = {
    Liver: { pt: 'Fígado', la: 'Hepar' },
    Stomach: { pt: 'Estômago', la: 'Gaster' },
    Gallbladder: { pt: 'Vesícula Biliar', la: 'Vesica biliaris' },
    'Bile duct': { pt: 'Ducto Biliar (Colédoco)', la: 'Ductus choledochus' },
    Pancreas: { pt: 'Pâncreas', la: 'Pancreas' },
    'Pancreatic duct': { pt: 'Ducto Pancreático', la: 'Ductus pancreaticus' },
    'Accessory pancreatic duct': { pt: 'Ducto Pancreático Acessório', la: 'Ductus pancreaticus accessorius' },
    Duodenum: { pt: 'Duodeno', la: 'Duodenum' },
    Jejunum: { pt: 'Jejuno', la: 'Jejunum' },
    'Ascending colon': { pt: 'Cólon Ascendente', la: 'Colon ascendens' },
    'Transverse colon': { pt: 'Cólon Transverso', la: 'Colon transversum' },
    'Descending colon': { pt: 'Cólon Descendente', la: 'Colon descendens' },
    'Sigmoid colon': { pt: 'Cólon Sigmoide', la: 'Colon sigmoideum' },
    'Vermiform appendix': { pt: 'Apêndice Vermiforme', la: 'Appendix vermiformis' },
    'Greater omentum': { pt: 'Omento Maior', la: 'Omentum majus' },
    'Lesser omentum': { pt: 'Omento Menor', la: 'Omentum minus' },
    Mesocolon: { pt: 'Mesocolo', la: 'Mesocolon' },
    'Meso-appendix': { pt: 'Mesoapêndice', la: 'Mesoappendix' },
    Trachea: { pt: 'Traqueia', la: 'Trachea' },
    Epiglottis: { pt: 'Epiglote', la: 'Epiglottis' },
    Pleura: { pt: 'Pleura', la: 'Pleura' },
    'Superior lobe of right lung': { pt: 'Lobo Superior do Pulmão Direito', la: 'Lobus superior pulmonis dextri' },
    'Middle lobe of right lung': { pt: 'Lobo Médio do Pulmão Direito', la: 'Lobus medius pulmonis dextri' },
    'Inferior lobe of right lung': { pt: 'Lobo Inferior do Pulmão Direito', la: 'Lobus inferior pulmonis dextri' },
    'Superior lobe of left lung': { pt: 'Lobo Superior do Pulmão Esquerdo', la: 'Lobus superior pulmonis sinistri' },
    'Inferior lobe of left lung': { pt: 'Lobo Inferior do Pulmão Esquerdo', la: 'Lobus inferior pulmonis sinistri' },
    'Right main bronchus': { pt: 'Brônquio Principal Direito', la: 'Bronchus principalis dexter' },
    'Left main bronchus': { pt: 'Brônquio Principal Esquerdo', la: 'Bronchus principalis sinister' },
    Kidney: { pt: 'Rim', la: 'Ren' },
    'Renal pelvis': { pt: 'Pelve Renal', la: 'Pelvis renalis' },
    Ureter: { pt: 'Ureter', la: 'Ureter' },
    'Urinary bladder': { pt: 'Bexiga Urinária', la: 'Vesica urinaria' },
    Urethra: { pt: 'Uretra', la: 'Urethra' },
    'Thyroid gland': { pt: 'Glândula Tireoide', la: 'Glandula thyroidea' },
    'Suprarenal gland': { pt: 'Glândula Suprarrenal (Adrenal)', la: 'Glandula suprarenalis' },
    'Parotid gland': { pt: 'Glândula Parótida', la: 'Glandula parotidea' },
    'Submandibular gland': { pt: 'Glândula Submandibular', la: 'Glandula submandibularis' },
    'Sublingual gland': { pt: 'Glândula Sublingual', la: 'Glandula sublingualis' },
    'Pineal gland': { pt: 'Glândula Pineal', la: 'Glandula pinealis' },
    Adenohypophysis: { pt: 'Adeno-hipófise', la: 'Adenohypophysis' },
    Neurohypophysis: { pt: 'Neuro-hipófise', la: 'Neurohypophysis' },
    Tongue: { pt: 'Língua', la: 'Lingua' },
    'Soft palate': { pt: 'Palato Mole', la: 'Palatum molle' },
    'Uvula of palate': { pt: 'Úvula Palatina', la: 'Uvula palatina' },
    Gingiva: { pt: 'Gengiva', la: 'Gingiva' },
    Nasopharynx: { pt: 'Nasofaringe', la: 'Pars nasalis pharyngis' },
    Oropharynx: { pt: 'Orofaringe', la: 'Pars oralis pharyngis' },
    Laryngopharynx: { pt: 'Laringofaringe', la: 'Pars laryngea pharyngis' },
    Prostate: { pt: 'Próstata', la: 'Prostata' },
  };

  if (organExact[cleanBase]) {
    const o = organExact[cleanBase];
    return { pt: o.pt, en: cleanBase, la: o.la, region, group: 'organ' };
  }

  const ptOrgan = cleanBase
    .replace(/segment of liver/gi, 'Segmento Hepático (Fígado)')
    .replace(/segmental bronchus of left lung/gi, 'Brônquio Segmentar do Pulmão Esquerdo')
    .replace(/segmental bronchus of right lung/gi, 'Brônquio Segmentar do Pulmão Direito')
    .replace(/lobar bronchus/gi, 'Brônquio Lobar')
    .replace(/parathyroid gland/gi, 'Glândula Paratireoide')
    .replace(/gland/gi, 'Glândula')
    .replace(/duct/gi, 'Ducto')
    .replace(/bronchus/gi, 'Brônquio')
    .replace(/Anterior/gi, 'Anterior')
    .replace(/Posterior/gi, 'Posterior')
    .replace(/Superior/gi, 'Superior')
    .replace(/Inferior/gi, 'Inferior')
    .replace(/Lateral/gi, 'Lateral')
    .replace(/Medial/gi, 'Medial')
    .replace(/\bof\b/gi, 'de')
    .replace(/\bleft\b/gi, 'Esquerdo')
    .replace(/\bright\b/gi, 'Direito');

  return { pt: ptOrgan, en: cleanBase, la: cleanBase, region, group: 'organ' };
}

export function isFasciaOrBursa(name) {
  const n = name ?? '';
  if (/^septum pellucidum|^septum of/i.test(n)) return false;
  return /fascia|retinaculum|septum|aponeurosis|bursa|iliopectineal arch|transverse metatarsal ligament|^pleura$|^greater omentum$|^lesser omentum$|^mesocolon$|^meso-appendix$|^falx cerebri$|^tentorium cerebelli|^spinal dura$/i.test(
    n,
  );
}

function formatPortugueseSide(ptBase, side) {
  if (!side) return '';
  if (/^(Artérias|Veias|Células)\b/i.test(ptBase)) {
    return side === 'l' ? ' Esquerdas' : ' Direitas';
  }
  if (/^(Ossos|Músculos|Ramos|Giros|Sulcos|Núcleos|Gânglios)\b/i.test(ptBase)) {
    return side === 'l' ? ' Esquerdos' : ' Direitos';
  }
  const isFeminine =
    /^(Artéria|Veia|Clavícula|Escápula|Patela|Tíbia|Fíbula|Ulna|Costela|Cartilagem|Falange|Maxila|Concha|Bigorna|Fáscia|Bolsa|Aponeurose|Cabeça|Porção|Parte|Glândula|Cúspide|Valva|Pelve|Oliva|Pirâmide|Ponte|Base|Fossa|Ínsula|Estria|Substância|Asa|Tonsila|Raiz|Membrana|Cóclea|Tuba|Ampola|Foice|Dura-Máter|Primeira|Segunda|Terceira|Quarta|Quinta|Sexta|Sétima|Oitava|Nona|Décima)\b/i.test(
      ptBase,
    );
  if (isFeminine) {
    return side === 'l' ? ' Esquerda' : ' Direita';
  }
  return side === 'l' ? ' Esquerdo' : ' Direito';
}

function formatLatinSide(laBase, side) {
  if (!side) return '';
  if (
    /^(Arteria|Vena|Clavicula|Scapula|Patella|Tibia|Fibula|Ulna|Costa|Maxilla|Cartilago|Phalanx|Glandula|Fascia|Bursa|Concha|Aponeurosis|Oliva|Pyramis|Pons|Basis|Fossa|Insula|Stria|Substantia|Ala|Tonsilla|Radix|Membrana|Cochlea|Tuba|Ampulla|Pars)\b/i.test(
      laBase,
    )
  ) {
    return side === 'l' ? ' sinistra' : ' dextra';
  }
  if (/^(Femur|Os\b|Ligamentum|Retinaculum|Septum|Corpus|Tentorium|Chiasma|Putamen|Vestibulum)\b/i.test(laBase)) {
    return side === 'l' ? ' sinistrum' : ' dextrum';
  }
  return side === 'l' ? ' sinister' : ' dexter';
}

/**
 * Resolve dinamicamente qualquer nome de malha vindo do Z-Anatomy (.glb)
 * para um objeto completo compatível com o painel de detalhes e busca multilíngue.
 */
export function resolveDynamicAnatomyEntry(meshName, system = 'skeletal') {
  if (!meshName) return null;

  let side = null;
  let baseName = meshName;
  if (meshName.endsWith('.l')) {
    side = 'l';
    baseName = meshName.slice(0, -2);
  } else if (meshName.endsWith('.r')) {
    side = 'r';
    baseName = meshName.slice(0, -2);
  }

  const exact = system === 'skeletal' ? EXACT_BONE_TRANSLATIONS[baseName] : null;
  const pattern =
    system === 'skeletal'
      ? (exact ?? translatePatternBone(baseName))
      : translateNonSkeletalStructure(baseName, system);

  const ptBase = pattern ? pattern.pt : baseName;
  const laBase = pattern ? pattern.la : baseName;
  const sidePt = formatPortugueseSide(ptBase, side);
  const sideEn = side === 'l' ? 'Left ' : side === 'r' ? 'Right ' : '';
  const sideLa = formatLatinSide(laBase, side);

  const ptName = `${ptBase}${sidePt}`;
  const enName = `${sideEn}${pattern?.en ?? baseName}`;
  const laName = `${laBase}${sideLa}`;
  const group = pattern?.group ?? (system === 'skeletal' ? 'skull' : 'muscle');
  const region = pattern?.region ?? 'trunk';
  const desc = GROUP_DESCRIPTIONS[group] ?? GROUP_DESCRIPTIONS.skull;

  return {
    id: meshName,
    system,
    region,
    names: {
      pt: ptName,
      en: enName,
      la: laName,
    },
    summary: desc.summary,
    functionText: desc.functionText,
    connections: [],
    focusTarget: [0, 1.0, 0],
  };
}
