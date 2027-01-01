import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

// The list is built and escaped by our own tracker.py, the server only hands it to the owner.
export default function Bounty() {
  const box = useRef<HTMLDivElement>(null);
  const { data, isLoading, error } = useQuery({
    queryKey: ['bounty'],
    queryFn: async () => (await api.get<{ html: string }>('/bounty')).data.html,
    retry: false,
  });

  useEffect(() => {
    box.current?.querySelectorAll<HTMLElement>('[data-sent]').forEach((el) => {
      const days = Math.floor((Date.now() - new Date(`${el.dataset.sent}T00:00`).getTime()) / 864e5);
      el.textContent = days < 1 ? 'today' : days === 1 ? '1 day' : `${days} days`;
    });
  }, [data]);

  const status = (error as any)?.response?.status;
  const notFound = status === 404;
  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold mb-6" style={{ color: 'rgb(var(--text-primary))' }}>
        {notFound ? 'Page not found' : 'Bounty reports'}
      </h1>
      {isLoading && <p style={{ color: 'rgb(var(--text-secondary))' }}>Loading…</p>}
      {status === 403 && (
        <p style={{ color: 'rgb(var(--text-secondary))' }}>
          Your login ran out.{' '}
          <a href="https://app.alphalabs.live/api/journal/sso" className="underline" style={{ color: 'rgb(var(--accent))' }}>Sign in again</a>
        </p>
      )}
      {error && !notFound && status !== 403 && <p style={{ color: 'rgb(var(--text-secondary))' }}>The list did not load. Reload the page to try again.</p>}
      {data && <div ref={box} dangerouslySetInnerHTML={{ __html: data }} />}
    </div>
  );
}
