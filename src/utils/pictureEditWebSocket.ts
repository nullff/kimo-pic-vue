export type PictureEditMessageType =
  | 'INFO'
  | 'ERROR'
  | 'ENTER_EDIT'
  | 'EXIT_EDIT'
  | 'EDIT_ACTION'

export type PictureEditAction = 'ZOOM_IN' | 'ZOOM_OUT' | 'ROTATE_LEFT' | 'ROTATE_RIGHT'

export interface PictureEditRequestMessage {
  /** 消息类型，例如 "ENTER_EDIT", "EXIT_EDIT", "EDIT_ACTION" */
  type: PictureEditMessageType
  /** 执行的编辑动作 */
  editAction?: PictureEditAction
}

export interface PictureEditResponseMessage {
  /** 消息类型，例如 "INFO", "ERROR", "ENTER_EDIT", "EXIT_EDIT", "EDIT_ACTION" */
  type: PictureEditMessageType
  /** 信息 */
  message?: string
  /** 执行的编辑动作 */
  editAction?: PictureEditAction
  /** 用户信息 */
  user?: API.UserVO
}

interface PictureEditSocketEventMap {
  open: Event
  close: CloseEvent
  error: Event
  message: PictureEditResponseMessage
  INFO: PictureEditResponseMessage
  ERROR: PictureEditResponseMessage
  ENTER_EDIT: PictureEditResponseMessage
  EXIT_EDIT: PictureEditResponseMessage
  EDIT_ACTION: PictureEditResponseMessage
}

type PictureEditSocketEventType = keyof PictureEditSocketEventMap

type PictureEditSocketEventData =
  | Event
  | CloseEvent
  | PictureEditResponseMessage
  | undefined

type EventHandler<K extends PictureEditSocketEventType> = (
  data?: PictureEditSocketEventMap[K],
) => void

/**
 * 图片协同编辑 WebSocket 工具类
 *
 * 使用同源地址经 Vite 代理转发到后端（/api/ws/picture/edit），
 * 支持事件注册、消息发送，以及异常断开后的指数退避自动重连。
 */
export default class PictureEditWebSocket {
  private pictureId: string
  private socket: WebSocket | null = null
  private eventHandlers: Record<string, Set<EventHandler<PictureEditSocketEventType>>> = {}
  private reconnectAttempts = 0
  private reconnectTimer: number | undefined
  private manuallyClosed = false

  constructor(pictureId: string | number) {
    this.pictureId = String(pictureId)
  }

  connect() {
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return
    }
    this.manuallyClosed = false
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const url = `${protocol}://${window.location.host}/api/ws/picture/edit?pictureId=${encodeURIComponent(this.pictureId)}`
    const socket = new WebSocket(url)
    this.socket = socket
    socket.binaryType = 'blob'

    socket.onopen = () => {
      this.reconnectAttempts = 0
      this.triggerEvent('open')
    }

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as PictureEditResponseMessage
        this.triggerEvent(message.type, message)
        this.triggerEvent('message', message)
      } catch {
        // 忽略无法解析的消息
      }
    }

    socket.onclose = (event) => {
      this.triggerEvent('close', event)
      this.scheduleReconnect()
    }

    socket.onerror = (event) => {
      this.triggerEvent('error', event)
    }
  }

  disconnect() {
    this.manuallyClosed = true
    if (this.reconnectTimer !== undefined) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = undefined
    }
    if (this.socket) {
      this.socket.onopen = null
      this.socket.onmessage = null
      this.socket.onclose = null
      this.socket.onerror = null
      if (
        this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING
      ) {
        this.socket.close()
      }
      this.socket = null
    }
  }

  sendMessage(message: PictureEditRequestMessage) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message))
      return true
    }
    return false
  }

  on<K extends PictureEditSocketEventType>(type: K, handler: EventHandler<K>) {
    if (!this.eventHandlers[type]) {
      this.eventHandlers[type] = new Set()
    }
    this.eventHandlers[type].add(handler as EventHandler<PictureEditSocketEventType>)
    return () => this.off(type, handler)
  }

  off<K extends PictureEditSocketEventType>(type: K, handler: EventHandler<K>) {
    this.eventHandlers[type]?.delete(handler as EventHandler<PictureEditSocketEventType>)
  }

  private scheduleReconnect() {
    if (this.manuallyClosed || this.reconnectTimer !== undefined) {
      return
    }
    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 15000)
    this.reconnectAttempts += 1
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = undefined
      if (this.manuallyClosed) {
        return
      }
      this.connect()
    }, delay)
  }

  private triggerEvent(type: string, data?: unknown) {
    this.eventHandlers[type]?.forEach((handler) =>
      handler(data as PictureEditSocketEventData),
    )
  }
}
