// Background Music Player & Cyber Glass Weather Engine for Security Blog
// Features: Vinyl Record HUD, Fine Cyber Rain, Delicate Glass Condensation & Trickling Water Droplets,
// Branching Jagged Lightning Arcs, Gapless SPA Audio, and Foolproof Autoplay System.
// Performance Optimized: Delta-Time Physics, Zero-Allocation Loop, Hardware GPU Layer, Single-Init SPA Router.

interface Track {
  id: number
  file: string
  title: string
  artist: string
  src: string
}

const FALLBACK_PLAYLIST: Track[] = [
  {
    id: 0,
    file: "Tình Yêu Mới - Chillies (Official Audio) - (320 Kbps).mp3",
    title: "Tình Yêu Mới (Studio HQ)",
    artist: "Chillies",
    src: "static/music/T%C3%ACnh%20Y%C3%AAu%20M%E1%BB%9Bi%20-%20Chillies%20(Official%20Audio)%20-%20(320%20Kbps).mp3",
  },
  {
    id: 1,
    file: "Tình Yêu Mới - Chillies (Official Performance Video) [DZyeMmeQo-U].mp3",
    title: "Tình Yêu Mới (Live Performance)",
    artist: "Chillies",
    src: "static/music/T%C3%ACnh%20Y%C3%AAu%20M%E1%BB%9Bi%20-%20Chillies%20(Official%20Performance%20Video)%20%5BDZyeMmeQo-U%5D.mp3",
  },
  {
    id: 2,
    file: "Chờ Anh Nhé (feat. Hoàng Rob) [0chK12qHGfM].mp3",
    title: "Chờ Anh Nhé (feat. Hoàng Rob)",
    artist: "Hoàng Rob",
    src: "static/music/Ch%E1%BB%9D%20Anh%20Nh%C3%A9%20(feat.%20Ho%C3%A0ng%20Rob)%20%5B0chK12qHGfM%5D.mp3",
  },
  {
    id: 3,
    file: "GIẤC MƠ KHÁC - CHILLIES (Official Music Video) [WfGn1yTL8TI].mp3",
    title: "GIẤC MƠ KHÁC",
    artist: "CHILLIES",
    src: "static/music/GI%E1%BA%A4C%20M%C6%A0%20KH%C3%81C%20-%20CHILLIES%20(Official%20Music%20Video)%20%5BWfGn1yTL8TI%5D.mp3",
  },
  {
    id: 4,
    file: "Hạnh Phúc Mới (Cover) - Sơn Tùng M-TP x TUYENVU「Lo - Fi Version by 1 9 6 7」_ Audio Lyrics - (320 Kbps).mp3",
    title: "Hạnh Phúc Mới (Cover) (Studio HQ)",
    artist: "Sơn Tùng M-TP x TUYENVU",
    src: "static/music/H%E1%BA%A1nh%20Ph%C3%BAc%20M%E1%BB%9Bi%20(Cover)%20-%20S%C6%A1n%20T%C3%B9ng%20M-TP%20x%20TUYENVU%E3%80%8CLo%20-%20Fi%20Version%20by%201%209%206%207%E3%80%8D_%20Audio%20Lyrics%20-%20(320%20Kbps).mp3",
  },
]

interface BgmGlobalState {
  audio: HTMLAudioElement
  playlist: Track[]
  currentIndex: number
  isPlaying: boolean
  isMuted: boolean
  volume: number
  mode: "all" | "one" | "shuffle"
  hasUserInteracted: boolean
  initialized: boolean
}

// 1. 3D Multi-Plane Falling Rain Streak
interface RainStreak {
  x: number
  y: number
  z: number // 0.18 (far) -> 1.0 (near camera)
  len: number
  speed: number
  vxOffset: number
}

// 1b. 3D Perspective Ground/Surface Splash Ring & Crown
interface RainSplash {
  active: boolean
  x: number
  y: number
  life: number
  maxLife: number
  maxRx: number
  z: number
  p1vx: number
  p1vy: number
  p2vx: number
  p2vy: number
}

// 2. Glass water droplets (3D condensation beads on screen, trickling down)
interface GlassDrop {
  x: number
  y: number
  startY: number
  r: number
  alpha: number
  isDripping: boolean
  dripDelay: number
  speed: number
  wigglePhase: number
  wiggleSpeed: number
}

// 3. Branching Lightning Bolt
interface LightningSegment {
  x1: number
  y1: number
  x2: number
  y2: number
  width: number
}

interface ActiveLightning {
  segments: LightningSegment[]
  startTime: number
  duration: number
  rootX: number
  rootY: number
}

// 4. Cozy Drifting Snowflakes
interface Snowflake {
  x: number
  y: number
  r: number
  speedY: number
  driftSpeed: number
  swayPhase: number
  swaySpeed: number
  swayAmp: number
  alpha: number
}

type WeatherMode = "rain" | "snow" | "off"

class CyberWeatherEngine {
  canvas: HTMLCanvasElement | null = null
  ctx: CanvasRenderingContext2D | null = null
  animFrameId: number | null = null
  isInitialized: boolean = false
  lastTime: number = 0

  // Weather Mode: "rain" | "snow" | "off"
  weatherMode: WeatherMode = "rain"

  // Audio Engines for Rain & Christmas Noel Ambience
  rainAudio: HTMLAudioElement | null = null
  christmasAudio: HTMLAudioElement | null = null
  isSoundRunning: boolean = false

  // Atmospheric Particles (Pre-allocated Static Pools)
  farStreaks: RainStreak[] = []
  midStreaks: RainStreak[] = []
  nearStreaks: RainStreak[] = []
  splashes: RainSplash[] = []
  splashCursor: number = 0
  glassDrops: GlassDrop[] = []
  snowflakes: Snowflake[] = []
  activeLightning: ActiveLightning | null = null

  width: number = 0
  height: number = 0
  dpr: number = 1
  isMobile: boolean = false
  isDark: boolean = true
  isReducedMotion: boolean = false
  isOverlayPaused: boolean = false

  nextLightningTime: number = 0
  frameCounter: number = 0
  isTabVisible: boolean = true
  resizeTimeout: ReturnType<typeof setTimeout> | null = null
  isScrolling: boolean = false
  scrollTimeout: ReturnType<typeof setTimeout> | null = null
  lastScrollY: number = 0
  scrollVelocity: number = 0
  pointerOffsetTarget: number = 0
  pointerOffset: number = 0
  lastRenderTime: number = 0
  adaptiveInterval: number = 16.7
  slowFramesCount: number = 0

  constructor() {
    const savedMode = localStorage.getItem("weather_mode") as WeatherMode | null
    if (savedMode === "rain" || savedMode === "snow" || savedMode === "off") {
      this.weatherMode = savedMode
    } else {
      const legacy = localStorage.getItem("weather_active")
      this.weatherMode = legacy === "false" ? "off" : "rain"
    }
    this.syncThemeCache()
    this.isReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  }

  get isWeatherActive(): boolean {
    return this.weatherMode !== "off"
  }

  syncThemeCache = () => {
    this.isDark = document.documentElement.getAttribute("saved-theme") !== "light"
  }

  shouldRunLoop(): boolean {
    return (
      this.weatherMode !== "off" &&
      this.isTabVisible &&
      !this.isReducedMotion &&
      !this.isOverlayPaused
    )
  }

  startLoop() {
    if (!this.shouldRunLoop() || this.animFrameId !== null) return
    this.lastTime = 0
    this.lastRenderTime = 0
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  stopLoop() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
    this.lastTime = 0
  }

  setOverlayPaused(paused: boolean) {
    this.isOverlayPaused = paused
    if (paused) {
      this.stopLoop()
    } else if (this.shouldRunLoop()) {
      this.startLoop()
    }
  }

  initDOM() {
    const canvas = document.getElementById("weather-rain-canvas") as HTMLCanvasElement | null
    if (!canvas) return

    const canvasChanged = this.canvas !== canvas || !this.ctx
    this.canvas = canvas
    this.syncThemeCache()
    this.lastScrollY = window.scrollY || 0

    if (canvasChanged) {
      this.ctx = canvas.getContext("2d", { alpha: true })
      this.resize(true)
    }

    window.removeEventListener("resize", this.handleResize)
    window.addEventListener("resize", this.handleResize, { passive: true })

    window.removeEventListener("scroll", this.handleScroll)
    window.addEventListener("scroll", this.handleScroll, { passive: true })

    window.removeEventListener("pointermove", this.handlePointerMove)
    if (!this.isMobile) {
      window.addEventListener("pointermove", this.handlePointerMove, { passive: true })
    }

    document.removeEventListener("visibilitychange", this.handleVisibility)
    document.addEventListener("visibilitychange", this.handleVisibility)

    document.removeEventListener("themechange", this.syncThemeCache)
    document.addEventListener("themechange", this.syncThemeCache)

    if (this.weatherMode !== "off") {
      this.canvas.classList.add("is-active")
      this.startLoop()
    } else {
      this.canvas.classList.remove("is-active")
      this.stopLoop()
    }

    this.updateButtons()
    this.updateSnowman()
  }

  handlePointerMove = (e: PointerEvent) => {
    if (this.isMobile || this.width <= 0) return
    const norm = e.clientX / this.width - 0.5
    this.pointerOffsetTarget = norm * 1.4
  }

  handleScroll = () => {
    const nowY = window.scrollY || 0
    const dy = nowY - this.lastScrollY
    this.lastScrollY = nowY
    this.scrollVelocity = Math.max(-24, Math.min(24, this.scrollVelocity + dy * 0.12))

    this.isScrolling = true
    if (this.scrollTimeout) clearTimeout(this.scrollTimeout)
    this.scrollTimeout = setTimeout(() => {
      this.isScrolling = false
    }, 110)
  }

  handleVisibility = () => {
    this.isTabVisible = !document.hidden
    if (this.shouldRunLoop()) {
      this.startLoop()
    } else {
      this.stopLoop()
    }
  }

