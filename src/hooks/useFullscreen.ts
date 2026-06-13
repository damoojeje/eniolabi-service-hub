'use client'

import { useState, useEffect, useCallback, RefObject } from 'react'

/**
 * Custom hook for managing fullscreen mode
 * Uses the browser's Fullscreen API
 */
export function useFullscreen(elementRef: RefObject<HTMLElement>) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isSupported, setIsSupported] = useState(false)

  // Check if fullscreen is supported
  useEffect(() => {
    const supported = !!(
      document.fullscreenEnabled ||
      // @ts-ignore - for Safari
      document.webkitFullscreenEnabled ||
      // @ts-ignore - for older Firefox
      document.mozFullScreenEnabled ||
      // @ts-ignore - for IE/Edge
      document.msFullscreenEnabled
    )
    setIsSupported(supported)
  }, [])

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement =
        document.fullscreenElement ||
        // @ts-ignore - Safari
        document.webkitFullscreenElement ||
        // @ts-ignore - Firefox
        document.mozFullScreenElement ||
        // @ts-ignore - IE/Edge
        document.msFullscreenElement

      setIsFullscreen(!!fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('mozfullscreenchange', handleFullscreenChange)
    document.addEventListener('MSFullscreenChange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
    }
  }, [])

  // Enter fullscreen
  const enterFullscreen = useCallback(async () => {
    if (!elementRef.current || !isSupported) return

    try {
      if (elementRef.current.requestFullscreen) {
        await elementRef.current.requestFullscreen()
      }
      // @ts-ignore - Safari
      else if (elementRef.current.webkitRequestFullscreen) {
        // @ts-ignore
        await elementRef.current.webkitRequestFullscreen()
      }
      // @ts-ignore - Firefox
      else if (elementRef.current.mozRequestFullScreen) {
        // @ts-ignore
        await elementRef.current.mozRequestFullScreen()
      }
      // @ts-ignore - IE/Edge
      else if (elementRef.current.msRequestFullscreen) {
        // @ts-ignore
        await elementRef.current.msRequestFullscreen()
      }
    } catch (error) {
      console.error('Error entering fullscreen:', error)
    }
  }, [elementRef, isSupported])

  // Exit fullscreen
  const exitFullscreen = useCallback(async () => {
    if (!isSupported) return

    try {
      if (document.exitFullscreen) {
        await document.exitFullscreen()
      }
      // @ts-ignore - Safari
      else if (document.webkitExitFullscreen) {
        // @ts-ignore
        await document.webkitExitFullscreen()
      }
      // @ts-ignore - Firefox
      else if (document.mozCancelFullScreen) {
        // @ts-ignore
        await document.mozCancelFullScreen()
      }
      // @ts-ignore - IE/Edge
      else if (document.msExitFullscreen) {
        // @ts-ignore
        await document.msExitFullscreen()
      }
    } catch (error) {
      console.error('Error exiting fullscreen:', error)
    }
  }, [isSupported])

  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      exitFullscreen()
    } else {
      enterFullscreen()
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen])

  return {
    isFullscreen,
    isSupported,
    enterFullscreen,
    exitFullscreen,
    toggleFullscreen,
  }
}
