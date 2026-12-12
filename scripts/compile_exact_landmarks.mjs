import fs from 'node:fs';
import * as THREE from 'three';

const raw = JSON.parse(fs.readFileSync('./scripts/skeletal_landmarks_raw.json', 'utf8'));
const glbBuf = fs.readFileSync('./scripts/skeleton_tmp.glb');

function loadBoneVerticesFromGlb(buf) {
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
  const binStart = 20 + jsonLen + 8;
  const bin = buf.subarray(binStart);

  function readPositions(accessorIdx) {
    const acc = gltf.accessors[accessorIdx];
    const bv = gltf.bufferViews[acc.bufferView];
    const byteOffset = (bv.byteOffset || 0) + (acc.byteOffset || 0);
    const stride = bv.byteStride || 12;
    const count = acc.count;
    const out = new Float32Array(count * 3);
    const dv = new DataView(bin.buffer, bin.byteOffset + byteOffset, count * stride);
    for (let i = 0; i < count; i++) {
      const base = i * stride;
      out[i * 3] = dv.getFloat32(base, true);
      out[i * 3 + 1] = dv.getFloat32(base + 4, true);
      out[i * 3 + 2] = dv.getFloat32(base + 8, true);
    }
    return out;
  }

  const parentOf = new Map();
  gltf.nodes.forEach((n, idx) => {
    (n.children || []).forEach((c) => parentOf.set(c, idx));
  });

  function getLocalMatrix(node) {
    if (node.matrix) {
      return new THREE.Matrix4().fromArray(node.matrix);
    }
    const pos = new THREE.Vector3(...(node.translation || [0, 0, 0]));
    const quat = new THREE.Quaternion(...(node.rotation || [0, 0, 0, 1]));
    const scl = new THREE.Vector3(...(node.scale || [1, 1, 1]));
    return new THREE.Matrix4().compose(pos, quat, scl);
  }

  const worldMatrices = gltf.nodes.map((_, idx) => {
    const chain = [];
    let cur = idx;
    while (cur !== undefined) {
      chain.unshift(cur);
      cur = parentOf.get(cur);
    }
    const m = new THREE.Matrix4();
    for (const c of chain) {
      m.multiply(getLocalMatrix(gltf.nodes[c]));
    }
    return m;
  });

  const vertsByBoneName = new Map();
  const v = new THREE.Vector3();

  gltf.nodes.forEach((node, idx) => {
    if (node.mesh === undefined || !node.name) return;
    const mesh = gltf.meshes[node.mesh];
    const wm = worldMatrices[idx];
    const list = vertsByBoneName.get(node.name) || [];

    for (const prim of mesh.primitives) {
      if (prim.attributes.POSITION === undefined) continue;
      const rawPos = readPositions(prim.attributes.POSITION);
      for (let i = 0; i < rawPos.length; i += 3) {
        v.set(rawPos[i], rawPos[i + 1], rawPos[i + 2]).applyMatrix4(wm);
        list.push([v.x, v.y, v.z]);
      }
    }
    vertsByBoneName.set(node.name, list);
  });

  return vertsByBoneName;
}

