'use client';

import { useRef, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Signature, { type SignatureRef } from '@uiw/react-signature';
import { z } from 'zod';

const formularioCampos = {
  empresa: {
    name: 'empresa',
    label: 'Empresa',
    type: 'select',
    placeholder: 'Seleccione una opción',
    options: ['Dromos Pavimentos S.A.S', 'Otra'],
    required: true,
  },
  cedula: {
    name: 'cedula',
    label: 'Cédula',
    type: 'text',
    placeholder: 'Ingrese cédula',
    pattern: '^[0-9]+$',
    minLength: 5,
    maxLength: 15,
    required: true,
  },
  nombresApellidos: {
    name: 'nombresApellidos',
    label: 'Nombres y apellidos',
    type: 'text',
    placeholder: 'Ingrese nombres y apellidos',
    pattern: '^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$',
    required: true,
  },
  cargo: {
    name: 'cargo',
    label: 'Cargo',
    type: 'text',
    placeholder: 'Ingrese cargo',
    pattern: '^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$',
    required: true,
  },
  horaIngreso: {
    name: 'horaIngreso',
    label: 'Hora de ingreso',
    type: 'time',
    required: true,
  },
  horaSalida: {
    name: 'horaSalida',
    label: 'Hora de salida',
    type: 'time',
    required: true,
  },
  actividad: {
    name: 'actividad',
    label: 'Actividad a realizar',
    type: 'textarea',
    placeholder: 'Describa la actividad',
    required: true,
  },
  firma: {
    name: 'firma',
    label: 'Firma',
    type: 'signature',
    required: true,
  },
};

const esquemaRegistro = z
  .object({
    empresa: z.string().min(1, 'Seleccione una opción').refine((valor) => valor !== '', 'Empresa obligatoria'),
    cedula: z
      .string()
      .min(5, 'La cédula debe tener al menos 5 dígitos')
      .max(15, 'La cédula debe tener máximo 15 dígitos')
      .regex(/^[0-9]+$/, 'La cédula debe contener solo números'),
    nombresApellidos: z
      .string()
      .min(1, 'Ingrese nombres y apellidos')
      .regex(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/u, 'Solo se permiten letras, espacios y tildes'),
    cargo: z
      .string()
      .min(1, 'Ingrese el cargo')
      .regex(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+$/u, 'Solo se permiten letras, espacios y tildes'),
    horaIngreso: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Ingrese una hora de ingreso válida'),
    horaSalida: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Ingrese una hora de salida válida'),
    actividad: z
      .string()
      .min(1, 'Ingrese la actividad')
      .trim()
      .refine((valor) => valor.length > 0, 'La actividad no puede quedar en blanco')
      .regex(/^[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ .,()\-]+$/u, 'Texto de actividad con formato no válido'),
    firma: z.string().min(1, 'Debe capturar la firma antes de enviar'),
  })
  .superRefine(({ horaIngreso, horaSalida }, contexto) => {
    if (horaIngreso && horaSalida && horaSalida <= horaIngreso) {
      contexto.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['horaSalida'],
        message: 'La hora de salida debe ser posterior a la hora de ingreso',
      });
    }
  });

type FormularioRegistro = z.infer<typeof esquemaRegistro>;

