import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp, nextTick, reactive, type App } from "vue";
import Login from "./Login.vue";

const postMock = vi.fn();
const resetMock = vi.fn();

type MockFormState = {
    email: string;
    password: string;
    errors: Partial<Record<"email" | "password", string>>;
    processing: boolean;
    post: typeof postMock;
    reset: typeof resetMock;
};

let mockForm: MockFormState;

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
        useForm: <T extends Record<string, string>>(initial: T) => {
            mockForm = reactive({
                ...initial,
                errors: {},
                processing: false,
                post: postMock,
                reset: resetMock,
            }) as unknown as MockFormState;

            return mockForm;
        },
    };
});

let app: App<Element> | undefined;
let container: HTMLDivElement | undefined;

beforeEach(() => {
    postMock.mockReset();
    resetMock.mockReset();
});

afterEach(() => {
    app?.unmount();
    container?.remove();
    app = undefined;
    container = undefined;
});

function mountLogin(): HTMLDivElement {
    container = document.createElement("div");
    document.body.append(container);

    app = createApp(Login);
    app.mount(container);

    return container;
}

function setInputValue(element: HTMLInputElement, value: string): void {
    element.value = value;
    element.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("Login", () => {
    it("renders within AppLayout and marks the expert nav link active", () => {
        const root = mountLogin();

        expect(root.querySelector("nav")).not.toBeNull();
        expect(root.querySelector("main")).not.toBeNull();
        expect(root.querySelector("footer")).not.toBeNull();

        const expertLink = root.querySelector('nav ul a[href="/experto"]');
        expect(expertLink?.className).toContain("text-[#E85C63]");
        expect(expertLink?.className).toContain("font-semibold");
    });

    it("renders heading, inputs, submit button, and registration link", () => {
        const root = mountLogin();

        expect(root.querySelector("h1#login-title")?.textContent?.trim()).toBe(
            "Iniciar sesión",
        );
        expect(root.textContent).toContain(
            "Ingresa tus credenciales para continuar en zeivor",
        );

        const emailInput = root.querySelector(
            'input[name="email"]',
        ) as HTMLInputElement | null;
        const passwordInput = root.querySelector(
            'input[name="password"]',
        ) as HTMLInputElement | null;

        expect(emailInput).not.toBeNull();
        expect(emailInput?.type).toBe("email");
        expect(emailInput?.getAttribute("autocomplete")).toBe("username");

        expect(passwordInput).not.toBeNull();
        expect(passwordInput?.type).toBe("password");
        expect(passwordInput?.getAttribute("autocomplete")).toBe(
            "current-password",
        );

        const submitButton = root.querySelector('button[type="submit"]');
        expect(submitButton?.textContent?.trim()).toBe("Ingresar");

        const registerLink = root.querySelector('main a[href="/experto"]');
        expect(registerLink?.textContent?.trim()).toBe("Regístrate como experto");
    });

    it("shows client validation errors when submitted empty and does not post", async () => {
        const root = mountLogin();
        const form = root.querySelector("form") as HTMLFormElement;

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        const alerts = Array.from(root.querySelectorAll('[role="alert"]')).map(
            (el) => el.textContent?.trim(),
        );
        expect(alerts).toEqual([
            "Ingresa tu correo electrónico.",
            "Ingresa tu contraseña.",
        ]);
        expect(postMock).not.toHaveBeenCalled();
    });

    it("validates email format before posting", async () => {
        const root = mountLogin();
        const form = root.querySelector("form") as HTMLFormElement;

        setInputValue(
            root.querySelector('input[name="email"]') as HTMLInputElement,
            "correo-invalido",
        );
        setInputValue(
            root.querySelector('input[name="password"]') as HTMLInputElement,
            "secret123",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        const alerts = Array.from(root.querySelectorAll('[role="alert"]')).map(
            (el) => el.textContent?.trim(),
        );
        expect(alerts).toEqual(["Ingresa un correo electrónico válido."]);
        expect(postMock).not.toHaveBeenCalled();
    });

    it("posts credentials to /login when valid and resets password on finish", async () => {
        const root = mountLogin();
        const form = root.querySelector("form") as HTMLFormElement;

        setInputValue(
            root.querySelector('input[name="email"]') as HTMLInputElement,
            "  carlos@zeivor.mx  ",
        );
        setInputValue(
            root.querySelector('input[name="password"]') as HTMLInputElement,
            "secret123",
        );

        form.dispatchEvent(
            new Event("submit", { bubbles: true, cancelable: true }),
        );
        await nextTick();

        expect(root.querySelectorAll('[role="alert"]').length).toBe(0);
        expect(mockForm.email).toBe("carlos@zeivor.mx");
        expect(postMock).toHaveBeenCalledTimes(1);
        expect(postMock).toHaveBeenCalledWith("/login", {
            onFinish: expect.any(Function),
        });

        const options = postMock.mock.calls[0][1] as { onFinish: () => void };
        options.onFinish();
        expect(resetMock).toHaveBeenCalledWith("password");
    });

    it("displays server validation errors and disables form while processing", async () => {
        const root = mountLogin();

        mockForm.errors.email = "Estas credenciales no coinciden.";
        mockForm.processing = true;
        await nextTick();

        expect(root.querySelector('[role="alert"]')?.textContent?.trim()).toBe(
            "Estas credenciales no coinciden.",
        );

        const emailInput = root.querySelector(
            'input[name="email"]',
        ) as HTMLInputElement;
        const passwordInput = root.querySelector(
            'input[name="password"]',
        ) as HTMLInputElement;
        const submitButton = root.querySelector(
            'button[type="submit"]',
        ) as HTMLButtonElement;

        expect(emailInput.disabled).toBe(true);
        expect(passwordInput.disabled).toBe(true);
        expect(submitButton.disabled).toBe(true);
        expect(submitButton.textContent?.trim()).toBe("Ingresando...");
    });
});

