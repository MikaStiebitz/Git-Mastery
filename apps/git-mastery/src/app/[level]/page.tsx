"use client";

import { Suspense, useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { FileEditor } from "~/components/FileEditor";
import { PatchDialog } from "~/components/PatchDialog";
import { ProgressBar } from "~/components/ProgressBar";
import { RequirementChecklist } from "~/components/RequirementChecklist";
import { useGameContext } from "~/contexts/GameContext";
import { type LevelType, type FileStatus } from "~/types";
import { highlightGitCommands } from "~/lib/textHighlighting";
import {
    HelpCircleIcon,
    ArrowRightIcon,
    AlertTriangle,
    Shield,
    BookOpen,
    Code,
    Pencil,
    Trash2,
    ChevronDown,
    ChevronRight,
    FileIcon,
    Folder,
    GitGraph as GitGraphIcon,
    Layers,
    ScrollText,
    SquareTerminal,
} from "lucide-react";
import { PageLayout } from "~/components/layout/PageLayout";
import { ClientOnly } from "~/components/ClientOnly";
import { useLanguage } from "~/contexts/LanguageContext";
import { StoryDialog } from "~/components/StoryDialog";
import { GitMascot } from "~/components/GitMascot";
import { LevelVisualizer } from "~/components/LevelVisualizer";
import { GraphTextDescription } from "~/components/GraphTextDescription";
import { snapshotSignature } from "~/lib/graph/snapshot";
import { VisualBoard } from "~/components/visual/VisualBoard";
import { CommandLog } from "~/components/visual/CommandLog";
import dynamic from "next/dynamic";
import { TerminalSkeleton } from "~/components/ui/TerminalSkeleton";
import { CommitDialog } from "~/components/CommitDialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "~/components/ui/dialog";
import { RotateCcw } from "lucide-react";
import { getDifficultyConfigForStage } from "~/config/difficulties";
import { getDifficultyForStage, getDifficultyScore } from "~/lib/courseProgress";
import { useLevelTelemetry } from "~/hooks/useLevelTelemetry";
import { ClassBanner } from "~/components/classroom/ClassBanner";
import { useClassGraphPolicy } from "~/hooks/useClassGraphPolicy";
import { ShareLevelButton } from "~/components/share/ShareButtons";
import { SupportCard } from "~/components/support/SupportCard";

// Dynamically import Terminal component with SSR disabled
const Terminal = dynamic(() => import("~/components/Terminal").then(mod => ({ default: mod.Terminal })), {
    ssr: false,
    loading: () => <TerminalSkeleton className="h-[580px]" />,
});

// File tree node type definition
interface FileTreeNode {
    name: string;
    path: string;
    isDirectory: boolean;
    children: Record<string, FileTreeNode>;
}

function LevelPageContent() {
    const {
        currentStage,
        currentLevel,
        isLevelCompleted,
        handleNextLevel,
        levelManager,
        progressManager,
        gitRepository,
        isFileEditorOpen,
        setIsFileEditorOpen,
        isAdvancedMode,
        toggleAdvancedMode,
        isVisualMode: prefersVisualMode,
        setVisualMode,
        terminalOutput,
        getEditableFiles,
        handleCommand,
        currentFile,
        patchSession,
        openFileEditor,
        syncURLWithCurrentLevel,
        handleLevelFromUrl,
        shouldShowStoryDialog,
        setShouldShowStoryDialog,
        resetCurrentLevel,
        resetAllProgress,
        graphStep,
        seenGraphStep,
        markGraphStepSeen,
    } = useGameContext();

    const searchParams = useSearchParams();

    const levelParamProcessedRef = useRef(false);
    const { t } = useLanguage();
    const [showHints, setShowHints] = useState(false);
    const [editableFiles, setEditableFiles] = useState<Array<{ name: string; path: string }>>([]);
    const [showStoryDialog, setShowStoryDialog] = useState(false);
    const [userClosedStoryDialog, setUserClosedStoryDialog] = useState(false);
    const [urlParamsProcessed, setUrlParamsProcessed] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    // The second tab is the commit graph next to the terminal, and the full command log in visual
    // mode, where the graph already sits on the board.
    const [selectedPanel, setActivePanel] = useState<"challenge" | "side">("challenge");
    // A class can turn the commit graph off for its levels, or make it view-only. The visual mode
    // plays command cards on that graph, so either way the level is played by typing: hidden, the
    // graph tab goes too; view-only, the graph tab shows it to look at. The player's own choice of
    // mode stays stored for every other level.
    const graphPolicy = useClassGraphPolicy();
    const isVisualMode = prefersVisualMode && graphPolicy.visualMode;
    const activePanel = graphPolicy.visible ? selectedPanel : "challenge";
    // Anonymous level funnel: where players give up and where they need the hints. A no-op unless
    // the build has the account Worker and the browser does not ask not to be tracked.
    const { noteReset } = useLevelTelemetry({ ready: urlParamsProcessed, hintsOpen: showHints });

    // The reset dialog opens from the terminal's (or the board's) own reset button, which Radix never
    // sees as its trigger, so on closing it would drop focus on <body> and send a keyboard player to
    // the top of the page. Remember what had focus and hand it back.
    const resetReturnFocus = useRef<HTMLElement | null>(null);
    const openResetDialog = useCallback(() => {
        const active = document.activeElement;
        resetReturnFocus.current = active instanceof HTMLElement && active !== document.body ? active : null;
        setShowResetModal(true);
    }, []);
    // The graph is on screen on its tab, and always on the visual board. A change it has not shown
    // yet puts a dot on the graph tab, so the player knows there is something to watch there.
    const graphShown = isVisualMode || activePanel === "side";
    useEffect(() => {
        if (graphShown && graphStep) markGraphStepSeen(graphStep.id);
    }, [graphShown, graphStep, markGraphStepSeen]);
    const graphStepChanged = useMemo(
        () => !!graphStep && snapshotSignature(graphStep.before) !== snapshotSignature(graphStep.after),
        [graphStep],
    );
    const graphNews = graphPolicy.visible && !graphShown && graphStepChanged && graphStep!.id > seenGraphStep;

    // Helper function to convert flat file list to tree structure
    const getFileTree = (files: Array<{ name: string; path: string }>): FileTreeNode => {
        const root: FileTreeNode = {
            name: "/",
            path: "/",
            isDirectory: true,
            children: {},
        };

        // Sort files to ensure parent directories are processed before their children
        const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path));

        for (const file of sortedFiles) {
            // Split path into segments
            const segments = file.path.split("/").filter(Boolean);

            if (segments.length === 0) continue; // Skip root

            const fileName = segments.pop() ?? "";

            // Navigate to the correct directory
            let currentDir = root;
            for (const segment of segments) {
                // Create directory if it doesn't exist
                if (!currentDir.children[segment]) {
                    currentDir.children[segment] = {
                        name: segment,
                        path: `${currentDir.path === "/" ? "" : currentDir.path}/${segment}`,
                        isDirectory: true,
                        children: {},
                    };
                }
                currentDir = currentDir.children[segment]!;
            }

            // Add file to the directory
            currentDir.children[fileName] = {
                name: fileName,
                path: file.path,
                isDirectory: false,
                children: {},
            };
        }

        return root;
    };

    /**
     * Where a file stands with Git, as a chip on its row.
     *
     * The file tree used to say only that a file existed, which is the one thing you can already
     * see — meanwhile the thing the whole stage is teaching, that a change moves folder -> staged ->
     * committed, was visible only by typing `git status`. A clean file gets no chip at all: silence
     * is the honest signal for "nothing to do here", and a row of "committed" badges would drown
     * the two files that actually need attention.
     */
    const FileStatusChip = ({ status }: { status?: FileStatus }) => {
        if (!status || status === "committed") return null;

        const tone: Record<string, string> = {
            staged: "border-gm-lime-edge text-gm-lime",
            "staged+modified": "border-gm-lime-edge text-gm-lime",
            modified: "border-gm-coral-edge text-gm-coral",
            untracked: "border-gm-line text-gm-ink-dim",
            deleted: "border-gm-coral-edge text-gm-coral",
        };

        const label: Record<string, string> = {
            staged: t("level.staged"),
            "staged+modified": t("level.staged"),
            modified: t("level.modified"),
            untracked: t("level.untracked"),
            deleted: t("level.deleted"),
        };

        return (
            <span className={`gm-chip shrink-0 text-[10px] ${tone[status] ?? "border-gm-line text-gm-ink-dim"}`}>
                {label[status] ?? status}
            </span>
        );
    };

    // Recursive component to render a file tree item
    const FileTreeItem = ({
        item,
        level = 0,
        onEditFile,
        onDeleteFile,
        statusOf,
    }: {
        item: FileTreeNode;
        level?: number;
        onEditFile: (path: string) => void;
        onDeleteFile: (path: string, name: string) => void;
        statusOf: (path: string) => FileStatus | undefined;
    }) => {
        const [isOpen, setIsOpen] = useState(true);

        if (item.isDirectory) {
            // Directory
            const hasChildren = Object.keys(item.children).length > 0;

            return (
                <div className="mb-1">
                    <button
                        type="button"
                        aria-expanded={isOpen}
                        className="text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan active:bg-gm-deep flex min-h-11 w-full cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2 text-start [font-family:var(--font-code)] text-sm transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2"
                        onClick={() => setIsOpen(!isOpen)}>
                        <span className="text-gm-grape-hi" aria-hidden="true">
                            {isOpen ? (
                                <ChevronDown className="h-3.5 w-3.5" />
                            ) : (
                                <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                            )}
                        </span>
                        <Folder className="text-gm-grape-hi h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.name}</span>
                    </button>

                    {isOpen && hasChildren && (
                        <div className="border-gm-line ms-4 border-s ps-2">
                            {Object.values(item.children)
                                .sort((a, b) => {
                                    // Directories first, then files
                                    if (a.isDirectory && !b.isDirectory) return -1;
                                    if (!a.isDirectory && b.isDirectory) return 1;
                                    return a.name.localeCompare(b.name);
                                })
                                .map(child => (
                                    <FileTreeItem
                                        key={child.path}
                                        item={child}
                                        level={level + 1}
                                        onEditFile={onEditFile}
                                        onDeleteFile={onDeleteFile}
                                        statusOf={statusOf}
                                    />
                                ))}
                        </div>
                    )}
                </div>
            );
        } else {
            // File
            return (
                <div className="hover:bg-gm-deep/60 mb-1 flex min-h-11 items-center justify-between gap-2 rounded-[0.7rem] px-2 transition-colors duration-150">
                    <div
                        className="text-gm-ink-soft flex min-w-0 items-center gap-1.5 text-start [font-family:var(--font-code)] text-sm"
                        title={item.path}>
                        <FileIcon className="text-gm-ink-dim h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.name}</span>
                        <FileStatusChip status={statusOf(item.path)} />
                    </div>
                    <div className="flex shrink-0 items-center">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEditFile(item.path)}
                            title={t("level.editFile")}
                            aria-label={t("level.editFile")}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="hover:text-gm-coral"
                            onClick={() => onDeleteFile(item.path, item.name)}
                            title={t("level.deleteFile")}
                            aria-label={t("level.deleteFile")}>
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            );
        }
    };

    // Handle URL query parameters for level selection - HIGHEST PRIORITY
    useEffect(() => {
        if (typeof window !== "undefined") {
            const stageParam = searchParams.get("stage");
            const levelParam = searchParams.get("level");

            if (stageParam && levelParam) {
                const levelNum = parseInt(levelParam);
                if (!isNaN(levelNum)) {
                    // Check if level exists
                    const levelExists = levelManager.getLevel(stageParam, levelNum);
                    if (levelExists) {
                        // Always call handleLevelFromUrl to ensure terminal is correctly initialized
                        // The function already checks if an update is needed internally
                        console.log(`Loading level from URL: ${stageParam}-${levelNum}`);
                        handleLevelFromUrl(stageParam, levelNum);
                        setUrlParamsProcessed(true);
                        levelParamProcessedRef.current = true;
                    }
                }
            } else {
                // No URL params, load from localStorage and sync URL
                console.log("No URL params found, loading from localStorage");
                const progress = progressManager.getProgress();
                if (progress.currentStage && progress.currentLevel) {
                    // Always call to ensure terminal is correctly initialized
                    handleLevelFromUrl(progress.currentStage, progress.currentLevel);
                }
                setUrlParamsProcessed(true);
                // Sync URL to match current state
                syncURLWithCurrentLevel();
            }
        }
    }, [searchParams, levelManager, handleLevelFromUrl, progressManager, syncURLWithCurrentLevel]);

    // Sync URL after level changes (including next level)
    useEffect(() => {
        // Always sync URL when stage or level changes, but only after URL params are processed
        if (urlParamsProcessed) {
            console.log(`Syncing URL: ${currentStage}-${currentLevel}`);
            syncURLWithCurrentLevel();
        }
    }, [currentStage, currentLevel, syncURLWithCurrentLevel, urlParamsProcessed]);

    // Get the current level data with translation
    const levelData: LevelType | null = levelManager.getLevel(currentStage, currentLevel, t);
    const progress = progressManager.getProgress();

    // Stage label for the level header. getStage without a translate function hands back the
    // raw stage, so only the one name key is translated instead of the whole stage tree.
    const stageNameKey = levelManager.getStage(currentStage)?.name;
    const stageName = stageNameKey ? t(stageNameKey) : currentStage;

    // Max points for the difficulty the current stage belongs to
    const currentDifficultyMaxPoints = getDifficultyConfigForStage(currentStage)?.maxPoints ?? 150;
    const currentDifficultyId = getDifficultyForStage(currentStage);
    const currentDifficultyScore = currentDifficultyId
        ? getDifficultyScore(currentDifficultyId, progress.completedLevels)
        : progress.score;

    // Get double XP info
    const isDoubleXpActive = progressManager.isDoubleXpActive();
    const doubleXpHoursLeft = progressManager.getDoubleXpRemainingHours();

    // Reset URL params state when the component unmounts
    useEffect(() => {
        return () => {
            setUrlParamsProcessed(false);
            levelParamProcessedRef.current = false;
        };
    }, []);

    // Update editable files when terminal output changes (indicator of file system changes)
    const updateEditableFiles = useCallback(() => {
        setEditableFiles(getEditableFiles());
    }, [getEditableFiles]);

    useEffect(() => {
        updateEditableFiles();
    }, [updateEditableFiles]);

    // Handle next level navigation and reset story dialog state
    const handleNextLevelWithStory = () => {
        // Call handleNextLevel and check if there's actually a next level
        const nextLevelInfo = handleNextLevel();

        // Only show story dialog if there's actually a next level (not redirecting to home)
        if (nextLevelInfo && nextLevelInfo.stageId && typeof nextLevelInfo.levelId === "number") {
            // Reset the story dialog state when navigating to a new level
            setUserClosedStoryDialog(false);
            if (!isAdvancedMode) {
                setShowStoryDialog(true);
            }
        }
        // If nextLevelInfo is null or undefined, it means difficulty is completed and redirect is happening
    };

    // Story dialog display logic - Reset when levels change or triggered by GameContext
    useEffect(() => {
        if (levelData?.story) {
            if (!userClosedStoryDialog || shouldShowStoryDialog) {
                if (!isAdvancedMode) {
                    setShowStoryDialog(true);
                } else {
                    setShowStoryDialog(false);
                }

                // Reset the trigger flag
                if (shouldShowStoryDialog) {
                    setShouldShowStoryDialog(false);
                }
            }
        } else {
            setShowStoryDialog(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentStage, currentLevel, levelData, isAdvancedMode, userClosedStoryDialog, shouldShowStoryDialog]);

    const handleCloseStoryDialog = () => {
        setShowStoryDialog(false);
        setUserClosedStoryDialog(true);
    };

    // Show a list of user-editable files as a hierarchical tree
    const renderEditableFiles = () => {
        const isGitInitialized = gitRepository.isInitialized();

        if (editableFiles.length === 0) {
            return (
                <div className="mt-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-gm-ink text-sm font-semibold sm:text-base">{t("level.filesToEdit")}</h3>
                        {!isGitInitialized && (
                            <span className="text-gm-coral flex items-center gap-1.5 text-xs font-semibold">
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                {t("level.gitNotInitialized")}
                            </span>
                        )}
                    </div>
                    <p className="text-gm-ink-dim text-sm">No editable files found.</p>
                </div>
            );
        }

        // Create file tree structure for hierarchical view
        const fileTree = getFileTree(editableFiles);

        // Git's view of the same files. getWorkingTreeStatus includes files Git has never been told
        // about, so a brand-new file reads as "untracked" here without anyone running git status.
        const workingTree = gitRepository.getWorkingTreeStatus();
        const statusOf = (path: string): FileStatus | undefined =>
            workingTree[path.startsWith("/") ? path.slice(1) : path];

        const handleEditFile = (path: string) => {
            openFileEditor(path);
        };

        const handleDeleteFile = (path: string, name: string) => {
            if (window.confirm(t("level.confirmDelete").replace("{file}", name))) {
                handleCommand(`rm ${path}`, false);
                updateEditableFiles();
            }
        };

        return (
            <div className="mt-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-gm-ink text-sm font-semibold sm:text-base">{t("level.filesToEdit")}</h3>
                    {!isGitInitialized && (
                        <span className="text-gm-coral flex items-center gap-1.5 text-xs font-semibold">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {t("level.gitNotInitialized")}
                        </span>
                    )}
                </div>
                <div className="gm-inset p-2 sm:p-3">
                    {/* The tree's own root is not rendered: "root" is a node that is always there,
                        always open and never actionable, so it cost every file a level of indent to
                        say nothing. */}
                    {Object.values(fileTree.children)
                        .sort((a, b) => {
                            if (a.isDirectory && !b.isDirectory) return -1;
                            if (!a.isDirectory && b.isDirectory) return 1;
                            return a.name.localeCompare(b.name);
                        })
                        .map(child => (
                            <FileTreeItem
                                key={child.path}
                                item={child}
                                onEditFile={handleEditFile}
                                onDeleteFile={handleDeleteFile}
                                statusOf={statusOf}
                            />
                        ))}
                </div>
            </div>
        );
    };

    // Render the current level's challenge details
    const renderLevelChallenge = () => {
        if (!levelData) {
            return <div className="text-gm-ink-soft">{t("level.notFound")}</div>;
        }

        return (
            <ClientOnly>
                <div className="space-y-6">
                    {/* Header Section — the level title itself lives in the page header above */}
                    <p className="text-gm-ink-soft max-w-[52ch] text-sm leading-relaxed [text-wrap:pretty] sm:text-base">
                        {levelData.description}
                    </p>

                    {/* Objectives Section */}
                    <div className="space-y-3">
                        <h3 className="text-gm-ink text-sm font-semibold sm:text-base">{t("level.objectives")}</h3>
                        <RequirementChecklist
                            items={levelData.objectives.map((objective, index) => {
                                const objectiveNumber = index + 1;
                                const hasObjectiveIds = levelData.requirements.some(
                                    req => req.objectiveId !== undefined,
                                );
                                const isCompleted = hasObjectiveIds
                                    ? levelData.completedObjectives?.includes(objectiveNumber) || false
                                    : levelData.requirements[index]?.id
                                      ? levelData.completedRequirements?.includes(levelData.requirements[index]!.id!) ||
                                        false
                                      : false;

                                return { label: objective, completed: isCompleted };
                            })}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
                        <Button
                            variant="outline"
                            onClick={() => setShowHints(!showHints)}
                            aria-expanded={showHints}
                            className="sm:min-w-[10rem] sm:flex-1">
                            <HelpCircleIcon className="h-4 w-4" aria-hidden="true" />
                            <span className="truncate">{showHints ? t("level.hideHints") : t("level.showHints")}</span>
                        </Button>

                        {levelData?.story && (
                            <Button
                                variant="outline"
                                onClick={() => setShowStoryDialog(true)}
                                className="sm:min-w-[10rem] sm:flex-1">
                                <BookOpen className="h-4 w-4" aria-hidden="true" />
                                <span className="truncate">{t("level.storyButton")}</span>
                            </Button>
                        )}

                        {isLevelCompleted && (
                            <Button onClick={handleNextLevelWithStory} className="sm:min-w-[10rem] sm:flex-1">
                                <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                                <span className="truncate">{t("level.nextLevel")}</span>
                            </Button>
                        )}

                        {isLevelCompleted && <ShareLevelButton className="sm:min-w-[10rem] sm:flex-1" />}
                    </div>

                    {/* The ask for support, small, right after a solved level (it keeps its own schedule). */}
                    <SupportCard enabled={isLevelCompleted} />

                    {/* Hints Section */}
                    {showHints && (
                        <div className="gm-inset mt-1 p-3">
                            <h3 className="text-gm-ink mb-2 flex items-center gap-2 text-sm font-semibold">
                                <HelpCircleIcon className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                                {t("level.hints")}
                            </h3>
                            <ul className="text-gm-ink-soft space-y-2 text-sm">
                                {levelData.hints.map((hint, index) => (
                                    <li key={index} className="flex items-baseline gap-2">
                                        <span className="text-gm-grape-hi flex-shrink-0" aria-hidden="true">
                                            •
                                        </span>
                                        <span>{highlightGitCommands(hint)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* In visual mode the board shows the files, with their Git state, and edits them. */}
                    {!isVisualMode && renderEditableFiles()}
                </div>
            </ClientOnly>
        );
    };

    // How the level is played: typing in the terminal, or playing command cards on a visual board
    // (the Oh My Git! way). Remembered across levels and visits. Not offered while a class hides the
    // graph or makes it view-only, since the cards work on the graph.
    const playModeSwitch = graphPolicy.visualMode ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
            <p aria-hidden="true" className="text-gm-ink-dim hidden text-sm md:block">
                {t("visual.modeLabel")}
            </p>
            <div role="group" aria-label={t("visual.modeLabel")} className="gm-inset flex items-center gap-1 p-1">
                {(
                    [
                        { visual: false, icon: SquareTerminal, label: t("visual.modeTerminal") },
                        { visual: true, icon: Layers, label: t("visual.modeVisual") },
                    ] as const
                ).map(({ visual, icon: Icon, label }) => {
                    const isActive = isVisualMode === visual;
                    return (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => setVisualMode(visual)}
                            title={visual ? t("visual.modeHint") : undefined}
                            className={`focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-3 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 ${
                                isActive
                                    ? "bg-gm-grape text-gm-ink"
                                    : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep"
                            }`}>
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    ) : null;

    return (
        <PageLayout showLevelInfo>
            <div className="container mx-auto p-3 sm:p-4">
                {/* Only there while this level belongs to the class being played. */}
                <ClassBanner />
                {/* Level header: mono metadata for the stage/level coordinates, display face
                        for the level title itself. */}
                <ClientOnly fallback={<div className="mb-4 h-14 sm:mb-6 sm:h-16" />}>
                    {/* The mascot is docked here, in flow, rather than floating over the page: the
                        terminal input is at the bottom and the Next Level button is inside the
                        challenge card, so an overlay would eventually sit on one of them. In the
                        header it reserves its own box and can never cover anything. */}
                    <header className="mb-4 flex items-start justify-between gap-3 sm:mb-6">
                        <div className="min-w-0">
                            <p className="text-gm-ink-dim [font-family:var(--font-code)] text-xs sm:text-sm">
                                {t("level.level")} {currentLevel} · {stageName}
                            </p>
                            <h1 className="font-display text-gm-ink mt-1 text-2xl leading-[1.05] [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                                {levelData?.name ?? t("level.notFound")}
                            </h1>
                        </div>

                        <div className="flex shrink-0 items-start gap-3">
                            <div className="hidden sm:block">{playModeSwitch}</div>
                            <GitMascot
                                isActive={progressManager.getPurchasedItems().includes("git-mascot")}
                                suppressed={isFileEditorOpen || patchSession !== null || shouldShowStoryDialog}
                            />
                        </div>
                    </header>
                </ClientOnly>
                <ProgressBar
                    score={currentDifficultyScore}
                    coins={progress.coins}
                    maxScore={currentDifficultyMaxPoints}
                    isDoubleXpActive={isDoubleXpActive}
                    doubleXpHoursLeft={doubleXpHoursLeft}
                    className="mb-4 sm:mb-6"
                />

                {/* On a phone the switch gets its own row; from `sm` it sits in the header, beside
                    the mascot, so the board starts higher up the page. */}
                <ClientOnly fallback={<div className="mb-3 h-[3.25rem] sm:hidden" />}>
                    {playModeSwitch && <div className="mb-3 sm:hidden">{playModeSwitch}</div>}
                </ClientOnly>

                {/* Mobile-optimized layout: Stack vertically on mobile, side-by-side on desktop.
                    The visual board needs more room than the terminal, so it gets the wider column. */}
                <div
                    className={`grid grid-cols-1 gap-3 sm:gap-4 ${
                        isVisualMode ? "lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" : "lg:grid-cols-2"
                    }`}>
                    {/* Challenge Card - Always show first on mobile for context */}
                    <Card
                        className={`order-1 flex min-w-0 flex-col overflow-hidden lg:order-2 ${
                            isVisualMode ? "lg:h-[760px]" : "lg:h-[580px]"
                        }`}>
                        <CardHeader className="shrink-0 p-3 pb-3 sm:p-5 sm:pb-4">
                            <div className="flex items-center justify-between gap-2">
                                {/* Tab switcher: Challenge ⟷ Visual Git Graph */}
                                <div
                                    role="tablist"
                                    aria-label={t("level.currentChallenge")}
                                    className="gm-inset flex min-w-0 items-center gap-1 p-1">
                                    <button
                                        type="button"
                                        role="tab"
                                        id="level-tab-challenge"
                                        aria-selected={activePanel === "challenge"}
                                        aria-controls="level-panel-challenge"
                                        onClick={() => setActivePanel("challenge")}
                                        className={`focus-visible:outline-gm-cyan flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 sm:px-3 ${
                                            activePanel === "challenge"
                                                ? "bg-gm-grape text-gm-ink"
                                                : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep"
                                        }`}>
                                        <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                                        <span className="truncate">{t("level.tab.challenge")}</span>
                                    </button>
                                    {graphPolicy.visible && (
                                        <button
                                            type="button"
                                            role="tab"
                                            id="level-tab-side"
                                            aria-selected={activePanel === "side"}
                                            aria-controls="level-panel-side"
                                            onClick={() => setActivePanel("side")}
                                            className={`focus-visible:outline-gm-cyan flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 sm:px-3 ${
                                                activePanel === "side"
                                                    ? "bg-gm-grape text-gm-ink"
                                                    : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep"
                                            }`}>
                                            {isVisualMode ? (
                                                <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            ) : (
                                                <GitGraphIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            )}
                                            <span className="truncate">
                                                {isVisualMode ? t("level.tab.log") : t("level.tab.graph")}
                                            </span>
                                            {graphNews && (
                                                <span
                                                    className="bg-gm-lime h-2 w-2 shrink-0 rounded-full"
                                                    role="img"
                                                    aria-label={t("graph.tabNews")}
                                                />
                                            )}
                                        </button>
                                    )}
                                </div>
                                {/* Mode Toggle in top right corner */}
                                <div className="group relative shrink-0">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={toggleAdvancedMode}
                                        aria-pressed={isAdvancedMode}
                                        aria-label={isAdvancedMode ? t("level.techModeOn") : t("level.storyModeOn")}
                                        className={
                                            isAdvancedMode ? "bg-gm-grape text-gm-ink hover:bg-gm-grape" : undefined
                                        }>
                                        {isAdvancedMode ? (
                                            <Code className="h-4 w-4" aria-hidden="true" />
                                        ) : (
                                            <BookOpen className="h-4 w-4" aria-hidden="true" />
                                        )}
                                    </Button>
                                    {/* Hover/focus hint, hidden from screen readers because the
                                            button already carries the same text as its label. */}
                                    <div
                                        aria-hidden="true"
                                        className="border-gm-line bg-gm-deep text-gm-ink absolute end-0 top-full z-(--z-tooltip) mt-2 hidden w-max max-w-[14rem] rounded-[0.85rem] border-2 px-3 py-2 text-xs font-semibold group-focus-within:block group-hover:block">
                                        {isAdvancedMode ? t("level.techModeOn") : t("level.storyModeOn")}
                                    </div>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent
                            className={`min-h-0 flex-grow p-3 pt-0 sm:p-5 sm:pt-0 ${
                                activePanel === "side" ? "flex flex-col overflow-hidden" : "gm-scroll overflow-auto"
                            }`}>
                            {activePanel === "challenge" ? (
                                <div role="tabpanel" id="level-panel-challenge" aria-labelledby="level-tab-challenge">
                                    {renderLevelChallenge()}
                                </div>
                            ) : (
                                <div
                                    role="tabpanel"
                                    id="level-panel-side"
                                    aria-labelledby="level-tab-side"
                                    className="flex min-h-0 flex-1 flex-col">
                                    <ClientOnly>
                                        {isVisualMode ? (
                                            <CommandLog
                                                lines={terminalOutput}
                                                followTail
                                                aria-label={t("level.tab.log")}
                                                className="min-h-[320px] flex-1"
                                            />
                                        ) : (
                                            // The graph and its text twin. From lg the card has a
                                            // fixed height, so the open text takes the graph's place
                                            // there instead of squeezing both; below lg the card
                                            // grows and the text follows the graph.
                                            <GraphTextDescription
                                                className="min-h-0 flex-1"
                                                swapFrom="lg"
                                                graph={
                                                    <LevelVisualizer
                                                        className="min-h-[320px] lg:min-h-0"
                                                        interactive={graphPolicy.interactive}
                                                    />
                                                }
                                            />
                                        )}
                                    </ClientOnly>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Terminal (or the visual board) - Second on mobile, optimized height */}
                    {!urlParamsProcessed ? (
                        <TerminalSkeleton className="order-2 h-[450px] min-w-0 sm:h-[500px] lg:order-1 lg:h-[580px]" />
                    ) : isVisualMode ? (
                        <VisualBoard
                            className="order-2 lg:order-1 lg:h-[760px]"
                            onResetClick={openResetDialog}
                            onNextLevel={handleNextLevelWithStory}
                            graphInteractive={graphPolicy.interactive}
                        />
                    ) : (
                        <Terminal
                            className="order-2 h-[450px] min-w-0 sm:h-[500px] lg:order-1 lg:h-[580px]"
                            onResetClick={openResetDialog}
                        />
                    )}
                </div>

                <FileEditor
                    isOpen={isFileEditorOpen}
                    onClose={() => setIsFileEditorOpen(false)}
                    fileName={currentFile.name}
                    initialContent={currentFile.content}
                    mergetool={currentFile.mergetool}
                />

                <PatchDialog />

                <CommitDialog />
            </div>
            {levelData?.story && (
                <StoryDialog
                    isOpen={showStoryDialog}
                    onClose={handleCloseStoryDialog}
                    story={levelData.story}
                    isAdvancedMode={isAdvancedMode}
                    onToggleAdvancedMode={toggleAdvancedMode}
                />
            )}

            {/* Reset Modal */}
            <Dialog open={showResetModal} onOpenChange={setShowResetModal}>
                <DialogContent
                    onCloseAutoFocus={event => {
                        const target = resetReturnFocus.current;
                        resetReturnFocus.current = null;
                        if (!target?.isConnected) return;
                        event.preventDefault();
                        target.focus();
                    }}>
                    <DialogHeader>
                        <DialogTitle>{t("level.resetOptions")}</DialogTitle>
                        <DialogDescription>{t("level.resetDescription")}</DialogDescription>
                    </DialogHeader>
                    <div className="mt-5 space-y-3">
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => {
                                noteReset();
                                resetCurrentLevel();
                                setShowResetModal(false);
                            }}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            <span className="truncate">{t("level.resetLevel")}</span>
                        </Button>
                        <Button
                            variant="destructive"
                            className="w-full"
                            onClick={() => {
                                if (window.confirm(t("level.resetAllConfirm"))) {
                                    resetAllProgress();
                                    setShowResetModal(false);
                                }
                            }}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            <span className="truncate">{t("level.resetAllProgress")}</span>
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </PageLayout>
    );
}

export default function LevelPage() {
    return (
        <Suspense fallback={<TerminalSkeleton className="h-[580px]" />}>
            <LevelPageContent />
        </Suspense>
    );
}
