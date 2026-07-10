"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ColorPickerFieldProps = {
  defaultValue: string;
  disabled?: boolean;
  error?: string;
};

export function ColorPickerField({
  defaultValue,
  disabled = false,
  error,
}: ColorPickerFieldProps) {
  const [value, setValue] = useState(defaultValue);

  return (
    <div className="space-y-2">
      <Label htmlFor="brandColor">Brand color</Label>
      <div className="grid gap-3 sm:grid-cols-[52px_1fr]">
        <input
          aria-label="Pick brand color"
          className="h-11 w-full cursor-pointer rounded-lg border bg-background p-1 shadow-sm disabled:cursor-not-allowed disabled:opacity-70"
          disabled={disabled}
          onChange={(event) => setValue(event.target.value)}
          type="color"
          value={value}
        />
        <Input
          aria-invalid={Boolean(error)}
          disabled={disabled}
          id="brandColor"
          name="brandColor"
          onChange={(event) => setValue(event.target.value)}
          placeholder="#4F46E5"
          value={value}
        />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