  handleResize = () => {
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout)
    this.resizeTimeout = setTimeout(() => {
      this.resize(false)
    }, 150)
  }

  private seedPools() {
    const w = this.width
    const h = this.height
    const farCount = this.isMobile ? 26 : 55
    const midCount = this.isMobile ? 20 : 40
    const nearCount = this.isMobile ? 10 : 22

    this.farStreaks = []
    for (let i = 0; i < farCount; i++) {
      const z = 0.18 + Math.random() * 0.2
      this.farStreaks.push({
        x: Math.random() * (w + 140) - 70,
        y: Math.random() * h,
        z,
        len: 8 + Math.random() * 6,
        speed: 7 + Math.random() * 4,
        vxOffset: (Math.random() - 0.5) * 0.18,
      })
    }

    this.midStreaks = []
    for (let i = 0; i < midCount; i++) {
      const z = 0.42 + Math.random() * 0.28
      this.midStreaks.push({
        x: Math.random() * (w + 160) - 80,
        y: Math.random() * h,
        z,
        len: 16 + Math.random() * 10,
        speed: 14 + Math.random() * 6,
        vxOffset: (Math.random() - 0.5) * 0.26,
      })
    }

    this.nearStreaks = []
    for (let i = 0; i < nearCount; i++) {
      const z = 0.75 + Math.random() * 0.25
      this.nearStreaks.push({
        x: Math.random() * (w + 180) - 90,
        y: Math.random() * h,
        z,
        len: 28 + Math.random() * 16,
        speed: 23 + Math.random() * 8,
        vxOffset: (Math.random() - 0.5) * 0.35,
      })
    }

    const splashCount = this.isMobile ? 8 : 18
    this.splashes = []
    this.splashCursor = 0
    for (let i = 0; i < splashCount; i++) {
      this.splashes.push({
        active: false,
        x: 0,
        y: 0,
        life: 0,
        maxLife: 16,
        maxRx: 10,
        z: 0.7,
        p1vx: 0,
        p1vy: 0,
        p2vx: 0,
        p2vy: 0,
      })
    }

    const dropCount = this.isMobile ? 4 : 6
    this.glassDrops = []
    for (let i = 0; i < dropCount; i++) {
      const y = Math.random() * h
      this.glassDrops.push({
        x: Math.random() * w,
        y,
        startY: y,
        r: 1.0 + Math.random() * 1.25,
        alpha: 0.34 + Math.random() * 0.24,
        isDripping: Math.random() < 0.22,
        dripDelay: Math.floor(60 + Math.random() * 220),
        speed: 1.05 + Math.random() * 1.25,
        wigglePhase: Math.random() * Math.PI * 2,
        wiggleSpeed: 0.04 + Math.random() * 0.04,
      })
    }

    const flakeCount = this.isMobile ? 24 : 46
    this.snowflakes = []
    for (let i = 0; i < flakeCount; i++) {
      const depth = Math.random()
      this.snowflakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.0 + depth * 2.1,
        speedY: 0.65 + depth * 1.2,
        driftSpeed: -0.3 + (Math.random() - 0.5) * 0.35,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.02,
        swayAmp: 0.6 + depth * 0.8,
        alpha: 0.35 + depth * 0.55,
      })
    }
  }

  resize(forceSeed: boolean = false) {
    if (!this.canvas) return
    const prevW = this.width
    const prevH = this.height
    const prevMobile = this.isMobile

    this.width = window.innerWidth
    this.height = window.innerHeight
    this.isMobile = this.width <= 800 || (navigator.hardwareConcurrency ?? 8) <= 4
    this.dpr = Math.min(window.devicePixelRatio || 1, this.isMobile ? 1 : 1.5)
    this.adaptiveInterval = this.isMobile ? 28 : 16.7

    this.canvas.width = Math.round(this.width * this.dpr)
    this.canvas.height = Math.round(this.height * this.dpr)
    this.canvas.style.width = `${this.width}px`
    this.canvas.style.height = `${this.height}px`

    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    }

    if (
      forceSeed ||
      this.farStreaks.length === 0 ||
      prevMobile !== this.isMobile ||
      Math.abs(prevW - this.width) > 120 ||
      Math.abs(prevH - this.height) > 120
    ) {
      this.seedPools()
    }
  }

  private spawnSplash(x: number, y: number, z: number) {
    if (this.splashes.length === 0) return
    const sp = this.splashes[this.splashCursor]
    this.splashCursor = (this.splashCursor + 1) % this.splashes.length
    sp.active = true
    sp.x = x
    sp.y = y
    sp.life = 0
    sp.maxLife = 12 + Math.random() * 6
    sp.maxRx = 6 + z * 8
    sp.z = z
    sp.p1vx = -(0.6 + Math.random() * 0.8) * z
    sp.p1vy = -(1.4 + Math.random() * 1.1) * z
    sp.p2vx = (0.6 + Math.random() * 0.8) * z
    sp.p2vy = -(1.3 + Math.random() * 1.1) * z
  }

  initRainAudio() {
    if (this.rainAudio) return
    try {
      this.rainAudio = new Audio()
      this.rainAudio.preload = "none"
      this.rainAudio.src = resolveAssetUrl("static/music/rain-ambient.mp3")
      this.rainAudio.loop = true
      const masterVol = window.__bgm_player?.volume ?? 0.7
      const isMuted = window.__bgm_player?.isMuted ?? false
      this.rainAudio.volume = isMuted ? 0 : Math.min(0.5, masterVol * 0.5)
      this.rainAudio.muted = isMuted
    } catch (e) {
      console.warn("[Weather] Rain audio init error:", e)
    }
  }

  initChristmasAudio() {
    if (this.christmasAudio) return
    try {
      this.christmasAudio = new Audio()
      this.christmasAudio.preload = "none"
      this.christmasAudio.src = resolveAssetUrl("static/music/christmas-ambient.mp3")
      this.christmasAudio.loop = true
      const masterVol = window.__bgm_player?.volume ?? 0.7
      const isMuted = window.__bgm_player?.isMuted ?? false
      this.christmasAudio.volume = isMuted ? 0 : Math.min(0.42, masterVol * 0.42)
      this.christmasAudio.muted = isMuted
    } catch (e) {
      console.warn("[Weather] Christmas audio init error:", e)
    }
  }

  syncVolume() {
    const masterVol = window.__bgm_player?.volume ?? 0.7
    const isMuted = window.__bgm_player?.isMuted ?? false
    if (this.rainAudio) {
      this.rainAudio.volume = isMuted ? 0 : Math.min(0.5, masterVol * 0.5)
      this.rainAudio.muted = isMuted
    }
    if (this.christmasAudio) {
      this.christmasAudio.volume = isMuted ? 0 : Math.min(0.42, masterVol * 0.42)
      this.christmasAudio.muted = isMuted
    }
  }

  setMode(mode: WeatherMode) {
    this.weatherMode = mode
    localStorage.setItem("weather_mode", mode)
    localStorage.setItem("weather_active", mode !== "off" ? "true" : "false")

    if (mode === "rain") {
      if (this.canvas) this.canvas.classList.add("is-active")
      this.stopChristmasSound()
      this.startRainSound()
      this.scheduleNextLightning()
    } else if (mode === "snow") {
      if (this.canvas) this.canvas.classList.add("is-active")
      this.stopRainSound()
      this.startChristmasSound()
      this.activeLightning = null
    } else {
      if (this.canvas) this.canvas.classList.remove("is-active")
      this.stopAllAudio()
      this.activeLightning = null
      this.stopLoop()
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, this.width, this.height)
      }
    }

    this.updateButtons()
    this.updateSnowman()

    if (this.shouldRunLoop()) {
      this.startLoop()
    }
  }

  cycleMode() {
    if (this.weatherMode === "rain") {
      this.setMode("snow")
    } else if (this.weatherMode === "snow") {
      this.setMode("off")
    } else {
      this.setMode("rain")
    }
  }

  start() {
    this.setMode(this.weatherMode === "off" ? "rain" : this.weatherMode)
  }

  stop(save: boolean = true) {
    this.setMode("off")
    if (!save) localStorage.removeItem("weather_mode")
  }

  toggle() {
    this.cycleMode()
  }

  updateButtons() {
    const quickBtn = document.getElementById("bgm-quick-weather")
    const quickIcon = quickBtn?.querySelector(".weather-icon-indicator") as HTMLElement | null

    const btnRain = document.getElementById("weather-btn-rain")
    const btnSnow = document.getElementById("weather-btn-snow")
    const btnOff = document.getElementById("weather-btn-off")

    // Update Quick Pill button
    if (quickBtn) {
      quickBtn.classList.remove("is-weather-on", "is-rain-mode", "is-snow-mode")
      if (this.weatherMode === "rain") {
        quickBtn.classList.add("is-weather-on", "is-rain-mode")
        quickBtn.title = "Thời tiết: Mưa 3D & tia sét (Đang bật) - Bấm để chuyển sang Tuyết rơi"
        if (quickIcon) quickIcon.textContent = "🌧️"
      } else if (this.weatherMode === "snow") {
        quickBtn.classList.add("is-weather-on", "is-snow-mode")
        quickBtn.title = "Thời tiết: Tuyết rơi & Giáng sinh (Đang bật) - Bấm để tắt"
        if (quickIcon) quickIcon.textContent = "❄️"
      } else {
        quickBtn.title = "Thời tiết: Đang tắt - Bấm để bật Mưa 3D"
        if (quickIcon) quickIcon.textContent = "☁️"
      }
    }

    // Update Modal selector chips
    const setChip = (btn: HTMLElement | null, active: boolean, type: string) => {
      if (!btn) return
      btn.classList.remove("is-active", "is-rain", "is-snow", "is-off")
      if (active) {
        btn.classList.add("is-active", `is-${type}`)
      }
    }

    setChip(btnRain, this.weatherMode === "rain", "rain")
    setChip(btnSnow, this.weatherMode === "snow", "snow")
    setChip(btnOff, this.weatherMode === "off", "off")
  }

  updateSnowman() {
    const snowman = document.getElementById("cyber-snowman-corner")
    if (snowman) {
      if (this.weatherMode === "snow") {
        snowman.classList.add("is-active")
      } else {
        snowman.classList.remove("is-active")
      }
    }
  }

  startRainSound() {
    if (this.weatherMode !== "rain") return
    this.stopChristmasSound()
    this.initRainAudio()
    if (this.rainAudio && this.rainAudio.paused) {
      this.rainAudio
        .play()
        .then(() => {
          this.isSoundRunning = true
        })
        .catch((e) => {
          console.log("[Weather] Rain audio waiting for gesture unlock:", e)
        })
    }
  }

  stopRainSound() {
    if (this.rainAudio && !this.rainAudio.paused) {
      this.rainAudio.pause()
    }
  }

  startChristmasSound() {
    if (this.weatherMode !== "snow") return
    this.stopRainSound()
    this.initChristmasAudio()
    if (this.christmasAudio && this.christmasAudio.paused) {
      this.christmasAudio
        .play()
        .then(() => {
          this.isSoundRunning = true
        })
        .catch((e) => {
          console.log("[Weather] Christmas audio waiting for gesture unlock:", e)
        })
    }
  }

  stopChristmasSound() {
    if (this.christmasAudio && !this.christmasAudio.paused) {
      this.christmasAudio.pause()
    }
  }

  stopAllAudio() {
    this.stopRainSound()
    this.stopChristmasSound()
    this.isSoundRunning = false
  }

  startWeatherAudio() {
    if (this.weatherMode === "rain") {
      this.startRainSound()
    } else if (this.weatherMode === "snow") {
      this.startChristmasSound()
    }
  }

  scheduleNextLightning() {
    const delay = 18000 + Math.random() * 24000
    this.nextLightningTime = Date.now() + delay
  }

  // Lightweight Fractal Lightning Bolt (Zero Gaussian Blur Overhead)
  triggerLightning() {
    if (this.weatherMode !== "rain") return

    const rootX = this.width * (0.2 + Math.random() * 0.6)
    const rootY = 0
    const endX = rootX + (Math.random() - 0.5) * 400
    const endY = this.height * (0.65 + Math.random() * 0.35)

    const segments: LightningSegment[] = []

    const createBolt = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      roughness: number,
      depth: number,
      width: number
    ) => {
      const dist = Math.hypot(x2 - x1, y2 - y1)
      if (depth >= 4 || dist < 22) {
        segments.push({ x1, y1, x2, y2, width })
        return
      }

      const angle = Math.atan2(y2 - y1, x2 - x1)
      const normal = angle + Math.PI / 2
      const offset = (Math.random() - 0.5) * roughness

      const midX = (x1 + x2) / 2 + Math.cos(normal) * offset
      const midY = (y1 + y2) / 2 + Math.sin(normal) * offset

      createBolt(x1, y1, midX, midY, roughness * 0.55, depth + 1, width)
      createBolt(midX, midY, x2, y2, roughness * 0.55, depth + 1, width)

      if (depth < 3 && Math.random() < 0.28) {
        const branchAngle = angle + (Math.random() - 0.5) * 0.9
        const branchLen = 40 + Math.random() * 90
        const bx = midX + Math.cos(branchAngle) * branchLen
        const by = midY + Math.sin(branchAngle) * branchLen
        createBolt(midX, midY, bx, by, roughness * 0.45, depth + 2, width * 0.6)
      }
    }

    createBolt(rootX, rootY, endX, endY, 150, 0, 2.0)

    this.activeLightning = {
      segments,
      startTime: Date.now(),
      duration: 220,
      rootX,
      rootY,
    }

    this.scheduleNextLightning()
  }

  private renderRainLayer(
    ctx: CanvasRenderingContext2D,
    pool: RainStreak[],
    wind: number,
    dt: number,
    lineWidth: number,
    strokeStyle: string,
    canSplash: boolean
  ) {
    const w = this.width
    const h = this.height
    const invW = w > 0 ? 1 / w : 0
    const scrollShift = this.scrollVelocity
    const ptr = this.pointerOffset

    ctx.lineWidth = lineWidth
    ctx.strokeStyle = strokeStyle
    ctx.beginPath()

    for (let i = 0; i < pool.length; i++) {
      const s = pool[i]
      // 3D perspective fan + pointer parallax + wind
      const perspectiveTilt = (s.x * invW - 0.5) * 1.4 * s.z
      const dx = (wind * s.z + s.vxOffset + perspectiveTilt + ptr * s.z) * (s.len * 0.075)
      const dy = s.len

      ctx.moveTo(s.x, s.y)
      ctx.lineTo(s.x + dx, s.y + dy)

      s.x += (wind * s.z + s.vxOffset + ptr * 0.6 * s.z) * dt
      s.y += s.speed * dt - scrollShift * 0.35 * s.z

      const floorY = canSplash ? h - (1 - s.z) * 85 : h + 10
      if (s.y > floorY) {
        if (canSplash && Math.random() < (this.isMobile ? 0.25 : 0.4)) {
          this.spawnSplash(s.x, floorY, s.z)
        }
        s.y = -s.len - Math.random() * 30
        s.x = Math.random() * (w + 180) - 90
      } else if (s.y < -s.len - 60) {
        s.y = floorY - 5
        s.x = Math.random() * (w + 180) - 90
      }
      if (s.x < -100) s.x = w + 80
      else if (s.x > w + 100) s.x = -80
    }
    ctx.stroke()
  }

  // Leak-Proof Single-rAF Loop with Adaptive Frame Budget & Zero GC Allocations
  loop = (timestamp: number) => {
    this.animFrameId = null
    if (!this.shouldRunLoop()) {
      this.lastTime = 0
      return
    }

    const targetInterval = this.isScrolling ? 36 : this.adaptiveInterval
    const deltaSinceRender = timestamp - this.lastRenderTime
    if (deltaSinceRender < targetInterval) {
      this.animFrameId = requestAnimationFrame(this.loop)
      return
    }

    const frameStart = performance.now()
    this.lastRenderTime = timestamp

    if (!this.lastTime) this.lastTime = timestamp
    const elapsed = timestamp - this.lastTime
    this.lastTime = timestamp
    const dt = Math.min(Math.max(elapsed / 16.67, 0.5), 2.4)

    this.frameCounter++
    this.pointerOffset += (this.pointerOffsetTarget - this.pointerOffset) * 0.08
    this.scrollVelocity *= 0.82
    if (Math.abs(this.scrollVelocity) < 0.05) this.scrollVelocity = 0

    const ctx = this.ctx
    if (ctx && this.canvas) {
      ctx.clearRect(0, 0, this.width, this.height)

      if (this.weatherMode === "rain") {
        if (Date.now() >= this.nextLightningTime) {
          this.triggerLightning()
        }

        // ==========================================
        // 1. WARM AMBER-WHITE LIGHTNING BOLT (Dual-Pass, Zero Blur)
        // ==========================================
        if (this.activeLightning) {
          const lElapsed = Date.now() - this.activeLightning.startTime
          if (lElapsed > this.activeLightning.duration) {
            this.activeLightning = null
          } else {
            let alpha = 1.0
            if (lElapsed < 40) alpha = 1.0
            else if (lElapsed < 80) alpha = 0.25
            else if (lElapsed < 140) alpha = 0.85
            else alpha = Math.max(0, 0.85 * (1 - (lElapsed - 140) / 80))

            if (alpha > 0.02) {
              ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.045})`
              ctx.fillRect(0, 0, this.width, this.height)

              ctx.lineCap = "round"
              ctx.lineJoin = "round"
              ctx.strokeStyle = `rgba(253, 211, 77, ${alpha * 0.48})`
              ctx.lineWidth = 3.0
              ctx.beginPath()
              for (let i = 0; i < this.activeLightning.segments.length; i++) {
                const seg = this.activeLightning.segments[i]
                ctx.moveTo(seg.x1, seg.y1)
                ctx.lineTo(seg.x2, seg.y2)
              }
              ctx.stroke()

              ctx.strokeStyle = `rgba(255, 251, 235, ${alpha * 0.92})`
              ctx.lineWidth = 1.0
              ctx.stroke()
            }
          }
        }

        // ==========================================
        // 2. 3D MULTI-PLANE PARALLAX RAIN (3 Batched Stroke Calls)
        // ==========================================
        const wind = -2.2 + Math.sin(timestamp * 0.00035) * 0.85
        const isDark = this.isDark

        // Far Depth Plane
        this.renderRainLayer(
          ctx,
          this.farStreaks,
          wind,
          dt,
          0.65,
          isDark ? "rgba(203, 213, 225, 0.16)" : "rgba(120, 113, 108, 0.16)",
          false
        )

        // Mid Depth Plane
        this.renderRainLayer(
          ctx,
          this.midStreaks,
          wind,
          dt,
          1.05,
          isDark ? "rgba(226, 232, 240, 0.28)" : "rgba(100, 116, 139, 0.24)",
          true
        )

        // Near Depth Plane (Amber-Gold Rim Specular Highlight)
        this.renderRainLayer(
          ctx,
          this.nearStreaks,
          wind,
          dt,
          1.55,
          isDark ? "rgba(253, 224, 155, 0.42)" : "rgba(180, 83, 9, 0.26)",
          true
        )

        // ==========================================
        // 3. 3D FORESHORTENED SURFACE SPLASH RINGS & MICRO-DROPLETS
        // ==========================================
        let hasActiveSplash = false
        for (let i = 0; i < this.splashes.length; i++) {
          if (this.splashes[i].active) {
            hasActiveSplash = true
            break
          }
        }
        if (hasActiveSplash) {
          ctx.lineWidth = 0.85
          ctx.strokeStyle = isDark ? "rgba(253, 224, 155, 0.34)" : "rgba(180, 83, 9, 0.26)"
          ctx.beginPath()
          for (let i = 0; i < this.splashes.length; i++) {
            const sp = this.splashes[i]
            if (!sp.active) continue
            sp.life += dt
            if (sp.life >= sp.maxLife) {
              sp.active = false
              continue
            }
            const t = sp.life / sp.maxLife
            const rx = Math.max(1.2, sp.maxRx * (0.25 + t * 0.85))
            const ry = rx * 0.28
            ctx.moveTo(sp.x + rx, sp.y)
            ctx.ellipse(sp.x, sp.y, rx, ry, 0, 0, Math.PI * 2)
          }
          ctx.stroke()

          // Micro-splash crown beads
          ctx.fillStyle = isDark ? "rgba(255, 251, 235, 0.45)" : "rgba(180, 83, 9, 0.32)"
          ctx.beginPath()
          for (let i = 0; i < this.splashes.length; i++) {
            const sp = this.splashes[i]
            if (!sp.active) continue
            const t = sp.life / sp.maxLife
            if (t > 0.72) continue
            const grav = 0.22 * sp.life * sp.life
            const p1x = sp.x + sp.p1vx * sp.life
            const p1y = sp.y + sp.p1vy * sp.life + grav
            const p2x = sp.x + sp.p2vx * sp.life
            const p2y = sp.y + sp.p2vy * sp.life + grav
            const pr = 0.9 * sp.z * (1 - t)
            if (pr > 0.2) {
              ctx.moveTo(p1x + pr, p1y)
              ctx.arc(p1x, p1y, pr, 0, Math.PI * 2)
              ctx.moveTo(p2x + pr, p2y)
              ctx.arc(p2x, p2y, pr, 0, Math.PI * 2)
            }
          }
          ctx.fill()
        }

        // ==========================================
        // 4. 3D GLASS CONDENSATION DROPLETS & WET TRAILS (Zero Allocation)
        // ==========================================
        // Pass A: Wet Trails
        ctx.lineWidth = 0.65
        ctx.strokeStyle = isDark ? "rgba(253, 230, 178, 0.16)" : "rgba(120, 113, 108, 0.16)"
        ctx.beginPath()
        for (let d = 0; d < this.glassDrops.length; d++) {
          const drop = this.glassDrops[d]
          if (drop.isDripping && drop.y > drop.startY + 4) {
            ctx.moveTo(drop.x, drop.startY)
            ctx.lineTo(drop.x, drop.y)
          }
        }
        ctx.stroke()

        // Pass B: Subtle Dark Bottom Volume Crescent (3D Bead Depth)
        ctx.fillStyle = isDark ? "rgba(0, 0, 0, 0.42)" : "rgba(68, 64, 60, 0.18)"
        ctx.beginPath()
        for (let d = 0; d < this.glassDrops.length; d++) {
          const drop = this.glassDrops[d]
          if (!drop.isDripping) {
            drop.dripDelay -= dt
            if (drop.dripDelay <= 0) {
              drop.isDripping = true
              drop.startY = drop.y
            }
          } else {
            drop.y += drop.speed * dt
            drop.x += Math.sin(drop.wigglePhase) * (0.22 * dt)
            drop.wigglePhase += drop.wiggleSpeed * dt
          }

          if (drop.y > this.height + 15) {
            drop.y = Math.random() * (this.height * 0.35)
            drop.startY = drop.y
            drop.x = Math.random() * this.width
            drop.isDripping = false
            drop.dripDelay = Math.floor(90 + Math.random() * 240)
          }

          ctx.moveTo(drop.x + drop.r * 1.05, drop.y + drop.r * 0.32)
          ctx.arc(drop.x, drop.y + drop.r * 0.32, drop.r * 1.05, 0, Math.PI * 2)
        }
        ctx.fill()

        // Pass C: Droplet Meniscus Body
        ctx.fillStyle = isDark ? "rgba(254, 243, 199, 0.24)" : "rgba(148, 163, 184, 0.28)"
        ctx.beginPath()
        for (let d = 0; d < this.glassDrops.length; d++) {
          const drop = this.glassDrops[d]
          ctx.moveTo(drop.x + drop.r, drop.y)
          ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2)
        }
        ctx.fill()

        // Pass D: Specular Highlights (Top-left Glint)
        ctx.fillStyle = isDark ? "rgba(255, 251, 235, 0.8)" : "rgba(255, 255, 255, 0.85)"
        ctx.beginPath()
        for (let d = 0; d < this.glassDrops.length; d++) {
          const drop = this.glassDrops[d]
          const hr = Math.max(0.35, drop.r * 0.3)
          ctx.moveTo(drop.x - drop.r * 0.28 + hr, drop.y - drop.r * 0.28)
          ctx.arc(drop.x - drop.r * 0.28, drop.y - drop.r * 0.28, hr, 0, Math.PI * 2)
        }
        ctx.fill()
      } else if (this.weatherMode === "snow") {
        // ==========================================
        // 5. RENDER REALISTIC FALLING SNOW (Zero Heap Alloc)
        // ==========================================
        ctx.fillStyle = this.isDark ? "rgba(254, 243, 199, 0.2)" : "rgba(148, 163, 184, 0.22)"
        ctx.beginPath()
        for (let i = 0; i < this.snowflakes.length; i++) {
          const f = this.snowflakes[i]
          if (f.r > 2.0) {
            ctx.moveTo(f.x + f.r * 1.85, f.y)
            ctx.arc(f.x, f.y, f.r * 1.85, 0, Math.PI * 2)
          }
        }
        ctx.fill()

        ctx.fillStyle = this.isDark ? "rgba(255, 255, 255, 0.88)" : "rgba(100, 116, 139, 0.72)"
        ctx.beginPath()
        for (let i = 0; i < this.snowflakes.length; i++) {
          const f = this.snowflakes[i]
          f.swayPhase += f.swaySpeed * dt
          f.x += (f.driftSpeed + Math.sin(f.swayPhase) * f.swayAmp) * dt
          f.y += f.speedY * dt

          if (f.y > this.height + 10) {
            f.y = -10
            f.x = Math.random() * (this.width + 100) - 50
          }
          if (f.x > this.width + 50) f.x = -30
          else if (f.x < -50) f.x = this.width + 30

          ctx.moveTo(f.x + f.r, f.y)
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        }
        ctx.fill()
      }
    }

    // Adaptive frame-budget throttling if device takes > 6ms to render canvas
    const renderCost = performance.now() - frameStart
    if (renderCost > 6) {
      this.slowFramesCount++
      if (this.slowFramesCount >= 3) {
        this.adaptiveInterval = Math.min(34, this.adaptiveInterval + 4)
        this.slowFramesCount = 0
      }
    } else {
      this.slowFramesCount = 0
    }

    if (this.shouldRunLoop()) {
      this.animFrameId = requestAnimationFrame(this.loop)
    }
  }
}

// 5. Dynamic Undulating Audio Soundwave Line (Sóng âm uốn lượn)
class SoundwaveEngine {
  canvas: HTMLCanvasElement | null = null
  ctx: CanvasRenderingContext2D | null = null
  animId: number | null = null
  phase: number = 0
  currentAmp: number = 2.0
  targetAmp: number = 2.0
  isRunning: boolean = false

  init() {
    this.canvas = document.getElementById("bgm-soundwave-canvas") as HTMLCanvasElement | null
    if (!this.canvas) return
    this.ctx = this.canvas.getContext("2d")
    this.resize()
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    this.loop()
  }

  stop() {
    this.isRunning = false
    if (this.animId) {
      cancelAnimationFrame(this.animId)
      this.animId = null
    }
  }

  resize() {
    if (!this.canvas) return
    const rect = this.canvas.parentElement?.getBoundingClientRect()
    const w = rect && rect.width > 0 ? Math.floor(rect.width) : 380
    this.canvas.width = w
    this.canvas.height = 34
    this.canvas.style.width = `${w}px`
    this.canvas.style.height = `34px`
  }

  loop = () => {
    if (!this.isRunning) return

    const modal = document.getElementById("bgm-modal-backdrop")
    // Only execute render pass when modal is open to ensure zero background CPU usage
    if (!modal || modal.style.display === "none") {
      this.stop()
      return
    }

    this.animId = requestAnimationFrame(this.loop)

    if (!this.canvas || !this.ctx) {
      this.canvas = document.getElementById("bgm-soundwave-canvas") as HTMLCanvasElement | null
      if (this.canvas) {
        this.ctx = this.canvas.getContext("2d")
        this.resize()
      }
      return
    }

    const ctx = this.ctx
    const w = this.canvas.width
    const h = this.canvas.height
    if (w <= 0 || h <= 0) return

    const midY = h / 2
    const isPlaying = window.__bgm_player?.isPlaying ?? false

    // Smooth amplitude transitions (lerp)
    this.targetAmp = isPlaying ? 9.5 : 1.2
    this.currentAmp += (this.targetAmp - this.currentAmp) * 0.08

    if (isPlaying) {
      this.phase += 0.075
    } else {
      this.phase += 0.015
    }

    ctx.clearRect(0, 0, w, h)

    const segments = 60
    const step = w / segments

    // 1. Primary glowing undulating wave line (Cyber Amber-Gold #f5b82e, zero shadowBlur overhead)
    ctx.beginPath()
    for (let i = 0; i <= segments; i++) {
      const x = i * step
      const taper = Math.sin((i / segments) * Math.PI)
      const y =
        midY +
        Math.sin(i * 0.25 + this.phase) * (this.currentAmp * taper) +
        Math.sin(i * 0.12 - this.phase * 0.75) * (this.currentAmp * 0.45 * taper)

      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.lineWidth = 4.5
    ctx.strokeStyle = "rgba(245, 184, 46, 0.22)"
    ctx.stroke()

    ctx.lineWidth = 2.0
    ctx.strokeStyle = "#f5b82e"
    ctx.stroke()

    // 2. Secondary translucent harmonic wave line (Warm Gold/Copper)
    ctx.beginPath()
    ctx.lineWidth = 1.2
    ctx.strokeStyle = "rgba(251, 191, 36, 0.38)"

    for (let i = 0; i <= segments; i++) {
      const x = i * step
      const taper = Math.sin((i / segments) * Math.PI)
      const y =
        midY +
        Math.sin(i * 0.32 - this.phase * 1.3) * (this.currentAmp * 0.65 * taper) +
        Math.cos(i * 0.16 + this.phase * 0.6) * (this.currentAmp * 0.35 * taper)

      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

export {}

declare global {
  interface Window {
    __bgm_player?: BgmGlobalState
    __cyber_weather?: CyberWeatherEngine
    __soundwave_engine?: SoundwaveEngine
    __bgm_initialized?: boolean
  }
}

function getBasePath(): string {
  const b = document.body?.dataset?.basepath || ""
  return b.replace(/\/$/, "")
}

function resolveAssetUrl(relPath: string): string {
  const base = getBasePath()
  const clean = relPath.replace(/^\/+/, "")
  return base ? `${base}/${clean}` : `/${clean}`
}

function formatTime(secs: number): string {
  if (isNaN(secs) || secs < 0) return "00:00"
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`
}

function initBgmPlayer() {
  if (typeof window === "undefined" || !document.body) return

  // 1. Initialize Global Singleton Audio Player with lazy preloading (0 initial network lag)
  if (!window.__bgm_player) {
    const audio = new Audio()
    audio.preload = "none"

    const savedVol = parseFloat(localStorage.getItem("bgm_vol") || "0.7")
    const savedMode = (localStorage.getItem("bgm_mode") || "all") as "all" | "one" | "shuffle"

    audio.volume = isNaN(savedVol) ? 0.7 : Math.max(0, Math.min(1, savedVol))

    window.__bgm_player = {
      audio,
      playlist: [...FALLBACK_PLAYLIST],
      currentIndex: 0,
      isPlaying: false,
      isMuted: false,
      volume: audio.volume,
      mode: savedMode,
      hasUserInteracted: false,
      initialized: false,
    }

    audio.addEventListener("play", () => {
      if (window.__bgm_player) window.__bgm_player.isPlaying = true
      updatePlayVisuals(true)
      hideAutoplayPrompt()
    })

    audio.addEventListener("playing", () => {
      if (window.__bgm_player) window.__bgm_player.isPlaying = true
      updatePlayVisuals(true)
      hideAutoplayPrompt()
    })

    audio.addEventListener("pause", () => {
      if (window.__bgm_player) window.__bgm_player.isPlaying = false
      updatePlayVisuals(false)
    })

    audio.addEventListener("ended", () => {
      if (!window.__bgm_player) return
      if (window.__bgm_player.mode === "one") {
        audio.currentTime = 0
        audio.play().catch(() => {})
      } else {
        playNextTrack()
      }
    })

    audio.addEventListener("timeupdate", () => {
      updateProgress()
    })

    audio.addEventListener("loadedmetadata", () => {
      updateDurationDisplay()
    })

    localStorage.removeItem("bgm_user_paused")
    setupFirstGestureTrigger()

    // Progressive Staggered Loading
    setTimeout(() => {
      fetch(resolveAssetUrl("static/music/playlist.json"))
        .then((res) => (res.ok ? res.json() : null))
        .then((data: Track[]) => {
          if (Array.isArray(data) && data.length > 0 && window.__bgm_player) {
            window.__bgm_player.playlist = data
            renderTracklist()
            updatePillInfo()
          }
        })
        .catch(() => {})

      loadTrack(0, true)
      attemptAutoplay()
    }, 300)
  }

  // 2. Render DOM Elements immediately (zero lag layout)
  ensurePlayerDom()
  updatePlayVisuals(window.__bgm_player.isPlaying)
  updatePillInfo()
  renderTracklist()

  // 3. Staggered Weather Canvas & Soundwave Engine Start
  if (!window.__cyber_weather) {
    window.__cyber_weather = new CyberWeatherEngine()
  }
  if (!window.__soundwave_engine) {
    window.__soundwave_engine = new SoundwaveEngine()
  }
  setTimeout(() => {
    window.__cyber_weather?.initDOM()
    window.__soundwave_engine?.init()
  }, 200)
}

function loadTrack(index: number, autoPlay: boolean = true) {
  const p = window.__bgm_player
  if (!p || p.playlist.length === 0) return

  if (index < 0) index = p.playlist.length - 1
  if (index >= p.playlist.length) index = 0

  p.currentIndex = index
  localStorage.setItem("bgm_idx", String(index))

  const track = p.playlist[index]
  const fullSrc = resolveAssetUrl(track.src)

  if (p.audio.src !== fullSrc && !p.audio.src.endsWith(encodeURI(track.file))) {
    p.audio.src = fullSrc
  }

  updatePillInfo()
  renderTracklist()

  if (autoPlay) {
    p.audio.play().then(() => {
      p.isPlaying = true
      updatePlayVisuals(true)
      hideAutoplayPrompt()
      if (window.__cyber_weather && window.__cyber_weather.isWeatherActive) {
        window.__cyber_weather.startWeatherAudio()
      }
    }).catch(() => {
      attemptAutoplay()
    })
  }
}

function playNextTrack() {
  const p = window.__bgm_player
  if (!p || p.playlist.length === 0) return

  if (p.mode === "shuffle") {
    let nextIdx = p.currentIndex
    if (p.playlist.length > 1) {
      while (nextIdx === p.currentIndex) {
        nextIdx = Math.floor(Math.random() * p.playlist.length)
      }
    }
    loadTrack(nextIdx, true)
  } else {
    loadTrack(p.currentIndex + 1, true)
  }
}

function playPrevTrack() {
  const p = window.__bgm_player
  if (!p || p.playlist.length === 0) return
  if (p.audio.currentTime > 3) {
    p.audio.currentTime = 0
    return
  }
  loadTrack(p.currentIndex - 1, true)
}

function togglePlayPause() {
  const p = window.__bgm_player
  if (!p) return

  hideAutoplayPrompt()

  if (p.audio.paused) {
    p.audio.muted = false
    p.audio.volume = p.volume > 0 ? p.volume : 0.7
    p.audio.play().then(() => {
      p.isPlaying = true
      updatePlayVisuals(true)
      if (window.__cyber_weather && window.__cyber_weather.isWeatherActive) {
        window.__cyber_weather.startWeatherAudio()
      }
    }).catch((err) => {
      console.warn("[BGM] Play error:", err)
    })
  } else {
    p.audio.pause()
    p.isPlaying = false
    updatePlayVisuals(false)
  }
}

function attemptAutoplay() {
  const p = window.__bgm_player
  if (!p) return

  p.audio.muted = false
  p.audio.volume = p.volume > 0 ? p.volume : 0.7

  const playPromise = p.audio.play()
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        p.isPlaying = true
        updatePlayVisuals(true)
        hideAutoplayPrompt()
        if (window.__cyber_weather && window.__cyber_weather.isWeatherActive) {
          window.__cyber_weather.startWeatherAudio()
        }
      })
      .catch((err) => {
        console.log("[BGM] Autoplay policy held unmuted playback. Starting active timeline:", err)
        p.audio.muted = true
        p.audio.play().then(() => {
          p.isPlaying = true
          updatePlayVisuals(true)
        }).catch(() => {})

        showAutoplayPrompt()
        setupFirstGestureTrigger()
      })
  }
}

