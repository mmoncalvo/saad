import { Fragment, useRef, useState, useTransition } from "react";
import { ApiError } from "@/api";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { selectableYears, type FieldConfig } from "@shared/entities";
import type { ZodType } from "zod";
import { ImageField } from "./image-field";

// Ayuda de Markdown bajo los campos de texto largo: sintaxis y qué produce, una por línea.
const markdownHints: [string, string][] = [
  ["## Subtítulo", "título de sección"],
  ["**negrita**", "texto en negrita"],
  ["*cursiva*", "texto en cursiva"],
  ["- elemento", "lista con viñetas"],
  ["1. elemento", "lista numerada"],
  ["[texto](https://…)", "enlace"],
];

const years = selectableYears();
/** Opciones de año: la lista fija más el valor guardado si quedara fuera de ella. */
const yearOptions = (current: string) => (current && !years.includes(current) ? [current, ...years] : years);
/** Separa "2012–2017" en sus dos años; "2026" es solo el inicial. */
const splitPeriod = (value: string) => {
  const [from = "", to = ""] = value.split("–");
  return { from, to };
};
/** Nombre del campo de la configuración a partir del de un control ("period__to" → "period"). */
const fieldName = (control: string) => control.split("__")[0];

/** Valores de un formulario, como los devuelve la API. */
export type FormValues = Record<string, string | number | boolean | null>;
/** Datos que se envían a la API: textos como string y casillas como boolean. */
export type FormPayload = Record<string, string | boolean>;

type Props = {
  fields: FieldConfig[];
  values?: FormValues;
  /** Reglas de validación (las mismas que usa la API): los errores se muestran mientras se escribe. */
  schema?: ZodType;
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
/** Primer error de cada campo según el esquema; un campo obligatorio vacío siempre dice "Obligatorio". */
function validate(fields: FieldConfig[], schema: ZodType | undefined, data: FormPayload) {
  const errors: Record<string, string> = {};
  if (schema) {
    const result = schema.safeParse(data);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const name = String(issue.path[0] ?? "");
        if (name && !errors[name]) errors[name] = issue.message;
      }
    }
  }
  for (const f of fields) if (f.required && data[f.name] === "") errors[f.name] = "Obligatorio";
  return errors;
}

