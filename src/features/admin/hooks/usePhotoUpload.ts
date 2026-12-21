import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { uploadPhoto, type PhotoPurpose } from "../api/photos";

/** Uploads one photo and reports progress (0 to 1) while it goes. */
export function usePhotoUpload(purpose: PhotoPurpose) {
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: (file: File) => {
      setProgress(0);
      return uploadPhoto(file, purpose, setProgress);
    },
  });

  return { ...mutation, progress };
}