function setupFirstGestureTrigger() {
  const events = ["click", "pointerdown", "mousedown", "touchstart", "keydown", "wheel"]

  const unlockAndPlay = () => {
    const p = window.__bgm_player
    if (p) {
      p.audio.muted = false
      p.audio.volume = p.volume > 0 ? p.volume : 0.7
      p.audio.play().then(() => {
        p.isPlaying = true
        updatePlayVisuals(true)
        hideAutoplayPrompt()
      }).catch(() => {})
    }

    if (window.__cyber_weather && window.__cyber_weather.isWeatherActive) {
      window.__cyber_weather.startWeatherAudio()
    }

    removeListeners()
  }

  const removeListeners = () => {
    events.forEach((evt) => {
      window.removeEventListener(evt, unlockAndPlay, true)
      document.removeEventListener(evt, unlockAndPlay, true)
    })
  }

  events.forEach((evt) => {
    window.addEventListener(evt, unlockAndPlay, { passive: true, capture: true })
    document.addEventListener(evt, unlockAndPlay, { passive: true, capture: true })
  })

  const promptBtn = document.getElementById("bgm-prompt-btn")
  const promptBanner = document.getElementById("bgm-autoplay-prompt")
  promptBtn?.addEventListener("click", (e) => {
    e.stopPropagation()
    unlockAndPlay()
  })
  promptBanner?.addEventListener("click", () => {
    unlockAndPlay()
  })
}

