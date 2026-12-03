<script setup lang="ts">
import { reactive, ref } from "vue";
import AppLayout from "../Layouts/AppLayout.vue";

interface ContactoForm {
    nombre: string;
    correo: string;
    numero: string;
    mensaje: string;
}

const form = reactive<ContactoForm>({
    nombre: "",
    correo: "",
    numero: "",
    mensaje: "",
});

const errors = reactive<Partial<Record<keyof ContactoForm, string>>>({});
const submitted = ref(false);

const validate = (): boolean => {
    errors.nombre = form.nombre.trim() ? undefined : "Ingresa tu nombre.";

    if (!form.correo.trim()) {
        errors.correo = "Ingresa tu correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) {
        errors.correo = "Ingresa un correo electrónico válido.";
    } else {
        errors.correo = undefined;
    }

    const trimmedPhone = form.numero.trim();
    const digitCount = trimmedPhone.replace(/\D/g, "").length;
    if (!trimmedPhone) {
        errors.numero = "Ingresa tu número de teléfono.";
    } else if (!/^[+\d\s()-]{7,20}$/.test(trimmedPhone) || digitCount < 7) {
        errors.numero = "Ingresa un número de teléfono válido.";
    } else {
        errors.numero = undefined;
    }

    errors.mensaje = form.mensaje.trim() ? undefined : "Ingresa tu mensaje.";

    return !Object.values(errors).some(Boolean);
};

const handleSubmit = (): void => {
    submitted.value = false;
    if (!validate()) {
        return;
    }

    submitted.value = true;
    form.nombre = "";
    form.correo = "";
    form.numero = "";
    form.mensaje = "";
};
</script>

<template>
    <AppLayout current-path="/contacto">
        <section
            aria-labelledby="contacto-title"
            class="bg-white py-12 sm:py-16 lg:py-20"
        >
            <div class="mx-auto max-w-xl px-6 text-center">
                <h1
                    id="contacto-title"
                    class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl"
                >
                    ¡Hola! queremos saber más de ti...
                </h1>

                <p
                    class="mx-auto mt-6 max-w-md text-base leading-relaxed text-neutral-800 sm:mt-8 sm:text-lg"
                >
                    Con gusto estamos para ayudarte en lo
                    <br class="hidden sm:inline" />
                    que necesites
                </p>

                <form
                    novalidate
                    class="mx-auto mt-10 flex w-full max-w-xs flex-col gap-4 sm:mt-12"
                    @submit.prevent="handleSubmit"
                >
                    <div>
                        <label for="contacto-nombre" class="sr-only">
                            Nombre
                        </label>
                        <input
                            id="contacto-nombre"
                            v-model="form.nombre"
                            name="nombre"
                            type="text"
                            autocomplete="name"
                            placeholder="Nombre"
                            required
                            :aria-invalid="Boolean(errors.nombre)"
                            :aria-describedby="
                                errors.nombre
                                    ? 'contacto-nombre-error'
                                    : undefined
                            "
                            :class="[
                                'h-12 w-full rounded-xl border bg-white px-4 text-center text-base font-semibold text-neutral-800 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2',
                                errors.nombre
                                    ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                    : 'border-[#cfd5df] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                            ]"
                        />
                        <p
                            v-if="errors.nombre"
                            id="contacto-nombre-error"
                            role="alert"
                            class="mt-1.5 text-xs font-medium text-[#ff5a6e]"
                        >
                            {{ errors.nombre }}
                        </p>
                    </div>

                    <div>
                        <label for="contacto-correo" class="sr-only">
                            Correo electrónico
                        </label>
                        <input
                            id="contacto-correo"
                            v-model="form.correo"
                            name="correo"
                            type="email"
                            autocomplete="email"
                            placeholder="Correo electrónico"
                            required
                            :aria-invalid="Boolean(errors.correo)"
                            :aria-describedby="
                                errors.correo
                                    ? 'contacto-correo-error'
                                    : undefined
                            "
                            :class="[
                                'h-12 w-full rounded-xl border bg-white px-4 text-center text-base font-semibold text-neutral-800 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2',
                                errors.correo
                                    ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                    : 'border-[#cfd5df] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                            ]"
                        />
                        <p
                            v-if="errors.correo"
                            id="contacto-correo-error"
                            role="alert"
                            class="mt-1.5 text-xs font-medium text-[#ff5a6e]"
                        >
                            {{ errors.correo }}
                        </p>
                    </div>

                    <div>
                        <label for="contacto-numero" class="sr-only">
                            Número
                        </label>
                        <input
                            id="contacto-numero"
                            v-model="form.numero"
                            name="numero"
                            type="tel"
                            autocomplete="tel"
                            placeholder="Número"
                            required
                            :aria-invalid="Boolean(errors.numero)"
                            :aria-describedby="
                                errors.numero
                                    ? 'contacto-numero-error'
                                    : undefined
                            "
                            :class="[
                                'h-12 w-full rounded-xl border bg-white px-4 text-center text-base font-semibold text-neutral-800 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2',
                                errors.numero
                                    ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                    : 'border-[#cfd5df] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                            ]"
                        />
                        <p
                            v-if="errors.numero"
                            id="contacto-numero-error"
                            role="alert"
                            class="mt-1.5 text-xs font-medium text-[#ff5a6e]"
                        >
                            {{ errors.numero }}
                        </p>
                    </div>

                    <div>
                        <label for="contacto-mensaje" class="sr-only">
                            Mensaje
                        </label>
                        <textarea
                            id="contacto-mensaje"
                            v-model="form.mensaje"
                            name="mensaje"
                            rows="4"
                            placeholder="Mensaje"
                            required
                            :aria-invalid="Boolean(errors.mensaje)"
                            :aria-describedby="
                                errors.mensaje
                                    ? 'contacto-mensaje-error'
                                    : undefined
                            "
                            :class="[
                                'w-full resize-none rounded-xl border bg-white px-4 py-3 text-center text-base font-semibold text-neutral-800 placeholder:text-neutral-400 transition focus:outline-none focus:ring-2',
                                errors.mensaje
                                    ? 'border-[#ff5a6e] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25'
                                    : 'border-[#cfd5df] focus:border-[#ff5a6e] focus:ring-[#ff5a6e]/25',
                            ]"
                        />
                        <p
                            v-if="errors.mensaje"
                            id="contacto-mensaje-error"
                            role="alert"
                            class="mt-1.5 text-xs font-medium text-[#ff5a6e]"
                        >
                            {{ errors.mensaje }}
                        </p>
                    </div>

                    <p
                        v-if="submitted"
                        role="status"
                        class="text-sm font-medium text-emerald-600"
                    >
                        ¡Gracias por contactarnos! Pronto nos comunicaremos
                        contigo.
                    </p>

                    <button
                        type="submit"
                        class="mt-2 h-12 w-full cursor-pointer rounded-2xl bg-[#ff5a6e] text-sm font-semibold text-white shadow-sm transition hover:bg-[#f0475c] focus:outline-none focus:ring-2 focus:ring-[#ff5a6e] focus:ring-offset-2"
                    >
                        Enviar mensaje
                    </button>
                </form>
            </div>
        </section>
    </AppLayout>
</template>
