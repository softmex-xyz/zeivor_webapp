<script setup lang="ts">
import { reactive, ref } from "vue";
import AppLayout from "../Layouts/AppLayout.vue";

interface DireccionForm {
    calle: string;
    colonia: string;
    ciudad: string;
    municipio: string;
    estado: string;
}

const form = reactive<DireccionForm>({
    calle: "",
    colonia: "",
    ciudad: "",
    municipio: "",
    estado: "",
});

const errors = reactive<Partial<Record<keyof DireccionForm, string>>>({});

// Imágenes de trabajos (máximo 10)
const imagenes = ref<File[]>([]);
const imagenesPreview = ref<string[]>([]);
const imagenesDragOver = ref(false);

// Identificación
const identificacion = ref<File | null>(null);
const identificacionNombre = ref<string>("");
const identificacionDragOver = ref(false);

// Carta
const carta = ref<File | null>(null);
const cartaNombre = ref<string>("");
const cartaDragOver = ref(false);

const submitted = ref(false);

// --- Handlers de Imágenes de trabajo ---
const handleImagenesChange = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (!input.files) return;
    agregarImagenes(Array.from(input.files));
};

const agregarImagenes = (files: File[]) => {
    const restante = 10 - imagenes.value.length;
    const nuevos = files
        .filter((f) => f.type.startsWith("image/"))
        .slice(0, restante);
    nuevos.forEach((file) => {
        imagenes.value.push(file);
        const reader = new FileReader();
        reader.onload = (e) => {
            if (e.target?.result) {
                imagenesPreview.value.push(e.target.result as string);
            }
        };
        reader.readAsDataURL(file);
    });
};

const eliminarImagen = (index: number) => {
    imagenes.value.splice(index, 1);
    imagenesPreview.value.splice(index, 1);
};

const onImagenesDrop = (e: DragEvent) => {
    imagenesDragOver.value = false;
    if (e.dataTransfer?.files) {
        agregarImagenes(Array.from(e.dataTransfer.files));
    }
};

// --- Handlers de Identificación ---
const handleIdentificacionChange = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (input.files?.[0]) {
        identificacion.value = input.files[0];
        identificacionNombre.value = input.files[0].name;
    }
};

const onIdentificacionDrop = (e: DragEvent) => {
    identificacionDragOver.value = false;
    const file = e.dataTransfer?.files?.[0];
    if (file) {
        identificacion.value = file;
        identificacionNombre.value = file.name;
    }
};

// --- Handlers de Carta ---
const handleCartaChange = (e: Event) => {
    const input = e.target as HTMLInputElement;
    if (input.files?.[0]) {
        carta.value = input.files[0];
        cartaNombre.value = input.files[0].name;
    }
};

const onCartaDrop = (e: DragEvent) => {
    cartaDragOver.value = false;
    const file = e.dataTransfer?.files?.[0];
    if (file) {
        carta.value = file;
        cartaNombre.value = file.name;
    }
};

// --- Validación y envío ---
const validate = (): boolean => {
    errors.calle = form.calle.trim() ? undefined : "Ingresa tu calle y número.";
    errors.colonia = form.colonia.trim() ? undefined : "Ingresa tu colonia.";
    errors.ciudad = form.ciudad.trim() ? undefined : "Ingresa tu ciudad.";
    errors.municipio = form.municipio.trim()
        ? undefined
        : "Ingresa tu municipio.";
    errors.estado = form.estado.trim() ? undefined : "Ingresa tu estado.";
    return !Object.values(errors).some(Boolean);
};

const handleSubmit = () => {
    submitted.value = false;
    if (!validate()) return;
    submitted.value = true;
};
</script>

