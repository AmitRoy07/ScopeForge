"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { ColorPickerField } from "@/components/settings/ColorPickerField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { WorkspaceSettingsActionState } from "@/server/actions/workspace.actions";

type WorkspaceSettingsFormProps = {
  action: (
    state: WorkspaceSettingsActionState,
    formData: FormData,
  ) => Promise<WorkspaceSettingsActionState>;
  canEdit: boolean;
  initialValues: {
    name: string;
    slug: string;
    brandColor: string;
    hourlyRate: number;
    logoUrl: string;
  };
};

const initialState: WorkspaceSettingsActionState = {
  status: "idle",
};

function firstError(errors?: string[]) {
  return errors?.[0];
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button className="w-full sm:w-auto" disabled={disabled || pending} type="submit">
      {pending ? "Saving..." : "Save settings"}
    </Button>
  );
}

export function WorkspaceSettingsForm({
  action,
  canEdit,
  initialValues,
}: WorkspaceSettingsFormProps) {
  const [state, formAction] = useActionState(action, initialState);
  const nameError = firstError(state.fieldErrors?.name);
  const brandColorError = firstError(state.fieldErrors?.brandColor);
  const hourlyRateError = firstError(state.fieldErrors?.hourlyRate);
  const logoUrlError = firstError(state.fieldErrors?.logoUrl);

  return (
    <Card className="mt-6 border-0 shadow-sm">
      <CardHeader>
        <CardTitle>Branding and rates</CardTitle>
      </CardHeader>
      <CardContent>
        {!canEdit ? (
          <Alert className="mb-6">
            <AlertDescription>
              You can view workspace settings, but only owners and admins can edit them.
            </AlertDescription>
          </Alert>
        ) : null}
        {state.status !== "idle" && state.message ? (
          <Alert className="mb-6" variant={state.status === "error" ? "destructive" : "default"}>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}

        <form action={formAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Workspace name</Label>
            <Input
              aria-invalid={Boolean(nameError)}
              defaultValue={initialValues.name}
              disabled={!canEdit}
              id="name"
              name="name"
              required
            />
            {nameError ? <p className="text-sm text-destructive">{nameError}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Workspace slug</Label>
            <Input disabled id="slug" value={initialValues.slug} />
            <p className="text-sm text-muted-foreground">
              Slug editing is intentionally disabled for now to avoid broken redirects.
            </p>
          </div>

          <ColorPickerField
            defaultValue={initialValues.brandColor}
            disabled={!canEdit}
            error={brandColorError}
          />

          <div className="space-y-2">
            <Label htmlFor="hourlyRate">Hourly rate</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <Input
                aria-invalid={Boolean(hourlyRateError)}
                className="pl-7"
                defaultValue={initialValues.hourlyRate.toFixed(2)}
                disabled={!canEdit}
                id="hourlyRate"
                inputMode="decimal"
                name="hourlyRate"
                required
              />
            </div>
            {hourlyRateError ? (
              <p className="text-sm text-destructive">{hourlyRateError}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input
              aria-invalid={Boolean(logoUrlError)}
              defaultValue={initialValues.logoUrl}
              disabled={!canEdit}
              id="logoUrl"
              name="logoUrl"
              placeholder="https://example.com/logo.png"
              type="url"
            />
            <p className="text-sm text-muted-foreground">
              Paste a hosted image URL. File upload is coming soon.
            </p>
            {logoUrlError ? <p className="text-sm text-destructive">{logoUrlError}</p> : null}
          </div>

          {canEdit ? <SubmitButton disabled={!canEdit} /> : null}
        </form>
      </CardContent>
    </Card>
  );
}
