export async function loadImages(urls: string[]): Promise<ImageBitmap[]> {
  return Promise.all(
    urls.map((url) =>
      fetch(url)
        .then((res) => res.blob())
        .then((blob) => createImageBitmap(blob)),
    ),
  );
}
