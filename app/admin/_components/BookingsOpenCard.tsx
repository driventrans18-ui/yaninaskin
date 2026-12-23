'use client';

import { useState } from 'react';
import { CalendarCheck, CalendarOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ClosedNote } from '@/lib/booking/types';
import { saveBookingSettings } from '../../actions/settings';
import { useAdminT } from './AdminLang';
import { useAdminCounts } from './AdminCounts';
import { useToast } from './ui/Toast';
import { Chip, Field, Switch } from './ui/Bits';

// The owner's on/off switch for booking requests from the public website.
// Saves immediately (it is not part of any form), so it works the same on the
// dashboard and in Settings. `withNote` adds the optional visitor-facing note.
export default function BookingsOpenCard({
  open,
  note,
  withNote = false,
  onChange,
  className = '',
}: {
  open: boolean;
  note: ClosedNote;
  withNote?: boolean;
  onChange: (next: { open: boolean; note: ClosedNote }) => void;
  className?: string;
}) {
  const { t } = useAdminT();
  const { toast } = useToast();
  const { refresh } = useAdminCounts();
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<ClosedNote>(note);
  const noteDirty = (draft.en ?? '').trim() !== (note.en ?? '') || (draft.uk ?? '').trim() !== (note.uk ?? '');

  const fail = (r: { error?: string; schemaOutdated?: boolean }) =>
    toast({ title: t.toastError, description: r.schemaOutdated ? t.bookingsDbNeeded : r.error, tone: 'error' });

  const toggle = async (next: boolean) => {
    setBusy(true);
    const r = await saveBookingSettings({ bookings_open: next });
    setBusy(false);
    if (!r.success) return fail(r);
    onChange({ open: next, note });
    void refresh();
    toast({ title: next ? t.bookingsOpenedToast : t.bookingsClosedToast });
  };

  const saveNote = async () => {
    const clean: ClosedNote = {};
    if (draft.en?.trim()) clean.en = draft.en.trim();
    if (draft.uk?.trim()) clean.uk = draft.uk.trim();
    setBusy(true);
    const r = await saveBookingSettings({ bookings_closed_note: clean });
    setBusy(false);
    if (!r.success) return fail(r);
    setDraft(clean);
    onChange({ open, note: clean });
    toast({ title: t.noteSavedToast });
  };

  return (
    <section className={`rounded-2xl border p-4 ${open ? 'border-border bg-card' : 'border-amber-500/40 bg-amber-500/10'} ${className}`}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="eyebrow">{t.secAvailability}</p>
        <Chip tone={open ? 'success' : 'warn'} icon={open ? <CalendarCheck aria-hidden /> : <CalendarOff aria-hidden />}>
          {open ? t.bookingsOpenChip : t.bookingsClosedChip}
        </Chip>
      </div>
      <Switch
        checked={open}
        disabled={busy}
        onChange={(v) => void toggle(v)}
        label={t.bookingsOpenLabel}
        description={open ? t.bookingsOpenOn : t.bookingsOpenOff}
      />
      {withNote && !open && (
        <div className="mt-3 border-t border-border/70 pt-3">
          <p className="text-sm font-medium">{t.closedNoteLabel}</p>
          <p className="mb-3 text-xs text-muted-foreground">{t.closedNoteHint}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.closedNoteEn} htmlFor="closed-note-en">
              <Input id="closed-note-en" maxLength={240} value={draft.en ?? ''} onChange={(e) => setDraft((d) => ({ ...d, en: e.target.value }))} />
            </Field>
            <Field label={t.closedNoteUk} htmlFor="closed-note-uk">
              <Input id="closed-note-uk" maxLength={240} value={draft.uk ?? ''} onChange={(e) => setDraft((d) => ({ ...d, uk: e.target.value }))} />
            </Field>
          </div>
          <Button variant="outline" className="mt-3 h-11 rounded-full" disabled={busy || !noteDirty} onClick={() => void saveNote()}>
            {t.saveNote}
          </Button>
        </div>
      )}
    </section>
  );
}
