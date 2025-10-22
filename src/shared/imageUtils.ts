/**
 * Image utility functions for cache-busting and URL handling
 */

/**
 * Adds a cache-busting timestamp parameter to an image URL
 * @param url - The image URL
 * @returns URL with timestamp parameter for cache-busting
 */
export function addCacheBusting(url: string | null | undefined): string | null {
  if (!url) return null
  
  // If URL already has query parameters, add timestamp
  if (url.includes('?')) {
    return `${url}&t=${Date.now()}`
  }
  
  // If URL doesn't have query parameters, add timestamp
  return `${url}?t=${Date.now()}`
}

/**
 * Checks if a URL is a localhost URL that needs to be fixed
 * @param url - The URL to check
 * @returns true if URL contains localhost
 */
export function isLocalhostUrl(url: string | null | undefined): boolean {
  if (!url) return false
  return url.includes('localhost:3003')
}

/**
 * Fixes localhost URLs by replacing with production domain
 * @param url - The URL to fix
 * @returns Fixed URL with production domain
 */
export function fixLocalhostUrl(url: string | null | undefined): string | null {
  if (!url) return null
  
  if (isLocalhostUrl(url)) {
    return url.replace('http://localhost:3003', 'https://eniolabi.com')
  }
  
  return url
}
