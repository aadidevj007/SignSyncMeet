/**
 * Microphone Permission Guard
 * Handles secure context checks, permission requests, and device enumeration
 */

export interface MicDevice {
  deviceId: string
  label: string
  kind: MediaDeviceKind
}

export interface MicGuardError {
  code: 'NOT_SECURE' | 'NOT_ALLOWED' | 'NOT_FOUND' | 'NOT_READABLE' | 'SECURITY_ERROR' | 'UNKNOWN'
  message: string
  originalError?: Error
}

/**
 * Check if we're in a secure context (HTTPS or localhost)
 */
export function checkSecureContext(): { isSecure: boolean; message?: string } {
  if (typeof window === 'undefined') {
    return { isSecure: false, message: 'Not in browser environment' }
  }
  
  const isSecure = window.isSecureContext || 
    window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  
  if (!isSecure) {
    return {
      isSecure: false,
      message: 'Microphone access requires HTTPS or localhost. Please use https:// or localhost.'
    }
  }
  
  return { isSecure: true }
}

/**
 * Query microphone permission state without requesting access
 */
export async function queryMicPermission(): Promise<{ state: 'prompt' | 'granted' | 'denied' }> {
  if (typeof navigator === 'undefined' || !navigator.permissions) {
    // Fallback: return 'prompt' if Permissions API not available
    return { state: 'prompt' }
  }
  
  try {
    const result = await navigator.permissions.query({ name: 'microphone' as PermissionName })
    return { state: result.state as 'prompt' | 'granted' | 'denied' }
  } catch (error) {
    // Permissions API might not support 'microphone' in all browsers
    // Fallback: return 'prompt'
    console.warn('Could not query microphone permission:', error)
    return { state: 'prompt' }
  }
}

/**
 * Map MediaStreamError to user-friendly error
 */
export function mapMediaStreamError(error: Error): MicGuardError {
  const errorName = error.name || ''
  
  if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
    return {
      code: 'NOT_ALLOWED',
      message: 'Microphone permission denied. Click the lock icon in your browser address bar and allow microphone access.',
      originalError: error
    }
  }
  
  if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
    return {
      code: 'NOT_FOUND',
      message: 'No microphone detected. Please connect a microphone and refresh the page.',
      originalError: error
    }
  }
  
  if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
    return {
      code: 'NOT_READABLE',
      message: 'Microphone is busy. Close other apps using the microphone (Zoom, Teams, etc.) and try again.',
      originalError: error
    }
  }
  
  if (errorName === 'SecurityError' || errorName === 'InvalidStateError') {
    return {
      code: 'SECURITY_ERROR',
      message: 'Security error. Please use HTTPS or localhost, then refresh the page.',
      originalError: error
    }
  }
  
  return {
    code: 'UNKNOWN',
    message: `Microphone error: ${error.message || 'Unknown error'}`,
    originalError: error
  }
}

/**
 * Request microphone permission and get stream
 * Must be called in response to user gesture
 */
export async function requestMicrophone(
  constraints: MediaStreamConstraints = {
    audio: {
      channelCount: 1,
      noiseSuppression: true,
      echoCancellation: true,
      sampleRate: 16000
    }
  }
): Promise<{ stream: MediaStream; error?: never } | { stream?: never; error: MicGuardError }> {
  // Check secure context
  const secureCheck = checkSecureContext()
  if (!secureCheck.isSecure) {
    return {
      error: {
        code: 'NOT_SECURE',
        message: secureCheck.message || 'Not in secure context'
      }
    }
  }
  
  // Check if getUserMedia is available
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return {
      error: {
        code: 'NOT_FOUND',
        message: 'getUserMedia is not supported in this browser'
      }
    }
  }
  
  try {
    const stream = await navigator.mediaDevices.getUserMedia(constraints)
    return { stream }
  } catch (error) {
    return {
      error: mapMediaStreamError(error as Error)
    }
  }
}

/**
 * Enumerate available microphone devices
 */
export async function enumerateMicrophones(): Promise<MicDevice[]> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    return []
  }
  
  try {
    // Request permission first to get device labels
    await navigator.mediaDevices.getUserMedia({ audio: true })
    
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices
      .filter(device => device.kind === 'audioinput')
      .map(device => ({
        deviceId: device.deviceId,
        label: device.label || `Microphone ${device.deviceId.slice(0, 8)}`,
        kind: device.kind
      }))
  } catch (error) {
    console.error('Error enumerating microphones:', error)
    return []
  }
}

/**
 * Get microphone stream with specific device
 */
export async function getMicrophoneStream(
  deviceId?: string
): Promise<{ stream: MediaStream; error?: never } | { stream?: never; error: MicGuardError }> {
  const constraints: MediaStreamConstraints = {
    audio: deviceId
      ? { deviceId: { exact: deviceId } }
      : {
          channelCount: 1,
          noiseSuppression: true,
          echoCancellation: true,
          sampleRate: 16000
        }
  }
  
  return requestMicrophone(constraints)
}
