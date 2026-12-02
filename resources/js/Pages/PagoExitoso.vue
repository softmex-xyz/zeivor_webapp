<script setup lang="ts">
import { Link } from "@inertiajs/vue3";
import AppLayout from "../Layouts/AppLayout.vue";
</script>

<template>
    <AppLayout current-path="/experto">
        <section
            aria-labelledby="pago-exitoso-title"
            class="relative min-h-screen overflow-hidden bg-white"
        >
            <div class="relative mx-auto max-w-4xl px-6 py-14 sm:py-20">
                <header class="mb-10 text-center sm:mb-14">
                    <h1
                        id="pago-exitoso-title"
                        class="text-2xl font-bold text-neutral-900 sm:text-3xl"
                    >
                        Gracias por tu pago
                    </h1>
                    <p
                        class="mt-4 text-sm italic text-neutral-500 sm:text-base"
                    >
                        Tu pago ha sido procesado con exito, termina tu perfil
                        desde nuestro<br class="hidden sm:block" />
                        sitio web o en la aplicación movil.
                    </p>

                    <!-- Ícono de palomita -->
                    <div class="mt-8 flex justify-center" aria-hidden="true">
                        <svg
                            class="h-16 w-16 sm:h-20 sm:w-20"
                            viewBox="0 0 80 80"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <defs>
                                <linearGradient
                                    id="checkGradient"
                                    x1="10"
                                    y1="40"
                                    x2="70"
                                    y2="40"
                                    gradientUnits="userSpaceOnUse"
                                >
                                    <stop offset="0%" stop-color="#FD485D" />
                                    <stop offset="100%" stop-color="#FD485D" />
                                </linearGradient>
                            </defs>
                            <polyline
                                points="10,42 32,62 70,20"
                                stroke="url(#checkGradient)"
                                stroke-width="7"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            />
                        </svg>
                    </div>
                </header>

                <div class="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <article class="rounded-2xl bg-[#FD485D]/15 p-7 shadow-sm">
                        <h2 class="text-base font-bold text-neutral-900">
                            Terminar tu perfil
                        </h2>
                        <p
                            class="mt-2 text-sm leading-relaxed text-neutral-500"
                        >
                            Agrega fotografias, referencias, dirección y demas
                            informacion para que tu perfil destaque.
                        </p>

                        <div class="mt-6 flex justify-center">
                            <div
                                class="h-36 w-48 overflow-hidden rounded-xl bg-gradient-to-br from-amber-200 via-orange-200 to-amber-300 shadow-sm"
                                aria-hidden="true"
                            >
                                <svg
                                    viewBox="0 0 192 144"
                                    class="h-full w-full"
                                >
                                    <rect
                                        width="192"
                                        height="144"
                                        fill="#f6c27a"
                                    />
                                    <circle
                                        cx="30"
                                        cy="28"
                                        r="18"
                                        fill="#f0ae55"
                                        opacity="0.6"
                                    />
                                    <circle
                                        cx="80"
                                        cy="45"
                                        r="22"
                                        fill="#ebb356"
                                        opacity="0.5"
                                    />
                                    <circle
                                        cx="140"
                                        cy="30"
                                        r="16"
                                        fill="#f0ae55"
                                        opacity="0.6"
                                    />
                                    <circle
                                        cx="160"
                                        cy="80"
                                        r="20"
                                        fill="#ebb356"
                                        opacity="0.4"
                                    />
                                    <circle
                                        cx="50"
                                        cy="100"
                                        r="24"
                                        fill="#f0ae55"
                                        opacity="0.5"
                                    />
                                    <circle
                                        cx="110"
                                        cy="110"
                                        r="18"
                                        fill="#ebb356"
                                        opacity="0.6"
                                    />
                                    <rect
                                        x="0"
                                        y="0"
                                        width="192"
                                        height="144"
                                        fill="url(#grain)"
                                        opacity="0.15"
                                    />
                                    <defs>
                                        <filter id="grain">
                                            <feTurbulence
                                                type="fractalNoise"
                                                baseFrequency="0.65"
                                                numOctaves="3"
                                                stitchTiles="stitch"
                                            />
                                            <feColorMatrix
                                                type="saturate"
                                                values="0"
                                            />
                                        </filter>
                                    </defs>
                                </svg>
                            </div>
                        </div>
                    </article>

                    <article class="rounded-2xl bg-[#FD485D]/15 p-7 shadow-sm">
                        <h2 class="text-base font-bold text-neutral-900">
                            Descargar App
                        </h2>

                        <p
                            class="mt-2 text-sm leading-relaxed text-neutral-500"
                        >
                            Descarga la aplicación a tu dispositivo móvil y
                            termina la configuración de tu perfil desde ahí,
                            para comenzar a recibir ofertas de trabajo.
                        </p>

                        <div class="mt-6 flex justify-center"></div>

                        <div class="mt-7 flex flex-col gap-3 sm:flex-row">
                            <a
                                href="https://www.apple.com/app-store/"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    class="h-5 w-5"
                                    fill="currentColor"
                                >
                                    <path
                                        d="M16.37 12.1c.02 2.07 1.82 2.76 1.84 2.77-.02.05-.29 1.01-.95 2-.57.85-1.16 1.7-2.09 1.72-.91.02-1.2-.55-2.24-.55-1.05 0-1.37.53-2.23.57-.9.03-1.59-.93-2.16-1.77-1.18-1.7-2.08-4.81-.87-6.9.6-1.04 1.67-1.7 2.82-1.72.88-.02 1.72.6 2.24.6.51 0 1.51-.74 2.55-.63.44.02 1.68.18 2.47 1.35-.06.04-1.48.87-1.47 2.56ZM14.7 6.8c.47-.57.78-1.37.7-2.16-.68.03-1.5.45-1.99 1.02-.44.5-.82 1.32-.72 2.1.76.06 1.54-.38 2.01-.96Z"
                                    />
                                </svg>
                                Descargar para iOS
                            </a>

                            <a
                                href="https://play.google.com/store/apps"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    class="h-5 w-5"
                                    fill="currentColor"
                                >
                                    <path
                                        d="M3.6 2.5c-.4.3-.6.8-.6 1.5v16c0 .7.2 1.2.6 1.5l9-9.5-9-9.5Zm1.2-.4L15.5 8l-2 2.1-8.7-8ZM15.5 16l-10.7 5.9 8.7-9 2 2.1Zm1-7.4 3.4 1.9c.9.5.9 1.5 0 2l-3.4 1.9-2.2-2.3 2.2-3.5Z"
                                    />
                                </svg>
                                Descargar para Android
                            </a>
                        </div>
                    </article>
                </div>

                <!-- Enlace para regresar -->
                <div class="mt-10 text-center">
                    <Link
                        href="/"
                        class="text-sm text-neutral-600 underline underline-offset-2 transition-colors hover:text-[#ff5a6e]"
                    >
                        Regresar a la pagina de inicio
                    </Link>
                </div>
            </div>
        </section>
    </AppLayout>
</template>
