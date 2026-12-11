import React from "react";
import { AvatarItem } from "../types/interview";

interface AvatarStageProps {
  avatar: AvatarItem;
  imageError?: boolean;
  onImageError?: () => void;
}

export const AvatarStage: React.FC<AvatarStageProps> = ({
  avatar,
  imageError = false,
  onImageError,
}) => {
  if (imageError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#122B4F] to-[#0B1F3A] p-4">
        <span className="font-display text-3xl font-bold text-[#D4AF37]">CSK</span>
        <span className="mt-1 text-xs text-slate-300">Chanu SK</span>
      </div>
    );
  }

  return (
    <img
      src={avatar.url}
      alt={avatar.name || "Chanu SK, Founder of Chanu SK Info Tech Pvt Ltd"}
      referrerPolicy="no-referrer"
      onError={onImageError}
      className="block h-full w-full object-cover object-top select-none"
    />
  );
};
