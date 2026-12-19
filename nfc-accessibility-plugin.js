/**
 * NFC Accessibility Multimedia Remote Mirror & Control Plugin
 * Digital Museum - Colección Científica EPN
 * Actúa como módulo independiente (window.NfcPlugin).
 * Soporta Web Serial API a 115200 baudios y WCAG 2.1 (A11y).
 */

(function () {
  'use strict';

  // Configuración del Plugin
  const CONFIG = {
    baudRate: 115200,
    heartbeatInterval: 2000, // CMD:HELLO cada 2 s mientras haya conexión
    maxVolume: 21,
    minVolume: 0
  };

  // Base de datos local de respaldo (Fallback si falla fetch('datos_obras.json'))
  const DATABASE_FALLBACK = {
    "ammonite": {
      "id": "ammonite",
      "uid": "044BFA197F6180",
      "nombre": "Spiral Ammonite",
      "scientificName": "Nautilus macrocephalus",
      "descripcion": "Esta vista frontal del espécimen revela el crecimiento logarítmico de la cámara. Las suturas visibles son indicativas de un individuo adulto en el periodo Cretácico Superior.",
      "origen": "Cordillera Real",
      "antiguedad": "120M Años",
      "duracion": 90,
      "imagen": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23ffd700' stroke-width='3'><path d='M50 50 A 5 5 0 0 1 55 50 A 10 10 0 0 1 45 60 A 20 20 0 0 1 30 40 A 30 30 0 0 1 70 30 A 40 40 0 0 1 80 75 A 45 45 0 0 1 20 80' stroke-linecap='round'/></svg>",
      "cues": [
        { "ms": 1500, "dur": 200, "tipo": "alerta_suave" },
        { "ms": 28000, "dur": 300, "tipo": "pulso_relieve" },
        { "ms": 70000, "dur": 400, "tipo": "doble_pulso" }
      ],
      "transcript": {
        "narrativo": [
          { "inicioSeg": 0, "texto": "Bienvenidos a la exhibición del ammonite espiral prehistórico." },
          { "inicioSeg": 12, "texto": "Este fósil de Nautilus macrocephalus procede de las formaciones de la Cordillera Real." },
          { "inicioSeg": 28, "texto": "Observa el patrón logarítmico de su concha fósil perfectamente conservada." },
          { "inicioSeg": 50, "texto": "Las suturas visibles indican un individuo maduro que surcó los mares del periodo Cretácico." },
          { "inicioSeg": 72, "texto": "Su compleja arquitectura interna regulaba la flotabilidad hidrostática en aguas profundas." }
        ],
        "descriptivo": [
          { "inicioSeg": 0, "texto": "Fósil en forma de espiral plana con un diámetro aproximado de quince centímetros." },
          { "inicioSeg": 15, "texto": "Su superficie externa presenta costillas transversales regulares en relieve perceptible al tacto." },
          { "inicioSeg": 38, "texto": "El centro de la espiral exhibe cámaras concéntricas tabicadas de notable nitidez." },
          { "inicioSeg": 65, "texto": "La textura mineralizada es fría y pétrea, con sutiles tonalidades ocres y grisáceas." }
        ]
      }
    },
    "trilobite": {
      "id": "trilobite",
      "uid": "04D0241B7F6180",
      "nombre": "Trilobite Fossil",
      "scientificName": "Elrathia kingii",
      "descripcion": "Este trilobite del periodo Cámbrico presenta un exoesqueleto perfectamente segmentado. Su morfología revela adaptaciones avanzadas para la vida bentónica marina en aguas poco profundas de los océanos ancestrales.",
      "origen": "Desierto de Atacama",
      "antiguedad": "500M Años",
      "duracion": 85,
      "imagen": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23ffd700' stroke-width='3'><ellipse cx='50' cy='50' rx='25' ry='38'/><line x1='50' y1='15' x2='50' y2='85'/><path d='M25 35 Q 50 40 75 35 M25 50 Q 50 55 75 50 M25 65 Q 50 70 75 65'/></svg>",
      "cues": [
        { "ms": 1000, "dur": 250, "tipo": "alerta_suave" },
        { "ms": 32000, "dur": 350, "tipo": "segmento_tactil" }
      ],
      "transcript": {
        "narrativo": [
          { "inicioSeg": 0, "texto": "Descubre el mundo primigenio a través de este trilobite cámbrico." },
          { "inicioSeg": 14, "texto": "Clasificado como Elrathia kingii, este artrópodo marino dominó los fondos oceánicos." },
          { "inicioSeg": 32, "texto": "Sus segmentos articulados le permitían enrollarse como defensa ante depredadores." },
          { "inicioSeg": 55, "texto": "Este espécimen fosilizado conserva la integridad de su escudo cefálico y pigidio." },
          { "inicioSeg": 70, "texto": "Una joya paleontológica de más de quinientos millones de años de antigüedad." }
        ],
        "descriptivo": [
          { "inicioSeg": 0, "texto": "Cuerpo ovalado y dividido longitudinalmente en tres lóbulos simétricos bien marcados." },
          { "inicioSeg": 16, "texto": "La cabeza o céfalo tiene forma de medialuna con surcos oculares diminutos en relieve." },
          { "inicioSeg": 40, "texto": "El tórax consta de múltiples segmentos transversales móviles que concluyen en el escudo caudal." },
          { "inicioSeg": 62, "texto": "Tacto liso y regular, impregnado en una matriz rocosa sedimentaria de grano fino." }
        ]
      }
    },
    "tupuxuara": {
      "id": "tupuxuara",
      "uid": "04A4391D7F6180",
      "nombre": "Tupuxuara Skull",
      "scientificName": "Tupuxuara leonardii",
      "descripcion": "El cráneo preservado destaca por su enorme cresta sagital ósea, la cual cumplía funciones cruciales de termorregulación aerodinámica y exhibición de cortejo durante el periodo Cretácico Inferior.",
      "origen": "Cuenca del Araripe",
      "antiguedad": "112M Años",
      "duracion": 95,
      "imagen": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23ffd700' stroke-width='3'><path d='M20 70 L85 60 L60 30 L30 20 Z' stroke-linejoin='round'/><circle cx='45' cy='52' r='4' fill='%23ffd700'/></svg>",
      "cues": [
        { "ms": 2000, "dur": 200, "tipo": "alerta_suave" },
        { "ms": 40000, "dur": 400, "tipo": "cresta_vibracion" }
      ],
      "transcript": {
        "narrativo": [
          { "inicioSeg": 0, "texto": "Frente a ti se encuentra el cráneo del pterosaurio Tupuxuara leonardii." },
          { "inicioSeg": 15, "texto": "Recuperado en la cuenca del Araripe, habitó las costas en el Cretácico Inferior." },
          { "inicioSeg": 35, "texto": "Su asombrosa cresta no solo atraía a potenciales parejas, sino que estabilizaba su planeo." },
          { "inicioSeg": 60, "texto": "Carecía de dientes, alimentándose probablemente de frutos y peces en bahías tranquilas." },
          { "inicioSeg": 78, "texto": "Un testimonio extraordinario de la evolución de los reptiles voladores." }
        ],
        "descriptivo": [
          { "inicioSeg": 0, "texto": "Cráneo alargado que culmina en un pico afilado y desdentado de contornos suaves." },
          { "inicioSeg": 18, "texto": "Sobre la parte superior se proyecta una cresta laminar triangular de gran envergadura." },
          { "inicioSeg": 42, "texto": "La cuenca ocular y las fosas nasales presentan bordes óseos profundos y definidos." },
          { "inicioSeg": 68, "texto": "La textura fósil es ligera pero firme, típica del hueso hueco neumático de pterosaurio." }
        ]
      }
    },
    "megatherium": {
      "id": "megatherium",
      "uid": "04F6DA1A7F6180",
      "nombre": "Megatherium Claw",
      "scientificName": "Megatherium americanum",
      "descripcion": "Esta garra fosilizada de perezoso gigante terrestre del Pleistoceno destaca por su gran tamaño y curvatura. Adaptada para excavar raíces y defenderse de depredadores en los valles andinos.",
      "origen": "Valle de los Chillos",
      "antiguedad": "15,000 Años",
      "duracion": 100,
      "imagen": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23ffd700' stroke-width='3'><path d='M70 20 C60 40 40 70 20 85 C40 80 75 70 85 40 Z' stroke-linejoin='round'/></svg>",
      "cues": [
        { "ms": 1500, "dur": 300, "tipo": "alerta_suave" },
        { "ms": 45000, "dur": 500, "tipo": "impacto_garra" }
      ],
      "transcript": {
        "narrativo": [
          { "inicioSeg": 0, "texto": "Esta imponente garra perteneció al Megatherium americanum, perezoso gigante del Pleistoceno." },
          { "inicioSeg": 16, "texto": "Hallada en el Valle de los Chillos, esta especie convivió con los primeros humanos andinos." },
          { "inicioSeg": 36, "texto": "Podía alcanzar seis metros de altura al erguirse sobre sus extremidades posteriores." },
          { "inicioSeg": 60, "texto": "Sus poderosas garras curvadas desgarraban ramas gruesas y excavaban madrigueras." },
          { "inicioSeg": 82, "texto": "Un coloso herbívoro que dominó la megafauna de América del Sur." }
        ],
        "descriptivo": [
          { "inicioSeg": 0, "texto": "Estructura ungueal curvada en arco pronunciado con una longitud de casi treinta centímetros." },
          { "inicioSeg": 20, "texto": "La base es ensanchada y robusta, con cavidades articulares profundas para tendones fuertes." },
          { "inicioSeg": 48, "texto": "Hacia el extremo se estrecha formando una punta roma y pesada de gran densidad." },
          { "inicioSeg": 72, "texto": "Acabado rugoso y poroso en la base, pasando a estrías longitudinales hacia la punta." }
        ]
      }
    },
    "obsidian": {
      "id": "obsidian",
      "uid": "04CAB01B7F6181",
      "nombre": "Obsidian Core",
      "scientificName": "Obsidiana vítrea",
      "descripcion": "Núcleo volcánico vítreo de alta pureza. La fractura concoidea de este espécimen facilitó la elaboración de herramientas y armas cortantes por parte de las sociedades prehispánicas en la sierra norte ecuatoriana.",
      "origen": "Sierra de Quiscatola",
      "antiguedad": "8,000 Años",
      "duracion": 75,
      "imagen": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23ffd700' stroke-width='3'><polygon points='50,15 80,45 65,85 35,85 20,45'/><line x1='50' y1='15' x2='65' y2='85'/><line x1='20' y1='45' x2='65' y2='85'/></svg>",
      "cues": [
        { "ms": 1000, "dur": 200, "tipo": "alerta_suave" },
        { "ms": 30000, "dur": 300, "tipo": "filo_tactil" }
      ],
      "transcript": {
        "narrativo": [
          { "inicioSeg": 0, "texto": "Contempla este núcleo prismático de obsidiana procedente de la Sierra de Quiscatola." },
          { "inicioSeg": 14, "texto": "Formado por el enfriamiento ultra rápido de lava rica en sílice volcánica." },
          { "inicioSeg": 30, "texto": "Las culturas prehispánicas extraían de él navajas y puntas con filos a nivel molecular." },
          { "inicioSeg": 50, "texto": "Este objeto fue tanto herramienta fundamental como valioso bien de intercambio ritual." },
          { "inicioSeg": 65, "texto": "Evidencia de la maestría tecnológica lítica de los antiguos pueblos andinos." }
        ],
        "descriptivo": [
          { "inicioSeg": 0, "texto": "Bloque poliédrico de vidrio volcánico negro profundo con reflejos brillantes y vítreos." },
          { "inicioSeg": 18, "texto": "Presenta múltiples facetas longitudinales producto de la extracción percutida de láminas." },
          { "inicioSeg": 42, "texto": "Los bordes son afilados con fracturas curvas en concha de tacto sumamente liso." },
          { "inicioSeg": 60, "texto": "Superficie vítrea fría y reflectante, de densidad notable y brillo oscuro uniforme." }
        ]
      }
    }
  };

  // Estado del Espejo Remoto
  let state = {
    isConnected: false,
    currentObra: null,
    playbackState: 'STOP', // 'PLAY' | 'PAUSE' | 'STOP'
    currentMode: 'narrativo', // 'narrativo' | 'descriptivo'
    volume: 15, // 0 - 21
    lastNonZeroVolume: 15,
    currentTime: 0,
    duration: 0,
    lastPosTimestamp: 0,
    ttsManualEnabled: false,
    database: {}
  };

  // Streams y timers
  let serialPort = null;
  let serialReader = null;
  let serialWriter = null;
  let heartbeatTimer = null;
  let interpolationTimer = null;
  let hapticHideTimer = null;
  let toastHideTimer = null;
  let volThrottleTimer = null;
  let lastSentVol = null;
  let pendingJumpAnnouncement = false;
  let lastFocusedBeforeModal = null;
  let activeCueIndex = -1;

  // Cache de nodos DOM
  let DOM = {
    root: null,
    srAlert: null,
    connectionModeBadge: null,
    connectionModeText: null,
    headerUsbBtn: null,
    headerHelpBtn: null,
    serialWarnPill: null,
    hapticIndicator: null,
    toastAlert: null,
    toastText: null,
    toastClose: null,
    // Reproductor
    zoneTitle: null,
    playBtn: null,
    playIcon: null,
    prevBtn: null,
    nextBtn: null,
    statusText: null,
    subtitleText: null,
    currentTimeText: null,
    durationTimeText: null,
    progressBar: null,
    progressFill: null,
    volSlider: null,
    volNumeric: null,
    muteBtn: null,
    muteIcon: null,
    modeNarrBtn: null,
    modeDescBtn: null,
    transcriptBox: null,
    ttsCheckbox: null,
    // Modal Ayuda
    helpModal: null,
    helpCloseBtn: null,
    // Ficha técnica
    specimenTitle: null,
    specimenScientific: null,
    specimenImg: null,
    descriptionBox: null,
    originVal: null,
    ageVal: null,
    tagIdVal: null
  };

  /**
   * Simulador Mock de Hardware ESP32 para pruebas sin controlador físico
   */
  const MockHardware = {
    activeObra: null,
    pos: 0,
    dur: 90,
    state: 'STOP',
    mode: 'NARR',
    vol: 15,
    posTimer: null,
    firedCues: new Set(),

    startMockObra: function (obraId, nombre) {
      this.activeObra = obraId;
      const obra = state.database[obraId] || DATABASE_FALLBACK[obraId];
      this.dur = (obra && obra.duracion) ? obra.duracion : 90;
      this.pos = 0;
      this.state = 'PLAY';
      this.firedCues.clear();

      // Emitir eventos
      this.emitLine(`EVT:OBRA:${obraId}|${nombre || (obra ? obra.nombre : obraId)}`);
      this.emitLine(`EVT:STATE:PLAY`);
      this.emitLine(`POS:0/${this.dur}`);
      this.checkAndEmitCues();
      this.startPosTicker();
    },

    checkAndEmitCues: function () {
      const obra = state.database[this.activeObra] || DATABASE_FALLBACK[this.activeObra];
      if (!obra || !Array.isArray(obra.cues)) return;
      const posMs = this.pos * 1000;
      obra.cues.forEach((cue, idx) => {
        if (!this.firedCues.has(idx) && posMs >= cue.ms && posMs < cue.ms + 1000) {
          this.firedCues.add(idx);
          this.emitLine(`EVT:VIB:${cue.tipo}:${cue.dur}`);
        }
      });
    },

    startPosTicker: function () {
      this.stopPosTicker();
      this.posTimer = setInterval(() => {
        if (this.state === 'PLAY') {
          this.pos += 0.5;
          if (this.pos >= this.dur) {
            this.pos = this.dur;
            this.state = 'PAUSE';
            this.emitLine(`POS:${Math.round(this.pos)}/${this.dur}`);
            this.emitLine(`EVT:FIN`);
            this.stopPosTicker();
            return;
          }
          // Emitir POS: cada 500ms y revisar cues hápticos
          this.emitLine(`POS:${this.pos.toFixed(1)}/${this.dur}`);
          this.checkAndEmitCues();
        }
      }, 500);
    },

    stopPosTicker: function () {
      if (this.posTimer) {
        clearInterval(this.posTimer);
        this.posTimer = null;
      }
    },

    handleCommand: function (cmd) {
      const trimmed = cmd.trim();
      if (!trimmed) return;

      if (trimmed === 'CMD:HELLO') {
        this.emitLine('EVT:PAGE:ON');
      } else if (trimmed === 'CMD:PLAY_PAUSE') {
        if (this.state === 'PLAY') {
          this.state = 'PAUSE';
          this.stopPosTicker();
          this.emitLine('EVT:STATE:PAUSE');
          this.emitLine(`POS:${Math.round(this.pos)}/${this.dur}`);
        } else {
          if (this.pos >= this.dur) {
            this.pos = 0;
            this.firedCues.clear();
          }
          this.state = 'PLAY';
          this.emitLine('EVT:STATE:PLAY');
          this.emitLine(`POS:${Math.round(this.pos)}/${this.dur}`);
          this.startPosTicker();
        }
      } else if (trimmed === 'CMD:STOP') {
        this.state = 'STOP';
        this.pos = 0;
        this.firedCues.clear();
        this.stopPosTicker();
        this.emitLine('EVT:STATE:STOP');
        this.emitLine(`POS:0/${this.dur}`);
      } else if (trimmed === 'CMD:PREV') {
        this.pos = Math.max(0, this.pos - 10);
        this.firedCues.clear();
        this.emitLine(`POS:${Math.round(this.pos)}/${this.dur}`);
      } else if (trimmed === 'CMD:NEXT') {
        this.pos = Math.min(this.dur, this.pos + 10);
        if (this.pos >= this.dur) {
          this.state = 'PAUSE';
          this.stopPosTicker();
          this.emitLine(`POS:${this.dur}/${this.dur}`);
          this.emitLine('EVT:FIN');
        } else {
          this.emitLine(`POS:${Math.round(this.pos)}/${this.dur}`);
        }
      } else if (trimmed.startsWith('CMD:SEEK:')) {
        const s = parseFloat(trimmed.replace('CMD:SEEK:', '')) || 0;
        this.pos = Math.max(0, Math.min(this.dur, s));
        this.firedCues.clear();
        if (this.pos >= this.dur) {
          this.state = 'PAUSE';
          this.stopPosTicker();
          this.emitLine(`POS:${this.dur}/${this.dur}`);
          this.emitLine('EVT:FIN');
        } else {
          this.emitLine(`POS:${Math.round(this.pos)}/${this.dur}`);
        }
      } else if (trimmed.startsWith('CMD:VOL:')) {
        const v = parseInt(trimmed.replace('CMD:VOL:', ''), 10);
        if (!isNaN(v)) {
          this.vol = Math.max(0, Math.min(21, v));
          this.emitLine(`EVT:VOL:${this.vol}`);
        }
      } else if (trimmed.startsWith('CMD:MODE:')) {
        const m = trimmed.replace('CMD:MODE:', '').trim();
        this.mode = m;
        this.emitLine(`EVT:MODE:${m}`);
      }
    },

    emitLine: function (line) {
      if (window.NfcSimulatorLog) {
        window.NfcSimulatorLog(line, 'RX');
      }
      parseSerialLine(line);
    }
  };

  /**
   * Inicialización del Plugin
   */
  function init() {
    DOM.root = document.getElementById('nfc-plugin-root');
    if (!DOM.root) {
      console.warn('Contenedor #nfc-plugin-root no encontrado.');
      return;
    }

    // Inicializar markup y estado activo visible
    renderMarkup();
    DOM.root.className = 'nfc-active';
    DOM.root.style.display = 'flex';

    // Inicializar estado de controles deshabilitados (esperando pieza) y volumen inicial
    setControlsDisabled(true);
    updateVolumeDisplayOnly(state.volume);

    // Cargar base de datos
    loadDatabase();

    // Enlazar eventos de interfaz y teclado
    bindEvents();

    // Iniciar Web Serial API
    initSerialAPI();

    // Iniciar loop de interpolación visual suave para POS:
    startVisualInterpolation();

    // Configurar estado inicial de conexión
    setConnectionMode(false);
  }

  /**
   * Carga de base de datos externa con fallback
   */
  async function loadDatabase() {
    try {
      const response = await fetch('datos_obras.json');
      if (response.ok) {
        state.database = await response.json();
      } else {
        throw new Error('Fallo al obtener datos_obras.json');
      }
    } catch (e) {
      console.warn('Utilizando base de datos local de respaldo.', e);
      state.database = DATABASE_FALLBACK;
    }
  }

  /**
   * Renderizado de la estructura HTML accesible en #nfc-plugin-root
   */
  function renderMarkup() {
    DOM.root.innerHTML = `
      <!-- Región para Lectores de Pantalla (A11y Aria Live Assertive) -->
      <div id="nfc-sr-alert" class="nfc-sr-only" aria-live="assertive" aria-atomic="true"></div>

      <!-- Barra Superior de Estado y Conectividad -->
      <header class="nfc-top-bar" aria-label="Estado de conexión del controlador">
        <div class="nfc-connection-status">
          <div class="nfc-mode-badge" id="nfc-connection-mode-badge" role="status" aria-live="polite">
            <span class="nfc-mode-dot"></span>
            <span id="nfc-connection-mode-text">Solo control</span>
          </div>
          <span class="nfc-serial-warn-pill" id="nfc-serial-warn-pill" role="status">
            USB no disponible en este navegador (usa Chrome o Edge)
          </span>
          <div class="nfc-haptic-indicator" id="nfc-haptic-indicator" role="status">
            <span>⚡ Vibración: </span><span id="nfc-haptic-text"></span>
          </div>
          <div class="nfc-toast-alert" id="nfc-toast-alert" role="alert">
            <span id="nfc-toast-text"></span>
            <button type="button" class="nfc-toast-close" id="nfc-toast-close" aria-label="Cerrar aviso">×</button>
          </div>
        </div>
        <div class="nfc-top-actions">
          <button type="button" class="nfc-header-btn" id="nfc-header-usb-btn" aria-label="Conectar controlador físico USB">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 7v4h1v2h-3V5h2l-3-4-3 4h2v8H8v-2.07c.7-.37 1.2-1.08 1.2-1.93 0-1.21-.99-2.2-2.2-2.2S4.8 7.79 4.8 9c0 .85.5 1.56 1.2 1.93V13c0 1.11.89 2 2 2h3v3.05c-.71.37-1.2 1.1-1.2 1.95 0 1.22.99 2.2 2.2 2.2s2.2-.98 2.2-2.2c0-.85-.49-1.58-1.2-1.95V15h3c1.11 0 2-.89 2-2v-2h1V7h-4z"/></svg>
            <span id="nfc-header-usb-label">Conectar controlador USB</span>
          </button>
          <button type="button" class="nfc-header-btn" id="nfc-header-help-btn" aria-label="Abrir guía de ayuda y atajos">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H7c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.04-.42 1.99-1.07 2.75z"/></svg>
            <span>Ayuda</span>
          </button>
        </div>
      </header>

      <div class="nfc-container">
        <!-- Columna Izquierda: Reproductor & Control Remoto -->
        <section class="nfc-player-section" aria-label="Control de audioguía">
          <div class="nfc-zone-header">
            <span class="nfc-zone-badge">Audioguía Accesible</span>
            <h1 class="nfc-zone-title" id="nfc-zone-title-text">Esperando pieza</h1>
          </div>

          <!-- Botones Principales de Control (sin Stop) -->
          <div class="nfc-main-controls-row">
            <!-- Botón -10s -->
            <button type="button" class="nfc-ctrl-btn nfc-sec-btn" id="nfc-btn-prev" aria-label="Retroceder 10 segundos" title="Retroceder 10 s (Flecha Izquierda)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/></svg>
              <span>-10 s</span>
            </button>

            <!-- Botón Play / Pausa -->
            <button type="button" class="nfc-play-btn" id="nfc-main-play-btn" aria-label="Reproducir o pausar audio" title="Reproducir o pausar (Espacio)">
              <svg viewBox="0 0 24 24" id="nfc-play-svg" aria-hidden="true">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </button>

            <!-- Botón +10s -->
            <button type="button" class="nfc-ctrl-btn nfc-sec-btn" id="nfc-btn-next" aria-label="Avanzar 10 segundos" title="Avanzar 10 s (Flecha Derecha)">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/></svg>
              <span>+10 s</span>
            </button>
          </div>

          <!-- Leyenda visible de atajos rápidos -->
          <div class="nfc-shortcuts-hint" aria-hidden="true">
            <span><kbd class="nfc-shortcut-key">Espacio</kbd>Play/Pausa</span>
            <span><kbd class="nfc-shortcut-key">←</kbd><kbd class="nfc-shortcut-key">→</kbd>±10 s</span>
            <span><kbd class="nfc-shortcut-key">M</kbd>Silenciar</span>
            <span><kbd class="nfc-shortcut-key">?</kbd>Ayuda</span>
          </div>

          <!-- Textos de Estado -->
          <div class="nfc-status-container">
            <div class="nfc-status-text" id="nfc-audio-status">ESPERANDO PIEZA</div>
            <div class="nfc-subtitle-text" id="nfc-audio-section-info">ACERCA UNA TARJETA NFC AL DETECTOR</div>
          </div>

          <!-- Línea de Tiempo Reflejada desde POS: -->
          <div class="nfc-timeline-container">
            <div class="nfc-progress-bar-wrapper" id="nfc-progress-bar" role="slider" aria-label="Posición de audio" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0:00 de 0:00" tabindex="0">
              <div class="nfc-progress-fill" id="nfc-progress-fill"></div>
            </div>
            <div class="nfc-time-display">
              <span class="nfc-current-time" id="nfc-current-time-text">00:00</span>
              <span id="nfc-duration-time-text">/ 00:00</span>
            </div>
          </div>

          <!-- Parámetros: Deslizador de Volumen (0-21) y Modos -->
          <div class="nfc-audio-parameters">
            <!-- Volumen ESP32 (0-21) -->
            <div class="nfc-parameter-card" aria-label="Control de volumen del parlante">
              <span class="nfc-parameter-label">Volumen del Parlante</span>
              <div class="nfc-volume-control-box">
                <div class="nfc-volume-slider-row">
                  <button type="button" class="nfc-mute-btn" id="nfc-mute-btn" aria-label="Silenciar volumen" aria-pressed="false" title="Silenciar / Restaurar (M)">
                    <svg viewBox="0 0 24 24" id="nfc-mute-svg" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
                  </button>
                  <input type="range" class="nfc-vol-slider" id="nfc-vol-slider" min="0" max="21" value="15" step="1" aria-label="Nivel de volumen del parlante" aria-valuetext="71%, nivel 15 de 21">
                  <span class="nfc-vol-numeric" id="nfc-volume-val">15/21 (71%)</span>
                </div>
              </div>
            </div>

            <!-- Selector de Modos (DESC / NARR) -->
            <div class="nfc-parameter-card" aria-label="Selector de Modo de Audioguía">
              <span class="nfc-parameter-label">Modo de Audioguía</span>
              <div class="nfc-mode-selector">
                <button type="button" class="nfc-mode-btn active" id="nfc-mode-narr" aria-label="Modo Narrativo" aria-pressed="true">Narrativo</button>
                <button type="button" class="nfc-mode-btn" id="nfc-mode-desc" aria-label="Modo Descriptivo" aria-pressed="false">Descriptivo</button>
              </div>
            </div>
          </div>

          <!-- Subtítulos / Transcripción Sincronizada -->
          <div class="nfc-transcript-section" aria-label="Subtítulos sincronizados">
            <div class="nfc-transcript-header">
              <span>Transcripción Accesible (clic para ir al punto)</span>
              <span id="nfc-transcript-mode-label">Modo Narrativo</span>
            </div>
            <div class="nfc-transcript-box" id="nfc-transcript-box" tabindex="0" role="region" aria-label="Texto de subtítulos">
              <div class="nfc-transcript-cue">Esperando inicio de audioguía...</div>
            </div>
            <div class="nfc-tts-toggle-row">
              <input type="checkbox" id="nfc-tts-checkbox" class="nfc-tts-checkbox" aria-label="Activar lectura de pantalla TTS adicional">
              <label for="nfc-tts-checkbox">Lectura de voz asistida en navegador (opcional, desactivada por defecto)</label>
            </div>
          </div>
        </section>

        <!-- Columna Derecha: Ficha Técnica Accesible -->
        <aside class="nfc-specimen-details" aria-label="Ficha técnica del espécimen">
          <span class="nfc-meta-section-title">Colección Científica EPN</span>

          <div class="nfc-specimen-img-wrapper">
            <img id="nfc-specimen-img" class="nfc-specimen-img" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23444' stroke-width='2'><circle cx='50' cy='50' r='30'/><path d='M35 50 L65 50 M50 35 L50 65'/></svg>" alt="Representación del espécimen">
          </div>

          <h2 class="nfc-specimen-title" id="nfc-specimen-title">Esperando pieza</h2>
          <div class="nfc-specimen-scientific" id="nfc-specimen-scientific">Acerca una tarjeta NFC al lector</div>

          <div class="nfc-description-box" id="nfc-description-box" tabindex="0">
            El sistema se encuentra en espera. Al acercar una tarjeta NFC, el controlador de la sala reproducirá la audioguía por su parlante y verás aquí la ficha técnica y los subtítulos sincronizados.
          </div>

          <div class="nfc-quick-attributes">
            <div class="nfc-attribute-card">
              <div class="nfc-attribute-key">Origen</div>
              <div class="nfc-attribute-value" id="nfc-origin-val">---</div>
            </div>
            <div class="nfc-attribute-card">
              <div class="nfc-attribute-key">Antigüedad</div>
              <div class="nfc-attribute-value" id="nfc-age-val">---</div>
            </div>
          </div>

          <div class="nfc-tag-meta">
            <div class="nfc-meta-row">
              <span class="nfc-meta-label">Etiqueta NFC:</span>
              <span class="nfc-meta-value" id="nfc-tag-id-val">--:--:--:--</span>
            </div>
            <div class="nfc-meta-row">
              <span class="nfc-meta-label">Código de Pieza:</span>
              <span class="nfc-meta-value" id="nfc-sd-id-val">---</span>
            </div>
          </div>
        </aside>
      </div>

      <!-- Modal de Ayuda Accesible -->
      <div class="nfc-modal-backdrop" id="nfc-help-modal" role="dialog" aria-modal="true" aria-labelledby="nfc-help-modal-title" hidden>
        <div class="nfc-modal-dialog">
          <div class="nfc-modal-header">
            <h2 class="nfc-modal-title" id="nfc-help-modal-title">Guía de Uso y Accesibilidad</h2>
            <button type="button" class="nfc-modal-close" id="nfc-help-close-btn" aria-label="Cerrar ayuda">Cerrar (Esc)</button>
          </div>
          <ul class="nfc-modal-list">
            <li><strong>1. Escanear una pieza:</strong> Acerca la tarjeta NFC al lector físico. Si pruebas sin hardware, abre el panel de pruebas en la parte inferior para simular tarjetas.</li>
            <li><strong>2. Modos de conexión:</strong> <em>Solo control</em> indica vista informativa/simulada sin cable USB; <em>Control + página</em> indica conexión activa con el controlador ESP32.</li>
            <li><strong>3. Modos de audioguía:</strong> <em>Narrativo</em> cuenta la historia científica de la pieza; <em>Descriptivo</em> detalla su forma, dimensiones y textura para exploración táctil.</li>
            <li><strong>4. Navegación por teclado:</strong> <kbd class="nfc-shortcut-key">Espacio</kbd> Reproducir/Pausar · <kbd class="nfc-shortcut-key">←</kbd>/<kbd class="nfc-shortcut-key">→</kbd> Retroceder/Avanzar 10 s · <kbd class="nfc-shortcut-key">M</kbd> Silenciar · <kbd class="nfc-shortcut-key">1</kbd>/<kbd class="nfc-shortcut-key">2</kbd> Cambiar modo · Clic o <kbd class="nfc-shortcut-key">Enter</kbd> en cualquier párrafo del subtítulo para saltar a ese segundo.</li>
          </ul>
        </div>
      </div>
    `;

    // Cachear referencias
    DOM.srAlert = document.getElementById('nfc-sr-alert');
    DOM.connectionModeBadge = document.getElementById('nfc-connection-mode-badge');
    DOM.connectionModeText = document.getElementById('nfc-connection-mode-text');
    DOM.headerUsbBtn = document.getElementById('nfc-header-usb-btn');
    DOM.headerHelpBtn = document.getElementById('nfc-header-help-btn');
    DOM.serialWarnPill = document.getElementById('nfc-serial-warn-pill');
    DOM.hapticIndicator = document.getElementById('nfc-haptic-indicator');
    DOM.toastAlert = document.getElementById('nfc-toast-alert');
    DOM.toastText = document.getElementById('nfc-toast-text');
    DOM.toastClose = document.getElementById('nfc-toast-close');

    DOM.zoneTitle = document.getElementById('nfc-zone-title-text');
    DOM.playBtn = document.getElementById('nfc-main-play-btn');
    DOM.playIcon = document.getElementById('nfc-play-svg');
    DOM.prevBtn = document.getElementById('nfc-btn-prev');
    DOM.nextBtn = document.getElementById('nfc-btn-next');
    DOM.statusText = document.getElementById('nfc-audio-status');
    DOM.subtitleText = document.getElementById('nfc-audio-section-info');
    DOM.currentTimeText = document.getElementById('nfc-current-time-text');
    DOM.durationTimeText = document.getElementById('nfc-duration-time-text');
    DOM.progressBar = document.getElementById('nfc-progress-bar');
    DOM.progressFill = document.getElementById('nfc-progress-fill');
    DOM.volSlider = document.getElementById('nfc-vol-slider');
    DOM.volNumeric = document.getElementById('nfc-volume-val');
    DOM.muteBtn = document.getElementById('nfc-mute-btn');
    DOM.muteIcon = document.getElementById('nfc-mute-svg');
    DOM.modeNarrBtn = document.getElementById('nfc-mode-narr');
    DOM.modeDescBtn = document.getElementById('nfc-mode-desc');
    DOM.transcriptBox = document.getElementById('nfc-transcript-box');
    DOM.ttsCheckbox = document.getElementById('nfc-tts-checkbox');

    DOM.helpModal = document.getElementById('nfc-help-modal');
    DOM.helpCloseBtn = document.getElementById('nfc-help-close-btn');

    DOM.specimenTitle = document.getElementById('nfc-specimen-title');
    DOM.specimenScientific = document.getElementById('nfc-specimen-scientific');
    DOM.specimenImg = document.getElementById('nfc-specimen-img');
    DOM.descriptionBox = document.getElementById('nfc-description-box');
    DOM.originVal = document.getElementById('nfc-origin-val');
    DOM.ageVal = document.getElementById('nfc-age-val');
    DOM.tagIdVal = document.getElementById('nfc-tag-id-val');
  }

  /**
   * Habilita o deshabilita los controles del reproductor
   */
  function setControlsDisabled(disabled) {
    if (DOM.playBtn) DOM.playBtn.disabled = disabled;
    if (DOM.prevBtn) DOM.prevBtn.disabled = disabled;
    if (DOM.nextBtn) DOM.nextBtn.disabled = disabled;
    if (DOM.volSlider) DOM.volSlider.disabled = disabled;
    if (DOM.muteBtn) DOM.muteBtn.disabled = disabled;
    if (DOM.modeNarrBtn) DOM.modeNarrBtn.disabled = disabled;
    if (DOM.modeDescBtn) DOM.modeDescBtn.disabled = disabled;
    if (DOM.progressBar) {
      DOM.progressBar.style.pointerEvents = disabled ? 'none' : 'auto';
      DOM.progressBar.style.opacity = disabled ? '0.4' : '1';
      DOM.progressBar.setAttribute('aria-disabled', String(disabled));
    }
  }

  /**
   * Actualiza el indicador visual y accesible del modo de conexión
   */
  function setConnectionMode(isConnected) {
    state.isConnected = isConnected;
    if (!DOM.connectionModeBadge || !DOM.connectionModeText) return;

    const usbLabel = document.getElementById('nfc-header-usb-label');

    if (isConnected) {
      DOM.connectionModeBadge.classList.add('connected');
      DOM.connectionModeText.textContent = 'Control + página';
      if (DOM.headerUsbBtn) {
        DOM.headerUsbBtn.classList.add('usb-connected');
        DOM.headerUsbBtn.setAttribute('aria-label', 'Desconectar controlador físico USB');
      }
      if (usbLabel) usbLabel.textContent = 'Desconectar USB';
      announceAccessibility('Modo cambiado a Control + página. Conectado al controlador físico.');
    } else {
      DOM.connectionModeBadge.classList.remove('connected');
      DOM.connectionModeText.textContent = 'Solo control';
      if (DOM.headerUsbBtn) {
        DOM.headerUsbBtn.classList.remove('usb-connected');
        DOM.headerUsbBtn.setAttribute('aria-label', 'Conectar controlador físico USB');
      }
      if (usbLabel) usbLabel.textContent = 'Conectar controlador USB';
      announceAccessibility('Modo cambiado a Solo control. Controlador físico desconectado.');
    }
  }

  /**
   * Anuncio dinámico para lectores de pantalla
   */
  function announceAccessibility(text) {
    if (DOM.srAlert) {
      DOM.srAlert.textContent = '';
      setTimeout(() => {
        DOM.srAlert.textContent = text;
      }, 50);
    }
  }

  /**
   * Enlazar eventos de botones, teclado y slider
   */
  function bindEvents() {
    // Conexión / Desconexión USB en cabecera
    if (DOM.headerUsbBtn) {
      DOM.headerUsbBtn.addEventListener('click', () => {
        if (state.isConnected) {
          closeSerialConnection();
        } else {
          window.NfcPlugin.requestHardwareConnection();
        }
      });
    }

    // Modal de Ayuda
    if (DOM.headerHelpBtn) {
      DOM.headerHelpBtn.addEventListener('click', openHelpModal);
    }
    if (DOM.helpCloseBtn) {
      DOM.helpCloseBtn.addEventListener('click', closeHelpModal);
    }
    if (DOM.helpModal) {
      DOM.helpModal.addEventListener('click', (e) => {
        if (e.target === DOM.helpModal) closeHelpModal();
      });
    }

    // Cerrar toast manualmente
    if (DOM.toastClose) {
      DOM.toastClose.addEventListener('click', hideToastAlert);
    }

    // Botón Play / Pausa
    DOM.playBtn.addEventListener('click', () => {
      if (!state.currentObra) return;
      sendSerialCommand('CMD:PLAY_PAUSE');
    });

    // Botón -10s
    DOM.prevBtn.addEventListener('click', () => {
      if (!state.currentObra) return;
      pendingJumpAnnouncement = true;
      sendSerialCommand('CMD:PREV');
    });

    // Botón +10s
    DOM.nextBtn.addEventListener('click', () => {
      if (!state.currentObra) return;
      pendingJumpAnnouncement = true;
      sendSerialCommand('CMD:NEXT');
    });

    // Botón Silenciar / Restaurar volumen
    if (DOM.muteBtn) {
      DOM.muteBtn.addEventListener('click', toggleMute);
    }

    // Deslizador de volumen (0 - 21) con throttle al arrastrar
    DOM.volSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      updateVolumeDisplayOnly(val);
      if (volThrottleTimer) return;
      volThrottleTimer = setTimeout(() => {
        volThrottleTimer = null;
        const latest = parseInt(DOM.volSlider.value, 10);
        if (latest !== lastSentVol) {
          lastSentVol = latest;
          sendSerialCommand(`CMD:VOL:${latest}`);
        }
      }, 120);
    });

    DOM.volSlider.addEventListener('change', (e) => {
      const val = parseInt(e.target.value, 10);
      if (volThrottleTimer) {
        clearTimeout(volThrottleTimer);
        volThrottleTimer = null;
      }
      if (val !== lastSentVol) {
        lastSentVol = val;
        sendSerialCommand(`CMD:VOL:${val}`);
      }
      const pct = Math.round((val / CONFIG.maxVolume) * 100);
      announceAccessibility(`Volumen ajustado al ${pct} por ciento, nivel ${val} de ${CONFIG.maxVolume}.`);
    });

    // Selector de Modos
    DOM.modeNarrBtn.addEventListener('click', () => {
      if (!state.currentObra) return;
      sendSerialCommand('CMD:MODE:NARR');
    });

    DOM.modeDescBtn.addEventListener('click', () => {
      if (!state.currentObra) return;
      sendSerialCommand('CMD:MODE:DESC');
    });

    // Interacción con Línea de Tiempo (Clic para SEEK)
    DOM.progressBar.addEventListener('click', (e) => {
      if (!state.currentObra || state.duration <= 0) return;
      const rect = DOM.progressBar.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, clickX / rect.width));
      const targetSec = Math.round(pct * state.duration);
      pendingJumpAnnouncement = true;
      sendSerialCommand(`CMD:SEEK:${targetSec}`);
    });

    // Accesibilidad por teclado en la línea de tiempo (flechas envían CMD:SEEK ±5s sin propagar)
    DOM.progressBar.addEventListener('keydown', (e) => {
      if (!state.currentObra || state.duration <= 0) return;
      if (e.key === 'ArrowRight') {
        const target = Math.min(Math.round(state.duration), Math.round(state.currentTime + 5));
        pendingJumpAnnouncement = true;
        sendSerialCommand(`CMD:SEEK:${target}`);
        e.preventDefault();
        e.stopPropagation();
      } else if (e.key === 'ArrowLeft') {
        const target = Math.max(0, Math.round(state.currentTime - 5));
        pendingJumpAnnouncement = true;
        sendSerialCommand(`CMD:SEEK:${target}`);
        e.preventDefault();
        e.stopPropagation();
      }
    });

    // Atajos globales de teclado con prevención de colisiones en controles enfocados
    window.addEventListener('keydown', (e) => {
      if (DOM.helpModal && DOM.helpModal.classList.contains('open')) {
        if (e.key === 'Escape') {
          closeHelpModal();
          e.preventDefault();
        }
        return;
      }

      const activeEl = document.activeElement;
      const activeTag = activeEl ? activeEl.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      if (e.key === '?' || e.key === 'F1') {
        openHelpModal();
        e.preventDefault();
        return;
      }

      // Si no hay obra cargada, prevenir envío de comandos de reproducción
      if (!state.currentObra) return;

      const isInteractiveFocus = activeEl && (
        activeTag === 'button' ||
        activeTag === 'a' ||
        activeEl.getAttribute('role') === 'button' ||
        activeEl.getAttribute('role') === 'slider'
      );

      if (e.key === ' ') {
        if (isInteractiveFocus) return;
        sendSerialCommand('CMD:PLAY_PAUSE');
        e.preventDefault();
      } else if (e.key === 'ArrowLeft') {
        pendingJumpAnnouncement = true;
        sendSerialCommand('CMD:PREV');
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        pendingJumpAnnouncement = true;
        sendSerialCommand('CMD:NEXT');
        e.preventDefault();
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMute();
        e.preventDefault();
      } else if (e.key === '1') {
        sendSerialCommand('CMD:MODE:NARR');
        e.preventDefault();
      } else if (e.key === '2') {
        sendSerialCommand('CMD:MODE:DESC');
        e.preventDefault();
      }
    });

    // Checkbox de TTS manual
    DOM.ttsCheckbox.addEventListener('change', (e) => {
      state.ttsManualEnabled = e.target.checked;
      if (state.ttsManualEnabled) {
        announceAccessibility('Lectura de voz asistida en navegador activada.');
      } else {
        announceAccessibility('Lectura de voz asistida en navegador desactivada.');
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      }
    });
  }

  /**
   * Abre y cierra el modal accesible de ayuda
   */
  function openHelpModal() {
    if (!DOM.helpModal) return;
    lastFocusedBeforeModal = document.activeElement;
    DOM.helpModal.hidden = false;
    DOM.helpModal.classList.add('open');
    if (DOM.helpCloseBtn) DOM.helpCloseBtn.focus();
  }

  function closeHelpModal() {
    if (!DOM.helpModal) return;
    DOM.helpModal.classList.remove('open');
    DOM.helpModal.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
      lastFocusedBeforeModal.focus();
    }
  }

  /**
   * Alterna silencio (Mute) recordando el último nivel > 0
   */
  function toggleMute() {
    if (!state.currentObra) return;
    if (state.volume > 0) {
      state.lastNonZeroVolume = state.volume;
      lastSentVol = 0;
      sendSerialCommand('CMD:VOL:0');
    } else {
      const restore = state.lastNonZeroVolume > 0 ? state.lastNonZeroVolume : 15;
      lastSentVol = restore;
      sendSerialCommand(`CMD:VOL:${restore}`);
    }
  }

  /**
   * Envía un comando serial terminado en \n.
   * Si hay hardware conectado, se envía por Web Serial.
   * Si no hay hardware conectado, se envía al MockHardware.
   */
  async function sendSerialCommand(cmd) {
    if (!cmd.endsWith('\n')) cmd += '\n';

    if (window.NfcSimulatorLog) {
      window.NfcSimulatorLog(cmd.trim(), 'TX');
    }

    if (serialWriter && state.isConnected) {
      try {
        const encoder = new TextEncoder();
        await serialWriter.write(encoder.encode(cmd));
      } catch (err) {
        console.error('Error al enviar comando serial:', err);
      }
    } else {
      // Procesar por el simulador interno
      MockHardware.handleCommand(cmd);
    }
  }

  /**
   * Parser central de tramas seriales.
   * REGLA: Ignorar toda línea que no empiece por NFC_UID:, EVT: o POS:
   */
  function parseSerialLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (!trimmed.startsWith('NFC_UID:') && !trimmed.startsWith('EVT:') && !trimmed.startsWith('POS:')) {
      // Ignorar cualquier otra línea (debug, basura serial, etc.)
      return;
    }

    // 1. NFC_UID:<uid>
    if (trimmed.startsWith('NFC_UID:')) {
      const rawUid = trimmed.replace('NFC_UID:', '').trim();
      const uid = rawUid.replace(/:/g, '').toUpperCase();
      if (DOM.subtitleText) {
        DOM.subtitleText.textContent = `TARJETA DETECTADA (${uid}) — CARGANDO...`;
      }
      announceAccessibility('Tarjeta NFC detectada, cargando información de la pieza.');
      return;
    }

    // 2. POS:<segundos>/<duración_segundos>
    if (trimmed.startsWith('POS:')) {
      const posPayload = trimmed.replace('POS:', '').trim();
      const parts = posPayload.split('/');
      if (parts.length === 2) {
        const cur = parseFloat(parts[0]) || 0;
        const dur = parseFloat(parts[1]) || 0;
        applyPositionUpdate(cur, dur);
      }
      return;
    }

    // 3. EVT:...
    if (trimmed.startsWith('EVT:')) {
      const evtPayload = trimmed.replace('EVT:', '').trim();

      // EVT:OBRA:<id>|<nombre>
      if (evtPayload.startsWith('OBRA:')) {
        const obraData = evtPayload.replace('OBRA:', '').trim();
        const splitIdx = obraData.indexOf('|');
        let obraId = splitIdx !== -1 ? obraData.substring(0, splitIdx).trim() : obraData;
        let obraName = splitIdx !== -1 ? obraData.substring(splitIdx + 1).trim() : '';
        loadObraById(obraId, obraName);
        return;
      }

      // EVT:STATE:PLAY|PAUSE|STOP
      if (evtPayload.startsWith('STATE:')) {
        const st = evtPayload.replace('STATE:', '').trim().toUpperCase();
        applyStateChange(st);
        return;
      }

      // EVT:MODE:DESC|NARR
      if (evtPayload.startsWith('MODE:')) {
        const m = evtPayload.replace('MODE:', '').trim().toUpperCase();
        applyModeChange(m);
        return;
      }

      // EVT:VOL:<0-21>
      if (evtPayload.startsWith('VOL:')) {
        const volVal = parseInt(evtPayload.replace('VOL:', '').trim(), 10);
        if (!isNaN(volVal)) {
          applyVolumeUpdate(volVal);
        }
        return;
      }

      // EVT:VIB:<tipo>:<ms>
      if (evtPayload.startsWith('VIB:')) {
        const vibParts = evtPayload.replace('VIB:', '').trim().split(':');
        const tipo = vibParts[0] || 'pulso';
        const ms = vibParts[1] || '200';
        triggerHapticVisualFeedback(tipo, ms);
        return;
      }

      // EVT:FIN
      if (evtPayload === 'FIN') {
        handleContentFinished();
        return;
      }

      // EVT:DESCONOCIDA:<uid>
      if (evtPayload.startsWith('DESCONOCIDA:')) {
        const unkUid = evtPayload.replace('DESCONOCIDA:', '').trim();
        showUnknownCardToast(unkUid);
        return;
      }

      // EVT:ERROR:AUDIO
      if (evtPayload.startsWith('ERROR:AUDIO')) {
        showAudioErrorAlert();
        return;
      }

      // EVT:PAGE:ON
      if (evtPayload === 'PAGE:ON') {
        console.log('[ESP32 Sincronizado]: EVT:PAGE:ON');
        return;
      }
    }
  }

  /**
   * Carga una obra en el espejo remoto por su ID o UID
   */
  function loadObraById(obraId, fallbackNombre) {
    // Activar UI si estaba oculta
    activateUI();

    // Habilitar controles
    setControlsDisabled(false);

    // Buscar en la base de datos por id o por uid
    let obra = state.database[obraId] || DATABASE_FALLBACK[obraId];
    if (!obra) {
      const keys = Object.keys(state.database);
      for (const k of keys) {
        if (state.database[k].id === obraId || state.database[k].uid === obraId) {
          obra = state.database[k];
          break;
        }
      }
    }

    if (!obra) {
      // Si no existe, crear ficha básica con el nombre recibido
      obra = {
        id: obraId,
        uid: obraId,
        nombre: fallbackNombre || obraId,
        scientificName: "Espécimen Catalogado",
        descripcion: "Ficha técnica recibida desde el controlador físico ESP32.",
        origen: "Colección Científica",
        antiguedad: "Registrada",
        duracion: 90,
        imagen: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none' stroke='%23ffd700' stroke-width='3'><circle cx='50' cy='50' r='30'/></svg>",
        transcript: {
          narrativo: [{ inicioSeg: 0, texto: fallbackNombre || obraId }],
          descriptivo: [{ inicioSeg: 0, texto: fallbackNombre || obraId }]
        }
      };
    }

    state.currentObra = obra;
    state.duration = obra.duracion || 90;
    state.currentTime = 0;
    activeCueIndex = -1;

    // Actualizar campos de la ficha técnica
    DOM.zoneTitle.textContent = obra.nombre;
    DOM.specimenTitle.textContent = obra.nombre;
    DOM.specimenScientific.textContent = obra.scientificName || '';
    DOM.descriptionBox.textContent = obra.descripcion || '';
    DOM.originVal.textContent = obra.origen || '---';
    DOM.ageVal.textContent = obra.antiguedad || '---';
    DOM.tagIdVal.textContent = obra.uid || '---';
    const sdIdEl = document.getElementById('nfc-sd-id-val');
    if (sdIdEl) sdIdEl.textContent = obra.id;

    if (obra.imagen && DOM.specimenImg) {
      DOM.specimenImg.src = obra.imagen;
      DOM.specimenImg.alt = `Representación de ${obra.nombre}`;
    }

    // Renderizar transcripción para el modo actual
    renderTranscript();

    // Resetear línea de tiempo a 0
    applyPositionUpdate(0, state.duration);

    announceAccessibility(`Obra cargada: ${obra.nombre}. Listo para reproducir.`);
  }

  /**
   * Actualiza el estado de reproducción según EVT:STATE:PLAY|PAUSE|STOP
   */
  function applyStateChange(st) {
    state.playbackState = st;

    if (st === 'PLAY') {
      DOM.statusText.textContent = 'REPRODUCIENDO';
      DOM.subtitleText.textContent = 'AUDIO EN PARLANTE DE SALA';
      DOM.playBtn.classList.add('playing');
      DOM.playBtn.setAttribute('aria-label', 'Pausar audio guía');
      DOM.playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'; // Pausa
      announceAccessibility('Reproduciendo audio guía.');
    } else if (st === 'PAUSE') {
      DOM.statusText.textContent = 'PAUSADO';
      DOM.subtitleText.textContent = 'REPRODUCCIÓN EN PAUSA';
      DOM.playBtn.classList.remove('playing');
      DOM.playBtn.setAttribute('aria-label', 'Reanudar audio guía');
      DOM.playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>'; // Play
      announceAccessibility('Audio guía pausado.');
    } else if (st === 'STOP') {
      DOM.statusText.textContent = 'DETENIDO';
      DOM.subtitleText.textContent = 'POSICIÓN REINICIADA AL INICIO';
      DOM.playBtn.classList.remove('playing');
      DOM.playBtn.setAttribute('aria-label', 'Reproducir audio guía');
      DOM.playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>'; // Play
      applyPositionUpdate(0, state.duration);
      announceAccessibility('Reproducción detenida, posición en 0:00.');
    }
  }

  /**
   * Cambia el modo entre Narrativo y Descriptivo según EVT:MODE:DESC|NARR
   */
  function applyModeChange(mode) {
    if (mode === 'DESC' || mode === 'DESCRIPTIVO') {
      state.currentMode = 'descriptivo';
      DOM.modeNarrBtn.classList.remove('active');
      DOM.modeDescBtn.classList.add('active');
      DOM.modeNarrBtn.setAttribute('aria-pressed', 'false');
      DOM.modeDescBtn.setAttribute('aria-pressed', 'true');
      const lbl = document.getElementById('nfc-transcript-mode-label');
      if (lbl) lbl.textContent = 'Modo Descriptivo';
      renderTranscript();
      updateTranscriptCue(state.currentTime);
      announceAccessibility('Modo descriptivo activado.');
    } else {
      state.currentMode = 'narrativo';
      DOM.modeDescBtn.classList.remove('active');
      DOM.modeNarrBtn.classList.add('active');
      DOM.modeDescBtn.setAttribute('aria-pressed', 'false');
      DOM.modeNarrBtn.setAttribute('aria-pressed', 'true');
      const lbl = document.getElementById('nfc-transcript-mode-label');
      if (lbl) lbl.textContent = 'Modo Narrativo';
      renderTranscript();
      updateTranscriptCue(state.currentTime);
      announceAccessibility('Modo narrativo activado.');
    }
  }

  function updateVolumeDisplayOnly(val) {
    const clamped = Math.max(0, Math.min(CONFIG.maxVolume, val));
    const pct = Math.round((clamped / CONFIG.maxVolume) * 100);
    if (DOM.volSlider) {
      DOM.volSlider.value = clamped;
      DOM.volSlider.setAttribute('aria-valuetext', `${pct}%, nivel ${clamped} de ${CONFIG.maxVolume}`);
    }
    if (DOM.volNumeric) {
      DOM.volNumeric.textContent = clamped === 0 ? 'Silencio' : `${clamped}/${CONFIG.maxVolume} (${pct}%)`;
    }
    if (DOM.muteBtn && DOM.muteIcon) {
      const isMuted = clamped === 0;
      DOM.muteBtn.classList.toggle('muted', isMuted);
      DOM.muteBtn.setAttribute('aria-pressed', String(isMuted));
      DOM.muteBtn.setAttribute('aria-label', isMuted ? 'Restaurar volumen' : 'Silenciar volumen');
      DOM.muteIcon.innerHTML = isMuted
        ? '<path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>'
        : '<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>';
    }
  }

  /**
   * Actualiza el nivel de volumen según EVT:VOL:<0-21>
   */
  function applyVolumeUpdate(val) {
    state.volume = Math.max(0, Math.min(CONFIG.maxVolume, val));
    if (state.volume > 0) state.lastNonZeroVolume = state.volume;
    lastSentVol = state.volume;
    updateVolumeDisplayOnly(state.volume);
    const pct = Math.round((state.volume / CONFIG.maxVolume) * 100);
    announceAccessibility(state.volume === 0
      ? 'Volumen silenciado.'
      : `Volumen en ${pct} por ciento, nivel ${state.volume} de ${CONFIG.maxVolume}.`);
  }

  /**
   * Actualiza la posición y duración reales recibidas de POS:
   */
  function applyPositionUpdate(cur, dur) {
    state.currentTime = cur;
    if (dur > 0) state.duration = dur;
    state.lastPosTimestamp = performance.now();

    updateTimelineDisplay(cur, state.duration);
    updateTranscriptCue(cur);

    if (pendingJumpAnnouncement) {
      pendingJumpAnnouncement = false;
      announceAccessibility(`Posición ${formatAccessibleTime(cur)} de ${formatAccessibleTime(state.duration)}`);
    }
  }

  /**
   * Interpolación visual suave entre tramas POS: (solo en estado PLAY)
   */
  function startVisualInterpolation() {
    if (interpolationTimer) clearInterval(interpolationTimer);
    interpolationTimer = setInterval(() => {
      if (state.playbackState === 'PLAY' && state.duration > 0) {
        const elapsed = (performance.now() - state.lastPosTimestamp) / 1000;
        const interpolated = Math.min(state.duration, state.currentTime + elapsed);
        updateTimelineDisplay(interpolated, state.duration);
        updateTranscriptCue(interpolated);
      }
    }, 80);
  }

  function updateTimelineDisplay(cur, dur) {
    if (!DOM.progressFill || !DOM.currentTimeText || !DOM.durationTimeText) return;

    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;
    DOM.progressFill.style.width = `${pct}%`;
    DOM.progressBar.setAttribute('aria-valuenow', Math.round(pct));
    DOM.progressBar.setAttribute('aria-valuetext', `${formatAccessibleTime(cur)} de ${formatAccessibleTime(dur)}`);

    DOM.currentTimeText.textContent = formatTime(cur);
    DOM.durationTimeText.textContent = `/ ${formatTime(dur)}`;
  }

  /**
   * Renderiza la lista de subtítulos según la obra y modo actual (interactivos para SEEK)
   */
  function renderTranscript() {
    if (!DOM.transcriptBox) return;
    DOM.transcriptBox.innerHTML = '';

    if (!state.currentObra || !state.currentObra.transcript) {
      DOM.transcriptBox.innerHTML = '<div class="nfc-transcript-cue">No hay transcripción disponible.</div>';
      return;
    }

    const cues = state.currentObra.transcript[state.currentMode] || [];
    if (cues.length === 0) {
      DOM.transcriptBox.innerHTML = '<div class="nfc-transcript-cue">No hay transcripción en este modo.</div>';
      return;
    }

    cues.forEach((cue, index) => {
      const cueDiv = document.createElement('div');
      cueDiv.className = 'nfc-transcript-cue';
      cueDiv.id = `nfc-cue-${index}`;
      cueDiv.setAttribute('role', 'button');
      cueDiv.setAttribute('tabindex', '0');
      cueDiv.setAttribute('data-seek', String(cue.inicioSeg));
      cueDiv.setAttribute('aria-label', `Ir al segundo ${formatAccessibleTime(cue.inicioSeg)}: ${cue.texto}`);
      cueDiv.textContent = `[${formatTime(cue.inicioSeg)}] ${cue.texto}`;

      const jumpToCue = () => {
        if (!state.currentObra) return;
        pendingJumpAnnouncement = true;
        sendSerialCommand(`CMD:SEEK:${cue.inicioSeg}`);
      };

      cueDiv.addEventListener('click', jumpToCue);
      cueDiv.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          jumpToCue();
        }
      });

      DOM.transcriptBox.appendChild(cueDiv);
    });

    activeCueIndex = -1;
  }

  /**
   * Resalta el subtítulo activo según la posición actual
   */
  function updateTranscriptCue(curTime) {
    if (!state.currentObra || !state.currentObra.transcript) return;
    const cues = state.currentObra.transcript[state.currentMode] || [];
    if (cues.length === 0) return;

    let targetIndex = -1;
    for (let i = cues.length - 1; i >= 0; i--) {
      if (curTime >= cues[i].inicioSeg) {
        targetIndex = i;
        break;
      }
    }

    if (targetIndex !== activeCueIndex && targetIndex !== -1) {
      activeCueIndex = targetIndex;

      // Actualizar clases activas
      const cueElements = DOM.transcriptBox.querySelectorAll('.nfc-transcript-cue');
      cueElements.forEach((el, idx) => {
        if (idx === targetIndex) {
          el.classList.add('active-cue');
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
          el.classList.remove('active-cue');
        }
      });

      // TTS Manual opcional (solo si el usuario lo activó explícitamente)
      if (state.ttsManualEnabled && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(cues[targetIndex].texto);
        utterance.lang = 'es-ES';
        window.speechSynthesis.speak(utterance);
      }
    }
  }

  /**
   * Retroalimentación visual de vibración háptica (EVT:VIB:<tipo>:<ms>)
   */
  function triggerHapticVisualFeedback(tipo, ms) {
    if (!DOM.hapticIndicator) return;
    const textEl = document.getElementById('nfc-haptic-text');
    if (textEl) textEl.textContent = `${tipo} (${ms} ms)`;
    DOM.hapticIndicator.style.display = 'inline-flex';

    if (hapticHideTimer) clearTimeout(hapticHideTimer);
    hapticHideTimer = setTimeout(() => {
      DOM.hapticIndicator.style.display = 'none';
    }, Math.max(1500, parseInt(ms, 10) || 1500));
  }

  /**
   * Muestra un aviso o error accionable en la barra superior
   */
  function showToastAlert(message, autoHideMs) {
    if (!DOM.toastAlert || !DOM.toastText) return;
    DOM.toastText.textContent = message;
    DOM.toastAlert.style.display = 'inline-flex';

    if (toastHideTimer) clearTimeout(toastHideTimer);
    if (autoHideMs > 0) {
      toastHideTimer = setTimeout(() => {
        hideToastAlert();
      }, autoHideMs);
    }
  }

  function hideToastAlert() {
    if (toastHideTimer) {
      clearTimeout(toastHideTimer);
      toastHideTimer = null;
    }
    if (DOM.toastAlert) {
      DOM.toastAlert.style.display = 'none';
    }
  }

  /**
   * Aviso de tarjeta desconocida (EVT:DESCONOCIDA:<uid>) sin cambiar obra
   */
  function showUnknownCardToast(uid) {
    showToastAlert(`Tarjeta no registrada (${uid}). La pieza actual se mantiene.`, 5000);
    announceAccessibility(`Tarjeta NFC no registrada: ${uid}. Se mantiene la obra actual.`);
  }

  /**
   * Aviso de error de audio (EVT:ERROR:AUDIO)
   */
  function showAudioErrorAlert() {
    showToastAlert('Error de audio en controlador: verifica la tarjeta SD o reescanea la pieza.', 0);
    announceAccessibility('Error de reproducción de audio en el controlador. Verifica la tarjeta SD o vuelve a escanear la pieza.');
  }

  /**
   * Contenido finalizado (EVT:FIN)
   */
  function handleContentFinished() {
    state.playbackState = 'PAUSE';
    DOM.statusText.textContent = 'CONTENIDO FINALIZADO';
    DOM.subtitleText.textContent = 'PULSA PLAY PARA VOLVER A ESCUCHAR';
    DOM.playBtn.classList.remove('playing');
    DOM.playBtn.setAttribute('aria-label', 'Volver a reproducir audio guía');
    DOM.playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
    announceAccessibility('Contenido finalizado. Pulsa reproducir para volver a escuchar.');
  }

  /**
   * Formatea segundos a MM:SS
   */
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Formatea segundos a M:SS legible para anuncios accesibles ("0:40", "1:18")
   */
  function formatAccessibleTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * Activa la interfaz del plugin si estaba pasiva
   */
  function activateUI() {
    if (DOM.root) {
      DOM.root.className = 'nfc-active';
      DOM.root.style.display = 'flex';
    }
  }

  /**
   * Heartbeat para mantener viva la sincronización ESP32 (CMD:HELLO cada 2s)
   */
  function startHeartbeat() {
    stopHeartbeat();
    sendSerialCommand('CMD:HELLO');
    heartbeatTimer = setInterval(() => {
      if (state.isConnected) {
        sendSerialCommand('CMD:HELLO');
      }
    }, CONFIG.heartbeatInterval);
  }

  function stopHeartbeat() {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  /**
   * Cierre limpio de la comunicación serial
   */
  async function closeSerialConnection() {
    stopHeartbeat();
    setConnectionMode(false);

    if (serialWriter) {
      try {
        await serialWriter.close();
        serialWriter.releaseLock();
      } catch (e) {}
      serialWriter = null;
    }

    if (serialReader) {
      try {
        await serialReader.cancel();
        serialReader.releaseLock();
      } catch (e) {}
      serialReader = null;
    }

    if (serialPort) {
      try {
        await serialPort.close();
      } catch (e) {}
      serialPort = null;
    }

    if (window.NfcSimulatorLog) {
      window.NfcSimulatorLog("Comunicación serial cerrada de forma limpia.", 'USB');
    }
  }

  /**
   * Conectar a puerto Web Serial a 115200 baudios
   */
  async function connectToPort(port) {
    if (port.readable) {
      serialPort = port;
      setConnectionMode(true);
      startHeartbeat();
      return;
    }

    if (serialPort && serialPort !== port) {
      await closeSerialConnection();
    }

    serialPort = port;
    try {
      await port.open({ baudRate: CONFIG.baudRate });
      setConnectionMode(true);
      startHeartbeat();

      if (window.NfcSimulatorLog) {
        window.NfcSimulatorLog("¡CONECTADO AL ESP32 A 115200 BAUDIOS!", 'USB');
      }

      // Configurar Escritor (Tx)
      const encoder = new TextEncoderStream();
      encoder.readable.pipeTo(port.writable).catch(() => {});
      serialWriter = encoder.writable.getWriter();

      // Configurar Lector (Rx)
      const textDecoder = new TextDecoderStream();
      port.readable.pipeTo(textDecoder.writable).catch(() => {});
      serialReader = textDecoder.readable.getReader();

      let buffer = '';
      try {
        while (true) {
          const { value, done } = await serialReader.read();
          if (done) break;
          if (value) {
            buffer += value;
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop(); // Guardar fragmento incompleto
            for (const line of lines) {
              const tr = line.trim();
              if (tr && (tr.startsWith('NFC_UID:') || tr.startsWith('EVT:') || tr.startsWith('POS:'))) {
                if (window.NfcSimulatorLog) {
                  window.NfcSimulatorLog(tr, 'RX');
                }
                parseSerialLine(tr);
              }
            }
          }
        }
      } catch (readError) {
        console.error('Error de lectura serial:', readError);
      } finally {
        if (serialReader) {
          try { serialReader.releaseLock(); } catch (e) {}
        }
      }
    } catch (err) {
      console.error('Error al abrir puerto Web Serial:', err);
      showToastAlert('No se pudo abrir el puerto USB. Cierra otros monitores seriales (Arduino IDE) e intenta de nuevo.', 6000);
      announceAccessibility('Error al abrir el puerto USB. Verifica que no esté ocupado por otro programa.');
      closeSerialConnection();
    }
  }

  /**
   * Inicialización de eventos Web Serial
   */
  function initSerialAPI() {
    if (!('serial' in navigator)) {
      console.warn('Web Serial API no soportada en este navegador.');
      if (DOM.serialWarnPill) DOM.serialWarnPill.style.display = 'inline-block';
      if (DOM.headerUsbBtn) {
        DOM.headerUsbBtn.disabled = true;
        DOM.headerUsbBtn.title = 'Requiere Google Chrome o Microsoft Edge';
      }
      return;
    }

    // Auto-conexión a puertos previamente autorizados
    navigator.serial.getPorts().then(ports => {
      if (ports.length > 0) {
        connectToPort(ports[0]);
      }
    }).catch(err => console.error('Error al consultar puertos:', err));

    // Conexión en caliente
    navigator.serial.addEventListener('connect', (event) => {
      announceAccessibility('Dispositivo ESP32 conectado por puerto USB.');
      connectToPort(event.target);
    });

    // Desconexión en caliente
    navigator.serial.addEventListener('disconnect', (event) => {
      if (serialPort === event.target) {
        announceAccessibility('Controlador ESP32 desconectado físicamente.');
        closeSerialConnection();
      }
    });
  }

  // API expuesta globalmente bajo window.NfcPlugin
  window.NfcPlugin = {
    init: init,

    // Simula una trama recibida desde el ESP32 o un comando enviado
    simulateCommand: function (line) {
      if (typeof line !== 'string') return;
      const tr = line.trim();
      if (tr.startsWith('CMD:')) {
        sendSerialCommand(tr);
      } else {
        parseSerialLine(tr);
      }
    },

    // Activa una obra en el simulador mock
    simulateCardScan: function (obraId, nombre) {
      activateUI();
      MockHardware.startMockObra(obraId, nombre);
    },

    // Emparejar nuevo puerto serial físicamente
    requestHardwareConnection: async function () {
      if (!('serial' in navigator)) {
        showToastAlert('Tu navegador no soporta Web Serial. Usa Google Chrome o Microsoft Edge.', 5000);
        return;
      }
      try {
        if (DOM.headerUsbBtn) DOM.headerUsbBtn.disabled = true;
        const port = await navigator.serial.requestPort();
        await connectToPort(port);
      } catch (err) {
        console.warn('Selección de puerto cancelada por el usuario.', err);
      } finally {
        if (DOM.headerUsbBtn) DOM.headerUsbBtn.disabled = false;
      }
    },

    // Abrir modal de ayuda accesible
    openHelp: openHelpModal,

    // Obtener estado actual
    getState: function () {
      return { ...state };
    }
  };

  // Autoejecución al cargar el DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
