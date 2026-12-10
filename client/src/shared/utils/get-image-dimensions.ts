/** The pixel size of an image file. Rejects if it can't be decoded. */
export const getImageDimensions = async (file: Blob) => {
  const bitmap = await createImageBitmap(file);
  const { width, height } = bitmap;

  // Frees the decoded pixels now rather than at garbage collection.
  bitmap.close();

  return { width, height };
};
