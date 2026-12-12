/**
 * Acidentes anatômicos dos principais ossos do corpo humano.
 * Coordenadas relativas (0..1) dentro da bounding box real do osso:
 * - m2l: 0 = medial (ou esquerda p/ ossos ímpares), 1 = lateral (ou direita)
 * - b2t: 0 = inferior/distal, 1 = superior/proximal
 * - p2a: 0 = posterior, 1 = anterior
 */
export const BONE_LANDMARKS_BY_BASE_NAME = {
  Femur: [
    {
      id: 'femoral_head',
      names: { pt: 'Cabeça do Fêmur', en: 'Femoral Head', la: 'Caput femoris' },
      description: {
        pt: 'Superfície articular esférica que se encaixa no acetábulo do quadril formando a articulação coxofemoral.',
        en: 'Spherical articular head fitting into the pelvic acetabulum to form the hip joint.',
      },
      rel: [0.14, 0.94, 0.56],
    },
    {
      id: 'femoral_neck',
      names: { pt: 'Colo do Fêmur', en: 'Femoral Neck', la: 'Collum femoris' },
      description: {
        pt: 'Ponte óssea oblíqua que liga a cabeça à diáfise; região frequente de fraturas em idosos.',
        en: 'Oblique bony bridge connecting the head to the shaft; common site of hip fractures.',
      },
      rel: [0.36, 0.89, 0.52],
    },
    {
      id: 'greater_trochanter',
      names: { pt: 'Trocanter Maior', en: 'Greater Trochanter', la: 'Trochanter major' },
      description: {
        pt: 'Proeminência lateral palpável onde se inserem os músculos glúteo médio, glúteo mínimo e piriforme.',
        en: 'Large lateral prominence serving as insertion for the gluteus medius, minimus, and piriformis.',
      },
      rel: [0.86, 0.9, 0.46],
    },
    {
      id: 'lesser_trochanter',
      names: { pt: 'Trocanter Menor', en: 'Lesser Trochanter', la: 'Trochanter minor' },
      description: {
        pt: 'Pequena elevação póstero-medial logo abaixo do colo, local de inserção do músculo iliopsoas.',
        en: 'Posteromedial conical projection below the neck where the iliopsoas tendon inserts.',
      },
      rel: [0.35, 0.81, 0.34],
    },
    {
      id: 'femoral_shaft',
      names: { pt: 'Corpo (Diáfise) do Fêmur', en: 'Shaft of Femur', la: 'Corpus femoris' },
      description: {
        pt: 'Haste tubular longa e resistente, levemente arqueada anteriormente, com a linha áspera na face posterior.',
        en: 'Long tubular shaft bowed slightly anteriorly, featuring the linea aspera posteriorly.',
      },
      rel: [0.52, 0.5, 0.55],
    },
    {
      id: 'medial_condyle_femur',
      names: { pt: 'Côndilo Medial', en: 'Medial Condyle', la: 'Condylus medialis' },
      description: {
        pt: 'Superfície articular distal medial que desliza sobre o platô tibial medial no joelho.',
        en: 'Distal medial articular knuckle articulating with the medial tibial plateau.',
      },
      rel: [0.22, 0.04, 0.46],
    },
    {
      id: 'lateral_condyle_femur',
      names: { pt: 'Côndilo Lateral', en: 'Lateral Condyle', la: 'Condylus lateralis' },
      description: {
        pt: 'Superfície articular distal lateral do fêmur, alinhada com a patela e o côndilo lateral da tíbia.',
        en: 'Distal lateral articular knuckle supporting weight transmission across the knee.',
      },
      rel: [0.78, 0.04, 0.46],
    },
    {
      id: 'patellar_surface',
      names: { pt: 'Face Patelar (Tróclea)', en: 'Patellar Surface', la: 'Facies patellaris' },
      description: {
        pt: 'Sulco liso anterior na extremidade distal por onde a patela desliza durante a flexão do joelho.',
        en: 'Smooth anterior distal groove guiding the patella during knee flexion and extension.',
      },
      rel: [0.5, 0.05, 0.92],
    },
  ],

  Humerus: [
    {
      id: 'humeral_head',
      names: { pt: 'Cabeça do Úmero', en: 'Humeral Head', la: 'Caput humeri' },
      description: {
        pt: 'Porção proximal hemisférica que se articula com a cavidade glenoidal da escápula.',
        en: 'Hemispherical proximal surface articulating with the glenoid cavity of the scapula.',
      },
      rel: [0.18, 0.95, 0.55],
    },
    {
      id: 'greater_tubercle',
      names: { pt: 'Tubérculo Maior', en: 'Greater Tubercle', la: 'Tuberculum majus' },
      description: {
        pt: 'Projeção lateral proximal onde se inserem os músculos supraespinal, infraespinal e redondo menor.',
        en: 'Lateral proximal prominence anchoring the supraspinatus, infraspinatus, and teres minor.',
      },
      rel: [0.85, 0.93, 0.62],
    },
    {
      id: 'lesser_tubercle',
      names: { pt: 'Tubérculo Menor', en: 'Lesser Tubercle', la: 'Tuberculum minus' },
      description: {
        pt: 'Proeminência anterior proximal onde se insere o músculo subescapular.',
        en: 'Anterior proximal tubercle providing insertion for the subscapularis muscle.',
      },
      rel: [0.46, 0.89, 0.88],
    },
    {
      id: 'intertubercular_sulcus',
      names: { pt: 'Sulco Intertubercular', en: 'Intertubercular Sulcus', la: 'Sulcus intertubercularis' },
      description: {
        pt: 'Canal entre os tubérculos maior e menor por onde passa o tendão da cabeça longa do bíceps.',
        en: 'Bicipital groove housing the tendon of the long head of the biceps brachii.',
      },
      rel: [0.64, 0.88, 0.86],
    },
    {
      id: 'deltoid_tuberosity',
      names: { pt: 'Tuberosidade Deltoidea', en: 'Deltoid Tuberosity', la: 'Tuberositas deltoidea' },
      description: {
        pt: 'Área rugosa em forma de "V" na face lateral média do úmero onde se insere o músculo deltoide.',
        en: 'Roughened V-shaped lateral area mid-shaft for attachment of the deltoid muscle.',
      },
      rel: [0.82, 0.58, 0.6],
    },
    {
      id: 'medial_epicondyle_humerus',
      names: { pt: 'Epicôndilo Medial', en: 'Medial Epicondyle', la: 'Epicondylus medialis' },
      description: {
        pt: 'Saliência medial palpável no cotovelo; origem comum dos músculos flexores do antebraço (atrás dele passa o nervo ulnar).',
        en: 'Prominent medial elbow bump serving as common flexor origin; ulnar nerve passes posteriorly.',
      },
      rel: [0.12, 0.08, 0.45],
    },
    {
      id: 'lateral_epicondyle_humerus',
      names: { pt: 'Epicôndilo Lateral', en: 'Lateral Epicondyle', la: 'Epicondylus lateralis' },
      description: {
        pt: 'Saliência lateral distal que serve de origem para os músculos extensores do punho e dedos.',
        en: 'Lateral distal projection acting as common origin for forearm extensor muscles.',
      },
      rel: [0.88, 0.09, 0.48],
    },
    {
      id: 'trochlea_capitulum',
      names: { pt: 'Tróclea e Capítulo', en: 'Trochlea & Capitulum', la: 'Trochlea et Capitulum humeri' },
      description: {
        pt: 'Superfícies articulares distais: a tróclea (medial, em polia) recebe a ulna e o capítulo (lateral) recebe a cabeça do rádio.',
        en: 'Distal articular surfaces: medial pulley-like trochlea for the ulna and lateral capitulum for the radius.',
      },
      rel: [0.48, 0.03, 0.68],
    },
    {
      id: 'olecranon_fossa',
      names: { pt: 'Fossa do Olécrano', en: 'Olecranon Fossa', la: 'Fossa olecrani' },
      description: {
        pt: 'Depressão profunda na face posterior distal que acomoda o olécrano da ulna ao estender o cotovelo.',
        en: 'Deep posterior distal hollow receiving the ulnar olecranon during full elbow extension.',
      },
      rel: [0.5, 0.08, 0.16],
    },
  ],

  Scapula: [
    {
      id: 'acromion',
      names: { pt: 'Acrômio', en: 'Acromion', la: 'Acromion' },
      description: {
        pt: 'Prolongamento lateral da espinha da escápula que forma o teto do ombro e se articula com a clavícula.',
        en: 'Lateral continuation of the scapular spine forming the summit of the shoulder.',
      },
      rel: [0.92, 0.94, 0.65],
    },
    {
      id: 'coracoid_process',
      names: { pt: 'Processo Coracoide', en: 'Coracoid Process', la: 'Processus coracoideus' },
      description: {
        pt: 'Projeção anterior em gancho abaixo da clavícula; âncora do peitoral menor e cabeça curta do bíceps.',
        en: 'Hook-like anterior projection anchoring the pectoralis minor and short head of biceps.',
      },
      rel: [0.78, 0.84, 0.92],
    },
    {
      id: 'glenoid_cavity',
      names: { pt: 'Cavidade Glenoidal', en: 'Glenoid Cavity', la: 'Cavitas glenoidalis' },
      description: {
        pt: 'Fossa rasa em formato de pera no ângulo lateral que recebe a cabeça do úmero.',
        en: 'Shallow pear-shaped lateral socket articulating with the humeral head.',
      },
      rel: [0.9, 0.68, 0.64],
    },
    {
      id: 'scapular_spine',
      names: { pt: 'Espinha da Escápula', en: 'Spine of Scapula', la: 'Spina scapulae' },
      description: {
        pt: 'Crista óssea transversal posterior que divide as fossas supraespinal e infraespinal.',
        en: 'Prominent posterior ridge separating the supraspinous and infraspinous fossae.',
      },
      rel: [0.55, 0.78, 0.18],
    },
    {
      id: 'inferior_angle_scapula',
      names: { pt: 'Ângulo Inferior', en: 'Inferior Angle', la: 'Angulus inferior' },
      description: {
        pt: 'Vértice inferior da escápula, referência anatômica alinhada à 7ª costela/vértebra T7.',
        en: 'Lowest tip of the scapula, roughly aligned with the 7th rib and T7 vertebra.',
      },
      rel: [0.18, 0.04, 0.45],
    },
  ],

  Clavicle: [
    {
      id: 'sternal_end_clavicle',
      names: { pt: 'Extremidade Esternal', en: 'Sternal End', la: 'Extremitas sternalis' },
      description: {
        pt: 'Ponta medial arredondada que se articula com o manúbrio do esterno.',
        en: 'Rounded medial end articulating with the manubrium of the sternum.',
      },
      rel: [0.08, 0.35, 0.75],
    },
    {
      id: 'acromial_end_clavicle',
      names: { pt: 'Extremidade Acromial', en: 'Acromial End', la: 'Extremitas acromialis' },
      description: {
        pt: 'Ponta lateral achatada que se articula com o acrômio da escápula.',
        en: 'Flattened lateral end articulating with the acromion of the scapula.',
      },
      rel: [0.94, 0.78, 0.35],
    },
  ],

  Tibia: [
    {
      id: 'medial_condyle_tibia',
      names: { pt: 'Côndilo Medial da Tíbia', en: 'Medial Condyle of Tibia', la: 'Condylus medialis tibiae' },
      description: {
        pt: 'Platô articular medial proximal que recebe o côndilo medial do fêmur e o menisco medial.',
        en: 'Proximal medial articular plateau supporting the medial femoral condyle and meniscus.',
      },
      rel: [0.22, 0.96, 0.52],
    },
    {
      id: 'lateral_condyle_tibia',
      names: { pt: 'Côndilo Lateral da Tíbia', en: 'Lateral Condyle of Tibia', la: 'Condylus lateralis tibiae' },
      description: {
        pt: 'Platô articular lateral proximal; possui faceta póstero-inferior para a cabeça da fíbula.',
        en: 'Proximal lateral articular plateau featuring a facet for the fibular head.',
      },
      rel: [0.82, 0.96, 0.52],
    },
    {
      id: 'tibial_tuberosity',
      names: { pt: 'Tuberosidade da Tíbia', en: 'Tibial Tuberosity', la: 'Tuberositas tibiae' },
      description: {
        pt: 'Saliência anterior logo abaixo do joelho onde se fixa o ligamento patelar.',
        en: 'Anterior bony prominence below the knee serving as attachment for the patellar ligament.',
      },
      rel: [0.5, 0.86, 0.92],
    },
    {
      id: 'anterior_border_tibia',
      names: { pt: 'Margem Anterior (Crista da Tíbia)', en: 'Anterior Border', la: 'Margo anterior tibiae' },
      description: {
        pt: 'Borda subcutânea afiada ("canela") facilmente palpável ao longo da perna.',
        en: 'Sharp subcutaneous ridge ("shin") palpable along the front of the lower leg.',
      },
      rel: [0.52, 0.52, 0.86],
    },
    {
      id: 'medial_malleolus',
      names: { pt: 'Maléolo Medial', en: 'Medial Malleolus', la: 'Malleolus medialis' },
      description: {
        pt: 'Proeminência interna do tornozelo que estabiliza o tálus medialmente.',
        en: 'Inner ankle prominence stabilizing the talus medially.',
      },
      rel: [0.18, 0.04, 0.52],
    },
  ],

  Fibula: [
    {
      id: 'fibular_head',
      names: { pt: 'Cabeça da Fíbula', en: 'Head of Fibula', la: 'Caput fibulae' },
      description: {
        pt: 'Extremidade proximal palpável lateralmente no joelho; próxima ao nervo fibular comum.',
        en: 'Proximal lateral knee landmark closely related to the common fibular nerve.',
      },
      rel: [0.55, 0.95, 0.5],
    },
    {
      id: 'lateral_malleolus',
      names: { pt: 'Maléolo Lateral', en: 'Lateral Malleolus', la: 'Malleolus lateralis' },
      description: {
        pt: 'Extremidade distal proeminente na face externa do tornozelo.',
        en: 'Distal prominence forming the outer ankle landmark.',
      },
      rel: [0.75, 0.04, 0.5],
    },
  ],

  Radius: [
    {
      id: 'radial_head',
      names: { pt: 'Cabeça do Rádio', en: 'Head of Radius', la: 'Caput radii' },
      description: {
        pt: 'Disco articular proximal que gira contra a ulna e o capítulo do úmero na pronação/supinação.',
        en: 'Proximal disc rotating against the ulna and humeral capitulum during forearm rotation.',
      },
      rel: [0.5, 0.96, 0.5],
    },
    {
      id: 'radial_tuberosity',
      names: { pt: 'Tuberosidade do Rádio', en: 'Radial Tuberosity', la: 'Tuberositas radii' },
      description: {
        pt: 'Saliência medial abaixo do colo do rádio onde se insere o músculo bíceps braquial.',
        en: 'Medial prominence distal to the radial neck receiving the biceps brachii tendon.',
      },
      rel: [0.28, 0.85, 0.65],
    },
    {
      id: 'radial_styloid',
      names: { pt: 'Processo Estiloide do Rádio', en: 'Radial Styloid Process', la: 'Processus styloideus radii' },
      description: {
        pt: 'Ponta distal lateral do rádio no punho, referência na tabaqueira anatômica.',
        en: 'Lateral distal tip at the wrist forming the lateral wall of the anatomical snuffbox.',
      },
      rel: [0.82, 0.04, 0.55],
    },
  ],

  Ulna: [
    {
      id: 'olecranon',
      names: { pt: 'Olécrano', en: 'Olecranon', la: 'Olecranon' },
      description: {
        pt: 'Ponta posterior proeminente do cotovelo onde se insere o músculo tríceps braquial.',
        en: 'Prominent posterior elbow point where the triceps brachii inserts.',
      },
      rel: [0.5, 0.96, 0.2],
    },
    {
      id: 'trochlear_notch',
      names: { pt: 'Incisura Troclear', en: 'Trochlear Notch', la: 'Incisura trochlearis' },
      description: {
        pt: 'Cavidade em forma de chave inglesa que abraça a tróclea do úmero no cotovelo.',
        en: 'Wrench-shaped articular notch clasping the humeral trochlea.',
      },
      rel: [0.5, 0.9, 0.82],
    },
    {
      id: 'ulnar_styloid',
      names: { pt: 'Processo Estiloide da Ulna', en: 'Ulnar Styloid Process', la: 'Processus styloideus ulnae' },
      description: {
        pt: 'Pequena projeção distal medial palpável no lado do dedo mínimo no punho.',
        en: 'Small medial distal projection palpable on the pinky side of the wrist.',
      },
      rel: [0.3, 0.04, 0.45],
    },
  ],

  'Hip bone': [
    {
      id: 'iliac_crest',
      names: { pt: 'Crista Ilíaca', en: 'Iliac Crest', la: 'Crista iliaca' },
      description: {
        pt: 'Borda superior arqueada da asa do ílio, facilmente palpável na cintura.',
        en: 'Curved superior border of the ilium palpable along the waist.',
      },
      rel: [0.55, 0.96, 0.45],
    },
    {
      id: 'asis',
      names: { pt: 'Espinha Ilíaca Ântero-Superior (EIAS)', en: 'Anterior Superior Iliac Spine', la: 'Spina iliaca anterior superior' },
      description: {
        pt: 'Ponto ósseo anterior palpável onde se originam o ligamento inguinal e o músculo sartório.',
        en: 'Key anterior pelvic landmark anchoring the inguinal ligament and sartorius.',
      },
      rel: [0.85, 0.78, 0.92],
    },
    {
      id: 'acetabulum',
      names: { pt: 'Acetábulo', en: 'Acetabulum', la: 'Acetabulum' },
      description: {
        pt: 'Cavidade hemisférica profunda formada pela união do ílio, ísquio e púbis para receber a cabeça do fêmur.',
        en: 'Deep cup-shaped socket formed by ilium, ischium, and pubis holding the femoral head.',
      },
      rel: [0.76, 0.42, 0.56],
    },
    {
      id: 'ischial_tuberosity',
      names: { pt: 'Túber Isquiático', en: 'Ischial Tuberosity', la: 'Tuber ischiadicum' },
      description: {
        pt: 'Massa óssea póstero-inferior que sustenta o peso ao sentar e origina os músculos isquiotibiais.',
        en: 'Weight-bearing sitting bone and origin of the hamstring muscles.',
      },
      rel: [0.45, 0.06, 0.22],
    },
    {
      id: 'pubic_body',
      names: { pt: 'Corpo do Púbis (Sínfise)', en: 'Pubic Body', la: 'Corpus ossis pubis' },
      description: {
        pt: 'Região ântero-medial que se une ao lado oposto através da sínfise púbica.',
        en: 'Anteromedial pelvic segment meeting the contralateral pubis at the pubic symphysis.',
      },
      rel: [0.08, 0.24, 0.88],
    },
  ],

  Mandible: [
    {
      id: 'condylar_process',
      names: { pt: 'Processo Condilar (Cabeça)', en: 'Condylar Process', la: 'Processus condylaris' },
      description: {
        pt: 'Porção póstero-superior que se articula com o osso temporal na ATM.',
        en: 'Posterosuperior projection forming the temporomandibular joint (TMJ).',
      },
      rel: [0.9, 0.94, 0.16],
    },
    {
      id: 'coronoid_process_mandible',
      names: { pt: 'Processo Coronoide da Mandíbula', en: 'Coronoid Process', la: 'Processus coronoideus mandibulae' },
      description: {
        pt: 'Lâmina triangular anterior ao côndilo onde se insere o músculo temporal.',
        en: 'Anterior triangular projection where the temporalis muscle attaches.',
      },
      rel: [0.85, 0.9, 0.44],
    },
    {
      id: 'mandibular_angle',
      names: { pt: 'Ângulo da Mandíbula (Gônio)', en: 'Angle of Mandible', la: 'Angulus mandibulae' },
      description: {
        pt: 'Transição entre o ramo e o corpo da mandíbula, inserção do músculo masseter.',
        en: 'Junction of ramus and body serving as masseter attachment.',
      },
      rel: [0.88, 0.32, 0.28],
    },
    {
      id: 'mental_protuberance',
      names: { pt: 'Protuberância Mentual (Queixo)', en: 'Mental Protuberance', la: 'Protuberantia mentalis' },
      description: {
        pt: 'Elevação mediana inferior anterior que forma o contorno do queixo.',
        en: 'Anterior median elevation forming the prominence of the chin.',
      },
      rel: [0.5, 0.08, 0.95],
    },
  ],

  'Temporal bone': [
    {
      id: 'external_acoustic_meatus',
      names: { pt: 'Meato Acústico Externo', en: 'External Acoustic Meatus', la: 'Meatus acusticus externus' },
      description: {
        pt: 'Canal ósseo que conduz o som da orelha externa até a membrana timpânica.',
        en: 'Bony ear canal conducting sound waves toward the tympanic membrane.',
      },
      rel: [0.82, 0.45, 0.52],
    },
    {
      id: 'mastoid_process',
      names: { pt: 'Processo Mastoide', en: 'Mastoid Process', la: 'Processus mastoideus' },
      description: {
        pt: 'Proeminência cônica atrás da orelha onde se insere o músculo esternocleidomastóideo.',
        en: 'Conical bony prominence behind the ear anchoring the sternocleidomastoid.',
      },
      rel: [0.78, 0.16, 0.3],
    },
    {
      id: 'zygomatic_process_temporal',
      names: { pt: 'Processo Zigomático', en: 'Zygomatic Process', la: 'Processus zygomaticus' },
      description: {
        pt: 'Ponte anterior que se une ao osso zigomático formando o arco zigomático.',
        en: 'Anterior bridge joining the zygomatic bone to form the zygomatic arch.',
      },
      rel: [0.9, 0.55, 0.88],
    },
  ],

  'Frontal bone': [
    {
      id: 'glabella',
      names: { pt: 'Glabela', en: 'Glabella', la: 'Glabella' },
      description: {
        pt: 'Área lisa mediana entre os arcos superciliares acima da raiz do nariz.',
        en: 'Smooth midline region between the superciliary arches above the nasal bridge.',
      },
      rel: [0.5, 0.22, 0.96],
    },
    {
      id: 'supraorbital_margin',
      names: { pt: 'Margem Supraorbital', en: 'Supraorbital Margin', la: 'Margo supraorbitalis' },
      description: {
        pt: 'Borda superior protetora da órbita ocular com a incisura/forame supraorbital.',
        en: 'Upper protective rim of the eye orbit containing the supraorbital notch.',
      },
      rel: [0.28, 0.16, 0.92],
    },
    {
      id: 'frontal_eminence',
      names: { pt: 'Túber Frontal (Bossa)', en: 'Frontal Eminence', la: 'Tuber frontale' },
      description: {
        pt: 'Elevação arredondada da testa acima de cada arco superciliar.',
        en: 'Rounded prominence of the forehead above each brow ridge.',
      },
      rel: [0.3, 0.65, 0.85],
    },
  ],

  'Occipital bone': [
    {
      id: 'external_occipital_protuberance',
      names: { pt: 'Protuberância Occipital Externa (Ínio)', en: 'External Occipital Protuberance', la: 'Protuberantia occipitalis externa' },
      description: {
        pt: 'Saliência mediana na nuca onde se fixa o ligamento nucal e o músculo trapézio.',
        en: 'Midline posterior skull bump anchoring the nuchal ligament and trapezius.',
      },
      rel: [0.5, 0.45, 0.08],
    },
    {
      id: 'foramen_magnum',
      names: { pt: 'Forame Magno', en: 'Foramen Magnum', la: 'Foramen magnum' },
      description: {
        pt: 'Grande abertura na base do crânio por onde o tronco encefálico continua como medula espinal.',
        en: 'Large cranial base opening transmitting the spinal cord and vertebral arteries.',
      },
      rel: [0.5, 0.1, 0.46],
    },
  ],

  'Manubrium of sternum': [
    {
      id: 'jugular_notch',
      names: { pt: 'Incisura Jugular (Fúrcula Esternal)', en: 'Jugular Notch', la: 'Incisura jugularis sterni' },
      description: {
        pt: 'Depressão mediana no topo do manúbrio, referência palpável na base anterior do pescoço.',
        en: 'Midline U-shaped dip at the top of the manubrium at the base of the neck.',
      },
      rel: [0.5, 0.92, 0.78],
    },
    {
      id: 'sternal_angle',
      names: { pt: 'Ângulo Esternal (de Louis)', en: 'Sternal Angle', la: 'Angulus sterni' },
      description: {
        pt: 'Junção entre manúbrio e corpo do esterno, alinhada à 2ª costela e à bifurcação da traqueia.',
        en: 'Manubriosternal junction aligned with the 2nd rib and tracheal bifurcation.',
      },
      rel: [0.5, 0.06, 0.82],
    },
  ],

  'Atlas (C1)': [
    {
      id: 'anterior_arch_atlas',
      names: { pt: 'Arco Anterior do Atlas', en: 'Anterior Arch of Atlas', la: 'Arcus anterior atlantis' },
      description: {
        pt: 'Substitui o corpo vertebral em C1 e possui fóvea articular para o dente do áxis (C2).',
        en: 'Replaces the vertebral body at C1 and articulates with the dens of C2.',
      },
      rel: [0.5, 0.5, 0.92],
    },
    {
      id: 'transverse_process_atlas',
      names: { pt: 'Processo Transverso (com Forame)', en: 'Transverse Process', la: 'Processus transversus' },
      description: {
        pt: 'Projeção lateral longa atravessada pelo forame transversário (artéria vertebral).',
        en: 'Wide lateral wing pierced by the transverse foramen for the vertebral artery.',
      },
      rel: [0.08, 0.5, 0.48],
    },
  ],

  'Axis (C2)': [
    {
      id: 'dens_axis',
      names: { pt: 'Dente do Áxis (Processo Odontoide)', en: 'Dens (Odontoid Process)', la: 'Dens axis' },
      description: {
        pt: 'Pivô vertical superior que permite a rotação da cabeça ("movimento de não").',
        en: 'Vertical peg-like pivot around which C1 and the skull rotate.',
      },
      rel: [0.5, 0.9, 0.68],
    },
    {
      id: 'spinous_process_axis',
      names: { pt: 'Processo Espinhoso Bífido', en: 'Bifid Spinous Process', la: 'Processus spinosus' },
      description: {
        pt: 'Projeção posterior robusta e bifurcada de C2 para inserção de músculos suboccipitais.',
        en: 'Stout posterior bifid projection anchoring deep neck muscles.',
      },
      rel: [0.5, 0.25, 0.08],
    },
  ],

  Sacrum: [
    {
      id: 'sacral_promontory',
      names: { pt: 'Promontório Sacral', en: 'Sacral Promontory', la: 'Promontorium ossis sacri' },
      description: {
        pt: 'Borda ântero-superior saliente de S1 que delimita a abertura superior da pelve.',
        en: 'Projecting anterosuperior edge of S1 marking the posterior pelvic brim.',
      },
      rel: [0.5, 0.92, 0.82],
    },
    {
      id: 'anterior_sacral_foramina',
      names: { pt: 'Forames Sacrais Anteriores', en: 'Anterior Sacral Foramina', la: 'Foramina sacralia anteriora' },
      description: {
        pt: 'Pares de aberturas pélvicas por onde emergem os ramos anteriores dos nervos espinais sacrais.',
        en: 'Paired pelvic openings transmitting anterior rami of sacral spinal nerves.',
      },
      rel: [0.35, 0.55, 0.65],
    },
    {
      id: 'median_sacral_crest',
      names: { pt: 'Crista Sacral Mediana', en: 'Median Sacral Crest', la: 'Crista sacralis mediana' },
      description: {
        pt: 'Linha posterior formada pela fusão dos processos espinhosos das vértebras sacrais.',
        en: 'Posterior midline ridge formed by fused sacral spinous processes.',
      },
      rel: [0.5, 0.5, 0.15],
    },
  ],
};

