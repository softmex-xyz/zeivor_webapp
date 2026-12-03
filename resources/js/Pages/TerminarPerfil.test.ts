import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, nextTick, type App } from "vue";
import TerminarPerfil from "./TerminarPerfil.vue";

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

const mountTerminarPerfil = (): HTMLDivElement => {
    container = document.createElement("div");
    document.body.append(container);
    app = createApp(TerminarPerfil);
    app.mount(container);
    return container;
};

/** Dispara un evento `input` sobre un campo para que Vue actualice el modelo. */
const setInputValue = (
    el: HTMLInputElement | HTMLTextAreaElement,
    value: string,
): void => {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
};

afterEach(() => {
    app?.unmount();
    container?.remove();
    app = undefined;
    container = undefined;
});

// ── Tests ──────────────────────────────────────────────────────────────────────

describe("TerminarPerfil", () => {
    // ── Renderizado inicial ────────────────────────────────────────────────────

    it("renderiza todos los campos de dirección", () => {
        const root = mountTerminarPerfil();

        expect(root.querySelector('input[name="calle"]')).not.toBeNull();
        expect(root.querySelector('input[name="colonia"]')).not.toBeNull();
        expect(root.querySelector('input[name="ciudad"]')).not.toBeNull();
        expect(root.querySelector('input[name="municipio"]')).not.toBeNull();
        expect(root.querySelector('input[name="estado"]')).not.toBeNull();
    });

    it("renderiza las etiquetas de los campos de dirección", () => {
        const root = mountTerminarPerfil();
        const text = root.textContent ?? "";

        expect(text).toContain("Calle y número:");
        expect(text).toContain("Colonia:");
        expect(text).toContain("Ciudad");
        expect(text).toContain("Municipio");
        expect(text).toContain("Estado:");
    });

    it("renderiza la zona de carga de imágenes con texto indicativo", () => {
        const root = mountTerminarPerfil();
        expect(root.textContent).toContain("Imagenes:");
        expect(root.textContent).toContain(
            "Agrega imagenes de tus trabajos o experiencia",
        );
        expect(root.textContent).toContain("10 imagenes maximo");
    });

    it("renderiza la sección de Identificación", () => {
        const root = mountTerminarPerfil();
        expect(root.textContent).toContain("Identificación");
        expect(root.textContent).toContain("Identificacion (INE/ambos lados)");
    });

    it("renderiza la sección de Carta", () => {
        const root = mountTerminarPerfil();
        expect(root.textContent).toContain("Carta");
    });

    it("renderiza el botón Terminar registro", () => {
        const root = mountTerminarPerfil();
        const btn = root.querySelector('button[type="submit"]');
        expect(btn).not.toBeNull();
        expect(btn?.textContent?.trim()).toBe("Terminar registro");
    });

    it("no muestra ningún error ni mensaje de éxito al cargar", () => {
        const root = mountTerminarPerfil();
        expect(root.querySelectorAll('[role="alert"]').length).toBe(0);
        expect(root.querySelector('[role="status"]')).toBeNull();
    });

    // ── Validación ─────────────────────────────────────────────────────────────

    it("muestra errores de validación al enviar el formulario vacío", async () => {
        const root = mountTerminarPerfil();
        const form = root.querySelector("form") as HTMLFormElement;

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        // 5 campos requeridos de dirección
        const alerts = root.querySelectorAll('[role="alert"]');
        expect(alerts.length).toBe(5);
        expect(root.querySelector('[role="status"]')).toBeNull();
    });

    it("no muestra errores cuando todos los campos de dirección están completos", async () => {
        const root = mountTerminarPerfil();
        const form = root.querySelector("form") as HTMLFormElement;

        setInputValue(
            root.querySelector('input[name="calle"]') as HTMLInputElement,
            "Av. Insurgentes 123",
        );
        setInputValue(
            root.querySelector('input[name="colonia"]') as HTMLInputElement,
            "Del Valle",
        );
        setInputValue(
            root.querySelector('input[name="ciudad"]') as HTMLInputElement,
            "Ciudad de México",
        );
        setInputValue(
            root.querySelector('input[name="municipio"]') as HTMLInputElement,
            "Benito Juárez",
        );
        setInputValue(
            root.querySelector('input[name="estado"]') as HTMLInputElement,
            "CDMX",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        expect(root.querySelectorAll('[role="alert"]').length).toBe(0);
    });

    it("muestra mensaje de éxito al enviar con datos válidos", async () => {
        const root = mountTerminarPerfil();
        const form = root.querySelector("form") as HTMLFormElement;

        setInputValue(
            root.querySelector('input[name="calle"]') as HTMLInputElement,
            "Calle Reforma 45",
        );
        setInputValue(
            root.querySelector('input[name="colonia"]') as HTMLInputElement,
            "Centro",
        );
        setInputValue(
            root.querySelector('input[name="ciudad"]') as HTMLInputElement,
            "Monterrey",
        );
        setInputValue(
            root.querySelector('input[name="municipio"]') as HTMLInputElement,
            "San Nicolás",
        );
        setInputValue(
            root.querySelector('input[name="estado"]') as HTMLInputElement,
            "Nuevo León",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        const status = root.querySelector('[role="status"]');
        expect(status).not.toBeNull();
        expect(status?.textContent).toContain(
            "Tu perfil ha sido completado correctamente.",
        );
    });

    // ── Inputs de archivo (file inputs) ────────────────────────────────────────

    it("tiene un file input para imágenes que acepta sólo imágenes", () => {
        const root = mountTerminarPerfil();
        const fileInput = root.querySelector(
            'input[type="file"][accept*="image/*"][multiple]',
        ) as HTMLInputElement | null;
        expect(fileInput).not.toBeNull();
    });

    it("tiene file inputs para identificación y carta", () => {
        const root = mountTerminarPerfil();
        const fileInputs = root.querySelectorAll('input[type="file"]');
        // 3 file inputs: imágenes, identificación, carta
        expect(fileInputs.length).toBe(3);
    });
});

