<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import { UserOutlined } from '@ant-design/icons-vue'
import { VueCropper } from 'vue-cropper'
import 'vue-cropper/dist/index.css'
import request from '@/request'
import { useLoginUserStore } from '@/stores/loginUser'
import { SPACE_PERMISSION_ENUM, SPACE_TYPE_ENUM } from '@/constants/space'
import {
  PICTURE_EDIT_ACTION_ENUM,
  PICTURE_EDIT_MESSAGE_TYPE_ENUM,
} from '@/constants/picture'
import PictureEditWebSocket, {
  type PictureEditAction,
  type PictureEditResponseMessage,
} from '@/utils/pictureEditWebSocket'
import { rotateImageToBlob, toLocalImageUrl } from '@/utils/image'

interface Props {
  imageUrl?: string
  picture?: API.PictureVO
  spaceId?: string | number
  space?: API.SpaceVO
}

const props = defineProps<Props>()
const emit = defineEmits<{
  success: [picture: API.PictureVO]
}>()

const loginUserStore = useLoginUserStore()

const visible = ref(false)
const loading = ref(false)
const uploading = ref(false)
const loadError = ref(false)
const aspectRatio = ref('free')
const rotation = ref(0)
const cropperImg = ref<string>()

// 协同编辑状态（仅团队空间使用）
const editingUser = ref<API.UserVO>()
const connectionStatus = ref<'idle' | 'connecting' | 'connected' | 'disconnected'>('idle')
const iAmEditing = ref(false)
const pendingActions = ref<PictureEditAction[]>([])
let websocket: PictureEditWebSocket | null = null

const cropperRef = ref<InstanceType<typeof VueCropper>>()
const originalImage = ref<HTMLImageElement>()
let rotatedObjectUrl: string | undefined
let rotateTimer: number | undefined
let loadSeq = 0

const ASPECT_RATIO_OPTIONS = [
  { label: '自由', value: 'free' },
  { label: '1:1', value: '1:1' },
  { label: '4:3', value: '4:3' },
  { label: '16:9', value: '16:9' },
  { label: '3:4', value: '3:4' },
  { label: '9:16', value: '9:16' },
]

const isTeamSpace = computed(() => props.space?.spaceType === SPACE_TYPE_ENUM.TEAM)

const hasEditPermission = computed(() => {
  const space = props.space
  if (!space || space.spaceType !== SPACE_TYPE_ENUM.TEAM) {
    return true
  }
  const permissionList = space.permissionList ?? []
  return permissionList.length === 0 || permissionList.includes(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
})

function isCurrentUser(id?: number | string) {
  return Boolean(id) && String(id) === String(loginUserStore.loginUser.id)
}

const canEnterEdit = computed(() => !editingUser.value)

const canExitEdit = computed(() => Boolean(editingUser.value && isCurrentUser(editingUser.value.id)))

const canEdit = computed(() => {
  if (!isTeamSpace.value) {
    return true
  }
  return canExitEdit.value
})

const currentAspectRatio = computed<[number, number]>(() => {
  if (aspectRatio.value === 'free') {
    return [0, 0]
  }
  const [width = 0, height = 0] = aspectRatio.value.split(':').map(Number)
  return [width, height]
})

function guessFormat(url?: string) {
  const match = url?.toLowerCase().match(/\.(jpg|jpeg|png|webp|gif|bmp)(?:[?#]|$)/)
  return match?.[1] ?? ''
}

// jpg/jpeg 输出 jpeg（白底），png/webp/gif/bmp 统一输出 png（保留透明通道）
const outputMime = computed(() => {
  const format = props.picture?.picFormat?.toLowerCase() || guessFormat(props.imageUrl)
  return format === 'jpg' || format === 'jpeg' ? 'image/jpeg' : 'image/png'
})

const outputType = computed(() => (outputMime.value === 'image/jpeg' ? 'jpeg' : 'png'))
const outputExtension = computed(() => (outputMime.value === 'image/jpeg' ? 'jpg' : 'png'))

function normalizeAngle(deg: number) {
  let value = deg % 360
  if (value > 180) {
    value -= 360
  }
  if (value <= -180) {
    value += 360
  }
  return value
}

function revokeRotatedUrl() {
  if (rotatedObjectUrl) {
    URL.revokeObjectURL(rotatedObjectUrl)
    rotatedObjectUrl = undefined
  }
}

// ===== 协同编辑（仅团队空间）=====

function resetCollaborationState() {
  editingUser.value = undefined
  iAmEditing.value = false
  pendingActions.value = []
  connectionStatus.value = 'idle'
}

function disconnectWebSocket() {
  if (websocket) {
    websocket.disconnect()
    websocket = null
  }
  resetCollaborationState()
}

function initWebsocket() {
  const pictureId = props.picture?.id
  if (!pictureId || !visible.value || !isTeamSpace.value || !hasEditPermission.value) {
    return
  }
  if (websocket) {
    websocket.disconnect()
    websocket = null
  }
  const ws = new PictureEditWebSocket(pictureId)
  websocket = ws
  connectionStatus.value = 'connecting'
  ws.on('open', handleWsOpen)
  ws.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.INFO, handleWsInfo)
  ws.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.ERROR, handleWsError)
  ws.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.ENTER_EDIT, handleWsEnterEdit)
  ws.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EXIT_EDIT, handleWsExitEdit)
  ws.on(PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION, handleWsEditAction)
  ws.on('close', handleWsClose)
  ws.connect()
}

