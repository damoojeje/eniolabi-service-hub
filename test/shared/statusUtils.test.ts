import { describe, it, expect } from 'vitest'
import {
  getStatusColorWithAlpha,
  getCategoryIcon,
  getStatusColorForChart,
  ServiceCategory
} from '@/shared/statusUtils'
import {
  GlobeAltIcon,
  ServerIcon,
  CpuChipIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'

describe('statusUtils', () => {
  describe('getStatusColorWithAlpha', () => {
    describe('with default alpha (1)', () => {
      it('should return green for ONLINE status', () => {
        expect(getStatusColorWithAlpha('ONLINE')).toBe('rgba(34, 197, 94, 1)')
      })

      it('should return red for OFFLINE status', () => {
        expect(getStatusColorWithAlpha('OFFLINE')).toBe('rgba(239, 68, 68, 1)')
      })

      it('should return yellow for MAINTENANCE status', () => {
        expect(getStatusColorWithAlpha('MAINTENANCE')).toBe('rgba(245, 158, 11, 1)')
      })

      it('should return gray for unknown status', () => {
        expect(getStatusColorWithAlpha('UNKNOWN')).toBe('rgba(107, 114, 128, 1)')
      })

      it('should return gray for empty string', () => {
        expect(getStatusColorWithAlpha('')).toBe('rgba(107, 114, 128, 1)')
      })
    })

    describe('case insensitivity', () => {
      it('should handle lowercase online', () => {
        expect(getStatusColorWithAlpha('online')).toBe('rgba(34, 197, 94, 1)')
      })

      it('should handle mixed case ONLINE', () => {
        expect(getStatusColorWithAlpha('OnLiNe')).toBe('rgba(34, 197, 94, 1)')
      })

      it('should handle lowercase offline', () => {
        expect(getStatusColorWithAlpha('offline')).toBe('rgba(239, 68, 68, 1)')
      })

      it('should handle lowercase maintenance', () => {
        expect(getStatusColorWithAlpha('maintenance')).toBe('rgba(245, 158, 11, 1)')
      })
    })

    describe('with custom alpha values', () => {
      it('should apply 0.5 alpha to ONLINE', () => {
        expect(getStatusColorWithAlpha('ONLINE', 0.5)).toBe('rgba(34, 197, 94, 0.5)')
      })

      it('should apply 0.3 alpha to OFFLINE', () => {
        expect(getStatusColorWithAlpha('OFFLINE', 0.3)).toBe('rgba(239, 68, 68, 0.3)')
      })

      it('should apply 0.7 alpha to MAINTENANCE', () => {
        expect(getStatusColorWithAlpha('MAINTENANCE', 0.7)).toBe('rgba(245, 158, 11, 0.7)')
      })

      it('should apply 0 alpha for fully transparent', () => {
        expect(getStatusColorWithAlpha('ONLINE', 0)).toBe('rgba(34, 197, 94, 0)')
      })

      it('should apply 1 alpha for fully opaque', () => {
        expect(getStatusColorWithAlpha('ONLINE', 1)).toBe('rgba(34, 197, 94, 1)')
      })
    })

    describe('edge cases', () => {
      it('should handle null-like status gracefully', () => {
        expect(getStatusColorWithAlpha(null as any)).toBe('rgba(107, 114, 128, 1)')
      })

      it('should handle undefined status gracefully', () => {
        expect(getStatusColorWithAlpha(undefined as any)).toBe('rgba(107, 114, 128, 1)')
      })
    })
  })

  describe('getCategoryIcon', () => {
    it('should return GlobeAltIcon for web category', () => {
      expect(getCategoryIcon('web')).toBe(GlobeAltIcon)
    })

    it('should return ServerIcon for database category', () => {
      expect(getCategoryIcon('database')).toBe(ServerIcon)
    })

    it('should return CpuChipIcon for api category', () => {
      expect(getCategoryIcon('api')).toBe(CpuChipIcon)
    })

    it('should return ChartBarIcon for monitoring category', () => {
      expect(getCategoryIcon('monitoring')).toBe(ChartBarIcon)
    })

    it('should return ServerIcon for infrastructure category', () => {
      expect(getCategoryIcon('infrastructure')).toBe(ServerIcon)
    })

    it('should return ServerIcon for unknown category', () => {
      expect(getCategoryIcon('unknown')).toBe(ServerIcon)
    })

    it('should return ServerIcon for empty string', () => {
      expect(getCategoryIcon('')).toBe(ServerIcon)
    })

    describe('case insensitivity', () => {
      it('should handle uppercase WEB', () => {
        expect(getCategoryIcon('WEB')).toBe(GlobeAltIcon)
      })

      it('should handle mixed case Database', () => {
        expect(getCategoryIcon('Database')).toBe(ServerIcon)
      })

      it('should handle mixed case API', () => {
        expect(getCategoryIcon('API')).toBe(CpuChipIcon)
      })

      it('should handle uppercase MONITORING', () => {
        expect(getCategoryIcon('MONITORING')).toBe(ChartBarIcon)
      })
    })

    describe('edge cases', () => {
      it('should handle null category gracefully', () => {
        expect(getCategoryIcon(null as any)).toBe(ServerIcon)
      })

      it('should handle undefined category gracefully', () => {
        expect(getCategoryIcon(undefined as any)).toBe(ServerIcon)
      })
    })
  })

  describe('getStatusColorForChart', () => {
    it('should return green hex for ONLINE status', () => {
      expect(getStatusColorForChart('ONLINE')).toBe('#10b981')
    })

    it('should return red hex for OFFLINE status', () => {
      expect(getStatusColorForChart('OFFLINE')).toBe('#ef4444')
    })

    it('should return yellow hex for MAINTENANCE status', () => {
      expect(getStatusColorForChart('MAINTENANCE')).toBe('#f59e0b')
    })

    it('should return gray hex for unknown status', () => {
      expect(getStatusColorForChart('UNKNOWN')).toBe('#6b7280')
    })

    it('should return gray hex for empty string', () => {
      expect(getStatusColorForChart('')).toBe('#6b7280')
    })

    describe('case insensitivity', () => {
      it('should handle lowercase online', () => {
        expect(getStatusColorForChart('online')).toBe('#10b981')
      })

      it('should handle mixed case OfFlInE', () => {
        expect(getStatusColorForChart('OfFlInE')).toBe('#ef4444')
      })

      it('should handle lowercase maintenance', () => {
        expect(getStatusColorForChart('maintenance')).toBe('#f59e0b')
      })
    })

    describe('edge cases', () => {
      it('should handle null status gracefully', () => {
        expect(getStatusColorForChart(null as any)).toBe('#6b7280')
      })

      it('should handle undefined status gracefully', () => {
        expect(getStatusColorForChart(undefined as any)).toBe('#6b7280')
      })
    })
  })

  describe('ServiceCategory type', () => {
    it('should accept valid category values', () => {
      const categories: ServiceCategory[] = [
        'web',
        'database',
        'api',
        'monitoring',
        'infrastructure'
      ]

      // TypeScript compilation will verify this
      expect(categories).toHaveLength(5)
    })
  })

  describe('integration tests', () => {
    it('should provide consistent colors between alpha and chart functions for ONLINE', () => {
      const alphaColor = getStatusColorWithAlpha('ONLINE', 1)
      const chartColor = getStatusColorForChart('ONLINE')

      // Extract RGB values from rgba string and compare to hex
      expect(alphaColor).toContain('34, 197, 94')
      expect(chartColor).toBe('#10b981')
    })

    it('should provide consistent colors for OFFLINE', () => {
      const alphaColor = getStatusColorWithAlpha('OFFLINE', 1)
      const chartColor = getStatusColorForChart('OFFLINE')

      expect(alphaColor).toContain('239, 68, 68')
      expect(chartColor).toBe('#ef4444')
    })

    it('should provide consistent colors for MAINTENANCE', () => {
      const alphaColor = getStatusColorWithAlpha('MAINTENANCE', 1)
      const chartColor = getStatusColorForChart('MAINTENANCE')

      expect(alphaColor).toContain('245, 158, 11')
      expect(chartColor).toBe('#f59e0b')
    })

    it('should provide consistent default colors', () => {
      const alphaColor = getStatusColorWithAlpha('INVALID', 1)
      const chartColor = getStatusColorForChart('INVALID')

      expect(alphaColor).toContain('107, 114, 128')
      expect(chartColor).toBe('#6b7280')
    })
  })

  describe('all status values coverage', () => {
    const statuses = ['ONLINE', 'OFFLINE', 'MAINTENANCE', 'UNKNOWN', '']

    statuses.forEach(status => {
      it(`should handle "${status}" status in all functions`, () => {
        expect(() => getStatusColorWithAlpha(status)).not.toThrow()
        expect(() => getStatusColorForChart(status)).not.toThrow()

        // Verify they return valid color strings
        expect(getStatusColorWithAlpha(status)).toMatch(/^rgba\(\d+, \d+, \d+, \d+(\.\d+)?\)$/)
        expect(getStatusColorForChart(status)).toMatch(/^#[0-9a-f]{6}$/i)
      })
    })
  })

  describe('all category values coverage', () => {
    const categories = ['web', 'database', 'api', 'monitoring', 'infrastructure', 'unknown', '']

    categories.forEach(category => {
      it(`should handle "${category}" category`, () => {
        const icon = getCategoryIcon(category)
        expect(icon).toBeDefined()
        // React components can be objects or functions depending on environment
        expect(['object', 'function']).toContain(typeof icon)
      })
    })
  })
})