const EXACT_LANDMARK_DICT = {
  'Acetabular fossa': { pt: 'Fossa do Acetábulo', la: 'Fossa acetabuli' },
  'Acetabular margin': { pt: 'Margem do Acetábulo (Limbo)', la: 'Limbus acetabuli' },
  'Acetabular notch': { pt: 'Incisura do Acetábulo', la: 'Incisura acetabuli' },
  Acetabulum: { pt: 'Acetábulo', la: 'Acetabulum' },
  'Acromial angle': { pt: 'Ângulo do Acrômio', la: 'Angulus acromii' },
  'Acromial end': { pt: 'Extremidade Acromial', la: 'Extremitas acromialis' },
  'Acromial facet': { pt: 'Face Articular Acromial', la: 'Facies articularis acromialis' },
  Acromion: { pt: 'Acrômio', la: 'Acromion' },
  'Adductor tubercle': { pt: 'Tubérculo do Adutor', la: 'Tuberculum adductorium' },
  'Ala of ilium': { pt: 'Asa do Ílio', la: 'Ala ossis ilii' },
  'Ala of sacrum': { pt: 'Asa do Sacro', la: 'Ala ossis sacri' },
  'Anatomical neck of humerus': { pt: 'Colo Anatômico do Úmero', la: 'Collum anatomicum humeri' },
  'Surgical neck of humerus': { pt: 'Colo Cirúrgico do Úmero', la: 'Collum chirurgicum humeri' },
  'Anterior superior iliac spine': { pt: 'Espinha Ilíaca Ântero-Superior (EIAS)', la: 'Spina iliaca anterior superior' },
  'Anterior inferior iliac spine': { pt: 'Espinha Ilíaca Ântero-Inferior (EIAI)', la: 'Spina iliaca anterior inferior' },
  'Posterior superior iliac spine': { pt: 'Espinha Ilíaca Póstero-Superior (EIPS)', la: 'Spina iliaca posterior superior' },
  'Posterior inferior iliac spine': { pt: 'Espinha Ilíaca Póstero-Inferior (EIPI)', la: 'Spina iliaca posterior inferior' },
  'Annular epiphysis': { pt: 'Epífise Anular', la: 'Epiphysis anularis' },
  'Capitulum of humerus': { pt: 'Capítulo do Úmero', la: 'Capitulum humeri' },
  'Carotid sulcus': { pt: 'Sulco Carótico', la: 'Sulcus caroticus' },
  'Chiasmatic sulcus': { pt: 'Sulco Quiasmático', la: 'Sulcus prechiasmaticus' },
  'Conoid tubercle': { pt: 'Tubérculo Conoide', la: 'Tuberculum conoideum' },
  'Coracoid process': { pt: 'Processo Coracoide', la: 'Processus coracoideus' },
  'Coronoid fossa': { pt: 'Fossa Coronoide', la: 'Fossa coronoidea' },
  'Coronoid process': { pt: 'Processo Coronoide da Mandíbula', la: 'Processus coronoideus mandibulae' },
  'Coronoid process of ulna': { pt: 'Processo Coronoide da Ulna', la: 'Processus coronoideus ulnae' },
  'Cruciform eminence': { pt: 'Eminência Cruciforme', la: 'Eminentia cruciformis' },
  'Deltoid tubercle': { pt: 'Tubérculo Deltoideo', la: 'Tuberculum deltoideum' },
  'Deltoid tuberosity': { pt: 'Tuberosidade para o Músculo Deltoide', la: 'Tuberositas deltoidea' },
  'Dens axis': { pt: 'Dente do Áxis (Processo Odontoide)', la: 'Dens axis' },
  'Digastric fossa': { pt: 'Fossa Digástrica', la: 'Fossa digastrica' },
  'Dorsal radial tubercle': { pt: 'Tubérculo Dorsal do Rádio (de Lister)', la: 'Tuberculum dorsale radii' },
  'Dorsum sellae': { pt: 'Dorso da Sela', la: 'Dorsum sellae' },
  'External occipital protuberance': { pt: 'Protuberância Occipital Externa (Ínio)', la: 'Protuberantia occipitalis externa' },
  'Internal occipital protuberance': { pt: 'Protuberância Occipital Interna', la: 'Protuberantia occipitalis interna' },
  'External occipital crest': { pt: 'Crista Occipital Externa', la: 'Crista occipitalis externa' },
  'Internal occipital crest': { pt: 'Crista Occipital Interna', la: 'Crista occipitalis interna' },
  'Foramen caecum of frontal bone': { pt: 'Forame Cego do Osso Frontal', la: 'Foramen caecum ossis frontalis' },
  'Foramen magnum': { pt: 'Forame Magno', la: 'Foramen magnum' },
  'Foramen ovale': { pt: 'Forame Oval', la: 'Foramen ovale' },
  'Foramen rotundum': { pt: 'Forame Redondo', la: 'Foramen rotundum' },
  'Foramen spinosum': { pt: 'Forame Espinhoso', la: 'Foramen spinosum' },
  'Foramen transversarium': { pt: 'Forame Transversário', la: 'Foramen transversarium' },
  'Fovea for ligament of head of femur': { pt: 'Fóvea da Cabeça do Fêmur', la: 'Fovea capitis femoris' },
  Genion: { pt: 'Gênio', la: 'Genion' },
  Glabella: { pt: 'Glabela', la: 'Glabella' },
  'Glenoid fossa': { pt: 'Cavidade Glenoidal', la: 'Cavitas glenoidalis' },
  'Glenoid process of scapula': { pt: 'Colo/Processo Glenoidal da Escápula', la: 'Collum scapulae' },
  'Gluteal tuberosity': { pt: 'Tuberosidade Glútea', la: 'Tuberositas glutea' },
  Gnathion: { pt: 'Gnátio', la: 'Gnathion' },
  'Greater sciatic foramen': { pt: 'Forame Isquiático Maior', la: 'Foramen ischiadicum majus' },
  'Greater sciatic notch': { pt: 'Incisura Isquiática Maior', la: 'Incisura ischiadica major' },
  'Lesser sciatic notch': { pt: 'Incisura Isquiática Menor', la: 'Incisura ischiadica minor' },
  'Greater trochanter': { pt: 'Trocanter Maior', la: 'Trochanter major' },
  'Lesser trochanter': { pt: 'Trocanter Menor', la: 'Trochanter minor' },
  'Third trochanter': { pt: 'Terceiro Trocanter', la: 'Trochanter tertius' },
  'Greater tubercle': { pt: 'Tubérculo Maior', la: 'Tuberculum majus' },
  'Lesser tubercle': { pt: 'Tubérculo Menor', la: 'Tuberculum minus' },
  'Greater wing': { pt: 'Asa Maior do Esfenoide', la: 'Ala major' },
  'Lesser wing': { pt: 'Asa Menor do Esfenoide', la: 'Ala minor' },
  'Handle of malleus': { pt: 'Manúbrio do Martelo', la: 'Manubrium mallei' },
  'Hook of hamate bone': { pt: 'Hâmulo do Osso Hamato', la: 'Hamulus ossis hamati' },
  'Hypoglossal canal': { pt: 'Canal do Nervo Hipoglosso', la: 'Canalis nervi hypoglossi' },
  'Hypophysial fossa': { pt: 'Fossa Hipofisária', la: 'Fossa hypophysialis' },
  'Iliac crest': { pt: 'Crista Ilíaca', la: 'Crista iliaca' },
  'Iliac fossa': { pt: 'Fossa Ilíaca', la: 'Fossa iliaca' },
  'Iliac tuberosity': { pt: 'Tuberosidade Ilíaca', la: 'Tuberositas iliaca' },
  'Iliopubic eminence': { pt: 'Eminência Iliopúbica', la: 'Eminentia iliopubica' },
  Ilium: { pt: 'Ílio', la: 'Os ilium' },
  Ischium: { pt: 'Ísquio', la: 'Os ischii' },
  Pubis: { pt: 'Púbis', la: 'Os pubis' },
  'Infraglenoid tubercle': { pt: 'Tubérculo Infraglenoidal', la: 'Tuberculum infraglenoidale' },
  'Supraglenoid tubercle': { pt: 'Tubérculo Supraglenoidal', la: 'Tuberculum supraglenoidale' },
  'Infraspinous fossa': { pt: 'Fossa Infraespinal', la: 'Fossa infraspinata' },
  'Supraspinous fossa': { pt: 'Fossa Supraespinal', la: 'Fossa supraspinata' },
  'Subscapular fossa': { pt: 'Fossa Subescapular', la: 'Fossa subscapularis' },
  'Inner lip of iliac crest': { pt: 'Lábio Interno da Crista Ilíaca', la: 'Labium internum cristae iliacae' },
  'Intermediate zone of iliac crest': { pt: 'Linha Intermédia da Crista Ilíaca', la: 'Linea intermedia cristae iliacae' },
  'Outer lip of iliac crest': { pt: 'Lábio Externo da Crista Ilíaca', la: 'Labium externum cristae iliacae' },
  'Intercondylar eminence': { pt: 'Eminência Intercondilar', la: 'Eminentia intercondylaris' },
  'Intercondylar fossa': { pt: 'Fossa Intercondilar', la: 'Fossa intercondylaris' },
  'Intercondylar line': { pt: 'Linha Intercondilar', la: 'Linea intercondylaris' },
  'Intertrochanteric crest': { pt: 'Crista Intertrocantérica', la: 'Crista intertrochanterica' },
  'Intertrochanteric line': { pt: 'Linha Intertrocantérica', la: 'Linea intertrochanterica' },
  'Intertubercular sulcus': { pt: 'Sulco Intertubercular (Goteira Bicipital)', la: 'Sulcus intertubercularis' },
  'Ischial spine': { pt: 'Espinha Isquiática', la: 'Spina ischiadica' },
  'Ischial tuberosity': { pt: 'Túber Isquiático', la: 'Tuber ischiadicum' },
  'Jugular notch': { pt: 'Incisura Jugular (Fúrcula Esternal)', la: 'Incisura jugularis' },
  'Linea aspera': { pt: 'Linha Áspera', la: 'Linea aspera' },
  'Lingula of mandible': { pt: 'Língula da Mandíbula', la: 'Lingula mandibulae' },
  'Lunate surface': { pt: 'Face Semilunar do Acetábulo', la: 'Facies lunata' },
  'Mandibular foramen': { pt: 'Forame da Mandíbula', la: 'Foramen mandibulae' },
  'Mandibular notch': { pt: 'Incisura da Mandíbula', la: 'Incisura mandibulae' },
  'Mastoid notch': { pt: 'Incisura Mastóidea', la: 'Incisura mastoidea' },
  'Mastoid process': { pt: 'Processo Mastoide', la: 'Processus mastoideus' },
  'Mental foramen': { pt: 'Forame Mentual', la: 'Foramen mentale' },
  'Mental protuberance': { pt: 'Protuberância Mentual', la: 'Protuberantia mentalis' },
  'Mental tubercle': { pt: 'Tubérculo Mentual', la: 'Tuberculum mentale' },
  'Mylohyoid groove': { pt: 'Sulco Milo-Hióideo', la: 'Sulcus mylohyoideus' },
  'Mylohyoid line': { pt: 'Linha Milo-Hióidea', la: 'Linea mylohyoidea' },
  'Obturator crest': { pt: 'Crista Obturatória', la: 'Crista obturatoria' },
  'Obturator foramen': { pt: 'Forame Obturado', la: 'Foramen obturatum' },
  'Obturator groove': { pt: 'Sulco Obturatório', la: 'Sulcus obturatorius' },
  Olecranon: { pt: 'Olécrano', la: 'Olecranon' },
  'Olecranon fossa': { pt: 'Fossa do Olécrano', la: 'Fossa olecrani' },
  'Optic canal': { pt: 'Canal Óptico', la: 'Canalis opticus' },
  'Pars interarticularis of vertebral arch': { pt: 'Parte Interarticular (Istmo Vertebral)', la: 'Pars interarticularis' },
  'Pecten pubis': { pt: 'Linha Pectínea do Púbis (Pécten)', la: 'Pecten ossis pubis' },
  'Promontory': { pt: 'Promontório Sacral', la: 'Promontorium' },
  'Pterygoid canal': { pt: 'Canal Pterigóideo (Vidiano)', la: 'Canalis pterygoideus' },
  'Pterygoid fossa': { pt: 'Fossa Pterigóidea', la: 'Fossa pterygoidea' },
  'Pterygoid hamulus': { pt: 'Hâmulo Pterigóideo', la: 'Hamulus pterygoideus' },
  'Pterygoid notch': { pt: 'Incisura Pterigóidea', la: 'Incisura pterygoidea' },
  'Pubic crest': { pt: 'Crista Púbica', la: 'Crista pubica' },
  'Pubic tubercle': { pt: 'Tubérculo Púbico', la: 'Tuberculum pubicum' },
  'Radial fossa': { pt: 'Fossa Radial', la: 'Fossa radialis' },
  'Radial groove': { pt: 'Sulco do Nervo Radial', la: 'Sulcus nervi radialis' },
  'Radial notch': { pt: 'Incisura Radial', la: 'Incisura radialis' },
  'Radial styloid process': { pt: 'Processo Estiloide do Rádio', la: 'Processus styloideus radii' },
  'Radial tuberosity': { pt: 'Tuberosidade do Rádio', la: 'Tuberositas radii' },
  'Sacral canal': { pt: 'Canal Sacral', la: 'Canalis sacralis' },
  'Sacral hiatus': { pt: 'Hiato Sacral', la: 'Hiatus sacralis' },
  'Sacral horn': { pt: 'Corno Sacral', la: 'Cornu sacrale' },
  'Sacral tuberosity': { pt: 'Tuberosidade Sacral', la: 'Tuberositas sacralis' },
  'Scapular notch': { pt: 'Incisura da Escápula', la: 'Incisura scapulae' },
  'Sella turcica': { pt: 'Sela Túrcica', la: 'Sella turcica' },
  'Soleal line': { pt: 'Linha para o Músculo Sóleo', la: 'Linea musculi solei' },
  'Sphenoidal lingula': { pt: 'Língula Esfenoidal', la: 'Lingula sphenoidalis' },
  'Sphenoidal yoke': { pt: 'Jugo Esfenoidal', la: 'Jugum sphenoidale' },
  'Spine of scapula': { pt: 'Espinha da Escápula', la: 'Spina scapulae' },
  'Spinoglenoid notch': { pt: 'Incisura Espinoglenoidal', la: 'Incisura spinoglenoidalis' },
  'Spinous process': { pt: 'Processo Espinhoso', la: 'Processus spinosus' },
  'Sternal angle': { pt: 'Ângulo do Esterno (de Louis)', la: 'Angulus sterni' },
  'Sternal end': { pt: 'Extremidade Esternal', la: 'Extremitas sternalis' },
  'Sublime tubercle': { pt: 'Tubérculo Sublime', la: 'Tuberculum sublime' },
  'Sublingual fossa': { pt: 'Fóvea Sublingual', la: 'Fovea sublingualis' },
  'Submandibular fossa': { pt: 'Fóvea Submandibular', la: 'Fovea submandibularis' },
  'Supinator crest': { pt: 'Crista do Músculo Supinador', la: 'Crista musculi supinatoris' },
  'Sustentaculum tali': { pt: 'Sustentáculo do Tálus', la: 'Sustentaculum tali' },
  'Tarsal sinus': { pt: 'Seio do Tarso', la: 'Sinus tarsi' },
  'Tegmen tympani': { pt: 'Tégmen Timpânico', la: 'Tegmen tympani' },
  'Tibial plateau': { pt: 'Platô Tibial', la: 'Facies articularis superior tibiae' },
  'Tibial tuberosity': { pt: 'Tuberosidade da Tíbia', la: 'Tuberositas tibiae' },
  'Transverse process': { pt: 'Processo Transverso', la: 'Processus transversus' },
  'Trapezoid line': { pt: 'Linha Trapezoide', la: 'Linea trapezoidea' },
  'Trochanteric fossa': { pt: 'Fossa Trocantérica', la: 'Fossa trochanterica' },
  'Trochlea of humerus': { pt: 'Tróclea do Úmero', la: 'Trochlea humeri' },
  'Trochlea of talus': { pt: 'Tróclea do Tálus', la: 'Trochlea tali' },
  'Trochlear fovea': { pt: 'Fóvea Troclear', la: 'Fovea trochlearis' },
  'Trochlear notch': { pt: 'Incisura Troclear', la: 'Incisura trochlearis' },
  'Tuberculum sellae': { pt: 'Tubérculo da Sela', la: 'Tuberculum sellae' },
  'Ulnar notch': { pt: 'Incisura Ulnar', la: 'Incisura ulnaris' },
  'Ulnar styloid process': { pt: 'Processo Estiloide da Ulna', la: 'Processus styloideus ulnae' },
  'Vertebral arch': { pt: 'Arco Vertebral', la: 'Arcus vertebrae' },
  'Vertebral body': { pt: 'Corpo Vertebral', la: 'Corpus vertebrae' },
  'Vertebral foramen': { pt: 'Forame Vertebral', la: 'Foramen vertebrale' },
  'Vocal process': { pt: 'Processo Vocal', la: 'Processus vocalis' },
};

