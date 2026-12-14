import { Motorbike, Store } from 'lucide-react';
import { statusLabel } from '../api/client';

export const STATUS_STYLE = {
  menunggu_pembayaran: 'bg-[#FBF1DE] text-[#8A6516]',
  pesanan_masuk: 'bg-[#E8EEF8] text-[#3A5F9E]',
  diproses: 'bg-cocoa-50 text-cocoa',
  siap: 'bg-emerald/10 text-emerald',
  selesai: 'bg-[#EFEDEA] text-[#5E5955]',
  dibatalkan: 'bg-[#FBEAE8] text-danger',
};

export function StatusBadge({ status, method, small = false }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full font-semibold ${small ? 'px-2.5 py-0.5 text-[12px]' : 'px-3 py-1 text-[12.5px]'} ${STATUS_STYLE[status] || STATUS_STYLE.selesai}`}>
      <span className="size-1.5 rounded-full bg-current" />{statusLabel(status, method)}
    </span>
  );
}

export function MethodBadge({ method }) {
  const del = method === 'delivery';
  return (
    <span className={`inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${del ? 'bg-cocoa-50 text-cocoa' : 'bg-emerald/10 text-emerald'}`}>
      {del ? <Motorbike className="size-3.5" /> : <Store className="size-3.5" />}{del ? 'Delivery COD' : 'Pickup'}
    </span>
  );
}