watchEffect(() => {
  const shouldConnect =
    visible.value && isTeamSpace.value && Boolean(props.picture?.id) && hasEditPermission.value
  if (shouldConnect) {
    initWebsocket()
  } else if (websocket) {
    disconnectWebSocket()
  }
})

function handleWsOpen() {
  connectionStatus.value = 'connected'
  if (!visible.value || !isTeamSpace.value) {
    return
  }
  // 打开时无人编辑则自动进入；断线重连时若之前是自己编辑，则重新抢回编辑权
  if (iAmEditing.value || canEnterEdit.value) {
    enterEdit()
  }
}

function handleWsInfo(msg?: PictureEditResponseMessage) {
  if (!msg || !msg.message?.includes('正在编辑') || !msg.user) {
    return
  }
  // 兼容“加入时已有人在编辑”：后端用 INFO 通知当前编辑者
  editingUser.value = msg.user
  iAmEditing.value = isCurrentUser(msg.user.id)
}

function handleWsError(msg?: PictureEditResponseMessage) {
  message.error(msg?.message || '协同编辑出错，请重试')
}

function handleWsEnterEdit(msg?: PictureEditResponseMessage) {
  if (!msg?.user) {
    return
  }
  editingUser.value = msg.user
  iAmEditing.value = isCurrentUser(msg.user.id)
  if (msg.message) {
    message.info(msg.message)
  }
}

function handleWsExitEdit(msg?: PictureEditResponseMessage) {
  if (!msg?.user) {
    return
  }
  if (isCurrentUser(msg.user.id)) {
    iAmEditing.value = false
  }
  editingUser.value = undefined
  if (msg.message) {
    message.info(msg.message)
  }
}

function handleWsEditAction(msg?: PictureEditResponseMessage) {
  if (!msg?.editAction) {
    return
  }
  if (originalImage.value && !loadError.value) {
    applyRemoteAction(msg.editAction)
  } else {
    // 图片尚未加载完成时先入队，加载完成后统一回放
    pendingActions.value.push(msg.editAction)
  }
}

function applyRemoteAction(action: PictureEditAction) {
  switch (action) {
    case PICTURE_EDIT_ACTION_ENUM.ROTATE_LEFT:
      applyRotateLeft()
      break
    case PICTURE_EDIT_ACTION_ENUM.ROTATE_RIGHT:
      applyRotateRight()
      break
    case PICTURE_EDIT_ACTION_ENUM.ZOOM_IN:
      applyScale(1)
      break
    case PICTURE_EDIT_ACTION_ENUM.ZOOM_OUT:
      applyScale(-1)
      break
  }
}

