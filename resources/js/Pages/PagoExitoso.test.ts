import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, type App } from "vue";
import PagoExitoso from "./PagoExitoso.vue";

// ── Mocks ──────────────────────────────────────────────────────────────────────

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

// ── Helpers ────────────────────────────────────────────────────────────────────

let app: App<Element> | undefined;
let container: HTMLDivElement | undefined;

const mountPagoExitoso = (): HTMLDivElement => {
    container = document.createElement("div");
    document.body.append(container);
    app = createApp(PagoExitoso);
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

describe("PagoExitoso", () => {
    it("renderiza el título Gracias por tu pago", () => {
        const root = mountPagoExitoso();
        expect(root.textContent).toContain("Gracias por tu pago");
    });

    it("muestra el mensaje de confirmación del pago", () => {
        const root = mountPagoExitoso();
        expect(root.textContent).toContain(
            "Tu pago ha sido procesado con exito",
        );
        expect(root.textContent).toContain("aplicación movil");
    });

    it("muestra el ícono de palomita (checkmark SVG)", () => {
        const root = mountPagoExitoso();
        // La palomita está en un SVG con un polyline
        const polyline = root.querySelector("polyline");
        expect(polyline).not.toBeNull();
    });

    it("renderiza la tarjeta Terminar tu perfil con su descripción", () => {
        const root = mountPagoExitoso();
        const articles = root.querySelectorAll("article");
        const textos = Array.from(articles).map((a) => a.textContent ?? "");

        const terminar = textos.find((t) => t.includes("Terminar tu perfil"));
        expect(terminar).toBeDefined();
        expect(terminar).toContain("Agrega fotografias");
    });

    it("renderiza la tarjeta Descargar App con su descripción", () => {
        const root = mountPagoExitoso();
        const articles = root.querySelectorAll("article");
        const textos = Array.from(articles).map((a) => a.textContent ?? "");

        const descargar = textos.find((t) => t.includes("Descargar App"));
        expect(descargar).toBeDefined();
        expect(descargar).toContain("Descarga la aplicación");
    });

    it("hay exactamente dos tarjetas de acción", () => {
        const root = mountPagoExitoso();
        const articles = root.querySelectorAll("article");
        expect(articles.length).toBe(2);
    });

    it("muestra el enlace Regresar a la pagina de inicio apuntando a /", () => {
        const root = mountPagoExitoso();
        const link = root.querySelector('a[href="/"]') as HTMLAnchorElement | null;
        expect(link).not.toBeNull();
        expect(link?.textContent?.trim()).toContain("Regresar a la pagina de inicio");
    });
});

