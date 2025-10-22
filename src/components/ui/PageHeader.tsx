'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

interface PageHeaderProps {
  title: string
  description?: string
  backButton?: boolean
}

export function PageHeader({ title, description, backButton = false }: PageHeaderProps) {
  const router = useRouter()

  return (
    <div className="mb-8">
      <div className="flex items-center gap-4">
        {backButton && (
          <button
            onClick={() => router.back()}
            className="p-2 -ml-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
        )}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
