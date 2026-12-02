<script setup lang="ts">
import { Link } from "@inertiajs/vue3";
import { computed, reactive, ref } from "vue";
import TextBox from "../Components/TextBox.vue";
import AppLayout from "../Layouts/AppLayout.vue";

interface RegistroForm {
    nombre: string;
    apellidos: string;
    ocupacion: string;
    email: string;
    telefono: string;
    descripcion: string;
}

const form = reactive<RegistroForm>({
    nombre: "",
    apellidos: "",
    ocupacion: "",
    email: "",
    telefono: "",
    descripcion: "",
});

const errors = reactive<Partial<Record<keyof RegistroForm, string>>>({});
const submitted = ref(false);

const previewName = computed(() => {
    const fullName = `${form.nombre} ${form.apellidos}`.trim();
    return fullName || "Tu nombre";
});

const previewOccupation = computed(() => {
    return form.ocupacion.trim() || "Tu oficio · Tu ciudad";
});

const validate = (): boolean => {
    errors.nombre = form.nombre.trim() ? undefined : "Ingresa tu nombre.";
    errors.apellidos = form.apellidos.trim()
        ? undefined
        : "Ingresa tus apellidos.";
    errors.ocupacion = form.ocupacion.trim()
        ? undefined
        : "Ingresa tu ocupación.";

    if (!form.email.trim()) {
        errors.email = "Ingresa tu correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        errors.email = "Ingresa un correo electrónico válido.";
    } else {
        errors.email = undefined;
    }

    errors.telefono = form.telefono.trim()
        ? undefined
        : "Ingresa tu número de WhatsApp.";
    errors.descripcion = form.descripcion.trim()
        ? undefined
        : "Describe brevemente tu trabajo.";

    return !Object.values(errors).some(Boolean);
};

const handleSubmit = (): void => {
    submitted.value = false;
    if (!validate()) {
        return;
    }
    submitted.value = true;
};
</script>

