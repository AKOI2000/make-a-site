// fetch() can't report upload progress, so uploads use XMLHttpRequest.
// Resolves to { ok, status, body } (body is parsed JSON or {}); rejects
// only on a network failure.
export function uploadWithProgress(url, formData, { onProgress, onSent } = {}) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();

    request.open("POST", url);
    request.responseType = "json";

    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    });

    // Every byte is sent; the server is now converting the image.
    request.upload.addEventListener("load", () => onSent?.());

    request.addEventListener("load", () => {
      resolve({
        ok: request.status >= 200 && request.status < 300,
        status: request.status,
        body: request.response ?? {},
      });
    });

    request.addEventListener("error", () => reject(new Error("Network error")));
    request.addEventListener("abort", () => reject(new Error("Upload cancelled")));

    request.send(formData);
  });
}
