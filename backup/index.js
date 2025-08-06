/**
 * Modal Test Page entry
 * Mounts a minimal React app with ModalProvider and buttons to open key modals.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';

// NOTE: Do NOT use absolute "/js" or "/css" imports here. Webpack resolves from src with aliases.
// Bring in base styles via alias paths so devServer can bundle them.
import '@common-css/base/00200-all-base.css';
import '@common-css/components/00200-all-modal-styles.css';
import '@common-css/components/00200-all-button-styles.css';

// Modal system
import { ModalProvider } from '@components/modal/context/00170-ModalProvider.js';
import { useModal } from '@components/modal/hooks/00170-useModal.js';

// Known discipline/page prefixes for grouping/filtering. Extend as needed.
const KNOWN_DISCIPLINES = [
  'Administration','Board','Commercial','Construction','Contracts','Design','Developer','Document',
  'Electrical','Engineering','Environmental','Finance','Governance','Health','HSE','Human','IT',
  'Inspections','Landscaping','Legal','Logistics','Mechanical','Mining','Operations','Partners',
  'Procurement','Project','Projects','Public','Quality','Quantity','Safety','Scheduling','Security',
  'Sales','Strategy','Subcontracts','Technology','Training','Estimating','Notary','Other','User'
];

// Derive disciplines from registry keys. Falls back to KNOWN_DISCIPLINES when empty/missing.
import sectorConfig from '@common/js/ui/00200-ui-display-settings.js';

const deriveDisciplinesFromRegistry = () => {
  try {
    const reg = window?.__GENERATED_MODAL_REGISTRY__ || {};
    const keys = Object.keys(reg);
    if (!keys.length) return [];

    // Create a map based on sectorConfig order
    const orderedDisciplines = Object.values(sectorConfig).map(s => s.id);
    const disciplineMap = new Map(orderedDisciplines.map(d => [d, new Set()]));

    keys.forEach(k => {
      // Match keys against sector config IDs (e.g. 'construction', 'engineering')
      const baseDiscipline = orderedDisciplines.find(d =>
        k.startsWith(d) || k.toLowerCase().includes(d.toLowerCase())
      );
      
      if (!baseDiscipline) return;

      // Extract sub-page title after base discipline
      const subKey = k.slice(baseDiscipline.length).replace(/Modal$/i, '');
      const subParts = subKey.split(/(?=[A-Z][a-z])/).filter(Boolean);
      const subTitle = subParts.length > 0
        ? subParts.join(' ')
        : null;

      if (subTitle) {
        disciplineMap.get(baseDiscipline).add(subTitle);
      }
    });

    // Flatten into array following accordion order with sub-pages
    const disciplines = [];
    orderedDisciplines.forEach(main => {
      if (!disciplineMap.has(main)) return;
      const subs = Array.from(disciplineMap.get(main));
      if (subs.length > 0) {
        disciplines.push(main);
        subs.forEach(sub => disciplines.push(`${main}_${sub}`));
      }
    });

    return disciplines;
    const unique = Array.from(new Set(prefixes));
    return unique.sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
};

// Utility to read query params for discipline/modal
const getParams = () => {
  const query = window.location.hash.split('?')[1] || '';
  const params = new URLSearchParams(query);
  return {
    discipline: params.get('discipline') || 'Unknown',
    modal: params.get('modal') || '',
  };
};

// helper to read/update hash params without full navigation
const setHashParam = (key, value) => {
  const [base, queryStr] = (window.location.hash || '').split('?');
  const params = new URLSearchParams(queryStr || '');
  if (value) {
    params.set(key, value);
  } else {
    params.delete(key);
  }
  const newHash = params.toString() ? `${base}?${params.toString()}` : base;
  if (newHash !== window.location.hash) window.location.hash = newHash;
};

const useConsole = () => {
  const prefix = '[Modal Test Harness]';
  return {
    log: (...args) => console.log(prefix, ...args),
    info: (...args) => console.info(prefix, ...args),
    warn: (...args) => console.warn(prefix, ...args),
    error: (...args) => console.error(prefix, ...args),
    debug: (...args) => console.debug(prefix, ...args),
  };
};

const normalizeKey = (key, discipline) => {
  if (!key) return '';
  // Allow either bare keys (e.g., UpsertUrlModal) or discipline-prefixed keys (SafetyUpsertUrlModal)
  // If discipline provided and key doesn't start with it, try prefixing
  if (discipline && !new RegExp(`^${discipline}`, 'i').test(key)) {
    return `${discipline}${key}`;
  }
  return key;
};

/**
 * In-app selector that lists available modals and opens on selection.
 * Falls back to manual input and a few quick buttons for convenience.
 */
