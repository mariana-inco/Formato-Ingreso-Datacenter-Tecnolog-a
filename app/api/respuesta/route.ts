import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const runtime = 'nodejs';

const rutaRespuesta = join(process.cwd(), 'respuesta.json');

export async function POST(request: Request) {
  let datos: unknown;

  try {
    datos = await request.json();
  } catch {
    return Response.json(
      { message: 'El cuerpo de la petición debe ser JSON válido.' },
      { status: 400 },
    );
  }

  if (typeof datos !== 'object' || datos === null) {
    return Response.json(
      { message: 'La respuesta debe ser un objeto JSON.' },
      { status: 400 },
    );
  }

  try {
    await writeFile(rutaRespuesta, `${JSON.stringify(datos, null, 2)}\n`, 'utf8');

    return Response.json({
      ok: true,
      archivo: 'respuesta.json',
    });
  } catch (error) {
    console.error('No se pudo escribir respuesta.json:', error);

    return Response.json(
      { message: 'No se pudo guardar respuesta.json.' },
      { status: 500 },
    );
  }
}