/**
 * Calcula a lista de acidentes anatômicos com suas coordenadas 3D reais
 * a partir da bounding box (min/max) do osso selecionado.
 */
export function getLandmarksForStructure(structure) {
  if (!structure || structure.system !== 'skeletal' || !structure.bounds) {
    return [];
  }

  const rawId = structure.id;
  const isLeft = rawId.endsWith('.l');
  const isRight = rawId.endsWith('.r');
  const baseName = isLeft || isRight ? rawId.slice(0, -2) : rawId;

  const definitions = BONE_LANDMARKS_BY_BASE_NAME[baseName];
  if (!definitions) return [];

  const { min, max } = structure.bounds;
  const dx = max[0] - min[0];
  const dy = max[1] - min[1];
  const dz = max[2] - min[2];

  return definitions.map((def, idx) => {
    const [m2l, b2t, p2a] = def.rel;
    // Para ossos direitos (.r, em -X), o lado medial fica em max[0] e o lateral em min[0].
    // Para ossos esquerdos (.l, em +X), o lado medial fica em min[0] e o lateral em max[0].
    const x = isRight ? max[0] - dx * m2l : min[0] + dx * m2l;
    const y = min[1] + dy * b2t;
    const z = min[2] + dz * p2a;

    return {
      ...def,
      index: idx + 1,
      position: [x, y, z],
    };
  });
}
