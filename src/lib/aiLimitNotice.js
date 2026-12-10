import { toast } from '@/components/ui/use-toast';

// Shows the server's friendly message when a per-user AI limit is hit.
export function notifyAiLimit(error) {
  const data = error?.response?.data;
  if (error?.response?.status === 429 && data?.message) toast({ description: data.message });
}