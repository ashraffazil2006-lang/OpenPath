import { useEffect, useState } from 'react';
import WorkspaceLayout from '../../components/WorkspaceLayout';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../../api/resourceApi';
import { getApiErrorMessage } from '../../utils/apiError';

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const data = await getNotifications();
      setItems(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load notifications.'));
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <WorkspaceLayout
      eyebrow="Updates"
      title="Notifications"
      subtitle="Stay updated on moderation updates, review outcomes, and platform reminders."
      actions={items.length > 0 && (
        <button
          type="button"
          className="op-btn op-btn-outline op-btn-sm"
          onClick={async () => {
            await markAllNotificationsRead();
            load();
          }}
        >
          Mark all as read
        </button>
      )}
    >
      {error && <div className="op-alert op-alert-danger" role="alert">{error}</div>}
      {items.length === 0 ? (
        <div className="op-empty-box"><span>You have no notifications right now.</span></div>
      ) : (
        <div className="op-stack">
          {items.map((n) => (
            <article key={n.id} className={`op-panel ${n.read ? '' : 'op-panel-highlight'}`}>
              <div className="op-panel-head">
                <div>
                  <strong>{n.title}</strong>
                  <p className="op-muted-sm">{n.message}</p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    className="op-btn op-btn-outline op-btn-xs"
                    onClick={async () => {
                      await markNotificationRead(n.id);
                      load();
                    }}
                  >
                    Mark read
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </WorkspaceLayout>
  );
}
