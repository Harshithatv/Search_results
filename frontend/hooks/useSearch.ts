import { useState, useCallback } from 'react'
import axios from 'axios'
import { config } from '@/lib/config'

interface SearchResult {
  files: any[]
  people: any[]
  total: number
}

export const useSearch = () => {
  const [results, setResults] = useState<SearchResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const search = useCallback(async (query: string, type: string = 'all') => {
    if (!query.trim()) {
      setResults(null)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await axios.get(`${config.api.baseUrl}${config.api.endpoints.search.search}`, {
        params: {
          q: query,
          type: type === 'all' ? undefined : type
        }
      })

      if (type === 'all') {
        setResults(response.data)
      } else if (type === 'files') {
        setResults({ files: response.data, people: [], total: response.data.length })
      } else if (type === 'people') {
        setResults({ files: [], people: response.data, total: response.data.length })
      }
    } catch (error: any) {
      console.error('Search error:', error)
      setError(error.response?.data?.message || 'Search failed')
      setResults(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const clearResults = useCallback(() => {
    setResults(null)
    setError(null)
  }, [])

  return {
    search,
    results,
    loading,
    error,
    clearResults
  }
}