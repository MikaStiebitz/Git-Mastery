import type { FileSystem } from "~/models/FileSystem";
import type { GitRepository } from "~/models/GitRepository";
import type { CommandProcessor } from "~/models/CommandProcessor";

/** The fictional company every case plays at. Its repositories live on GitHub, like most teams'. */
export const COMPANY_DOMAIN = "lumo.dev";

/** "Lena" → Lena <lena@lumo.dev>, the way a work laptop's Git identity looks. */
export function teamIdentity(name: string): { name: string; email: string } {
    return { name, email: `${name.toLowerCase().replace(/\s+/g, ".")}@${COMPANY_DOMAIN}` };
}

/** Repository paths are written without a leading slash ("src/app.js"); the file system wants one. */
function fsPath(path: string): string {
    return path.startsWith("/") ? path : `/${path}`;
}

const HOUR = 3_600_000;

/**
 * Builds a colleague's repository the way it would have come about: shared history that everyone
 * cloned, then whatever the colleague did on their laptop. Small on purpose — each method is one
 * thing that happens in a real team, and everything goes through the real engine, so a case can
 * never start in a state Git itself could not produce.
 */
export class ScenarioBuilder {
    /** Ids and names recorded for the checks, by name. */
    readonly facts: Record<string, string> = {};
    /** What the colleague typed before you sat down, and what Git answered. */
    readonly scrollback: string[] = [];

    private remoteUrl = "";

    /** The colleague's repository on GitHub, the one `origin` points at after `clone()`. */
    get gitHubUrl(): string {
        return this.remoteUrl;
    }
    private readonly startedAt = Date.now();

    constructor(
        readonly fs: FileSystem,
        readonly repo: GitRepository,
        private readonly processor: CommandProcessor,
    ) {}

    /** An empty repository at "/" on `main`, with the colleague's Git identity configured. */
    init(params: { user: string; repo: string }): this {
        this.fs.reset();
        this.fs.mkdir("/");
        this.repo.reset();
        this.repo.init("/");
        const me = teamIdentity(params.user);
        this.repo.setUser(me.name, me.email);
        this.remoteUrl = `https://github.com/lumo/${params.repo}.git`;
        return this;
    }

    /** Write files into the working tree without staging them. */
    write(files: Record<string, string>): this {
        for (const [path, content] of Object.entries(files)) this.fs.writeFile(fsPath(path), content);
        return this;
    }

    /** Delete a file from the working tree without staging the deletion. */
    remove(...paths: string[]): this {
        for (const path of paths) this.fs.delete(fsPath(path));
        return this;
    }

    /**
     * Commit as someone on the team: writes `files`, deletes `remove`, stages exactly those paths and
     * commits them, `hoursAgo` in the past. Returns the new commit's id.
     */
    commit(
        message: string,
        params: { author: string; hoursAgo?: number; files?: Record<string, string>; remove?: string[] },
    ): string {
        const paths: string[] = [];
        for (const [path, content] of Object.entries(params.files ?? {})) {
            this.fs.writeFile(fsPath(path), content);
            paths.push(path);
        }
        for (const path of params.remove ?? []) {
            this.fs.delete(fsPath(path));
            paths.push(path);
        }
        for (const path of paths) this.repo.stagePath(path.replace(/^\/+/, ""));
        const id = this.repo.commit(message, true, {
            author: teamIdentity(params.author),
            date: new Date(this.startedAt - (params.hoursAgo ?? 0) * HOUR),
        });
        if (!id) throw new Error(`Scenario setup could not commit "${message}"`);
        return id;
    }

    /** Create a branch at HEAD (or at `start`) without switching to it. */
    branch(name: string, start?: string): this {
        if (!this.repo.createBranch(name, start)) throw new Error(`Scenario setup could not create "${name}"`);
        return this;
    }

    switch(name: string): this {
        if (!this.repo.checkout(name).success) throw new Error(`Scenario setup could not switch to "${name}"`);
        return this;
    }

    /**
     * Everything so far is shared history: it is on GitHub, every local branch tracks its twin on
     * origin, and the reflog starts with the clone — exactly how a fresh `git clone` looks.
     */
    publish(): this {
        this.repo.finishClone("origin", this.remoteUrl);
        return this;
    }

    /** Turn on GitHub-style branch protection for a branch on origin. */
    protect(branch: string): this {
        if (!this.repo.protectRemoteBranch("origin", branch)) throw new Error("Scenario setup has no origin yet");
        return this;
    }

    /**
     * A teammate pushes commits to origin that this laptop has not fetched. Each commit changes the
     * given files on top of origin's branch. Returns origin's new tip.
     */
    teammatePush(
        branch: string,
        commits: { message: string; author: string; hoursAgo?: number; files: Record<string, string> }[],
    ): string {
        this.repo.setRemoteCommits(
            branch,
            commits.map(commit => ({
                id: "",
                message: commit.message,
                files: commit.files,
                author: teamIdentity(commit.author),
                date: new Date(this.startedAt - (commit.hoursAgo ?? 0) * HOUR),
            })),
            { url: this.remoteUrl },
        );
        const tip = this.repo.getServerBranches(this.remoteUrl)[branch];
        if (!tip) throw new Error(`Scenario setup could not push to origin/${branch}`);
        return tip;
    }

    /**
     * The colleague types a command. It runs through the real engine, and the prompt line and Git's
     * answer go into the scrollback, so the terminal opens on exactly what they saw.
     */
    type(command: string): string[] {
        const output = this.processor.processCommand(command);
        this.scrollback.push(`$ ${command}`, ...output);
        return output;
    }

    /** Remember something for the checks: `b.fact("lenaTip", id)`. */
    fact(name: string, value: string | null | undefined): this {
        if (!value) throw new Error(`Scenario setup fact "${name}" is empty`);
        this.facts[name] = value;
        return this;
    }
}