const TestButtons = () => {
  const { openModal } = useModal();
  const { discipline } = getParams();
  const log = useConsole();

  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef(null);
  const [availableModals, setAvailableModals] = useState([]);
  const [selectedKey, setSelectedKey] = useState('');

  // Dynamic disciplines derived from registry with fallback to KNOWN_DISCIPLINES
  const [disciplines, setDisciplines] = useState([]);
  const [registryMissing, setRegistryMissing] = useState(false);
  const accordionPages = useMemo(() => getAccordionOrderedPages(), []);

  // Avoid including "log" in memo dependencies since it's a stable closure factory
  // Local page selection initialized from URL; provide a safe fallback variable
  const [selectedDiscipline, setSelectedDiscipline] = useState(
    discipline && discipline !== 'Unknown' ? discipline : ''
  );
  const safeDiscipline = selectedDiscipline || '';

  const commonProps = useMemo(() => ({
    triggerPage: safeDiscipline || 'modal-test',
    project_id: 'test-project-id',
    sessionId: 'test-session-id',
    onSubmissionSuccess: (result) => log.info('onSubmissionSuccess', result),
    onClose: () => log.info('onClose invoked'),
    config: {
      chatbot_id: 'test-chatbot-id',
      chatbot_endpoint: 'http://localhost:3001/api/chatbot',
    },
  }), [safeDiscipline]);

  // Load disciplines from registry once on mount; guard state updates
  useEffect(() => {
    // We always drive visible page list from accordion ordering for titles/order.
    // But we check the registry presence to toggle the banner.
    try {
      const present = !!(window && window.__GENERATED_MODAL_REGISTRY__ && Object.keys(window.__GENERATED_MODAL_REGISTRY__).length);
      setRegistryMissing(!present);
    } catch {
      setRegistryMissing(true);
    }
    // Set disciplines to ordered accordion list of value tokens
    const orderedTokens = accordionPages.map(p => p.value);
    setDisciplines(orderedTokens);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tryOpen = (keyRaw, extra = {}) => {
    const key = normalizeKey(keyRaw, safeDiscipline);
    log.debug('Attempting to open modal:', { keyRaw, normalized: key, discipline: safeDiscipline, props: { ...commonProps, ...extra } });
    try {
      openModal(key, { ...commonProps, ...extra });
      log.info('openModal invoked for', key);
    } catch (e) {
      log.error('openModal threw error for', key, e);
    }
  };

  const openFromInput = () => {
    const key = (inputRef.current?.value || inputVal || '').trim();
    if (!key) {
      log.warn('No modal key entered');
      return;
    }
    tryOpen(key);
  };

  // Pull list from generated registry exposed via ModalProvider context singleton
  useEffect(() => {
    // The registry is attached to window by our generated loader in development.
    const reg = window?.__GENERATED_MODAL_REGISTRY__ || {};
    const allKeys = Object.keys(reg).sort();

    // Filter by discipline prefix if provided (e.g., "Contracts", "Safety")
    const filtered = safeDiscipline
      ? allKeys.filter(k => new RegExp(`^${safeDiscipline}`, 'i').test(k) || !/^[A-Za-z]+/.test(k))
      : allKeys;

    // Also include bare keys (like UpsertUrlModal) once
    const bare = Array.from(new Set(filtered.map(k => k.replace(/^[A-Za-z]+/, ''))))
      .filter(k => k && /Modal$/.test(k));

    // Preferred display list: bare keys if present, else full keys
    const list = bare.length ? Array.from(new Set(bare)) : filtered;

    // Only update state if derived list actually changed to prevent render loops
    const nextListKey = list.join('|');
    const currListKey = availableModals.join('|');
    if (nextListKey !== currListKey) {
      setAvailableModals(list);
    }

    // Only update selected key if it is unset or no longer present
    if (!selectedKey || !list.includes(selectedKey)) {
      const next = list[0] || '';
      if (next !== selectedKey) {
        setSelectedKey(next);
      }
    }

    log.info('Discovered modals from registry', { total: allKeys.length, filtered: list.length, discipline: safeDiscipline });
  }, [safeDiscipline, availableModals, selectedKey, log]);

  const openSelected = () => {
    if (!selectedKey) return;
    tryOpen(selectedKey);
  };

  // Keep selectedDiscipline in sync with URL changes (if user navigates)
  useEffect(() => {
    const { discipline: d } = getParams();
    const next = d && d !== 'Unknown' ? d : '';
    if (next !== selectedDiscipline) setSelectedDiscipline(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    log.info('Mounted TestButtons with discipline:', safeDiscipline);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // log on mount once

  return (
    <div className="card">
      <h2>Open Modals (In‑App Selector)</h2>
      <p className="meta">
        Select a Page first, then choose a modal to open.
      </p>

      {/* Info banner when registry is missing; manual input/quick buttons still work */}
      {registryMissing ? (
        <div className="alert warning" style={{ marginBottom: '8px' }}>
          Registry not detected. Page list is using a fallback. Manual key input and quick buttons still work.
        </div>
      ) : null}

      {/* Page/Discipline selector within the harness (dynamic) */}
      <div className="btn-row" style={{ alignItems: 'center', gap: '8px', display: 'flex', marginBottom: '8px' }}>
        <label htmlFor="page-select" className="small">Page:</label>
        <select
          id="page-select"
          value={selectedDiscipline}
          onChange={(e) => {
            const val = e.target.value || '';
            setSelectedDiscipline(val);
            setHashParam('discipline', val || null);
          }}
          style={{ minWidth: '220px', padding: '6px' }}
        >
          <option value="">All</option>
          {disciplines.map(d => {
            const isSub = d.includes('_');
            const [mainId, ...subParts] = d.split('_');
            const mainConfig = sectorConfig[mainId] || { title: mainId };
            const displayMain = mainConfig.title;
            const displaySub = subParts.join(' ');

            return (
              <option
                key={d}
                value={d}
                style={{
                  fontWeight: isSub ? 'normal' : '600',
                  paddingLeft: isSub ? '25px' : '8px',
                  fontStyle: isSub ? 'italic' : 'normal',
                  color: isSub ? '#666' : mainConfig.color
                }}
              >
                {isSub ? `↳ ${displaySub}` : displayMain}
              </option>
            );
          })}
        </select>
      </div>


      <div className="btn-row" style={{ alignItems: 'center', gap: '8px', display: 'flex', marginBottom: '8px' }}>
        <label htmlFor="modal-select" className="small">Modal:</label>
        <select
          id="modal-select"
          value={selectedKey}
          onChange={(e) => setSelectedKey(e.target.value)}
          style={{ minWidth: '260px', padding: '6px' }}
        >
          {availableModals.map(k => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
        <button className="btn-test" onClick={openSelected} disabled={!selectedKey}>Open Selected</button>
      </div>

      <div className="btn-row" style={{ marginBottom: '12px', gap: '8px', display: 'flex' }}>
        <input
          id="modal-key-input"
          ref={inputRef}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Or type a key e.g. UpsertUrlModal or SafetyUpsertUrlModal"
          style={{ padding: '8px', flex: '1' }}
        />
        <button className="btn-test" onClick={openFromInput}>Open by key</button>
      </div>

      <div className="btn-row" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button className="btn-test" onClick={() => tryOpen('UpsertUrlModal')}>UpsertUrlModal</button>
        <button className="btn-test secondary" onClick={() => tryOpen('UpsertPdfModal')}>UpsertPdfModal</button>
        <button className="btn-test warning" onClick={() => tryOpen('MinutesCompileModal', { modalTitle: 'Minutes Compilation' })}>MinutesCompileModal</button>
        <button className="btn-test info" onClick={() => tryOpen('CorrespondenceReplyModal', { modalTitle: 'Correspondence Reply' })}>CorrespondenceReplyModal</button>
      </div>
    </div>
  );
};

const AutoOpenOnParam = () => {
  const { openModal } = useModal();
  const { discipline, modal } = getParams();
  const log = useConsole();
  const didAutoOpen = useRef(false);

  useEffect(() => {
    if (didAutoOpen.current) return;
    if (!modal) return;

    didAutoOpen.current = true;

    const key = normalizeKey(modal, discipline);
    log.info('Auto-opening from query param', { modal, normalized: key, discipline });
    try {
      openModal(key, {
        triggerPage: discipline || 'modal-test',
        project_id: 'test-project-id',
        sessionId: 'test-session-id',
        onSubmissionSuccess: (res) => log.info('auto-open onSubmissionSuccess', res),
        onClose: () => log.info('auto-open onClose'),
      });

      // Optional: strip modal param from hash so navigating or re-rendering won't retrigger
      try {
        const [base, queryStr] = (window.location.hash || '').split('?');
        if (queryStr) {
          const params = new URLSearchParams(queryStr);
          params.delete('modal');
          const newHash = params.toString() ? `${base}?${params.toString()}` : base;
          if (newHash !== window.location.hash) {
            window.location.hash = newHash;
          }
        }
      } catch (e) {
        log.warn('Failed to sanitize hash after auto-open', e);
      }
    } catch (e) {
      log.error('Auto-open failed', e);
    }
  // run exactly once on mount
  }, []);

  return null;
};

const ModalTestApp = () => {
  const log = useConsole();
  useEffect(() => {
    log.info('ModalTestApp mounted. Params:', getParams());
  }, []); // run once on mount

  return (
    <ModalProvider>
      <div className="container">
        <div className="card">
          <h1>Modal Test Harness</h1>
          <p className="meta">
            Select a Page first using the dropdown below. The modal list will filter accordingly.
            Backward compatible: if ?modal=... is present, it will auto-open once.
          </p>
        </div>
        <TestButtons />
        <AutoOpenOnParam />
      </div>
    </ModalProvider>
  );
};

export default ModalTestApp;