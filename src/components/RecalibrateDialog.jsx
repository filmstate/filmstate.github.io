import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

// Square, evenly padded buttons so the dialog matches the app's sharp geometry
const BTN = 'rounded-none px-5 py-2.5 h-auto text-caption-plain transition-colors';

/**
 * Destructive "start over" action: wipes every like/dislike and zeroes the vibe
 * weights. Saved items in the Vault are untouched.
 */
export default function RecalibrateDialog({ ratedCount, onConfirm }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          className="text-caption-italic text-zinc-600 hover:text-zinc-300 transition-colors"
        >
          recalibrate
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent className="gap-8 rounded-none border-white/10 bg-zinc-950 p-8 text-zinc-100 sm:rounded-none">
        <AlertDialogHeader className="space-y-4">
          <AlertDialogTitle className="text-heading font-display font-normal text-zinc-100">
            Recalibrate taste
          </AlertDialogTitle>
          <AlertDialogDescription className="text-caption-italic text-[15px] leading-relaxed text-zinc-400">
            This erases all {ratedCount} ratings and resets your vibe profile to zero.
            You will start calibrating from scratch. Saved items in your Vault stay.
            This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:space-x-3">
          <AlertDialogCancel className={`${BTN} border-white/10 bg-transparent text-zinc-400 hover:bg-white/5 hover:text-white`}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={`${BTN} bg-white text-zinc-950 hover:bg-zinc-200`}
          >
            Reset everything
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}