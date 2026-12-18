import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

// Texto con formato cargado desde el panel. react-markdown no interpreta HTML, así que no puede inyectar código.
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("markdown", className)}>
      <ReactMarkdown
        components={{
          // Los enlaces externos se abren en otra pestaña.
          a: ({ href, children }) => {
            const external = !!href && /^https?:\/\//.test(href);
            return (
              <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
                {children}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
