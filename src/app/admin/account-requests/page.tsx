'use client'

import React, { useState } from 'react'
import { trpc } from '@/lib/trpc'
import { formatDistanceToNow } from 'date-fns'
import { useRouter } from 'next/navigation'
import {
  CheckCircleIcon,
  XCircleIcon,
  TrashIcon,
  EnvelopeIcon,
  UserIcon,
  ClockIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline'

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected'

export default function AccountRequestsPage() {
  const router = useRouter()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const utils = trpc.useContext()

  // Fetch account requests with proper input structure
  const { data, isLoading, error } = trpc.accountRequests.getRequests.useQuery({
    status: statusFilter,
    limit: 50,
    offset: 0
  })

  // Mutations
  const updateStatusMutation = trpc.accountRequests.updateStatus.useMutation({
    onSuccess: () => {
      utils.accountRequests.getRequests.invalidate()
    }
  })

  const deleteRequestMutation = trpc.accountRequests.deleteRequest.useMutation({
    onSuccess: () => {
      utils.accountRequests.getRequests.invalidate()
    }
  })

  // Handle approve/reject
  const handleUpdateStatus = async (requestId: string, status: 'approved' | 'rejected') => {
    try {
      await updateStatusMutation.mutateAsync({ requestId, status })
    } catch (error) {
      console.error('Failed to update status:', error)
      alert('Failed to update request status. Please try again.')
    }
  }

  // Handle delete
  const handleDelete = async (requestId: string) => {
    if (!confirm('Are you sure you want to delete this request?')) return

    try {
      await deleteRequestMutation.mutateAsync({ requestId })
    } catch (error) {
      console.error('Failed to delete request:', error)
      alert('Failed to delete request. Please try again.')
    }
  }

  // Extract requests from response
  const requests = data?.requests || []
  const total = data?.total || 0

  // Calculate counts for each status
  const allCount = total
  const pendingCount = requests.filter(r => r.status === 'pending').length
  const approvedCount = requests.filter(r => r.status === 'approved').length
  const rejectedCount = requests.filter(r => r.status === 'rejected').length

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
            <h2 className="text-red-800 dark:text-red-200 font-semibold mb-2">Error Loading Requests</h2>
            <p className="text-red-600 dark:text-red-300">{error.message}</p>
            <button
              onClick={() => router.push('/admin')}
              className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Back to Admin Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64 mb-6"></div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header with Navigation */}
        <div className="mb-8">
          <div className="mb-4">
            <button
              onClick={() => router.push('/admin')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              title="Back to Admin Dashboard"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <span className="text-sm font-medium">Back to Admin</span>
            </button>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Account Requests
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Review and manage account access requests ({total} total)
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200 dark:border-gray-700">
          {[
            { key: 'all' as StatusFilter, label: 'All', count: allCount },
            { key: 'pending' as StatusFilter, label: 'Pending', count: pendingCount },
            { key: 'approved' as StatusFilter, label: 'Approved', count: approvedCount },
            { key: 'rejected' as StatusFilter, label: 'Rejected', count: rejectedCount }
          ].map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`px-4 py-2 font-medium transition-colors relative ${
                statusFilter === key
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              {label}
              <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                statusFilter === key
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}>
                {count}
              </span>
              {statusFilter === key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
          ))}
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-500 dark:text-gray-400">
                No {statusFilter !== 'all' ? statusFilter : ''} requests found
              </p>
            </div>
          ) : (
            requests.map(request => (
              <div
                key={request.id}
                className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    {/* Name and Email */}
                    <div className="flex items-center gap-3 mb-2">
                      <UserIcon className="h-5 w-5 text-gray-400" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {request.fullName}
                      </h3>
                      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${
                        request.status === 'pending'
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                          : request.status === 'approved'
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                      }`}>
                        {request.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400 mb-3">
                      <EnvelopeIcon className="h-4 w-4" />
                      <a
                        href={`mailto:${request.email}`}
                        className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      >
                        {request.email}
                      </a>
                    </div>

                    {request.organization && (
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <strong>Organization:</strong> {request.organization}
                      </div>
                    )}

                    {request.phoneNumber && (
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <strong>Phone:</strong> {request.phoneNumber}
                      </div>
                    )}

                    {/* Reason */}
                    {request.reason && (
                      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 mb-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason:</p>
                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                          {request.reason}
                        </p>
                      </div>
                    )}

                    {/* Timestamp */}
                    <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500">
                      <ClockIcon className="h-4 w-4" />
                      <span>
                        Requested {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
                      </span>
                      {request.reviewedAt && (
                        <span className="ml-2">
                          • Reviewed {formatDistanceToNow(new Date(request.reviewedAt), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 ml-4">
                    {request.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(request.id, 'approved')}
                          disabled={updateStatusMutation.isLoading}
                          className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors disabled:opacity-50"
                          title="Approve request"
                        >
                          <CheckCircleIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(request.id, 'rejected')}
                          disabled={updateStatusMutation.isLoading}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
                          title="Reject request"
                        >
                          <XCircleIcon className="h-5 w-5" />
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDelete(request.id)}
                      disabled={deleteRequestMutation.isLoading}
                      className="p-2 text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                      title="Delete request"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Admin Note (if reviewed) */}
                {request.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-500 mb-1">Admin Note:</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{request.notes}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
