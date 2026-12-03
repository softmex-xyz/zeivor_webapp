<script setup lang="ts">
import { Link, useForm } from "@inertiajs/vue3";
import { computed, reactive } from "vue";
import TextBox from "../Components/TextBox.vue";
import AppLayout from "../Layouts/AppLayout.vue";

interface LoginFields {
    email: string;
    password: string;
}

const form = useForm<LoginFields>({
    email: "",
    password: "",
});

const clientErrors = reactive<Partial<Record<keyof LoginFields, string>>>({});

const emailError = computed(
    () => clientErrors.email || form.errors.email || undefined,
);
const passwordError = computed(
    () => clientErrors.password || form.errors.password || undefined,
);

const validate = (): boolean => {
    const trimmedEmail = form.email.trim();
    if (!trimmedEmail) {
        clientErrors.email = "Ingresa tu correo electrónico.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        clientErrors.email = "Ingresa un correo electrónico válido.";
    } else {
        clientErrors.email = undefined;
    }

    clientErrors.password = form.password
        ? undefined
        : "Ingresa tu contraseña.";

    return !Object.values(clientErrors).some(Boolean);
};

function submit(): void {
    if (!validate()) {
        return;
    }

    form.email = form.email.trim();
    form.post("/login", {
        onFinish: () => form.reset("password"),
    });
}
</script>

<template>
    <AppLayout current-path="/experto">
        <section
            aria-labelledby="login-title"
            class="relative overflow-hidden bg-white py-12 sm:py-16 lg:py-20"
        >
            <div class="mx-auto max-w-md px-6">
                <div
                    class="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm sm:p-8"
                >
                    <header class="mb-8 text-center">
                        <h1
                            id="login-title"
                            class="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl"
                        >
                            Iniciar sesión
                        </h1>
                        <p class="mt-2 text-sm text-neutral-600 sm:text-base">
                            Ingresa tus credenciales para continuar en zeivor
                        </p>
                    </header>

                    <form novalidate class="space-y-5" @submit.prevent="submit">
                        <TextBox
                            id="email"
                            v-model="form.email"
                            name="email"
                            type="email"
                            label="Correo electrónico:"
                            placeholder="correo@ejemplo.com"
                            autocomplete="username"
                            :error="emailError"
                            :disabled="form.processing"
                            required
                        />

                        <TextBox
                            id="password"
                            v-model="form.password"
                            name="password"
                            type="password"
                            label="Contraseña:"
                            placeholder="Tu contraseña"
                            autocomplete="current-password"
                            :error="passwordError"
                            :disabled="form.processing"
                            required
                        />

                        <button
                            type="submit"
                            :disabled="form.processing"
                            class="w-full cursor-pointer rounded-xl bg-[#ff5a6e] px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#f0475c] focus:outline-none focus:ring-2 focus:ring-[#ff5a6e] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {{ form.processing ? "Ingresando..." : "Ingresar" }}
                        </button>
                    </form>

                    <p class="mt-6 text-center text-sm text-neutral-700">
                        ¿Aún no tienes cuenta?
                        <Link
                            href="/experto"
                            class="font-medium text-[#E85C63] underline underline-offset-2 transition-colors hover:text-[#f0475c]"
                        >
                            Regístrate como experto
                        </Link>
                    </p>
                </div>
            </div>
        </section>
    </AppLayout>
</template>
