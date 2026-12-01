"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";
import type {
  IAgoraRTCClient,
  IAgoraRTCRemoteUser,
  ICameraVideoTrack,
  ILocalVideoTrack,
  IMicrophoneAudioTrack,
  IRemoteAudioTrack,
  IRemoteVideoTrack,
  UID,
} from "agora-rtc-sdk-ng";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Clock,
  AlertTriangle,
  Volume2,
  RefreshCw,
  SwitchCamera,
  QrCode,
  Copy,
  Check,
  ArrowLeft,
} from "lucide-react";
import { buildUpiPaymentUri, generateQrMatrix } from "../lib/upi-qr";

const CALL_DURATION_SECONDS = 20 * 60;
const EXTEND_AMOUNT_INR = 500;
const EXTEND_DURATION_MINUTES = 20;
const EXTEND_UPI_ID = (process.env.NEXT_PUBLIC_UPI_ID || "punyam@upi").trim();
const EXTEND_PAYEE_NAME = (process.env.NEXT_PUBLIC_UPI_PAYEE_NAME || "Punyam Store").trim();

type TokenState =
  | { status: "loading" }
  | { status: "ready"; token: string; uid: number; appId: string }
  | { status: "error"; message: string; detail?: string; fix?: string };

interface RemoteParticipant {
  uid: UID;
  hasVideo: boolean;
  hasAudio: boolean;
  videoTrack?: IRemoteVideoTrack;
  audioTrack?: IRemoteAudioTrack;
}

export interface VideoCallRoomProps {
  channelName: string;
  appId: string;
  remoteRole?: "Astrologer" | "Client";
  remoteName?: string;
  maxDurationSeconds?: number;
}

interface RazorpayWindow extends Window {
  Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
}

type LocalVideoTrackLike = ICameraVideoTrack | ILocalVideoTrack;

function isCameraTrackWithSwitch(track: LocalVideoTrackLike): track is ICameraVideoTrack {
  return typeof (track as ICameraVideoTrack).setDevice === "function";
}

function stopUnderlyingMediaTrack(
  track: LocalVideoTrackLike | IMicrophoneAudioTrack | null | undefined
): void {
  if (!track) return;
  try {
    const mst = track.getMediaStreamTrack?.();
    if (mst && mst.readyState !== "ended") {
      mst.stop();
    }
  } catch {
    // Ignore underlying track stop errors
  }
}

interface FrameHealthReport {
  isBlack: boolean;
  videoWidth: number;
  videoHeight: number;
  muted: boolean;
  label: string;
}

/** Checks whether the underlying browser MediaStreamTrack has ended. */
function isMediaTrackEnded(
  track: LocalVideoTrackLike | IMicrophoneAudioTrack | null | undefined
): boolean {
  if (!track) return true;
  try {
    const mediaStreamTrack = track.getMediaStreamTrack?.();
    return Boolean(mediaStreamTrack && mediaStreamTrack.readyState === "ended");
  } catch {
    return true;
  }
}

/** Turns an Agora SDK / browser media error into something actionable. */
function describeDeviceError(error: unknown, device: "camera" | "microphone"): string {
  const errObj = error as { code?: string; message?: string; name?: string; rtcError?: unknown } | null;
  const rtcError = errObj?.rtcError as { code?: string; message?: string } | string | undefined;
  const haystack = [
    typeof rtcError === "string" ? rtcError : "",
    typeof rtcError === "object" && rtcError ? rtcError.code ?? "" : "",
    typeof rtcError === "object" && rtcError ? rtcError.message ?? "" : "",
    errObj?.code ?? "",
    errObj?.name ?? "",
    errObj?.message ?? "",
  ]
    .join(" ")
    .toUpperCase();

  const label = device === "camera" ? "Camera" : "Microphone";

  if (haystack.includes("PERMISSION_DENIED") || haystack.includes("NOTALLOWED")) {
    return `${label} access was blocked. Allow it from the icon in your browser address bar, then retry.`;
  }
  if (haystack.includes("DEVICE_NOT_FOUND") || haystack.includes("NOTFOUND")) {
    return `No ${device} was found on this device.`;
  }
  if (
    haystack.includes("NOT_READABLE") ||
    haystack.includes("NOTREADABLE") ||
    haystack.includes("TRACK_IS_DISABLED")
  ) {
    return `Your ${device} is being used by another app or tab. Close it and retry.`;
  }
  return `Could not start your ${device}.`;
}

/** Turns a local <video>.play() rejection into a clear recoverable error message. */
function describePlaybackError(error: unknown): string {
  const errObj = error as { name?: string; message?: string } | null;
  const haystack = `${errObj?.name ?? ""} ${errObj?.message ?? ""}`.toUpperCase();
  if (haystack.includes("NOTALLOWED") || haystack.includes("AUTOPLAY")) {
    return "Your browser blocked local camera preview playback. Click Retry Camera to resume your video.";
  }
  return "Local camera preview playback failed. Click Retry Camera to restart your camera.";
}

/**
 * Selects a real physical camera when multiple devices exist on a laptop,
 * avoiding virtual/IR cameras that often output solid black frames by default.
 */
const VIRTUAL_OR_IR_CAMERA_RE = /virtual|obs|snap|infrared|\bir\b|depth|droidcam|manycam|splitcam|ndi/i;

async function listAvailableCameras(): Promise<MediaDeviceInfo[]> {
  try {
    // Pass skipPermissionCheck=true so Agora enumerates devices without opening
    // and immediately stopping a temporary getUserMedia() camera stream first.
    const cams = await AgoraRTC.getCameras(true);
    return Array.isArray(cams) ? cams.filter((d) => Boolean(d?.deviceId)) : [];
  } catch {
    return [];
  }
}

function pickPreferredCameraId(cameras: MediaDeviceInfo[]): string | undefined {
  if (cameras.length <= 1) return undefined;
  const physical = cameras.find((c) => !VIRTUAL_OR_IR_CAMERA_RE.test(c.label || ""));
  // Only override default if the first camera looks virtual/IR and a physical camera exists
  if (VIRTUAL_OR_IR_CAMERA_RE.test(cameras[0]?.label || "") && physical) {
    return physical.deviceId;
  }
  return undefined;
}

/**
 * Renders the local Agora camera track directly onto a native <video> element
 * using 2D scaleX(-1) mirroring (avoiding Agora's 3D rotateY(180deg) wrapper,
 * which can composite as a solid black box inside rounded thumbnails on Windows
 * Chromium GPUs), and automatically keeps playback active across layout changes.
 */
