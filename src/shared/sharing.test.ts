import { describe, expect, it } from 'vitest'
import {
  buildObjectKey,
  byoShareStatus,
  clampExpiry,
  DEFAULT_SHARING,
  expiryOptionsFor,
  formatExpiry,
  normalizePrefix,
  parseSharingSettings,
  shareStatus,
  validateSharingConfig
} from './sharing'
import type { SharingSettings } from './types'

describe('sharing', () => {
  it('normalizes prefixes and blocks traversal', () => {
    expect(normalizePrefix('/clients//acme/')).toBe('clients/acme')
    expect(normalizePrefix('../x/./y')).toBe('x/y')
    expect(normalizePrefix('')).toBe('')
  })

  it('builds date-sharded object keys', () => {
    expect(buildObjectKey('capto/', 'rec-1', '2026-03-05T10:00:00Z', 'My Demo #1.mp4')).toBe(
      'capto/2026/03/rec-1/My-Demo-1.mp4'
    )
    expect(buildObjectKey('', 'rec-1', 'bad', 'a.mp4')).toBe('unknown/00/rec-1/a.mp4')
  })

  it('clamps expiry to provider limits', () => {
    expect(clampExpiry('aws-s3', 30 * 86400)).toBe(7 * 86400)
    expect(clampExpiry('azure-blob', 30 * 86400)).toBe(30 * 86400)
    expect(clampExpiry('gcs', 1)).toBe(60)
    expect(expiryOptionsFor('gcs').every((o) => o.seconds <= 7 * 86400)).toBe(true)
  })

  it('parses settings defensively', () => {
    const s = parseSharingSettings({
      provider: 'aws-s3',
      prefix: '/a/b/',
      defaultExpirySec: 999999999,
      viewerBaseUrl: 'javascript:alert(1)',
      aws: { bucket: ' my-bucket ' }
    })
    expect(s.provider).toBe('aws-s3')
    expect(s.prefix).toBe('a/b')
    expect(s.defaultExpirySec).toBe(7 * 86400)
    expect(s.viewerBaseUrl).toBe('https://capto.ljappsolutions.com')
    expect(s.aws.bucket).toBe('my-bucket')
    expect(s.aws.region).toBe('us-east-1')
    expect(parseSharingSettings({ provider: 'dropbox' }).provider).toBeNull()
  })

  it('validates required fields', () => {
    expect(validateSharingConfig(parseSharingSettings({}))).toMatch(/provider/)
    expect(validateSharingConfig(parseSharingSettings({ provider: 's3-compatible', s3Compatible: { bucket: 'b' } }))).toMatch(/endpoint/)
    expect(validateSharingConfig(parseSharingSettings({ provider: 'gcs', gcs: { bucket: 'b' } }))).toBeNull()
  })

  it('computes share status and expiry labels', () => {
    const now = Date.parse('2026-01-01T00:00:00Z')
    const share = {
      backend: 'byo-storage' as const,
      provider: 'aws-s3' as const,
      location: 'b',
      objectKey: 'k',
      signedUrl: 'https://x',
      createdAt: '2026-01-01T00:00:00Z',
      expiresAt: '2026-01-03T00:00:00Z'
    }
    expect(shareStatus([], now)).toBe('none')
    expect(shareStatus([share], now)).toBe('active')
    expect(shareStatus([share], Date.parse('2026-02-01T00:00:00Z'))).toBe('expired')
    expect(formatExpiry(share.expiresAt, now)).toBe('Expires in 2 days')
    expect(formatExpiry('2026-01-01T05:00:00Z', now)).toBe('Expires in 5 h')
    expect(formatExpiry('2026-01-10T00:00:00Z', now)).toBe('Expires in 9 days')
  })
})

describe('byoShareStatus', () => {
  const configured: SharingSettings = {
    ...DEFAULT_SHARING,
    provider: 'aws-s3',
    aws: { region: 'us-east-1', bucket: 'my-recordings' }
  }

  it('asks for a provider first', () => {
    const status = byoShareStatus(DEFAULT_SHARING, false)
    expect(status).toMatchObject({ backend: 'byo-storage', ready: false, message: 'Choose a storage provider.' })
  })

  it('asks for credentials once the settings are complete', () => {
    expect(byoShareStatus(configured, false)).toMatchObject({
      ready: false,
      message: 'Add your storage credentials'
    })
  })

  it('is ready with settings and credentials, offering durations up to the provider max', () => {
    const status = byoShareStatus({ ...configured, autoUpload: true, defaultExpirySec: 86400 }, true)
    expect(status.ready).toBe(true)
    expect(status.message).toBeUndefined()
    expect(status.autoShare).toBe(true)
    expect(status.defaultDurationSec).toBe(86400)
    expect(status.durations.map((d) => d.label)).toEqual(['1 hour', '1 day', '3 days', '7 days'])
  })
})
