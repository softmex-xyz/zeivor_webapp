import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, nextTick, type App } from "vue";
import Contacto from "./Contacto.vue";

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

function mountContacto(): HTMLDivElement {
    container = document.createElement("div");
    document.body.append(container);

    app = createApp(Contacto);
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

describe("Contacto", () => {
    it("renders within AppLayout and marks the contact nav link active", () => {
        const root = mountContacto();

        expect(root.querySelector("nav")).not.toBeNull();
        expect(root.querySelector("main")).not.toBeNull();
        expect(root.querySelector("footer")).not.toBeNull();

        const contactoLink = root.querySelector('nav ul a[href="/contacto"]');
        expect(contactoLink?.className).toContain("text-[#E85C63]");
        expect(contactoLink?.className).toContain("font-semibold");
    });

    it("renders the heading, subtitle, form inputs, and submit button", () => {
        const root = mountContacto();

        expect(
            root.querySelector("h1#contacto-title")?.textContent?.trim(),
        ).toBe("¡Hola! queremos saber más de ti...");
        expect(root.textContent).toContain(
            "Con gusto estamos para ayudarte en lo",
        );
        expect(root.textContent).toContain("que necesites");

        const nombreInput = root.querySelector(
            'input[name="nombre"]',
        ) as HTMLInputElement | null;
        const correoInput = root.querySelector(
            'input[name="correo"]',
        ) as HTMLInputElement | null;
        const numeroInput = root.querySelector(
            'input[name="numero"]',
        ) as HTMLInputElement | null;
        const mensajeInput = root.querySelector(
            'textarea[name="mensaje"]',
        ) as HTMLTextAreaElement | null;

        expect(nombreInput).not.toBeNull();
        expect(nombreInput?.type).toBe("text");
        expect(nombreInput?.placeholder).toBe("Nombre");

        expect(correoInput).not.toBeNull();
        expect(correoInput?.type).toBe("email");
        expect(correoInput?.placeholder).toBe("Correo electrónico");

        expect(numeroInput).not.toBeNull();
        expect(numeroInput?.type).toBe("tel");
        expect(numeroInput?.placeholder).toBe("Número");

        expect(mensajeInput).not.toBeNull();
        expect(mensajeInput?.placeholder).toBe("Mensaje");

        const submitButton = root.querySelector('button[type="submit"]');
        expect(submitButton?.textContent?.trim()).toBe("Enviar mensaje");

        expect(root.querySelectorAll('[role="alert"]').length).toBe(0);
        expect(root.querySelector('[role="status"]')).toBeNull();
    });

    it("shows validation errors when submitted empty", async () => {
        const root = mountContacto();
        const form = root.querySelector("form") as HTMLFormElement;

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        const alerts = root.querySelectorAll('[role="alert"]');
        expect(alerts.length).toBe(4);
        expect(alerts[0].textContent?.trim()).toBe("Ingresa tu nombre.");
        expect(alerts[1].textContent?.trim()).toBe(
            "Ingresa tu correo electrónico.",
        );
        expect(alerts[2].textContent?.trim()).toBe(
            "Ingresa tu número de teléfono.",
        );
        expect(alerts[3].textContent?.trim()).toBe("Ingresa tu mensaje.");

        expect(
            root
                .querySelector('input[name="nombre"]')
                ?.getAttribute("aria-invalid"),
        ).toBe("true");
        expect(
            root
                .querySelector('input[name="correo"]')
                ?.getAttribute("aria-invalid"),
        ).toBe("true");
        expect(
            root
                .querySelector('input[name="numero"]')
                ?.getAttribute("aria-invalid"),
        ).toBe("true");
        expect(
            root
                .querySelector('textarea[name="mensaje"]')
                ?.getAttribute("aria-invalid"),
        ).toBe("true");
        expect(root.querySelector('[role="status"]')).toBeNull();
    });

    it("validates email and phone formats", async () => {
        const root = mountContacto();
        const form = root.querySelector("form") as HTMLFormElement;

        setInputValue(
            root.querySelector('input[name="nombre"]') as HTMLInputElement,
            "Ana López",
        );
        setInputValue(
            root.querySelector('input[name="correo"]') as HTMLInputElement,
            "correo-invalido",
        );
        setInputValue(
            root.querySelector('input[name="numero"]') as HTMLInputElement,
            "123abc",
        );
        setInputValue(
            root.querySelector(
                'textarea[name="mensaje"]',
            ) as HTMLTextAreaElement,
            "Necesito información sobre sus servicios.",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        const alerts = Array.from(root.querySelectorAll('[role="alert"]')).map(
            (el) => el.textContent?.trim(),
        );
        expect(alerts).toEqual([
            "Ingresa un correo electrónico válido.",
            "Ingresa un número de teléfono válido.",
        ]);
        expect(root.querySelector('[role="status"]')).toBeNull();
    });

    it("submits when valid, shows confirmation message, and resets the form", async () => {
        const root = mountContacto();
        const form = root.querySelector("form") as HTMLFormElement;

        const nombreInput = root.querySelector(
            'input[name="nombre"]',
        ) as HTMLInputElement;
        const correoInput = root.querySelector(
            'input[name="correo"]',
        ) as HTMLInputElement;
        const numeroInput = root.querySelector(
            'input[name="numero"]',
        ) as HTMLInputElement;
        const mensajeInput = root.querySelector(
            'textarea[name="mensaje"]',
        ) as HTMLTextAreaElement;

        setInputValue(nombreInput, "Carlos Mendoza");
        setInputValue(correoInput, "carlos@zeivor.mx");
        setInputValue(numeroInput, "+52 55 1234 5678");
        setInputValue(
            mensajeInput,
            "Me gustaría recibir más información sobre cómo registrarme.",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        expect(root.querySelectorAll('[role="alert"]').length).toBe(0);
        expect(root.querySelector('[role="status"]')?.textContent).toContain(
            "¡Gracias por contactarnos! Pronto nos comunicaremos contigo.",
        );
        expect(nombreInput.value).toBe("");
        expect(correoInput.value).toBe("");
        expect(numeroInput.value).toBe("");
        expect(mensajeInput.value).toBe("");
    });
});
