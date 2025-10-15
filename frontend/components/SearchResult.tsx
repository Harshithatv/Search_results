'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Paperclip, User, Copy, ExternalLink, Clock, Folder } from 'lucide-react'
import toast from 'react-hot-toast'

interface SearchResultProps {
  type: 'file' | 'person'
  data: any
  query: string
}

export default function SearchResult({ type, data, query }: SearchResultProps) {
  const [copied, setCopied] = useState(false)

  // Highlight search query in text
  const highlightText = (text: string, query: string) => {
    if (!query) return text
    
    const regex = new RegExp(`(${query})`, 'gi')
    const parts = text.split(regex)
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <span key={index} className="bg-orange-100 text-orange-800 font-medium">
          {part}
        </span>
      ) : part
    )
  }

  // Copy to clipboard
  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  // Open in new tab
  const handleOpen = (url: string) => {
    window.open(url, '_blank')
  }

  // Format file size
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Format date
  const formatDate = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - d.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return '1 day ago'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 14) return '1 week ago'
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return d.toLocaleDateString()
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-500'
      case 'unactivated':
        return 'bg-red-500'
      default:
        return 'bg-yellow-500'
    }
  }

  if (type === 'file') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        <div className="flex items-start space-x-4">
          {/* File Icon */}
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Paperclip className="w-5 h-5 text-blue-600" />
            </div>
          </div>

          {/* File Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  {highlightText(data.name, query)}
                </h3>
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <span>in {data.folder}</span>
                  <span>•</span>
                  <span>Edited {formatDate(data.uploadedAt)}</span>
                  <span>•</span>
                  <span>{formatFileSize(data.size)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 ml-4">
                <div className="relative">
                  <button
                    onClick={() => handleCopy(data.name)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {copied && (
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
                      Copied!
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleOpen(`/files/${data.id}`)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  if (type === 'person') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        <div className="flex items-center space-x-4">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              {data.avatar ? (
                <img
                  src={data.avatar}
                  alt={data.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-gray-600" />
              )}
            </div>
          </div>

          {/* Person Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="text-sm font-medium text-gray-900">
                    {highlightText(data.name, query)}
                  </h3>
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(data.status)}`} />
                </div>
                <div className="flex items-center space-x-4 text-xs text-gray-500">
                  <span>{data.email}</span>
                  <span>•</span>
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{data.status === 'Active' ? `Active ${formatDate(data.lastActive)}` : data.status}</span>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 ml-4">
                <div className="relative">
                  <button
                    onClick={() => handleCopy(data.email)}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy email"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {copied && (
                    <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
                      Copied!
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleOpen(`/users/${data.id}`)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  title="View profile"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  return null
}