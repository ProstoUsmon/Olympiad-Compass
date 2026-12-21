/** Cut a picture to a centred square, 256 px, as a JPEG data URL small enough to keep in the browser. */
export async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((done, fail) => {
      const el = new Image();
      el.onload = () => done(el);
      el.onerror = fail;
      el.src = url;
    });
    // A square from the middle, so the circle shows the face.
    const source = Math.min(img.width, img.height);
    const side = Math.max(1, Math.min(256, source));
    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;
    canvas.getContext("2d")!.drawImage(img, (img.width - source) / 2, (img.height - source) / 2, source, source, 0, 0, side, side);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