export default function Home() {
  const firmaRef = useRef<SignatureRef | null>(null);
  const [mostrarCapturaFirma, setMostrarCapturaFirma] = useState(false);
  const [firmaRegistrada, setFirmaRegistrada] = useState(false);

  const { register, handleSubmit, setValue, formState, reset } = useForm<FormularioRegistro>({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: {
      empresa: '',
      cedula: '',
      nombresApellidos: '',
      cargo: '',
      horaIngreso: '',
      horaSalida: '',
      actividad: '',
      firma: '',
    },  
  });

  const { errors } = formState;
  const manejarEnvioFormulario = (evento: FormEvent<HTMLFormElement>) => {
    void handleSubmit(enviarFormulario)(evento);
  };

  const normalizarCedula = (valor: string) => valor.replace(/[^0-9]/g, '');
  const normalizarTexto = (valor: string) => valor.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]+/gu, '');

  const actualizarFirma = () => {
    const svgHtml = firmaRef.current?.svg?.outerHTML ?? '';
    setValue('firma', svgHtml, { shouldValidate: true });
    setFirmaRegistrada(!!svgHtml);
  };

  const limpiarFirma = () => {
    firmaRef.current?.clear();
    setValue('firma', '', { shouldValidate: true });
    setFirmaRegistrada(false);
  };

  const enviarFormulario = async (datos: FormularioRegistro) => {
    console.log('Registro de acceso y actividades al datacenter:', datos);

    try {
      const respuesta = await fetch('/api/respuesta', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(datos),
      });

      if (!respuesta.ok) {
        const mensajeError = await respuesta.text();
        throw new Error(mensajeError || 'No se pudo guardar respuesta.json');
      }

      alert('Formulario enviado. La respuesta quedó en respuesta.json y en la consola.');
      reset();
      limpiarFirma();
      setMostrarCapturaFirma(false);
    } catch (error) {
      console.error('Error al guardar respuesta.json:', error);
      alert('No se pudo guardar respuesta.json. Revisa la consola.');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase text-zinc-500">DROMOS</p>
              <p className="text-sm uppercase text-zinc-500">GESTIÓN DE TECNOLOGÍA</p>
              <h1 className="mt-3 text-3xl font-semibold text-zinc-900">REGISTRO DE ACCESO Y ACTIVIDADES AL DATACENTER</h1>
            </div>
            <div className="grid gap-2 text-sm text-zinc-600">
              <p>Código: <span className="font-medium text-zinc-900">GTE-F014</span></p>
              <p>Fecha: <span className="font-medium text-zinc-900">2025-07-23</span></p>
              <p>Versión: <span className="font-medium text-zinc-900">01</span></p>
            </div>
          </div>
        </header>

        <form onSubmit={manejarEnvioFormulario} className="space-y-6">
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="space-y-3 border-b border-zinc-200 pb-4">
              <h2 className="text-2xl font-semibold text-zinc-900">1. INFORMACIÓN GENERAL</h2>
              <p className="text-sm text-zinc-600">Registre los datos principales de la persona que ingresa al datacenter.</p>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Empresa</span>
                <select className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500" {...register('empresa')}>
                  <option value="">Seleccione una opción</option>
                  {formularioCampos.empresa.options.map((empresa) => (
                    <option key={empresa} value={empresa}>{empresa}</option>
                  ))}
                </select>
                {errors.empresa && <span className="text-sm text-rose-600">{errors.empresa.message}</span>}
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Cédula</span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Ingrese cédula"
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500"
                  {...register('cedula')}
                  onInput={(evento) => {
                    const valor = normalizarCedula(evento.currentTarget.value);
                    evento.currentTarget.value = valor;
                    setValue('cedula', valor, { shouldValidate: true });
                  }}
                />
                {errors.cedula && <span className="text-sm text-rose-600">{errors.cedula.message}</span>}
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Nombres y apellidos</span>
                <input
                  type="text"
                  placeholder="Ingrese nombres y apellidos"
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500"
                  {...register('nombresApellidos')}
                  onInput={(evento) => {
                    const valor = normalizarTexto(evento.currentTarget.value);
                    evento.currentTarget.value = valor;
                    setValue('nombresApellidos', valor, { shouldValidate: true });
                  }}
                />
                {errors.nombresApellidos && <span className="text-sm text-rose-600">{errors.nombresApellidos.message}</span>}
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Cargo</span>
                <input
                  type="text"
                  placeholder="Ingrese cargo"
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500"
                  {...register('cargo')}
                  onInput={(evento) => {
                    const valor = normalizarTexto(evento.currentTarget.value);
                    evento.currentTarget.value = valor;
                    setValue('cargo', valor, { shouldValidate: true });
                  }}
                />
                {errors.cargo && <span className="text-sm text-rose-600">{errors.cargo.message}</span>}
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="space-y-3 border-b border-zinc-200 pb-4">
              <h2 className="text-2xl font-semibold text-zinc-900">2. HORARIO DE ACCESO</h2>
              <p className="text-sm text-zinc-600">Registre la hora de ingreso y salida del datacenter.</p>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Hora de ingreso</span>
                <input
                  type="time"
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500"
                  {...register('horaIngreso')}
                />
                {errors.horaIngreso && <span className="text-sm text-rose-600">{errors.horaIngreso.message}</span>}
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Hora de salida</span>
                <input
                  type="time"
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500"
                  {...register('horaSalida')}
                />
                {errors.horaSalida && <span className="text-sm text-rose-600">{errors.horaSalida.message}</span>}
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="space-y-3 border-b border-zinc-200 pb-4">
              <h2 className="text-2xl font-semibold text-zinc-900">3. ACTIVIDAD Y FIRMA</h2>
              <p className="text-sm text-zinc-600">Registre la actividad realizada y capture la firma de la persona responsable.</p>
            </div>

            <div className="mt-6 grid gap-4">
              <label className="space-y-2">
                <span className="text-sm font-medium text-zinc-700">Actividad a realizar</span>
                <textarea
                  rows={4}
                  placeholder="Describa la actividad"
                  className="w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-zinc-500"
                  {...register('actividad')}
                />
                {errors.actividad && <span className="text-sm text-rose-600">{errors.actividad.message}</span>}
              </label>

              <div className="space-y-4 rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-700">Firma</p>
                    <p className="text-sm text-zinc-500">Presione Firmar para capturar la firma.</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setMostrarCapturaFirma(true)}
                      className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800"
                    >
                      Firmar
                    </button>
                    <button
                      type="button"
                      onClick={limpiarFirma}
                      className="rounded-2xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:border-zinc-400"
                    >
                      Limpiar firma
                    </button>
                  </div>
                </div>

                {mostrarCapturaFirma ? (
                  <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-4">
                    <Signature
                      ref={firmaRef}
                      width={700}
                      height={220}
                      className="w-full rounded-3xl border border-zinc-300 bg-white"
                      onPointer={() => {
                        actualizarFirma();
                      }}
                    />
                    <p className="mt-2 text-sm text-zinc-500">Use el área para firmar. Puede limpiar y repetir la firma tantas veces como necesite.</p>
                  </div>
                ) : (
                  <div className="rounded-3xl border border-dashed border-zinc-300 bg-white px-4 py-10 text-center text-sm text-zinc-500">
                    Presione el botón Firmar para activar el área de captura.
                  </div>
                )}

                {errors.firma && <span className="text-sm text-rose-600">{errors.firma.message}</span>}
                {firmaRegistrada && !errors.firma && (
                  <span className="text-sm text-emerald-700">Firma capturada correctamente.</span>
                )}
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-zinc-500">Revisa los campos requeridos antes de enviar.</p>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-2xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Enviar registro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
