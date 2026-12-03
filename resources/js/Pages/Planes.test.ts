import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, type App } from "vue";
import Planes, { type PricingPlan } from "./Planes.vue";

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

function mountPlanes(props: { plans?: PricingPlan[] } = {}): HTMLDivElement {
    container = document.createElement("div");
    document.body.append(container);

    app = createApp(Planes, props);
    app.mount(container);

    return container;
}

describe("Planes", () => {
    it("renders within AppLayout and marks the expert nav link active", () => {
        const root = mountPlanes();

        expect(root.querySelector("nav")).not.toBeNull();
        expect(root.querySelector("main")).not.toBeNull();
        expect(root.querySelector("footer")).not.toBeNull();

        const expertLink = root.querySelector('nav ul a[href="/experto"]');
        expect(expertLink?.className).toContain("text-[#E85C63]");
        expect(expertLink?.className).toContain("font-semibold");
    });

    it("renders the two default plans with prices, periods, features, and buttons", () => {
        const root = mountPlanes();

        const articles = root.querySelectorAll("main article");
        expect(articles.length).toBe(2);

        expect(root.textContent).toContain("Zeivor Básico");
        expect(root.textContent).toContain("Zeivor Plus");
        expect(root.textContent).toContain("$2");
        expect(root.textContent).toContain("$5");
        expect(root.textContent).toContain("/ mensual");

        const features = Array.from(
            root.querySelectorAll("main article li"),
        ).map((item) => item.textContent?.trim());
        expect(features).toHaveLength(6);
        expect(features).toContain("Acceso a miles de clientes");
        expect(features).toContain("Soporte las 24 horas");
        expect(features).toContain("Las opciones más cercanas a tu ubicación");

        const checkIcons = root.querySelectorAll("main article li svg");
        expect(checkIcons.length).toBe(6);
        checkIcons.forEach((icon) => {
            expect(icon.getAttribute("aria-hidden")).toBe("true");
        });

        const buttons = root.querySelectorAll("main article button");
        expect(buttons.length).toBe(2);
        buttons.forEach((button) => {
            expect(button.getAttribute("type")).toBe("button");
            expect(button.textContent?.trim()).toBe("Seleccionar");
            expect((button as HTMLButtonElement).disabled).toBe(false);
        });
    });

    it("renders custom plans when the plans prop is provided", () => {
        const root = mountPlanes({
            plans: [
                {
                    id: "pro",
                    name: "Zeivor Pro",
                    price: "$10",
                    period: "/ anual",
                    features: ["Soporte prioritario", "Perfil destacado"],
                    ctaLabel: "Elegir Pro",
                    featured: true,
                    disabled: false,
                },
            ],
        });

        const articles = root.querySelectorAll("main article");
        expect(articles.length).toBe(1);
        expect(root.textContent).toContain("Zeivor Pro");
        expect(root.textContent).toContain("$10");
        expect(root.textContent).toContain("/ anual");
        expect(root.textContent).toContain("Soporte prioritario");
        expect(root.textContent).toContain("Perfil destacado");
        expect(
            root.querySelector("main article button")?.textContent?.trim(),
        ).toBe("Elegir Pro");
    });

    it("applies featured and disabled styles based on plan flags", () => {
        const root = mountPlanes({
            plans: [
                {
                    id: "featured",
                    name: "Plan Destacado",
                    price: "$12",
                    period: "/ mensual",
                    features: ["Beneficio destacado"],
                    ctaLabel: "Seleccionar",
                    featured: true,
                    disabled: false,
                },
                {
                    id: "disabled",
                    name: "Plan Inactivo",
                    price: "$0",
                    period: "/ mensual",
                    features: ["Sin acceso"],
                    ctaLabel: "No disponible",
                    featured: false,
                    disabled: true,
                },
            ],
        });

        const articles = root.querySelectorAll("main article");
        expect(articles[0].className).toContain("border-[#ff5a6e]");
        expect(articles[1].className).toContain("border-neutral-200");

        const buttons = root.querySelectorAll(
            "main article button",
        ) as NodeListOf<HTMLButtonElement>;
        expect(buttons[0].disabled).toBe(false);
        expect(buttons[0].className).toContain("bg-[#ff5a6e]");

        expect(buttons[1].disabled).toBe(true);
        expect(buttons[1].className).toContain("cursor-not-allowed");
        expect(buttons[1].textContent?.trim()).toBe("No disponible");
    });

    it("renders no plan cards when plans is empty", () => {
        const root = mountPlanes({ plans: [] });
        expect(root.querySelectorAll("main article").length).toBe(0);
    });
});

