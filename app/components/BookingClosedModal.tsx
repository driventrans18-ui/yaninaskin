'use client';

import { useEffect } from 'react';
import { X, CalendarOff } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../translations';

// Shown instead of the booking form while the owner has paused new requests:
// the Book buttons stay on the site, but they explain rather than book.
export default function BookingClosedModal({ note, onClose }: { note?: string; onClose: () => void }) {
  const { lang } = useLanguage();
  const tr = t[lang].book;
  const close = t[lang].booking.cancel;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={tr.closedHeading}
    >
      <Card className="w-full max-w-md rounded-b-none p-6 text-center sm:rounded-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label={close}
            className="-mr-3 -mt-3 flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-accent/25 text-foreground">
          <CalendarOff className="size-6" aria-hidden />
        </div>
        <p className="eyebrow mb-2">{tr.closedEyebrow}</p>
        <h3 className="mb-3 text-2xl">{tr.closedHeading}</h3>
        <p className="text-sm text-muted-foreground">{tr.closedBody}</p>
        {note && <p className="mt-3 text-sm font-medium text-foreground">{note}</p>}
        <Button asChild variant="default" size="pill" className="mt-6">
          <a href="#contact" onClick={onClose}>
            {tr.closedCta}
            <span aria-hidden>→</span>
          </a>
        </Button>
      </Card>
    </div>
  );
}
