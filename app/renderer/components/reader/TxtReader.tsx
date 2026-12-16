import { useMemo } from "react";
import PagedReader from "./PagedReader";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Leitor de TXT: o texto puro vira parágrafos (escapados, sem HTML) e segue
 * no PagedReader — herda as colunas CSS e a virada de folha em 3D.
 */
export default function TxtReader({
  data,
  title,
  initialProgress,
  onProgress,
}: {
  data: string;
  title: string;
  initialProgress: number;
  onProgress: (percent: number) => void;
}) {
  const html = useMemo(
    () =>
      data
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .split(/\n{2,}/)
        .map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br />")}</p>`)
        .join(""),
    [data]
  );

  return (
    <PagedReader
      title={title}
      html={html}
      initialProgress={initialProgress}
      onProgress={onProgress}
    />
  );
}
