import { afterEach, describe, expect, it, vi } from "vitest";
import {
    SKIP_WAITING_MESSAGE,
    UPDATE_FALLBACK_MS,
    createUpdateApplier,
    serviceWorkerUrls,
    watchForUpdates,
    type ContainerLike,
    type RegistrationLike,
    type WorkerLike,
} from "~/lib/pwa/serviceWorkerClient";

class FakeWorker extends EventTarget implements WorkerLike {
    readonly messages: unknown[] = [];
    constructor(public state: string) {
        super();
    }
    postMessage(message: unknown) {
        this.messages.push(message);
    }
    moveTo(state: string) {
        this.state = state;
        this.dispatchEvent(new Event("statechange"));
    }
}

class FakeRegistration extends EventTarget implements RegistrationLike {
    installing: FakeWorker | null = null;
    waiting: FakeWorker | null = null;
    startInstall(worker: FakeWorker) {
        this.installing = worker;
        this.dispatchEvent(new Event("updatefound"));
    }
}

class FakeContainer extends EventTarget implements ContainerLike {
    constructor(public controller: object | null) {
        super();
    }
    takeOver(worker: FakeWorker) {
        this.controller = worker;
        this.dispatchEvent(new Event("controllerchange"));
    }
}

describe("serviceWorkerUrls", () => {
    it("registers at the root for a root deployment", () => {
        expect(serviceWorkerUrls("")).toEqual({ scriptUrl: "/sw.js", scope: "/" });
    });

    it("keeps worker and scope inside a project page's basePath", () => {
        expect(serviceWorkerUrls("/Git-Mastery")).toEqual({ scriptUrl: "/Git-Mastery/sw.js", scope: "/Git-Mastery/" });
        expect(serviceWorkerUrls("Git-Mastery/")).toEqual({ scriptUrl: "/Git-Mastery/sw.js", scope: "/Git-Mastery/" });
    });
});

describe("watchForUpdates", () => {
    it("stays quiet on a first visit: the first install is not an update", () => {
        const registration = new FakeRegistration();
        const container = new FakeContainer(null);
        const onUpdate = vi.fn();
        watchForUpdates(registration, container, onUpdate);

        const worker = new FakeWorker("installing");
        registration.startInstall(worker);
        worker.moveTo("installed");
        worker.moveTo("activated");
        expect(onUpdate).not.toHaveBeenCalled();
    });

    it("reports a new version once it has installed next to the running one", () => {
        const registration = new FakeRegistration();
        const container = new FakeContainer(new FakeWorker("activated"));
        const onUpdate = vi.fn();
        watchForUpdates(registration, container, onUpdate);

        const worker = new FakeWorker("installing");
        registration.startInstall(worker);
        expect(onUpdate).not.toHaveBeenCalled();
        worker.moveTo("installed");
        expect(onUpdate).toHaveBeenCalledOnce();
    });

    it("reports an update that was already waiting when the page loaded", () => {
        const registration = new FakeRegistration();
        registration.waiting = new FakeWorker("installed");
        const onUpdate = vi.fn();
        watchForUpdates(registration, new FakeContainer(new FakeWorker("activated")), onUpdate);
        expect(onUpdate).toHaveBeenCalledOnce();
    });

    it("picks up an install that was already running when it started watching", () => {
        const registration = new FakeRegistration();
        const worker = new FakeWorker("installing");
        registration.installing = worker;
        const onUpdate = vi.fn();
        watchForUpdates(registration, new FakeContainer(new FakeWorker("activated")), onUpdate);
        worker.moveTo("installed");
        expect(onUpdate).toHaveBeenCalledOnce();
    });

    it("stops listening when disposed", () => {
        const registration = new FakeRegistration();
        const onUpdate = vi.fn();
        const stop = watchForUpdates(registration, new FakeContainer(new FakeWorker("activated")), onUpdate);
        const worker = new FakeWorker("installing");
        registration.startInstall(worker);
        stop();
        worker.moveTo("installed");
        registration.startInstall(new FakeWorker("installed"));
        expect(onUpdate).not.toHaveBeenCalled();
    });
});

describe("applying an update", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    function waitingUpdate() {
        const registration = new FakeRegistration();
        const waiting = new FakeWorker("installed");
        registration.waiting = waiting;
        const container = new FakeContainer(new FakeWorker("activated"));
        return { registration, waiting, container };
    }

    it("asks the waiting worker to take over and reloads once when it has", () => {
        vi.useFakeTimers();
        const { registration, waiting, container } = waitingUpdate();
        const reload = vi.fn();
        const apply = createUpdateApplier(reload);

        expect(apply(registration, container)).toBe(true);
        expect(waiting.messages).toEqual([SKIP_WAITING_MESSAGE]);
        expect(reload).not.toHaveBeenCalled();

        container.takeOver(waiting);
        expect(reload).toHaveBeenCalledOnce();

        // Neither a second controllerchange nor the fallback timer reloads again.
        container.takeOver(new FakeWorker("activated"));
        vi.advanceTimersByTime(UPDATE_FALLBACK_MS * 2);
        expect(reload).toHaveBeenCalledOnce();
    });

    it("does not reload on a controllerchange nobody asked for", () => {
        const { container } = waitingUpdate();
        const reload = vi.fn();
        createUpdateApplier(reload);
        container.takeOver(new FakeWorker("activated"));
        expect(reload).not.toHaveBeenCalled();
    });

    it("ignores repeated clicks while an update is under way", () => {
        const { registration, waiting, container } = waitingUpdate();
        const reload = vi.fn();
        const apply = createUpdateApplier(reload);
        apply(registration, container);
        expect(apply(registration, container)).toBe(false);
        expect(waiting.messages).toHaveLength(1);
        container.takeOver(waiting);
        expect(reload).toHaveBeenCalledOnce();
    });

    it("just reloads when another tab already applied the update", () => {
        const reload = vi.fn();
        const registration = new FakeRegistration();
        createUpdateApplier(reload)(registration, new FakeContainer(new FakeWorker("activated")));
        expect(reload).toHaveBeenCalledOnce();
    });

    it("reloads anyway if the new worker never takes over", () => {
        vi.useFakeTimers();
        const { registration, container } = waitingUpdate();
        const reload = vi.fn();
        createUpdateApplier(reload)(registration, container);
        vi.advanceTimersByTime(UPDATE_FALLBACK_MS - 1);
        expect(reload).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(reload).toHaveBeenCalledOnce();
    });
});
