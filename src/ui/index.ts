import FPS from './fps'
import Bag from './bag'
import Terrain from '../terrain'
import Block from '../terrain/mesh/block'
import Control from '../control'
import { Mode } from '../player'
import Joystick from './joystick'
import { isMobile } from '../utils'
import * as THREE from 'three'

export default class UI {
  constructor(terrain: Terrain, control: Control) {
    this.gameControl = control
    this.fps = new FPS()
    this.bag = new Bag()
    this.joystick = new Joystick(control)

    this.crossHair.className = 'cross-hair'
    this.crossHair.innerHTML = '+'
    document.body.appendChild(this.crossHair)

    if (isMobile) {
      this.pauseButton = document.createElement('button')
      this.pauseButton.className = 'mobile-pause hidden'
      this.pauseButton.type = 'button'
      this.pauseButton.textContent = 'Ⅱ'
      this.pauseButton.setAttribute('aria-label', 'Pause game')
      this.pauseButton.addEventListener('click', () => {
        this.gameControl.velocity.set(0, 0, 0)
        control.downKeys = { a: false, d: false, w: false, s: false }
        this.onPause()
      })
      document.body.appendChild(this.pauseButton)
    }

    this.play?.addEventListener('click', () => {
      if (this.play?.innerHTML === 'Start Game') {
        this.onPlay()
        terrain.noise.seed = Math.random()
        terrain.noise.stoneSeed = Math.random()
        terrain.noise.treeSeed = Math.random()
        terrain.noise.coalSeed = Math.random()
        terrain.noise.leafSeed = Math.random()
        terrain.customBlocks = []
        terrain.initBlocks()
        terrain.generate()
        terrain.camera.position.y = 40
        control.player.setMode(Mode.walking)
      }
      !isMobile && control.control.lock()
    })

    this.save?.addEventListener('click', () => {
      if (this.save?.innerHTML === 'Save & Exit') {
        window.localStorage.setItem('block', JSON.stringify(terrain.customBlocks))
        window.localStorage.setItem('seed', JSON.stringify(terrain.noise.seed))
        window.localStorage.setItem(
          'position',
          JSON.stringify({
            x: terrain.camera.position.x,
            y: terrain.camera.position.y,
            z: terrain.camera.position.z
          })
        )
        this.onExit()
        this.onSave()
      } else {
        const savedSeed = window.localStorage.getItem('seed')
        if (savedSeed === null) {
          this.onLoadUnavailable()
          return
        }
        terrain.noise.seed = Number(savedSeed)
        const customBlocks =
          (JSON.parse(window.localStorage.getItem('block') || 'null') as Block[]) ?? []
        terrain.customBlocks = customBlocks
        terrain.initBlocks()
        terrain.generate()
        const position = JSON.parse(
          window.localStorage.getItem('position') || 'null'
        ) as { x: number; y: number; z: number } | null
        if (position) {
          terrain.camera.position.set(position.x, position.y, position.z)
        }
        this.onPlay()
        this.onLoad()
        !isMobile && control.control.lock()
      }
    })

    this.feature?.addEventListener('click', () => {
      this.features?.classList.remove('hidden')
    })

    this.worldArchitectButton?.addEventListener('click', () => {
      this.menu?.classList.add('hidden')
      this.worldArchitect?.classList.remove('hidden')
    })

    this.worldArchitectBack?.addEventListener('click', () => {
      this.worldArchitect?.classList.add('hidden')
      this.menu?.classList.remove('hidden')
    })

    this.generateWorldIdea?.addEventListener('click', async () => {
      const button = this.generateWorldIdea
      if (!button) return
      const prompt = this.worldPrompt?.value.trim() ?? ''
      if (prompt.length < 8) {
        if (this.worldIdeaResult) {
          this.worldIdeaResult.textContent = 'Describe your world in at least 8 characters.'
        }
        return
      }

      button.disabled = true
      button.textContent = 'Designing...'
      if (this.worldIdeaResult) this.worldIdeaResult.textContent = 'Sketching your world...'

      try {
        const response = await fetch('/api/world-idea', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt })
        })
        const data = (await response.json()) as { idea?: string; error?: string }
        if (!response.ok) throw new Error(data.error ?? 'World design failed.')
        if (this.worldIdeaResult) {
          this.worldIdeaResult.textContent = data.idea ?? 'The world designer returned no concept.'
        }
      } catch (error) {
        if (this.worldIdeaResult) {
          this.worldIdeaResult.textContent =
            error instanceof Error ? error.message : 'World design is unavailable.'
        }
      } finally {
        button.disabled = false
        button.textContent = 'Generate World Concept'
      }
    })
    this.back?.addEventListener('click', () => {
      this.features?.classList.add('hidden')
    })

    this.setting?.addEventListener('click', () => {
      this.settings?.classList.remove('hidden')
    })
    this.settingBack?.addEventListener('click', () => {
      this.settings?.classList.add('hidden')
    })

    this.distanceInput?.addEventListener('input', (e: Event) => {
      if (this.distance && e.target instanceof HTMLInputElement) {
        this.distance.innerHTML = `Render distance: ${e.target.value}`
      }
    })

    this.fovInput?.addEventListener('input', (e: Event) => {
      if (this.fov && e.target instanceof HTMLInputElement) {
        this.fov.innerHTML = `Field of view: ${e.target.value}`
        control.camera.fov = parseInt(e.target.value)
        control.camera.updateProjectionMatrix()
      }
    })

    this.musicInput?.addEventListener('input', (e: Event) => {
      if (this.music && e.target instanceof HTMLInputElement) {
        const disabled = e.target.value === '0'
        control.audio.disabled = disabled
        this.music.innerHTML = `Music: ${disabled ? 'Off' : 'On'}`
      }
    })

    this.settingBack?.addEventListener('click', () => {
      if (this.distanceInput instanceof HTMLInputElement) {
        terrain.distance = parseInt(this.distanceInput.value)
        terrain.maxCount =
          (terrain.distance * terrain.chunkSize * 2 + terrain.chunkSize) ** 2 + 500
        terrain.initBlocks()
        terrain.generate()
        terrain.scene.fog = new THREE.Fog(
          0x87ceeb,
          1,
          terrain.distance * 24 + 24
        )
      }
    })

    document.body.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'e' && document.pointerLockElement) {
        !isMobile && control.control.unlock()
      }
      if (e.key === 'f') {
        if (document.fullscreenElement) {
          document.exitFullscreen()
        } else {
          document.body.requestFullscreen()
        }
      }
    })

    this.exit?.addEventListener('click', () => this.onExit())

    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement) this.onPlay()
      else this.onPause()
    })

    document.addEventListener('contextmenu', e => e.preventDefault())

    document.querySelector('canvas')?.addEventListener('click', (e: Event) => {
      e.preventDefault()
      !isMobile && control.control.lock()
    })
  }

  fps: FPS
  bag: Bag
  joystick: Joystick
  pauseButton?: HTMLButtonElement
  menu = document.querySelector('.menu')
  crossHair = document.createElement('div')

  play = document.querySelector('#play')
  gameControl: Control
  setting = document.querySelector('#setting')
  feature = document.querySelector('#feature')
  worldArchitectButton = document.querySelector<HTMLButtonElement>('#world-architect')
  worldArchitect = document.querySelector('.world-architect')
  worldArchitectBack = document.querySelector<HTMLButtonElement>('#world-architect-back')
  worldPrompt = document.querySelector<HTMLTextAreaElement>('#world-prompt')
  worldIdeaResult = document.querySelector<HTMLDivElement>('#world-idea-result')
  generateWorldIdea = document.querySelector<HTMLButtonElement>('#generate-world-idea')
  back = document.querySelector('#back')
  exit = document.querySelector('#exit')
  save = document.querySelector('#save')

  saveModal = document.querySelector('.save-modal')
  loadModal = document.querySelector('.load-modal')
  settings = document.querySelector('.settings')
  features = document.querySelector('.features')
  github = document.querySelector('.github')

  distance = document.querySelector('#distance')
  distanceInput = document.querySelector('#distance-input')
  fov = document.querySelector('#fov')
  fovInput = document.querySelector('#fov-input')
  music = document.querySelector('#music')
  musicInput = document.querySelector('#music-input')
  settingBack = document.querySelector('#setting-back')

  onPlay = () => {
    isMobile && this.joystick.init()
    this.menu?.classList.add('hidden')
    this.menu?.classList.remove('start')
    this.play && (this.play.innerHTML = 'Resume')
    this.crossHair.classList.remove('hidden')
    this.github && this.github.classList.add('hidden')
    this.feature?.classList.add('hidden')
    this.pauseButton?.classList.remove('hidden')
  }

  onPause = () => {
    this.gameControl.velocity.set(0, 0, 0)
    this.menu?.classList.remove('hidden')
    this.crossHair.classList.add('hidden')
    this.save && (this.save.innerHTML = 'Save & Exit')
    this.github && this.github.classList.remove('hidden')
    this.pauseButton?.classList.add('hidden')
  }

  onExit = () => {
    this.menu?.classList.add('start')
    this.play && (this.play.innerHTML = 'Start Game')
    this.save && (this.save.innerHTML = 'Load World')
    this.feature?.classList.remove('hidden')
    this.pauseButton?.classList.add('hidden')
  }

  onSave = () => {
    this.saveModal?.classList.remove('hidden')
    setTimeout(() => this.saveModal?.classList.add('show'))
    setTimeout(() => this.saveModal?.classList.remove('show'), 1000)
    setTimeout(() => this.saveModal?.classList.add('hidden'), 1350)
  }

  onLoad = () => {
    this.loadModal?.classList.remove('hidden')
    setTimeout(() => this.loadModal?.classList.add('show'))
    setTimeout(() => this.loadModal?.classList.remove('show'), 1000)
    setTimeout(() => this.loadModal?.classList.add('hidden'), 1350)
  }

  onLoadUnavailable = () => {
    if (this.loadModal) {
      this.loadModal.textContent = 'No saved world found on this device.'
      this.loadModal.classList.remove('hidden')
      this.loadModal.classList.add('show')
      setTimeout(() => {
        this.loadModal?.classList.remove('show')
        this.loadModal?.classList.add('hidden')
        if (this.loadModal) this.loadModal.textContent = 'World loaded!'
      }, 1800)
    }
  }

  update = () => this.fps.update()
}