<template>
    <AppLayout current-path="/experto">
        <section
            aria-labelledby="registro-title"
            class="relative overflow-hidden bg-white py-10 sm:py-14 lg:py-16"
        >
            <div class="relative mx-auto max-w-6xl px-6">
                <header class="mb-8 sm:mb-10">
                    <h1
                        id="registro-title"
                        class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl lg:text-[34px]"
                    >
                        Crea tu perfil como experto en zeivor
                    </h1>
                    <p class="mt-2 text-base text-neutral-800 sm:text-lg">
                        <Link
                            href="/login"
                            class="decoration-neutral-700 transition-colors hover:text-[#E85C63]"
                        >
                            ¿Ya tienes cuenta?
                            <span class="underline">Inicia Sesión</span>
                        </Link>
                    </p>
                </header>

                <form novalidate @submit.prevent="handleSubmit">
                    <div
                        class="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12"
                    >
                        <!-- Columna izquierda: Campos del formulario -->
                        <div class="space-y-5 lg:col-span-7">
                            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <TextBox
                                    v-model="form.nombre"
                                    name="nombre"
                                    label="Nombre:"
                                    :error="errors.nombre"
                                    required
                                />

                                <TextBox
                                    v-model="form.apellidos"
                                    name="apellidos"
                                    label="Apellidos:"
                                    :error="errors.apellidos"
                                    required
                                />
                            </div>

                            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <TextBox
                                    v-model="form.ocupacion"
                                    name="ocupacion"
                                    label="Ocupación (Profesión/oficio):"
                                    :error="errors.ocupacion"
                                    required
                                />

                                <TextBox
                                    v-model="form.email"
                                    name="email"
                                    type="email"
                                    label="Correo electrónico:"
                                    :error="errors.email"
                                    required
                                />
                            </div>

                            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <TextBox
                                    v-model="form.telefono"
                                    name="telefono"
                                    type="tel"
                                    label="Número (WhatsApp):"
                                    :error="errors.telefono"
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    for="registro-descripcion"
                                    class="mb-1.5 block text-sm font-medium text-neutral-800"
                                >
                                    Descripción:
                                </label>
                                <textarea
                                    id="registro-descripcion"
                                    v-model="form.descripcion"
                                    name="descripcion"
                                    rows="5"
                                    placeholder="Explica tu trabajo:"
                                    :aria-invalid="Boolean(errors.descripcion)"
                                    :class="[
                                        'block w-full resize-none rounded-lg border bg-white px-4 py-3 text-sm text-neutral-900 placeholder:text-center placeholder:text-neutral-400 transition focus:outline-none focus:ring-2',
                                        errors.descripcion
                                            ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                            : 'border-neutral-300 focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                                    ]"
                                />
                                <p
                                    v-if="errors.descripcion"
                                    role="alert"
                                    class="mt-1.5 text-xs font-medium text-[#ff5a6e]"
                                >
                                    {{ errors.descripcion }}
                                </p>
                            </div>
                        </div>

                        <!-- Columna derecha: Tarjeta de vista previa del perfil -->
                        <aside
                            aria-label="Vista previa del perfil"
                            class="lg:col-span-5"
                        >
                            <div
                                class="rounded-2xl border border-neutral-100 bg-white/95 p-6 shadow-sm"
                            >
                                <!-- Cabecera del perfil -->
                                <div class="flex items-center gap-4">
                                    <div
                                        class="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#e8eef3] text-[#8fa3b8]"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            class="h-10 w-10 fill-current"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z"
                                            />
                                        </svg>
                                    </div>

                                    <div class="min-w-0">
                                        <p
                                            class="truncate text-base font-bold text-neutral-800"
                                        >
                                            {{ previewName }}
                                        </p>
                                        <p
                                            class="truncate text-xs text-neutral-500"
                                        >
                                            {{ previewOccupation }}
                                        </p>
                                        <div
                                            class="mt-1.5 flex items-center gap-1 text-[#FD485D]"
                                            aria-label="5 de 5 estrellas"
                                        >
                                            <svg
                                                v-for="star in 5"
                                                :key="star"
                                                class="h-3.5 w-3.5 fill-current"
                                                viewBox="0 0 20 20"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 0 0 .95.69h4.158c.969 0 1.371 1.24.588 1.81l-3.364 2.444a1 1 0 0 0-.364 1.118l1.287 3.955c.3.921-.755 1.688-1.54 1.118l-3.364-2.444a1 1 0 0 0-1.176 0l-3.364 2.444c-.784.57-1.838-.197-1.539-1.118l1.287-3.955a1 1 0 0 0-.364-1.118L2.067 9.382c-.783-.57-.38-1.81.588-1.81h4.158a1 1 0 0 0 .95-.69l1.286-3.955z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    class="mt-6 flex items-center justify-between gap-4"
                                >
                                    <div class="flex-1 space-y-3">
                                        <div class="flex items-center gap-2.5">
                                            <svg
                                                class="h-4 w-4 shrink-0 text-[#8fa3b8]"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"
                                                />
                                            </svg>
                                            <span
                                                class="h-2.5 w-32 rounded-full bg-[#dce4ec]"
                                            />
                                        </div>

                                        <div class="flex items-center gap-2.5">
                                            <svg
                                                class="h-4 w-4 shrink-0 text-[#8fa3b8]"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2"
                                                aria-hidden="true"
                                            >
                                                <rect
                                                    x="3"
                                                    y="4"
                                                    width="18"
                                                    height="18"
                                                    rx="2"
                                                />
                                                <path
                                                    d="M16 2v4M8 2v4M3 10h18"
                                                />
                                            </svg>
                                            <span
                                                class="h-2.5 w-40 rounded-full bg-[#dce4ec]"
                                            />
                                        </div>

                                        <div class="flex items-center gap-2.5">
                                            <svg
                                                class="h-4 w-4 shrink-0 text-[#8fa3b8]"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"
                                                />
                                            </svg>
                                            <div
                                                class="flex items-center gap-2"
                                            >
                                                <span
                                                    class="h-2.5 w-10 rounded-full bg-[#dce4ec]"
                                                />
                                                <span
                                                    class="h-2.5 w-24 rounded-full bg-[#dce4ec]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Mini mapa decorativo -->
                                    <div
                                        class="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#e2e7ec]"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            viewBox="0 0 100 100"
                                            class="h-full w-full"
                                        >
                                            <rect
                                                width="100"
                                                height="100"
                                                fill="#e3e7eb"
                                            />
                                            <polygon
                                                points="52,0 100,0 100,32 68,26"
                                                fill="#7ce0c3"
                                            />
                                            <polygon
                                                points="68,62 100,56 100,90 74,84"
                                                fill="#7ce0c3"
                                            />
                                            <path
                                                d="M0 30 L100 12 M18 0 L42 100 M62 0 L48 100 M0 74 L100 58"
                                                stroke="#ffffff"
                                                stroke-width="4"
                                            />
                                        </svg>
                                    </div>
                                </div>

                                <hr class="my-5 border-neutral-100" />

                                <!-- Descripción en tarjeta -->
                                <p
                                    v-if="form.descripcion.trim()"
                                    class="text-sm leading-relaxed text-neutral-600"
                                >
                                    {{ form.descripcion }}
                                </p>
                                <div v-else class="space-y-2.5">
                                    <div class="flex gap-2">
                                        <span
                                            class="h-2.5 w-20 rounded-full bg-[#dce4ec]"
                                        />
                                        <span
                                            class="h-2.5 w-8 rounded-full bg-[#dce4ec]"
                                        />
                                    </div>
                                    <div class="flex gap-2">
                                        <span
                                            class="h-2.5 w-28 rounded-full bg-[#dce4ec]"
                                        />
                                        <span
                                            class="h-2.5 w-6 rounded-full bg-[#dce4ec]"
                                        />
                                    </div>
                                    <div class="flex gap-2">
                                        <span
                                            class="h-2.5 w-16 rounded-full bg-[#dce4ec]"
                                        />
                                        <span
                                            class="h-2.5 w-6 rounded-full bg-[#dce4ec]"
                                        />
                                    </div>
                                    <div class="flex gap-2">
                                        <span
                                            class="h-2.5 w-24 rounded-full bg-[#dce4ec]"
                                        />
                                        <span
                                            class="h-2.5 w-6 rounded-full bg-[#dce4ec]"
                                        />
                                    </div>
                                    <div class="flex gap-2">
                                        <span
                                            class="h-2.5 w-36 rounded-full bg-[#dce4ec]"
                                        />
                                        <span
                                            class="h-2.5 w-8 rounded-full bg-[#dce4ec]"
                                        />
                                    </div>
                                    <div class="flex gap-2">
                                        <span
                                            class="h-2.5 w-24 rounded-full bg-[#dce4ec]"
                                        />
                                        <span
                                            class="h-2.5 w-6 rounded-full bg-[#dce4ec]"
                                        />
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>

                    <!-- Aviso legal y botón de registro -->
                    <div class="mt-10 flex flex-col items-center text-center">
                        <p
                            class="max-w-3xl text-xs text-neutral-700 sm:text-sm"
                        >
                            Al registrarte, confirmas que estás de acuerdo con
                            nuestros
                            <Link
                                href="/terminos-y-condiciones"
                                class="underline underline-offset-2 transition-colors hover:text-[#E85C63]"
                            >
                                términos y condiciones
                            </Link>
                            y que entiendes nuestra
                            <Link
                                href="/aviso-de-privacidad"
                                class="underline underline-offset-2 transition-colors hover:text-[#E85C63]"
                            >
                                política de privacidad.
                            </Link>
                        </p>

                        <p
                            v-if="submitted"
                            role="status"
                            class="mt-4 text-sm font-medium text-emerald-600"
                        >
                            Tu perfil de experto ha sido registrado
                            correctamente.
                        </p>

                        <button
                            type="submit"
                            class="mt-5 w-full max-w-xs rounded-xl bg-[#ff5a6e] px-10 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#f0475c] focus:outline-none focus:ring-2 focus:ring-[#ff5a6e] focus:ring-offset-2"
                        >
                            Registrarse
                        </button>
                    </div>
                </form>
            </div>
        </section>
    </AppLayout>
</template>
