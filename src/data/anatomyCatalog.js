export const ANATOMY_CATALOG = [
  // ==================== SKELETAL SYSTEM ====================
  {
    id: 'cranium',
    system: 'skeletal',
    region: 'head',
    names: {
      pt: 'Crânio',
      en: 'Cranium (Skull)',
      la: 'Cranium',
    },
    summary: {
      pt: 'Conjunto de ossos fundidos (frontal, parietais, temporais, occipital, esfenoide e etmoide) que forma a caixa craniana e a face superior.',
      en: 'Set of fused bones (frontal, parietal, temporal, occipital, sphenoid, and ethmoid) forming the cranial vault and upper facial skeleton.',
    },
    functionText: {
      pt: 'Protege o encéfalo, os órgãos dos sentidos (visão, audição, olfato) e serve de ponto de fixação para os músculos da mastigação e expressão facial.',
      en: 'Protects the brain and sensory organs (vision, hearing, smell) while anchoring muscles of mastication and facial expression.',
    },
    connections: ['mandible', 'brain', 'spine'],
    focusTarget: [0, 1.66, 0],
    cameraOffset: [0.35, 0.1, 0.65],
  },
  {
    id: 'mandible',
    system: 'skeletal',
    region: 'head',
    names: {
      pt: 'Mandíbula',
      en: 'Mandible',
      la: 'Mandibula',
    },
    summary: {
      pt: 'Único osso móvel do crânio, articulado com o osso temporal através da articulação temporomandibular (ATM).',
      en: 'The only movable bone of the skull, articulating with the temporal bone via the temporomandibular joint (TMJ).',
    },
    functionText: {
      pt: 'Sustenta a arcada dentária inferior e permite a mastigação e a articulação da fala.',
      en: 'Supports the lower teeth and enables chewing and speech articulation.',
    },
    connections: ['cranium', 'carotid_artery_r', 'carotid_artery_l'],
    focusTarget: [0, 1.54, 0.03],
    cameraOffset: [0.32, 0.05, 0.55],
  },
  {
    id: 'spine',
    system: 'skeletal',
    region: 'trunk',
    names: {
      pt: 'Coluna Vertebral',
      en: 'Vertebral Column',
      la: 'Columna vertebralis',
    },
    summary: {
      pt: 'Eixo ósseo central composto por 33 vértebras divididas nas regiões cervical, torácica, lombar, sacral e coccígea.',
      en: 'Central bony axis made up of 33 vertebrae divided into cervical, thoracic, lumbar, sacral, and coccygeal regions.',
    },
    functionText: {
      pt: 'Sustenta o peso corporal, garante flexibilidade ao tronco e protege a medula espinal dentro do canal vertebral.',
      en: 'Supports body weight, provides trunk flexibility, and protects the spinal cord within the vertebral canal.',
    },
    connections: ['cranium', 'ribcage', 'pelvis'],
    focusTarget: [0, 1.18, -0.06],
    cameraOffset: [0.65, 0.15, -0.85],
  },
  {
    id: 'clavicle_r',
    system: 'skeletal',
    region: 'upper_limb',
    names: {
      pt: 'Clavícula Direita',
      en: 'Right Clavicle',
      la: 'Clavicula dextra',
    },
    summary: {
      pt: 'Osso longo em formato de "S" que conecta o esterno à escápula no lado direito do tórax superior.',
      en: 'S-shaped long bone connecting the sternum to the scapula on the upper right chest.',
    },
    functionText: {
      pt: 'Atua como escora mecânica mantendo o ombro direito afastado do tronco e transmitindo forças do braço para o esqueleto axial.',
      en: 'Acts as a strut keeping the right shoulder positioned away from the trunk and transmitting forces from the arm to the axial skeleton.',
    },
    connections: ['sternum', 'humerus_r', 'deltoid_r'],
    focusTarget: [-0.1, 1.42, 0.05],
    cameraOffset: [-0.25, 0.12, 0.65],
  },
  {
    id: 'clavicle_l',
    system: 'skeletal',
    region: 'upper_limb',
    names: {
      pt: 'Clavícula Esquerda',
      en: 'Left Clavicle',
      la: 'Clavicula sinistra',
    },
    summary: {
      pt: 'Osso longo em formato de "S" que conecta o esterno à escápula no lado esquerdo do tórax superior.',
      en: 'S-shaped long bone connecting the sternum to the scapula on the upper left chest.',
    },
    functionText: {
      pt: 'Atua como escora mecânica mantendo o ombro esquerdo afastado do tronco e protegendo vasos subclávios subjacentes.',
      en: 'Acts as a strut keeping the left shoulder aligned and protecting underlying subclavian vessels.',
    },
    connections: ['sternum', 'humerus_l', 'deltoid_l'],
    focusTarget: [0.1, 1.42, 0.05],
    cameraOffset: [0.25, 0.12, 0.65],
  },
  {
    id: 'sternum',
    system: 'skeletal',
    region: 'trunk',
    names: {
      pt: 'Esterno',
      en: 'Sternum',
      la: 'Sternum',
    },
    summary: {
      pt: 'Osso plano localizado na linha média anterior do tórax, formado pelo manúbrio, corpo e processo xifoide.',
      en: 'Flat bone along the anterior midline of the chest consisting of the manubrium, body, and xiphoid process.',
    },
    functionText: {
      pt: 'Fecha a caixa torácica anteriormente por meio das cartilagens costais e protege o coração e os grandes vasos.',
      en: 'Closes the anterior rib cage via costal cartilages and shields the heart and great vessels.',
    },
    connections: ['ribcage', 'clavicle_r', 'clavicle_l', 'heart'],
    focusTarget: [0, 1.27, 0.09],
    cameraOffset: [0.25, 0.1, 0.7],
  },
  {
    id: 'ribcage',
    system: 'skeletal',
    region: 'trunk',
    names: {
      pt: 'Caixa Torácica (Costelas)',
      en: 'Rib Cage',
      la: 'Cavea thoracis (Costae)',
    },
    summary: {
      pt: 'Estrutura osteocartilaginosa formada por 12 pares de costelas articulados posteriormente às vértebras torácicas.',
      en: 'Osteocartilaginous cage formed by 12 pairs of ribs articulating posteriorly with the thoracic vertebrae.',
    },
    functionText: {
      pt: 'Protege órgãos vitais (coração e pulmões) e expande/retrai durante a respiração.',
      en: 'Protects vital thoracic organs (heart and lungs) and expands during respiration.',
    },
    connections: ['sternum', 'spine', 'lungs', 'heart'],
    focusTarget: [0, 1.26, 0.01],
    cameraOffset: [0.45, 0.12, 0.85],
  },
  {
    id: 'pelvis',
    system: 'skeletal',
    region: 'trunk',
    names: {
      pt: 'Pelve (Bacia)',
      en: 'Pelvis',
      la: 'Pelvis',
    },
    summary: {
      pt: 'Anel ósseo formado pelos ossos do quadril (ílio, ísquio e púbis), sacro e cóccix.',
      en: 'Bony ring formed by the hip bones (ilium, ischium, pubis), sacrum, and coccyx.',
    },
    functionText: {
      pt: 'Transmite o peso da parte superior do corpo para os fêmures e protege órgãos pélvicos e abdominais inferiores.',
      en: 'Transfers upper-body load to the femurs and protects pelvic and lower abdominal organs.',
    },
    connections: ['spine', 'femur_r', 'femur_l'],
    focusTarget: [0, 0.92, 0],
    cameraOffset: [0.4, 0.15, 0.85],
  },
  {
    id: 'humerus_r',
    system: 'skeletal',
    region: 'upper_limb',
    names: {
      pt: 'Úmero Direito',
      en: 'Right Humerus',
      la: 'Humerus dexter',
    },
    summary: {
      pt: 'Osso longo do braço direito, articulado superiormente com a escápula (ombro) e inferiormente com o rádio e a ulna (cotovelo).',
      en: 'Long bone of the right upper arm articulating proximally with the scapula and distally with the radius and ulna.',
    },
    functionText: {
      pt: 'Permite ampla mobilidade do membro superior direito e serve de alavanca para músculos como o deltoide e o bíceps.',
      en: 'Enables wide range of motion of the right upper limb and acts as a lever for the deltoid and biceps muscles.',
    },
    connections: ['clavicle_r', 'radius_ulna_r', 'biceps_brachii_r', 'deltoid_r'],
    focusTarget: [-0.23, 1.24, 0],
    cameraOffset: [-0.45, 0.1, 0.6],
  },
  {
    id: 'humerus_l',
    system: 'skeletal',
    region: 'upper_limb',
    names: {
      pt: 'Úmero Esquerdo',
      en: 'Left Humerus',
      la: 'Humerus sinister',
    },
    summary: {
      pt: 'Osso longo do braço esquerdo, articulado superiormente com a escápula (ombro) e inferiormente com o rádio e a ulna (cotovelo).',
      en: 'Long bone of the left upper arm articulating proximally with the scapula and distally with the radius and ulna.',
    },
    functionText: {
      pt: 'Permite ampla mobilidade do membro superior esquerdo e serve de alavanca para músculos do braço e ombro.',
      en: 'Enables wide mobility of the left upper limb and serves as an attachment lever for arm and shoulder muscles.',
    },
    connections: ['clavicle_l', 'radius_ulna_l', 'biceps_brachii_l', 'deltoid_l'],
    focusTarget: [0.23, 1.24, 0],
    cameraOffset: [0.45, 0.1, 0.6],
  },
  {
    id: 'radius_ulna_r',
    system: 'skeletal',
    region: 'upper_limb',
    names: {
      pt: 'Rádio e Ulna Direitos',
      en: 'Right Radius & Ulna',
      la: 'Radius et Ulna dextra',
    },
    summary: {
      pt: 'Par de ossos do antebraço direito: o rádio (lateral) e a ulna (medial), que giram entre si na pronação e supinação.',
      en: 'Pair of bones in the right forearm: the lateral radius and medial ulna, enabling pronation and supination.',
    },
    functionText: {
      pt: 'Estruturam o antebraço direito, formam a articulação do punho e permitem girar a palma da mão.',
      en: 'Provide the structural framework of the right forearm, form the wrist joint, and allow hand rotation.',
    },
    connections: ['humerus_r', 'biceps_brachii_r'],
    focusTarget: [-0.27, 0.97, 0.02],
    cameraOffset: [-0.45, 0.08, 0.55],
  },
  {
    id: 'radius_ulna_l',
    system: 'skeletal',
    region: 'upper_limb',
    names: {
      pt: 'Rádio e Ulna Esquerdos',
      en: 'Left Radius & Ulna',
      la: 'Radius et Ulna sinistra',
    },
    summary: {
      pt: 'Par de ossos do antebraço esquerdo: o rádio (lateral) e a ulna (medial), conectados por uma membrana interóssea.',
      en: 'Pair of bones in the left forearm: the lateral radius and medial ulna, joined by an interosseous membrane.',
    },
    functionText: {
      pt: 'Estruturam o antebraço esquerdo, articulam-se com o carpo e permitem a rotação do punho.',
      en: 'Support the left forearm, articulate with the carpal bones, and permit rotation of the hand.',
    },
    connections: ['humerus_l', 'biceps_brachii_l'],
    focusTarget: [0.27, 0.97, 0.02],
    cameraOffset: [0.45, 0.08, 0.55],
  },
  {
    id: 'femur_r',
    system: 'skeletal',
    region: 'lower_limb',
    names: {
      pt: 'Fêmur Direito',
      en: 'Right Femur',
      la: 'Femur dextrum',
    },
    summary: {
      pt: 'O maior e mais resistente osso do corpo humano, localizado na coxa direita entre o quadril e o joelho.',
      en: 'The longest and strongest bone in the human body, located in the right thigh between the hip and knee.',
    },
    functionText: {
      pt: 'Suporta o peso corporal na posição ereta e atua como alavanca principal para caminhar, correr e saltar.',
      en: 'Bears body weight during upright posture and acts as the primary lever for walking, running, and jumping.',
    },
    connections: ['pelvis', 'patella_r', 'tibia_fibula_r', 'quadriceps_r', 'femoral_artery_r'],
    focusTarget: [-0.1, 0.68, 0],
    cameraOffset: [-0.4, 0.12, 0.75],
  },
  {
    id: 'femur_l',
    system: 'skeletal',
    region: 'lower_limb',
    names: {
      pt: 'Fêmur Esquerdo',
      en: 'Left Femur',
      la: 'Femur sinistrum',
    },
    summary: {
      pt: 'Osso longo da coxa esquerda que se articula no acetábulo da pelve e distalmente com a tíbia e a patela.',
      en: 'Long bone of the left thigh articulating proximally at the hip acetabulum and distally with the tibia and patella.',
    },
    functionText: {
      pt: 'Sustenta a carga corporal e transmite forças musculares da coxa esquerda até a perna.',
      en: 'Supports body load and transmits muscular forces across the left thigh to the lower leg.',
    },
    connections: ['pelvis', 'patella_l', 'tibia_fibula_l', 'quadriceps_l', 'femoral_artery_l'],
    focusTarget: [0.1, 0.68, 0],
    cameraOffset: [0.4, 0.12, 0.75],
  },
  {
    id: 'patella_r',
    system: 'skeletal',
    region: 'lower_limb',
    names: {
      pt: 'Patela Direita',
      en: 'Right Patella',
      la: 'Patella dextra',
    },
    summary: {
      pt: 'Maior osso sesamoide do corpo, posicionado na frente da articulação do joelho direito dentro do tendão do quadríceps.',
      en: 'Largest sesamoid bone in the body, embedded within the quadriceps tendon in front of the right knee.',
    },
    functionText: {
      pt: 'Protege o joelho direito e aumenta a vantagem mecânica do músculo quadríceps durante a extensão da perna.',
      en: 'Protects the right knee joint and increases the mechanical leverage of the quadriceps during leg extension.',
    },
    connections: ['femur_r', 'tibia_fibula_r', 'quadriceps_r'],
    focusTarget: [-0.1, 0.47, 0.055],
    cameraOffset: [-0.25, 0.08, 0.5],
  },
  {
    id: 'patella_l',
    system: 'skeletal',
    region: 'lower_limb',
    names: {
      pt: 'Patela Esquerda',
      en: 'Left Patella',
      la: 'Patella sinistra',
    },
    summary: {
      pt: 'Osso sesamoide triangular localizado na face anterior do joelho esquerdo.',
      en: 'Triangular sesamoid bone positioned on the anterior aspect of the left knee.',
    },
    functionText: {
      pt: 'Protege a articulação do joelho esquerdo e otimiza a força de tração do quadríceps.',
      en: 'Shields the left knee joint and improves the pulling angle of the quadriceps tendon.',
    },
    connections: ['femur_l', 'tibia_fibula_l', 'quadriceps_l'],
    focusTarget: [0.1, 0.47, 0.055],
    cameraOffset: [0.25, 0.08, 0.5],
  },
  {
    id: 'tibia_fibula_r',
    system: 'skeletal',
    region: 'lower_limb',
    names: {
      pt: 'Tíbia e Fíbula Direitas',
      en: 'Right Tibia & Fibula',
      la: 'Tibia et Fibula dextra',
    },
    summary: {
      pt: 'Ossos da perna direita: a tíbia (medial, principal sustentação de carga) e a fíbula (lateral, estabilização do tornozelo).',
      en: 'Lower right leg bones: the weight-bearing medial tibia and the stabilizing lateral fibula.',
    },
    functionText: {
      pt: 'Transmitem o peso do joelho ao tornozelo e servem de origem para os músculos da panturrilha.',
      en: 'Transmit weight from the knee to the ankle and provide attachment for calf muscles.',
    },
    connections: ['femur_r', 'patella_r', 'gastrocnemius_r', 'great_saphenous_vein_r'],
    focusTarget: [-0.1, 0.27, 0],
    cameraOffset: [-0.4, 0.1, 0.7],
  },
  {
    id: 'tibia_fibula_l',
    system: 'skeletal',
    region: 'lower_limb',
    names: {
      pt: 'Tíbia e Fíbula Esquerdas',
      en: 'Left Tibia & Fibula',
      la: 'Tibia et Fibula sinistra',
    },
    summary: {
      pt: 'Ossos da perna esquerda: a tíbia medial robusta e a fíbula lateral delgada.',
      en: 'Bones of the left lower leg: the stout medial tibia and slender lateral fibula.',
    },
    functionText: {
      pt: 'Sustentam a perna esquerda, formam a pinça maleolar do tornozelo e ancoram músculos flexores e extensores.',
      en: 'Support the left lower leg, form the ankle mortise, and anchor leg musculature.',
    },
    connections: ['femur_l', 'patella_l', 'gastrocnemius_l', 'great_saphenous_vein_l'],
    focusTarget: [0.1, 0.27, 0],
    cameraOffset: [0.4, 0.1, 0.7],
  },

  // ==================== MUSCULAR SYSTEM ====================
  {
    id: 'pectoralis_major_r',
    system: 'muscular',
    region: 'trunk',
    names: {
      pt: 'Peitoral Maior Direito',
      en: 'Right Pectoralis Major',
      la: 'Musculus pectoralis major dexter',
    },
    summary: {
      pt: 'Músculo espesso em forma de leque que cobre a região anterior superior do tórax direito.',
      en: 'Thick fan-shaped muscle covering the upper anterior right chest wall.',
    },
    functionText: {
      pt: 'Realiza adução, flexão e rotação medial do braço direito na articulação do ombro.',
      en: 'Adducts, flexes, and medially rotates the right arm at the shoulder joint.',
    },
    connections: ['sternum', 'clavicle_r', 'humerus_r'],
    focusTarget: [-0.08, 1.31, 0.11],
    cameraOffset: [-0.25, 0.1, 0.6],
  },
  {
    id: 'pectoralis_major_l',
    system: 'muscular',
    region: 'trunk',
    names: {
      pt: 'Peitoral Maior Esquerdo',
      en: 'Left Pectoralis Major',
      la: 'Musculus pectoralis major sinister',
    },
    summary: {
      pt: 'Músculo espesso em forma de leque que recobre a parede anterior esquerda do tórax.',
      en: 'Thick fan-shaped muscle covering the upper anterior left chest wall.',
    },
    functionText: {
      pt: 'Promove adução, flexão e rotação interna do úmero esquerdo.',
      en: 'Adducts, flexes, and medially rotates the left humerus.',
    },
    connections: ['sternum', 'clavicle_l', 'humerus_l'],
    focusTarget: [0.08, 1.31, 0.11],
    cameraOffset: [0.25, 0.1, 0.6],
  },
  {
    id: 'deltoid_r',
    system: 'muscular',
    region: 'upper_limb',
    names: {
      pt: 'Deltoide Direito',
      en: 'Right Deltoid',
      la: 'Musculus deltoideus dexter',
    },
    summary: {
      pt: 'Músculo triangular dividido em porções anterior, média e posterior que envolve o ombro direito.',
      en: 'Triangular muscle with anterior, lateral, and posterior heads wrapping the right shoulder.',
    },
    functionText: {
      pt: 'Principal abdutor do braço direito (elevação lateral) e estabilizador da articulação glenoumeral.',
      en: 'Primary abductor of the right arm and stabilizer of the shoulder joint.',
    },
    connections: ['clavicle_r', 'humerus_r'],
    focusTarget: [-0.22, 1.38, 0],
    cameraOffset: [-0.4, 0.1, 0.5],
  },
  {
    id: 'deltoid_l',
    system: 'muscular',
    region: 'upper_limb',
    names: {
      pt: 'Deltoide Esquerdo',
      en: 'Left Deltoid',
      la: 'Musculus deltoideus sinister',
    },
    summary: {
      pt: 'Músculo triangular que forma o contorno arredondado do ombro esquerdo.',
      en: 'Triangular muscle forming the rounded contour of the left shoulder.',
    },
    functionText: {
      pt: 'Responsável pela abdução, flexão e extensão do braço esquerdo.',
      en: 'Responsible for abduction, flexion, and extension of the left arm.',
    },
    connections: ['clavicle_l', 'humerus_l'],
    focusTarget: [0.22, 1.38, 0],
    cameraOffset: [0.4, 0.1, 0.5],
  },
  {
    id: 'biceps_brachii_r',
    system: 'muscular',
    region: 'upper_limb',
    names: {
      pt: 'Bíceps Braquial Direito',
      en: 'Right Biceps Brachii',
      la: 'Musculus biceps brachii dexter',
    },
    summary: {
      pt: 'Músculo fusiforme com duas cabeças (curta e longa) situado na face anterior do braço direito.',
      en: 'Two-headed muscle on the anterior compartment of the right upper arm.',
    },
    functionText: {
      pt: 'Flexiona o cotovelo direito e realiza supinação do antebraço (girar a palma para cima).',
      en: 'Flexes the right elbow and supinates the forearm.',
    },
    connections: ['humerus_r', 'radius_ulna_r'],
    focusTarget: [-0.24, 1.23, 0.03],
    cameraOffset: [-0.38, 0.08, 0.5],
  },
  {
    id: 'biceps_brachii_l',
    system: 'muscular',
    region: 'upper_limb',
    names: {
      pt: 'Bíceps Braquial Esquerdo',
      en: 'Left Biceps Brachii',
      la: 'Musculus biceps brachii sinister',
    },
    summary: {
      pt: 'Músculo anterior do braço esquerdo composto pelas cabeças longa e curta.',
      en: 'Anterior upper arm muscle on the left side composed of long and short heads.',
    },
    functionText: {
      pt: 'Flexiona o cotovelo esquerdo e atua como potente supinador do antebraço.',
      en: 'Flexes the left elbow and strongly supinates the forearm.',
    },
    connections: ['humerus_l', 'radius_ulna_l'],
    focusTarget: [0.24, 1.23, 0.03],
    cameraOffset: [0.38, 0.08, 0.5],
  },
  {
    id: 'rectus_abdominis',
    system: 'muscular',
    region: 'trunk',
    names: {
      pt: 'Reto do Abdome',
      en: 'Rectus Abdominis',
      la: 'Musculus rectus abdominis',
    },
    summary: {
      pt: 'Par de músculos longos e segmentados na parede anterior do abdome, divididos pela linha alba.',
      en: 'Paired long segmented strap muscles running vertically along the anterior abdominal wall, separated by the linea alba.',
    },
    functionText: {
      pt: 'Flexiona o tronco para frente, estabiliza a pelve e auxilia na compressão abdominal e expiração forçada.',
      en: 'Flexes the trunk forward, stabilizes the pelvis, and compresses abdominal contents.',
    },
    connections: ['sternum', 'pelvis', 'stomach', 'liver'],
    focusTarget: [0, 1.07, 0.095],
    cameraOffset: [0.25, 0.1, 0.7],
  },
  {
    id: 'quadriceps_r',
    system: 'muscular',
    region: 'lower_limb',
    names: {
      pt: 'Quadríceps Femoral Direito',
      en: 'Right Quadriceps Femoris',
      la: 'Musculus quadriceps femoris dexter',
    },
    summary: {
      pt: 'Grupo muscular anterior da coxa direita formado por quatro ventres (reto femoral, vasto lateral, medial e intermédio).',
      en: 'Four-headed anterior right thigh muscle group (rectus femoris, vastus lateralis, medialis, and intermedius).',
    },
    functionText: {
      pt: 'Principal extensor do joelho direito; essencial para ficar de pé, subir escadas e caminhar.',
      en: 'Primary extensor of the right knee, essential for standing, walking, and climbing stairs.',
    },
    connections: ['femur_r', 'patella_r', 'femoral_artery_r'],
    focusTarget: [-0.105, 0.69, 0.035],
    cameraOffset: [-0.35, 0.1, 0.65],
  },
  {
    id: 'quadriceps_l',
    system: 'muscular',
    region: 'lower_limb',
    names: {
      pt: 'Quadríceps Femoral Esquerdo',
      en: 'Left Quadriceps Femoris',
      la: 'Musculus quadriceps femoris sinister',
    },
    summary: {
      pt: 'Grupo de quatro músculos na parte anterior da coxa esquerda que converge no tendão patelar.',
      en: 'Four-muscle group on the anterior left thigh converging onto the patellar tendon.',
    },
    functionText: {
      pt: 'Estende o joelho esquerdo e auxilia na flexão do quadril através do reto femoral.',
      en: 'Extends the left knee and assists hip flexion via the rectus femoris.',
    },
    connections: ['femur_l', 'patella_l', 'femoral_artery_l'],
    focusTarget: [0.105, 0.69, 0.035],
    cameraOffset: [0.35, 0.1, 0.65],
  },
  {
    id: 'gastrocnemius_r',
    system: 'muscular',
    region: 'lower_limb',
    names: {
      pt: 'Gastrocnêmio Direito (Panturrilha)',
      en: 'Right Gastrocnemius (Calf)',
      la: 'Musculus gastrocnemius dexter',
    },
    summary: {
      pt: 'Músculo superficial posterior da perna direita com duas cabeças que se unem ao tendão calcâneo (de Aquiles).',
      en: 'Superficial two-headed muscle of the posterior right leg inserting into the Achilles tendon.',
    },
    functionText: {
      pt: 'Realiza flexão plantar do tornozelo direito (ficar na ponta dos pés) e auxilia o retorno venoso.',
      en: 'Plantarflexes the right ankle (rising onto toes) and aids venous blood return.',
    },
    connections: ['tibia_fibula_r', 'great_saphenous_vein_r'],
    focusTarget: [-0.1, 0.3, -0.045],
    cameraOffset: [-0.35, 0.08, -0.6],
  },
  {
    id: 'gastrocnemius_l',
    system: 'muscular',
    region: 'lower_limb',
    names: {
      pt: 'Gastrocnêmio Esquerdo (Panturrilha)',
      en: 'Left Gastrocnemius (Calf)',
      la: 'Musculus gastrocnemius sinister',
    },
    summary: {
      pt: 'Músculo posterior proeminente da perna esquerda conectado ao osso calcâneo pelo tendão de Aquiles.',
      en: 'Prominent posterior left calf muscle attaching to the calcaneus via the Achilles tendon.',
    },
    functionText: {
      pt: 'Impulsiona o corpo durante a marcha, corrida e salto através da flexão plantar.',
      en: 'Propels the body during walking, running, and jumping via plantarflexion.',
    },
    connections: ['tibia_fibula_l', 'great_saphenous_vein_l'],
    focusTarget: [0.1, 0.3, -0.045],
    cameraOffset: [0.35, 0.08, -0.6],
  },

  // ==================== VASCULAR SYSTEM ====================
  {
    id: 'aorta',
    system: 'vascular',
    region: 'trunk',
    names: {
      pt: 'Artéria Aorta',
      en: 'Aorta',
      la: 'Aorta',
    },
    summary: {
      pt: 'Maior artéria do corpo humano; nasce no ventrículo esquerdo do coração, forma o arco aórtico e desce pelo tórax e abdome.',
      en: 'Largest artery in the body; originates from the left ventricle, forms the aortic arch, and descends through thorax and abdomen.',
    },
    functionText: {
      pt: 'Distribui sangue oxigenado sob alta pressão do coração para toda a circulação sistêmica.',
      en: 'Distributes oxygenated blood under high pressure from the heart to the systemic circulation.',
    },
    connections: ['heart', 'carotid_artery_r', 'carotid_artery_l', 'femoral_artery_r', 'femoral_artery_l'],
    focusTarget: [0.015, 1.15, 0.01],
    cameraOffset: [0.35, 0.15, 0.7],
  },
  {
    id: 'vena_cava',
    system: 'vascular',
    region: 'trunk',
    names: {
      pt: 'Veias Cavas (Superior e Inferior)',
      en: 'Superior & Inferior Vena Cava',
      la: 'Vena cava superior et inferior',
    },
    summary: {
      pt: 'Principais troncos venosos que convergem para o átrio direito do coração, trazendo sangue da cabeça, braços, tronco e pernas.',
      en: 'Great venous trunks emptying into the right atrium, returning blood from head, arms, trunk, and legs.',
    },
    functionText: {
      pt: 'Conduzem o sangue desoxigenado de todo o corpo de volta ao coração para ser reoxigenado nos pulmões.',
      en: 'Return deoxygenated venous blood from the entire body back to the right atrium.',
    },
    connections: ['heart', 'jugular_vein_r', 'jugular_vein_l', 'liver'],
    focusTarget: [-0.025, 1.16, 0.01],
    cameraOffset: [-0.35, 0.15, 0.7],
  },
  {
    id: 'carotid_artery_r',
    system: 'vascular',
    region: 'head',
    names: {
      pt: 'Artéria Carótida Comum Direita',
      en: 'Right Common Carotid Artery',
      la: 'Arteria carotis communis dextra',
    },
    summary: {
      pt: 'Artéria calibrosa que sobe pelo lado direito do pescoço e se divide em carótida interna e externa.',
      en: 'Major neck artery ascending on the right side before bifurcating into internal and external carotids.',
    },
    functionText: {
      pt: 'Fornece sangue oxigenado para o hemisfério cerebral direito, face e estruturas do pescoço.',
      en: 'Supplies oxygenated blood to the right cerebral hemisphere, face, and neck structures.',
    },
    connections: ['aorta', 'brain', 'jugular_vein_r'],
    focusTarget: [-0.03, 1.5, 0.02],
    cameraOffset: [-0.28, 0.05, 0.5],
  },
  {
    id: 'carotid_artery_l',
    system: 'vascular',
    region: 'head',
    names: {
      pt: 'Artéria Carótida Comum Esquerda',
      en: 'Left Common Carotid Artery',
      la: 'Arteria carotis communis sinistra',
    },
    summary: {
      pt: 'Origina-se diretamente do arco da aorta e sobe pelo lado esquerdo do pescoço até o crânio.',
      en: 'Arises directly from the aortic arch and ascends along the left side of the neck toward the skull.',
    },
    functionText: {
      pt: 'Irriga o encéfalo (lado esquerdo), olhos, face e glândulas do pescoço.',
      en: 'Perfuses the left side of the brain, eyes, face, and neck structures.',
    },
    connections: ['aorta', 'brain', 'jugular_vein_l'],
    focusTarget: [0.03, 1.5, 0.02],
    cameraOffset: [0.28, 0.05, 0.5],
  },
  {
    id: 'jugular_vein_r',
    system: 'vascular',
    region: 'head',
    names: {
      pt: 'Veia Jugular Interna Direita',
      en: 'Right Internal Jugular Vein',
      la: 'Vena jugularis interna dextra',
    },
    summary: {
      pt: 'Principal veia de drenagem do crânio e pescoço no lado direito, acompanhando lateralmente a artéria carótida.',
      en: 'Major venous drainage vessel of the right head and neck running lateral to the carotid artery.',
    },
    functionText: {
      pt: 'Drena o sangue venoso do encéfalo, face e pescoço para a veia cava superior.',
      en: 'Drains venous blood from the brain, face, and neck into the superior vena cava.',
    },
    connections: ['vena_cava', 'brain', 'carotid_artery_r'],
    focusTarget: [-0.045, 1.5, 0.015],
    cameraOffset: [-0.3, 0.05, 0.5],
  },
  {
    id: 'jugular_vein_l',
    system: 'vascular',
    region: 'head',
    names: {
      pt: 'Veia Jugular Interna Esquerda',
      en: 'Left Internal Jugular Vein',
      la: 'Vena jugularis interna sinistra',
    },
    summary: {
      pt: 'Veia profunda localizada no lado esquerdo do pescoço que coleta sangue dos seios durais do crânio.',
      en: 'Deep vein on the left side of the neck collecting blood from the cranial dural venous sinuses.',
    },
    functionText: {
      pt: 'Retorna o sangue venoso da cabeça e pescoço esquerdo em direção ao coração.',
      en: 'Returns venous blood from the left head and neck back toward the heart.',
    },
    connections: ['vena_cava', 'brain', 'carotid_artery_l'],
    focusTarget: [0.045, 1.5, 0.015],
    cameraOffset: [0.3, 0.05, 0.5],
  },
  {
    id: 'femoral_artery_r',
    system: 'vascular',
    region: 'lower_limb',
    names: {
      pt: 'Artéria Femoral Direita',
      en: 'Right Femoral Artery',
      la: 'Arteria femoralis dextra',
    },
    summary: {
      pt: 'Continuação da artéria ilíaca externa que percorre a face ântero-medial da coxa direita.',
      en: 'Continuation of the external iliac artery coursing down the anteromedial right thigh.',
    },
    functionText: {
      pt: 'Principal responsável pela irrigação sanguínea arterial de todo o membro inferior direito.',
      en: 'Primary arterial blood supply to the entire right lower limb.',
    },
    connections: ['aorta', 'femur_r', 'quadriceps_r'],
    focusTarget: [-0.085, 0.72, 0.025],
    cameraOffset: [-0.32, 0.08, 0.6],
  },
  {
    id: 'femoral_artery_l',
    system: 'vascular',
    region: 'lower_limb',
    names: {
      pt: 'Artéria Femoral Esquerda',
      en: 'Left Femoral Artery',
      la: 'Arteria femoralis sinistra',
    },
    summary: {
      pt: 'Grande tronco arterial da coxa esquerda localizado no trígono femoral e canal dos adutores.',
      en: 'Major arterial trunk of the left thigh passing through the femoral triangle and adductor canal.',
    },
    functionText: {
      pt: 'Leva sangue rico em oxigênio para os músculos, ossos e pele da perna esquerda.',
      en: 'Delivers oxygenated blood to the muscles, bones, and skin of the left leg.',
    },
    connections: ['aorta', 'femur_l', 'quadriceps_l'],
    focusTarget: [0.085, 0.72, 0.025],
    cameraOffset: [0.32, 0.08, 0.6],
  },
  {
    id: 'great_saphenous_vein_r',
    system: 'vascular',
    region: 'lower_limb',
    names: {
      pt: 'Veia Safena Magna Direita',
      en: 'Right Great Saphenous Vein',
      la: 'Vena saphena magna dextra',
    },
    summary: {
      pt: 'Veia superficial mais longa do corpo humano, subindo pela face medial do pé, perna e coxa direita.',
      en: 'Longest superficial vein in the body, ascending along the medial aspect of the right leg and thigh.',
    },
    functionText: {
      pt: 'Drena o sangue venoso superficial do membro inferior direito até a veia femoral.',
      en: 'Drains superficial venous blood of the right lower limb into the femoral vein.',
    },
    connections: ['vena_cava', 'tibia_fibula_r', 'gastrocnemius_r'],
    focusTarget: [-0.075, 0.48, 0.025],
    cameraOffset: [-0.32, 0.1, 0.65],
  },
  {
    id: 'great_saphenous_vein_l',
    system: 'vascular',
    region: 'lower_limb',
    names: {
      pt: 'Veia Safena Magna Esquerda',
      en: 'Left Great Saphenous Vein',
      la: 'Vena saphena magna sinistra',
    },
    summary: {
      pt: 'Veia superficial extensa que acompanha a parte interna da perna e da coxa esquerda.',
      en: 'Long superficial vein traveling up the medial side of the left leg and thigh.',
    },
    functionText: {
      pt: 'Conduz o retorno venoso superficial da perna esquerda e possui válvulas unidirecionais.',
      en: 'Carries superficial venous return from the left leg using one-way venous valves.',
    },
    connections: ['vena_cava', 'tibia_fibula_l', 'gastrocnemius_l'],
    focusTarget: [0.075, 0.48, 0.025],
    cameraOffset: [0.32, 0.1, 0.65],
  },

  // ==================== MAJOR ORGANS ====================
  {
    id: 'brain',
    system: 'organs',
    region: 'head',
    names: {
      pt: 'Encéfalo (Cérebro)',
      en: 'Brain (Encephalon)',
      la: 'Encephalon',
    },
    summary: {
      pt: 'Centro do sistema nervoso central alojado no interior do crânio, incluindo cérebro, cerebelo e tronco encefálico.',
      en: 'Central nervous system command organ housed inside the cranium, comprising cerebrum, cerebellum, and brainstem.',
    },
    functionText: {
      pt: 'Processa informações sensoriais, coordena movimentos voluntários, linguagem, memória e funções vitais.',
      en: 'Processes sensory input, coordinates movement, language, memory, and vital autonomic control.',
    },
    connections: ['cranium', 'carotid_artery_r', 'carotid_artery_l', 'spine'],
    focusTarget: [0, 1.67, -0.01],
    cameraOffset: [0.3, 0.12, 0.55],
  },
  {
    id: 'heart',
    system: 'organs',
    region: 'trunk',
    names: {
      pt: 'Coração',
      en: 'Heart',
      la: 'Cor',
    },
    summary: {
      pt: 'Órgão muscular oco com quatro câmaras localizado no mediastino, ligeiramente inclinado para a esquerda.',
      en: 'Four-chambered hollow muscular pump situated in the mediastinum, tilted slightly toward the left.',
    },
    functionText: {
      pt: 'Bombeia sangue continuamente para os pulmões (circulação pulmonar) e para todo o corpo (circulação sistêmica).',
      en: 'Continuously pumps blood to the lungs (pulmonary circuit) and throughout the body (systemic circuit).',
    },
    connections: ['aorta', 'vena_cava', 'lungs', 'sternum'],
    focusTarget: [0.02, 1.29, 0.03],
    cameraOffset: [0.28, 0.1, 0.55],
  },
  {
    id: 'lungs',
    system: 'organs',
    region: 'trunk',
    names: {
      pt: 'Pulmões',
      en: 'Lungs',
      la: 'Pulmones',
    },
    summary: {
      pt: 'Par de órgãos esponjosos situados na cavidade torácica (direito com 3 lobos e esquerdo com 2 lobos).',
      en: 'Paired spongy respiratory organs inside the thoracic cavity (3 lobes on the right, 2 lobes on the left).',
    },
    functionText: {
      pt: 'Realizam as trocas gasosas (hematose): absorvem oxigênio para o sangue e eliminam dióxido de carbono.',
      en: 'Perform gas exchange, oxygenating blood and removing carbon dioxide.',
    },
    connections: ['heart', 'ribcage'],
    focusTarget: [0, 1.3, 0.01],
    cameraOffset: [0.35, 0.12, 0.7],
  },
  {
    id: 'liver',
    system: 'organs',
    region: 'trunk',
    names: {
      pt: 'Fígado',
      en: 'Liver',
      la: 'Hepar',
    },
    summary: {
      pt: 'Maior glândula do corpo humano, posicionada no quadrante superior direito do abdome logo abaixo do diafragma.',
      en: 'Largest internal gland in the body, located in the right upper abdominal quadrant beneath the diaphragm.',
    },
    functionText: {
      pt: 'Produz bile, metaboliza nutrientes e medicamentos, armazena glicogênio e filtra toxinas do sangue.',
      en: 'Produces bile, metabolizes nutrients and drugs, stores glycogen, and detoxifies blood.',
    },
    connections: ['stomach', 'vena_cava', 'ribcage'],
    focusTarget: [-0.055, 1.12, 0.035],
    cameraOffset: [-0.32, 0.1, 0.6],
  },
  {
    id: 'stomach',
    system: 'organs',
    region: 'trunk',
    names: {
      pt: 'Estômago',
      en: 'Stomach',
      la: 'Gaster (Ventriculus)',
    },
    summary: {
      pt: 'Órgão muscular em formato de "J" situado no quadrante superior esquerdo do abdome entre o esôfago e o duodeno.',
      en: 'J-shaped muscular digestive organ in the left upper abdominal quadrant between the esophagus and duodenum.',
    },
    functionText: {
      pt: 'Secreta ácido clorídrico e enzimas digestivas (pepsina) para iniciar a digestão química e mecânica dos alimentos.',
      en: 'Secretes gastric acid and digestive enzymes to break down food mechanically and chemically.',
    },
    connections: ['liver', 'rectus_abdominis'],
    focusTarget: [0.05, 1.1, 0.035],
    cameraOffset: [0.32, 0.1, 0.6],
  },
];

export const ANATOMY_BY_ID = Object.fromEntries(
  ANATOMY_CATALOG.map((item) => [item.id, item]),
);
