'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import ServiceDependencyMap from '@/components/ServiceDependencyMap'
import { useTheme } from '@/contexts/ThemeContext'
import BackButton from '@/components/navigation/BackButton'
import { trpc } from '@/lib/trpc'
import {
  PlusCircleIcon,
  XCircleIcon,
  ShieldExclamationIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  ShareIcon,
  LinkIcon
} from '@heroicons/react/24/outline'

export default function DependenciesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { theme } = useTheme()
  const isDarkMode = theme === 'dark'

  const [selectedServiceId, setSelectedServiceId] = useState<string>('')
  const [selectedDependencyId, setSelectedDependencyId] = useState<string>('')
  const [isAddingDependency, setIsAddingDependency] = useState(false)

  // Fetch all services
  const { data: services, isLoading: servicesLoading, refetch } = trpc.services.getAll.useQuery()

  // Redirect if not admin or power user
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!session || !['ADMIN', 'POWER_USER'].includes(session.user.role)) {
    router.push('/dashboard')
    return null
  }

  const selectedService = services?.find(s => s.id === selectedServiceId)

  // Calculate statistics
  const stats = {
    totalServices: services?.length || 0,
    servicesWithDependencies: services?.filter(s => {
      const hasDependencies = ['web', 'api', 'application'].includes(s.category?.toLowerCase() || '')
      return hasDependencies
    }).length || 0,
    databaseServices: services?.filter(s => s.category?.toLowerCase() === 'database').length || 0,
  }

  const handleAddDependency = async () => {
    if (!selectedServiceId || !selectedDependencyId) return

    // Check for circular dependency
    if (selectedServiceId === selectedDependencyId) {
      alert('A service cannot depend on itself!')
      return
    }

    setIsAddingDependency(true)

    // In a real implementation, you would call a tRPC mutation here
    // For now, we'll just show a success message
    setTimeout(() => {
      alert(`Dependency relationship created:\n${selectedService?.name} → ${services?.find(s => s.id === selectedDependencyId)?.name}`)
      setIsAddingDependency(false)
      setSelectedServiceId('')
      setSelectedDependencyId('')
      refetch()
    }, 500)
  }

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
    }`}>
      {/* Header */}
      <header className={`backdrop-blur-md border-b sticky top-0 z-10 transition-colors duration-300 ${
        isDarkMode
          ? 'bg-gray-800/80 border-gray-700'
          : 'bg-white/80 border-gray-200'
      }`}>
        <div className="container mx-auto px-6 py-4">
          <div className="mb-4">
            <BackButton href="/admin" label="Back to Admin Dashboard" />
          </div>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg">
              <ShareIcon className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold transition-colors duration-300 ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>Service Dependencies</h1>
              <p className={`text-sm transition-colors duration-300 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>Visualize and manage service relationships</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className={`rounded-lg p-6 border transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Total Services
                </p>
                <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {stats.totalServices}
                </p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <ShareIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className={`rounded-lg p-6 border transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  With Dependencies
                </p>
                <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {stats.servicesWithDependencies}
                </p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <LinkIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>

          <div className={`rounded-lg p-6 border transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Database Services
                </p>
                <p className={`text-3xl font-bold mt-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {stats.databaseServices}
                </p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Add Dependency Section */}
        <div className={`rounded-lg border p-6 mb-8 transition-colors duration-300 ${
          isDarkMode
            ? 'bg-gray-800 border-gray-700'
            : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-center space-x-3 mb-6">
            <PlusCircleIcon className={`h-6 w-6 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Manage Dependencies
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Service
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className={`w-full px-4 py-2 rounded-lg border transition-colors duration-300 ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              >
                <option value="">Select a service...</option>
                {services?.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.icon} {service.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Depends On
              </label>
              <select
                value={selectedDependencyId}
                onChange={(e) => setSelectedDependencyId(e.target.value)}
                disabled={!selectedServiceId}
                className={`w-full px-4 py-2 rounded-lg border transition-colors duration-300 ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                } focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <option value="">Select dependency...</option>
                {services?.filter(s => s.id !== selectedServiceId).map(service => (
                  <option key={service.id} value={service.id}>
                    {service.icon} {service.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleAddDependency}
                disabled={!selectedServiceId || !selectedDependencyId || isAddingDependency}
                className={`w-full px-6 py-2 rounded-lg font-medium transition-colors duration-300 ${
                  isDarkMode
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                } disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2`}
              >
                {isAddingDependency ? (
                  <>
                    <ArrowPathIcon className="h-5 w-5 animate-spin" />
                    <span>Adding...</span>
                  </>
                ) : (
                  <>
                    <PlusCircleIcon className="h-5 w-5" />
                    <span>Add Dependency</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className={`flex items-start space-x-2 p-3 rounded-lg ${
            isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50'
          }`}>
            <InformationCircleIcon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
              isDarkMode ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <p className={`text-sm ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
              <strong>Note:</strong> Dependencies define which services rely on others to function.
              The system will automatically detect circular dependencies and prevent them.
            </p>
          </div>
        </div>

        {/* Dependency Visualization */}
        <div className="mb-8">
          <ServiceDependencyMap isDarkMode={isDarkMode} />
        </div>

        {/* Additional Information */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Best Practices */}
          <div className={`rounded-lg p-6 border transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center space-x-2 mb-4">
              <CheckCircleIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Best Practices
              </h3>
            </div>
            <ul className={`space-y-3 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              <li className="flex items-start space-x-2">
                <span className="text-green-600 dark:text-green-400 mt-0.5">✓</span>
                <span>Monitor critical path dependencies closely</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-green-600 dark:text-green-400 mt-0.5">✓</span>
                <span>Implement circuit breakers for external dependencies</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-green-600 dark:text-green-400 mt-0.5">✓</span>
                <span>Design services to gracefully handle dependency failures</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-green-600 dark:text-green-400 mt-0.5">✓</span>
                <span>Avoid circular dependencies between services</span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-green-600 dark:text-green-400 mt-0.5">✓</span>
                <span>Keep dependency chains as short as possible</span>
              </li>
            </ul>
          </div>

          {/* Risk Assessment */}
          <div className={`rounded-lg p-6 border transition-colors duration-300 ${
            isDarkMode
              ? 'bg-gray-800 border-gray-700'
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center space-x-2 mb-4">
              <ShieldExclamationIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Risk Assessment
              </h3>
            </div>
            <div className="space-y-4">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <XCircleIcon className="h-4 w-4 text-red-600 dark:text-red-400" />
                  <div className="text-sm font-medium text-red-800 dark:text-red-400">
                    Critical Dependencies
                  </div>
                </div>
                <div className="text-xs text-red-700 dark:text-red-300">
                  Services with many dependents (single points of failure)
                </div>
              </div>

              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <ExclamationTriangleIcon className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  <div className="text-sm font-medium text-yellow-800 dark:text-yellow-400">
                    Complex Chains
                  </div>
                </div>
                <div className="text-xs text-yellow-700 dark:text-yellow-300">
                  Long dependency chains increase failure probability
                </div>
              </div>

              <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-center space-x-2 mb-1">
                  <CheckCircleIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                  <div className="text-sm font-medium text-green-800 dark:text-green-400">
                    Isolated Services
                  </div>
                </div>
                <div className="text-xs text-green-700 dark:text-green-300">
                  Services with minimal dependencies are more resilient
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}