import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnatomyCanvas } from './components/three/AnatomyCanvas';
import { AiTutorPanel } from './components/ui/AiTutorPanel';
import { CameraBar } from './components/ui/CameraBar';
import { CutPlanePanel } from './components/ui/CutPlanePanel';
import { InfoModal } from './components/ui/InfoModal';
import { LabCatalog } from './components/ui/LabCatalog';
import { LabViewer } from './components/ui/LabViewer';
import { QuizPanel } from './components/ui/QuizPanel';
import { StudyDock } from './components/ui/StudyDock';
import { StructureDetailsPanel } from './components/ui/StructureDetailsPanel';
import { StudyActions } from './components/ui/StudyActions';
import { TopBar } from './components/ui/TopBar';
import { getLandmarksForStructure } from './data/boneLandmarks';
import {
  getLabSpecimenById,
  LAB_SPECIMENS,
  labPinToCatalogEntry,
  labSpecimenToCatalogEntry,
} from './data/labSpecimens';
import { SYSTEM_GLB_PATHS, useAvailableGlbSystems } from './hooks/useAvailableGlbSystems';
import { useStructureIndex } from './hooks/useStructureIndex';
import { translations } from './i18n/translations';
import {
  getExplodedStructureCamera,
  getExplodeFramingCamera,
  getLandmarkCamera,
  getPresetCamera,
  getQuizHintCamera,
  getStructureCamera,
  isOrgansOnlyView,
} from './utils/camera';
import {
  getCutPresetById,
  getDefaultCutPosition,
  INITIAL_CUT_STATE,
} from './utils/cutPlane';
import {
  computeMultiSystemOffsets,
  DEFAULT_EXPLODE_INTENSITY,
} from './utils/explode';
import { isFasciaOrBursa } from './utils/zAnatomyCatalog';

const SECTION_PRESETS = {
  bones: {
    skeletal: { visible: true, opacity: 1 },
    muscular: { visible: false, opacity: 1 },
    vascular: { visible: false, opacity: 1 },
    nervous: { visible: false, opacity: 1 },
    organs: { visible: false, opacity: 1 },
  },
  muscles: {
    skeletal: { visible: false, opacity: 1 },
    muscular: { visible: true, opacity: 1 },
    vascular: { visible: false, opacity: 1 },
    nervous: { visible: false, opacity: 1 },
    organs: { visible: false, opacity: 1 },
  },
  vessels: {
    skeletal: { visible: false, opacity: 1 },
    muscular: { visible: false, opacity: 1 },
    vascular: { visible: true, opacity: 1 },
    nervous: { visible: false, opacity: 1 },
    organs: { visible: false, opacity: 1 },
  },
  nervous: {
    skeletal: { visible: false, opacity: 1 },
    muscular: { visible: false, opacity: 1 },
    vascular: { visible: false, opacity: 1 },
    nervous: { visible: true, opacity: 1 },
    organs: { visible: false, opacity: 1 },
  },
  organs: {
    skeletal: { visible: false, opacity: 1 },
    muscular: { visible: false, opacity: 1 },
    vascular: { visible: false, opacity: 1 },
    nervous: { visible: false, opacity: 1 },
    organs: { visible: true, opacity: 1 },
  },
};

const SECTION_REQUIRED_SYSTEM = {
  bones: 'skeletal',
  muscles: 'muscular',
  vessels: 'vascular',
  nervous: 'nervous',
  organs: 'organs',
};

const SYSTEM_SECTION = {
  skeletal: 'bones',
  muscular: 'muscles',
  vascular: 'vessels',
  nervous: 'nervous',
  organs: 'organs',
};

const QUIZ_SYSTEMS = ['skeletal', 'muscular', 'vascular', 'nervous', 'organs'];
const INTERNAL_SYSTEMS = new Set(['vascular', 'nervous', 'organs']);
const QUIZ_REGIONS = ['head', 'trunk', 'upper_limb', 'lower_limb'];