export function EntityForm({
  fields,
  schema,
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
  // Errores de la API (se borran al corregir el campo) y de la validación en vivo, que se muestran
  // solo en los campos ya tocados, o en todos después de intentar guardar.
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [liveErrors, setLiveErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [submitted, setSubmitted] = useState(false);
  // "Hay cambios" compara con los valores de partida: deshacer un cambio a mano también lo apaga.
  const [baseline, setBaseline] = useState<FormPayload>(() =>
    Object.fromEntries(
      fields.map((f) => [f.name, f.type === "checkbox" ? values?.[f.name] === true : values?.[f.name] == null ? "" : String(values[f.name])]),
    ),
  );
  const [dirty, setDirty] = useState(false);
  const differs = (data: FormPayload) => fields.some((f) => data[f.name] !== baseline[f.name]);
  // Las contraseñas no aceptan autocompletado hasta que se hace clic en ellas: el gestor de contraseñas
  // del navegador llenaba solo "Nueva contraseña" (cambios falsos y riesgo de guardar una clave ajena).
  const [unlocked, setUnlocked] = useState<Set<string>>(() => new Set());
  const [checks, setChecks] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(fields.filter((f) => f.type === "checkbox").map((f) => [f.name, values?.[f.name] === true])),
  );
  // Al editar, Guardar se habilita recién cuando hay algo cambiado. Las altas siempre se pueden enviar.
  const isEdit = values !== undefined;
  const canSubmit = !pending && (!isEdit || dirty);

  const errorFor = (name: string) => serverErrors[name] ?? (submitted || touched.has(name) ? liveErrors[name] : undefined);

  function readData(form: HTMLFormElement, checkValues = checks): FormPayload {
    const data = new FormData(form);
    return Object.fromEntries(
      fields.map((f) => {
        if (f.type === "checkbox") return [f.name, checkValues[f.name] === true];
        if (f.type === "yearRange") {
          const from = String(data.get(`${f.name}__from`) ?? "");
          const to = String(data.get(`${f.name}__to`) ?? "");
          return [f.name, to && to !== from ? `${from}–${to}` : from];
        }
        return [f.name, String(data.get(f.name) ?? "")];
      }),
    );
  }

  /** Se llama con cada cambio: marca el campo como tocado y vuelve a validar todo (hay reglas entre campos). */
  function revalidate(name: string | undefined, checkValues = checks) {
    if (!formRef.current) return;
    const data = readData(formRef.current, checkValues);
    setLiveErrors(validate(fields, schema, data));
    setDirty(differs(data));
    if (!name) return;
    setTouched((t) => (t.has(name) ? t : new Set(t).add(name)));
    setServerErrors((e) => {
      if (!(name in e)) return e;
      const { [name]: _, ...rest } = e;
      return rest;
    });
  }

  const focusField = (name: string | undefined) =>
    name && document.getElementById(`${idPrefix}-${name}`)?.focus();

  // Los combobox guardan su valor en un input oculto que se actualiza al renderizar: se valida después.
  const commit = (name: string) => setTimeout(() => revalidate(fieldName(name)));

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = readData(e.currentTarget);
    const found = validate(fields, schema, data);
    setLiveErrors(found);
    setSubmitted(true);
    if (Object.keys(found).length > 0) {
      toast.error("Revisá los campos marcados.");
      focusField(fields.find((f) => found[f.name])?.name);
      return;
    }
    startTransition(async () => {
      try {
        const message = await action(data);
        setServerErrors({});
        setTouched(new Set());
        setSubmitted(false);
        setDirty(false);
        toast.success(message);
        if (resetOnSuccess) {
          formRef.current?.reset();
          setChecks((c) => Object.fromEntries(Object.keys(c).map((k) => [k, false])));
        } else {
          // Lo guardado pasa a ser el punto de partida.
          setBaseline(data);
        }
        onSuccess?.();
      } catch (err) {
        const fieldErrors = err instanceof ApiError ? err.fields : {};
        setServerErrors(fieldErrors);
        toast.error(err instanceof Error ? err.message : "No se pudo guardar.");
        // Lleva el foco al primer campo con error.
        focusField(Object.keys(fieldErrors)[0]);
      }
    });
  }

  const body = (
    <div className="grid gap-5 sm:grid-cols-2">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.name}`;
        const error = errorFor(field.name);
        const value = values?.[field.name];

        if (field.type === "checkbox") {
          return (
            <FieldLabel key={field.name} htmlFor={id} className={cn(field.wide && "sm:col-span-2")}>
              <Field orientation="horizontal">
                <Checkbox
                  id={id}
                  checked={checks[field.name]}
                  onCheckedChange={(checked) => {
                    const next = { ...checks, [field.name]: checked === true };
                    setChecks(next);
                    revalidate(field.name, next);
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
            {field.type === "image" ? (
              <ImageField id={id} name={field.name} value={common.defaultValue} invalid={Boolean(error)} onCommit={commit} />
            ) : field.type === "year" ? (
              <YearCombobox
                id={id}
                name={field.name}
                value={common.defaultValue}
                placeholder="Elegí un año"
                invalid={Boolean(error)}
                onCommit={commit}
                className="sm:max-w-40"
              />
            ) : field.type === "yearRange" ? (
              <YearRange id={id} name={field.name} value={common.defaultValue} invalid={Boolean(error)} onCommit={commit} />
            ) : field.type === "textarea" || field.type === "markdown" ? (
              <Textarea {...common} className={field.type === "markdown" ? "min-h-80 font-mono text-sm" : "min-h-28"} />
            ) : (
              <Input
                {...common}
                type={field.type}
                autoComplete={
                  field.type === "password" ? (field.name === "currentPassword" ? "current-password" : "new-password") : "off"
                }
                {...(field.type === "password" && {
                  readOnly: !unlocked.has(field.name),
                  onFocus: () => setUnlocked((u) => (u.has(field.name) ? u : new Set(u).add(field.name))),
                })}
              />
            )}
            {field.help && !error && <FieldDescription>{field.help}</FieldDescription>}
            {field.type === "markdown" && !error && (
              <div data-slot="field-description" className="text-sm leading-normal text-muted-foreground">
                <p>Formato del texto:</p>
                <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  {markdownHints.map(([syntax, result]) => (
                    <Fragment key={syntax}>
                      <dt>
                        <code>{syntax}</code>
                      </dt>
                      <dd>{result}</dd>
                    </Fragment>
                  ))}
                </dl>
                <p className="mt-1">Dejá una línea en blanco para separar párrafos.</p>
              </div>
            )}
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
    onChange: (e: React.FormEvent<HTMLFormElement>) => {
      revalidate(fieldName((e.target as unknown as HTMLInputElement).name) || undefined);
    },
    // Salir de un campo obligatorio sin completarlo también lo marca.
    onBlur: (e: React.FocusEvent<HTMLFormElement>) => {
      const name = fieldName((e.target as unknown as HTMLInputElement).name);
      if (name && fields.some((f) => f.name === name && f.required)) revalidate(name);
    },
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

type YearProps = {
  id?: string;
  name: string;
  value: string;
  placeholder: string;
  label?: string;
  invalid: boolean;
  onCommit: (name: string) => void;
  className?: string;
};

/** Año con combobox: se escribe para filtrar ("201" → 2010…2019) y solo se aceptan años de la lista. */
function YearCombobox({ id, name, value, placeholder, label, invalid, onCommit, className }: YearProps) {
  const [selected, setSelected] = useState<string | null>(value || null);
  const [text, setText] = useState(value);
  const choose = (year: string | null) => {
    setSelected(year);
    setText(year ?? "");
    onCommit(name);
  };
  // Al salir: texto borrado = sin año; un texto que no es de la lista vuelve al año elegido.
  const onBlur = () => {
    if (text.trim() === "") {
      // Si ya estaba vacío igual se valida, para marcar "Obligatorio" al salir.
      if (selected !== null) choose(null);
      else onCommit(name);
    } else if (text !== selected) setText(selected ?? "");
  };
  return (
    <Combobox
      items={yearOptions(value)}
      name={name}
      value={selected}
      onValueChange={(year: string | null) => choose(year)}
      inputValue={text}
      onInputValueChange={setText}
      autoHighlight
    >
      <ComboboxInput
        id={id}
        placeholder={placeholder}
        aria-label={label}
        aria-invalid={invalid || undefined}
        inputMode="numeric"
        onBlur={onBlur}
        className={className}
      />
      <ComboboxContent>
        <ComboboxEmpty>Ningún año coincide.</ComboboxEmpty>
        <ComboboxList>
          {(year: string) => (
            <ComboboxItem key={year} value={year}>
              {year}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

/** Período con dos años; "Hasta" vacío = un solo año. El formulario los une al leer los datos. */
function YearRange({ id, name, value, invalid, onCommit }: Omit<YearProps, "placeholder" | "label">) {
  const { from, to } = splitPeriod(value);
  return (
    <div className="flex items-center gap-2">
      <YearCombobox id={id} name={`${name}__from`} value={from} placeholder="Desde" label="Desde" invalid={invalid} onCommit={onCommit} className="sm:max-w-40" />
      <span className="text-muted-foreground" aria-hidden>
        –
      </span>
      <YearCombobox name={`${name}__to`} value={to} placeholder="Hasta (opcional)" label="Hasta" invalid={invalid} onCommit={onCommit} className="sm:max-w-40" />
    </div>
  );
}
