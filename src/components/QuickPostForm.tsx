"use client";

import { useState } from "react";
import { Mic, MicOff } from "lucide-react";
import {
  PRESET_CIRCLES,
  type CreatePostInput,
  type PostType,
} from "@/types/pulseboard";

interface QuickPostFormProps {
  guestName: string;
  defaultCircle: string;
  onCreatePost: (input: CreatePostInput) => Promise<void>;
}

interface SpeechRecognitionResultLike {
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const POST_TYPES: PostType[] = ["Need Help", "Offering", "Update"];

export function QuickPostForm({
  guestName,
  defaultCircle,
  onCreatePost,
}: QuickPostFormProps) {
  const initialCircle =
    defaultCircle === "All Circles" ? "Campus" : defaultCircle;

  const [circle, setCircle] = useState(initialCircle);
  const [type, setType] = useState<PostType>("Need Help");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [listening, setListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const circleOptions = Array.from(
    new Set([...PRESET_CIRCLES, initialCircle])
  );

  function handleVoiceInput() {
    if (typeof window === "undefined") return;
    const win = window as SpeechWindow;
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Recognition) {
      setVoiceNote(
        "Voice-to-Text is not supported in this browser. Please type your card details."
      );
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    setVoiceNote("Listening... speak your short headline.");

    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript?.trim();
      if (spoken) {
        setTitle((prev) => (prev ? `${prev} ${spoken}` : spoken));
        setVoiceNote("Voice captured into title!");
      }
    };

    recognition.onerror = () => {
      setVoiceNote("Could not capture voice. Please try again or type.");
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await onCreatePost({
        circle: circle.trim() || "Campus",
        type,
        title: title.trim(),
        description: description.trim(),
        area: area.trim() || "Community Area",
        author_name: guestName,
      });
      setTitle("");
      setDescription("");
      setArea("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Create Quick Card</h2>
          <p className="text-xs text-slate-500">Posting as {guestName}</p>
        </div>

        <button
          type="button"
          onClick={handleVoiceInput}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            listening
              ? "bg-rose-600 text-white"
              : "bg-slate-100 text-slate-800 hover:bg-slate-200"
          }`}
        >
          {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          <span>{listening ? "Listening..." : "Voice Fill"}</span>
        </button>
      </div>

      {voiceNote && (
        <p className="rounded-xl bg-teal-50 px-3 py-2 text-xs text-teal-800">
          {voiceNote}
        </p>
      )}

      <div>
        <label
          htmlFor="post-circle"
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          Community Circle
        </label>
        <select
          id="post-circle"
          value={circle}
          onChange={(e) => setCircle(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
        >
          {circleOptions.map((c) => (
            <option key={c} value={c}>
              #{c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="block text-xs font-semibold text-slate-700 mb-1.5">
          Card Type
        </span>
        <div className="grid grid-cols-3 gap-2">
          {POST_TYPES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setType(item)}
              className={`rounded-xl py-2 text-xs font-semibold border transition ${
                type === item
                  ? "bg-teal-700 text-white border-teal-700"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="post-title"
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          Short Title
        </label>
        <input
          id="post-title"
          type="text"
          required
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Need USB-C charger near Library"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="post-desc"
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          Details (Keep it brief)
        </label>
        <textarea
          id="post-desc"
          rows={3}
          maxLength={240}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add helpful context in 1-2 short sentences..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="post-area"
          className="block text-xs font-semibold text-slate-700 mb-1"
        >
          Area / Spot
        </label>
        <input
          id="post-area"
          type="text"
          maxLength={60}
          value={area}
          onChange={(e) => setArea(e.target.value)}
          placeholder="e.g., Science Block / Gate 2"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !title.trim()}
        className="w-full rounded-xl bg-teal-700 py-3 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-50 transition"
      >
        {submitting ? "Publishing..." : "Publish to Community Board"}
      </button>
    </form>
  );
}