const TARGET_GENITIVE_PT = {
  'acetabulum': 'do Acetábulo',
  'arytenoid cartilage': 'da Cartilagem Aritenoide',
  'atlas': 'do Atlas',
  'auditory tube': 'da Tuba Auditiva',
  'axis': 'do Áxis',
  'biceps brachii': 'do Bíceps Braquial',
  'bifurcate ligament': 'do Ligamento Bifurcado',
  'calcaneonavicular part of bifurcate ligament': 'da Parte Calcaneonavicular do Ligamento Bifurcado',
  'calcaneus': 'do Calcâneo',
  'clavicle': 'da Clavícula',
  'coccyx': 'do Cóccix',
  'coracoclavicular ligament': 'do Ligamento Coracoclavicular',
  'costoclavicular ligament': 'do Ligamento Costoclavicular',
  'cricoid cartilage': 'da Cartilagem Cricoide',
  'cuboid': 'do Cuboide',
  'cuboid bone': 'do Osso Cuboide',
  'dens': 'do Dente do Áxis',
  'dens axis': 'do Dente do Áxis',
  'distal phalanx of foot': 'da Falange Distal do Pé',
  'distal phalanx of hand': 'da Falange Distal da Mão',
  'extensor tendons': 'dos Tendões Extensores',
  'femur': 'do Fêmur',
  'fibula': 'da Fíbula',
  'fibularis longus muscle': 'do Músculo Fibular Longo',
  'fibularis longus muscle of cuboid bone': 'do Músculo Fibular Longo (Cuboide)',
  'first thoracic vertebra': 'da 1ª Vértebra Torácica (T1)',
  'flexor hallucis longus': 'do Flexor Longo do Hálux',
  'flexor hallucis longus of calcaneus': 'do Flexor Longo do Hálux (Calcâneo)',
  'flexor hallucis longus of talus': 'do Flexor Longo do Hálux (Tálus)',
  'foot': 'do Pé',
  'frontal bone': 'do Osso Frontal',
  'frontal sinus': 'do Seio Frontal',
  'frontal sinuses': 'dos Seios Frontais',
  'greater tubercle': 'do Tubérculo Maior',
  'greater wing': 'da Asa Maior',
  'hamate bone': 'do Osso Hamato',
  'hand': 'da Mão',
  'head of femur': 'da Cabeça do Fêmur',
  'head of fibula': 'da Cabeça da Fíbula',
  'head of malleus': 'da Cabeça do Martelo',
  'head of radius': 'da Cabeça do Rádio',
  'head of rib': 'da Cabeça da Costela',
  'head of stapes': 'da Cabeça do Estribo',
  'head of ulna': 'da Cabeça da Ulna',
  'humerus': 'do Úmero',
  'hyoid bone': 'do Osso Hioide',
  'iliac crest': 'da Crista Ilíaca',
  'iliotibial tract': 'do Trato Iliotibial',
  'ilium': 'do Ílio',
  'incus': 'da Bigorna',
  'inferior articular process': 'do Processo Articular Inferior',
  'ischium': 'do Ísquio',
  'lacrimal gland': 'da Glândula Lacrimal',
  'lacrimal sac': 'do Saco Lacrimal',
  'lateral condyle': 'do Côndilo Lateral',
  'lateral malleolus': 'do Maléolo Lateral',
  'lesser tubercle': 'do Tubérculo Menor',
  'lesser wing': 'da Asa Menor',
  'ligament of head of femur': 'do Ligamento da Cabeça do Fêmur',
  'malleus': 'do Martelo',
  'mandible': 'da Mandíbula',
  'marginal sinus': 'do Seio Marginal',
  'medial condyle': 'do Côndilo Medial',
  'medial malleolus': 'do Maléolo Medial',
  'metacarpal bone': 'do Metacarpo',
  'metatarsal bone': 'do Metatarso',
  'middle meningeal artery': 'da Artéria Meníngea Média',
  'navicular': 'do Navicular',
  'navicular bone': 'do Osso Navicular',
  'neck of rib': 'do Colo da Costela',
  'occipital bone': 'do Osso Occipital',
  'occipital sinus': 'do Seio Occipital',
  'orbital margin': 'da Margem Orbital',
  'parietal bone': 'do Osso Parietal',
  'petrous part': 'da Parte Petrosa',
  'phalanx of foot': 'da Falange do Pé',
  'phalanx of hand': 'da Falange da Mão',
  'plantar calcaneonavicular ligament': 'do Ligamento Calcaneonavicular Plantar',
  'popliteus muscle': 'do Músculo Poplíteo',
  'pterygoid hamulus': 'do Hâmulo Pterigóideo',
  'pterygoid process': 'do Processo Pterigoide',
  'pubis': 'do Púbis',
  'radius': 'do Rádio',
  'rib': 'da Costela',
  'sacrum': 'do Sacro',
  'scaphoid bone': 'do Osso Escafoide',
  'scapula': 'da Escápula',
  'sigmoid sinus': 'do Seio Sigmoide',
  'sphenoid bone': 'do Osso Esfenoide',
  'sphenoidal sinuses': 'dos Seios Esfenoidais',
  'spinal nerve': 'do Nervo Espinal',
  'stapes': 'do Estribo',
  'sternum': 'do Esterno',
  'subclavius muscle': 'do Músculo Subclávio',
  'superior sagittal sinus': 'do Seio Sagital Superior',
  'talus': 'do Tálus',
  'temporal bone': 'do Osso Temporal',
  'tendon of fibularis longus muscle of cuboid bone': 'do Tendão do Fibular Longo',
  'tendon of flexor hallucis longus of calcaneus': 'do Tendão do Flexor Longo do Hálux',
  'tendon of flexor hallucis longus of talus': 'do Tendão do Flexor Longo do Hálux',
  'third metacarpal bone': 'do 3º Metacarpo',
  'thyroid cartilage': 'da Cartilagem Tireoide',
  'tibia': 'da Tíbia',
  'tooth': 'do Dente',
  'transverse process': 'do Processo Transverso',
  'transverse sinus': 'do Seio Transverso',
  'trapezium bone': 'do Osso Trapézio',
  'tubercle of rib': 'do Tubérculo da Costela',
  'ulna': 'da Ulna',
  'ulnar nerve': 'do Nervo Ulnar',
  'vertebra': 'da Vértebra',
  'vertebral arch': 'do Arco Vertebral',
  'vertebral artery': 'da Artéria Vertebral',
};

