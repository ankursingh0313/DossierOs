export type CustomWallpaperSlot = 'default' | 'light'

const DB_NAME = 'dossieros_custom_wallpapers_db'
const STORE_NAME = 'wallpapers'
const DB_VERSION = 1

export const MAX_WALLPAPER_BYTES = 5 * 1024 * 1024 // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/gif',
  'image/png',
  'image/jpeg',
  'image/webp',
])

export const ALLOWED_IMAGE_EXTENSIONS = /\.(gif|png|jpe?g|webp)$/i

export function isSupportedWallpaperFile(file: File): boolean {
  const mime = file.type.toLowerCase()
  const mimeOk = ALLOWED_IMAGE_MIME_TYPES.has(mime)
  const extOk = ALLOWED_IMAGE_EXTENSIONS.test(file.name)
  // Require MIME to match if browser supplies one; fall back to extension only when MIME is empty
  return mime ? mimeOk && extOk : extOk
}

export function isSafeWallpaperDataUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== 'string') return false
  if (/["'()\\]/.test(url)) return false
  return /^data:image\/(gif|png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/i.test(url)
}

let dbPromise: Promise<IDBDatabase> | null = null

function openDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise

  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      dbPromise = null
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => {
      const db = request.result
      db.onclose = () => {
        dbPromise = null
      }
      resolve(db)
    }
    request.onerror = () => {
      dbPromise = null
      reject(request.error ?? new Error('Failed to open IndexedDB'))
    }
  })

  return dbPromise
}

export async function saveCustomWallpaper(
  slot: CustomWallpaperSlot,
  dataUrl: string
): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(dataUrl, slot)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save wallpaper'))
  })
}

export async function getCustomWallpaper(
  slot: CustomWallpaperSlot
): Promise<string | null> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(slot)
    req.onsuccess = () =>
      resolve(isSafeWallpaperDataUrl(req.result) ? req.result : null)
    req.onerror = () => reject(req.error ?? new Error('Failed to read wallpaper'))
  })
}

export async function clearCustomWallpaper(
  slot: CustomWallpaperSlot
): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(slot)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete wallpaper'))
  })
}

export async function loadAllCustomWallpapers(): Promise<{
  defaultUrl: string | null
  lightUrl: string | null
}> {
  try {
    const [defaultUrl, lightUrl] = await Promise.all([
      getCustomWallpaper('default'),
      getCustomWallpaper('light'),
    ])
    return { defaultUrl, lightUrl }
  } catch {
    return { defaultUrl: null, lightUrl: null }
  }
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Invalid image file result'))
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })
}