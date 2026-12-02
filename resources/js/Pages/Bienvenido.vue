<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import AppLayout from "../Layouts/AppLayout.vue";
import logoZeivor from "../../images/Logo-Zeivor.png";

// ── Confetti ──────────────────────────────────────────────────────────────────
interface Particle {
    id: number;
    x: number; // posición horizontal inicial (%)
    color: string;
    shape: "rect" | "circle";
    width: number; // px
    height: number; // px
    duration: number; // ms
    delay: number; // ms
    rotate: number; // deg inicial
    rotateSpeed: number; // deg/frame (decorativo, se usa en keyframe)
    drift: number; // desplazamiento horizontal durante caída (px)
}

const COLORS = [
    "#f43f5e", // rosa
    "#ec4899", // fucsia
    "#a855f7", // morado
    "#3b82f6", // azul
    "#22c55e", // verde
    "#f59e0b", // ámbar
    "#ef4444", // rojo
    "#06b6d4", // cyan
    "#84cc16", // lima
    "#f97316", // naranja
];

const TOTAL = 120;
let raf: number | null = null;

const particles = ref<Particle[]>([]);

const randomBetween = (a: number, b: number) => a + Math.random() * (b - a);

const generateParticles = () => {
    particles.value = Array.from({ length: TOTAL }, (_, i) => ({
        id: i,
        x: randomBetween(0, 100),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() > 0.4 ? "rect" : "circle",
        width: randomBetween(5, 12),
        height: randomBetween(10, 20),
        duration: randomBetween(3000, 7000),
        delay: randomBetween(0, 4000),
        rotate: randomBetween(0, 360),
        rotateSpeed: randomBetween(180, 540),
        drift: randomBetween(-60, 60),
    }));
};

onMounted(() => {
    generateParticles();
});

onUnmounted(() => {
    if (raf) cancelAnimationFrame(raf);
});
</script>

<template>
    <AppLayout current-path="/experto">
        <section
            aria-labelledby="bienvenido-title"
            class="relative min-h-screen overflow-hidden bg-white"
        >
            <!-- ── Confetti (canvas de partículas CSS) ── -->
            <div
                class="pointer-events-none absolute inset-0 overflow-hidden"
                aria-hidden="true"
            >
                <span
                    v-for="p in particles"
                    :key="p.id"
                    :style="{
                        position: 'absolute',
                        left: p.x + '%',
                        top: '-20px',
                        width: (p.shape === 'rect' ? p.width : p.height) + 'px',
                        height:
                            (p.shape === 'rect' ? p.height : p.height) + 'px',
                        borderRadius: p.shape === 'circle' ? '50%' : '2px',
                        backgroundColor: p.color,
                        opacity: 0.85,
                        animationName: 'confettiFall',
                        animationDuration: p.duration + 'ms',
                        animationDelay: p.delay + 'ms',
                        animationTimingFunction: 'ease-in',
                        animationIterationCount: 'infinite',
                        animationFillMode: 'both',
                        '--drift': p.drift + 'px',
                        '--rotate': p.rotate + 'deg',
                        '--rotate-end': p.rotate + p.rotateSpeed + 'deg',
                    }"
                />
            </div>

            <!-- ── Contenido central ── -->
            <div
                class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-20 text-center"
            >
                <!-- Título -->
                <h1
                    id="bienvenido-title"
                    class="mb-10 text-3xl font-black text-neutral-900 sm:text-4xl"
                >
                    ¡Bienvenido!
                </h1>

                <!-- Logo Zeivor -->
                <div class="mb-10 flex flex-col items-center">
                    <img
                        :src="logoZeivor"
                        alt="Zeivor — soluciones de expertos"
                        class="h-auto w-56 sm:w-64"
                        loading="eager"
                        onerror="
                            this.style.display = 'none';
                            this.nextElementSibling.style.display = 'flex';
                        "
                    />
                    <!-- Fallback SVG logo si la imagen no carga -->
                    <div
                        class="hidden items-center gap-4"
                        style="display: none"
                    >
                        <!-- Ícono Z estilizado -->
                        <svg
                            width="72"
                            height="72"
                            viewBox="0 0 72 72"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                        >
                            <rect
                                width="72"
                                height="72"
                                rx="14"
                                fill="#f43f5e"
                            />
                            <path
                                d="M16 20 L56 20 L30 36 L56 52 L16 52"
                                stroke="white"
                                stroke-width="6"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                fill="none"
                            />
                        </svg>
                        <div class="text-left">
                            <p
                                class="text-3xl font-black tracking-tight text-neutral-900"
                            >
                                ze<span class="text-[#f43f5e]">i</span>vor
                            </p>
                            <p class="text-sm tracking-wide text-neutral-500">
                                soluciones de expertos
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Párrafo de bienvenida -->
                <p
                    class="max-w-sm text-sm italic leading-relaxed text-neutral-600 sm:text-base"
                >
                    Nos alegra mucho que formes parte de este espacio diseñado
                    para conectar una gran cantida de usuarios. Tu experiencia,
                    trayectoria y dedicación son el motor que impulsa el valor
                    de nuestra plataforma.
                </p>

                <!-- Enlace Descargar aplicación -->
                <a
                    href="#"
                    class="mt-12 text-sm text-neutral-700 underline underline-offset-4 transition-colors hover:text-[#f43f5e]"
                >
                    Descargar aplicación
                </a>
            </div>
        </section>
    </AppLayout>
</template>

<style scoped>
@keyframes confettiFall {
    0% {
        transform: translateY(0) translateX(0) rotate(var(--rotate));
        opacity: 0.9;
    }
    10% {
        opacity: 0.9;
    }
    90% {
        opacity: 0.7;
    }
    100% {
        transform: translateY(110vh) translateX(var(--drift))
            rotate(var(--rotate-end));
        opacity: 0;
    }
}
</style>
