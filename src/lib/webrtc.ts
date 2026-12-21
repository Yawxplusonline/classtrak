export interface AudioCallState {
  active: boolean;
  peerName: string;
  status: 'idle' | 'calling' | 'connected' | 'ended';
}

export async function startAudioCall(
  peerName: string,
  onStatus: (status: AudioCallState['status']) => void
): Promise<() => void> {
  onStatus('calling');
  let stream: MediaStream | null = null;
  let pc: RTCPeerConnection | null = null;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    stream.getTracks().forEach((track) => pc?.addTrack(track, stream!));
    onStatus('connected');
  } catch {
    onStatus('ended');
  }

  return () => {
    stream?.getTracks().forEach((t) => t.stop());
    pc?.close();
    onStatus('ended');
  };
}
