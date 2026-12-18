import { useRef, useState, useTransition } from "react";
import { ApiError } from "@/api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { FieldConfig } from "@shared/entities";

/** Valores de un formulario, como los devuelve la API. */
export type FormValues = Record<string, string | number | boolean | null>;
/** Datos que se envían a la API: textos como string y casillas como boolean. */
export type FormPayload = Record<string, string | boolean>;

type Props = {
  fields: FieldConfig[];
  values?: FormValues;
  /** Guarda los datos y devuelve el mensaje de confirmación; un ApiError marca los campos. */
  action: (data: FormPayload) => Promise<string>;
  idPrefix: string;
  submitLabel?: string;
  /** Vacía el formulario después de guardar (para formularios de alta). */
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  /** card: tarjeta con pie de guardado · panel: dentro de un Sheet o Dialog (cuerpo con scroll y pie fijo). */
  layout?: "card" | "panel";
  title?: string;
  description?: React.ReactNode;
  /** Botón secundario junto a Guardar (por ejemplo, Cancelar). */
  secondaryAction?: React.ReactNode;
  className?: string;
};

// Formulario genérico del panel: arma los campos desde la configuración y muestra errores por campo.
export function EntityForm({
  fields,
  values,
  action,
  idPrefix,
  submitLabel = "Guardar cambios",
  resetOnSuccess,
  onSuccess,
  layout = "card",
  title,
  description,
  secondaryAction,
  className,
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [checks, setChecks] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(fields.filter((f) => f.type === "checkbox").map((f) => [f.name, values?.[f.name] === true])),
  );
  // Al editar, Guardar se habilita recién cuando hay algo cambiado. Las altas siempre se pueden enviar.
  const isEdit = values !== undefined;
  const canSubmit = !pending && (!isEdit || dirty);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data: FormPayload = Object.fromEntries(
      fields.map((f) => [f.name, f.type === "checkbox" ? checks[f.name] === true : String(form.get(f.name) ?? "")]),
    );
    startTransition(async () => {
      try {
        const message = await action(data);
        setErrors({});
        setDirty(false);
        toast.success(message);
        if (resetOnSuccess) {
          formRef.current?.reset();
          setChecks((c) => Object.fromEntries(Object.keys(c).map((k) => [k, false])));
        }
        onSuccess?.();
      } catch (err) {
        const fieldErrors = err instanceof ApiError ? err.fields : {};
        setErrors(fieldErrors);
        toast.error(err instanceof Error ? err.message : "No se pudo guardar.");
        // Lleva el foco al primer campo con error.
        const first = Object.keys(fieldErrors)[0];
        if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      }
    });
  }

  const body = (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const error = errors[field.name];
        const value = values?.[field.name];

        if (field.type === "checkbox") {
          return (
            <FieldLabel key={field.name} htmlFor={id} className={cn(field.wide && "sm:col-span-2")}>
              <Field orientation="horizontal">
                <Checkbox
                  id={id}
                  checked={checks[field.name]}
                  onCheckedChange={(checked) => {
                    setChecks((c) => ({ ...c, [field.name]: checked === true }));
                    setDirty(true);
                  }}
                />
                <FieldContent>
                  <FieldTitle>{field.label}</FieldTitle>
                  {field.help && <FieldDescription>{field.help}</FieldDescription>}
                </FieldContent>
              </Field>
            </FieldLabel>
          );
        }

        const common = {
          id,
          name: field.name,
          defaultValue: value == null ? "" : String(value),
          placeholder: field.placeholder,
          required: field.required,
          "aria-invalid": error ? true : undefined,
        };

        return (
          <Field key={field.name} data-invalid={error ? true : undefined} className={cn(field.wide && "sm:col-span-2")}>
            <FieldLabel htmlFor={id}>
              {field.label}
              {field.required && (
                <span className="text-muted-foreground" aria-hidden>
                  *
                </span>
              )}
            </FieldLabel>
            {field.type === "textarea" ? (
              <Textarea {...common} className="min-h-28" />
            ) : (
              <Input
                {...common}
                type={field.type}
                autoComplete={
                  field.type === "password" ? (field.name === "currentPassword" ? "current-password" : "new-password") : "off"
                }
              />
            )}
            {field.help && !error && <FieldDescription>{field.help}</FieldDescription>}
            {error && <FieldError>{error}</FieldError>}
          </Field>
        );
      })}
    </div>
  );

  const footer = (
    <>
      <p className="mr-auto text-xs text-muted-foreground" aria-live="polite">
        {isEdit && dirty && !pending ? "Hay cambios sin guardar" : ""}
      </p>
      {secondaryAction}
      <Button type="submit" disabled={!canSubmit}>
        {pending && <Loader2 className="animate-spin" />}
        {pending ? "Guardando…" : submitLabel}
      </Button>
    </>
  );

  const formProps = {
    ref: formRef,
    onSubmit,
    onChange: () => setDirty(true),
    noValidate: true,
  };

  if (layout === "panel") {
    return (
      <form {...formProps} className={cn("flex min-h-0 flex-1 flex-col", className)}>
        <div className="flex-1 overflow-y-auto px-4 py-2">{body}</div>
        <div className="flex items-center justify-end gap-2 border-t bg-muted/40 p-4">{footer}</div>
      </form>
    );
  }

  return (
    <form {...formProps} className={className}>
      <Card>
        {(title || description) && (
          <CardHeader>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
          </CardHeader>
        )}
        <CardContent>{body}</CardContent>
        <CardFooter className="justify-end gap-2">{footer}</CardFooter>
      </Card>
    </form>
  );
}