const HEAD_NOUNS = [
  ['articular circumference', 'Circunferência Articular', 'Circumferentia articularis', 'f'],
  ['articular surfaces', 'Faces Articulares', 'Facies articulares', 'fp'],
  ['articular surface', 'Face Articular', 'Facies articularis', 'f'],
  ['articular facets', 'Fóveas/Faces Articulares', 'Facies articulares', 'fp'],
  ['articular facet', 'Face Articular', 'Facies articularis', 'f'],
  ['articular process', 'Processo Articular', 'Processus articularis', 'm'],
  ['styloid process', 'Processo Estiloide', 'Processus styloideus', 'm'],
  ['clinoid process', 'Processo Clinoide', 'Processus clinoideus', 'm'],
  ['uncinate process', 'Processo Uncinado', 'Processus uncinatus', 'm'],
  ['pterygoid plate', 'Lâmina Pterigóidea', 'Lamina pterygoidea', 'f'],
  ['intercondylar area', 'Área Intercondilar', 'Area intercondylaris', 'f'],
  ['nuchal line', 'Linha Nucal', 'Linea nuchalis', 'f'],
  ['gluteal line', 'Linha Glútea', 'Linea glutea', 'f'],
  ['temporal line', 'Linha Temporal', 'Linea temporalis', 'f'],
  ['mental spine', 'Espinha Mentual (Geniana)', 'Spina mentalis', 'f'],
  ['pubic ramus', 'Ramo do Púbis', 'Ramus ossis pubis', 'm'],
  ['costal facet', 'Fóvea Costal', 'Fovea costalis', 'f'],
  ['costal notches', 'Incisuras Costais', 'Incisurae costales', 'fp'],
  ['costal groove', 'Sulco Costal', 'Sulcus costae', 'm'],
  ['vertebral notch', 'Incisura Vertebral', 'Incisura vertebralis', 'f'],
  ['sacral foramina', 'Forames Sacrais', 'Foramina sacralia', 'mp'],
  ['thyroid notch', 'Incisura Tireóidea', 'Incisura thyroidea', 'f'],
  ['thyroid tubercle', 'Tubérculo Tireóideo', 'Tuberculum thyroideum', 'm'],
  ['tuberosity', 'Tuberosidade', 'Tuberositas', 'f'],
  ['protuberance', 'Protuberância', 'Protuberantia', 'f'],
  ['circumference', 'Circunferência', 'Circumferentia', 'f'],
  ['epicondyle', 'Epicôndilo', 'Epicondylus', 'm'],
  ['eminence', 'Eminência', 'Eminentia', 'f'],
  ['tubercle', 'Tubérculo', 'Tuberculum', 'm'],
  ['trochanter', 'Trocanter', 'Trochanter', 'm'],
  ['malleolus', 'Maléolo', 'Malleolus', 'm'],
  ['colliculus', 'Colículo', 'Colliculus', 'm'],
  ['apertura', 'Abertura', 'Apertura', 'f'],
  ['opening', 'Abertura', 'Apertura', 'f'],
  ['impression', 'Impressão', 'Impressio', 'f'],
  ['condyle', 'Côndilo', 'Condylus', 'm'],
  ['process', 'Processo', 'Processus', 'm'],
  ['foramina', 'Forames', 'Foramina', 'mp'],
  ['foramen', 'Forame', 'Foramen', 'm'],
  ['grooves', 'Sulcos', 'Sulci', 'mp'],
  ['groove', 'Sulco', 'Sulcus', 'm'],
  ['sulcus', 'Sulco', 'Sulcus', 'm'],
  ['surfaces', 'Faces', 'Facies', 'fp'],
  ['surface', 'Face', 'Facies', 'f'],
  ['facets', 'Faces Articulares', 'Facies articulares', 'fp'],
  ['facet', 'Face Articular', 'Facies articularis', 'f'],
  ['borders', 'Margens', 'Margines', 'fp'],
  ['border', 'Margem', 'Margo', 'f'],
  ['margin', 'Margem', 'Margo', 'f'],
  ['notches', 'Incisuras', 'Incisurae', 'fp'],
  ['notch', 'Incisura', 'Incisura', 'f'],
  ['fissure', 'Fissura', 'Fissura', 'f'],
  ['hiatus', 'Hiato', 'Hiatus', 'm'],
  ['meatus', 'Meato', 'Meatus', 'm'],
  ['canal', 'Canal', 'Canalis', 'm'],
  ['fovea', 'Fóvea', 'Fovea', 'f'],
  ['fossa', 'Fossa', 'Fossa', 'f'],
  ['crest', 'Crista', 'Crista', 'f'],
  ['ridges', 'Cristas/Linhas', 'Lineae', 'fp'],
  ['ridge', 'Crista', 'Crista', 'f'],
  ['spine', 'Espinha', 'Spina', 'f'],
  ['lines', 'Linhas', 'Lineae', 'fp'],
  ['line', 'Linha', 'Linea', 'f'],
  ['trochlea', 'Tróclea', 'Trochlea', 'f'],
  ['lamina', 'Lâmina', 'Lamina', 'f'],
  ['plate', 'Lâmina', 'Lamina', 'f'],
  ['septum', 'Septo', 'Septum', 'm'],
  ['angle', 'Ângulo', 'Angulus', 'm'],
  ['apex', 'Ápice', 'Apex', 'm'],
  ['arch', 'Arco', 'Arcus', 'm'],
  ['base', 'Base', 'Basis', 'f'],
  ['body', 'Corpo', 'Corpus', 'm'],
  ['head', 'Cabeça', 'Caput', 'f'],
  ['neck', 'Colo', 'Collum', 'm'],
  ['horn', 'Corno', 'Cornu', 'm'],
  ['limb', 'Ramo', 'Crus', 'm'],
  ['ramus', 'Ramo', 'Ramus', 'm'],
  ['wing', 'Asa', 'Ala', 'f'],
  ['part', 'Parte', 'Pars', 'f'],
  ['plane', 'Plano', 'Planum', 'm'],
  ['root', 'Raiz', 'Radix', 'f'],
  ['crown', 'Coroa', 'Corona', 'f'],
  ['cusp', 'Cúspide', 'Cuspis', 'f'],
  ['sinus', 'Seio', 'Sinus', 'm'],
  ['lingula', 'Língula', 'Lingula', 'f'],
  ['hamulus', 'Hâmulo', 'Hamulus', 'm'],
  ['pedicle', 'Pedículo', 'Pediculus', 'm'],
];

