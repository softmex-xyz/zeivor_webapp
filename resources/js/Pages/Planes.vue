<script setup lang="ts">
import AppLayout from "../Layouts/AppLayout.vue";

export interface PricingPlan {
    id: string;
    name: string;
    price: string;
    period: string;
    features: string[];
    ctaLabel: string;
    featured?: boolean;
    disabled?: boolean;
}

interface Props {
    plans?: PricingPlan[];
}

withDefaults(defineProps<Props>(), {
    plans: () => [
        {
            id: "basic",
            name: "Zeivor Básico",
            price: "$2",
            period: "/ mensual",
            features: [
                "Acceso a miles de clientes",
                "Soporte las 24 horas",
                "Las opciones más cercanas a tu ubicación",
            ],
            ctaLabel: "Seleccionar",
            featured: true,
            disabled: false,
        },
        {
            id: "plus",
            name: "Zeivor Plus",
            price: "$5",
            period: "/ mensual",
            features: [
                "Acceso a miles de clientes",
                "Soporte las 24 horas",
                "Las opciones más cercanas a tu ubicación",
            ],
            ctaLabel: "Seleccionar",
            featured: true,
            disabled: false,
        },
    ],
});
</script>
<template>
    <AppLayout current-path="/experto">
        <section
            aria-labelledby="planes-view"
            class="relative overflow-hidden bg-white py-10 sm:py-14 lg:py-16"
        >
            <!-- Tarjetas de planes -->
            <div
                class="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-2"
            >
                <article
                    v-for="plan in plans"
                    :key="plan.id"
                    :class="[
                        'flex flex-col justify-between rounded-2xl bg-white p-8 shadow-sm transition',
                        plan.featured
                            ? 'border border-[#ff5a6e] shadow-md'
                            : 'border border-neutral-200',
                    ]"
                >
                    <div>
                        <h3 class="text-base font-bold text-neutral-900">
                            {{ plan.name }}
                        </h3>

                        <div class="mt-4 flex items-baseline gap-1">
                            <span
                                class="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl"
                            >
                                {{ plan.price }}
                            </span>
                            <span class="text-sm text-neutral-500">
                                {{ plan.period }}
                            </span>
                        </div>

                        <ul class="mt-6 space-y-3 text-sm text-neutral-700">
                            <li
                                v-for="feature in plan.features"
                                :key="feature"
                                class="flex items-start gap-2.5"
                            >
                                <svg
                                    class="mt-0.5 h-4 w-4 shrink-0 text-neutral-800"
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    aria-hidden="true"
                                >
                                    <polyline points="4 10 8 14 16 6" />
                                </svg>
                                <span>{{ feature }}</span>
                            </li>
                        </ul>
                    </div>

                    <div class="mt-8">
                        <button
                            type="button"
                            :disabled="plan.disabled"
                            :class="[
                                'w-full rounded-lg px-4 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2',
                                plan.disabled
                                    ? 'cursor-not-allowed bg-[#c8c6d7] text-white'
                                    : 'bg-[#ff5a6e] text-white hover:bg-[#f0475c] focus:ring-[#ff5a6e]',
                            ]"
                        >
                            {{ plan.ctaLabel }}
                        </button>
                    </div>
                </article>
            </div>
        </section>
    </AppLayout>
</template>
