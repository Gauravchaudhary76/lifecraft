import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ambientAudio } from '../lib/ambientAudio';

describe('Focus Timer Completion Audio', () => {
  const originalAudioContext = window.AudioContext;

  beforeEach(() => {
    ambientAudio.stop();
  });

  afterEach(() => {
    window.AudioContext = originalAudioContext;
  });

  it('unlocks suspended AudioContext and schedules resonant completion tones', async () => {
    const startMock = vi.fn();
    const stopMock = vi.fn();
    const connectMock = vi.fn();
    const resumeMock = vi.fn().mockResolvedValue(undefined);

    class MockAudioContext {
      state: AudioContextState = 'suspended';
      currentTime = 0;
      sampleRate = 44100;
      destination = {} as AudioDestinationNode;
      resume = resumeMock;
      createGain() {
        return {
          gain: {
            value: 0,
            setValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
            setTargetAtTime: vi.fn(),
          },
          connect: connectMock,
          disconnect: vi.fn(),
        } as unknown as GainNode;
      }
      createOscillator() {
        return {
          type: 'sine',
          frequency: { value: 0 },
          connect: connectMock,
          start: startMock,
          stop: stopMock,
          disconnect: vi.fn(),
        } as unknown as OscillatorNode;
      }
      createBuffer() {
        return { getChannelData: () => new Float32Array(1) } as unknown as AudioBuffer;
      }
      createBufferSource() {
        return {
          buffer: null,
          connect: connectMock,
          start: vi.fn(),
        } as unknown as AudioBufferSourceNode;
      }
    }

    window.AudioContext = MockAudioContext as unknown as typeof AudioContext;

    await ambientAudio.unlock();
    expect(resumeMock).toHaveBeenCalled();

    await ambientAudio.playCompletionChime('bell');
    expect(startMock.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(stopMock.mock.calls.length).toBeGreaterThanOrEqual(3);

    const beforeMuteCalls = startMock.mock.calls.length;
    await ambientAudio.playCompletionChime('none');
    expect(startMock.mock.calls.length).toBe(beforeMuteCalls);
  });
});