function showAutoplayPrompt() {
  const prompt = document.getElementById("bgm-autoplay-prompt")
  if (prompt) {
    prompt.style.display = "flex"
  }
}

function hideAutoplayPrompt() {
  const prompt = document.getElementById("bgm-autoplay-prompt")
  if (prompt) {
    prompt.style.display = "none"
  }
}

// 4. UI DOM Construction & Binding
function ensurePlayerDom() {
  let root = document.getElementById("quartz-bgm-root")
  if (!root) {
    root = document.createElement("div")
    root.id = "quartz-bgm-root"
    root.className = "quartz-bgm"
    root.setAttribute("data-persist", "true")

    root.innerHTML = `
      <!-- Ambient Rain Canvas & Glass Water Simulation -->
      <canvas id="weather-rain-canvas" class="weather-rain-canvas"></canvas>

      <!-- Interactive Christmas Snowman in Screen Corner (Tuyết rơi & Noel) -->
      <div class="cyber-snowman-corner" id="cyber-snowman-corner" title="⛄ Chạm vào tớ để nhảy múa!">
        <div class="snowman-tooltip">Merry Christmas! 🎄✨</div>
        <svg class="snowman-svg" viewBox="0 0 120 140" width="86" height="100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Ground Snow Drift -->
          <ellipse cx="60" cy="133" rx="46" ry="7" fill="rgba(255, 255, 255, 0.55)" />
          <ellipse cx="60" cy="131" rx="36" ry="5" fill="#fef3c7" />

          <!-- Left Twig Arm (Waving hello) -->
          <g class="snowman-arm-left">
            <path d="M35 88 C25 82 15 72 10 65 M15 72 L12 80 M18 70 L26 66" stroke="#854d0e" stroke-width="3" stroke-linecap="round" />
          </g>

          <!-- Right Twig Arm -->
          <g class="snowman-arm-right">
            <path d="M85 88 C95 85 106 78 112 74 M102 81 L108 86 M104 79 L100 70" stroke="#854d0e" stroke-width="3" stroke-linecap="round" />
          </g>

          <!-- Snowman Bottom Ball -->
          <circle cx="60" cy="104" r="28" fill="url(#snowGrad)" stroke="rgba(245, 184, 46, 0.45)" stroke-width="1.5" />
          <!-- Cyber Core Gold Buttons -->
          <circle cx="60" cy="95" r="2.8" fill="#f5b82e" />
          <circle cx="60" cy="106" r="2.8" fill="#fb923c" />
          <circle cx="60" cy="117" r="2.8" fill="#f5b82e" />

          <!-- Snowman Head Ball -->
          <circle cx="60" cy="62" r="20" fill="url(#snowGrad)" stroke="rgba(245, 184, 46, 0.45)" stroke-width="1.5" />

          <!-- Blushing Cheeks -->
          <ellipse cx="48" cy="68" rx="3" ry="2" fill="rgba(244, 63, 94, 0.4)" />
          <ellipse cx="72" cy="68" rx="3" ry="2" fill="rgba(244, 63, 94, 0.4)" />

          <!-- Coal Eyes with Blinking Animation -->
          <g class="snowman-eyes">
            <ellipse cx="53" cy="59" rx="2.5" ry="3" fill="#0f172a" />
            <circle cx="54" cy="58" r="0.8" fill="#ffffff" />
            <ellipse cx="67" cy="59" rx="2.5" ry="3" fill="#0f172a" />
            <circle cx="68" cy="58" r="0.8" fill="#ffffff" />
          </g>

          <!-- Glowing Carrot Nose -->
          <polygon points="60,63 59,67 43,67" fill="#f97316" stroke="#ea580c" stroke-width="0.8" />

          <!-- Friendly Smile -->
          <circle cx="53" cy="72" r="1.2" fill="#334155" />
          <circle cx="57" cy="74" r="1.2" fill="#334155" />
          <circle cx="63" cy="74" r="1.2" fill="#334155" />
          <circle cx="67" cy="72" r="1.2" fill="#334155" />

          <!-- Festive Scarf -->
          <g class="snowman-scarf">
            <path d="M42 75 C48 79 72 79 78 75 C80 81 74 86 60 86 C46 86 40 81 42 75 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="1" />
            <line x1="50" y1="76" x2="52" y2="84" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="2 2" />
            <line x1="68" y1="76" x2="66" y2="84" stroke="#ffffff" stroke-width="1.5" stroke-dasharray="2 2" />
            <!-- Fluttering Scarf Tail -->
            <path class="scarf-tail" d="M68 81 C72 88 75 97 78 106 C74 107 68 105 66 99 C66 92 67 86 68 81 Z" fill="#dc2626" />
            <line x1="72" y1="106" x2="72" y2="110" stroke="#fef08a" stroke-width="1.2" />
            <line x1="75" y1="106" x2="76" y2="110" stroke="#fef08a" stroke-width="1.2" />
          </g>

          <!-- Top Hat -->
          <g class="snowman-hat">
            <ellipse cx="60" cy="46" rx="24" ry="4.5" fill="#1e293b" stroke="#0f172a" stroke-width="1" />
            <path d="M46 44 L49 18 C49 16 52 14 60 14 C68 14 71 16 71 18 L74 44 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1" />
            <!-- Festive Hat Ribbon -->
            <path d="M48 42 L48.5 36 C54 38 66 38 71.5 36 L72 42 Z" fill="#ef4444" />
            <!-- Cyber Gold Holly -->
            <circle cx="68" cy="37" r="2.2" fill="#fbbf24" />
            <circle cx="71" cy="35" r="1.8" fill="#f43f5e" />
          </g>

          <defs>
            <linearGradient id="snowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ffffff" />
              <stop offset="70%" stop-color="#fefce8" />
              <stop offset="100%" stop-color="#fde68a" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <!-- Autoplay Unlock Prompt Banner (Cyber HUD) -->
      <div class="bgm-autoplay-prompt" id="bgm-autoplay-prompt" style="display: none;" title="Bấm vào để mở âm thanh ngay">
        <span class="prompt-pulse-dot"></span>
        <span class="prompt-text">🎵 Chạm để bật nhạc nền &amp; mưa</span>
        <button class="prompt-btn" id="bgm-prompt-btn">BẬT ▶</button>
      </div>

      <!-- Floating Vinyl Record Widget -->
      <div class="bgm-floating-widget" id="bgm-floating-widget">
        <!-- Floating Music Notes -->
        <div class="bgm-floating-notes" id="bgm-floating-notes">
          <span class="bgm-note note-1">♪</span>
          <span class="bgm-note note-2">♫</span>
          <span class="bgm-note note-3">♬</span>
        </div>

        <!-- Vinyl Disc -->
        <div class="bgm-vinyl-wrapper" id="bgm-vinyl-btn" title="Bấm để mở Trình phát nhạc Jukebox">
          <div class="bgm-radar-rings">
            <span class="radar-ring ring-1"></span>
            <span class="radar-ring ring-2"></span>
          </div>
          <div class="bgm-vinyl-disc" id="bgm-vinyl-disc">
            <div class="vinyl-groove-inner"></div>
            <div class="vinyl-center-label">
              <svg viewBox="0 0 24 24" class="vinyl-music-icon" fill="currentColor">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
              </svg>
            </div>
          </div>
          <!-- Tonearm needle -->
          <div class="bgm-tonearm" id="bgm-tonearm">
            <div class="tonearm-base"></div>
            <div class="tonearm-arm"></div>
            <div class="tonearm-head"></div>
          </div>
        </div>

        <!-- Mini HUD Pill -->
        <div class="bgm-hud-pill">
          <div class="pill-left-click" id="bgm-pill-info" title="Xem thông tin bài hát / Danh sách nhạc">
            <div class="pill-status-row">
              <span class="pill-dot"></span>
              <span class="pill-badge" id="bgm-status-badge">[BGM READY]</span>
              <div class="pill-equalizer" id="bgm-pill-eq">
                <span class="eq-bar bar-1"></span>
                <span class="eq-bar bar-2"></span>
                <span class="eq-bar bar-3"></span>
                <span class="eq-bar bar-4"></span>
              </div>
            </div>
            <div class="pill-title-marquee">
              <span class="pill-track-title" id="bgm-track-title">Tình Yêu Mới • Chillies</span>
            </div>
          </div>
          <div class="pill-actions">
            <button class="pill-btn" id="bgm-quick-play" title="Phát / Tạm dừng" aria-label="Play or Pause">
              <svg class="icon-play" viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              <svg class="icon-pause" viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
            </button>
            <button class="pill-btn" id="bgm-quick-next" title="Bài tiếp theo" aria-label="Next track">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
            </button>
            <button class="pill-btn weather-toggle-btn is-weather-on" id="bgm-quick-weather" title="Thời tiết: Bật/Đổi hiệu ứng (Mưa 🌧️ / Tuyết ❄️ / Tắt ☁️)" aria-label="Toggle Weather FX">
              <span class="weather-icon-indicator">🌧️</span>
            </button>
            <button class="pill-btn" id="bgm-quick-playlist" title="Chọn nhạc trong thư mục" aria-label="Open playlist">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Tactical Jukebox Modal / Playlist Drawer -->
      <div class="bgm-modal-backdrop" id="bgm-modal-backdrop" style="display: none;">
        <div class="bgm-modal-container" id="bgm-modal-container">
          <!-- Terminal Header -->
          <div class="bgm-modal-header">
            <div class="terminal-dots">
              <span class="dot dot-red" id="bgm-modal-dot-close"></span>
              <span class="dot dot-yellow"></span>
              <span class="dot dot-green"></span>
              <span class="terminal-path">audio://playlist/tactical-jukebox.stream</span>
            </div>
            <div class="bgm-modal-header-actions">
              <span class="bgm-hud-badge">[CYBER DECK AUDIO]</span>
              <button class="bgm-modal-close" id="bgm-modal-close-btn" title="Đóng cửa sổ">✕</button>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="bgm-modal-body">
            <!-- Spotlight: Big Vinyl & Spacious Controls -->
            <div class="bgm-spotlight">
              <div class="spotlight-vinyl-box">
                <div class="spotlight-vinyl-disc" id="bgm-spotlight-disc">
                  <div class="spotlight-vinyl-grooves"></div>
                  <div class="spotlight-center-label">
                    <svg viewBox="0 0 24 24" class="spotlight-music-icon" fill="currentColor">
                      <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                    </svg>
                  </div>
                </div>
                <div class="spotlight-tonearm" id="bgm-spotlight-tonearm">
                  <div class="tonearm-base"></div>
                  <div class="tonearm-arm"></div>
                  <div class="tonearm-head"></div>
                </div>
              </div>

              <div class="spotlight-info">
                <div class="spotlight-badge-row">
                  <span class="spotlight-status-tag" id="spotlight-status-tag">NOW PLAYING</span>
                  <span class="spotlight-format-tag">[44.1 kHz • Hi-Fi]</span>
                </div>
                <div class="spotlight-track-title" id="bgm-spotlight-title">---</div>
                <div class="spotlight-artist" id="bgm-spotlight-artist">---</div>

                <!-- Animated Undulating Music Wave Line (Sóng âm uốn lượn) -->
                <div class="bgm-soundwave-container" id="bgm-soundwave-container" title="Audio Waveform Visualizer">
                  <canvas id="bgm-soundwave-canvas" class="bgm-soundwave-canvas" height="34"></canvas>
                </div>

                <!-- Scrubbable Progress Bar -->
                <div class="bgm-progress-container" id="bgm-progress-container">
                  <div class="bgm-progress-bar" id="bgm-progress-bar">
                    <div class="bgm-progress-fill" id="bgm-progress-fill"></div>
                    <div class="bgm-progress-thumb" id="bgm-progress-thumb"></div>
                  </div>
                </div>

                <div class="bgm-time-row">
                  <span id="bgm-time-current">00:00</span>
                  <div class="spotlight-eq" id="bgm-spotlight-eq">
                    <span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <span id="bgm-time-total">00:00</span>
                </div>

                <!-- Controls Panel (Spacious 2-tier layout, no crowding) -->
                <div class="bgm-controls-panel">
                  <!-- Row 1: Primary Centered Transport Controls -->
                  <div class="bgm-transport-row">
                    <button class="bgm-step-btn" id="bgm-btn-prev" title="Bài trước (Prev)" aria-label="Previous track">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>
                    </button>
                    <button class="bgm-ctrl-play" id="bgm-btn-play" title="Phát / Tạm dừng" aria-label="Play or Pause">
                      <svg class="icon-play" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                      <svg class="icon-pause" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                    </button>
                    <button class="bgm-step-btn" id="bgm-btn-next" title="Bài tiếp (Next)" aria-label="Next track">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>
                    </button>
                  </div>

                  <!-- Row 2: Secondary Utilities (Mode, Weather Selector, Volume) -->
                  <div class="bgm-utility-row">
                    <div class="utility-left">
                      <button class="bgm-pill-chip" id="bgm-btn-mode" title="Chế độ phát">
                        <span id="bgm-mode-label">🔁 TẤT CẢ</span>
                      </button>
                      <!-- Weather Selector: 3 direct options (Mưa, Tuyết, Tắt) -->
                      <div class="bgm-weather-selector" id="bgm-weather-selector" title="Chọn hiệu ứng thời tiết">
                        <button class="weather-chip-btn" data-weather="rain" id="weather-btn-rain" title="Thời tiết Mưa kính & Sấm sét">
                          🌧️ MƯA
                        </button>
                        <button class="weather-chip-btn" data-weather="snow" id="weather-btn-snow" title="Thời tiết Tuyết rơi & Giáng sinh">
                          ❄️ TUYẾT
                        </button>
                        <button class="weather-chip-btn" data-weather="off" id="weather-btn-off" title="Tắt hiệu ứng thời tiết">
                          ☁️ TẮT
                        </button>
                      </div>
                    </div>
                    <div class="bgm-volume-box">
                      <button class="bgm-mute-btn" id="bgm-btn-mute" title="Tắt / Bật âm">
                        <span id="bgm-mute-icon">🔊</span>
                      </button>
                      <input type="range" class="bgm-volume-slider" id="bgm-volume-slider" min="0" max="1" step="0.01" value="0.7" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Playlist Section -->
            <div class="bgm-playlist-section">
              <div class="playlist-section-header">
                <div class="playlist-header-left">
                  <span class="header-prompt">&gt;&gt;</span>
                  <span class="header-text">KHO NHẠC BẢN QUYỀN (THƯ MỤC MUSIC/)</span>
                </div>
                <span class="playlist-count" id="bgm-playlist-count">5 tracks</span>
              </div>

              <div class="bgm-tracklist" id="bgm-tracklist">
                <!-- Tracks dynamically rendered -->
              </div>
            </div>
          </div>
        </div>
      </div>
    `
    document.body.appendChild(root)
    bindPlayerEvents()
  }
}