function handleWsClose(event?: CloseEvent) {
  if (event?.code === 4001) {
    // 后端自定义关闭码：登录状态已失效
    message.error('登录状态已失效，请重新登录')
    disconnectWebSocket()
    return
  }
  connectionStatus.value = 'disconnected'
  // 保留 iAmEditing 标记，重连成功后由本人重新抢回编辑权
  editingUser.value = undefined
}

function openModal() {
  visible.value = true
  loadError.value = false
  rotation.value = 0
  loadOriginalImage()
}

async function loadOriginalImage() {
  const seq = ++loadSeq
  const sourceUrl = toLocalImageUrl(props.imageUrl)
  if (!sourceUrl) {
    loadError.value = true
    message.error('图片地址为空，无法编辑')
    return
  }
  const img = new Image()
  img.onload = () => {
    if (seq !== loadSeq) {
      return
    }
    originalImage.value = img
    cropperImg.value = sourceUrl
    loadError.value = false
  }
  img.onerror = () => {
    if (seq !== loadSeq) {
      return
    }
    originalImage.value = undefined
    loadError.value = true
    message.error('图片加载失败，请刷新后重试')
  }
  img.src = sourceUrl
}

watch(rotation, (deg) => {
  if (!visible.value) {
    return
  }
  window.clearTimeout(rotateTimer)
  rotateTimer = window.setTimeout(() => applyRotation(deg), 150)
})

// 切换裁剪比例后重建裁剪框（vue-cropper 不会自动应用新的 fixedNumber）
watch(aspectRatio, async () => {
  if (!visible.value) {
    return
  }
  await nextTick()
  cropperRef.value?.goAutoCrop()
})

async function applyRotation(deg: number) {
  const img = originalImage.value
  if (!img || !visible.value) {
    return
  }
  const sourceUrl = toLocalImageUrl(props.imageUrl)
  if (deg === 0) {
    revokeRotatedUrl()
    cropperImg.value = sourceUrl
    await nextTick()
    // vue-cropper 不监听 img 变化，需手动刷新重新加载
    cropperRef.value?.refresh()
    return
  }
  loading.value = true
  try {
    const blob = await rotateImageToBlob(img, deg, outputMime.value)
    // 旋转过程中用户可能已切到其他角度，丢弃过期结果
    if (!visible.value || rotation.value !== deg) {
      return
    }
    const url = URL.createObjectURL(blob)
    revokeRotatedUrl()
    rotatedObjectUrl = url
    cropperImg.value = url
    await nextTick()
    cropperRef.value?.refresh()
  } catch {
    message.error('图片旋转失败，请重试')
  } finally {
    loading.value = false
  }
}

function applyRotateLeft() {
  rotation.value = normalizeAngle(rotation.value - 90)
}

function applyRotateRight() {
  rotation.value = normalizeAngle(rotation.value + 90)
}

function rotateLeft() {
  applyRotateLeft()
  editAction(PICTURE_EDIT_ACTION_ENUM.ROTATE_LEFT)
}

function rotateRight() {
  applyRotateRight()
  editAction(PICTURE_EDIT_ACTION_ENUM.ROTATE_RIGHT)
}

function resetRotation() {
  rotation.value = 0
}

function applyScale(num: number) {
  cropperRef.value?.changeScale(num)
}

function changeScale(num: number, sync = true) {
  applyScale(num)
  if (sync) {
    editAction(num > 0 ? PICTURE_EDIT_ACTION_ENUM.ZOOM_IN : PICTURE_EDIT_ACTION_ENUM.ZOOM_OUT)
  }
}

function editAction(action: PictureEditAction) {
  websocket?.sendMessage({
    type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.EDIT_ACTION,
    editAction: action,
  })
}

function enterEdit() {
  websocket?.sendMessage({ type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.ENTER_EDIT })
}

function exitEdit() {
  websocket?.sendMessage({ type: PICTURE_EDIT_MESSAGE_TYPE_ENUM.EXIT_EDIT })
}

function flushPendingActions() {
  if (!originalImage.value || loadError.value) {
    return
  }
  const actions = pendingActions.value
  pendingActions.value = []
  actions.forEach((action) => applyRemoteAction(action))
}

