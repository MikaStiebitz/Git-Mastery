// Text description of the commit graph for screen readers.
const graphText: Record<string, string> = {
    "graphText.toggle": "Grafo como texto",
    "graphText.moreBelow": "Hay más abajo",

    "graphText.summary.noRepo": "Todavía no hay un repositorio Git, así que no hay ningún grafo que describir.",
    "graphText.summary.empty": "El repositorio aún no tiene commits; {head} está en {branch}.",
    "graphText.summary.onBranch": "{commits} y {branches}; {head} está en {branch} y apunta a {commit}.",
    "graphText.summary.unborn": "{commits} y {branches}; {head} está en {branch}, que aún no tiene commits.",
    "graphText.summary.detached": "{commits} y {branches}; {head} está desacoplado y apunta a {commit}.",

    "graphText.count.commit.one": "1 commit",
    "graphText.count.commit.other": "{count} commits",
    "graphText.count.branch.zero": "ninguna rama",
    "graphText.count.branch.one": "1 rama",
    "graphText.count.branch.other": "{count} ramas",
    "graphText.count.staged.one": "1 archivo preparado",
    "graphText.count.staged.other": "{count} archivos preparados",
    "graphText.count.changed.one": "1 archivo modificado",
    "graphText.count.changed.other": "{count} archivos modificados",
    "graphText.count.untracked.one": "1 archivo sin seguimiento",
    "graphText.count.untracked.other": "{count} archivos sin seguimiento",
    "graphText.count.conflicted.one": "1 archivo con conflictos",
    "graphText.count.conflicted.other": "{count} archivos con conflictos",

    "graphText.detached": "Desacoplado significa que {head} apunta a un commit, no a una rama.",

    "graphText.branch.tip": "{branch} apunta a {commit}.",
    "graphText.branch.same": "{branch} apunta a {commit}, el mismo commit que {base}.",
    "graphText.branch.merged": "{branch} apunta a {commit} y ya está fusionada en {base}.",
    "graphText.branch.behind": "{branch} apunta a {commit} y va {count} por detrás de {base}.",
    "graphText.branch.forked.one": "{branch} apunta a {commit}, sale de {base} en {fork} y tiene 1 commit propio.",
    "graphText.branch.forked.other":
        "{branch} apunta a {commit}, sale de {base} en {fork} y tiene {count} commits propios.",
    "graphText.branch.unrelated": "{branch} apunta a {commit} y no comparte historial con {base}.",

    "graphText.merge": "{commit} es un commit de fusión que une {parents}.",
    "graphText.merge.more.one": "Y 1 commit de fusión más.",
    "graphText.merge.more.other": "Y {count} commits de fusión más.",

    "graphText.tag": "La etiqueta {tag} marca {commit}.",
    "graphText.tag.more.one": "Y 1 etiqueta más.",
    "graphText.tag.more.other": "Y {count} etiquetas más.",

    "graphText.remote.tip": "{remote} apunta a {commit}.",
    "graphText.remote.same": "{remote} apunta a {commit}, el mismo commit que {branch}.",
    "graphText.remote.ahead": "{remote} apunta a {commit}; {branch} va {count} por delante (aún sin subir).",
    "graphText.remote.behind": "{remote} apunta a {commit}; {branch} va {count} por detrás (aún sin bajar).",
    "graphText.remote.diverged": "{remote} apunta a {commit}; {branch} va {ahead} por delante y {behind} por detrás.",

    "graphText.worktree": "Aún sin commit: {files}.",

    "graphText.log": "Commits, del más reciente al más antiguo:",
    "graphText.commit": "{commit}: {message} ({hash}).",
    "graphText.commitHead": "{commit} ({head}): {message} ({hash}).",
    "graphText.commit.more.one": "Y 1 commit más antiguo.",
    "graphText.commit.more.other": "Y {count} commits más antiguos.",
    "graphText.noMessage": "(sin mensaje)",

    "graphText.list.and": " y ",
    "graphText.list.comma": ", ",
};

export default graphText;
