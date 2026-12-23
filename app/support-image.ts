// Runs only in the browser before uploading; the server keeps its 8 MiB cap.
export const supportImageBytes = 8 * 1024 * 1024;
export const supportOriginalImageBytes = 50 * 1024 * 1024;
const accepted = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
function canvasBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Nie udało się przygotować zdjęcia. Wybierz inny plik.')), mime, quality));
}
export async function prepareSupportImage(file: File): Promise<File> {
  if (!file.size) throw new Error('Wybrany plik jest pusty. Wybierz zdjęcie.');
  if (!accepted.has(file.type)) throw new Error('Wybierz zdjęcie JPG, PNG, WebP lub AVIF. Zdjęcie HEIC zapisz najpierw jako JPG.');
  if (file.size > supportOriginalImageBytes) throw new Error('Zdjęcie przekracza 50 MB. Zmniejsz je lub wybierz inny plik.');
  if (file.size <= supportImageBytes) return file;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url;
    try { await image.decode(); } catch { throw new Error('Nie można odczytać tego zdjęcia. Zapisz je jako JPG lub PNG i spróbuj ponownie.'); }
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('Nieprawidłowe wymiary zdjęcia.');
    const canvas = document.createElement('canvas');
    const mime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
    for (let attempt = 0; attempt < 4; attempt++) {
      const scale = Math.min(1, (2560 * Math.pow(.75, attempt)) / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Przeglądarka nie może zmniejszyć zdjęcia. Wybierz plik do 8 MB.');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await canvasBlob(canvas, mime, .86 - attempt * .08);
      if (blob.size > 0 && blob.size <= supportImageBytes && accepted.has(blob.type)) {
        const extension = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/png' ? 'png' : 'webp';
        return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${extension}`, { type: blob.type, lastModified: file.lastModified });
      }
    }
    throw new Error('Nie udało się zmniejszyć zdjęcia do 8 MB. Wybierz mniejsze zdjęcie.');
  } finally { URL.revokeObjectURL(url); }
}
