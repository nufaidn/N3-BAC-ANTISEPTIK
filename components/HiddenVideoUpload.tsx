"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { X, Upload, Check, AlertCircle, Trash2, Video as VideoIcon } from "lucide-react";

interface UploadParams {
  timestamp: number;
  folder: string;
  signature: string;
  apiKey: string;
  cloudName: string;
  resourceType: string;
  context?: string;
}

interface VideoItem {
  id: string;
  title: string;
  thumbnail: string;
  createdAt?: string;
}

/**
 * HiddenVideoUpload Component
 *
 * A hidden video upload panel triggered by keyboard sequence (→→←).
 * Only accessible to employees who know the password.
 * Uploads directly to Cloudinary using signed upload parameters.
 * Also allows deleting uploaded videos.
 */
export default function HiddenVideoUpload() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [uploadParams, setUploadParams] = useState<UploadParams | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoTitle, setVideoTitle] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);
  const [deleteStatus, setDeleteStatus] = useState<"idle" | "deleting" | "success" | "error">("idle");
  const [deleteError, setDeleteError] = useState("");
  const [savedPassword, setSavedPassword] = useState("");

  const keySequenceRef = useRef<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB

  // Keyboard sequence detection: ArrowRight, ArrowRight, ArrowLeft
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Handle Escape to close panel
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
        resetForm();
        return;
      }

      const sequence = keySequenceRef.current;
      const requiredSequence = ["ArrowRight", "ArrowRight", "ArrowLeft"];

      if (e.key === requiredSequence[sequence.length]) {
        sequence.push(e.key);
        if (sequence.length === requiredSequence.length) {
          setIsOpen(true);
          keySequenceRef.current = [];
        }
      } else {
        keySequenceRef.current = [];
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const resetForm = useCallback(() => {
    setPassword("");
    setUploadParams(null);
    setSelectedFile(null);
    setVideoTitle("");
    setUploadProgress(0);
    setUploadStatus("idle");
    setErrorMessage("");
    setAuthError("");
    setIsAuthenticated(false);
    setSavedPassword("");
    setVideos([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  // Fetch videos after authentication
  const fetchVideos = useCallback(async () => {
    setIsLoadingVideos(true);
    try {
      const response = await fetch("/api/videos");
      const data = await response.json();
      if (data.videos) {
        setVideos(data.videos);
      }
    } catch (error) {
      console.error("Failed to fetch videos:", error);
    } finally {
      setIsLoadingVideos(false);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    resetForm();
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    try {
      const response = await fetch("/api/sign-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, title: videoTitle }),
      });

      if (response.status === 401) {
        setAuthError("Password salah");
        return;
      }

      if (response.status === 429) {
        setAuthError("Terlalu banyak percobaan. Coba lagi nanti.");
        return;
      }

      if (!response.ok) {
        setAuthError("Terjadi kesalahan. Coba lagi.");
        return;
      }

      const params = await response.json();
      setUploadParams(params);
      setSavedPassword(password);
      setIsAuthenticated(true);
      setPassword("");
      fetchVideos();
    } catch (error) {
      setAuthError("Terjadi kesalahan koneksi");
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setErrorMessage("Harap pilih file video");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("Ukuran file maksimal 100MB (batas akun gratis Cloudinary)");
      return;
    }

    setSelectedFile(file);
    setErrorMessage("");
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadParams) return;

    setUploadStatus("uploading");
    setUploadProgress(0);
    setErrorMessage("");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("timestamp", uploadParams.timestamp.toString());
    formData.append("folder", uploadParams.folder);
    formData.append("signature", uploadParams.signature);
    formData.append("api_key", uploadParams.apiKey);
    
    // Add context from server if provided (already signed)
    if (uploadParams.context) {
      formData.append("context", uploadParams.context);
    }

    try {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(percent);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status === 200) {
          setUploadStatus("success");
          setSelectedFile(null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
          // Refresh video list after successful upload
          setTimeout(() => {
            fetchVideos();
            setUploadStatus("idle");
          }, 1500);
        } else {
          setUploadStatus("error");
          // Try to parse error response from Cloudinary
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            const errorMsg = errorResponse.error?.message || errorResponse.message || "Upload gagal. Coba lagi.";
            setErrorMessage(`Upload gagal: ${errorMsg}`);
          } catch {
            setErrorMessage(`Upload gagal (HTTP ${xhr.status}). Coba lagi.`);
          }
          console.error("Upload error:", xhr.status, xhr.responseText);
        }
      });

      xhr.addEventListener("error", () => {
        setUploadStatus("error");
        setErrorMessage("Upload gagal. Cek koneksi internet.");
      });

      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${uploadParams.cloudName}/video/upload`
      );
      xhr.send(formData);
    } catch (error) {
      setUploadStatus("error");
      setErrorMessage("Terjadi kesalahan saat upload");
    }
  };

  const handleDeleteClick = (video: VideoItem) => {
    setDeleteConfirm({ id: video.id, title: video.title });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm || !savedPassword) return;

    setDeleteStatus("deleting");
    setDeleteError("");

    try {
      const response = await fetch("/api/videos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: savedPassword, publicId: deleteConfirm.id }),
      });

      if (response.status === 401) {
        setDeleteError("Password salah");
        setDeleteStatus("error");
        return;
      }

      if (response.status === 429) {
        setDeleteError("Terlalu banyak percobaan. Coba lagi nanti.");
        setDeleteStatus("error");
        return;
      }

      if (response.status === 404) {
        setDeleteError("Video tidak ditemukan");
        setDeleteStatus("error");
        return;
      }

      if (!response.ok) {
        setDeleteError("Gagal menghapus video");
        setDeleteStatus("error");
        return;
      }

      setDeleteStatus("success");
      setDeleteConfirm(null);
      // Refresh video list after successful delete
      setTimeout(() => {
        fetchVideos();
        setDeleteStatus("idle");
      }, 1000);
    } catch (error) {
      setDeleteError("Terjadi kesalahan koneksi");
      setDeleteStatus("error");
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
    setDeleteError("");
    setDeleteStatus("idle");
  };

  if (!isOpen) return null;

  return (
    <div className="hidden-upload-overlay" onClick={handleClose}>
      <div
        className="hidden-upload-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-panel-title"
      >
        <button
          onClick={handleClose}
          className="hidden-upload-close"
          aria-label="Tutup"
          type="button"
        >
          <X size={20} />
        </button>

        <h2 id="upload-panel-title" className="hidden-upload-title">
          Kelola Video
        </h2>

        {!isAuthenticated ? (
          <form onSubmit={handlePasswordSubmit} className="hidden-upload-form">
            <div className="hidden-upload-field">
              <label htmlFor="upload-password" className="hidden-upload-label">
                Password
              </label>
              <input
                id="upload-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="hidden-upload-input"
                placeholder="Masukkan password"
                autoComplete="off"
              />
            </div>
            {authError && (
              <div className="hidden-upload-error">
                <AlertCircle size={16} />
                <span>{authError}</span>
              </div>
            )}
            <button type="submit" className="hidden-upload-button">
              Masuk
            </button>
          </form>
        ) : (
          <div className="hidden-upload-content">
            {/* Upload Section */}
            <div className="hidden-upload-section">
              <h3 className="hidden-upload-section-title">Upload Video Baru</h3>
              <div className="hidden-upload-field">
                <label htmlFor="video-file" className="hidden-upload-label">
                  Pilih Video
                </label>
                <input
                  ref={fileInputRef}
                  id="video-file"
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden-upload-input"
                />
                <p className="hidden-upload-hint">
                  Maksimal 100MB (MP4, WebM, MOV)
                </p>
              </div>

              <div className="hidden-upload-field">
                <label htmlFor="video-title" className="hidden-upload-label">
                  Judul Video (opsional)
                </label>
                <input
                  id="video-title"
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className="hidden-upload-input"
                  placeholder="Masukkan judul video (kosongkan untuk nama file)"
                />
              </div>

              {errorMessage && (
                <div className="hidden-upload-error">
                  <AlertCircle size={16} />
                  <span>{errorMessage}</span>
                </div>
              )}

              {selectedFile && uploadStatus === "idle" && (
                <div className="hidden-upload-file-info">
                  <span>{selectedFile.name}</span>
                  <span>({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              )}

              {uploadStatus === "uploading" && (
                <div className="hidden-upload-progress">
                  <div className="hidden-upload-progress-bar">
                    <div
                      className="hidden-upload-progress-fill"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="hidden-upload-progress-text">
                    {uploadProgress}%
                  </span>
                </div>
              )}

              {uploadStatus === "success" && (
                <div className="hidden-upload-success">
                  <Check size={20} />
                  <span>Upload berhasil!</span>
                </div>
              )}

              {selectedFile && uploadStatus === "idle" && (
                <button
                  onClick={handleUpload}
                  className="hidden-upload-button"
                  disabled={!uploadParams}
                >
                  <Upload size={18} />
                  Upload Video
                </button>
              )}
            </div>

            {/* Video List Section */}
            <div className="hidden-upload-section">
              <h3 className="hidden-upload-section-title">Video yang Sudah Di-upload</h3>
              {isLoadingVideos ? (
                <div className="hidden-upload-loading">Memuat video...</div>
              ) : videos.length === 0 ? (
                <div className="hidden-upload-empty">Belum ada video</div>
              ) : (
                <div className="hidden-upload-video-list">
                  {videos.map((video) => (
                    <div key={video.id} className="hidden-upload-video-item">
                      <div className="hidden-upload-video-thumbnail">
                        <VideoIcon size={24} />
                      </div>
                      <div className="hidden-upload-video-info">
                        <span className="hidden-upload-video-name">{video.title}</span>
                        <span className="hidden-upload-video-date">
                          {video.createdAt
                            ? new Date(video.createdAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Tanggal tidak tersedia'}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteClick(video)}
                        className="hidden-upload-delete-btn"
                        aria-label={`Hapus ${video.title}`}
                        type="button"
                        disabled={deleteStatus === "deleting"}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Delete Confirmation Dialog */}
            {deleteConfirm && (
              <div className="hidden-upload-confirm-overlay">
                <div className="hidden-upload-confirm-dialog">
                  <h4 className="hidden-upload-confirm-title">Hapus Video?</h4>
                  <p className="hidden-upload-confirm-text">
                    Yakin hapus video "{deleteConfirm.title}"? Tidak bisa dikembalikan.
                  </p>
                  {deleteError && (
                    <div className="hidden-upload-error">
                      <AlertCircle size={16} />
                      <span>{deleteError}</span>
                    </div>
                  )}
                  <div className="hidden-upload-confirm-actions">
                    <button
                      onClick={handleDeleteCancel}
                      className="hidden-upload-cancel-btn"
                      disabled={deleteStatus === "deleting"}
                      type="button"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleDeleteConfirm}
                      className="hidden-upload-confirm-btn"
                      disabled={deleteStatus === "deleting"}
                      type="button"
                    >
                      {deleteStatus === "deleting" ? "Menghapus..." : "Hapus"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
