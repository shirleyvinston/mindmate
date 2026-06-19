import { useState, useRef, useCallback } from 'react'

export function useVoiceInput(onTranscript) {
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState(null)
  const recognitionRef = useRef(null)
  const baseTextRef = useRef('')

  const isSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)

  const start = useCallback(
    (currentText = '') => {
      if (!isSupported) {
        setError('Voice input is not supported in this browser. Try Chrome.')
        return
      }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition
      const recognition = new SR()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      baseTextRef.current = currentText

      recognition.onstart = () => {
        setIsListening(true)
        setError(null)
      }

      recognition.onresult = (e) => {
        let interim = ''
        let finalChunk = ''
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (e.results[i].isFinal) finalChunk += e.results[i][0].transcript
          else interim += e.results[i][0].transcript
        }
        if (finalChunk) {
          baseTextRef.current +=
            (baseTextRef.current ? ' ' : '') + finalChunk.trim()
        }
        onTranscript(
          baseTextRef.current + (interim ? ' ' + interim : '')
        )
      }

      recognition.onerror = (e) => {
        setError(`Voice error: ${e.error}`)
        setIsListening(false)
      }

      recognition.onend = () => {
        // Auto-restart if still supposed to be listening
        if (recognitionRef.current === recognition && isListening) {
          recognition.start()
        } else {
          setIsListening(false)
        }
      }

      recognitionRef.current = recognition
      recognition.start()
    },
    [isSupported, onTranscript, isListening]
  )

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onend = null
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  const toggle = useCallback(
    (currentText) => {
      isListening ? stop() : start(currentText)
    },
    [isListening, start, stop]
  )

  return { isListening, isSupported, error, toggle, stop }
}