<template>
    <AppLayout current-path="/experto">
        <section
            aria-labelledby="terminar-perfil-title"
            class="relative min-h-screen overflow-hidden bg-white"
        >
            <!-- Contenido -->
            <div class="relative mx-auto max-w-4xl px-6 py-12 sm:py-16">
                <form
                    novalidate
                    @submit.prevent="handleSubmit"
                    class="space-y-10"
                >
                    <!-- ── Sección Dirección ── -->
                    <fieldset class="space-y-5">
                        <legend class="sr-only">Dirección</legend>

                        <!-- Fila 1: Calle, Colonia, Ciudad -->
                        <div class="grid grid-cols-1 gap-5 sm:grid-cols-3">
                            <div>
                                <label
                                    for="calle"
                                    class="mb-1.5 block text-sm font-medium text-neutral-800"
                                >
                                    Calle y número:
                                </label>
                                <input
                                    id="calle"
                                    v-model="form.calle"
                                    type="text"
                                    name="calle"
                                    autocomplete="street-address"
                                    :aria-invalid="Boolean(errors.calle)"
                                    :class="[
                                        'block w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-2',
                                        errors.calle
                                            ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                            : 'border-neutral-300 focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                                    ]"
                                />
                                <p
                                    v-if="errors.calle"
                                    role="alert"
                                    class="mt-1 text-xs font-medium text-[#ff5a6e]"
                                >
                                    {{ errors.calle }}
                                </p>
                            </div>

                            <div>
                                <label
                                    for="colonia"
                                    class="mb-1.5 block text-sm font-medium text-neutral-800"
                                >
                                    Colonia:
                                </label>
                                <input
                                    id="colonia"
                                    v-model="form.colonia"
                                    type="text"
                                    name="colonia"
                                    :aria-invalid="Boolean(errors.colonia)"
                                    :class="[
                                        'block w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-2',
                                        errors.colonia
                                            ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                            : 'border-neutral-300 focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                                    ]"
                                />
                                <p
                                    v-if="errors.colonia"
                                    role="alert"
                                    class="mt-1 text-xs font-medium text-[#ff5a6e]"
                                >
                                    {{ errors.colonia }}
                                </p>
                            </div>

                            <div>
                                <label
                                    for="ciudad"
                                    class="mb-1.5 block text-sm font-medium text-neutral-800"
                                >
                                    Ciudad
                                </label>
                                <input
                                    id="ciudad"
                                    v-model="form.ciudad"
                                    type="text"
                                    name="ciudad"
                                    autocomplete="address-level2"
                                    :aria-invalid="Boolean(errors.ciudad)"
                                    :class="[
                                        'block w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-2',
                                        errors.ciudad
                                            ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                            : 'border-neutral-300 focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                                    ]"
                                />
                                <p
                                    v-if="errors.ciudad"
                                    role="alert"
                                    class="mt-1 text-xs font-medium text-[#ff5a6e]"
                                >
                                    {{ errors.ciudad }}
                                </p>
                            </div>
                        </div>

                        <!-- Fila 2: Municipio, Estado -->
                        <div class="grid grid-cols-1 gap-5 sm:grid-cols-3">
                            <div>
                                <label
                                    for="municipio"
                                    class="mb-1.5 block text-sm font-medium text-neutral-800"
                                >
                                    Municipio
                                </label>
                                <input
                                    id="municipio"
                                    v-model="form.municipio"
                                    type="text"
                                    name="municipio"
                                    :aria-invalid="Boolean(errors.municipio)"
                                    :class="[
                                        'block w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-2',
                                        errors.municipio
                                            ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                            : 'border-neutral-300 focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                                    ]"
                                />
                                <p
                                    v-if="errors.municipio"
                                    role="alert"
                                    class="mt-1 text-xs font-medium text-[#ff5a6e]"
                                >
                                    {{ errors.municipio }}
                                </p>
                            </div>

                            <div>
                                <label
                                    for="estado"
                                    class="mb-1.5 block text-sm font-medium text-neutral-800"
                                >
                                    Estado:
                                </label>
                                <input
                                    id="estado"
                                    v-model="form.estado"
                                    type="text"
                                    name="estado"
                                    autocomplete="address-level1"
                                    :aria-invalid="Boolean(errors.estado)"
                                    :class="[
                                        'block w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-neutral-900 transition focus:outline-none focus:ring-2',
                                        errors.estado
                                            ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                            : 'border-neutral-300 focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                                    ]"
                                />
                                <p
                                    v-if="errors.estado"
                                    role="alert"
                                    class="mt-1 text-xs font-medium text-[#ff5a6e]"
                                >
                                    {{ errors.estado }}
                                </p>
                            </div>
                        </div>
                    </fieldset>

                    <!-- ── Sección Imágenes ── -->
                    <div>
                        <p class="mb-2 text-sm font-medium text-neutral-800">
                            Imagenes:
                        </p>

                        <!-- Zona de drop / previews -->
                        <div
                            role="button"
                            tabindex="0"
                            :class="[
                                'relative min-h-[9rem] w-full cursor-pointer rounded-xl border border-neutral-200 bg-white transition',
                                imagenesDragOver
                                    ? 'border-[#ff5a6e] bg-[#fff5f6]'
                                    : 'hover:border-neutral-300',
                            ]"
                            @dragover.prevent="imagenesDragOver = true"
                            @dragleave="imagenesDragOver = false"
                            @drop.prevent="onImagenesDrop"
                            @click="
                                (
                                    $refs.imagenesInput as HTMLInputElement
                                ).click()
                            "
                            @keydown.enter.prevent="
                                (
                                    $refs.imagenesInput as HTMLInputElement
                                ).click()
                            "
                        >
                            <!-- Sin imágenes: placeholder -->
                            <div
                                v-if="imagenesPreview.length === 0"
                                class="flex h-36 flex-col items-center justify-center gap-2 text-center"
                            >
                                <svg
                                    class="h-8 w-8 text-neutral-300"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.5"
                                    aria-hidden="true"
                                >
                                    <rect
                                        x="3"
                                        y="3"
                                        width="18"
                                        height="18"
                                        rx="2"
                                    />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <path d="M21 15l-5-5L5 21" />
                                </svg>
                                <p class="text-sm text-neutral-400">
                                    Agrega imagenes de tus trabajos o
                                    experiencia
                                </p>
                                <p class="text-xs text-neutral-400">
                                    (10 imagenes maximo)
                                </p>
                            </div>

                            <!-- Con imágenes: grid de previews -->
                            <div
                                v-else
                                class="flex flex-wrap gap-3 p-4"
                                @click.stop
                            >
                                <div
                                    v-for="(src, i) in imagenesPreview"
                                    :key="i"
                                    class="group relative h-24 w-24 overflow-hidden rounded-lg"
                                >
                                    <img
                                        :src="src"
                                        :alt="`Imagen ${i + 1}`"
                                        class="h-full w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        class="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                                        :aria-label="`Eliminar imagen ${i + 1}`"
                                        @click.stop="eliminarImagen(i)"
                                    >
                                        <svg
                                            class="h-3 w-3"
                                            viewBox="0 0 12 12"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2"
                                        >
                                            <path d="M2 2l8 8M10 2l-8 8" />
                                        </svg>
                                    </button>
                                </div>

                                <!-- Botón agregar más si hay menos de 10 -->
                                <button
                                    v-if="imagenes.length < 10"
                                    type="button"
                                    class="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-neutral-200 text-neutral-400 transition hover:border-[#ff5a6e] hover:text-[#ff5a6e]"
                                    @click.stop="
                                        (
                                            $refs.imagenesInput as HTMLInputElement
                                        ).click()
                                    "
                                >
                                    <svg
                                        class="h-6 w-6"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="2"
                                    >
                                        <path d="M12 5v14M5 12h14" />
                                    </svg>
                                    <span class="text-xs">Agregar</span>
                                </button>
                            </div>
                        </div>

                        <input
                            ref="imagenesInput"
                            type="file"
                            accept="image/*"
                            multiple
                            class="sr-only"
                            @change="handleImagenesChange"
                        />
                    </div>

                    <!-- ── Sección Identificación & Carta ── -->
                    <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <!-- Identificación -->
                        <div>
                            <p
                                class="mb-2 text-sm font-medium text-neutral-800"
                            >
                                Identificación
                            </p>
                            <div
                                role="button"
                                tabindex="0"
                                :class="[
                                    'flex min-h-[7rem] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-6 text-center transition',
                                    identificacionDragOver
                                        ? 'border-[#ff5a6e] bg-[#fff5f6]'
                                        : 'hover:border-neutral-300',
                                ]"
                                @dragover.prevent="
                                    identificacionDragOver = true
                                "
                                @dragleave="identificacionDragOver = false"
                                @drop.prevent="onIdentificacionDrop"
                                @click="
                                    (
                                        $refs.identificacionInput as HTMLInputElement
                                    ).click()
                                "
                                @keydown.enter.prevent="
                                    (
                                        $refs.identificacionInput as HTMLInputElement
                                    ).click()
                                "
                            >
                                <svg
                                    v-if="!identificacion"
                                    class="h-7 w-7 text-neutral-300"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.5"
                                    aria-hidden="true"
                                >
                                    <rect
                                        x="3"
                                        y="5"
                                        width="18"
                                        height="14"
                                        rx="2"
                                    />
                                    <circle cx="8" cy="10" r="2" />
                                    <path
                                        d="M14 9h3M14 13h3M5 17l3-3 2 2 3-4"
                                    />
                                </svg>
                                <p class="text-sm text-neutral-400">
                                    <template v-if="identificacion">
                                        <span
                                            class="font-medium text-neutral-600"
                                            >{{ identificacionNombre }}</span
                                        >
                                    </template>
                                    <template v-else>
                                        Identificacion (INE/ambos lados)
                                    </template>
                                </p>
                            </div>
                            <input
                                ref="identificacionInput"
                                type="file"
                                accept="image/*,application/pdf"
                                class="sr-only"
                                @change="handleIdentificacionChange"
                            />
                        </div>

                        <!-- Carta -->
                        <div>
                            <p
                                class="mb-2 text-sm font-medium text-neutral-800"
                            >
                                Carta
                            </p>
                            <div
                                role="button"
                                tabindex="0"
                                :class="[
                                    'flex min-h-[7rem] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-6 text-center transition',
                                    cartaDragOver
                                        ? 'border-[#ff5a6e] bg-[#fff5f6]'
                                        : 'hover:border-neutral-300',
                                ]"
                                @dragover.prevent="cartaDragOver = true"
                                @dragleave="cartaDragOver = false"
                                @drop.prevent="onCartaDrop"
                                @click="
                                    (
                                        $refs.cartaInput as HTMLInputElement
                                    ).click()
                                "
                                @keydown.enter.prevent="
                                    (
                                        $refs.cartaInput as HTMLInputElement
                                    ).click()
                                "
                            >
                                <svg
                                    v-if="!carta"
                                    class="h-7 w-7 text-neutral-300"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.5"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                                    />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                    <line x1="10" y1="9" x2="8" y2="9" />
                                </svg>
                                <p class="text-sm text-neutral-400">
                                    <template v-if="carta">
                                        <span
                                            class="font-medium text-neutral-600"
                                            >{{ cartaNombre }}</span
                                        >
                                    </template>
                                    <template v-else>
                                        Identificacion (INE/ambos lados)
                                    </template>
                                </p>
                            </div>
                            <input
                                ref="cartaInput"
                                type="file"
                                accept="image/*,application/pdf"
                                class="sr-only"
                                @change="handleCartaChange"
                            />
                        </div>
                    </div>

                    <!-- ── Botón de envío ── -->
                    <div class="flex flex-col items-center pt-4 pb-8">
                        <p
                            v-if="submitted"
                            role="status"
                            class="mb-4 text-sm font-medium text-emerald-600"
                        >
                            Tu perfil ha sido completado correctamente.
                        </p>
                        <button
                            type="submit"
                            class="w-full max-w-xs rounded-full bg-[#ff5a6e] px-10 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#f0475c] focus:outline-none focus:ring-2 focus:ring-[#ff5a6e] focus:ring-offset-2"
                        >
                            Terminar registro
                        </button>
                    </div>
                </form>
            </div>
        </section>
    </AppLayout>
</template>
