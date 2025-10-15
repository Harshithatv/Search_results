'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, Paperclip, User, Settings, Copy, ExternalLink, Filter, LogOut } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { useSearch } from '@/hooks/useSearch'
import { config } from '@/lib/config'
import LoginForm from '@/components/LoginForm'
import SearchResult from '@/components/SearchResult'
import FilterDropdown from '@/components/FilterDropdown'

export default function Home() {
  const { user, isAuthenticated, loading, logout } = useAuth()
  const { search, results, loading: searchLoading, clearResults } = useSearch()
  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [activeTab, setActiveTab] = useState('all')
  const [filters, setFilters] = useState({
    files: true,
    people: true,
    chats: false,
    lists: false
  })
  const [showInitialState, setShowInitialState] = useState(true)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Clear search state when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      setQuery('')
      setShowInitialState(true)
      setActiveTab('all')
      setFilters({
        files: true,
        people: true,
        chats: false,
        lists: false
      })
      clearResults()
    }
  }, [isAuthenticated, clearResults])

  // Suggested searches for initial state
  const suggestedSearches = [
    'Dribbble',
    'UI',
    'Style',
    // 'Web templates',
    // 'Logo designs'
  ]

  // Debounced search function
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout
      return (value: string, tab: string) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => {
          search(value, tab)
        }, config.search.debounceMs)
      }
    })(),
    [search]
  )

  // Handle search input changes
  const handleSearchChange = (value: string) => {
    setQuery(value)
    if (value.trim()) {
      setShowInitialState(false)
      debouncedSearch(value, activeTab)
    } else {
      setShowInitialState(true)
    }
  }

  // Handle clear search
  const handleClearSearch = () => {
    setQuery('')
    setShowInitialState(true)
    setActiveTab('all')
    clearResults()
  }

  // Handle tab change
  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    if (query.trim()) {
      debouncedSearch(query, tab)
    }
  }

  // Handle filter changes
  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters)
    // If we have a query, re-search with the new filters
    if (query.trim()) {
      debouncedSearch(query, activeTab)
    }
  }

  // Get filtered results based on active tab and filter settings
  const getFilteredResults = () => {
    if (!results) return { files: [], people: [] }
    
    let filteredFiles = results.files || []
    let filteredPeople = results.people || []
    
    // Apply filter settings
    if (!filters.files) {
      filteredFiles = []
    }
    if (!filters.people) {
      filteredPeople = []
    }
    
    // Apply active tab filter
    if (activeTab === 'files') {
      return { files: filteredFiles, people: [] }
    } else if (activeTab === 'people') {
      return { files: [], people: filteredPeople }
    } else {
      return { files: filteredFiles, people: filteredPeople }
    }
  }

  const filteredResults = getFilteredResults()
  const totalResults = filteredResults.files.length + filteredResults.people.length

  // Show login form if not authenticated
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
              <Search className="w-8 h-8 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to SearchHub</h1>
            <p className="text-gray-600">Please log in to access the search platform</p>
          </div> */}
          <LoginForm />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Search className="w-5 h-5 text-white" />
              </div>
              {/* <h1 className="text-xl font-semibold text-gray-900">SearchHub</h1> */}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Search Area */}
      <div className="px-6 py-8">
        {/* Search Bar */}
        <div className="relative max-w-4xl mx-auto">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Searching is easier"
              className="block w-full pl-12 pr-20 py-4 border border-gray-300 rounded-xl text-lg text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
              style={{ color: '#000000' }}
              autoComplete="off"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4 space-x-2">
              {searchLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
              ) : query ? (
                <>
                  <button
                    onClick={handleClearSearch}
                    className="text-gray-500 hover:text-gray-700 text-sm font-medium underline"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleClearSearch}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>

        {/* Search Results Tabs */}
        {!showInitialState && (
          <div className="max-w-4xl mx-auto mt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-8 border-b border-gray-200">
                <button
                  onClick={() => handleTabChange('all')}
                  className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'all'
                      ? 'border-gray-900 text-gray-900'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  All ({totalResults})
                </button>
                {filters.files && (
                  <button
                    onClick={() => handleTabChange('files')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === 'files'
                        ? 'border-gray-900 text-gray-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Files ({filteredResults.files.length})
                  </button>
                )}
                {filters.people && (
                  <button
                    onClick={() => handleTabChange('people')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === 'people'
                        ? 'border-gray-900 text-gray-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    People ({filteredResults.people.length})
                  </button>
                )}
                {filters.chats && (
                  <button
                    onClick={() => handleTabChange('chats')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === 'chats'
                        ? 'border-gray-900 text-gray-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Chats (0)
                  </button>
                )}
                {filters.lists && (
                  <button
                    onClick={() => handleTabChange('lists')}
                    className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === 'lists'
                        ? 'border-gray-900 text-gray-900'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    Lists (0)
                  </button>
                )}
              </div>
              
              {/* Filter Settings Button */}
              <div className="relative">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Settings className="h-5 w-5" />
                </button>
                {showFilters && (
                  <FilterDropdown
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                    onClose={() => setShowFilters(false)}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Initial State - Suggested Searches */}
        {showInitialState && (
          <div className="max-w-4xl mx-auto mt-12">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">What would you like to search for?</h2>
              <p className="text-gray-600">Try searching for files, people, or anything else</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {suggestedSearches.map((suggestion, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleSearchChange(suggestion)}
                  className="p-4 text-left bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Search className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-700">{suggestion}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Search Results */}
        {!showInitialState && (
          <div className="max-w-4xl mx-auto mt-8">
            {searchLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <span className="ml-3 text-gray-600">Searching...</span>
              </div>
            ) : (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  {/* Files Results */}
                  {filteredResults.files.map((file, index) => (
                    <motion.div
                      key={file.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <SearchResult
                        type="file"
                        data={file}
                        query={query}
                      />
                    </motion.div>
                  ))}

                  {/* People Results */}
                  {filteredResults.people.map((person, index) => (
                    <motion.div
                      key={person.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: (filteredResults.files.length + index) * 0.1 }}
                    >
                      <SearchResult
                        type="person"
                        data={person}
                        query={query}
                      />
                    </motion.div>
                  ))}

                  {/* Chats Results - Placeholder */}
                  {activeTab === 'chats' && (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No chats found</h3>
                      <p className="text-gray-600">Try searching for something else or enable chats in filters</p>
                    </div>
                  )}

                  {/* Lists Results - Placeholder */}
                  {activeTab === 'lists' && (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No lists found</h3>
                      <p className="text-gray-600">Try searching for something else or enable lists in filters</p>
                    </div>
                  )}

                  {/* No Results */}
                  {totalResults === 0 && (
                    <div className="text-center py-12">
                      <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
                      <p className="text-gray-600">Try adjusting your search terms or filters</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        )}
      </div>
    </div>
  )
}