function LocalCameraCanvas({
  track,
  syncKey,
  onFrameHealth,
  onPlaybackError,
}: {
  track: LocalVideoTrackLike;
  syncKey: string;
  onFrameHealth?: (report: FrameHealthReport) => void;
  onPlaybackError?: (message: string | null) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fallbackHostRef = useRef<HTMLDivElement | null>(null);
  const onFrameHealthRef = useRef(onFrameHealth);
  const onPlaybackErrorRef = useRef(onPlaybackError);
  const isCanvasMountedRef = useRef(true);
  const [useAgoraFallback, setUseAgoraFallback] = useState(false);

  useEffect(() => {
    isCanvasMountedRef.current = true;
    return () => {
      isCanvasMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    onFrameHealthRef.current = onFrameHealth;
  }, [onFrameHealth]);

  useEffect(() => {
    onPlaybackErrorRef.current = onPlaybackError;
  }, [onPlaybackError]);

  const attachLiveStream = useCallback(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !track) return false;

    let mst: MediaStreamTrack | null = null;
    try {
      mst = track.getMediaStreamTrack?.() ?? null;
    } catch {
      mst = null;
    }

    if (!mst || typeof MediaStream === "undefined") {
      return false;
    }

    const existingTracks =
      videoEl.srcObject instanceof MediaStream ? videoEl.srcObject.getVideoTracks() : [];
    if (existingTracks[0] !== mst) {
      videoEl.srcObject = new MediaStream([mst]);
    }
    videoEl.muted = true;
    videoEl.playsInline = true;
    if (videoEl.paused) {
      try {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.then(
            () => {
              if (!isCanvasMountedRef.current || videoRef.current !== videoEl) return;
              onPlaybackErrorRef.current?.(null);
            },
            (err: unknown) => {
              if (!isCanvasMountedRef.current || videoRef.current !== videoEl) return;
              const errName = (err as { name?: string } | null)?.name;
              // Ignore AbortError only if playback has already resumed cleanly
              if (errName === "AbortError" && !videoEl.paused) {
                return;
              }
              console.error("Local camera video.play() failed:", err);
              onPlaybackErrorRef.current?.(describePlaybackError(err));
            }
          );
        } else {
          onPlaybackErrorRef.current?.(null);
        }
      } catch (err) {
        console.error("Local camera video.play() threw:", err);
        onPlaybackErrorRef.current?.(describePlaybackError(err));
      }
    } else {
      onPlaybackErrorRef.current?.(null);
    }
    return true;
  }, [track]);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !track) return;

    const attached = attachLiveStream();
    if (!attached) {
      queueMicrotask(() => setUseAgoraFallback(true));
      return;
    }

    queueMicrotask(() => setUseAgoraFallback(false));

    const ensurePlaying = () => {
      attachLiveStream();
    };
    const handlePlaying = () => {
      onPlaybackErrorRef.current?.(null);
    };

    videoEl.addEventListener("loadedmetadata", ensurePlaying);
    videoEl.addEventListener("canplay", ensurePlaying);
    videoEl.addEventListener("pause", ensurePlaying);
    videoEl.addEventListener("playing", handlePlaying);
    const resumeTimer = setTimeout(ensurePlaying, 300);

    return () => {
      clearTimeout(resumeTimer);
      videoEl.removeEventListener("loadedmetadata", ensurePlaying);
      videoEl.removeEventListener("canplay", ensurePlaying);
      videoEl.removeEventListener("pause", ensurePlaying);
      videoEl.removeEventListener("playing", handlePlaying);
      videoEl.srcObject = null;
    };
  }, [track, attachLiveStream]);

  // Re-verify stream attachment & playback on layout/connection/device transitions
  // without ever unmounting the <video> element or stopping the camera track.
  useEffect(() => {
    if (useAgoraFallback) return;
    attachLiveStream();
    const timer = setTimeout(() => {
      attachLiveStream();
    }, 200);
    return () => clearTimeout(timer);
  }, [syncKey, useAgoraFallback, attachLiveStream]);

  // Inspect actual decoded frames after camera warmup (~1.6s) to detect 0x0 or solid-black
  // laptop webcam output (e.g. driver stalling on Agora's 15fps constraint, virtual/IR cam,
  // or closed hardware privacy shutter). Stops polling once live non-black pixels appear.
  useEffect(() => {
    if (useAgoraFallback) return;
    let stopped = false;

    const probeFrame = (): boolean => {
      if (stopped) return true;
      const videoEl = videoRef.current;
      if (!videoEl) return false;

      let mst: MediaStreamTrack | null = null;
      try {
        mst = track.getMediaStreamTrack?.() ?? null;
      } catch {
        mst = null;
      }

      const vw = Number(videoEl.videoWidth || 0);
      const vh = Number(videoEl.videoHeight || 0);
      const muted = Boolean(mst?.muted);
      const label = mst?.label || "Laptop Camera";

      if (vw === 0 || vh === 0 || muted) {
        onFrameHealthRef.current?.({ isBlack: true, videoWidth: vw, videoHeight: vh, muted, label });
        return false;
      }

      // Sample a tiny 16x16 frame onto an offscreen canvas if supported in this browser
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
        if (!ctx) {
          onFrameHealthRef.current?.({ isBlack: false, videoWidth: vw, videoHeight: vh, muted, label });
          return true;
        }
        ctx.drawImage(videoEl, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        let maxBrightness = 0;
        for (let i = 0; i < data.length; i += 4) {
          const b = Math.max(data[i], data[i + 1], data[i + 2]);
          if (b > maxBrightness) maxBrightness = b;
          if (maxBrightness > 6) break;
        }
        const isBlack = maxBrightness <= 6;
        onFrameHealthRef.current?.({ isBlack, videoWidth: vw, videoHeight: vh, muted, label });
        return !isBlack;
      } catch {
        // Canvas sampling unavailable -> assume healthy if dimensions are non-zero
        onFrameHealthRef.current?.({ isBlack: false, videoWidth: vw, videoHeight: vh, muted, label });
        return true;
      }
    };

    let pollInterval: ReturnType<typeof setInterval> | null = null;
    const initialTimer = setTimeout(() => {
      if (stopped) return;
      const healthy = probeFrame();
      if (!healthy && !stopped) {
        pollInterval = setInterval(() => {
          if (probeFrame() && pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
          }
        }, 2000);
      }
    }, 1600);

    return () => {
      stopped = true;
      clearTimeout(initialTimer);
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [track, syncKey, useAgoraFallback]);

  // Fallback to Agora's DOM player only if MediaStreamTrack / MediaStream is unavailable
  useEffect(() => {
    if (!useAgoraFallback) return;
    const el = fallbackHostRef.current;
    if (!el || !track) return;
    try {
      track.play(el, { fit: "cover", mirror: true });
      onPlaybackErrorRef.current?.(null);
    } catch (err) {
      console.error("Failed to play Agora local video track:", err);
      onPlaybackErrorRef.current?.(describePlaybackError(err));
    }
    return () => {
      const stillOwnsPlayer = Boolean(el.querySelector("video"));
      if (stillOwnsPlayer && track.isPlaying) {
        try {
          track.stop();
        } catch {
          // Ignore stop errors
        }
      }
    };
  }, [track, useAgoraFallback]);

  if (useAgoraFallback) {
    return (
      <div
        ref={fallbackHostRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#111",
        }}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: "scaleX(-1)",
        display: "block",
        backgroundColor: "#111",
      }}
    />
  );
}

/**
 * Plays an Agora local or remote video track inside a guaranteed full-size
 * positioned container so it can never collapse to 0px height, and only stops
 * playback on cleanup if this specific DOM node still owns the <video> element.
 */
function VideoTrackCanvas({
  track,
  mirror = false,
}: {
  track: ICameraVideoTrack | IRemoteVideoTrack | null | undefined;
  mirror?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !track) return;

    try {
      track.play(el, { fit: "cover", mirror });
    } catch (err) {
      console.error("Failed to play Agora video track:", err);
    }

    return () => {
      const stillOwnsPlayer = Boolean(el.querySelector("video"));
      if (stillOwnsPlayer && track.isPlaying) {
        try {
          track.stop();
        } catch {
          // Ignore stop errors if track was already closed
        }
      }
    };
  }, [track, mirror]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#111",
      }}
    />
  );
}

function snapshotRemoteUsers(client: IAgoraRTCClient): RemoteParticipant[] {
  return client.remoteUsers.map((u: IAgoraRTCRemoteUser) => ({
    uid: u.uid,
    hasVideo: Boolean(u.hasVideo && u.videoTrack),
    hasAudio: Boolean(u.hasAudio && u.audioTrack),
    videoTrack: u.videoTrack,
    audioTrack: u.audioTrack,
  }));
}

