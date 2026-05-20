export class VoiceAudioHandler {
  private audioContext: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private isCapturing = false;
  private nextStartTime = 0;
  private scheduledSources: AudioBufferSourceNode[] = [];

  private async ensureContext(): Promise<AudioContext> {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
      await this.audioContext.audioWorklet.addModule("/pcm-processor.js");
    }
    if (this.audioContext.state === "suspended") {
      await this.audioContext.resume();
    }
    return this.audioContext;
  }

  async startCapture(onPcmChunk: (pcm: ArrayBuffer) => void): Promise<void> {
    const ctx = await this.ensureContext();
    this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = ctx.createMediaStreamSource(this.mediaStream);
    this.workletNode = new AudioWorkletNode(ctx, "pcm-processor");

    this.workletNode.port.onmessage = (event: MessageEvent<Float32Array>) => {
      if (!this.isCapturing) return;
      const downsampled = this.downsample(
        event.data,
        ctx.sampleRate,
        16_000,
      );
      onPcmChunk(this.float32ToPcm16(downsampled));
    };

    source.connect(this.workletNode);
    const mute = ctx.createGain();
    mute.gain.value = 0;
    this.workletNode.connect(mute);
    mute.connect(ctx.destination);
    this.isCapturing = true;
  }

  stopCapture(): void {
    this.isCapturing = false;
    this.mediaStream?.getTracks().forEach((t) => t.stop());
    this.mediaStream = null;
    this.workletNode?.disconnect();
    this.workletNode = null;
  }

  playPcm24k(arrayBuffer: ArrayBuffer): void {
    if (!this.audioContext) return;
    if (this.audioContext.state === "suspended") {
      void this.audioContext.resume();
    }

    const pcm = new Int16Array(arrayBuffer);
    const floats = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++) {
      floats[i] = pcm[i]! / 32_768;
    }

    const buffer = this.audioContext.createBuffer(1, floats.length, 24_000);
    buffer.getChannelData(0).set(floats);

    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(this.audioContext.destination);

    const now = this.audioContext.currentTime;
    this.nextStartTime = Math.max(now, this.nextStartTime);
    source.start(this.nextStartTime);
    this.nextStartTime += buffer.duration;

    this.scheduledSources.push(source);
    source.onended = () => {
      const idx = this.scheduledSources.indexOf(source);
      if (idx >= 0) this.scheduledSources.splice(idx, 1);
    };
  }

  stopPlayback(): void {
    for (const source of this.scheduledSources) {
      try {
        source.stop();
      } catch {
        /* already stopped */
      }
    }
    this.scheduledSources = [];
    if (this.audioContext) {
      this.nextStartTime = this.audioContext.currentTime;
    }
  }

  dispose(): void {
    this.stopCapture();
    this.stopPlayback();
    void this.audioContext?.close();
    this.audioContext = null;
  }

  private downsample(
    buffer: Float32Array,
    sampleRate: number,
    outRate: number,
  ): Float32Array {
    if (outRate === sampleRate) return buffer;
    const ratio = sampleRate / outRate;
    const length = Math.round(buffer.length / ratio);
    const result = new Float32Array(length);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const next = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetBuffer; i < next && i < buffer.length; i++) {
        accum += buffer[i]!;
        count++;
      }
      result[offsetResult] = accum / count;
      offsetResult++;
      offsetBuffer = next;
    }
    return result;
  }

  private float32ToPcm16(buffer: Float32Array): ArrayBuffer {
    const out = new Int16Array(buffer.length);
    for (let i = 0; i < buffer.length; i++) {
      out[i] = Math.min(1, Math.max(-1, buffer[i]!)) * 0x7fff;
    }
    return out.buffer;
  }
}

export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

export function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}
