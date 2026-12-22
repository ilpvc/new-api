import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'

import { NotificationPopover } from '../notification-popover'

test.each(['notice', 'announcements'] as const)(
  'shows the usage notice when the %s tab is selected',
  (activeTab) => {
    render(
      <NotificationPopover
        open
        onOpenChange={vi.fn()}
        unreadCount={0}
        activeTab={activeTab}
        onTabChange={vi.fn()}
        notice=''
        announcements={[]}
        loading={false}
      />
    )

    expect(screen.getByRole('note')).toHaveTextContent('Usage notice')
  }
)