export default function VideoCallRoom({
  channelName,
  appId,
  remoteRole = "Astrologer",
  remoteName,
  maxDurationSeconds = CALL_DURATION_SECONDS,
}: VideoCallRoomProps) {
  const remoteDisplayName = remoteName && remoteName.trim() ? remoteName.trim() : remoteRole;
  const isAstrologer = remoteRole === "Client";
  const sessionDurationSeconds = maxDurationSeconds > 0 ? maxDurationSeconds : CALL_DURATION_SECONDS;

  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const cameraTrackRef = useRef<LocalVideoTrackLike | null>(null);
  const micTrackRef = useRef<IMicrophoneAudioTrack | null>(null);
  const cameraEndedCleanupRef = useRef<(() => void) | null>(null);
  const micEndedCleanupRef = useRef<(() => void) | null>(null);
  const publishingTrackIdsRef = useRef<Set<string>>(new Set());
  const triedNativeCameraFallbackRef = useRef(false);
  const triedBlackCameraIdsRef = useRef<Set<string>>(new Set());
  const cameraRetryInFlightRef = useRef(false);
  const cameraRunIdRef = useRef(0);
  const micRunIdRef = useRef(0);
  const isMountedRef = useRef(true);

  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [localCameraTrack, setLocalCameraTrack] = useState<LocalVideoTrackLike | null>(null);
  const [localMicTrack, setLocalMicTrack] = useState<IMicrophoneAudioTrack | null>(null);
  const [cameraLoading, setCameraLoading] = useState(true);
  const [cameraRetrying, setCameraRetrying] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraPlaybackError, setCameraPlaybackError] = useState<string | null>(null);
  const [cameraBlackWarning, setCameraBlackWarning] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [availableCameras, setAvailableCameras] = useState<MediaDeviceInfo[]>([]);
  const [activeCameraId, setActiveCameraId] = useState<string>("");
  const [localVideoSyncTick, setLocalVideoSyncTick] = useState(0);

  const [tokenState, setTokenState] = useState<TokenState>({ status: "loading" });
  const [tokenAttempt, setTokenAttempt] = useState(0);

  // User clicks "Join Consultation" after seeing their live camera preview.
  // This click also satisfies browser autoplay policies for remote audio/video.
  const [hasEntered, setHasEntered] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [remoteUsers, setRemoteUsers] = useState<RemoteParticipant[]>([]);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // Timer logic: counts UP from 00:00 to 20:00 and disconnects Agora when reached
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isExtending, setIsExtending] = useState(false);
  const [showExtendPayment, setShowExtendPayment] = useState(false);
  const [paymentRef, setPaymentRef] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const isTimeUp = elapsedSeconds >= sessionDurationSeconds;

  const razorpayKey = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "").trim();
  const hasRazorpayKey = Boolean(razorpayKey && razorpayKey !== "rzp_test_xxxxxxxxxxxx");

  const upiPaymentUri = useMemo(
    () =>
      buildUpiPaymentUri({
        upiId: EXTEND_UPI_ID,
        payeeName: EXTEND_PAYEE_NAME,
        amountInr: EXTEND_AMOUNT_INR,
        note: `Punyam ${EXTEND_DURATION_MINUTES} Min Call Extension`,
      }),
    []
  );
  const upiQrMatrix = useMemo(() => generateQrMatrix(upiPaymentUri), [upiPaymentUri]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Autoplay failure hook from Agora SDK
  useEffect(() => {
    AgoraRTC.onAutoplayFailed = () => {
      if (isMountedRef.current) setAutoplayBlocked(true);
    };
    return () => {
      AgoraRTC.onAutoplayFailed = undefined;
    };
  }, []);

  // Safely unpublish (if published), unbind listeners, stop, and close a local track
  const disposeCameraTrack = useCallback(async (track: LocalVideoTrackLike | null) => {
    cameraEndedCleanupRef.current?.();
    cameraEndedCleanupRef.current = null;
    if (!track) return;
    const client = clientRef.current;
    if (client && client.connectionState === "CONNECTED" && client.localTracks.includes(track)) {
      try {
        await client.unpublish(track);
      } catch {
        // Ignore unpublish errors during track replacement/cleanup
      }
    }
    try {
      track.stop();
    } catch {
      // Ignore stop errors
    }
    try {
      track.close();
    } catch {
      // Ignore close errors
    }
    stopUnderlyingMediaTrack(track);
  }, []);

  const disposeMicTrack = useCallback(async (track: IMicrophoneAudioTrack | null) => {
    micEndedCleanupRef.current?.();
    micEndedCleanupRef.current = null;
    if (!track) return;
    const client = clientRef.current;
    if (client && client.connectionState === "CONNECTED" && client.localTracks.includes(track)) {
      try {
        await client.unpublish(track);
      } catch {
        // Ignore unpublish errors during track replacement/cleanup
      }
    }
    try {
      track.stop();
    } catch {
      // Ignore stop errors
    }
    try {
      track.close();
    } catch {
      // Ignore close errors
    }
    stopUnderlyingMediaTrack(track);
  }, []);

  // Helper to publish any ready, enabled, non-ended local tracks without concurrent duplicates
  const publishPendingTracks = useCallback(async (client: IAgoraRTCClient) => {
    if (client.connectionState !== "CONNECTED") return;
    const candidates = [micTrackRef.current, cameraTrackRef.current].filter(
      (t): t is IMicrophoneAudioTrack | LocalVideoTrackLike => {
        if (!t || !t.enabled || isMediaTrackEnded(t)) return false;
        if (client.localTracks.includes(t)) return false;
        if (publishingTrackIdsRef.current.has(t.getTrackId())) return false;
        return true;
      }
    );

    for (const track of candidates) {
      const trackId = track.getTrackId();
      if (
        client.connectionState !== "CONNECTED" ||
        !track.enabled ||
        isMediaTrackEnded(track) ||
        client.localTracks.includes(track) ||
        publishingTrackIdsRef.current.has(trackId)
      ) {
        continue;
      }
      publishingTrackIdsRef.current.add(trackId);
      try {
        await client.publish(track);
      } catch (err) {
        console.error(`Failed to publish ${track.trackMediaType} track:`, err);
      } finally {
        publishingTrackIdsRef.current.delete(trackId);
      }
    }
  }, []);

  // Register a freshly created camera track and watch for hardware/OS track-ended events
  const installCameraTrack = useCallback(
    async (track: LocalVideoTrackLike) => {
      const prev = cameraTrackRef.current;
      if (prev && prev !== track) {
        await disposeCameraTrack(prev);
      } else {
        cameraEndedCleanupRef.current?.();
        cameraEndedCleanupRef.current = null;
      }

      const handleEnded = () => {
        if (cameraTrackRef.current !== track) return;
        cameraTrackRef.current = null;
        void disposeCameraTrack(track);
        if (isMountedRef.current) {
          setLocalCameraTrack(null);
          setCameraBlackWarning(null);
          setCameraPlaybackError(null);
          setCameraError("Your camera stopped or was disconnected. Click Retry Camera to reconnect.");
        }
      };

      track.on("track-ended", handleEnded);
      cameraEndedCleanupRef.current = () => {
        try {
          track.off("track-ended", handleEnded);
        } catch {
          // Ignore listener cleanup errors
        }
      };

      cameraTrackRef.current = track;
      setLocalCameraTrack(track);
      setCameraOn(true);
      setCameraError(null);
      setCameraPlaybackError(null);
      setLocalVideoSyncTick((n) => n + 1);

      const cams = await listAvailableCameras();
      if (isMountedRef.current) {
        setAvailableCameras(cams);
        const currentDeviceId = track.getMediaStreamTrack?.()?.getSettings?.()?.deviceId || "";
        const activeCam = cams.find((c) => c.deviceId === currentDeviceId);

        // After permission is granted, camera labels become readable. If the OS default
        // camera is an IR or virtual camera (often solid black), automatically switch
        // to the first physical webcam.
        if (
          cams.length > 1 &&
          activeCam &&
          VIRTUAL_OR_IR_CAMERA_RE.test(activeCam.label || "") &&
          isCameraTrackWithSwitch(track)
        ) {
          const physical = cams.find((c) => !VIRTUAL_OR_IR_CAMERA_RE.test(c.label || ""));
          if (physical?.deviceId) {
            try {
              await track.setDevice(physical.deviceId);
              if (isMountedRef.current) {
                setActiveCameraId(physical.deviceId);
                setLocalVideoSyncTick((n) => n + 1);
              }
              return;
            } catch {
              // Fall back to current camera if setDevice fails
            }
          }
        }

        if (currentDeviceId) {
          setActiveCameraId(currentDeviceId);
        } else if (cams[0]?.deviceId) {
          setActiveCameraId(cams[0].deviceId);
        }
      }
    },
    [disposeCameraTrack]
  );

  // Register a freshly created microphone track and watch for track-ended events
  const installMicTrack = useCallback(
    async (track: IMicrophoneAudioTrack) => {
      const prev = micTrackRef.current;
      if (prev && prev !== track) {
        await disposeMicTrack(prev);
      } else {
        micEndedCleanupRef.current?.();
        micEndedCleanupRef.current = null;
      }

      const handleEnded = () => {
        if (micTrackRef.current !== track) return;
        micTrackRef.current = null;
        void disposeMicTrack(track);
        if (isMountedRef.current) {
          setLocalMicTrack(null);
          setMicError("Your microphone stopped or was disconnected. Toggle microphone to reconnect.");
        }
      };

      track.on("track-ended", handleEnded);
      micEndedCleanupRef.current = () => {
        try {
          track.off("track-ended", handleEnded);
        } catch {
          // Ignore listener cleanup errors
        }
      };

      micTrackRef.current = track;
      setLocalMicTrack(track);
      setMicOn(true);
      setMicError(null);
    },
    [disposeMicTrack]
  );

  // Safe, compatible standalone camera initialization (no forced 720p_1 constraint)
  const initCameraTrack = useCallback(async (preferredDeviceOverride?: string): Promise<LocalVideoTrackLike | null> => {
    const runId = ++cameraRunIdRef.current;
    setCameraLoading(true);
    setCameraError(null);
    setCameraPlaybackError(null);
    if (!preferredDeviceOverride) {
      triedNativeCameraFallbackRef.current = false;
      triedBlackCameraIdsRef.current.clear();
    }
    try {
      // Unpublish & close any stale/ended camera track before requesting a fresh handle
      if (cameraTrackRef.current) {
        const oldTrack = cameraTrackRef.current;
        cameraTrackRef.current = null;
        setLocalCameraTrack(null);
        await disposeCameraTrack(oldTrack);
      }

      const camsBefore = await listAvailableCameras();
      const targetCameraId = preferredDeviceOverride || pickPreferredCameraId(camsBefore);
      const track = targetCameraId
        ? await AgoraRTC.createCameraVideoTrack({ cameraId: targetCameraId })
        : await AgoraRTC.createCameraVideoTrack();
      if (!isMountedRef.current || cameraRunIdRef.current !== runId) {
        track.close();
        return null;
      }

      await installCameraTrack(track);

      const client = clientRef.current;
      if (client && client.connectionState === "CONNECTED") {
        await publishPendingTracks(client);
      }
      return track;
    } catch (err) {
      console.error("Camera initialization failed:", err);
      if (isMountedRef.current && cameraRunIdRef.current === runId) {
        setCameraError(describeDeviceError(err, "camera"));
        setLocalCameraTrack(null);
      }
      return null;
    } finally {
      if (isMountedRef.current && cameraRunIdRef.current === runId) {
        setCameraLoading(false);
      }
    }
  }, [disposeCameraTrack, installCameraTrack, publishPendingTracks]);

  // Fallback when Agora's default 15fps camera constraint stalls a Windows laptop webcam
  // (0x0 or solid-black frames): acquire the webcam with plain browser getUserMedia({ video: true })
  // so the OS chooses its native 30fps profile, then wrap it in AgoraRTC.createCustomVideoTrack.
  const initNativeFallbackCameraTrack = useCallback(
    async (deviceId?: string): Promise<LocalVideoTrackLike | null> => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        return null;
      }
      const runId = ++cameraRunIdRef.current;
      setCameraLoading(true);
      setCameraError(null);
      try {
        if (cameraTrackRef.current) {
          const oldTrack = cameraTrackRef.current;
          cameraTrackRef.current = null;
          setLocalCameraTrack(null);
          await disposeCameraTrack(oldTrack);
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: deviceId ? { deviceId: { ideal: deviceId } } : true,
          audio: false,
        });
        const rawTrack = stream.getVideoTracks()[0];
        if (!rawTrack) {
          stream.getTracks().forEach((t) => t.stop());
          if (isMountedRef.current && cameraRunIdRef.current === runId) {
            setCameraError("No active video track returned by your laptop camera. Click Retry Camera.");
          }
          return null;
        }
        const customTrack = AgoraRTC.createCustomVideoTrack({ mediaStreamTrack: rawTrack });
        if (!isMountedRef.current || cameraRunIdRef.current !== runId) {
          customTrack.close();
          rawTrack.stop();
          return null;
        }

        await installCameraTrack(customTrack);

        const client = clientRef.current;
        if (client && client.connectionState === "CONNECTED") {
          await publishPendingTracks(client);
        }
        return customTrack;
      } catch (err) {
        console.warn("Native getUserMedia camera fallback failed:", err);
        if (isMountedRef.current && cameraRunIdRef.current === runId) {
          setCameraError(describeDeviceError(err, "camera"));
          setLocalCameraTrack(null);
        }
        return null;
      } finally {
        if (isMountedRef.current && cameraRunIdRef.current === runId) {
          setCameraLoading(false);
        }
      }
    },
    [disposeCameraTrack, installCameraTrack, publishPendingTracks]
  );

  // Handles black/0x0 camera output detected by LocalCameraCanvas:
  // 1) Try any other untested camera device on the laptop
  // 2) Try plain native getUserMedia({ video: true }) without Agora's 15fps constraint
  // 3) If still pure black, surface a clear diagnostic banner (shutter / Fn key / OS privacy)
  const handleLocalFrameHealth = useCallback(
    (report: FrameHealthReport) => {
      if (!isMountedRef.current) return;
      if (!report.isBlack) {
        setCameraBlackWarning(null);
        return;
      }

      const activeId = activeCameraId || cameraTrackRef.current?.getMediaStreamTrack?.()?.getSettings?.()?.deviceId || "";
      if (activeId) {
        triedBlackCameraIdsRef.current.add(activeId);
      }

      // Step 1: If the laptop has another camera we haven't tried yet, switch to it automatically
      const nextUntested = availableCameras.find(
        (c) => c.deviceId && !triedBlackCameraIdsRef.current.has(c.deviceId)
      );
      if (nextUntested?.deviceId) {
        triedBlackCameraIdsRef.current.add(nextUntested.deviceId);
        const track = cameraTrackRef.current;
        if (track && isCameraTrackWithSwitch(track)) {
          void track
            .setDevice(nextUntested.deviceId)
            .then(() => {
              if (isMountedRef.current) {
                setActiveCameraId(nextUntested.deviceId);
                setLocalVideoSyncTick((n) => n + 1);
              }
            })
            .catch(() => {
              void initCameraTrack(nextUntested.deviceId);
            });
          return;
        }
        void initCameraTrack(nextUntested.deviceId);
        return;
      }

      // Step 2: Try plain native getUserMedia({ video: true }) once in case Agora's 15fps
      // capture constraint caused the laptop's webcam driver to output black/0x0 frames.
      if (!triedNativeCameraFallbackRef.current) {
        triedNativeCameraFallbackRef.current = true;
        void initNativeFallbackCameraTrack(activeId || undefined);
        return;
      }

      // Step 3: Hardware/OS privacy block — give the user an exact actionable diagnostic message
      const camLabel = report.label || "Laptop Camera";
      if (report.muted) {
        setCameraBlackWarning(
          `Your camera ("${camLabel}") is muted by Windows or your laptop's Fn/privacy switch. Turn your laptop camera switch ON and click Retry Camera.`
        );
      } else {
        setCameraBlackWarning(
          `Your camera ("${camLabel}") is sending a black image. Check your laptop's physical camera shutter, keyboard camera key (Fn + Camera), or Windows Privacy → Camera settings.`
        );
      }
    },
    [activeCameraId, availableCameras, initCameraTrack, initNativeFallbackCameraTrack]
  );

  const handleLocalPlaybackError = useCallback((message: string | null) => {
    if (isMountedRef.current) {
      setCameraPlaybackError(message);
    }
  }, []);

  // Deduplicated retry handler used by cameraError, cameraBlackWarning, and playback error UIs.
  // Disposes the failed/stalled track, recreates a fresh track, attaches it to the persistent
  // preview, and publishes it if already connected. Leaves cameraBlackWarning intact until
  // handleLocalFrameHealth verifies non-black frames from the replacement camera.
  const handleRetryCamera = useCallback(async () => {
    if (cameraRetryInFlightRef.current) return;
    cameraRetryInFlightRef.current = true;
    setCameraRetrying(true);
    try {
      await initCameraTrack();
    } finally {
      cameraRetryInFlightRef.current = false;
      if (isMountedRef.current) {
        setCameraRetrying(false);
      }
    }
  }, [initCameraTrack]);

  const initMicTrack = useCallback(async (): Promise<IMicrophoneAudioTrack | null> => {
    const runId = ++micRunIdRef.current;
    setMicError(null);
    try {
      if (micTrackRef.current) {
        const oldTrack = micTrackRef.current;
        micTrackRef.current = null;
        setLocalMicTrack(null);
        await disposeMicTrack(oldTrack);
      }

      let track: IMicrophoneAudioTrack;
      try {
        track = await AgoraRTC.createMicrophoneAudioTrack({ ANS: true, AEC: true, AGC: true });
      } catch {
        track = await AgoraRTC.createMicrophoneAudioTrack();
      }
      if (!isMountedRef.current || micRunIdRef.current !== runId) {
        track.close();
        return null;
      }

      await installMicTrack(track);

      const client = clientRef.current;
      if (client && client.connectionState === "CONNECTED") {
        await publishPendingTracks(client);
      }
      return track;
    } catch (err) {
      console.error("Microphone initialization failed:", err);
      if (isMountedRef.current && micRunIdRef.current === runId) {
        setMicError(describeDeviceError(err, "microphone"));
        setLocalMicTrack(null);
      }
      return null;
    }
  }, [disposeMicTrack, installMicTrack, publishPendingTracks]);

  // Acquire mic + camera atomically on mount using Agora's combined helper (single permission
  // prompt, default compatible camera constraints), falling back sequentially & independently
  // so a failure in one device never prevents the other from working.
  useEffect(() => {
    let disposed = false;

    const initMediaOnMount = async () => {
      const camRunId = ++cameraRunIdRef.current;
      const micRunId = ++micRunIdRef.current;
      setCameraLoading(true);
      setCameraError(null);
      setMicError(null);

      try {
        const camsBefore = await listAvailableCameras();
        const preferredCameraId = pickPreferredCameraId(camsBefore);
        const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks(
          { ANS: true, AEC: true, AGC: true },
          preferredCameraId ? { cameraId: preferredCameraId } : {}
        );

        if (
          disposed ||
          !isMountedRef.current ||
          cameraRunIdRef.current !== camRunId ||
          micRunIdRef.current !== micRunId
        ) {
          audioTrack.close();
          videoTrack.close();
          return;
        }

        await installMicTrack(audioTrack);
        await installCameraTrack(videoTrack);
        if (isMountedRef.current && cameraRunIdRef.current === camRunId) {
          setCameraLoading(false);
        }
        return;
      } catch (combinedErr) {
        if (disposed || !isMountedRef.current) return;
        console.warn(
          "Combined mic+camera init failed, falling back to independent sequential init:",
          combinedErr
        );
      }

      // Independent sequential fallback: microphone first, then camera
      if (disposed || !isMountedRef.current) return;
      await initMicTrack();
      if (disposed || !isMountedRef.current) return;
      await initCameraTrack();
    };

    queueMicrotask(() => {
      if (disposed) return;
      void initMediaOnMount();
    });

    return () => {
      disposed = true;
      cameraRunIdRef.current += 1;
      micRunIdRef.current += 1;
      cameraEndedCleanupRef.current?.();
      cameraEndedCleanupRef.current = null;
      micEndedCleanupRef.current?.();
      micEndedCleanupRef.current = null;
      cameraTrackRef.current?.stop();
      cameraTrackRef.current?.close();
      stopUnderlyingMediaTrack(cameraTrackRef.current);
      cameraTrackRef.current = null;
      micTrackRef.current?.stop();
      micTrackRef.current?.close();
      micTrackRef.current = null;
    };
  }, [initCameraTrack, initMicTrack, installCameraTrack, installMicTrack]);

  // Fetch the RTC token from our server route
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    fetch("/api/agora/token/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channelName, uid: 0 }),
      signal: controller.signal,
    })
      .then(async (res) => {
        const data: Record<string, unknown> = await res
          .json()
          .catch(() => ({} as Record<string, unknown>));
        if (cancelled) return;

        if (res.ok && typeof data.token === "string" && data.token.length > 0) {
          const uid = typeof data.uid === "number" ? data.uid : 0;
          const resolvedAppId =
            (typeof data.appId === "string" && data.appId.trim()) ||
            (typeof data.app_id === "string" && data.app_id.trim()) ||
            appId.trim();
          if (!resolvedAppId) {
            setTokenState({
              status: "error",
              message: "Agora App ID is missing for this call.",
              fix: "Set NEXT_PUBLIC_AGORA_APP_ID in your environment variables or configure it on the backend.",
            });
            return;
          }
          setTokenState({ status: "ready", token: data.token, uid, appId: resolvedAppId });
          return;
        }

        setTokenState({
          status: "error",
          message:
            typeof data.error === "string"
              ? data.error
              : `Could not get an Agora token (HTTP ${res.status}).`,
          detail: typeof data.detail === "string" ? data.detail : undefined,
          fix: typeof data.fix === "string" ? data.fix : undefined,
        });
      })
      .catch((err: unknown) => {
        if (cancelled || (err as { name?: string })?.name === "AbortError") return;
        setTokenState({
          status: "error",
          message: "Could not reach the server to start the call.",
          detail: err instanceof Error ? err.message : String(err),
        });
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [channelName, tokenAttempt, appId]);

  // Join the Agora channel once the user clicks "Join Consultation" and token is ready
  const tokenValue = tokenState.status === "ready" ? tokenState.token : null;
  const tokenUid = tokenState.status === "ready" ? tokenState.uid : 0;
  const tokenAppId = tokenState.status === "ready" ? tokenState.appId : appId.trim();

  useEffect(() => {
    if (!hasEntered || !tokenValue || !tokenAppId || isTimeUp) return;

    let cancelled = false;
    const publishingSet = publishingTrackIdsRef.current;
    publishingSet.clear();
    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    clientRef.current = client;

    const syncRemotes = () => {
      if (!cancelled && isMountedRef.current) {
        setRemoteUsers(snapshotRemoteUsers(client));
      }
    };

    const subscribeAndPlay = async (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
      try {
        if (mediaType === "video" && user.videoTrack) {
          syncRemotes();
          return;
        }
        if (mediaType === "audio" && user.audioTrack) {
          user.audioTrack.play();
          syncRemotes();
          return;
        }
        await client.subscribe(user, mediaType);
        if (cancelled) return;
        if (mediaType === "audio") {
          user.audioTrack?.play();
        }
        syncRemotes();
      } catch (err) {
        console.error(`Failed to subscribe to remote ${mediaType}:`, err);
      }
    };

    // Attach ALL remote listeners BEFORE calling client.join() so no event is ever missed
    client.on("user-joined", () => {
      syncRemotes();
    });

    client.on("user-published", (user, mediaType) => {
      if (mediaType === "audio" || mediaType === "video") {
        void subscribeAndPlay(user, mediaType);
      }
    });

    client.on("user-unpublished", (user, mediaType) => {
      if (mediaType === "video" && user.videoTrack?.isPlaying) {
        try {
          user.videoTrack.stop();
        } catch {
          // Ignore stop errors
        }
      }
      syncRemotes();
    });

    client.on("user-info-updated", () => {
      syncRemotes();
    });

    client.on("user-left", () => {
      syncRemotes();
    });

    client.on("connection-state-change", (curState) => {
      if (!cancelled && isMountedRef.current) {
        setIsConnected(curState === "CONNECTED");
      }
    });

    const connect = async () => {
      try {
        setJoinError(null);
        await client.join(tokenAppId, channelName, tokenValue, tokenUid);
        if (cancelled) {
          await client.leave();
          return;
        }
        setIsConnected(true);

        // Subscribe to anyone who was ALREADY in the room before we joined
        for (const existingUser of client.remoteUsers) {
          if (existingUser.hasVideo && !existingUser.videoTrack) {
            await subscribeAndPlay(existingUser, "video");
          }
          if (existingUser.hasAudio && !existingUser.audioTrack) {
            await subscribeAndPlay(existingUser, "audio");
          }
        }
        syncRemotes();

        // Publish our live mic and camera tracks (guarded against duplicate concurrent calls)
        await publishPendingTracks(client);
      } catch (err) {
        console.error("Failed to join Agora channel:", err);
        if (!cancelled && isMountedRef.current) {
          setJoinError(err instanceof Error ? err.message : "Could not connect to the call room.");
        }
      }
    };

    void connect();

    return () => {
      cancelled = true;
      publishingSet.clear();
      setIsConnected(false);
      setRemoteUsers([]);
      try {
        client.remoteUsers.forEach((u) => {
          try {
            u.audioTrack?.stop();
            u.videoTrack?.stop();
          } catch {
            // Ignore stop errors during disconnect
          }
        });
      } catch {
        // Ignore remote user iteration errors
      }
      client.removeAllListeners();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
      void client.leave().catch(() => {});
    };
  }, [hasEntered, tokenValue, tokenUid, tokenAppId, channelName, isTimeUp, publishPendingTracks]);

  // If local tracks finish creating or are re-enabled AFTER joining, publish them safely
  useEffect(() => {
    const client = clientRef.current;
    if (!isConnected || !client) return;
    void publishPendingTracks(client);
  }, [isConnected, localCameraTrack, localMicTrack, cameraOn, micOn, publishPendingTracks]);

  const handleToggleMic = useCallback(async () => {
    const track = micTrackRef.current;
    if (!track || isMediaTrackEnded(track)) {
      await initMicTrack();
      return;
    }
    const next = !micOn;
    try {
      await track.setEnabled(next);
      setMicOn(next);
      if (next && clientRef.current && clientRef.current.connectionState === "CONNECTED") {
        await publishPendingTracks(clientRef.current);
      }
    } catch (err) {
      console.error("Failed to toggle microphone:", err);
      if (next) {
        await initMicTrack();
      }
    }
  }, [micOn, initMicTrack, publishPendingTracks]);

  const handleSwitchCamera = useCallback(async () => {
    const track = cameraTrackRef.current;
    const cams = availableCameras.length > 1 ? availableCameras : await listAvailableCameras();
    if (cams.length <= 1) return;
    if (isMountedRef.current) {
      setAvailableCameras(cams);
    }
    const currentIdx = cams.findIndex((c) => c.deviceId === activeCameraId);
    const nextCam = cams[(currentIdx + 1) % cams.length];
    if (!nextCam?.deviceId) return;

    if (!track || isMediaTrackEnded(track) || !isCameraTrackWithSwitch(track)) {
      await initCameraTrack(nextCam.deviceId);
      return;
    }

    try {
      await track.setDevice(nextCam.deviceId);
      if (isMountedRef.current) {
        setActiveCameraId(nextCam.deviceId);
        setCameraError(null);
        setCameraPlaybackError(null);
        setLocalVideoSyncTick((n) => n + 1);
      }
    } catch (err) {
      console.error("Failed to switch camera:", err);
      await initCameraTrack(nextCam.deviceId);
    }
  }, [availableCameras, activeCameraId, initCameraTrack]);

  const handleToggleCamera = useCallback(async () => {
    const track = cameraTrackRef.current;
    if (!track || isMediaTrackEnded(track)) {
      await initCameraTrack();
      return;
    }
    const next = !cameraOn;
    try {
      await track.setEnabled(next);
      setCameraOn(next);
      if (next) {
        setLocalVideoSyncTick((n) => n + 1);
      }
      if (next && clientRef.current && clientRef.current.connectionState === "CONNECTED") {
        await publishPendingTracks(clientRef.current);
      }
    } catch (err) {
      console.error("Failed to toggle camera:", err);
      if (next) {
        await initCameraTrack();
      }
    }
  }, [cameraOn, initCameraTrack, publishPendingTracks]);

  // Timer count-up from 00:00 to 20:00 - starts once connected and disconnects at 20:00
  useEffect(() => {
    if (!isConnected || isTimeUp) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => (prev < sessionDurationSeconds ? prev + 1 : sessionDurationSeconds));
    }, 1000);
    return () => clearInterval(timer);
  }, [isConnected, isTimeUp, sessionDurationSeconds]);

  const formatTime = (seconds: number) => {
    const clamped = Math.max(0, Math.min(seconds, sessionDurationSeconds));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const resumeExtendedCall = useCallback(() => {
    setShowExtendPayment(false);
    setPaymentError(null);
    setPaymentRef("");
    setIsExtending(false);
    setElapsedSeconds(0);
  }, []);

  const handleCopyUpi = useCallback(() => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(EXTEND_UPI_ID).then(() => {
        if (!isMountedRef.current) return;
        setCopiedUpi(true);
        setTimeout(() => {
          if (isMountedRef.current) setCopiedUpi(false);
        }, 2000);
      }).catch(() => {});
    }
  }, []);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as RazorpayWindow).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleEndCall = useCallback(async () => {
    try {
      cameraEndedCleanupRef.current?.();
      cameraEndedCleanupRef.current = null;
      micEndedCleanupRef.current?.();
      micEndedCleanupRef.current = null;
      cameraTrackRef.current?.stop();
      cameraTrackRef.current?.close();
      stopUnderlyingMediaTrack(cameraTrackRef.current);
      cameraTrackRef.current = null;
      micTrackRef.current?.stop();
      micTrackRef.current?.close();
      micTrackRef.current = null;
      if (clientRef.current) {
        await clientRef.current.leave();
      }
    } catch (err) {
      console.error("Error while leaving the call", err);
    }
    window.location.href = "/";
  }, []);

  const handleRazorpayExtend = async () => {
    setIsExtending(true);
    setPaymentError(null);
    try {
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: EXTEND_AMOUNT_INR, bookingId: `EXT_${channelName}_${Date.now()}` }),
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok) {
        throw new Error(
          typeof orderData.error === "string" && orderData.error
            ? orderData.error
            : "Could not start online checkout. You can still pay via the UPI QR code above."
        );
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) throw new Error("Failed to load Razorpay. Please use the UPI QR code above.");

      const RazorpayCtor = (window as RazorpayWindow).Razorpay;
      if (!RazorpayCtor) throw new Error("Razorpay checkout is unavailable. Please use the UPI QR code above.");

      const options = {
        key: razorpayKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Punyam Consultation",
        description: `${EXTEND_DURATION_MINUTES} Mins Call Extension`,
        order_id: orderData.orderId,
        theme: { color: "#8ba145" },
        handler: function () {
          resumeExtendedCall();
        },
        modal: {
          ondismiss: function () {
            if (isMountedRef.current) setIsExtending(false);
          },
        },
      };

      const rzp = new RazorpayCtor(options);
      rzp.open();
    } catch (err) {
      console.error("Call extension payment failed:", err);
      if (isMountedRef.current) {
        setPaymentError(
          err instanceof Error
            ? err.message
            : "Online payment failed. Please pay using the UPI QR code above."
        );
        setIsExtending(false);
      }
    }
  };

  const remoteMicOff = remoteUsers.length > 0 && remoteUsers.every((u) => !u.hasAudio);

  // Never hide cameraError behind remoteMicOff — show all active warnings clearly.
  const activeWarnings = useMemo(() => {
    const warnings: Array<{ text: string; recoverableCamera?: boolean; tone?: "error" | "warning" }> = [];
    if (joinError) warnings.push({ text: joinError, tone: "error" });
    if (micError) warnings.push({ text: micError, tone: "error" });
    if (cameraError) warnings.push({ text: cameraError, tone: "error" });
    if (cameraPlaybackError && !cameraError) {
      warnings.push({ text: cameraPlaybackError, recoverableCamera: true, tone: "error" });
    }
    if (cameraBlackWarning && !cameraError) {
      warnings.push({ text: cameraBlackWarning, recoverableCamera: true, tone: "warning" });
    }
    if (remoteMicOff) {
      warnings.push({ text: `${remoteDisplayName}'s microphone is off - they cannot be heard.`, tone: "error" });
    }
    return warnings;
  }, [joinError, micError, cameraError, cameraPlaybackError, cameraBlackWarning, remoteMicOff, remoteDisplayName]);

  // Token error screen
  if (tokenState.status === "error") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          minHeight: "100%",
          background: "#111",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px",
        }}
      >
        <div style={{ maxWidth: "520px", textAlign: "center", color: "#fff" }}>
          <AlertTriangle size={40} color="#ff4444" style={{ marginBottom: "16px" }} />
          <h2 style={{ fontSize: "22px", marginBottom: "12px", fontFamily: "var(--font-playfair)", color: "#fff" }}>
            Unable to start the call
          </h2>
          <p style={{ color: "#bbb", lineHeight: 1.6, marginBottom: "16px" }}>{tokenState.message}</p>
          {tokenState.fix && (
            <p style={{ color: "#8ba145", fontSize: "14px", lineHeight: 1.6, marginBottom: "12px" }}>
              {tokenState.fix}
            </p>
          )}
          {tokenState.detail && (
            <p style={{ color: "#777", fontSize: "12px", lineHeight: 1.6, marginBottom: "12px", wordBreak: "break-word" }}>
              {tokenState.detail}
            </p>
          )}
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "16px" }}>
            <button
              onClick={() => {
                setTokenState({ status: "loading" });
                setTokenAttempt((n) => n + 1);
              }}
              style={{
                padding: "12px 24px",
                background: "#8ba145",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Try Again
            </button>
            <button
              onClick={() => {
                window.location.href = "/";
              }}
              style={{
                padding: "12px 24px",
                background: "rgba(255,255,255,0.1)",
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ready = tokenState.status === "ready";
  const hasRemoteParticipants = remoteUsers.length > 0;
  // Local video stays in ONE persistent DOM container across pre-join, waiting,
  // active-call thumbnail, and remote-left states — only its layout style changes.
  const isLocalThumbnail = hasEntered && hasRemoteParticipants;
  const localVideoActive = Boolean(localCameraTrack && cameraOn);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "100%",
        backgroundColor: "#111",
        borderRadius: 0,
        overflow: "hidden",
      }}
    >
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>

      {/* REMOTE VIDEO MAIN STAGE (rendered behind local thumbnail whenever remote participant(s) are connected) */}
      {hasEntered && hasRemoteParticipants && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            flexWrap: "wrap",
            zIndex: 1,
            filter: isTimeUp ? "blur(16px)" : "none",
            transition: "filter 0.5s ease",
          }}
        >
          {remoteUsers.map((user) => (
            <div
              key={String(user.uid)}
              style={{
                flex: 1,
                minWidth: "min(300px, 100%)",
                height: "100%",
                position: "relative",
                backgroundColor: "#141414",
                overflow: "hidden",
              }}
            >
              {user.hasVideo && user.videoTrack ? (
                <VideoTrackCanvas track={user.videoTrack} mirror={false} />
              ) : (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "12px",
                    color: "#ccc",
                    background: "radial-gradient(circle at center, #242424 0%, #111 100%)",
                    padding: "24px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      width: "72px",
                      height: "72px",
                      borderRadius: "50%",
                      background: "rgba(139,161,69,0.2)",
                      border: "2px solid #8ba145",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#c8df7b",
                    }}
                  >
                    <VideoOff size={30} />
                  </div>
                  <p style={{ fontSize: "16px", fontWeight: 600, color: "#fff", margin: 0 }}>
                    {remoteDisplayName}&apos;s camera is off
                  </p>
                  <p style={{ fontSize: "13px", color: "#999", margin: 0 }}>
                    {user.hasAudio ? "Connected with audio" : "Waiting for video stream..."}
                  </p>
                </div>
              )}

              <div
                style={{
                  position: "absolute",
                  bottom: 120,
                  left: 16,
                  zIndex: 10,
                  background: "rgba(0,0,0,0.65)",
                  color: "white",
                  padding: "6px 16px",
                  borderRadius: "20px",
                  fontSize: "14px",
                  fontWeight: 600,
                  backdropFilter: "blur(10px)",
                }}
              >
                {remoteDisplayName}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PERSISTENT LOCAL VIDEO CONTAINER:
          - Pre-join (!hasEntered): fills large main area
          - Waiting (hasEntered && no remote): fills large main area
          - Remote joined (hasEntered && remote connected): shrinks to bottom-right thumbnail
          - Remote left (hasEntered && no remote): returns to large main area without stopping track */}
      <div
        key="persistent-local-video-stage"
        data-testid="local-video-stage"
        data-layout={isLocalThumbnail ? "thumbnail" : "main"}
        style={
          isLocalThumbnail
            ? {
                position: "absolute",
                top: "auto",
                left: "auto",
                bottom: 116,
                right: 16,
                width: "clamp(120px, 22vw, 220px)",
                height: "clamp(150px, 26vh, 220px)",
                borderRadius: "16px",
                overflow: "hidden",
                border: "2px solid rgba(255,255,255,0.25)",
                boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
                backgroundColor: "#222",
                zIndex: 15,
                ...(isTimeUp ? { filter: "blur(16px)" } : {}),
              }
            : {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: "100%",
                height: "100%",
                overflow: "hidden",
                backgroundColor: "#1a1a1a",
                zIndex: 2,
                ...(isTimeUp ? { filter: "blur(16px)" } : {}),
              }
        }
      >
        {localVideoActive && localCameraTrack ? (
          <LocalCameraCanvas
            key="local-camera-canvas"
            track={localCameraTrack}
            syncKey={`${hasEntered}-${isLocalThumbnail}-${isConnected}-${activeCameraId}-${localVideoSyncTick}`}
            onFrameHealth={handleLocalFrameHealth}
            onPlaybackError={handleLocalPlaybackError}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: isLocalThumbnail ? "6px" : "12px",
              background: isLocalThumbnail ? "#262626" : "#1a1a1a",
              color: "#ccc",
              padding: isLocalThumbnail ? "10px" : "24px",
              textAlign: "center",
            }}
          >
            {cameraLoading ? (
              <>
                <div
                  style={{
                    width: isLocalThumbnail ? "24px" : "48px",
                    height: isLocalThumbnail ? "24px" : "48px",
                    borderRadius: "50%",
                    border: isLocalThumbnail ? "2px solid #444" : "3px solid #333",
                    borderTopColor: "#8ba145",
                    animation: "spin 1s linear infinite",
                  }}
                />
                <p style={{ fontSize: isLocalThumbnail ? "11.5px" : "15px", color: "#ddd", margin: 0 }}>
                  Starting camera...
                </p>
                {!isLocalThumbnail && (
                  <p style={{ fontSize: "13px", color: "#888", margin: 0 }}>
                    Please allow camera &amp; microphone access if your browser prompts.
                  </p>
                )}
              </>
            ) : (
              <>
                <VideoOff size={isLocalThumbnail ? 20 : 40} color="#888" />
                <p
                  style={{
                    fontSize: isLocalThumbnail ? "12px" : "16px",
                    fontWeight: 600,
                    color: "#fff",
                    margin: 0,
                  }}
                >
                  {cameraError ? "Camera unavailable" : "Camera Off"}
                </p>
                {!isLocalThumbnail && cameraError && (
                  <p style={{ fontSize: "13px", color: "#ff9b9b", maxWidth: "420px", lineHeight: 1.5, margin: 0 }}>
                    {cameraError}
                  </p>
                )}
                {cameraError && (
                  <button
                    type="button"
                    onClick={() => void handleRetryCamera()}
                    disabled={cameraRetrying || cameraLoading}
                    style={{
                      marginTop: isLocalThumbnail ? "2px" : "6px",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: isLocalThumbnail ? "5px 10px" : "10px 18px",
                      borderRadius: "8px",
                      background: "rgba(255,255,255,0.14)",
                      color: "#fff",
                      border: "1px solid rgba(255,255,255,0.24)",
                      fontSize: isLocalThumbnail ? "11px" : "13px",
                      fontWeight: 600,
                      cursor: cameraRetrying || cameraLoading ? "not-allowed" : "pointer",
                      opacity: cameraRetrying || cameraLoading ? 0.65 : 1,
                    }}
                  >
                    <RefreshCw size={isLocalThumbnail ? 12 : 14} /> {cameraRetrying ? "Retrying..." : "Retry Camera"}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* Compact Switch Camera button when multiple cameras exist on this device */}
        {localVideoActive && availableCameras.length > 1 && (
          <button
            type="button"
            onClick={() => void handleSwitchCamera()}
            title="Switch camera"
            style={{
              position: "absolute",
              top: isLocalThumbnail ? 8 : 16,
              right: isLocalThumbnail ? 8 : 16,
              zIndex: 25,
              background: "rgba(0,0,0,0.65)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.25)",
              borderRadius: "999px",
              padding: isLocalThumbnail ? "5px 8px" : "8px 12px",
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              fontSize: isLocalThumbnail ? "10.5px" : "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <SwitchCamera size={isLocalThumbnail ? 13 : 15} />
            {!isLocalThumbnail && <span>Switch Camera</span>}
          </button>
        )}

        {/* Local "You" badge inside active call (both main waiting view and small thumbnail) */}
        {hasEntered && (
          <div
            style={
              isLocalThumbnail
                ? {
                    position: "absolute",
                    bottom: 8,
                    left: 8,
                    zIndex: 5,
                    background: "rgba(0,0,0,0.65)",
                    color: "white",
                    padding: "3px 10px",
                    borderRadius: "10px",
                    fontSize: "11px",
                    fontWeight: 600,
                  }
                : {
                    position: "absolute",
                    bottom: 120,
                    left: 16,
                    zIndex: 10,
                    background: "rgba(0,0,0,0.65)",
                    color: "white",
                    padding: "6px 16px",
                    borderRadius: "20px",
                    fontSize: "14px",
                    fontWeight: 600,
                  }
            }
          >
            You
          </div>
        )}
      </div>

      {/* PRE-JOIN OVERLAYS & JOIN BAR */}
      {!hasEntered ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              right: 16,
              zIndex: 20,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "8px",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                background: "rgba(0,0,0,0.65)",
                color: "#fff",
                padding: "8px 16px",
                borderRadius: "999px",
                fontSize: "13px",
                fontWeight: 600,
                backdropFilter: "blur(10px)",
              }}
            >
              Camera Preview — You
            </div>
            {micError && (
              <div
                style={{
                  background: "rgba(255,68,68,0.9)",
                  color: "#fff",
                  padding: "8px 14px",
                  borderRadius: "12px",
                  fontSize: "12.5px",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  maxWidth: "min(480px, 100%)",
                }}
              >
                <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                <span>{micError}</span>
              </div>
            )}
            {cameraPlaybackError && !cameraError && (
              <div
                style={{
                  background: "rgba(220,38,38,0.92)",
                  color: "#fff",
                  padding: "8px 14px",
                  borderRadius: "12px",
                  fontSize: "12.5px",
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  maxWidth: "min(540px, 100%)",
                  pointerEvents: "auto",
                }}
              >
                <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                <span style={{ flex: "1 1 220px" }}>{cameraPlaybackError}</span>
                <button
                  type="button"
                  onClick={() => void handleRetryCamera()}
                  disabled={cameraRetrying || cameraLoading}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "5px 11px",
                    borderRadius: "8px",
                    background: "rgba(255,255,255,0.2)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.35)",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: cameraRetrying || cameraLoading ? "not-allowed" : "pointer",
                    opacity: cameraRetrying || cameraLoading ? 0.65 : 1,
                    flexShrink: 0,
                  }}
                >
                  <RefreshCw size={12} /> {cameraRetrying ? "Retrying..." : "Retry Camera"}
                </button>
              </div>
            )}
            {cameraBlackWarning && !cameraError && (
              <div
                style={{
                  background: "rgba(217,119,6,0.92)",
                  color: "#fff",
                  padding: "8px 14px",
                  borderRadius: "12px",
                  fontSize: "12.5px",
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  maxWidth: "min(540px, 100%)",
                  pointerEvents: "auto",
                }}
              >
                <AlertTriangle size={15} style={{ flexShrink: 0 }} />
                <span style={{ flex: "1 1 220px" }}>{cameraBlackWarning}</span>
                <button
                  type="button"
                  onClick={() => void handleRetryCamera()}
                  disabled={cameraRetrying || cameraLoading}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "5px 11px",
                    borderRadius: "8px",
                    background: "rgba(255,255,255,0.2)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.35)",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: cameraRetrying || cameraLoading ? "not-allowed" : "pointer",
                    opacity: cameraRetrying || cameraLoading ? 0.65 : 1,
                    flexShrink: 0,
                  }}
                >
                  <RefreshCw size={12} /> {cameraRetrying ? "Retrying..." : "Retry Camera"}
                </button>
              </div>
            )}
          </div>

          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 20,
              padding: "28px 20px 24px",
              background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 70%, transparent 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <p style={{ color: "#e5e5e5", fontSize: "14px", margin: 0, textAlign: "center" }}>
              Ready to join your call with <strong>{remoteDisplayName}</strong>?
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", justifyContent: "center" }}>
              <button
                type="button"
                onClick={() => void handleToggleMic()}
                title={micOn && localMicTrack ? "Mute microphone" : "Unmute microphone"}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  border: "none",
                  background: micOn && localMicTrack ? "rgba(255,255,255,0.18)" : "#ff4444",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {micOn && localMicTrack ? <Mic size={22} /> : <MicOff size={22} />}
              </button>

              <button
                type="button"
                onClick={() => void handleToggleCamera()}
                title={cameraOn && localCameraTrack ? "Turn camera off" : "Turn camera on"}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  border: "none",
                  background: cameraOn && localCameraTrack ? "rgba(255,255,255,0.18)" : "#ff4444",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                {cameraOn && localCameraTrack ? <Video size={22} /> : <VideoOff size={22} />}
              </button>

              <button
                type="button"
                onClick={() => setHasEntered(true)}
                disabled={!ready}
                style={{
                  padding: "13px 30px",
                  background: ready ? "#8ba145" : "#444",
                  color: "#fff",
                  border: "none",
                  borderRadius: "999px",
                  cursor: ready ? "pointer" : "not-allowed",
                  fontWeight: 700,
                  fontSize: "15px",
                  boxShadow: ready ? "0 6px 20px rgba(139,161,69,0.4)" : "none",
                }}
              >
                {ready ? "Join Consultation" : "Preparing room..."}
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Top-left overlays: Timer, Warnings (never hiding camera errors), Audio Check */}
          <div
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              right: 16,
              zIndex: 20,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: "8px",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                background: "rgba(0,0,0,0.6)",
                padding: "10px 20px",
                borderRadius: "30px",
                color: "white",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                backdropFilter: "blur(10px)",
              }}
            >
              <Clock
                size={18}
                color={sessionDurationSeconds - elapsedSeconds <= 180 ? "#ff4444" : "#fff"}
              />
              <span
                data-testid="call-timer"
                style={{
                  fontWeight: 600,
                  fontSize: "18px",
                  color: sessionDurationSeconds - elapsedSeconds <= 180 ? "#ff4444" : "white",
                }}
              >
                {formatTime(elapsedSeconds)}
              </span>
            </div>

            {activeWarnings.map((warning) => (
              <div
                key={warning.text}
                style={{
                  background: warning.tone === "warning" ? "rgba(217,119,6,0.92)" : "rgba(255,68,68,0.9)",
                  padding: "10px 16px",
                  borderRadius: "16px",
                  color: "white",
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  fontSize: "13px",
                  maxWidth: "min(540px, 100%)",
                  ...(warning.recoverableCamera ? { pointerEvents: "auto" } : {}),
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span style={{ flex: "1 1 220px" }}>{warning.text}</span>
                {warning.recoverableCamera && (
                  <button
                    type="button"
                    onClick={() => void handleRetryCamera()}
                    disabled={cameraRetrying || cameraLoading}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "5px 11px",
                      borderRadius: "8px",
                      background: "rgba(255,255,255,0.2)",
                      color: "#fff",
                      border: "1px solid rgba(255,255,255,0.35)",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: cameraRetrying || cameraLoading ? "not-allowed" : "pointer",
                      opacity: cameraRetrying || cameraLoading ? 0.65 : 1,
                      flexShrink: 0,
                    }}
                  >
                    <RefreshCw size={12} /> {cameraRetrying ? "Retrying..." : "Retry Camera"}
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Waiting Status Pill when no remote participant is connected */}
          {!hasRemoteParticipants && !isTimeUp && (
            <div
              style={{
                position: "absolute",
                top: 20,
                left: "50%",
                transform: "translateX(-50%)",
                zIndex: 20,
                background: "rgba(0,0,0,0.72)",
                backdropFilter: "blur(10px)",
                color: "#fff",
                padding: "10px 20px",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "10px",
                fontSize: "14px",
                fontWeight: 500,
                whiteSpace: "nowrap",
                maxWidth: "calc(100% - 32px)",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  border: "2px solid rgba(255,255,255,0.25)",
                  borderTopColor: "#c19b63",
                  animation: "spin 1s linear infinite",
                  flexShrink: 0,
                }}
              />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
                {isConnected
                  ? `Waiting for ${remoteDisplayName} to join...`
                  : "Connecting to the consultation room..."}
              </span>
            </div>
          )}

          {/* Autoplay blocked overlay */}
          {autoplayBlocked && (
            <div
              onClick={() => {
                setAutoplayBlocked(false);
                remoteUsers.forEach((u) => {
                  try {
                    u.audioTrack?.play();
                  } catch {
                    // Ignore
                  }
                });
              }}
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 60,
                background: "rgba(0,0,0,0.75)",
                backdropFilter: "blur(4px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <div style={{ textAlign: "center", color: "#fff", padding: "32px" }}>
                <Volume2 size={44} style={{ marginBottom: "16px" }} />
                <h3 style={{ fontSize: "20px", marginBottom: "10px", color: "#fff" }}>Tap to enable sound</h3>
                <p style={{ color: "#bbb", fontSize: "14px", maxWidth: "340px", lineHeight: 1.6 }}>
                  Your browser blocked audio until you interact with the page. Tap anywhere to hear {remoteDisplayName}.
                </p>
              </div>
            </div>
          )}

          {/* Bottom Controls */}
          <div
            style={{
              position: "absolute",
              bottom: 26,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 25,
              display: "flex",
              gap: "20px",
              background: "rgba(0,0,0,0.8)",
              padding: "14px 30px",
              borderRadius: "50px",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <button
              type="button"
              onClick={() => void handleToggleMic()}
              title={micOn && localMicTrack ? "Mute" : "Unmute"}
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                border: "none",
                background: micOn && localMicTrack ? "rgba(255,255,255,0.12)" : "#ff4444",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "0.2s",
              }}
            >
              {micOn && localMicTrack ? <Mic size={24} /> : <MicOff size={24} />}
            </button>

            <button
              type="button"
              onClick={() => void handleToggleCamera()}
              title={cameraOn && localCameraTrack ? "Turn camera off" : "Turn camera on"}
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                border: "none",
                background: cameraOn && localCameraTrack ? "rgba(255,255,255,0.12)" : "#ff4444",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "0.2s",
              }}
            >
              {cameraOn && localCameraTrack ? <Video size={24} /> : <VideoOff size={24} />}
            </button>

            <div style={{ width: "1px", height: "52px", background: "rgba(255,255,255,0.2)" }} />

            <button
              type="button"
              onClick={() => void handleEndCall()}
              title="End call"
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                border: "none",
                background: "#ff4444",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "0.2s",
              }}
            >
              <PhoneOff size={24} />
            </button>
          </div>

          {/* 20-Minute Disconnect & Role-Aware Extend / QR Payment Overlay */}
          {isTimeUp && (
            <div
              data-testid="time-up-overlay"
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 50,
                background: "rgba(0,0,0,0.78)",
                backdropFilter: "blur(6px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
              }}
            >
              <div
                style={{
                  background: "white",
                  padding: "clamp(20px, 5vw, 32px)",
                  borderRadius: "24px",
                  textAlign: "center",
                  width: "100%",
                  maxWidth: "430px",
                  maxHeight: "calc(100dvh - 32px)",
                  overflowY: "auto",
                  boxShadow: "0 20px 45px rgba(0,0,0,0.35)",
                  color: "#222",
                }}
              >
                {isAstrologer ? (
                  <>
                    <div
                      style={{
                        width: "56px",
                        height: "56px",
                        borderRadius: "50%",
                        background: "rgba(139,161,69,0.14)",
                        color: "#6d832e",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 14px",
                      }}
                    >
                      <Clock size={26} />
                    </div>
                    <h2 style={{ fontSize: "24px", marginBottom: "10px", color: "#222", fontFamily: "var(--font-playfair)" }}>
                      20 Minutes Completed
                    </h2>
                    <p style={{ color: "#666", marginBottom: "24px", fontSize: "14.5px", lineHeight: "1.6" }}>
                      The 20-minute consultation has disconnected. Once {remoteDisplayName} extends the session, tap Rejoin Call to continue.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
                      <button
                        type="button"
                        onClick={() => void handleEndCall()}
                        className="btn"
                        style={{ background: "#f3f4f6", color: "#333", padding: "12px 22px", fontWeight: 600, borderRadius: "10px", border: "none", cursor: "pointer" }}
                      >
                        End Call
                      </button>
                      <button
                        type="button"
                        onClick={resumeExtendedCall}
                        className="btn btn-primary"
                        style={{ background: "#8ba145", color: "#fff", padding: "12px 22px", fontWeight: 600, borderRadius: "10px", border: "none", cursor: "pointer" }}
                      >
                        Rejoin Call (+{EXTEND_DURATION_MINUTES} Mins)
                      </button>
                    </div>
                  </>
                ) : !showExtendPayment ? (
                  <>
                    <div
                      style={{
                        width: "56px",
                        height: "56px",
                        borderRadius: "50%",
                        background: "rgba(255,68,68,0.12)",
                        color: "#dc2626",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 14px",
                      }}
                    >
                      <Clock size={26} />
                    </div>
                    <h2 style={{ fontSize: "24px", marginBottom: "10px", color: "#222", fontFamily: "var(--font-playfair)" }}>
                      20 Minutes Completed
                    </h2>
                    <p style={{ color: "#666", marginBottom: "24px", fontSize: "14.5px", lineHeight: "1.6" }}>
                      Your 20-minute consultation has disconnected. Pay to extend your call for another {EXTEND_DURATION_MINUTES} minutes.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center" }}>
                      <button
                        type="button"
                        onClick={() => void handleEndCall()}
                        className="btn"
                        style={{ background: "#f3f4f6", color: "#333", padding: "12px 22px", fontWeight: 600, borderRadius: "10px", border: "none", cursor: "pointer" }}
                      >
                        End Call
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentError(null);
                          setShowExtendPayment(true);
                        }}
                        className="btn btn-primary"
                        style={{
                          background: "#8ba145",
                          color: "#fff",
                          padding: "12px 22px",
                          fontWeight: 600,
                          borderRadius: "10px",
                          border: "none",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <QrCode size={17} /> Extend {EXTEND_DURATION_MINUTES} Mins (₹{EXTEND_AMOUNT_INR})
                      </button>
                    </div>
                  </>
                ) : (
                  <div data-testid="extend-qr-payment-screen" style={{ textAlign: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setShowExtendPayment(false);
                          setPaymentError(null);
                        }}
                        style={{
                          background: "#f3f4f6",
                          color: "#333",
                          border: "none",
                          borderRadius: "8px",
                          padding: "6px 10px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "12.5px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        <ArrowLeft size={14} /> Back
                      </button>
                      <span
                        style={{
                          background: "rgba(139,161,69,0.16)",
                          color: "#5c7021",
                          padding: "4px 12px",
                          borderRadius: "999px",
                          fontSize: "12.5px",
                          fontWeight: 700,
                        }}
                      >
                        +{EXTEND_DURATION_MINUTES} Mins • ₹{EXTEND_AMOUNT_INR}
                      </span>
                    </div>

                    <h2 style={{ fontSize: "21px", marginBottom: "4px", color: "#111", fontFamily: "var(--font-playfair)" }}>
                      Scan QR to Extend Call
                    </h2>
                    <p style={{ color: "#666", fontSize: "13px", marginBottom: "14px", lineHeight: 1.45 }}>
                      Scan with Google Pay, PhonePe, Paytm or any UPI app to pay <strong>₹{EXTEND_AMOUNT_INR}</strong>
                    </p>

                    <div
                      style={{
                        display: "inline-flex",
                        flexDirection: "column",
                        alignItems: "center",
                        padding: "14px",
                        borderRadius: "16px",
                        border: "1.5px solid #e5e7eb",
                        background: "#ffffff",
                        marginBottom: "12px",
                      }}
                    >
                      <svg
                        role="img"
                        aria-label={`UPI Payment QR Code for ₹${EXTEND_AMOUNT_INR}`}
                        viewBox={`-4 -4 ${upiQrMatrix.length + 8} ${upiQrMatrix.length + 8}`}
                        width="196"
                        height="196"
                        shapeRendering="crispEdges"
                        style={{ display: "block", background: "#fff" }}
                      >
                        <rect
                          x={-4}
                          y={-4}
                          width={upiQrMatrix.length + 8}
                          height={upiQrMatrix.length + 8}
                          fill="#ffffff"
                        />
                        {upiQrMatrix.map((row, r) =>
                          row.map((dark, c) =>
                            dark ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#111111" /> : null
                          )
                        )}
                      </svg>
                      <div
                        style={{
                          marginTop: "10px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          fontSize: "12px",
                          color: "#444",
                          background: "#f9fafb",
                          padding: "5px 10px",
                          borderRadius: "8px",
                          border: "1px solid #e5e7eb",
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{EXTEND_UPI_ID}</span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          title="Copy UPI ID"
                          style={{
                            border: "none",
                            background: "transparent",
                            color: copiedUpi ? "#15803d" : "#666",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "3px",
                            padding: 0,
                            fontSize: "11.5px",
                            fontWeight: 600,
                          }}
                        >
                          {copiedUpi ? <Check size={13} /> : <Copy size={13} />}
                          {copiedUpi ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>

                    {paymentError && (
                      <div
                        style={{
                          background: "#fef2f2",
                          border: "1px solid #fecaca",
                          color: "#b91c1c",
                          borderRadius: "10px",
                          padding: "8px 12px",
                          fontSize: "12.5px",
                          marginBottom: "10px",
                          textAlign: "left",
                        }}
                      >
                        {paymentError}
                      </div>
                    )}

                    <input
                      type="text"
                      value={paymentRef}
                      onChange={(e) => setPaymentRef(e.target.value)}
                      placeholder="UPI Transaction / UTR ID (optional)"
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "10px",
                        border: "1px solid #d1d5db",
                        fontSize: "13px",
                        marginBottom: "10px",
                        outline: "none",
                        boxSizing: "border-box",
                      }}
                    />

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <button
                        type="button"
                        onClick={resumeExtendedCall}
                        disabled={isExtending}
                        style={{
                          width: "100%",
                          padding: "12px 16px",
                          borderRadius: "10px",
                          border: "none",
                          background: "#8ba145",
                          color: "#fff",
                          fontSize: "14px",
                          fontWeight: 700,
                          cursor: isExtending ? "not-allowed" : "pointer",
                          opacity: isExtending ? 0.7 : 1,
                        }}
                      >
                        I&apos;ve Paid ₹{EXTEND_AMOUNT_INR} — Reconnect (+{EXTEND_DURATION_MINUTES} Mins)
                      </button>

                      {hasRazorpayKey && (
                        <button
                          type="button"
                          onClick={() => void handleRazorpayExtend()}
                          disabled={isExtending}
                          style={{
                            width: "100%",
                            padding: "11px 16px",
                            borderRadius: "10px",
                            border: "1.5px solid #8ba145",
                            background: "#f7faef",
                            color: "#4d5e1c",
                            fontSize: "13.5px",
                            fontWeight: 600,
                            cursor: isExtending ? "not-allowed" : "pointer",
                          }}
                        >
                          {isExtending ? "Opening Razorpay..." : `Pay ₹${EXTEND_AMOUNT_INR} via Razorpay (UPI / Cards)`}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleEndCall()}
                        style={{
                          width: "100%",
                          padding: "9px 16px",
                          borderRadius: "10px",
                          border: "none",
                          background: "transparent",
                          color: "#666",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        End Call Instead
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
