import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onResetTheory: () => void;
  onResetAll: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  onCancel,
  onResetTheory,
  onResetAll,
}) => {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="إعادة تعيين البيانات"
        className="w-full max-w-md rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100">
              إعادة تعيين التقدم المحفوظ
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              اختر مسح إجابات الامتحان النظري الحالية فقط أو مسح جميع البيانات بما فيها السجل والعلامات المرجعية.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 mt-5">
          <button
            type="button"
            onClick={onResetTheory}
            className="w-full rounded-lg border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-500/10 px-4 py-2.5 text-sm font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-colors cursor-pointer"
          >
            مسح إجابات بنك النظري (200 سؤال) فقط
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-700 transition-colors cursor-pointer"
          >
            مسح جميع البيانات وسجل المحاولات
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
};