const ADJ_MAP = {
  anterior: { m: 'Anterior', f: 'Anterior', mp: 'Anteriores', fp: 'Anteriores', la: 'anterior' },
  posterior: { m: 'Posterior', f: 'Posterior', mp: 'Posteriores', fp: 'Posteriores', la: 'posterior' },
  superior: { m: 'Superior', f: 'Superior', mp: 'Superiores', fp: 'Superiores', la: 'superior' },
  inferior: { m: 'Inferior', f: 'Inferior', mp: 'Inferiores', fp: 'Inferiores', la: 'inferior' },
  supreme: { m: 'Supremo', f: 'Suprema', mp: 'Supremos', fp: 'Supremas', la: 'suprema' },
  medial: { m: 'Medial', f: 'Medial', mp: 'Mediais', fp: 'Mediais', la: 'medialis' },
  lateral: { m: 'Lateral', f: 'Lateral', mp: 'Laterais', fp: 'Laterais', la: 'lateralis' },
  internal: { m: 'Interno', f: 'Interna', mp: 'Internos', fp: 'Internas', la: 'interna' },
  external: { m: 'Externo', f: 'Externa', mp: 'Externos', fp: 'Externas', la: 'externa' },
  middle: { m: 'Médio', f: 'Média', mp: 'Médios', fp: 'Médias', la: 'media' },
  median: { m: 'Mediano', f: 'Mediana', mp: 'Medianos', fp: 'Medianas', la: 'mediana' },
  intermediate: { m: 'Intermédio', f: 'Intermédia', mp: 'Intermédios', fp: 'Intermédias', la: 'intermedia' },
  transverse: { m: 'Transverso', f: 'Transversa', mp: 'Transversos', fp: 'Transversas', la: 'transversa' },
  oblique: { m: 'Oblíquo', f: 'Oblíqua', mp: 'Oblíquos', fp: 'Oblíquas', la: 'obliqua' },
  arcuate: { m: 'Arqueado', f: 'Arqueada', mp: 'Arqueados', fp: 'Arqueadas', la: 'arcuata' },
  oblong: { m: 'Oblongo', f: 'Oblonga', mp: 'Oblongos', fp: 'Oblongas', la: 'oblonga' },
  triangular: { m: 'Triangular', f: 'Triangular', mp: 'Triangulares', fp: 'Triangulares', la: 'triangularis' },
  quadrate: { m: 'Quadrado', f: 'Quadrada', mp: 'Quadrados', fp: 'Quadradas', la: 'quadrata' },
  greater: { m: 'Maior', f: 'Maior', mp: 'Maiores', fp: 'Maiores', la: 'major' },
  lesser: { m: 'Menor', f: 'Menor', mp: 'Menores', fp: 'Menores', la: 'minor' },
  short: { m: 'Curto', f: 'Curta', mp: 'Curtos', fp: 'Curtas', la: 'brevis' },
  long: { m: 'Longo', f: 'Longa', mp: 'Longos', fp: 'Longas', la: 'longus' },
  anterolateral: { m: 'Ântero-Lateral', f: 'Ântero-Lateral', mp: 'Ântero-Laterais', fp: 'Ântero-Laterais', la: 'anterolateralis' },
  anteromedial: { m: 'Ântero-Medial', f: 'Ântero-Medial', mp: 'Ântero-Mediais', fp: 'Ântero-Mediais', la: 'anteromedialis' },
  posterolateral: { m: 'Póstero-Lateral', f: 'Póstero-Lateral', mp: 'Póstero-Laterais', fp: 'Póstero-Laterais', la: 'posterolateralis' },
  posteromedial: { m: 'Póstero-Medial', f: 'Póstero-Medial', mp: 'Póstero-Mediais', fp: 'Póstero-Mediais', la: 'posteromedialis' },
  dorsal: { m: 'Dorsal', f: 'Dorsal', mp: 'Dorsais', fp: 'Dorsais', la: 'dorsalis' },
  palmar: { m: 'Palmar', f: 'Palmar', mp: 'Palmares', fp: 'Palmares', la: 'palmaris' },
  plantar: { m: 'Plantar', f: 'Plantar', mp: 'Plantares', fp: 'Plantares', la: 'plantaris' },
  pelvic: { m: 'Pélvico', f: 'Pélvica', mp: 'Pélvicos', fp: 'Pélvicas', la: 'pelvica' },
  costal: { m: 'Costal', f: 'Costal', mp: 'Costais', fp: 'Costais', la: 'costalis' },
  gluteal: { m: 'Glúteo', f: 'Glútea', mp: 'Glúteos', fp: 'Glúteas', la: 'glutea' },
  auricular: { m: 'Auricular', f: 'Auricular', mp: 'Auriculares', fp: 'Auriculares', la: 'auricularis' },
  sacropelvic: { m: 'Sacropélvico', f: 'Sacropélvica', mp: 'Sacropélvicos', fp: 'Sacropélvicas', la: 'sacropelvica' },
  symphysial: { m: 'Sinfisário', f: 'Sinfisária', mp: 'Sinfisários', fp: 'Sinfisárias', la: 'symphysialis' },
  popliteal: { m: 'Poplíteo', f: 'Poplítea', mp: 'Poplíteos', fp: 'Poplíteas', la: 'poplitea' },
  patellar: { m: 'Patelar', f: 'Patelar', mp: 'Patelares', fp: 'Patelares', la: 'patellaris' },
  fibular: { m: 'Fibular', f: 'Fibular', mp: 'Fibulares', fp: 'Fibulares', la: 'fibularis' },
  tibial: { m: 'Tibial', f: 'Tibial', mp: 'Tibiais', fp: 'Tibiais', la: 'tibialis' },
  radial: { m: 'Radial', f: 'Radial', mp: 'Radiais', fp: 'Radiais', la: 'radialis' },
  ulnar: { m: 'Ulnar', f: 'Ulnar', mp: 'Ulnares', fp: 'Ulnares', la: 'ulnaris' },
  carpal: { m: 'Carpal', f: 'Carpal', mp: 'Carpais', fp: 'Carpais', la: 'carpalis' },
  metacarpal: { m: 'Metacarpal', f: 'Metacarpal', mp: 'Metacarpais', fp: 'Metacarpais', la: 'metacarpalis' },
  talar: { m: 'Talar', f: 'Talar', mp: 'Talares', fp: 'Talares', la: 'talaris' },
  calcaneal: { m: 'Calcâneo', f: 'Calcânea', mp: 'Calcâneos', fp: 'Calcâneas', la: 'calcanea' },
  malleolar: { m: 'Maleolar', f: 'Maleolar', mp: 'Maleolares', fp: 'Maleolares', la: 'malleolaris' },
  navicular: { m: 'Navicular', f: 'Navicular', mp: 'Naviculares', fp: 'Naviculares', la: 'navicularis' },
  clavicular: { m: 'Clavicular', f: 'Clavicular', mp: 'Claviculares', fp: 'Claviculares', la: 'clavicularis' },
  sternal: { m: 'Esternal', f: 'Esternal', mp: 'Esternais', fp: 'Esternais', la: 'sternalis' },
  acromial: { m: 'Acromial', f: 'Acromial', mp: 'Acromiais', fp: 'Acromiais', la: 'acromialis' },
  coronoid: { m: 'Coronoide', f: 'Coronoide', mp: 'Coronoides', fp: 'Coronoides', la: 'coronoidea' },
  pronator: { m: 'Pronador', f: 'Pronadora', mp: 'Pronadores', fp: 'Pronadoras', la: 'pronatoria' },
  suprastyloid: { m: 'Supraestiloide', f: 'Supraestiloide', mp: 'Supraestiloides', fp: 'Supraestiloides', la: 'suprastyloidea' },
  interosseous: { m: 'Interósseo', f: 'Interóssea', mp: 'Interósseos', fp: 'Interósseas', la: 'interossea' },
  pectineal: { m: 'Pectíneo', f: 'Pectínea', mp: 'Pectíneos', fp: 'Pectíneas', la: 'pectinea' },
  obturator: { m: 'Obturatório', f: 'Obturatória', mp: 'Obturatórios', fp: 'Obturatórias', la: 'obturatoria' },
  iliac: { m: 'Ilíaco', f: 'Ilíaca', mp: 'Ilíacos', fp: 'Ilíacas', la: 'iliaca' },
  ischial: { m: 'Isquiático', f: 'Isquiática', mp: 'Isquiáticos', fp: 'Isquiáticas', la: 'ischiadica' },
  pubic: { m: 'Púbico', f: 'Púbica', mp: 'Púbicos', fp: 'Púbicas', la: 'pubica' },
  sacral: { m: 'Sacral', f: 'Sacral', mp: 'Sacrais', fp: 'Sacrais', la: 'sacralis' },
  coccygeal: { m: 'Coccígeo', f: 'Coccígea', mp: 'Coccígeos', fp: 'Coccígeas', la: 'coccygea' },
  vertebral: { m: 'Vertebral', f: 'Vertebral', mp: 'Vertebrais', fp: 'Vertebrais', la: 'vertebralis' },
  frontal: { m: 'Frontal', f: 'Frontal', mp: 'Frontais', fp: 'Frontais', la: 'frontalis' },
  parietal: { m: 'Parietal', f: 'Parietal', mp: 'Parietais', fp: 'Parietais', la: 'parietalis' },
  occipital: { m: 'Occipital', f: 'Occipital', mp: 'Occipitais', fp: 'Occipitais', la: 'occipitalis' },
  temporal: { m: 'Temporal', f: 'Temporal', mp: 'Temporais', fp: 'Temporais', la: 'temporalis' },
  sphenoidal: { m: 'Esfenoidal', f: 'Esfenoidal', mp: 'Esfenoidais', fp: 'Esfenoidais', la: 'sphenoidalis' },
  ethmoidal: { m: 'Etmoidal', f: 'Etmoidal', mp: 'Etmoidais', fp: 'Etmoidais', la: 'ethmoidalis' },
  zygomatic: { m: 'Zigomático', f: 'Zigomática', mp: 'Zigomáticos', fp: 'Zigomáticas', la: 'zygomatica' },
  maxillary: { m: 'Maxilar', f: 'Maxilar', mp: 'Maxilares', fp: 'Maxilares', la: 'maxillaris' },
  mandibular: { m: 'Mandibular', f: 'Mandibular', mp: 'Mandibulares', fp: 'Mandibulares', la: 'mandibularis' },
  mental: { m: 'Mentual', f: 'Mentual', mp: 'Mentuais', fp: 'Mentuais', la: 'mentalis' },
  nasal: { m: 'Nasal', f: 'Nasal', mp: 'Nasais', fp: 'Nasais', la: 'nasalis' },
  orbital: { m: 'Orbital', f: 'Orbital', mp: 'Orbitais', fp: 'Orbitais', la: 'orbitalis' },
  infraorbital: { m: 'Infraorbital', f: 'Infraorbital', mp: 'Infraorbitais', fp: 'Infraorbitais', la: 'infraorbitalis' },
  'supra-orbital': { m: 'Supraorbital', f: 'Supraorbital', mp: 'Supraorbitais', fp: 'Supraorbitais', la: 'supraorbitalis' },
  supraorbital: { m: 'Supraorbital', f: 'Supraorbital', mp: 'Supraorbitais', fp: 'Supraorbitais', la: 'supraorbitalis' },
  infratemporal: { m: 'Infratemporal', f: 'Infratemporal', mp: 'Infratemporais', fp: 'Infratemporais', la: 'infratemporalis' },
  squamous: { m: 'Escamoso', f: 'Escamosa', mp: 'Escamosos', fp: 'Escamosas', la: 'squamosa' },
  squamosal: { m: 'Escamoso', f: 'Escamosa', mp: 'Escamosos', fp: 'Escamosas', la: 'squamosa' },
  petrous: { m: 'Petroso', f: 'Petrosa', mp: 'Petrosos', fp: 'Petrosas', la: 'petrosa' },
  tympanic: { m: 'Timpânico', f: 'Timpânica', mp: 'Timpânicos', fp: 'Timpânicas', la: 'tympanica' },
  mastoid: { m: 'Mastóideo', f: 'Mastóidea', mp: 'Mastóideos', fp: 'Mastóideas', la: 'mastoidea' },
  stylomastoid: { m: 'Estilomastóideo', f: 'Estilomastóidea', mp: 'Estilomastóideos', fp: 'Estilomastóideas', la: 'stylomastoideum' },
  basilar: { m: 'Basilar', f: 'Basilar', mp: 'Basilares', fp: 'Basilares', la: 'basilaris' },
  condylar: { m: 'Condilar', f: 'Condilar', mp: 'Condilares', fp: 'Condilares', la: 'condylaris' },
  jugular: { m: 'Jugular', f: 'Jugular', mp: 'Jugulares', fp: 'Jugulares', la: 'jugularis' },
  intrajugular: { m: 'Intrajugular', f: 'Intrajugular', mp: 'Intrajugulares', fp: 'Intrajugulares', la: 'intrajugularis' },
  pharyngeal: { m: 'Faríngeo', f: 'Faríngea', mp: 'Faríngeos', fp: 'Faríngeas', la: 'pharyngeum' },
  cerebral: { m: 'Cerebral', f: 'Cerebral', mp: 'Cerebrais', fp: 'Cerebrais', la: 'cerebralis' },
  cerebellar: { m: 'Cerebelar', f: 'Cerebelar', mp: 'Cerebelares', fp: 'Cerebelares', la: 'cerebellaris' },
  vermian: { m: 'Vermiano', f: 'Vermiana', mp: 'Vermianos', fp: 'Vermianas', la: 'vermiana' },
  sagittal: { m: 'Sagital', f: 'Sagital', mp: 'Sagitais', fp: 'Sagitais', la: 'sagittalis' },
  lambdoid: { m: 'Lambdoide', f: 'Lambdoide', mp: 'Lambdoides', fp: 'Lambdoides', la: 'lambdoidea' },
  pterygoid: { m: 'Pterigóideo', f: 'Pterigóidea', mp: 'Pterigóideos', fp: 'Pterigóideas', la: 'pterygoidea' },
  pterygospinous: { m: 'Pterigoespinhoso', f: 'Pterigoespinhosa', mp: 'Pterigoespinhosos', fp: 'Pterigoespinhosas', la: 'pterygospinosus' },
  vaginal: { m: 'Vaginal', f: 'Vaginal', mp: 'Vaginais', fp: 'Vaginais', la: 'vaginalis' },
  scaphoid: { m: 'Escafoide', f: 'Escafoide', mp: 'Escafoides', fp: 'Escafoides', la: 'scaphoidea' },
  arytenoid: { m: 'Aritenóideo', f: 'Aritenóidea', mp: 'Aritenóideos', fp: 'Aritenóideas', la: 'arytenoidea' },
  cricoid: { m: 'Cricóideo', f: 'Cricóidea', mp: 'Cricóideos', fp: 'Cricóideas', la: 'cricoidea' },
  thyroid: { m: 'Tireóideo', f: 'Tireóidea', mp: 'Tireóideos', fp: 'Tireóideas', la: 'thyroidea' },
  muscular: { m: 'Muscular', f: 'Muscular', mp: 'Musculares', fp: 'Musculares', la: 'muscularis' },
  vocal: { m: 'Vocal', f: 'Vocal', mp: 'Vocais', fp: 'Vocais', la: 'vocalis' },
  alveolar: { m: 'Alveolar', f: 'Alveolar', mp: 'Alveolares', fp: 'Alveolares', la: 'alveolaris' },
  occlusal: { m: 'Oclusal', f: 'Oclusal', mp: 'Oclusais', fp: 'Oclusais', la: 'occlusalis' },
  vestibular: { m: 'Vestibular', f: 'Vestibular', mp: 'Vestibulares', fp: 'Vestibulares', la: 'vestibularis' },
  lingual: { m: 'Lingual', f: 'Lingual', mp: 'Linguais', fp: 'Linguais', la: 'lingualis' },
  mesial: { m: 'Mesial', f: 'Mesial', mp: 'Mesiais', fp: 'Mesiais', la: 'mesialis' },
  distal: { m: 'Distal', f: 'Distal', mp: 'Distais', fp: 'Distais', la: 'distalis' },
  apical: { m: 'Apical', f: 'Apical', mp: 'Apicais', fp: 'Apicais', la: 'apicalis' },
  accessory: { m: 'Acessório', f: 'Acessória', mp: 'Acessórios', fp: 'Acessórias', la: 'accessorius' },
  mamillary: { m: 'Mamilar', f: 'Mamilar', mp: 'Mamilares', fp: 'Mamilares', la: 'mamillaris' },
  'supra-acetabular': { m: 'Supra-Acetabular', f: 'Supra-Acetabular', mp: 'Supra-Acetabulares', fp: 'Supra-Acetabulares', la: 'supraacetabularis' },
  articular: { m: 'Articular', f: 'Articular', mp: 'Articulares', fp: 'Articulares', la: 'articularis' },
  root: { m: 'Radicular', f: 'Radicular', mp: 'Radiculares', fp: 'Radiculares', la: 'radicis' },
};

