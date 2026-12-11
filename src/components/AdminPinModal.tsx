import React, { useState } from "react";
import { Lock, X } from "lucide-react";

interface AdminPinModalProps {
  isOpen: boolean;
  expectedPin: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const AdminPinModal: React.FC<AdminPinModalProps> = ({
  isOpen,
  expectedPin,
  onSuccess,
  onClose,
}) => {
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === expectedPin) {
      setPinInput("");
      setError("");
      onSuccess();
    } else {
      setError("Incorrect PIN. Access denied.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-pin-title"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between bg-[#0B1F3A] px-5 py-4 text-white">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#D4AF37]" />
            <h2 id="admin-pin-title" className="text-sm font-bold tracking-tight">
              Owner Verification
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setPinInput("");
              setError("");
              onClose();
            }}
            aria-label="Close PIN prompt"
            className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-semibold text-[#0B1F3A]"
            >
              Enter Admin PIN
            </label>
            <input
              id="admin-pin-input"
              type="password"
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (error) setError("");
              }}
              placeholder="••••"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm tracking-widest text-[#0B1F3A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
            {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setPinInput("");
                setError("");
                onClose();
              }}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#122B4F]"
            >
              Unlock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
