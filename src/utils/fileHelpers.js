const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']
const maxSizeInMB = 5

export function validateScreenshot(file) {
  if (!allowedTypes.includes(file.type)) {
    return 'Please choose a PNG, JPG or WebP image.'
  }

  if (file.size > maxSizeInMB * 1024 * 1024) {
    return `The image must be smaller than ${maxSizeInMB} MB.`
  }

  return ''
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Reads a file as a data URL ("data:image/png;base64,..."), which can be sent
// to the server as text and saved in MongoDB.
export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read the file.'))
    reader.readAsDataURL(file)
  })
}

// Makes a small JPEG preview (for report lists), so lists load fast.
export function makeThumbnail(dataUrl, width = 360) {
  return new Promise(resolve => {
    const image = new Image()
    image.onload = () => {
      const scale = Math.min(1, width / image.naturalWidth)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(image.naturalWidth * scale)
      canvas.height = Math.round(image.naturalHeight * scale)
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL('image/jpeg', 0.7))
    }
    image.onerror = () => resolve(null)
    image.src = dataUrl
  })
}