function translateTargetChunk(targetRaw) {
  const low = targetRaw.trim().toLowerCase();
  if (TARGET_GENITIVE_PT[low]) return TARGET_GENITIVE_PT[low];

  // Recursivo simples se tiver "of"
  const ofIdx = low.indexOf(' of ');
  if (ofIdx !== -1) {
    const left = targetRaw.slice(0, ofIdx).trim();
    const right = targetRaw.slice(ofIdx + 4).trim();
    const leftTr = translateLandmarkPhrase(left);
    const rightGen = translateTargetChunk(right);
    const prep = /^(A|Á|Â|F|I|L|M|P|C|E)/i.test(leftTr.pt) && /a$/i.test(leftTr.pt.split(' ')[0]) ? 'da' : 'do';
    return `${prep} ${leftTr.pt} ${rightGen}`;
  }
  const sub = translateLandmarkPhrase(targetRaw);
  return `de ${sub.pt}`;
}

function translateLandmarkPhrase(enName) {
  if (EXACT_LANDMARK_DICT[enName]) {
    return EXACT_LANDMARK_DICT[enName];
  }

  let core = enName.trim();
  let suffixPt = '';

  // Separa " for <target>" ou " of <target>"
  const forMatch = core.match(/^(.+?)\s+for\s+(.+)$/i);
  const ofMatch = !forMatch ? core.match(/^(.+?)\s+of\s+(.+)$/i) : null;

  if (forMatch) {
    core = forMatch[1].trim();
    const targetGen = translateTargetChunk(forMatch[2].trim());
    suffixPt = ` ${targetGen}`;
  } else if (ofMatch) {
    core = ofMatch[1].trim();
    const targetGen = translateTargetChunk(ofMatch[2].trim());
    suffixPt = ` ${targetGen}`;
  }

  const coreLow = core.toLowerCase();
  for (const [nounEn, nounPt, nounLa, gender] of HEAD_NOUNS) {
    if (coreLow === nounEn || coreLow.endsWith(' ' + nounEn)) {
      const modStr = core.slice(0, core.length - nounEn.length).trim();
      const modWords = modStr ? modStr.split(/\s+/) : [];
      const modsPt = [];
      const modsLa = [];

      for (const w of modWords) {
        const adj = ADJ_MAP[w.toLowerCase()];
        if (adj) {
          modsPt.push(adj[gender]);
          modsLa.push(adj.la);
        } else {
          modsPt.push(w);
          modsLa.push(w.toLowerCase());
        }
      }

      const pt = [nounPt, ...modsPt].join(' ') + suffixPt;
      const la = [nounLa, ...modsLa].join(' ');
      return { pt, la };
    }
  }

  return { pt: enName, la: enName };
}