function bindPlayerEvents() {
  const vinylBtn = document.getElementById("bgm-vinyl-btn")
  const pillInfo = document.getElementById("bgm-pill-info")
  const quickPlay = document.getElementById("bgm-quick-play")
  const quickNext = document.getElementById("bgm-quick-next")
  const quickWeather = document.getElementById("bgm-quick-weather")
  const quickPlaylist = document.getElementById("bgm-quick-playlist")

  const weatherBtnRain = document.getElementById("weather-btn-rain")
  const weatherBtnSnow = document.getElementById("weather-btn-snow")
  const weatherBtnOff = document.getElementById("weather-btn-off")
  const snowmanCorner = document.getElementById("cyber-snowman-corner")

  const modalBackdrop = document.getElementById("bgm-modal-backdrop")
  const modalCloseBtn = document.getElementById("bgm-modal-close-btn")
  const modalDotClose = document.getElementById("bgm-modal-dot-close")

  const btnPlay = document.getElementById("bgm-btn-play")
  const btnPrev = document.getElementById("bgm-btn-prev")
  const btnNext = document.getElementById("bgm-btn-next")
  const btnMode = document.getElementById("bgm-btn-mode")
  const btnMute = document.getElementById("bgm-btn-mute")
  const volSlider = document.getElementById("bgm-volume-slider") as HTMLInputElement | null
  const progressBar = document.getElementById("bgm-progress-container")

  const openModal = () => {
    if (modalBackdrop) {
      modalBackdrop.style.display = "flex"
      document.body.classList.add("bgm-modal-open")
      window.__cyber_weather?.setOverlayPaused(true)
      window.__soundwave_engine?.resize()
      window.__soundwave_engine?.start()
    }
  }

  const closeModal = () => {
    if (modalBackdrop) {
      modalBackdrop.style.display = "none"
      document.body.classList.remove("bgm-modal-open")
      window.__soundwave_engine?.stop()
      if (!document.body.classList.contains("global-graph-open")) {
        window.__cyber_weather?.setOverlayPaused(false)
      }
    }
  }

  vinylBtn?.addEventListener("click", openModal)
  pillInfo?.addEventListener("click", openModal)
  quickPlaylist?.addEventListener("click", openModal)

  modalCloseBtn?.addEventListener("click", closeModal)
  modalDotClose?.addEventListener("click", closeModal)
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal()
  })

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop?.style.display === "flex") {
      closeModal()
    }
  })

  quickPlay?.addEventListener("click", (e) => {
    e.stopPropagation()
    togglePlayPause()
  })

  quickNext?.addEventListener("click", (e) => {
    e.stopPropagation()
    playNextTrack()
  })

  quickWeather?.addEventListener("click", (e) => {
    e.stopPropagation()
    if (window.__cyber_weather) {
      window.__cyber_weather.cycleMode()
    }
  })

  weatherBtnRain?.addEventListener("click", (e) => {
    e.stopPropagation()
    window.__cyber_weather?.setMode("rain")
  })

  weatherBtnSnow?.addEventListener("click", (e) => {
    e.stopPropagation()
    window.__cyber_weather?.setMode("snow")
  })

  weatherBtnOff?.addEventListener("click", (e) => {
    e.stopPropagation()
    window.__cyber_weather?.setMode("off")
  })

  snowmanCorner?.addEventListener("click", (e) => {
    e.stopPropagation()
    snowmanCorner.classList.remove("is-bouncing")
    void snowmanCorner.offsetWidth // Trigger reflow for re-animation
    snowmanCorner.classList.add("is-bouncing")
    setTimeout(() => {
      snowmanCorner.classList.remove("is-bouncing")
    }, 650)
  })

  btnPlay?.addEventListener("click", togglePlayPause)
  btnPrev?.addEventListener("click", playPrevTrack)
  btnNext?.addEventListener("click", playNextTrack)

  btnMode?.addEventListener("click", () => {
    const p = window.__bgm_player
    if (!p) return
    if (p.mode === "all") p.mode = "one"
    else if (p.mode === "one") p.mode = "shuffle"
    else p.mode = "all"

    localStorage.setItem("bgm_mode", p.mode)
    updateModeDisplay()
  })

  volSlider?.addEventListener("input", (e) => {
    const p = window.__bgm_player
    if (!p) return
    const val = parseFloat((e.target as HTMLInputElement).value)
    p.volume = val
    p.audio.volume = val
    p.isMuted = val === 0
    localStorage.setItem("bgm_vol", String(val))
    updateVolumeIcon()

    if (window.__cyber_weather) {
      window.__cyber_weather.syncVolume()
    }
  })

  btnMute?.addEventListener("click", () => {
    const p = window.__bgm_player
    if (!p) return
    p.isMuted = !p.isMuted
    if (p.isMuted) {
      p.audio.volume = 0
      if (volSlider) volSlider.value = "0"
    } else {
      const v = p.volume > 0 ? p.volume : 0.7
      p.audio.volume = v
      if (volSlider) volSlider.value = String(v)
    }
    updateVolumeIcon()

    if (window.__cyber_weather) {
      window.__cyber_weather.syncVolume()
    }
  })

  progressBar?.addEventListener("click", (e) => {
    const p = window.__bgm_player
    if (!p || !p.audio.duration) return
    const rect = progressBar.getBoundingClientRect()
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    p.audio.currentTime = pos * p.audio.duration
  })
}

