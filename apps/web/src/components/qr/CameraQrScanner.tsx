// Decode QR codes from camera frames with jsQR.
import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CameraDevice {
  id: string;
  label: string;
}

type ScannerState =
  | 'idle'
  | 'requesting_permission'
  | 'permission_granted'
  | 'stream_started'
  | 'preview_ready'
  | 'scanner_ready'
  | 'qr_detected'
  | 'error';

const STATE_LABELS: Record<ScannerState, string> = {
  idle: 'Scanner stopped',
  requesting_permission: 'Camera permission requested...',
  permission_granted: 'Camera permission granted',
  stream_started: 'Camera stream started',
  preview_ready: 'Video preview ready',
  scanner_ready: 'QR scanner ready — point camera at QR pass',
  qr_detected: 'QR detected — validating with backend...',
  error: 'Camera error',
};

interface CameraQrScannerProps {
  onScan: (decodedText: string) => void;
  disabled?: boolean;
}

export function CameraQrScanner({ onScan, disabled = false }: CameraQrScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScanRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [scannerState, setScannerState] = useState<ScannerState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);

  const isScanning =
    scannerState === 'requesting_permission' ||
    scannerState === 'permission_granted' ||
    scannerState === 'stream_started' ||
    scannerState === 'preview_ready' ||
    scannerState === 'scanner_ready' ||
    scannerState === 'qr_detected';

  const stopScanner = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setDimensions(null);
    setScannerState('idle');
  }, []);

  const enumerateCameras = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          id: d.deviceId,
          label: d.label || `Camera ${idx + 1}`,
        }));
      setCameras(videoInputs);
      if (videoInputs.length > 0 && !selectedCameraId) {
        const back = videoInputs.find((c) => /back|rear|environment/i.test(c.label));
        setSelectedCameraId(back ? back.id : videoInputs[0].id);
      }
    } catch {
      // ignore enumeration errors before permission
    }
  }, [selectedCameraId]);

  const startDecodeLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const tick = () => {
      const video = videoRef.current;
      if (!video || !streamRef.current) return;

      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth > 0 && video.videoHeight > 0) {
        if (!canvasRef.current) {
          canvasRef.current = document.createElement('canvas');
        }
        const canvas = canvasRef.current;
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          try {
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (code && code.data) {
              const decoded = code.data.trim();
              const now = Date.now();
              if (decoded && (lastScanRef.current.text !== decoded || now - lastScanRef.current.at >= 2500)) {
                lastScanRef.current = { text: decoded, at: now };
                setScannerState('qr_detected');
                onScanRef.current(decoded);
              }
            }
          } catch (decodeErr) {
            console.debug('[CameraQrScanner] jsQR decode error:', decodeErr);
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const startScanner = async (overrideCameraId?: string) => {
    if (disabled) return;
    stopScanner();
    setError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScannerState('error');
      setError('Camera API (navigator.mediaDevices.getUserMedia) is not supported in this browser or requires HTTPS.');
      return;
    }

    const videoEl = videoRef.current;
    if (!videoEl) {
      setScannerState('error');
      setError('Video preview element is not mounted.');
      return;
    }

    setScannerState('requesting_permission');
    const camId = overrideCameraId ?? selectedCameraId;
    const videoConstraints: MediaTrackConstraints = camId
      ? { deviceId: { exact: camId }, width: { ideal: 1280 }, height: { ideal: 720 } }
      : { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } };

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      setScannerState('permission_granted');
    } catch (err) {
      setScannerState('error');
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setError('Camera permission denied. Please allow camera access in your browser settings or use manual lookup.');
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          setError('No camera device found on this machine. Use manual lookup below.');
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          setError('Camera is already in use by another application. Close it and retry.');
        } else {
          setError(`Camera error (${err.name}): ${err.message}`);
        }
      } else {
        setError(err instanceof Error ? err.message : 'Failed to access camera.');
      }
      return;
    }

    streamRef.current = stream;
    setScannerState('stream_started');
    await enumerateCameras();

    try {
      videoEl.srcObject = stream;
      await new Promise<void>((resolve, reject) => {
        const timeout = window.setTimeout(() => reject(new Error('Timed out waiting for video metadata.')), 6000);
        const onLoaded = () => {
          window.clearTimeout(timeout);
          videoEl.removeEventListener('loadedmetadata', onLoaded);
          resolve();
        };
        if (videoEl.readyState >= HTMLMediaElement.HAVE_METADATA) {
          window.clearTimeout(timeout);
          resolve();
        } else {
          videoEl.addEventListener('loadedmetadata', onLoaded);
        }
      });

      await videoEl.play();

      if (videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
        throw new Error('Camera stream started but video dimensions are 0x0 (blank preview).');
      }

      setDimensions({ w: videoEl.videoWidth, h: videoEl.videoHeight });
      setScannerState('preview_ready');
      setScannerState('scanner_ready');
      startDecodeLoop();
    } catch (err) {
      stopScanner();
      setScannerState('error');
      setError(err instanceof Error ? err.message : 'Unable to start video preview.');
    }
  };

  useEffect(() => {
    void enumerateCameras();
    return () => {
      stopScanner();
    };
  }, [enumerateCameras, stopScanner]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {!isScanning ? (
          <Button type="button" size="sm" onClick={() => void startScanner()} disabled={disabled}>
            <Camera className="h-3.5 w-3.5" />
            {scannerState === 'error' ? 'Retry Camera' : 'Start Camera Scanner'}
          </Button>
        ) : (
          <Button type="button" size="sm" variant="danger" onClick={stopScanner}>
            <CameraOff className="h-3.5 w-3.5" />
            Stop Scanner
          </Button>
        )}

        <Button type="button" size="sm" variant="outline" onClick={() => void enumerateCameras()}>
          <RefreshCw className="h-3.5 w-3.5" />
          Detect Cameras
        </Button>

        {cameras.length > 1 && (
          <select
            value={selectedCameraId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedCameraId(nextId);
              if (isScanning) {
                void startScanner(nextId);
              }
            }}
            aria-label="Select camera"
            className="h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 text-xs text-[var(--text-primary)]"
          >
            {cameras.map((cam) => (
              <option key={cam.id} value={cam.id}>
                {cam.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="relative w-full aspect-video min-h-[240px] rounded-xl border border-[var(--border-subtle)] bg-black overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover block"
        />
        {!isScanning && (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-page)]/90 text-xs text-[var(--text-muted)] px-4 text-center">
            Camera preview is stopped. Click &quot;Start Camera Scanner&quot; to scan a QR pass.
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span>Status: {STATE_LABELS[scannerState]}</span>
        {dimensions && (
          <span className="font-mono text-[var(--text-muted)]">
            {dimensions.w}×{dimensions.h}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </div>
      )}
    </div>
  );
}