const vertsByBone = loadBoneVerticesFromGlb(glbBuf);
const itemsByName = new Map(raw.items.map((i) => [i.name, i]));
const SKIP_GENERIC = new Set([
  'sternum',
  'rib',
  'vertebra',
  'cervical vertebra',
  'thoracic vertebra',
  'lumbar vertebra',
]);

function nearestVertex(pt, verts) {
  let best = verts[0];
  let bestD = Infinity;
  for (let i = 0; i < verts.length; i++) {
    const v = verts[i];
    const dx = pt[0] - v[0];
    const dy = pt[1] - v[1];
    const dz = pt[2] - v[2];
    const d = dx * dx + dy * dy + dz * dz;
    if (d < bestD) {
      bestD = d;
      best = v;
    }
  }
  return { vertex: best, dist: Math.sqrt(bestD) };
}

const byBaseBone = {};
let totalCompiled = 0;
const untranslatedSamples = [];

const tItems = raw.items.filter((i) => i.src === 'skeletal' && /\.t$/i.test(i.name));

for (const t of tItems) {
  const rawBase = t.name.replace(/\.t$/i, '').trim();
  const enClean = rawBase.replace(/^\((.*)\)$/, '$1').trim();
  if (!enClean) continue;

  const parentBone = t.parent;
  const isLeft = parentBone.endsWith('.l');
  const isRight = parentBone.endsWith('.r');
  const baseBone = isLeft || isRight ? parentBone.slice(0, -2) : parentBone;

  if (enClean.toLowerCase() === baseBone.toLowerCase()) continue;
  if (SKIP_GENERIC.has(enClean.toLowerCase())) continue;

  const boneVerts = vertsByBone.get(parentBone);
  if (!boneVerts || boneVerts.length === 0) continue;

  const j = itemsByName.get(rawBase + '.j');
  const s = itemsByName.get(rawBase + '.s');

  const candidates = [];
  if (s?.mesh?.surface) {
    candidates.push({ pt: s.mesh.surface, isSurface: true });
  }
  if (j?.mesh?.points?.length) {
    for (const p of j.mesh.points) {
      const isVerticalStub =
        Math.hypot(p[0] - t.origin[0], p[2] - t.origin[2]) < 0.00035 &&
        p[1] < t.origin[1] - 0.02;
      if (!isVerticalStub) {
        candidates.push({ pt: p, isSurface: false });
      }
    }
  }
  candidates.push({ pt: t.origin, isSurface: false });

  let chosenSurface = null;
  let bestSnapDist = Infinity;

  for (const c of candidates) {
    const { vertex, dist } = nearestVertex(c.pt, boneVerts);
    if (dist < bestSnapDist) {
      bestSnapDist = dist;
      // Se o ponto do Z-Anatomy já está a < 2.5mm da malha, usa o ponto original; senão gruda no vértice exato da superfície
      chosenSurface = dist <= 0.0025 ? c.pt : vertex;
    }
  }

  // Calcula vetor de visão para fora do osso (em direção à etiqueta original ou do centro do osso para fora)
  const bInfo = raw.bones[parentBone];
  const bCenter = bInfo
    ? [
        (bInfo.min[0] + bInfo.max[0]) * 0.5,
        (bInfo.min[1] + bInfo.max[1]) * 0.5,
        (bInfo.min[2] + bInfo.max[2]) * 0.5,
      ]
    : [0, chosenSurface[1], 0];

  let vx = t.origin[0] - chosenSurface[0];
  let vy = t.origin[1] - chosenSurface[1];
  let vz = t.origin[2] - chosenSurface[2];
  let vLen = Math.hypot(vx, vy, vz);

  if (vLen < 0.006) {
    vx = chosenSurface[0] - bCenter[0];
    vy = (chosenSurface[1] - bCenter[1]) * 0.4;
    vz = chosenSurface[2] - bCenter[2];
    vLen = Math.hypot(vx, vy, vz) || 1;
  }
  vx /= vLen;
  vy /= vLen;
  vz /= vLen;

  // Normaliza coordenadas de ossos pares para a convenção canônica do lado direito (.r, -X)
  const canonPos = [
    Number((isLeft ? -chosenSurface[0] : chosenSurface[0]).toFixed(5)),
    Number(chosenSurface[1].toFixed(5)),
    Number(chosenSurface[2].toFixed(5)),
  ];
  const canonDir = [
    Number((isLeft ? -vx : vx).toFixed(3)),
    Number(vy.toFixed(3)),
    Number(vz.toFixed(3)),
  ];

  const { pt, la } = translateLandmarkPhrase(enClean);
  if (/[a-z]{4,}/i.test(pt) && /\b(of|for|the|bone|surface|process|groove|notch|border|facet|crest|spine|tubercle|fossa|head|neck|body)\b/i.test(pt)) {
    untranslatedSamples.push(`${enClean} => ${pt}`);
  }

  byBaseBone[baseBone] ??= [];
  if (!byBaseBone[baseBone].some((item) => item.en.toLowerCase() === enClean.toLowerCase())) {
    byBaseBone[baseBone].push({
      en: enClean,
      pt,
      la,
      pos: canonPos,
      dir: canonDir,
    });
    totalCompiled++;
  }
}

