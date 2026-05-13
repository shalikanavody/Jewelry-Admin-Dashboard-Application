import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { useAuthStore } from '../store/authStore';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

export function useWebSocket() {
  const token = useAuthStore((s) => s.token);
  const qc = useQueryClient();
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!token) return;
    const client = new Client({
      webSocketFactory: () => new SockJS(`${import.meta.env.VITE_API_URL ?? 'http://localhost:8080'}/ws`),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        client.subscribe('/topic/orders', (msg) => {
          const data = JSON.parse(msg.body);
          qc.invalidateQueries({ queryKey: ['orders'] });
          toast(`Order #${data.orderId} → ${data.status}`, { icon: '📦' });
        });
        client.subscribe('/topic/payments', (msg) => {
          const data = JSON.parse(msg.body);
          qc.invalidateQueries({ queryKey: ['payments'] });
          toast(`Payment #${data.paymentId} → ${data.status}`, { icon: '💳' });
        });
      },
      onDisconnect: () => {},
      reconnectDelay: 5000,
    });
    client.activate();
    clientRef.current = client;
    return () => { client.deactivate(); };
  }, [token, qc]);
}