// 5. Visual State Updaters
function updatePlayVisuals(isPlaying: boolean) {
  const modalContainer = document.getElementById("bgm-modal-container")
  const widget = document.getElementById("bgm-floating-widget")
  const disc1 = document.getElementById("bgm-vinyl-disc")
  const disc2 = document.getElementById("bgm-spotlight-disc")
  const tonearm1 = document.getElementById("bgm-tonearm")
  const tonearm2 = document.getElementById("bgm-spotlight-tonearm")
  const notes = document.getElementById("bgm-floating-notes")
  const pillEq = document.getElementById("bgm-pill-eq")
  const spotEq = document.getElementById("bgm-spotlight-eq")
  const quickPlay = document.getElementById("bgm-quick-play")
  const btnPlay = document.getElementById("bgm-btn-play")
  const statusBadge = document.getElementById("bgm-status-badge")
  const statusTag = document.getElementById("spotlight-status-tag")

  if (isPlaying) {
    modalContainer?.classList.add("is-playing")
    widget?.classList.add("is-playing")
    disc1?.classList.add("is-spinning")
    disc2?.classList.add("is-spinning")
    tonearm1?.classList.add("is-active", "is-playing")
    tonearm2?.classList.add("is-active", "is-playing")
    notes?.classList.add("is-active", "is-playing")
    pillEq?.classList.add("is-playing", "is-active")
    spotEq?.classList.add("is-playing", "is-active")
    quickPlay?.classList.add("is-playing")
    btnPlay?.classList.add("is-playing")

    if (statusBadge) statusBadge.textContent = "[BGM ACTIVE]"
    if (statusTag) {
      statusTag.textContent = "NOW PLAYING"
      statusTag.className = "spotlight-status-tag tag-playing"
    }
  } else {
    modalContainer?.classList.remove("is-playing")
    widget?.classList.remove("is-playing")
    disc1?.classList.remove("is-spinning")
    disc2?.classList.remove("is-spinning")
    tonearm1?.classList.remove("is-active", "is-playing")
    tonearm2?.classList.remove("is-active", "is-playing")
    notes?.classList.remove("is-active", "is-playing")
    pillEq?.classList.remove("is-playing", "is-active")
    spotEq?.classList.remove("is-playing", "is-active")
    quickPlay?.classList.remove("is-playing")
    btnPlay?.classList.remove("is-playing")

    if (statusBadge) statusBadge.textContent = "[PAUSED]"
    if (statusTag) {
      statusTag.textContent = "PAUSED"
      statusTag.className = "spotlight-status-tag tag-paused"
    }
  }
}

