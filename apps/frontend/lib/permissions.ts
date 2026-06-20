/**
 * Permission and security context utilities
 */

export function isSecureContext(): boolean {
  if (typeof window === 'undefined') return false
  return window.isSecureContext || location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1'
}

export interface PermissionError {
  code: string
  message: string
  tip: string
  fixSteps: string[]
}

export function explainGetUserMediaError(err: DOMException | Error): PermissionError {
  const errorName = err.name || 'UnknownError'
  const errorMessage = err.message || 'Unknown error occurred'

  switch (errorName) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
      return {
        code: 'PERMISSION_DENIED',
        message: 'Microphone or camera access was denied',
        tip: 'You need to allow microphone and camera access to use this feature.',
        fixSteps: [
          'Click the camera/microphone icon in your browser\'s address bar',
          'Select "Allow" for microphone and camera',
          'If you previously blocked access, click the lock icon → Site settings → Reset permissions',
          'Refresh the page and try again'
        ]
      }

    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return {
        code: 'DEVICE_NOT_FOUND',
        message: 'No microphone or camera found',
        tip: 'No audio or video input device was detected on your system.',
        fixSteps: [
          'Ensure a microphone and camera are connected to your device',
          'Check that devices are not being used by another application',
          'Try unplugging and reconnecting USB devices',
          'Check your system settings to verify devices are recognized'
        ]
      }

    case 'NotReadableError':
    case 'TrackStartError':
      return {
        code: 'DEVICE_IN_USE',
        message: 'Microphone or camera is already in use',
        tip: 'Another application is using your microphone or camera.',
        fixSteps: [
          'Close other applications using the camera/microphone (Zoom, Teams, Meet, etc.)',
          'Check Windows Settings → Privacy → Camera/Microphone for app permissions',
          'Restart your browser',
          'Try again after closing conflicting applications'
        ]
      }

    case 'SecurityError':
      return {
        code: 'SECURITY_ERROR',
        message: 'Security error accessing media devices',
        tip: 'The page must be served over HTTPS (or localhost) to access media devices.',
        fixSteps: [
          'Ensure you are using HTTPS (not HTTP)',
          'If on localhost, ensure you are using http://localhost (not 127.0.0.1)',
          'Check that your browser supports secure contexts',
          'Try using Chrome or Edge (latest version)'
        ]
      }

    case 'OverconstrainedError':
      return {
        code: 'CONSTRAINTS_ERROR',
        message: 'Requested media constraints cannot be satisfied',
        tip: 'Your device does not support the requested video/audio settings.',
        fixSteps: [
          'Try using lower video resolution settings',
          'Check your camera supports the requested frame rate',
          'Try a different browser',
          'Contact support if the issue persists'
        ]
      }

    case 'AbortError':
      return {
        code: 'ABORTED',
        message: 'Media access was aborted',
        tip: 'The request was cancelled or interrupted.',
        fixSteps: [
          'Try again',
          'Ensure you are not blocking the permission prompt',
          'Check for browser extensions that might interfere'
        ]
      }

    default:
      return {
        code: 'UNKNOWN_ERROR',
        message: errorMessage,
        tip: 'An unexpected error occurred while accessing media devices.',
        fixSteps: [
          'Try refreshing the page',
          'Ensure you are using a modern browser (Chrome, Edge, Firefox latest)',
          'Check that your browser has permission to access media devices',
          'Try using a different browser',
          'Contact support if the issue persists'
        ]
      }
  }
}

export async function checkMediaPermissions(): Promise<{ camera: PermissionState; microphone: PermissionState }> {
  if (typeof navigator === 'undefined' || !navigator.permissions) {
    return { camera: 'prompt', microphone: 'prompt' }
  }

  try {
    const [camera, microphone] = await Promise.all([
      navigator.permissions.query({ name: 'camera' as PermissionName }).catch(() => null),
      navigator.permissions.query({ name: 'microphone' as PermissionName }).catch(() => null)
    ])

    return {
      camera: camera?.state || 'prompt',
      microphone: microphone?.state || 'prompt'
    }
  } catch {
    return { camera: 'prompt', microphone: 'prompt' }
  }
}

