'use client';

import { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface QrItem {
  umbrellaId: string;
  number: number;
  url: string;
}

interface Props {
  items: QrItem[];
  backHref: string;
  backLabel: string;
  title?: string;
  single?: boolean;
}

export default function QrPrintPage({ items, backHref, backLabel, title, single }: Props) {
  useEffect(() => {
    window.print();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Screen-only back link */}
      <div className="print:hidden p-4">
        <a href={backHref} className="text-teal-600 hover:underline text-sm">
          {backLabel}
        </a>
        {title && <p className="text-xs text-gray-400 mt-1">{title}</p>}
      </div>

      {/* Print content */}
      <div className={`p-8 ${single ? '' : 'grid grid-cols-2 gap-8'}`}>
        {items.map((item) => (
          <div
            key={item.umbrellaId}
            className="flex flex-col items-center justify-center border border-gray-200 rounded-2xl p-8 gap-4 break-inside-avoid"
          >
            <p className="text-2xl font-bold text-teal-800">🌊 Seaside</p>
            <QRCodeSVG
              value={item.url}
              size={200}
              level="M"
            />
            <p className="text-3xl font-black text-gray-900">
              Umbrella {item.number}
            </p>
            <p className="text-sm text-gray-400 font-mono break-all text-center">{item.url}</p>
          </div>
        ))}
      </div>

      <style>{`
        @media print {
          body { margin: 0; }
          @page { margin: 1cm; }
        }
      `}</style>
    </div>
  );
}
