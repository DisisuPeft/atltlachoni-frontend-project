// Las descripciones de actividad se redactan con secciones etiquetadas en
// texto plano ("Objetivo de aprendizaje:", "Instrucciones:", ...). Este
// parser las separa para mostrarlas con su propio encabezado en vez de un
// bloque de texto corrido. Lo usan tanto la vista del alumno como la vista
// previa en el formulario de crear/editar actividad.

const SECCIONES_DESCRIPCION = [
  "Objetivo de aprendizaje",
  "Caso de estudio",
  "Instrucciones",
  "Evidencia de aprendizaje",
  "Formato sugerido",
];

export interface SeccionDescripcion {
  label: string | null;
  texto: string;
}

export function parseDescripcion(raw: string): SeccionDescripcion[] {
  const pattern = new RegExp(`(${SECCIONES_DESCRIPCION.join("|")}):\\s*`, "g");
  const secciones: SeccionDescripcion[] = [];
  let lastIndex = 0;
  let labelActual: string | null = null;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(raw))) {
    const texto = raw.slice(lastIndex, match.index).trim();
    if (texto) secciones.push({ label: labelActual, texto });
    labelActual = match[1];
    lastIndex = pattern.lastIndex;
  }
  const texto = raw.slice(lastIndex).trim();
  if (texto) secciones.push({ label: labelActual, texto });
  return secciones;
}

// "Instrucciones: Lee el caso. 1. Primer paso. 2. Segundo paso." → separa el
// texto introductorio (si lo hay) de la lista numerada.
export function splitPasos(texto: string): { intro: string; pasos: string[] } {
  const regex = /\d+\.\s+/g;
  const inicios: number[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(texto))) inicios.push(match.index);

  if (inicios.length === 0) return { intro: texto, pasos: [] };

  const intro = texto.slice(0, inicios[0]).trim();
  const pasos = inicios
    .map((inicio, i) => {
      const fin = i + 1 < inicios.length ? inicios[i + 1] : texto.length;
      return texto.slice(inicio, fin).replace(/^\d+\.\s+/, "").trim();
    })
    .filter(Boolean);
  return { intro, pasos };
}

export function DescripcionActividad({ descripcion }: { descripcion: string }) {
  const secciones = parseDescripcion(descripcion);

  return (
    <div className="space-y-2.5 bg-gray-50 border border-gray-100 rounded-lg p-3">
      {secciones.map((seccion, i) => {
        if (!seccion.label) {
          return (
            <p key={i} className="text-xs text-gray-400">
              {seccion.texto}
            </p>
          );
        }

        if (seccion.label === "Instrucciones") {
          const { intro, pasos } = splitPasos(seccion.texto);
          return (
            <div key={i}>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                {seccion.label}
              </p>
              {intro && (
                <p className="text-sm text-gray-600 mb-1.5">{intro}</p>
              )}
              {pasos.length > 0 ? (
                <ol className="list-decimal list-outside pl-4 space-y-1 text-sm text-gray-600">
                  {pasos.map((paso, j) => (
                    <li key={j}>{paso}</li>
                  ))}
                </ol>
              ) : null}
            </div>
          );
        }

        return (
          <div key={i}>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              {seccion.label}
            </p>
            <p className="text-sm text-gray-600">{seccion.texto}</p>
          </div>
        );
      })}
    </div>
  );
}