function handleImgLoad(status: string) {
  if (status === 'error' && visible.value) {
    loadError.value = true
  } else if (status === 'success') {
    loadError.value = false
    flushPendingActions()
  }
}

function handleConfirm() {
  if (!props.picture?.id) {
    message.error('图片信息不完整，无法保存')
    return
  }
  if (loadError.value) {
    message.error('图片尚未加载成功，无法保存')
    return
  }
  cropperRef.value?.getCropBlob(async (blob: Blob) => {
    await uploadCroppedBlob(blob)
  })
}

async function uploadCroppedBlob(blob: Blob) {
  uploading.value = true
  try {
    const fileName = `${props.picture?.name || 'image'}.${outputExtension.value}`
    const file = new File([blob], fileName, { type: outputMime.value })
    if (file.size > 2 * 1024 * 1024) {
      message.error('编辑后的图片超过 2M，请缩小裁剪区域后重试')
      return
    }
    const formData = new FormData()
    if (props.picture?.id) {
      formData.append('id', String(props.picture.id))
    }
    if (props.spaceId) {
      formData.append('spaceId', String(props.spaceId))
    }
    formData.append('file', file)
    const res = await request<API.BaseResponsePictureVO>('/api/picture/upload', {
      method: 'POST',
      data: formData,
    })
    if (res.data.code === 0 && res.data.data) {
      message.success('图片编辑成功')
      emit('success', res.data.data)
      closeModal()
    } else {
      message.error(`图片保存失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('图片保存失败，请稍后重试')
  } finally {
    uploading.value = false
  }
}

function closeModal() {
  visible.value = false
  window.clearTimeout(rotateTimer)
  revokeRotatedUrl()
  originalImage.value = undefined
  rotation.value = 0
  aspectRatio.value = 'free'
  cropperImg.value = undefined
  loadError.value = false
  disconnectWebSocket()
}

onUnmounted(() => {
  window.clearTimeout(rotateTimer)
  disconnectWebSocket()
})

defineExpose({ openModal })
</script>

<template>
  <a-modal
    v-model:open="visible"
    class="image-cropper-modal"
    title="编辑图片"
    width="720px"
    :footer="false"
    :mask-closable="!uploading"
    :keyboard="!uploading"
    @cancel="closeModal"
  >
    <div v-if="isTeamSpace" class="collab-bar">
      <div class="collab-status">
        <span class="status-dot" :class="connectionStatus"></span>
        <a-avatar
          v-if="connectionStatus === 'connected' && editingUser"
          :size="22"
          :src="editingUser.userAvatar"
        >
          <template #icon><UserOutlined /></template>
        </a-avatar>
        <span v-if="connectionStatus === 'connected' && editingUser" class="collab-text">
          {{ editingUser.userName }}正在编辑{{ canEdit ? '' : '，操作已锁定' }}
        </span>
        <span v-else-if="connectionStatus === 'connected'" class="collab-text">
          当前空闲，可进入编辑
        </span>
        <span v-else-if="connectionStatus === 'connecting'" class="collab-text">
          正在连接协作服务…
        </span>
        <span v-else class="collab-text">连接断开，正在重连…</span>
      </div>
      <div class="collab-actions">
        <a-button
          v-if="canEnterEdit"
          size="small"
          type="primary"
          ghost
          :disabled="connectionStatus !== 'connected'"
          @click="enterEdit"
        >
          进入编辑
        </a-button>
        <a-button v-if="canExitEdit" size="small" danger ghost @click="exitEdit">
          退出编辑
        </a-button>
      </div>
    </div>

    <a-spin :spinning="loading" tip="旋转处理中…">
      <div class="cropper-area">
        <VueCropper
          ref="cropperRef"
          :img="cropperImg"
          :auto-crop="true"
          :center-box="true"
          :can-move-box="true"
          :can-scale="true"
          :info="true"
          :fixed="aspectRatio !== 'free'"
          :fixed-number="currentAspectRatio"
          :output-type="outputType"
          @img-load="handleImgLoad"
        />
      </div>
    </a-spin>

    <a-alert
      v-if="loadError"
      type="error"
      show-icon
      message="图片加载失败"
      description="图片可能已失效或暂时无法加载，请关闭弹窗后重试。"
      class="cropper-alert"
    />

    <div v-if="isTeamSpace" class="cropper-toolbar">
      <div class="toolbar-row">
        <span class="toolbar-label">操作</span>
        <a-button-group size="small">
          <a-button :disabled="!canEdit" @click="rotateLeft">左旋 90°</a-button>
          <a-button :disabled="!canEdit" @click="rotateRight">右旋 90°</a-button>
        </a-button-group>
        <a-button-group size="small">
          <a-button :disabled="!canEdit" @click="changeScale(-1)">缩小</a-button>
          <a-button :disabled="!canEdit" @click="changeScale(1)">放大</a-button>
        </a-button-group>
      </div>
    </div>

    <div v-else class="cropper-toolbar">
      <div class="toolbar-row">
        <span class="toolbar-label">裁剪比例</span>
        <a-radio-group v-model:value="aspectRatio" size="small" button-style="solid">
          <a-radio-button
            v-for="option in ASPECT_RATIO_OPTIONS"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </a-radio-button>
        </a-radio-group>
      </div>

      <div class="toolbar-row">
        <span class="toolbar-label">旋转角度</span>
        <a-slider
          v-model:value="rotation"
          :min="-180"
          :max="180"
          :step="1"
          class="rotation-slider"
        />
        <span class="rotation-value">{{ rotation }}°</span>
        <a-button-group size="small">
          <a-button @click="rotateLeft">左旋 90°</a-button>
          <a-button @click="rotateRight">右旋 90°</a-button>
          <a-button @click="resetRotation">重置</a-button>
        </a-button-group>
      </div>

      <div class="toolbar-row">
        <span class="toolbar-label">缩放</span>
        <a-button-group size="small">
          <a-button @click="changeScale(-1)">缩小</a-button>
          <a-button @click="changeScale(1)">放大</a-button>
        </a-button-group>
      </div>
    </div>

    <div class="cropper-footer">
      <a-button :disabled="uploading" @click="closeModal">取消</a-button>
      <a-button
        type="primary"
        :loading="uploading"
        :disabled="loadError || !canEdit"
        @click="handleConfirm"
      >
        保存图片
      </a-button>
    </div>
  </a-modal>
</template>

<style scoped>
.image-cropper-modal :deep(.ant-modal-body) {
  padding-top: 8px;
}

.collab-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 10px 14px;
  background: linear-gradient(135deg, #eaf6ff, #f4faff);
  border: 1px solid #d9ebfb;
  border-radius: 12px;
}

.collab-status {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.status-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #c3d0e0;
}

.status-dot.connected {
  background: #52c41a;
  box-shadow: 0 0 0 3px rgba(82, 196, 26, 0.15);
}

.status-dot.connecting {
  background: #faad14;
  box-shadow: 0 0 0 3px rgba(250, 173, 20, 0.15);
}

.status-dot.disconnected {
  background: #ff4d4f;
  box-shadow: 0 0 0 3px rgba(255, 77, 79, 0.15);
}

.collab-text {
  overflow: hidden;
  color: #0e2a47;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collab-actions {
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.cropper-area {
  height: 400px;
  overflow: hidden;
  background: #f7fbff;
  border: 1px solid #e8f1fb;
  border-radius: 12px;
}

.cropper-area :deep(.vue-cropper) {
  height: 400px;
}

.cropper-alert {
  margin-top: 12px;
}

.cropper-toolbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
  padding: 14px 16px;
  background: #f7fbff;
  border-radius: 12px;
}

.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.toolbar-label {
  flex-shrink: 0;
  width: 64px;
  color: #4d6480;
  font-size: 13px;
}

.rotation-slider {
  flex: 1;
  min-width: 140px;
  margin: 0;
}

.rotation-value {
  width: 44px;
  color: #0e2a47;
  font-size: 13px;
  font-weight: 600;
  text-align: right;
}

.cropper-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

@media (max-width: 576px) {
  .cropper-area {
    height: 320px;
  }

  .cropper-area :deep(.vue-cropper) {
    height: 320px;
  }

  .toolbar-label {
    width: 100%;
  }
}
</style>