function updatePillInfo() {
  const p = window.__bgm_player
  if (!p || p.playlist.length === 0) return
  const track = p.playlist[p.currentIndex] || p.playlist[0]

  const trackTitle = document.getElementById("bgm-track-title")
  const spotTitle = document.getElementById("bgm-spotlight-title")
  const spotArtist = document.getElementById("bgm-spotlight-artist")

  const fullText = `${track.title} • ${track.artist}`
  if (trackTitle) trackTitle.textContent = fullText
  if (spotTitle) spotTitle.textContent = track.title
  if (spotArtist) spotArtist.textContent = track.artist

  updateModeDisplay()
  updateVolumeIcon()
}

function updateModeDisplay() {
  const p = window.__bgm_player
  const modeLabel = document.getElementById("bgm-mode-label")
  if (!p || !modeLabel) return

  if (p.mode === "all") {
    modeLabel.textContent = "🔁 TẤT CẢ"
  } else if (p.mode === "one") {
    modeLabel.textContent = "🔂 1 BÀI"
  } else {
    modeLabel.textContent = "🔀 NGẪU NHIÊN"
  }
}

function updateVolumeIcon() {
  const p = window.__bgm_player
  const icon = document.getElementById("bgm-mute-icon")
  if (!p || !icon) return

  if (p.isMuted || p.audio.volume === 0) {
    icon.textContent = "🔇"
  } else if (p.audio.volume < 0.4) {
    icon.textContent = "🔉"
  } else {
    icon.textContent = "🔊"
  }
}

