export type GyroPermission = "granted" | "denied" | "unsupported"

interface PermissionedOrientationEvent {
  requestPermission?: () => Promise<"granted" | "denied">
}

// iOS only allows this prompt from inside a user gesture, so call it before any other await.
export async function requestGyroPermission(): Promise<GyroPermission> {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return "unsupported"
  const ctor = window.DeviceOrientationEvent as unknown as PermissionedOrientationEvent
  if (typeof ctor.requestPermission === "function") {
    try {
      const result = await ctor.requestPermission()
      return result === "granted" ? "granted" : "denied"
    } catch {
      return "denied"
    }
  }
  return "granted"
}