// Ordena cada osso de cima para baixo (proximal -> distal, Y decrescente) para leitura anatômica natural!
for (const bone of Object.keys(byBaseBone)) {
  byBaseBone[bone].sort((a, b) => b.pos[1] - a.pos[1]);
}

console.log('Bones compiled:', Object.keys(byBaseBone).length, 'Total landmarks:', totalCompiled);
console.log('Untranslated PT check count:', untranslatedSamples.length);
if (untranslatedSamples.length > 0) {
  console.log('Untranslated samples:', untranslatedSamples.slice(0, 30));
}

const fileContent = `/**
 * Coordenadas 3D exatas na superfície óssea e vetores de câmera extraídos do Z-Anatomy (CC BY-SA 4.0).
 * Para ossos pares (.r / .l), 'pos' e 'dir' seguem a convenção canônica do lado direito (.r, -X)
 * e são espelhados automaticamente no eixo X para o lado esquerdo (.l, +X).
 */
export const EXACT_BONE_LANDMARKS = ${JSON.stringify(byBaseBone, null, 2)};
`;

fs.writeFileSync('./src/data/exactBoneLandmarks.js', fileContent, 'utf8');
console.log('Wrote src/data/exactBoneLandmarks.js bytes:', Buffer.byteLength(fileContent));
