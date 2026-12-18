import { cn } from "@/lib/utils";
import {
  LOGO_FULL_VIEWBOX,
  LOGO_LETTERS_PATH,
  LOGO_MARK_VIEWBOX,
  LOGO_STARS_PATH,
  LOGO_TAGLINE_PATH,
} from "./logo-paths";

type Props = {
  /** Incluye "Sociedad Amigos de la Astronomía Dolores / Fundada el 24 de Marzo de 1987". */
  withTagline?: boolean;
  className?: string;
  title?: string;
};

// Logo de la SAAD. Las letras toman el color del texto (currentColor) y las estrellas
// usan --logo-star, que cambia con el modo de color para mantener el contraste.
export function SaadLogo({ withTagline = false, className, title = "SAAD" }: Props) {
  return (
    <svg
      viewBox={withTagline ? LOGO_FULL_VIEWBOX : LOGO_MARK_VIEWBOX}
      role="img"
      aria-label={title}
      className={cn("h-auto w-auto", className)}
    >
      <path fill="currentColor" fillRule="evenodd" d={LOGO_LETTERS_PATH} />
      {withTagline && <path fill="currentColor" fillRule="evenodd" d={LOGO_TAGLINE_PATH} />}
      <path fill="var(--logo-star)" d={LOGO_STARS_PATH} />
    </svg>
  );
}