function shuffleItems(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function buildQuizChoices(target, catalog) {
  if (!target) return [];

  const candidates = shuffleItems(catalog.filter((item) => item.id !== target.id));
  const distractors = candidates
    .filter((item, index, items) => items.findIndex((candidate) => candidate.id === item.id) === index)
    .slice(0, 3);

  return shuffleItems([target, ...distractors]);
}

export function App() {
  const [language, setLanguage] = useState('pt');
  const [showLatinSubtitle, setShowLatinSubtitle] = useState(true);
  const [activeSection, setActiveSection] = useState('bones');
  const [layers, setLayers] = useState(SECTION_PRESETS.bones);
  const [activatedSystems, setActivatedSystems] = useState({
    skeletal: true,
    muscular: false,
    vascular: false,
    nervous: false,
    organs: false,
  });
  const [selectedId, setSelectedId] = useState(null);
  const [activeLandmarkId, setActiveLandmarkId] = useState(null);
  const [showLandmarks, setShowLandmarks] = useState(true);
  const [isolatedId, setIsolatedId] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [studyDockOpen, setStudyDockOpen] = useState(false);
  const [studyDockTab, setStudyDockTab] = useState('structure');
  const [showFascia, setShowFascia] = useState(false);
  const [glbCatalogMap, setGlbCatalogMap] = useState({});
  const [noticeText, setNoticeText] = useState(null);
  const [quizStatus, setQuizStatus] = useState('idle');
  const [quizMinimized, setQuizMinimized] = useState(false);
  const [quizConfig, setQuizConfig] = useState({
    system: 'skeletal',
    region: null,
    questionCount: 10,
    mode: 'identify',
  });
  const [quizQueue, setQuizQueue] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [quizHintStep, setQuizHintStep] = useState(0);
  const [quizQuestionPoints, setQuizQuestionPoints] = useState(100);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizWrongId, setQuizWrongId] = useState(null);
  const [quizChoices, setQuizChoices] = useState([]);
  const [quizReview, setQuizReview] = useState([]);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizHasProgress, setQuizHasProgress] = useState(false);
  const [quizHighlightId, setQuizHighlightId] = useState(null);
  const [quizHighlightTone, setQuizHighlightTone] = useState(null);
  const [hiddenIds, setHiddenIds] = useState([]);
  const [explodeMode, setExplodeMode] = useState('none');
  const [explodeTargetId, setExplodeTargetId] = useState(null);
  const [explodeSystem, setExplodeSystem] = useState(null);
  const [explodeIntensity, setExplodeIntensity] = useState(DEFAULT_EXPLODE_INTENSITY);
  const [cutState, setCutState] = useState(INITIAL_CUT_STATE);
  const [cutPanelOpen, setCutPanelOpen] = useState(false);
  const [layersPanelOpen, setLayersPanelOpen] = useState(false);
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const gridParam = urlParams.get('grid');
  const verifyParam = urlParams.get('verify');
  const [appMode, setAppMode] = useState(() => (gridParam || verifyParam ? 'lab' : 'whole_body'));
  const [activeLabSpecimenId, setActiveLabSpecimenId] = useState(
    () => gridParam || verifyParam || null,
  );
  const [labExamMode, setLabExamMode] = useState(false);
  const [revealedLabPinIds, setRevealedLabPinIds] = useState(() => new Set());
  const sectionGridMode = Boolean(gridParam && activeLabSpecimenId === gridParam);
  const cleanCaptureMode = Boolean(
    (gridParam && activeLabSpecimenId === gridParam) ||
      (verifyParam && activeLabSpecimenId === verifyParam),
  );

  const cameraSeq = useRef(0);
  const [cameraCommand, setCameraCommand] = useState(null);
  const muscularAutoDimmedRef = useRef(false);

  const availableGlbs = useAvailableGlbSystems();
  const structureIndex = useStructureIndex(availableGlbs);
  // Estrutura aguardando o modelo carregar para a câmera focar
  const pendingFocusRef = useRef(null);
  const anyGlbLoaded = Object.values(availableGlbs).some(Boolean);

  useEffect(() => {
    document.documentElement.lang = 'pt-BR';
  }, []);

  useEffect(() => {
    if (!noticeText) return;
    const timer = setTimeout(() => setNoticeText(null), 4500);
    return () => clearTimeout(timer);
  }, [noticeText]);

  const handleCatalogDiscovered = useCallback((system, structures) => {
    setGlbCatalogMap((prev) => ({ ...prev, [system]: structures }));
  }, []);

  const { allCatalog, allCatalogById } = useMemo(() => {
    // Sistemas já carregados têm posição; os demais vêm do índice leve
    const merged = QUIZ_SYSTEMS.flatMap(
      (system) => glbCatalogMap[system] ?? structureIndex[system] ?? [],
    );
    return {
      allCatalog: merged,
      allCatalogById: Object.fromEntries(merged.map((item) => [item.id, item])),
    };
  }, [glbCatalogMap, structureIndex]);

  const visibleSystems = useMemo(
    () => QUIZ_SYSTEMS.filter((system) => layers[system]?.visible),
    [layers],
  );
  const visibleSystemsCount = visibleSystems.length;
  const organsOnlyView = isOrgansOnlyView(visibleSystems);
  const layerExplodeOffsets = useMemo(
    () =>
      explodeMode === 'layers'
        ? computeMultiSystemOffsets(visibleSystems, explodeIntensity)
        : null,
    [explodeIntensity, explodeMode, visibleSystems],
  );

  const currentSystem =
    (activeSection ? SECTION_REQUIRED_SYSTEM[activeSection] : null) ??
    (selectedId ? allCatalogById[selectedId]?.system : null) ??
    visibleSystems[0] ??
    null;
  const activeCatalog = useMemo(() => {
    if (visibleSystems.length > 0) {
      return visibleSystems.flatMap((system) => glbCatalogMap[system] ?? []);
    }
    return currentSystem ? (glbCatalogMap[currentSystem] ?? []) : [];
  }, [currentSystem, glbCatalogMap, visibleSystems]);
  const catalogById = useMemo(
    () => Object.fromEntries(activeCatalog.map((item) => [item.id, item])),
    [activeCatalog],
  );
  const activeLabSpecimen = useMemo(
    () => (appMode === 'lab' ? getLabSpecimenById(activeLabSpecimenId) : null),
    [activeLabSpecimenId, appMode],
  );
  const selectedLabPinStructure = useMemo(() => {
    if (!activeLabSpecimen || !selectedId) return null;
    if (labExamMode && !revealedLabPinIds.has(selectedId)) return null;
    const pin = (activeLabSpecimen.pins ?? []).find((p) => p.id === selectedId);
    return pin ? labPinToCatalogEntry(activeLabSpecimen, pin) : null;
  }, [activeLabSpecimen, labExamMode, revealedLabPinIds, selectedId]);
  const selectedStructure =
    selectedLabPinStructure ??
    (activeLabSpecimen ? null : selectedId ? (catalogById[selectedId] ?? null) : null);
  const tutorStructure = useMemo(() => {
    if (selectedStructure) return selectedStructure;
    if (activeLabSpecimen) return labSpecimenToCatalogEntry(activeLabSpecimen);
    return null;
  }, [activeLabSpecimen, selectedStructure]);
  const queuedTarget = quizQueue[quizIndex] ?? null;
  const quizTarget = queuedTarget ? (catalogById[queuedTarget.id] ?? queuedTarget) : null;
  const quizWrongStructure = quizWrongId ? (catalogById[quizWrongId] ?? null) : null;
  const quizReviewItems = useMemo(
    () =>
      quizReview
        .map((item) => ({ ...item, structure: catalogById[item.id] }))
        .filter((item) => item.structure),
    [catalogById, quizReview],
  );
  const hiddenStructures = useMemo(
    () =>
      hiddenIds
        .map((id) => catalogById[id])
        .filter(Boolean),
    [catalogById, hiddenIds],
  );
  const quizAvailableCounts = useMemo(() => {
    const counts = Object.fromEntries(QUIZ_SYSTEMS.map((system) => [system, 0]));
    for (const item of allCatalog) {
      if (showFascia || !isFasciaOrBursa(item.id)) {
        counts[item.system] += 1;
      }
    }
    return counts;
  }, [allCatalog, showFascia]);
  const quizRegionCounts = useMemo(() => {
    const counts = Object.fromEntries(QUIZ_REGIONS.map((region) => [region, 0]));
    for (const item of allCatalog) {
      if (
        item.system === quizConfig.system &&
        counts[item.region] !== undefined &&
        (showFascia || !isFasciaOrBursa(item.id))
      ) {
        counts[item.region] += 1;
      }
    }
    return counts;
  }, [allCatalog, quizConfig.system, showFascia]);
  const quizAvailableCount = allCatalog.filter(
    (item) =>
      item.system === quizConfig.system &&
      (!quizConfig.region || item.region === quizConfig.region) &&
      (showFascia || !isFasciaOrBursa(item.id)),
  ).length;
  const activeLandmarks = useMemo(
    () => getLandmarksForStructure(selectedStructure),
    [selectedStructure],
  );

  const focusCamera = useCallback((structure, getCamera = getStructureCamera) => {
    if (!structure.focusTarget) {
      pendingFocusRef.current = { id: structure.id, getCamera };
      return;
    }
    pendingFocusRef.current = null;
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...getCamera(structure) });
  }, []);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    // Descarta o foco se o usuário já passou para outra estrutura
    if (pending.id !== selectedId && pending.id !== quizTarget?.id) return;
    const structure = catalogById[pending.id];
    if (structure) focusCamera(structure, pending.getCamera);
  }, [catalogById, focusCamera, quizTarget?.id, selectedId]);

  const handleIsolateSystem = useCallback(
    (systemId) => {
      const sectionId = SYSTEM_SECTION[systemId];
      if (!sectionId) return;

      if (anyGlbLoaded && !availableGlbs[systemId]) {
        const fileName = SYSTEM_GLB_PATHS[systemId].split('/').pop();
        setNoticeText(translations.pt.missingSectionHint(fileName));
        return;
      }

      const nextLayers = SECTION_PRESETS[sectionId];
      const wasExploded = explodeMode !== 'none';
      const wasOrgansOnly = organsOnlyView;

      muscularAutoDimmedRef.current = false;
      setActiveSection(sectionId);
      setLayers(nextLayers);
      // Mantém sistemas já carregados montados para permitir crossfade suave de opacidade
      setActivatedSystems((prev) =>
        !prev[systemId] ? { ...prev, [systemId]: true } : prev,
      );
      setSelectedId(null);
      setActiveLandmarkId(null);
      setIsolatedId(null);
      setHiddenIds([]);
      setExplodeMode('none');
      setExplodeTargetId(null);
      setExplodeSystem(null);
      setCutState(INITIAL_CUT_STATE);
      setCutPanelOpen(false);
      setActiveLabSpecimenId(null);
      setNoticeText(null);

      // Enquadramento suave ao entrar em Órgãos ou retornar ao corpo inteiro
      if (systemId === 'organs') {
        const cam = getPresetCamera('front', { organsOnly: true });
        cameraSeq.current += 1;
        setCameraCommand({ id: cameraSeq.current, ...cam });
      } else if (wasOrgansOnly || wasExploded) {
        const cam = getPresetCamera('front', { organsOnly: false });
        cameraSeq.current += 1;
        setCameraCommand({ id: cameraSeq.current, ...cam });
      }
    },
    [anyGlbLoaded, availableGlbs, explodeMode, organsOnlyView],
  );

  const focusOnStructure = useCallback((structure) => {
    setActivatedSystems((prev) =>
      prev[structure.system] ? prev : { ...prev, [structure.system]: true },
    );
    if (
      (structure.system === 'muscular' ||
        structure.system === 'organs' ||
        structure.system === 'nervous') &&
      isFasciaOrBursa(structure.id)
    ) {
      setShowFascia(true);
    }
    setLayers((prev) =>
      Object.fromEntries(
        Object.entries(prev).map(([system, state]) => [
          system,
          { ...state, visible: system === structure.system },
        ]),
      ),
    );
    setActiveSection(SYSTEM_SECTION[structure.system]);
    setSelectedId(structure.id);
    setStudyDockOpen(true);
    setStudyDockTab('structure');
    setActiveLandmarkId(null);
    setIsolatedId((prev) => (prev ? structure.id : null));
    focusCamera(structure);
  }, [focusCamera]);

  const handleQuizCorrect = useCallback(() => {
    if (!quizTarget || quizAnswered) return;
    setQuizFeedback('correct');
    setQuizAnswered(true);
    setQuizWrongId(null);
    setQuizScore((prev) => prev + quizQuestionPoints);
    setQuizCorrectCount((prev) => prev + 1);
    setQuizHasProgress(true);
    setQuizHighlightId(quizTarget.id);
    setQuizHighlightTone('correct');
  }, [quizAnswered, quizQuestionPoints, quizTarget]);

  const handleQuizWrong = useCallback(
    (id) => {
      if (!quizTarget || quizAnswered || !id) return;
      setQuizFeedback('wrong');
      setQuizWrongId(id);
      setQuizHasProgress(true);
      setQuizReview((prev) =>
        prev.some((item) => item.id === quizTarget.id)
          ? prev
          : [...prev, { id: quizTarget.id, status: 'wrong' }],
      );
      setQuizHighlightId(id);
      setQuizHighlightTone('wrong');
    },
    [quizAnswered, quizTarget],
  );

  const handleCanvasSelect = useCallback(
    (id) => {
      if (quizStatus === 'config') return;

      if (quizStatus === 'active') {
        if (quizConfig.mode !== 'find' || quizAnswered || !id) return;
        if (id === quizTarget?.id) {
          handleQuizCorrect();
        } else {
          handleQuizWrong(id);
        }
        return;
      }

      setSelectedId(id);
      if (id) {
        setStudyDockOpen(true);
        setStudyDockTab('structure');
      }
      setActiveLandmarkId(null);
      setIsolatedId((prev) => (prev && id ? id : null));
    },
    [handleQuizCorrect, handleQuizWrong, quizAnswered, quizConfig.mode, quizStatus, quizTarget],
  );

  const handleQuizChoice = useCallback(
    (id) => {
      if (quizConfig.mode !== 'identify' || quizAnswered) return;
      if (id === quizTarget?.id) {
        handleQuizCorrect();
      } else {
        handleQuizWrong(id);
      }
    },
    [handleQuizCorrect, handleQuizWrong, quizAnswered, quizConfig.mode, quizTarget],
  );

  useEffect(() => {
    if (quizFeedback !== 'wrong' || !quizWrongId) return;
    const timer = setTimeout(() => {
      const targetId = quizConfig.mode === 'identify' ? quizTarget?.id ?? null : null;
      setQuizHighlightId(targetId);
      setQuizHighlightTone(targetId ? 'target' : null);
    }, 850);
    return () => clearTimeout(timer);
  }, [quizConfig.mode, quizFeedback, quizTarget, quizWrongId]);

  const handleSelectLandmark = useCallback(
    (landmark) => {
      setShowLandmarks(true);
      setActiveLandmarkId((prev) => (prev === landmark.id ? null : landmark.id));
      let offset = [0, 0, 0];
      if (selectedStructure) {
        if (explodeMode === 'layers') {
          offset = [layerExplodeOffsets?.[selectedStructure.system] ?? 0, 0, 0];
        } else if (
          explodeSystem === selectedStructure.system &&
          explodeMode === 'selected' &&
          explodeTargetId === selectedStructure.id
        ) {
          offset = selectedStructure.explodeSelectedOffset ?? selectedStructure.explodeOffset ?? [0, 0, 0];
        } else if (explodeSystem === selectedStructure.system && explodeMode === 'all') {
          const [ox, oy, oz] = selectedStructure.explodeOffset ?? [0, 0, 0];
          offset = [ox * explodeIntensity, oy * explodeIntensity, oz * explodeIntensity];
        }
      }
      const cam = getLandmarkCamera(landmark, offset);
      cameraSeq.current += 1;
      setCameraCommand({ id: cameraSeq.current, ...cam });
    },
    [
      explodeIntensity,
      explodeMode,
      explodeSystem,
      explodeTargetId,
      layerExplodeOffsets,
      selectedStructure,
    ],
  );

  const handleCameraPreset = useCallback(
    (preset) => {
      if (activeLabSpecimen && preset === 'reset') {
        cameraSeq.current += 1;
        setCameraCommand({ id: cameraSeq.current, ...activeLabSpecimen.defaultCamera });
        setSelectedId(null);
        return;
      }
      const cam = getPresetCamera(preset, { organsOnly: organsOnlyView });
      cameraSeq.current += 1;
      setCameraCommand({ id: cameraSeq.current, ...cam });
      if (preset === 'reset') {
        setSelectedId(null);
        setActiveLandmarkId(null);
        setIsolatedId(null);
      }
    },
    [activeLabSpecimen, organsOnlyView],
  );

  const handleToggleIsolate = useCallback(() => {
    if (!selectedId) return;
    setIsolatedId((prev) => (prev === selectedId ? null : selectedId));
  }, [selectedId]);

  const handleSetQuizSystem = useCallback(
    (system) => {
      const candidates = allCatalog.filter(
        (item) =>
          item.system === system &&
          (!quizConfig.region || item.region === quizConfig.region) &&
          (showFascia || !isFasciaOrBursa(item.id)),
      );
      setQuizConfig((prev) => ({
        ...prev,
        system,
        mode: prev.mode === 'identify' && candidates.length < 4 ? 'find' : prev.mode,
      }));
      setLayers((current) =>
        Object.fromEntries(
          Object.entries(current).map(([id, state]) => [
            id,
            { ...state, visible: id === system },
          ]),
        ),
      );
      setActivatedSystems((prev) => (prev[system] ? prev : { ...prev, [system]: true }));
      setActiveSection(SYSTEM_SECTION[system]);
      setSelectedId(null);
      setActiveLandmarkId(null);
      setIsolatedId(null);
      setHiddenIds([]);
      setExplodeMode('none');
      setExplodeTargetId(null);
      setExplodeSystem(null);
      setCutState(INITIAL_CUT_STATE);
      setCutPanelOpen(false);
      setActiveLabSpecimenId(null);
    },
    [allCatalog, quizConfig.region, showFascia],
  );

  const handleSetQuizRegion = useCallback(
    (region) => {
      const candidates = allCatalog.filter(
        (item) =>
          item.system === quizConfig.system &&
          (!region || item.region === region) &&
          (showFascia || !isFasciaOrBursa(item.id)),
      );
      setQuizConfig((prev) => ({
        ...prev,
        region,
        mode: prev.mode === 'identify' && candidates.length < 4 ? 'find' : prev.mode,
      }));
    },
    [allCatalog, quizConfig.system, showFascia],
  );

  const handleSetQuizQuestionCount = useCallback((questionCount) => {
    setQuizConfig((prev) => ({ ...prev, questionCount }));
  }, []);

  const handleSetQuizMode = useCallback((mode) => {
    setQuizConfig((prev) => ({ ...prev, mode }));
  }, []);

  const handleStartQuiz = useCallback(
    (config = quizConfig) => {
      const candidates = allCatalog.filter(
        (item) =>
          item.system === config.system &&
          (!config.region || item.region === config.region) &&
          (showFascia || !isFasciaOrBursa(item.id)),
      );
      const queue = shuffleItems(candidates).slice(0, config.questionCount);
      if (queue.length === 0 || (config.mode === 'identify' && candidates.length < 4)) {
        return;
      }

      setQuizConfig(config);
      setQuizQueue(queue);
      setQuizIndex(0);
      setQuizScore(0);
      setQuizFeedback(null);
      setQuizHintStep(0);
      setQuizQuestionPoints(100);
      setQuizAnswered(false);
      setQuizWrongId(null);
      setQuizChoices(buildQuizChoices(queue[0], candidates));
      setQuizReview([]);
      setQuizCorrectCount(0);
      setQuizHasProgress(false);
      setQuizMinimized(false);
      setQuizHighlightId(config.mode === 'identify' ? queue[0].id : null);
      setQuizHighlightTone(config.mode === 'identify' ? 'target' : null);
      setIsolatedId(config.mode === 'identify' ? queue[0].id : null);
      setExplodeMode('none');
      setExplodeTargetId(null);
      setExplodeSystem(null);
      setCutState(INITIAL_CUT_STATE);
      setCutPanelOpen(false);
      setLayersPanelOpen(false);
      setActiveLabSpecimenId(null);
      setQuizStatus('active');
      setSelectedId(null);
      setActiveLandmarkId(null);
      if (config.mode === 'identify') {
        focusCamera(queue[0]);
      }
    },
    [allCatalog, focusCamera, quizConfig, showFascia],
  );

  const handleOpenQuizConfig = useCallback(() => {
    const visibleSystem =
      QUIZ_SYSTEMS.find((system) => layers[system]?.visible) ?? 'skeletal';
    const available = allCatalog.filter(
      (item) =>
        item.system === visibleSystem &&
        (showFascia || !isFasciaOrBursa(item.id)),
    ).length;
    setQuizConfig((prev) => ({
      ...prev,
      system: visibleSystem,
      region: null,
      mode: prev.mode === 'identify' && available < 4 ? 'find' : prev.mode,
    }));
    setQuizStatus('config');
    setQuizMinimized(false);
    setLayersPanelOpen(false);
  }, [allCatalog, layers, showFascia]);

  const handleOpenStudyDock = useCallback(
    (tab = 'structure') => {
      if (studyDockOpen) {
        setStudyDockOpen(false);
        return;
      }
      setStudyDockOpen(true);
      setStudyDockTab(tab);
    },
    [studyDockOpen],
  );

  const handleStudyDockTabChange = useCallback(
    (tab) => {
      setStudyDockOpen(true);
      setStudyDockTab(tab);
    },
    [],
  );

  const handleToggleQuiz = useCallback(() => {
    if (quizStatus === 'idle') {
      handleOpenQuizConfig();
      return;
    }
    if (quizStatus === 'config' || quizStatus === 'finished') {
      setQuizStatus('idle');
      return;
    }
    if (quizStatus === 'review') {
      setQuizStatus('finished');
      setSelectedId(null);
      setActiveLandmarkId(null);
      setIsolatedId(null);
      return;
    }
    setQuizMinimized((prev) => !prev);
  }, [handleOpenQuizConfig, quizStatus]);

  const handleCloseQuiz = useCallback(() => {
    setQuizStatus('idle');
    setQuizMinimized(false);
    setQuizQueue([]);
    setQuizIndex(0);
    setQuizScore(0);
    setQuizFeedback(null);
    setQuizHintStep(0);
    setQuizQuestionPoints(100);
    setQuizAnswered(false);
    setQuizWrongId(null);
    setQuizChoices([]);
    setQuizReview([]);
    setQuizCorrectCount(0);
    setQuizHasProgress(false);
    setQuizHighlightId(null);
    setQuizHighlightTone(null);
    setIsolatedId(null);
  }, []);

  const handleQuizHint = useCallback(
    (step) => {
      if (quizAnswered || step <= quizHintStep) return;
      if (step === 2 && quizHintStep < 1) return;

      setQuizHintStep(step);
      setQuizQuestionPoints((prev) =>
        Math.max(0, prev - (step === 1 ? 20 : 30)),
      );

      if (step === 2 && quizTarget) {
        focusCamera(quizTarget, getQuizHintCamera);
      }
    },
    [focusCamera, quizAnswered, quizHintStep, quizTarget],
  );

  const handleAdvanceQuiz = useCallback(() => {
    if (quizIndex + 1 >= quizQueue.length) {
      setQuizStatus('finished');
      setQuizFeedback(null);
      setQuizHintStep(0);
      setQuizQuestionPoints(100);
      setQuizAnswered(false);
      setQuizWrongId(null);
      setQuizHighlightId(null);
      setQuizHighlightTone(null);
      setIsolatedId(null);
      return;
    }

    const nextIndex = quizIndex + 1;
    const nextTarget = quizQueue[nextIndex];
    setQuizIndex(nextIndex);
    setQuizFeedback(null);
    setQuizHintStep(0);
    setQuizQuestionPoints(100);
    setQuizAnswered(false);
    setQuizWrongId(null);
    const candidates = allCatalog.filter(
      (item) =>
        item.system === quizConfig.system &&
        (!quizConfig.region || item.region === quizConfig.region) &&
        (showFascia || !isFasciaOrBursa(item.id)),
    );
    setQuizChoices(buildQuizChoices(nextTarget, candidates));
    setQuizHighlightId(quizConfig.mode === 'identify' ? nextTarget.id : null);
    setQuizHighlightTone(quizConfig.mode === 'identify' ? 'target' : null);
    setIsolatedId(quizConfig.mode === 'identify' ? nextTarget.id : null);
    if (quizConfig.mode === 'identify') {
      focusCamera(nextTarget);
    }
  }, [
    allCatalog,
    focusCamera,
    quizConfig.mode,
    quizConfig.region,
    quizConfig.system,
    quizIndex,
    quizQueue,
    showFascia,
  ]);

  const handleNextQuizQuestion = useCallback(() => {
    if (!quizAnswered) return;
    handleAdvanceQuiz();
  }, [handleAdvanceQuiz, quizAnswered]);

  const handleSkipQuizQuestion = useCallback(() => {
    if (!quizTarget || quizAnswered) return;
    setQuizReview((prev) =>
      prev.some((item) => item.id === quizTarget.id)
        ? prev
        : [...prev, { id: quizTarget.id, status: 'skipped' }],
    );
    setQuizHasProgress(true);
    handleAdvanceQuiz();
  }, [handleAdvanceQuiz, quizAnswered, quizTarget]);

  const handleReviewStructure = useCallback(
    (structure) => {
      setQuizStatus('review');
      setQuizMinimized(false);
      focusOnStructure(structure);
    },
    [focusOnStructure],
  );

  const handleBackToQuizReview = useCallback(() => {
    setQuizStatus('finished');
    setSelectedId(null);
    setActiveLandmarkId(null);
    setIsolatedId(null);
  }, []);

  const handleHideSelected = useCallback(() => {
    if (!selectedId) return;
    setHiddenIds((prev) => (prev.includes(selectedId) ? prev : [...prev, selectedId]));
  }, [selectedId]);

  const handleRestoreHidden = useCallback(
    (id) => {
      setHiddenIds((prev) => prev.filter((hiddenId) => hiddenId !== id));
    },
    [],
  );

  const handleExplodeSelected = useCallback(() => {
    if (!selectedStructure) return;
    setExplodeMode('selected');
    setExplodeTargetId(selectedId);
    setExplodeSystem(selectedStructure.system);
    setIsolatedId(selectedId);
    const cam = getExplodedStructureCamera(selectedStructure, 'selected');
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...cam });
  }, [selectedId, selectedStructure]);

  const handleExplodeSystem = useCallback(() => {
    if (visibleSystems.length === 0 && !currentSystem) return;
    const isMultiSystem = visibleSystems.length > 1;
    const nextMode = isMultiSystem ? 'layers' : 'all';
    const nextIntensity = DEFAULT_EXPLODE_INTENSITY;

    setExplodeMode(nextMode);
    setExplodeTargetId(null);
    setExplodeSystem(isMultiSystem ? null : (visibleSystems[0] ?? currentSystem));
    setExplodeIntensity(nextIntensity);
    setIsolatedId(null);

    const cam = getExplodeFramingCamera({
      visibleSystems,
      explodeMode: nextMode,
      intensity: nextIntensity,
      viewportAspect: window.innerWidth / Math.max(window.innerHeight, 1),
    });
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...cam });
  }, [currentSystem, visibleSystems]);

  const handleChangeExplodeIntensity = useCallback(
    (nextIntensity) => {
      setExplodeIntensity(nextIntensity);
      if (explodeMode === 'all' || explodeMode === 'layers') {
        const cam = getExplodeFramingCamera({
          visibleSystems,
          explodeMode,
          intensity: nextIntensity,
          viewportAspect: window.innerWidth / Math.max(window.innerHeight, 1),
        });
        cameraSeq.current += 1;
        setCameraCommand({ id: cameraSeq.current, ...cam });
      }
    },
    [explodeMode, visibleSystems],
  );

  const handleRestoreExploded = useCallback(() => {
    const wasSelected = explodeMode === 'selected';
    setExplodeMode('none');
    setExplodeTargetId(null);
    setExplodeSystem(null);
    if (wasSelected && selectedStructure) {
      setIsolatedId(selectedId);
      const cam = getStructureCamera(selectedStructure);
      cameraSeq.current += 1;
      setCameraCommand({ id: cameraSeq.current, ...cam });
    } else {
      setIsolatedId(null);
      const cam = getPresetCamera('reset', { organsOnly: organsOnlyView });
      cameraSeq.current += 1;
      setCameraCommand({ id: cameraSeq.current, ...cam });
    }
  }, [explodeMode, organsOnlyView, selectedId, selectedStructure]);

  const handleFocusExploded = useCallback(() => {
    if (!selectedStructure) return;
    setIsolatedId(selectedId);
    const cam = getExplodedStructureCamera(
      selectedStructure,
      explodeMode,
      explodeIntensity,
      layerExplodeOffsets?.[selectedStructure.system] ?? 0,
    );
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...cam });
  }, [explodeIntensity, explodeMode, layerExplodeOffsets, selectedId, selectedStructure]);

  const handleShowWholeModel = useCallback(() => {
    setIsolatedId(null);
    const cam = getPresetCamera('reset', { organsOnly: organsOnlyView });
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...cam });
  }, [organsOnlyView]);

  const handleToggleCutPanel = useCallback(() => {
    if (activeLabSpecimenId) {
      setActiveLabSpecimenId(null);
      setAppMode('whole_body');
      setSelectedId(null);
      setCutPanelOpen(true);
      return;
    }
    setCutPanelOpen((wasOpen) => {
      const nextOpen = !wasOpen;
      if (nextOpen) {
        setLayersPanelOpen(false);
        setCutState((prev) =>
          prev.enabled
            ? prev
            : {
                ...prev,
                enabled: true,
                position: getDefaultCutPosition(prev.axis, selectedStructure),
                presetId: null,
              },
        );
      }
      return nextOpen;
    });
  }, [activeLabSpecimenId, selectedStructure]);

  const handleChangeCutAxis = useCallback(
    (axis) => {
      setCutState((prev) => ({
        ...prev,
        enabled: true,
        axis,
        position: getDefaultCutPosition(axis, selectedStructure),
        presetId: null,
      }));
    },
    [selectedStructure],
  );

  const handleChangeCutPosition = useCallback((position) => {
    setCutState((prev) => ({
      ...prev,
      enabled: true,
      position,
    }));
  }, []);

  const handleToggleCutInvert = useCallback(() => {
    setCutState((prev) => ({
      ...prev,
      enabled: true,
      inverted: !prev.inverted,
    }));
  }, []);

  const handleToggleCutGuide = useCallback(() => {
    setCutState((prev) => ({
      ...prev,
      showGuide: !prev.showGuide,
    }));
  }, []);

  const handleDisableCut = useCallback(() => {
    setCutState(INITIAL_CUT_STATE);
    setHiddenIds([]);
    setCutPanelOpen(false);
  }, []);

  const handleApplyCutPreset = useCallback((presetId) => {
    const preset = getCutPresetById(presetId);
    if (!preset) return;

    const systemSet = new Set(preset.systems);
    setActivatedSystems((prev) =>
      Object.fromEntries(
        Object.keys(prev).map((system) => [system, prev[system] || systemSet.has(system)]),
      ),
    );
    setLayers(
      Object.fromEntries(
        Object.keys(SECTION_PRESETS.bones).map((system) => [
          system,
          { visible: systemSet.has(system), opacity: 1 },
        ]),
      ),
    );
    setActiveSection(SYSTEM_SECTION[preset.systems[0]] ?? null);
    setSelectedId(null);
    setActiveLandmarkId(null);
    setIsolatedId(null);
    setHiddenIds(preset.hiddenIds ?? []);
    setExplodeMode('none');
    setExplodeTargetId(null);
    setExplodeSystem(null);

    setCutState({
      enabled: true,
      axis: preset.axis,
      position: preset.position,
      inverted: preset.inverted,
      showGuide: false,
      presetId: preset.id,
    });
    setCutPanelOpen(true);

    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...preset.camera });
  }, []);

  const handleSelectInternalStructure = useCallback((id) => {
    setSelectedId(id);
    setActiveLandmarkId(null);
    setIsolatedId(null);
    setStudyDockOpen(true);
    setStudyDockTab('structure');
  }, []);

  const handleToggleLayersPanel = useCallback(() => {
    setLayersPanelOpen((prev) => {
      const next = !prev;
      if (next) setCutPanelOpen(false);
      return next;
    });
  }, []);

  const handleToggleLayer = useCallback(
    (systemId) => {
      if (anyGlbLoaded && !availableGlbs[systemId]) {
        const fileName = SYSTEM_GLB_PATHS[systemId].split('/').pop();
        setNoticeText(translations.pt.missingSectionHint(fileName));
        return;
      }

      const wasVisible = Boolean(layers[systemId]?.visible);
      // Trava de tela vazia: impede desligar o último sistema visível
      if (wasVisible && visibleSystems.length <= 1) {
        return;
      }

      const nextVisible = !wasVisible;
      const nextLayers = {
        ...layers,
        [systemId]: { ...layers[systemId], visible: nextVisible },
      };

      // Transparência inteligente automática para Músculos ao combinar camadas internas
      if (
        nextVisible &&
        INTERNAL_SYSTEMS.has(systemId) &&
        nextLayers.muscular?.visible &&
        nextLayers.muscular.opacity >= 0.99
      ) {
        nextLayers.muscular = { ...nextLayers.muscular, opacity: 0.25 };
        muscularAutoDimmedRef.current = true;
      } else if (systemId === 'muscular' && !nextVisible && muscularAutoDimmedRef.current) {
        nextLayers.muscular = { ...nextLayers.muscular, opacity: 1 };
        muscularAutoDimmedRef.current = false;
      }

      const visibleNow = QUIZ_SYSTEMS.filter((s) => nextLayers[s]?.visible);
      if (
        muscularAutoDimmedRef.current &&
        visibleNow.length === 1 &&
        visibleNow[0] === 'muscular'
      ) {
        nextLayers.muscular = { ...nextLayers.muscular, opacity: 1 };
        muscularAutoDimmedRef.current = false;
      }

      const nextOrgansOnly = isOrgansOnlyView(visibleNow);

      setLayers(nextLayers);
      setActiveSection(visibleNow.length === 1 ? SYSTEM_SECTION[visibleNow[0]] : null);
      setActivatedSystems((prev) => (prev[systemId] ? prev : { ...prev, [systemId]: true }));
      setNoticeText(null);

      if (explodeMode === 'all' || explodeMode === 'layers') {
        const nextMode =
          visibleNow.length > 1 ? 'layers' : visibleNow.length === 1 ? 'all' : 'none';
        setExplodeMode(nextMode);
        setExplodeSystem(nextMode === 'all' ? visibleNow[0] : null);
        const cam = getExplodeFramingCamera({
          visibleSystems: visibleNow,
          explodeMode: nextMode,
          intensity: explodeIntensity,
          viewportAspect: window.innerWidth / Math.max(window.innerHeight, 1),
        });
        cameraSeq.current += 1;
        setCameraCommand({ id: cameraSeq.current, ...cam });
      } else if (nextOrgansOnly !== organsOnlyView && visibleNow.length > 0) {
        const cam = getPresetCamera('front', { organsOnly: nextOrgansOnly });
        cameraSeq.current += 1;
        setCameraCommand({ id: cameraSeq.current, ...cam });
      }
    },
    [
      anyGlbLoaded,
      availableGlbs,
      explodeIntensity,
      explodeMode,
      layers,
      organsOnlyView,
      visibleSystems.length,
    ],
  );

  const handleChangeLayerOpacity = useCallback((systemId, opacity) => {
    if (systemId === 'muscular') {
      muscularAutoDimmedRef.current = false;
    }
    setLayers((prev) => ({
      ...prev,
      [systemId]: { ...prev[systemId], opacity },
    }));
  }, []);

  const handleResetLayers = useCallback(() => {
    const wasExploded = explodeMode !== 'none';
    const wasOrgansOnly = organsOnlyView;

    muscularAutoDimmedRef.current = false;
    setLayers(SECTION_PRESETS.bones);
    setActiveSection('bones');
    setActivatedSystems((prev) => (prev.skeletal ? prev : { ...prev, skeletal: true }));
    setExplodeMode('none');
    setExplodeTargetId(null);
    setExplodeSystem(null);
    setNoticeText(null);

    if (wasOrgansOnly || wasExploded) {
      const cam = getPresetCamera('front', { organsOnly: false });
      cameraSeq.current += 1;
      setCameraCommand({ id: cameraSeq.current, ...cam });
    }
  }, [explodeMode, organsOnlyView]);

  const handleChangeAppMode = useCallback(
    (nextMode) => {
      if (nextMode === appMode) return;
      if (nextMode === 'lab') {
        setAppMode('lab');
        setStudyDockOpen(false);
        setCutPanelOpen(false);
        setLayersPanelOpen(false);
        if (quizStatus !== 'idle') {
          handleCloseQuiz();
        }
        return;
      }

      setAppMode('whole_body');
      setActiveLabSpecimenId(null);
      setSelectedId(null);
      setActiveLandmarkId(null);
      setLabExamMode(false);
      setRevealedLabPinIds(new Set());
      setStudyDockOpen(false);
      const cam = getPresetCamera('reset');
      cameraSeq.current += 1;
      setCameraCommand({ id: cameraSeq.current, ...cam });
    },
    [appMode, handleCloseQuiz, quizStatus],
  );

  const handleOpenLabSpecimen = useCallback((specimenId) => {
    const specimen = getLabSpecimenById(specimenId);
    if (!specimen) return;
    setAppMode('lab');
    setActiveLabSpecimenId(specimen.id);
    setLabExamMode(false);
    setRevealedLabPinIds(new Set());
    setCutState(INITIAL_CUT_STATE);
    setCutPanelOpen(false);
    setStudyDockOpen(false);
    setSelectedId(null);
    setActiveLandmarkId(null);
    setIsolatedId(null);
    setHiddenIds([]);
    setExplodeMode('none');
    setExplodeTargetId(null);
    setExplodeSystem(null);
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...specimen.defaultCamera });
  }, []);

  const handleBackToLabCatalog = useCallback(() => {
    setActiveLabSpecimenId(null);
    setSelectedId(null);
    setActiveLandmarkId(null);
    setLabExamMode(false);
    setRevealedLabPinIds(new Set());
    setStudyDockOpen(false);
  }, []);

  const handleSelectLabPin = useCallback(
    (pin) => {
      if (!pin?.id) return;
      setSelectedId(pin.id);
      setActiveLandmarkId(null);

      const isHiddenInExam = labExamMode && !revealedLabPinIds.has(pin.id);
      if (!isHiddenInExam) {
        setStudyDockOpen(true);
        setStudyDockTab('structure');
      }

      const pos =
        pin.position ?? (Array.isArray(pin.pin2d) ? [pin.pin2d[0], pin.pin2d[1], 0.08] : null);
      if (Array.isArray(pos) && activeLabSpecimen) {
        const [px, py, pz] = pos;
        cameraSeq.current += 1;
        setCameraCommand({
          id: cameraSeq.current,
          target: [px, py, pz],
          position: [px, py + 0.03, pz + 1.05],
        });
      }
    },
    [activeLabSpecimen, labExamMode, revealedLabPinIds],
  );

  const handleToggleLabExamMode = useCallback(() => {
    setLabExamMode((prev) => {
      const next = !prev;
      setRevealedLabPinIds(new Set());
      if (next) {
        setStudyDockOpen(false);
      }
      return next;
    });
  }, []);

  const handleRevealLabPin = useCallback((pinId) => {
    setRevealedLabPinIds((prev) => {
      const next = new Set(prev);
      next.add(pinId);
      return next;
    });
    setSelectedId(pinId);
    setStudyDockOpen(true);
    setStudyDockTab('structure');
  }, []);

  const handleRevealAllLabPins = useCallback(() => {
    if (!activeLabSpecimen) return;
    setRevealedLabPinIds(new Set((activeLabSpecimen.pins ?? []).map((p) => p.id)));
  }, [activeLabSpecimen]);

  const handleHideAllLabPins = useCallback(() => {
    setRevealedLabPinIds(new Set());
    setStudyDockOpen(false);
  }, []);

  const handleOpenLabTutor = useCallback(() => {
    setStudyDockOpen(true);
    setStudyDockTab('tutor');
  }, []);

  const handleResetLabCamera = useCallback(() => {
    if (!activeLabSpecimen) return;
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...activeLabSpecimen.defaultCamera });
  }, [activeLabSpecimen]);

  const isLabCatalogView = appMode === 'lab' && !activeLabSpecimen;

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0d0f13] text-zinc-100">
      {!cleanCaptureMode && (
        <TopBar
          appMode={appMode}
          quizActive={quizStatus === 'active'}
          language={language}
          showLatinSubtitle={showLatinSubtitle}
          catalog={allCatalog}
          layers={layers}
          visibleSystemsCount={visibleSystemsCount}
          opacityMenuOpen={layersPanelOpen}
          showFascia={showFascia}
          availableGlbs={availableGlbs}
          onChangeAppMode={handleChangeAppMode}
          onToggleSystem={handleToggleLayer}
          onIsolateSystem={handleIsolateSystem}
          onToggleOpacityMenu={handleToggleLayersPanel}
          onCloseOpacityMenu={() => setLayersPanelOpen(false)}
          onChangeLayerOpacity={handleChangeLayerOpacity}
          onResetLayers={handleResetLayers}
          onToggleFascia={() => setShowFascia((prev) => !prev)}
          onChangeLanguage={setLanguage}
          onToggleLatinSubtitle={() => setShowLatinSubtitle((prev) => !prev)}
          onSelectStructure={focusOnStructure}
          onOpenInfo={() => setInfoOpen(true)}
        />
      )}

      {noticeText && appMode === 'whole_body' && (
        <div className="pointer-events-none fixed inset-x-0 top-28 z-30 flex justify-center px-4">
          <div className="rounded-xl border border-amber-400/30 bg-zinc-900/96 px-3.5 py-2 text-center text-xs text-amber-200 shadow-2xl">
            {noticeText}
          </div>
        </div>
      )}

      {isLabCatalogView && (
        <LabCatalog
          specimens={LAB_SPECIMENS}
          language={language}
          onOpenSpecimen={handleOpenLabSpecimen}
        />
      )}

      <AnatomyCanvas
        layers={layers}
        activatedSystems={activatedSystems}
        showFascia={showFascia}
        showLandmarks={showLandmarks}
        landmarks={activeLandmarks}
        activeLandmarkId={activeLandmarkId}
        selectedId={selectedId}
        structurePanelOpen={studyDockOpen && studyDockTab === 'structure'}
        isolatedId={isolatedId}
        language={language}
        showLatinSubtitle={showLatinSubtitle}
        availableGlbs={availableGlbs}
        catalogById={catalogById}
        cameraCommand={cameraCommand}
        quizHighlightId={quizHighlightId}
        quizHighlightTone={quizHighlightTone}
        hiddenIds={hiddenIds}
        explodeMode={explodeMode}
        explodeTargetId={explodeTargetId}
        explodeSystem={explodeSystem}
        explodeIntensity={explodeIntensity}
        layerExplodeOffsets={layerExplodeOffsets}
        cutState={cutState}
        activeSectionPiece={activeLabSpecimen}
        hideSectionPinNames={labExamMode}
        revealedSectionPinIds={revealedLabPinIds}
        sectionGridMode={sectionGridMode}
        onSelect={handleCanvasSelect}
        onSelectSectionStructure={handleSelectLabPin}
        onSelectLandmark={handleSelectLandmark}
        onCatalogDiscovered={handleCatalogDiscovered}
      />

      {!cleanCaptureMode && appMode === 'whole_body' && (
        <CameraBar
          studyDockOpen={studyDockOpen}
          currentSystem={currentSystem}
          explodeMode={explodeMode}
          explodeIntensity={explodeIntensity}
          cutActive={cutState.enabled}
          cutPanelOpen={cutPanelOpen}
          onPreset={handleCameraPreset}
          onExplodeSystem={handleExplodeSystem}
          onRestoreExploded={handleRestoreExploded}
          onChangeExplodeIntensity={handleChangeExplodeIntensity}
          onToggleCutPanel={handleToggleCutPanel}
        />
      )}

      {appMode === 'whole_body' && !cleanCaptureMode && (
        <CutPlanePanel
          open={cutPanelOpen}
          cutState={cutState}
          language={language}
          catalogById={catalogById}
          selectedId={selectedId}
          selectedStructure={selectedStructure}
          studyDockOpen={studyDockOpen}
          onChangeAxis={handleChangeCutAxis}
          onChangePosition={handleChangeCutPosition}
          onToggleInvert={handleToggleCutInvert}
          onToggleGuide={handleToggleCutGuide}
          onApplyPreset={handleApplyCutPreset}
          onSelectInternalStructure={handleSelectInternalStructure}
          onDisableCut={handleDisableCut}
          onClose={() => setCutPanelOpen(false)}
        />
      )}

      {activeLabSpecimen && !cleanCaptureMode && (
        <LabViewer
          specimen={activeLabSpecimen}
          language={language}
          selectedId={selectedId}
          examMode={labExamMode}
          revealedPinIds={revealedLabPinIds}
          studyDockOpen={studyDockOpen}
          onBackToCatalog={handleBackToLabCatalog}
          onSelectPin={handleSelectLabPin}
          onToggleExamMode={handleToggleLabExamMode}
          onRevealPin={handleRevealLabPin}
          onRevealAllPins={handleRevealAllLabPins}
          onHideAllPins={handleHideAllLabPins}
          onOpenTutor={handleOpenLabTutor}
          onResetCamera={handleResetLabCamera}
        />
      )}

      {!cleanCaptureMode && !isLabCatalogView && (
        <StudyActions
          studyDockOpen={studyDockOpen}
          quizActive={quizStatus !== 'idle'}
          showQuiz={appMode === 'whole_body'}
          onOpenStudyDock={handleOpenStudyDock}
          onToggleQuiz={handleToggleQuiz}
        />
      )}

      {!isLabCatalogView && !cleanCaptureMode && (
        <StudyDock
          open={studyDockOpen}
          activeTab={studyDockTab}
          selectedTitle={selectedStructure?.names?.[language] ?? ''}
          cameraBar={
            appMode === 'whole_body' ? (
              <CameraBar
                inline
                studyDockOpen={studyDockOpen}
                currentSystem={currentSystem}
                explodeMode={explodeMode}
                explodeIntensity={explodeIntensity}
                cutActive={cutState.enabled}
                cutPanelOpen={cutPanelOpen}
                onPreset={handleCameraPreset}
                onExplodeSystem={handleExplodeSystem}
                onRestoreExploded={handleRestoreExploded}
                onChangeExplodeIntensity={handleChangeExplodeIntensity}
                onToggleCutPanel={handleToggleCutPanel}
              />
            ) : null
          }
          onTabChange={handleStudyDockTabChange}
          onClose={() => setStudyDockOpen(false)}
          structureContent={
            selectedStructure ? (
              <StructureDetailsPanel
              language={language}
              showLatinSubtitle={showLatinSubtitle}
              structure={selectedStructure}
              catalogById={catalogById}
              landmarks={activeLandmarks}
              activeLandmarkId={activeLandmarkId}
              showLandmarks={showLandmarks}
              isIsolated={isolatedId !== null && isolatedId === selectedId}
              blocked={quizStatus === 'active' || quizStatus === 'config'}
              reviewMode={quizStatus === 'review'}
              explodeMode={explodeMode}
              hiddenStructures={hiddenStructures}
              embedded
              onToggleIsolate={handleToggleIsolate}
              onToggleLandmarks={() => setShowLandmarks((prev) => !prev)}
              onSelectLandmark={handleSelectLandmark}
              onClearSelection={
                quizStatus === 'review'
                  ? handleBackToQuizReview
                  : () => handleCanvasSelect(null)
              }
              onSelectRelated={focusOnStructure}
              onHideSelected={handleHideSelected}
              onRestoreHidden={handleRestoreHidden}
              onBackToReview={handleBackToQuizReview}
              onExplodeSelected={handleExplodeSelected}
              onRestoreExploded={handleRestoreExploded}
              onFocusExploded={handleFocusExploded}
              onShowWholeModel={handleShowWholeModel}
              />
            ) : (
              <div className="p-4 text-sm text-zinc-300">
                {activeLabSpecimen && labExamMode
                  ? 'No Modo Prova, clique em "Revelar" no pin selecionado para ver os detalhes.'
                  : translations.pt.studySelectStructureHint}
              </div>
            )
          }
          tutorContent={
            <AiTutorPanel
              key={tutorStructure?.id ?? 'no-selection'}
              language={language}
              structure={tutorStructure}
              open
              embedded
              onClose={() => setStudyDockOpen(false)}
            />
          }
        />
      )}

      {appMode === 'whole_body' && quizStatus !== 'idle' && quizStatus !== 'review' && (
        <QuizPanel
          language={language}
          status={quizStatus}
          minimized={quizMinimized}
          config={quizConfig}
          availableCounts={quizAvailableCounts}
          regionCounts={quizRegionCounts}
          availableCount={quizAvailableCount}
          target={quizTarget}
          score={quizScore}
          round={quizIndex + 1}
          total={quizQueue.length}
          feedback={quizFeedback}
          wrongStructure={quizWrongStructure}
          hintStep={quizHintStep}
          questionPoints={quizQuestionPoints}
          answered={quizAnswered}
          choices={quizChoices}
          correctCount={quizCorrectCount}
          reviewItems={quizReviewItems}
          hasProgress={quizHasProgress}
          onSetSystem={handleSetQuizSystem}
          onSetRegion={handleSetQuizRegion}
          onSetQuestionCount={handleSetQuizQuestionCount}
          onSetMode={handleSetQuizMode}
          onStart={() => handleStartQuiz(quizConfig)}
          onHint={handleQuizHint}
          onChoice={handleQuizChoice}
          onSkip={handleSkipQuizQuestion}
          onNext={handleNextQuizQuestion}
          onRestart={() => handleStartQuiz(quizConfig)}
          onClose={handleCloseQuiz}
          onMinimize={() => setQuizMinimized(true)}
          onExpand={() => setQuizMinimized(false)}
          onReview={handleReviewStructure}
        />
      )}

      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />
    </main>
  );
}

export default App;
