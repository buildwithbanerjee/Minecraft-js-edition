import * as THREE from 'three'
import Control from '../../control'
import { Mode } from '../../player'
import { htmlToDom } from '../../utils'
import UI from './joystick.html?raw'

enum ActionKey {
  FRONT = 'front',
  LEFT = 'left',
  RIGHT = 'right',
  BACK = 'back',
  MODE = 'mode',
  JUMP = 'jump',
  UP = 'up',
  DOWN = 'down'
}

export default class Joystick {
  constructor(control: Control) {
    this.control = control
    this.euler = new THREE.Euler(0, 0, 0, 'YXZ')
  }

  control: Control
  pageX = 0
  pageY = 0
  clickX = 0
  clickY = 0
  euler: THREE.Euler
  clickTimeout?: ReturnType<typeof setTimeout>
  clickInterval?: ReturnType<typeof setInterval>
  hold = false
  initialized = false

  private emitKeyboardEvent = (key: string) => ({ key } as KeyboardEvent)

  private emitClickEvent = (button: number) => ({
    button,
    preventDefault: () => {}
  } as MouseEvent)

  private initButton = ({
    actionKey,
    key
  }: {
    actionKey: ActionKey
    key: string
  }) => {
    const button = document.querySelector(
      `#action-${actionKey}`
    ) as HTMLButtonElement | null
    if (!button) return

    button.addEventListener('pointermove', e => e.stopPropagation())
    button.addEventListener('pointerdown', e => {
      e.preventDefault()
      this.control.setMovementHandler(this.emitKeyboardEvent(key))
      button.setPointerCapture(e.pointerId)
      e.stopPropagation()
    })
    const release = (e: PointerEvent) => {
      this.control.resetMovementHandler(this.emitKeyboardEvent(key))
      e.stopPropagation()
    }
    button.addEventListener('pointerup', release)
    button.addEventListener('pointercancel', release)
    button.addEventListener('lostpointercapture', release)

    if (actionKey === ActionKey.MODE && key === 'q') {
      this.initButton({ actionKey: ActionKey.MODE, key: ' ' })
      button.addEventListener('pointerdown', () => {
        if (this.control.player.mode === Mode.flying) {
          document.querySelector('#action-down')?.classList.remove('hidden')
        } else {
          document.querySelector('#action-down')?.classList.add('hidden')
        }
      })
    }
  }

  init = () => {
    if (this.initialized) return
    this.initialized = true
    htmlToDom(UI)

    this.initButton({ actionKey: ActionKey.FRONT, key: 'w' })
    this.initButton({ actionKey: ActionKey.LEFT, key: 'a' })
    this.initButton({ actionKey: ActionKey.RIGHT, key: 'd' })
    this.initButton({ actionKey: ActionKey.BACK, key: 's' })
    this.initButton({ actionKey: ActionKey.MODE, key: 'q' })
    this.initButton({ actionKey: ActionKey.UP, key: ' ' })
    this.initButton({ actionKey: ActionKey.DOWN, key: 'Shift' })

    const slots = Array.from(
      document.querySelectorAll<HTMLButtonElement>('.mobile-slot')
    )
    slots.forEach(slot => {
      slot.addEventListener('pointerdown', e => e.stopPropagation())
      slot.addEventListener('pointermove', e => e.stopPropagation())
      slot.addEventListener('click', () => {
        const key = slot.dataset.slot
        if (!key) return
        this.control.changeHoldingBlockHandler({ key } as KeyboardEvent)
        slots.forEach(item => item.classList.toggle('selected', item === slot))
      })
    })

    document.addEventListener('pointermove', e => {
      if (this.pageX !== 0 || this.pageY !== 0) {
        this.euler.setFromQuaternion(this.control.camera.quaternion)
        this.euler.y -= 0.006 * (e.pageX - this.pageX)
        this.euler.x -= 0.006 * (e.pageY - this.pageY)
        this.euler.x = Math.max(
          -Math.PI / 2,
          Math.min(Math.PI / 2, this.euler.x)
        )
        this.control.camera.quaternion.setFromEuler(this.euler)
      }
      this.pageX = e.pageX
      this.pageY = e.pageY
      this.clickTimeout && clearTimeout(this.clickTimeout)
    })

    document.addEventListener('pointerdown', e => {
      if ((e.target as HTMLElement).closest('.joystick, .mobile-pause, .menu, .features, .settings, .button')) return
      this.clickX = e.pageX
      this.clickY = e.pageY

      this.clickTimeout = setTimeout(() => {
        if (e.pageX === this.clickX && e.pageY === this.clickY) {
          this.control.mousedownHandler(this.emitClickEvent(0))
          this.clickInterval = setInterval(() => {
            this.control.mousedownHandler(this.emitClickEvent(0))
          }, 450)
          this.hold = true
        }
      }, 450)
    })

    document.addEventListener('pointerup', e => {
      this.clickTimeout && clearTimeout(this.clickTimeout)
      this.clickInterval && clearInterval(this.clickInterval)
      if ((e.target as HTMLElement).closest('.joystick, .mobile-pause, .menu, .features, .settings, .button')) {
        this.hold = false
        this.pageX = 0
        this.pageY = 0
        return
      }

      if (!this.hold && e.pageX === this.clickX && e.pageY === this.clickY) {
        this.control.mousedownHandler(this.emitClickEvent(2))
      }
      this.hold = false
      this.pageX = 0
      this.pageY = 0
    })

    document.addEventListener('pointercancel', () => {
      this.clickTimeout && clearTimeout(this.clickTimeout)
      this.clickInterval && clearInterval(this.clickInterval)
      this.hold = false
      this.pageX = 0
      this.pageY = 0
    })
  }
}
