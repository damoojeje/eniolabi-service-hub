import React, { useCallback } from 'react'
import { List } from 'react-window'
import { NotificationItem } from './NotificationItem'
import { type Notification } from '../types/notification.types'

interface VirtualizedNotificationListProps {
  notifications: Notification[]
  selectedIds: string[]
  toggleSelection: (id: string) => void
  markAsRead: (id: string) => void
  deleteNotification: (id: string) => void
  height: number
  width: number
}

export function VirtualizedNotificationList({
  notifications,
  selectedIds,
  toggleSelection,
  markAsRead,
  deleteNotification,
  height,
  width
}: VirtualizedNotificationListProps) {
  const ITEM_HEIGHT = 96 // Adjust based on your NotificationItem height

  const Row = useCallback(({ index, style }: { index: number, style: React.CSSProperties }) => {
    const notification = notifications[index]
    return (
      <div style={style}>
        <NotificationItem
          notification={notification}
          isSelected={selectedIds.includes(notification.id)}
          onSelect={() => toggleSelection(notification.id)}
          onRead={markAsRead}
          onDelete={deleteNotification}
        />
      </div>
    )
  }, [notifications, selectedIds, toggleSelection, markAsRead, deleteNotification])

  return (
    <List
      height={height}
      width={width}
      itemCount={notifications.length}
      itemSize={ITEM_HEIGHT}
      overscanCount={5}
      className="divide-y divide-gray-200 dark:divide-gray-700"
    >
      {Row}
    </List>
  )
}
