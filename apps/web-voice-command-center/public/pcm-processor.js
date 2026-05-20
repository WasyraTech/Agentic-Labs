/**
 * AudioWorklet: envía buffers Float32 al hilo principal.
 */
class PCMProcessor extends AudioWorkletProcessor {
  process(inputs) {
    const input = inputs[0]?.[0];
    if (input?.length) {
      this.port.postMessage(new Float32Array(input));
    }
    return true;
  }
}

registerProcessor("pcm-processor", PCMProcessor);
