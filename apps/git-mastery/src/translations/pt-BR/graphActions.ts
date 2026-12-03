/**
 * What dragging on the commit graph, or tapping a commit, a branch or HEAD, can do (gestures.ts).
 *
 * Every action runs a real command, which the menu prints under the label, so a label says what
 * the player wants ("Merge feature into main") and the hint says what happens to the repository.
 * `{placeholders}` are display-ready: branch names, `C4` commit labels, short hashes. A `.hint…`
 * variant is the hint for a special case of the same command: `Lost` when commits become
 * unreachable, `FastForward` / `UpToDate` when a merge or rebase has little or nothing to do,
 * `Upstream` when `git branch -d` is safe because the branch's upstream has its commits.
 */
const graphActions: Record<string, string> = {
    "graph.action.switch.label": "Mudar para {branch}",
    "graph.action.switch.hint": "O HEAD vai para {branch}, então o seu próximo commit cai lá.",
    "graph.action.switch.hintLost":
        "O HEAD vai para {branch}. Commits que só o HEAD desanexado alcança ficam para trás.",
    "graph.action.switch.hintMerge":
        "Primeiro passo de um merge: depois de ir para {branch}, faça o merge de {source} nela.",
    "graph.action.checkout.label": "Mudar para {branch}",
    "graph.action.checkout.hint": "O HEAD vai para {branch}, então o seu próximo commit cai lá.",
    "graph.action.checkout.hintLost":
        "O HEAD vai para {branch}. Commits que só o HEAD desanexado alcança ficam para trás.",
    "graph.action.checkout.hintMerge":
        "Primeiro passo de um merge: depois de ir para {branch}, faça o merge de {source} nela.",
    "graph.action.detach.label": "Desanexar o HEAD em {commit}",
    "graph.action.detach.hint": "O HEAD aponta direto para {commit}: novos commits ali não pertencem a nenhuma branch.",
    "graph.action.detach.hintLost":
        "O HEAD pula para {commit}. Commits que só o HEAD desanexado alcança ficam para trás.",
    "graph.action.checkout-detach.label": "Desanexar o HEAD em {commit}",
    "graph.action.checkout-detach.hint":
        "O HEAD aponta direto para {commit}: novos commits ali não pertencem a nenhuma branch.",
    "graph.action.checkout-detach.hintLost":
        "O HEAD pula para {commit}. Commits que só o HEAD desanexado alcança ficam para trás.",
    "graph.action.switch-create.label": "Criar uma branch e mudar para ela",
    "graph.action.switch-create.hint": "Começa uma nova branch em {commit} e move o HEAD para ela.",
    "graph.action.checkout-create.label": "Criar uma branch e mudar para ela",
    "graph.action.checkout-create.hint": "Começa uma nova branch em {commit} e move o HEAD para ela.",
    "graph.action.branch-create.label": "Criar uma branch aqui",
    "graph.action.branch-create.hint": "Coloca uma nova branch em {commit}. O HEAD fica onde está.",
    "graph.action.merge.label": "Fazer merge de {source} em {current}",
    "graph.action.merge.hint": "Cria um commit de merge em {current} com dois pais.",
    "graph.action.merge.hintFastForward": "{current} não tem nada novo próprio, então só avança até {source}.",
    "graph.action.merge.hintUpToDate": "{current} já contém {source}: o Git vai responder “Already up to date”.",
    "graph.action.merge-ff.label": "Avançar {branch} até aqui (fast-forward)",
    "graph.action.merge-ff.hint": "{branch} e seus arquivos avançam até {commit}. Não precisa de commit de merge.",
    "graph.action.rebase.label": "Fazer rebase de {current} sobre {target}",
    "graph.action.rebase.hint": "Reaplica por cima de {target}, como cópias novas, os commits que só {current} tem.",
    "graph.action.rebase.hintFastForward":
        "{current} não tem nada que {target} não tenha, então simplesmente vai para {target}.",
    "graph.action.rebase.hintUpToDate": "{current} já está em cima de {target}: não há nada para reaplicar.",
    "graph.action.rebase-onto.label": "Fazer rebase de {branch} sobre {target}",
    "graph.action.rebase-onto.hint": "Muda para {branch} e depois reaplica os commits dela por cima de {target}.",
    "graph.action.rebase-onto.hintFastForward":
        "Muda para {branch}, que não tem nada que {target} não tenha, e a move para {target}.",
    "graph.action.rebase-onto.hintUpToDate": "{branch} já está em cima de {target}: o Git só muda para ela.",
    "graph.action.rebase-onto.hintLost":
        "Muda para {branch} e faz o rebase dela sobre {target}. Commits que só o HEAD desanexado alcança ficam para trás.",
    "graph.action.cherry-pick.label": "Fazer cherry-pick de {commit} em {current}",
    "graph.action.cherry-pick.hint": "Copia a alteração de {commit} para um novo commit em {current}.",
    "graph.action.revert.label": "Reverter {commit}",
    "graph.action.revert.hint":
        "Adiciona em {current} um novo commit que desfaz {commit}. O histórico continua como está.",
    "graph.action.reset-soft.label": "Reset soft de {branch} aqui",
    "graph.action.reset-soft.hint": "{branch} vai para {commit}. Suas alterações continuam preparadas.",
    "graph.action.reset.label": "Reset de {branch} aqui",
    "graph.action.reset.hint":
        "{branch} vai para {commit}. Suas alterações continuam nos seus arquivos, sem estarem preparadas.",
    "graph.action.reset-hard.label": "Reset hard de {branch} aqui",
    "graph.action.reset-hard.hint": "{branch} e seus arquivos pulam para {commit}. Alterações sem commit são perdidas.",
    "graph.action.rebase-interactive.label": "Reescrever o histórico depois de {commit}",
    "graph.action.rebase-interactive.hint":
        "Abre a lista de tarefas dos commits depois de {commit}: reordene, faça squash, reescreva a mensagem ou descarte.",
    "graph.action.branch-force.label": "Mover {branch} para cá",
    "graph.action.branch-force.hint": "Aponta {branch} para {commit} sem mudar para ela.",
    "graph.action.branch-force.hintLost":
        "Aponta {branch} para {commit}. Commits que só {branch} alcançava ficam inalcançáveis.",
    "graph.action.branch-delete.label": "Excluir {branch}",
    "graph.action.branch-delete.hint": "Só o rótulo some: {current} já contém todos os commits dela.",
    "graph.action.branch-delete.hintUpstream":
        "Só o rótulo some: o upstream dela, {upstream}, tem todos os commits dela.",
    "graph.action.branch-force-delete.label": "Excluir {branch} à força",
    "graph.action.branch-force-delete.hint":
        "O Git não a vê como mesclada, mas outras referências ainda alcançam todos os commits dela.",
    "graph.action.branch-force-delete.hintLost": "Commits que só {branch} alcança ficam inalcançáveis.",
    "graph.action.branch-rename.label": "Renomear {branch}",
    "graph.action.branch-rename.hint": "Dá a {branch} um novo nome. Os commits dela continuam exatamente os mesmos.",
    "graph.action.tag.label": "Criar tag em {commit}",
    "graph.action.tag.hint": "Fixa em {commit} um nome que nunca se move.",
    "graph.action.show.label": "Mostrar {commit}",
    "graph.action.show.hint": "Imprime a mensagem e as alterações dele. Nada no repositório muda.",
};

export default graphActions;
