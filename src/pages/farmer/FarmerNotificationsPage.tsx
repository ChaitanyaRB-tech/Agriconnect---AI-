import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { PortalLayout } from '@/components/layout/PortalLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useApp } from '@/store/AppContext';
import { formatDateTime } from '@/lib/utils';

export function FarmerNotificationsPage() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const mine = notifications.filter((n) => n.userId === currentUser?.id);

  return (
    <PortalLayout allowedRole="farmer">
      <div className="space-y-5 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17231B]">Notifications</h1>
            <p className="text-xs text-[#55695C]">Live bid updates, trade confirmations, and reward credits.</p>
          </div>
          <Button size="sm" variant="outline" onClick={markAllNotificationsRead}>
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </Button>
        </div>

        {mine.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center text-xs text-[#55695C]">
              All caught up! No notifications right now.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {mine.map((n) => (
              <Card key={n.id} className={n.isRead ? 'opacity-80' : 'border-[#86EFAC]'}>
                <CardContent className="p-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Bell className={`h-4 w-4 mt-0.5 ${n.isRead ? 'text-[#7A8D80]' : 'text-[#16A34A]'}`} />
                    <div className="text-xs">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-[#17231B]">{n.title}</p>
                        <Badge variant="outline" className="text-[10px]">{n.type}</Badge>
                      </div>
                      <p className="mt-1 text-[#55695C]">{n.message}</p>
                      <p className="mt-1 text-[10px] text-[#7A8D80]">{formatDateTime(n.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {n.link && (
                      <Button asChild size="sm" variant="secondary">
                        <Link to={n.link} onClick={() => markNotificationRead(n.id)}>Open</Link>
                      </Button>
                    )}
                    {!n.isRead && (
                      <Button size="sm" variant="ghost" onClick={() => markNotificationRead(n.id)}>
                        Read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
