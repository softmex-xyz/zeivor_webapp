import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, nextTick, type App } from "vue";
import Bienvenido from "./Bienvenido.vue";

// ── Mocks ──────────────────────────────────────────────────────────────────────

// Mock de @inertiajs/vue3 (Link no se usa en esta vista, pero AppLayout lo puede necesitar)
vi.mock("@inertiajs/vue3", async () => {
    const { defineComponent, h, mergeProps } = await import("vue");
    return {
        Link: defineComponent({
            props: { href: { type: String, default: "/" } },
            setup(props, { slots, attrs }) {
                return () =>
                    h(
                        "a",
                        mergeProps(attrs, { href: props.href }),
                        slots.default?.(),
                    );
            },
        }),
    };
});

// Mock de AppLayout para renderizar sólo el slot
vi.mock("../Layouts/AppLayout.vue", async () => {
    const { defineComponent, h } = await import("vue");
    return {
        default: defineComponent({
            setup(_, { slots }) {
                return () => h("div", slots.default?.());
            },
        }),
    };
});

// Mock del logo importado como módulo
vi.mock("../../images/Logo-Zeivor.png", () => ({
    default: "/mock-logo.png",
}));

// ── Helpers ────────────────────────────────────────────────────────────────────

let app: App<Element> | undefined;
let container: HTMLDivElement | undefined;

const mountBienvenido = (): HTMLDivElement => {
    container = document.createElement("div");
    document.body.append(container);
    app = createApp(Bienvenido);
    app.mount(container);
    return container;
};

afterEach(() => {
    app?.unmount();
    container?.remove();
    app = undefined;
    container = undefined;
});

// ── Tests ──────────────────────────────────────────────────────────────────────

describe("Bienvenido", () => {
    it("renderiza el título ¡Bienvenido!", () => {
        const root = mountBienvenido();
        expect(root.textContent).toContain("¡Bienvenido!");
    });

    it("muestra el logo de Zeivor con alt correcto", () => {
        const root = mountBienvenido();
        const img = root.querySelector("img") as HTMLImageElement | null;
        expect(img).not.toBeNull();
        expect(img?.getAttribute("alt")).toBe("Zeivor — soluciones de expertos");
        expect(img?.getAttribute("src")).toBeTruthy();
    });

    it("muestra el mensaje de bienvenida", () => {
        const root = mountBienvenido();
        expect(root.textContent).toContain(
            "Nos alegra mucho que formes parte de este espacio",
        );
        expect(root.textContent).toContain(
            "experiencia, trayectoria y dedicación",
        );
    });

    it("muestra el enlace Descargar aplicación", () => {
        const root = mountBienvenido();
        const link = root.querySelector("a");
        expect(link).not.toBeNull();
        expect(link?.textContent?.trim()).toBe("Descargar aplicación");
    });

    it("tiene confetti (partículas de animación)", async () => {
        const root = mountBienvenido();
        // onMounted genera las partículas; esperamos el siguiente tick para que Vue
        // actualice el DOM con el v-for de spans.
        await nextTick();
        const allSpans = root.querySelectorAll("span");
        expect(allSpans.length).toBeGreaterThan(10);
    });
});
