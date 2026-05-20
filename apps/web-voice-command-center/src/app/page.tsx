"use client";

import { PageHeader } from "@/components/page-header";
import { VoiceChrome } from "@/components/voice-chrome";
import { VoiceConsole } from "@/components/voice-console";

export default function VoiceHomePage() {
  return (
    <VoiceChrome>
      <div className="space-y-6">
        <PageHeader />
        <VoiceConsole />
      </div>
    </VoiceChrome>
  );
}
