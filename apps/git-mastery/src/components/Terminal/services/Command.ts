import commandRegistry from "../../../commands";

export class CommandService {
    constructor(
        private handleCommandLine: (line: string, isPlayground?: boolean) => void,
        private isPlaygroundMode: boolean,
    ) {}

    /**
     * Run a typed line. The game splits it at unquoted `;` and `&&` and runs each command in turn.
     * Note: `&&` runs sequentially like `;` — the simulator does not stop on failure.
     */
    executeCommand(input: string): void {
        if (!input.trim()) return;
        this.handleCommandLine(input, this.isPlaygroundMode);
    }

    getTabCompletionCommands(): string[] {
        return commandRegistry.getTabCompletionCommands();
    }

    supportsFileCompletion(commandName: string): boolean {
        return commandRegistry.supportsFileCompletion(commandName);
    }
}