function updateProgress() {
  const p = window.__bgm_player
  if (!p || !p.audio.duration) return

  const cur = p.audio.currentTime
  const dur = p.audio.duration
  const pct = Math.max(0, Math.min(100, (cur / dur) * 100))

  const fill = document.getElementById("bgm-progress-fill")
  const thumb = document.getElementById("bgm-progress-thumb")
  const curTime = document.getElementById("bgm-time-current")

  if (fill) fill.style.width = `${pct}%`
  if (thumb) thumb.style.left = `${pct}%`
  if (curTime) curTime.textContent = formatTime(cur)
}

function updateDurationDisplay() {
  const p = window.__bgm_player
  if (!p) return
  const totalTime = document.getElementById("bgm-time-total")
  if (totalTime) totalTime.textContent = formatTime(p.audio.duration)
}

function renderTracklist() {
  const p = window.__bgm_player
  const tracklist = document.getElementById("bgm-tracklist")
  const countEl = document.getElementById("bgm-playlist-count")
  if (!p || !tracklist) return

  if (countEl) countEl.textContent = `${p.playlist.length} tracks`
  tracklist.innerHTML = ""

  p.playlist.forEach((track, idx) => {
    const isCurrent = idx === p.currentIndex
    const item = document.createElement("div")
    item.className = `bgm-track-item ${isCurrent ? "is-active" : ""}`
    item.title = `Bấm để phát: ${track.title}`

    item.innerHTML = `
      <div class="track-left">
        <span class="track-num">${idx + 1 < 10 ? "0" : ""}${idx + 1}</span>
        <div class="track-status-icon">
          ${
            isCurrent
              ? `<div class="item-equalizer"><span></span><span></span><span></span></div>`
              : `<span class="track-play-icon">▶</span>`
          }
        </div>
        <div class="track-meta">
          <div class="track-title">${track.title}</div>
          <div class="track-artist">${track.artist}</div>
        </div>
      </div>
      <div class="track-right">
        <span class="track-badge">${isCurrent ? "[NOW PLAYING]" : "[PLAY]"}</span>
      </div>
    `

    item.addEventListener("click", () => {
      if (idx === p.currentIndex && !p.audio.paused) {
        togglePlayPause()
      } else {
        loadTrack(idx, true)
      }
    })

    tracklist.appendChild(item)
  })
}

// Forward wheel scrolling from explorer header/borders directly to explorer-content
function initExplorerWheelHandler() {
  const explorers = document.querySelectorAll(".explorer")
  for (const explorer of explorers) {
    if ((explorer as any).__wheel_bound) continue
    ;(explorer as any).__wheel_bound = true

    explorer.addEventListener(
      "wheel",
      (e: Event) => {
        const we = e as WheelEvent
        const target = we.target as HTMLElement | null
        if (!target) return
        const content = explorer.querySelector(".explorer-content") as HTMLElement | null
        if (!content) return

        if (!target.closest(".explorer-content")) {
          const canScrollDown = we.deltaY > 0 && content.scrollTop < content.scrollHeight - content.clientHeight
          const canScrollUp = we.deltaY < 0 && content.scrollTop > 0
          if (canScrollDown || canScrollUp) {
            content.scrollTop += we.deltaY
            we.preventDefault()
          }
        }
      },
      { passive: false }
    )
  }
}

// Auto-close mobile explorer drawer when clicking backdrop, close btn, Escape, or article link
function initMobileExplorerDrawer() {
  const closeAllMobileDrawers = () => {
    document.querySelectorAll(".explorer").forEach((exp) => {
      exp.classList.add("collapsed")
      exp.setAttribute("aria-expanded", "false")
    })
    document.documentElement.classList.remove("mobile-no-scroll")
    document.body.classList.remove("mobile-drawer-open")
    document.getElementById("quartz-body")?.classList.remove("lock-scroll")
  }

  document.querySelectorAll(".explorer").forEach((explorer) => {
    const content = explorer.querySelector(".explorer-content")
    if (content && !content.querySelector(".mobile-drawer-header")) {
      const header = document.createElement("div")
      header.className = "mobile-drawer-header"
      header.innerHTML = `
        <span class="mobile-drawer-title">📁 MỤC LỤC BÀI VIẾT</span>
        <button type="button" class="mobile-drawer-close" aria-label="Đóng mục lục">✕</button>
      `
      header.querySelector(".mobile-drawer-close")?.addEventListener("click", (e) => {
        e.stopPropagation()
        closeAllMobileDrawers()
      })
      content.prepend(header)
    }

    if (!(explorer as any).__drawer_obs_bound) {
      ;(explorer as any).__drawer_obs_bound = true
      const obs = new MutationObserver(() => {
        if (window.innerWidth > 800) {
          document.body.classList.remove("mobile-drawer-open")
          return
        }
        const isOpen =
          !explorer.classList.contains("collapsed") &&
          explorer.getAttribute("aria-expanded") === "true"
        document.body.classList.toggle("mobile-drawer-open", isOpen)
      })
      obs.observe(explorer, { attributes: true, attributeFilter: ["class", "aria-expanded"] })
    }
  })

  if (window.innerWidth <= 800) {
    closeAllMobileDrawers()
  }

  if (!(window as any).__mobile_drawer_bound) {
    ;(window as any).__mobile_drawer_bound = true
    document.addEventListener("click", (e) => {
      if (window.innerWidth > 800) return
      const target = e.target as HTMLElement | null
      if (!target) return

      const openExplorer = document.querySelector(".explorer:not(.collapsed)[aria-expanded='true']")
      if (!openExplorer) return

      const content = openExplorer.querySelector(".explorer-content")
      const toggle = openExplorer.querySelector(".mobile-explorer")

      const clickedLink = target.closest(".explorer-content a")
      const clickedOutside = content && !content.contains(target) && (!toggle || !toggle.contains(target))

      if (clickedLink || clickedOutside) {
        closeAllMobileDrawers()
      }
    })

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && window.innerWidth <= 800) {
        closeAllMobileDrawers()
      }
    })
  }
}

// Homepage Graph Performance & Fullscreen Modal Stacking Fix (Fixes Image 2 Bug)
function optimizeHomeGraphAndModal() {
  // 1. Remove hidden duplicate mini-graph on homepage so PixiJS only mounts once
  if (document.body.dataset.slug === "index") {
    document.querySelectorAll(".sidebar.right .graph > .graph-outer").forEach((el) => el.remove())
  }

  // 2. Sync fullscreen graph modal z-index & add explicit close button
  const globalOuters = document.querySelectorAll<HTMLElement>(".global-graph-outer")
  globalOuters.forEach((outer) => {
    if (!outer.querySelector(".global-graph-close-btn")) {
      const closeBtn = document.createElement("button")
      closeBtn.type = "button"
      closeBtn.className = "global-graph-close-btn"
      closeBtn.setAttribute("aria-label", "Đóng đồ thị toàn màn hình")
      closeBtn.textContent = "✕ ĐÓNG"
      outer.appendChild(closeBtn)
    }

    if ((outer as any).__modal_obs_bound) return
    ;(outer as any).__modal_obs_bound = true

    const syncModalState = () => {
      const isActive = outer.classList.contains("active")
      const sidebar = outer.closest(".sidebar") as HTMLElement | null
      if (isActive) {
        if (sidebar) sidebar.style.zIndex = "10010"
        document.body.classList.add("global-graph-open")
        window.__cyber_weather?.setOverlayPaused(true)
      } else {
        if (sidebar) sidebar.style.zIndex = ""
        document.body.classList.remove("global-graph-open")
        if (!document.body.classList.contains("bgm-modal-open")) {
          window.__cyber_weather?.setOverlayPaused(false)
        }
      }
    }

    const observer = new MutationObserver(syncModalState)
    observer.observe(outer, { attributes: true, attributeFilter: ["class"] })
    syncModalState()
    if (typeof window.addCleanup === "function") {
      window.addCleanup(() => {
        observer.disconnect()
        document.body.classList.remove("global-graph-open")
      })
    }
  })

  // 3. Mobile touch-scroll guard on embedded home graph canvas
  document.querySelectorAll<HTMLElement>(".home-graph-canvas-wrapper").forEach((wrapper) => {
    wrapper.classList.remove("is-interactive")
    if (window.innerWidth <= 800 && !wrapper.querySelector(".graph-mobile-guard")) {
      const guard = document.createElement("button")
      guard.type = "button"
      guard.className = "graph-mobile-guard"
      guard.innerHTML = "<span>👆 Chạm để tương tác đồ thị</span>"
      guard.addEventListener("click", (e) => {
        e.stopPropagation()
        wrapper.classList.add("is-interactive")
        guard.remove()
      })
      wrapper.appendChild(guard)
    }
  })
}

// 6. Robust Lifecycle hook: runs once for singleton setup, preserves continuity on SPA transitions
let bgmInitialized = false

function onNav() {
  ensurePlayerDom()

  if (!bgmInitialized) {
    bgmInitialized = true
    initBgmPlayer()
  } else {
    // On subsequent SPA page transitions, keep audio & canvas running with zero interruption
    updatePlayVisuals(window.__bgm_player?.isPlaying ?? false)
    updatePillInfo()
    renderTracklist()
    // Re-verify & re-sync weather engine canvas across notes
    window.__cyber_weather?.initDOM()
    window.__soundwave_engine?.init()
  }

  initExplorerWheelHandler()
  initMobileExplorerDrawer()
  optimizeHomeGraphAndModal()
}

document.addEventListener("nav", onNav)
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", onNav)
} else {
  onNav()
}
