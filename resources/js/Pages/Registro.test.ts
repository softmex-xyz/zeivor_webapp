import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, nextTick, type App } from "vue";
import Registro from "./Registro.vue";

vi.mock("@inertiajs/vue3", async () => {
    const { defineComponent, h, mergeProps } = await import("vue");

    return {
        Link: defineComponent({
            props: {
                href: {
                    type: String,
                    default: "/",
                },
            },
            setup(props, { slots, attrs }) {
                return () =>
                    h(
                        "a",
                        mergeProps(attrs, {
                            href: props.href,
                            onClick: (event: MouseEvent) => {
                                event.preventDefault();
                            },
                        }),
                        slots.default?.(),
                    );
            },
        }),
    };
});

let app: App<Element> | undefined;
let container: HTMLDivElement | undefined;

afterEach(() => {
    app?.unmount();
    container?.remove();
    app = undefined;
    container = undefined;
});

function mountRegistro(): HTMLDivElement {
    container = document.createElement("div");
    document.body.append(container);

    app = createApp(Registro);
    app.mount(container);

    return container;
}

function setInputValue(
    element: HTMLInputElement | HTMLTextAreaElement,
    value: string,
): void {
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("Registro", () => {
    it("renders within AppLayout and marks the expert nav link active", () => {
        const root = mountRegistro();

        expect(root.querySelector("nav")).not.toBeNull();
        expect(root.querySelector("main")).not.toBeNull();
        expect(root.querySelector("footer")).not.toBeNull();

        const expertLink = root.querySelector('nav ul a[href="/experto"]');
        expect(expertLink?.className).toContain("text-[#E85C63]");
        expect(expertLink?.className).toContain("font-semibold");
    });

    it("renders the registration header, form fields, preview card, legal links, and submit button", () => {
        const root = mountRegistro();

        expect(root.querySelector("h1")?.textContent?.trim()).toBe(
            "Crea tu perfil como experto en zeivor",
        );
        expect(root.textContent).toContain("¿Ya tienes cuenta? Inicia Sesión");

        expect(root.querySelector('input[name="nombre"]')).not.toBeNull();
        expect(root.querySelector('input[name="apellidos"]')).not.toBeNull();
        expect(root.querySelector('input[name="ocupacion"]')).not.toBeNull();
        expect(root.querySelector('input[name="email"]')).not.toBeNull();
        expect(root.querySelector('input[name="telefono"]')).not.toBeNull();
        expect(
            root.querySelector('textarea[name="descripcion"]'),
        ).not.toBeNull();

        const preview = root.querySelector(
            'aside[aria-label="Vista previa del perfil"]',
        );
        expect(preview?.textContent).toContain("Tu nombre");
        expect(preview?.textContent).toContain("Tu especialidad · Tu ciudad");

        expect(
            root.querySelector('main a[href="/terminos-y-condiciones"]'),
        ).not.toBeNull();
        expect(
            root.querySelector('main a[href="/aviso-de-privacidad"]'),
        ).not.toBeNull();

        const submitButton = root.querySelector('button[type="submit"]');
        expect(submitButton?.textContent?.trim()).toBe("Registrarse");
    });

    it("updates the profile preview card as the user types", async () => {
        const root = mountRegistro();

        const nombreInput = root.querySelector(
            'input[name="nombre"]',
        ) as HTMLInputElement;
        const apellidosInput = root.querySelector(
            'input[name="apellidos"]',
        ) as HTMLInputElement;
        const ocupacionInput = root.querySelector(
            'input[name="ocupacion"]',
        ) as HTMLInputElement;
        const descripcionInput = root.querySelector(
            'textarea[name="descripcion"]',
        ) as HTMLTextAreaElement;

        setInputValue(nombreInput, "Carlos");
        setInputValue(apellidosInput, "Mendoza");
        setInputValue(ocupacionInput, "Plomero certificado");
        setInputValue(descripcionInput, "Instalación y reparación hidráulica.");
        await nextTick();

        const preview = root.querySelector(
            'aside[aria-label="Vista previa del perfil"]',
        );
        expect(preview?.textContent).toContain("Carlos Mendoza");
        expect(preview?.textContent).toContain("Plomero certificado");
        expect(preview?.textContent).toContain(
            "Instalación y reparación hidráulica.",
        );
    });

    it("validates required fields and submits when valid", async () => {
        const root = mountRegistro();
        const form = root.querySelector("form") as HTMLFormElement;

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        expect(root.querySelectorAll('[role="alert"]').length).toBe(6);
        expect(root.querySelector('[role="status"]')).toBeNull();

        setInputValue(
            root.querySelector('input[name="nombre"]') as HTMLInputElement,
            "Carlos",
        );
        setInputValue(
            root.querySelector('input[name="apellidos"]') as HTMLInputElement,
            "Mendoza",
        );
        setInputValue(
            root.querySelector('input[name="ocupacion"]') as HTMLInputElement,
            "Electricista",
        );
        setInputValue(
            root.querySelector('input[name="email"]') as HTMLInputElement,
            "carlos@zeivor.mx",
        );
        setInputValue(
            root.querySelector('input[name="telefono"]') as HTMLInputElement,
            "5512345678",
        );
        setInputValue(
            root.querySelector(
                'textarea[name="descripcion"]',
            ) as HTMLTextAreaElement,
            "Servicios eléctricos residenciales.",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        expect(root.querySelectorAll('[role="alert"]').length).toBe(0);
        expect(root.querySelector('[role="status"]')?.textContent).toContain(
            "Tu perfil de experto ha sido registrado correctamente.",
        );
    });
});
