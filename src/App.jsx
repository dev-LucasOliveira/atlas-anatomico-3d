import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnatomyCanvas } from './components/three/AnatomyCanvas';
import { CameraBar } from './components/ui/CameraBar';
import { InfoModal } from './components/ui/InfoModal';
import { LayersPanel } from './components/ui/LayersPanel';
import { StructureDetailsPanel } from './components/ui/StructureDetailsPanel';
import { TopBar } from './components/ui/TopBar';
import { getLandmarksForStructure } from './data/boneLandmarks';
import { SYSTEM_GLB_PATHS, useAvailableGlbSystems } from './hooks/useAvailableGlbSystems';
import { translations } from './i18n/translations';
import { getPresetCamera, getStructureCamera } from './utils/camera';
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
  const [layersOpen, setLayersOpen] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth >= 1024 : true),
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const [showFascia, setShowFascia] = useState(false);
  const [glbCatalogMap, setGlbCatalogMap] = useState({});
  const [noticeText, setNoticeText] = useState(null);

  const cameraSeq = useRef(0);
  const [cameraCommand, setCameraCommand] = useState(null);

  const availableGlbs = useAvailableGlbSystems();
  const anyGlbLoaded = Object.values(availableGlbs).some(Boolean);

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : language;
  }, [language]);

  useEffect(() => {
    if (!noticeText) return;
    const timer = setTimeout(() => setNoticeText(null), 4500);
    return () => clearTimeout(timer);
  }, [noticeText]);

  const activateSystemsFromLayers = useCallback((nextLayers) => {
    setActivatedSystems((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const sys of Object.keys(nextLayers)) {
        if (nextLayers[sys].visible && !next[sys]) {
          next[sys] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const handleCatalogDiscovered = useCallback((system, structures) => {
    setGlbCatalogMap((prev) => ({ ...prev, [system]: structures }));
  }, []);

  const { activeCatalog, catalogById } = useMemo(() => {
    const merged = Object.values(glbCatalogMap).flat();
    const byId = Object.fromEntries(merged.map((item) => [item.id, item]));
    return { activeCatalog: merged, catalogById: byId };
  }, [glbCatalogMap]);

  const selectedStructure = selectedId ? (catalogById[selectedId] ?? null) : null;
  const activeLandmarks = useMemo(
    () => getLandmarksForStructure(selectedStructure),
    [selectedStructure],
  );

  const handleSelectSection = useCallback(
    (sectionId) => {
      const nextLayers = SECTION_PRESETS[sectionId];
      setActiveSection(sectionId);
      setLayers(nextLayers);
      activateSystemsFromLayers(nextLayers);
      setSelectedId(null);
      setActiveLandmarkId(null);
      setIsolatedId(null);

      const requiredSys = SECTION_REQUIRED_SYSTEM[sectionId];
      if (anyGlbLoaded && requiredSys && !availableGlbs[requiredSys]) {
        const fileName = SYSTEM_GLB_PATHS[requiredSys].split('/').pop();
        setNoticeText(translations[language].missingSectionHint(fileName));
      } else {
        setNoticeText(null);
      }
    },
    [activateSystemsFromLayers, anyGlbLoaded, availableGlbs, language],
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
    setLayers((prev) => ({
      ...prev,
      [structure.system]: { ...prev[structure.system], visible: true },
    }));
    setSelectedId(structure.id);
    setActiveLandmarkId(null);
    setIsolatedId((prev) => (prev ? structure.id : null));
    const cam = getStructureCamera(structure);
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...cam });
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setLayersOpen(false);
    }
  }, []);

  const handleCanvasSelect = useCallback((id) => {
    setSelectedId(id);
    setActiveLandmarkId(null);
    setIsolatedId((prev) => (prev && id ? id : null));
  }, []);

  const handleSelectLandmark = useCallback((landmark) => {
    setShowLandmarks(true);
    setActiveLandmarkId((prev) => (prev === landmark.id ? null : landmark.id));
    const [lx, ly, lz] = landmark.position;
    let camPos;
    if (landmark.dir) {
      const [dx, dy, dz] = landmark.dir;
      const dist = landmark.camDist ?? 0.22;
      const len = Math.hypot(dx, dy + 0.16, dz) || 1;
      camPos = [
        lx + ((dx / len) * dist),
        ly + (((dy + 0.16) / len) * dist),
        lz + ((dz / len) * dist),
      ];
    } else {
      camPos = [lx + (lx >= 0 ? 0.14 : -0.14), ly + 0.05, lz + 0.28];
    }
    cameraSeq.current += 1;
    setCameraCommand({
      id: cameraSeq.current,
      target: [lx, ly, lz],
      position: camPos,
    });
  }, []);

  const handleToggleLayer = useCallback((system) => {
    setActiveSection(null);
    setActivatedSystems((prev) => (prev[system] ? prev : { ...prev, [system]: true }));
    setLayers((prev) => ({
      ...prev,
      [system]: { ...prev[system], visible: !prev[system].visible },
    }));
  }, []);

  const handleChangeOpacity = useCallback((system, opacity) => {
    setLayers((prev) => ({
      ...prev,
      [system]: { ...prev[system], opacity },
    }));
  }, []);

  const handleResetLayers = useCallback(() => {
    setActiveSection('bones');
    setLayers(SECTION_PRESETS.bones);
    setIsolatedId(null);
    setSelectedId(null);
    setActiveLandmarkId(null);
  }, []);

  const handleCameraPreset = useCallback((preset) => {
    const cam = getPresetCamera(preset);
    cameraSeq.current += 1;
    setCameraCommand({ id: cameraSeq.current, ...cam });
    if (preset === 'reset') {
      setSelectedId(null);
      setActiveLandmarkId(null);
      setIsolatedId(null);
    }
  }, []);

  const handleToggleIsolate = useCallback(() => {
    if (!selectedId) return;
    setIsolatedId((prev) => (prev === selectedId ? null : selectedId));
  }, [selectedId]);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0d0f13] text-zinc-100">
      <TopBar
        language={language}
        showLatinSubtitle={showLatinSubtitle}
        catalog={activeCatalog}
        activeSection={activeSection}
        availableGlbs={availableGlbs}
        layersOpen={layersOpen}
        onSelectSection={handleSelectSection}
        onChangeLanguage={setLanguage}
        onToggleLatinSubtitle={() => setShowLatinSubtitle((prev) => !prev)}
        onSelectStructure={focusOnStructure}
        onToggleLayers={() => setLayersOpen((prev) => !prev)}
        onOpenInfo={() => setInfoOpen(true)}
      />

      {noticeText && (
        <div className="pointer-events-none fixed inset-x-0 top-36 z-30 flex justify-center px-4 sm:top-28">
          <div className="rounded-xl border border-amber-400/30 bg-zinc-900/96 px-3.5 py-2 text-center text-xs text-amber-200 shadow-2xl">
            {noticeText}
          </div>
        </div>
      )}

      <AnatomyCanvas
        layers={layers}
        activatedSystems={activatedSystems}
        showFascia={showFascia}
        showLandmarks={showLandmarks}
        landmarks={activeLandmarks}
        activeLandmarkId={activeLandmarkId}
        selectedId={selectedId}
        isolatedId={isolatedId}
        language={language}
        showLatinSubtitle={showLatinSubtitle}
        availableGlbs={availableGlbs}
        catalogById={catalogById}
        cameraCommand={cameraCommand}
        onSelect={handleCanvasSelect}
        onSelectLandmark={handleSelectLandmark}
        onCatalogDiscovered={handleCatalogDiscovered}
      />

      <LayersPanel
        language={language}
        layers={layers}
        activatedSystems={activatedSystems}
        catalog={activeCatalog}
        availableGlbs={availableGlbs}
        showFascia={showFascia}
        open={layersOpen}
        onClose={() => setLayersOpen(false)}
        onToggleFascia={() => setShowFascia((prev) => !prev)}
        onToggleLayer={handleToggleLayer}
        onChangeOpacity={handleChangeOpacity}
        onResetLayers={handleResetLayers}
      />

      <StructureDetailsPanel
        language={language}
        showLatinSubtitle={showLatinSubtitle}
        structure={selectedStructure}
        catalogById={catalogById}
        landmarks={activeLandmarks}
        activeLandmarkId={activeLandmarkId}
        showLandmarks={showLandmarks}
        isIsolated={isolatedId !== null && isolatedId === selectedId}
        onToggleIsolate={handleToggleIsolate}
        onToggleLandmarks={() => setShowLandmarks((prev) => !prev)}
        onSelectLandmark={handleSelectLandmark}
        onClearSelection={() => handleCanvasSelect(null)}
        onSelectRelated={focusOnStructure}
      />

      <CameraBar
        language={language}
        hasSelection={selectedStructure !== null}
        onPreset={handleCameraPreset}
      />

      <InfoModal open={infoOpen} language={language} onClose={() => setInfoOpen(false)} />
    </main>
  );
}

export default App;
