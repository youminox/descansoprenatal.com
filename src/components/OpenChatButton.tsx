"use client";

import { openChat } from "@/lib/chat-constants";

export default function OpenChatButton({
  prompt,
  label = "Consultar con la Asistente IA",
  className = "btn-primary",
}: {
  prompt?: string;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      data-magnetic=""
      onClick={() => openChat(prompt)}
      className={className}
    >
      <span aria-hidden="true">💬</span>
      <span>{label}</span>
    </button>
  );
}
