import { describe, expect, it } from 'vitest'
import { parseMetadata } from './metadata'

describe('parseMetadata', () => {
  it('returns null for invalid payloads', () => {
    expect(parseMetadata(null)).toBeNull()
    expect(parseMetadata({})).toBeNull()
  })

  it('parses a valid metadata object', () => {
    const meta = parseMetadata({
      version: 1,
      id: 'abc',
      filename: 'clip.webm',
      path: '/tmp/clip.webm',
      createdAt: '2026-08-08T00:00:00.000Z',
      durationMs: 1200,
      sizeBytes: 4096,
      captureSourceName: 'Safari',
      captureSourceType: 'window',
      microphoneEnabled: true,
      cameraEnabled: false,
      systemAudioEnabled: true,
      mimeType: 'video/webm',
      width: 1280,
      height: 720,
      fps: 30
    })

    expect(meta?.id).toBe('abc')
    expect(meta?.captureSourceType).toBe('window')
    expect(meta?.width).toBe(1280)
  })

  describe('shares', () => {
    const base = {
      id: 'abc',
      filename: 'clip.mp4',
      path: '/tmp/clip.mp4',
      createdAt: '2026-08-08T00:00:00.000Z',
      durationMs: 1200,
      sizeBytes: 4096,
      captureSourceType: 'screen'
    }
    const byo = {
      provider: 'aws-s3',
      location: 'bucket',
      objectKey: 'capto/2026/08/abc/clip.mp4',
      signedUrl: 'https://bucket.s3.amazonaws.com/x',
      createdAt: '2026-08-08T00:00:00.000Z',
      expiresAt: '2026-08-15T00:00:00.000Z'
    }

    it('reads records written before editions existed as byo-storage', () => {
      const meta = parseMetadata({ ...base, shares: [byo] })
      expect(meta?.shares).toEqual([
        { backend: 'byo-storage', ...byo, posterKey: undefined, posterUrl: undefined, viewerUrl: undefined }
      ])
    })

    it('keeps byo records that already have a backend', () => {
      const meta = parseMetadata({ ...base, shares: [{ backend: 'byo-storage', ...byo }] })
      expect(meta?.shares?.[0]?.backend).toBe('byo-storage')
    })

    it("keeps another edition's records with their data", () => {
      const hosted = {
        backend: 'hosted',
        url: 'https://example.com/v/k3x9a2',
        createdAt: '2026-08-08T00:00:00.000Z',
        expiresAt: '2026-08-15T00:00:00.000Z',
        data: { videoId: 'v1', slug: 'k3x9a2' }
      }
      const meta = parseMetadata({ ...base, shares: [hosted, byo] })
      expect(meta?.shares).toHaveLength(2)
      expect(meta?.shares?.[0]).toEqual(hosted)
    })

    it('drops malformed records', () => {
      const meta = parseMetadata({
        ...base,
        shares: [
          { ...byo, provider: 'dropbox' },
          { backend: 'hosted', createdAt: 'x', expiresAt: 'y' },
          { backend: 'bad backend!', url: 'u', createdAt: 'x', expiresAt: 'y' },
          'nope'
        ]
      })
      expect(meta?.shares).toEqual([])
    })
  })
})
