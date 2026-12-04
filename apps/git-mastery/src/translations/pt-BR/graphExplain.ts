/**
 * The living graph's explain mode ("What happened?"): one sentence per kind of step.
 *
 * `{placeholders}` are filled with styled tokens (a commit as its `C4` label, a branch as a pill, a
 * command in mono), so they stay untranslated. Keys ending in `.one` / `.other` are picked by count
 * (exactly one, anything else); `.none` is the zero case where it reads differently.
 */
const graphExplain: Record<string, string> = {
    "graph.explain.failed": "{command} não funcionou, então nada mudou. O terminal diz o motivo.",
    "graph.explain.init":
        "Você criou um repositório vazio: o HEAD já aponta para {branch}, que passa a existir com o seu primeiro commit.",
    "graph.explain.clone.one":
        "Você clonou o repositório com {count} commit: você trabalha em {branch}, e {remote} lembra onde o remoto está.",
    "graph.explain.clone.other":
        "Você clonou o repositório com todos os {count} commits: você trabalha em {branch}, e {remote} lembra onde o remoto está.",
    "graph.explain.conflict.merge.one":
        "Conflito de merge em {file}: o Git pausou o merge. Corrija o arquivo, prepare-o e conclua com {command}.",
    "graph.explain.conflict.merge.other":
        "Conflitos de merge em {count} arquivos: o Git pausou o merge. Corrija-os, prepare-os e conclua com {command}.",
    "graph.explain.conflict.rebase.one":
        "O rebase parou num conflito em {file}: corrija o arquivo, prepare-o e continue com {command}.",
    "graph.explain.conflict.rebase.other":
        "O rebase parou em conflitos em {count} arquivos: corrija-os, prepare-os e continue com {command}.",
    "graph.explain.conflict.cherryPick.one":
        "O cherry-pick parou num conflito em {file}: corrija o arquivo, prepare-o e continue com {command}.",
    "graph.explain.conflict.cherryPick.other":
        "O cherry-pick parou em conflitos em {count} arquivos: corrija-os, prepare-os e continue com {command}.",
    "graph.explain.conflict.revert.one":
        "O revert parou num conflito em {file}: corrija o arquivo, prepare-o e continue com {command}.",
    "graph.explain.conflict.revert.other":
        "O revert parou em conflitos em {count} arquivos: corrija-os, prepare-os e continue com {command}.",
    "graph.explain.conflict.stash.one":
        "Conflito em {file} ao aplicar o stash: corrija o arquivo e prepare-o. A entrada do stash foi mantida, então nada se perde.",
    "graph.explain.conflict.stash.other":
        "Conflitos em {count} arquivos ao aplicar o stash: corrija-os e prepare-os. A entrada do stash foi mantida, então nada se perde.",
    "graph.explain.conflict.one":
        "Conflito em {file}: corrija o arquivo e depois prepare-o para marcar o conflito como resolvido.",
    "graph.explain.conflict.other":
        "Conflitos em {count} arquivos: corrija-os e depois prepare-os para marcar os conflitos como resolvidos.",
    "graph.explain.rebaseTodo":
        "Rebase interativo iniciado: na lista de tarefas, escolha pick, reword, edit, squash, fixup ou drop para cada commit e depois salve.",
    "graph.explain.abort.merge": "Merge abortado: {branch} e os seus arquivos voltaram ao que eram antes do merge.",
    "graph.explain.abort.rebase":
        "Rebase abortado: {branch} voltou para {commit}, como se o rebase nunca tivesse acontecido.",
    "graph.explain.abort.cherryPick":
        "Cherry-pick abortado: {branch} voltou para {commit}, como se você nunca o tivesse começado.",
    "graph.explain.abort.revert":
        "Revert abortado: {branch} voltou para {commit}, como se você nunca o tivesse começado.",
    "graph.explain.abort.bisect": "Bisect concluído: o HEAD voltou para {commit}, exatamente onde você começou.",
    "graph.explain.abort.quit":
        "O Git esqueceu a operação inacabada, mas deixou o HEAD, as suas branches e os seus arquivos exatamente onde estão.",
    "graph.explain.abort.skip":
        "Esse commit foi pulado: o Git deixou as alterações dele de fora e terminou; todo o resto continua como está.",
    "graph.explain.other.bisectStart":
        "Bisect iniciado: marque um commit bom e um ruim, e o Git faz checkout dos commits do meio para você testar.",
    "graph.explain.initialCommit":
        "Seu primeiro commit {commit}: a branch {branch} agora existe e aponta para ele, e o HEAD está em {branch}.",
    "graph.explain.commit.one":
        "Novo commit {commit} em {branch}: a branch foi de {from} para {to}, e o HEAD foi junto.",
    "graph.explain.commit.other":
        "{count} novos commits em {branch}: a branch foi de {from} para {to}, e o HEAD foi junto.",
    "graph.explain.commit.rewritten":
        "O novo commit {commit} substitui a ponta de {branch}: a branch agora aponta para ele, em vez de {from}.",
    "graph.explain.detachedCommit.one":
        "Novo commit {commit} com o HEAD desanexado: nenhuma branch aponta para ele, então crie uma com {command} antes de sair daí.",
    "graph.explain.detachedCommit.other":
        "{count} novos commits com o HEAD desanexado: nenhuma branch aponta para eles, então crie uma com {command} antes de sair daí.",
    "graph.explain.detachedCommit.rebase":
        "Novo commit {commit} com o rebase pausado: {command} o leva para a branch que sofreu o rebase.",
    "graph.explain.amend":
        "Commit corrigido: {new} substitui {old} em {branch}. Um commit nunca muda, então o Git criou um novo, com outro id.",
    "graph.explain.merge":
        "O commit de merge {commit} traz {source} para {branch}: ele tem dois pais, {first} e {second}.",
    "graph.explain.merge.octopus":
        "Merge octopus {commit}: {count} linhas de histórico foram unidas a {branch} num único commit.",
    "graph.explain.merge.pending":
        "O merge está preparado, mas não commitado: as alterações mescladas estão preparadas, e {command} conclui o merge.",
    "graph.explain.cherryPick.one":
        "Cherry-pick de {source}: {commit} em {branch} é uma cópia com as mesmas alterações, mas com um id novo.",
    "graph.explain.cherryPick.other":
        "Cherry-pick de {count} commits para {branch}: cada um é uma cópia com as mesmas alterações, mas com um id novo.",
    "graph.explain.cherryPick.unknown":
        "Cherry-pick concluído: {commit} em {branch} traz as alterações escolhidas como um novo commit, com um id novo.",
    "graph.explain.cherryPick.empty":
        "O cherry-pick parou: {branch} já tem essas alterações, então a cópia ficaria vazia. Pule-o com {first} ou mantenha-o mesmo assim com {second}.",
    "graph.explain.revert.one":
        "Revert de {source}: o novo commit {commit} desfaz as alterações dele. O histórico continua intacto, nada foi apagado.",
    "graph.explain.revert.other":
        "{count} novos commits em {branch} desfazem alterações anteriores. O histórico continua intacto, nada foi apagado.",
    "graph.explain.revert.unknown":
        "O novo commit {commit} em {branch} desfaz um commit anterior. O histórico continua intacto, nada foi apagado.",
    "graph.explain.revert.empty":
        "O revert parou: essas alterações já foram desfeitas em {branch}, então o novo commit ficaria vazio. Pule-o com {first} ou mantenha-o mesmo assim com {second}.",
    "graph.explain.revert.pending":
        "O revert está preparado, mas não commitado: as alterações que desfazem o commit estão preparadas, e {command} as registra.",
    "graph.explain.fastForward":
        "Fast-forward: {branch} simplesmente avançou de {from} para {to}. Não foi preciso criar um novo commit.",
    "graph.explain.rebase.one":
        "Rebase de {branch} sobre {onto}: o commit dela foi reaplicado como uma cópia com um id novo, e o original fica para trás.",
    "graph.explain.rebase.other":
        "Rebase de {branch} sobre {onto}: os {count} commits dela foram reaplicados como cópias com ids novos, e os originais ficam para trás.",
    "graph.explain.rebase.root.one":
        "Rebase de {branch} desde a raiz: o commit dela foi reaplicado como uma cópia com um id novo, e o original fica para trás.",
    "graph.explain.rebase.root.other":
        "Rebase de {branch} desde a raiz: todos os {count} commits foram reaplicados como cópias com ids novos, e os originais ficam para trás.",
    "graph.explain.rebase.none":
        "Rebase concluído: não sobrou nenhum commit para reaplicar, então {branch} agora aponta direto para {to}.",
    "graph.explain.rebase.paused":
        "O rebase pausou em {commit} com o HEAD desanexado: altere o que precisar e continue com {command}.",
    "graph.explain.rebase.unchanged":
        "Rebase concluído: todos os commits ficaram exatamente como estavam, então {branch} ainda aponta para {commit} e o histórico não mudou.",
    "graph.explain.reset.soft.none":
        "Reset soft: {branch} foi de {from} para {to}. As alterações do meio ficam preparadas, e nenhum commit se perdeu.",
    "graph.explain.reset.soft.one":
        "Reset soft: {branch} foi de {from} para {to}, e as alterações do meio ficam preparadas. {count} commit agora está inalcançável, mas o reflog ainda o tem.",
    "graph.explain.reset.soft.other":
        "Reset soft: {branch} foi de {from} para {to}, e as alterações do meio ficam preparadas. {count} commits agora estão inalcançáveis, mas o reflog ainda os tem.",
    "graph.explain.reset.mixed.none":
        "Reset: {branch} foi de {from} para {to}. As alterações do meio continuam nos seus arquivos, só que não preparadas. Nenhum commit se perdeu.",
    "graph.explain.reset.mixed.one":
        "Reset: {branch} foi de {from} para {to}, e as alterações do meio ficam nos seus arquivos, sem preparação. {count} commit agora está inalcançável, mas o reflog ainda o tem.",
    "graph.explain.reset.mixed.other":
        "Reset: {branch} foi de {from} para {to}, e as alterações do meio ficam nos seus arquivos, sem preparação. {count} commits agora estão inalcançáveis, mas o reflog ainda os tem.",
    "graph.explain.reset.hard.none":
        "Reset hard: {branch} foi de {from} para {to}, e os seus arquivos agora coincidem exatamente com ela. Nenhum commit se perdeu.",
    "graph.explain.reset.hard.one":
        "Reset hard: {branch} foi de {from} para {to}, e os seus arquivos coincidem exatamente com ela. {count} commit agora está inalcançável, só o reflog ainda o tem.",
    "graph.explain.reset.hard.other":
        "Reset hard: {branch} foi de {from} para {to}, e os seus arquivos coincidem exatamente com ela. {count} commits agora estão inalcançáveis, só o reflog ainda os tem.",
    "graph.explain.reset.none": "{branch} foi de {from} para {to} sem um novo commit. Nenhum commit se perdeu.",
    "graph.explain.reset.one":
        "{branch} foi de {from} para {to} sem um novo commit. {count} commit agora está inalcançável, mas o reflog ainda o tem.",
    "graph.explain.reset.other":
        "{branch} foi de {from} para {to} sem um novo commit. {count} commits agora estão inalcançáveis, mas o reflog ainda os tem.",
    "graph.explain.pull.unborn.one":
        "Pull de {count} commit: {branch} ainda não existia, então o Git a criou em {to}, igual a {remote}.",
    "graph.explain.pull.unborn.other":
        "Pull de {count} commits: {branch} ainda não existia, então o Git a criou em {to}, igual a {remote}.",
    "graph.explain.pull.merge":
        "Pull feito: o Git fez fetch de {remote} e o mesclou em {branch} com o novo commit de merge {commit}.",
    "graph.explain.pull.ff.one":
        "Pull de {count} commit: o Git fez fetch de {remote} e avançou {branch} de {from} para {to} com fast-forward.",
    "graph.explain.pull.ff.other":
        "Pull de {count} commits: o Git fez fetch de {remote} e avançou {branch} de {from} para {to} com fast-forward.",
    "graph.explain.pull.rebase.one":
        "Pull com rebase: o Git fez fetch de {remote} e reaplicou o seu commit por cima dele, como uma cópia com um id novo.",
    "graph.explain.pull.rebase.other":
        "Pull com rebase: o Git fez fetch de {remote} e reaplicou os seus {count} commits por cima dele, como cópias com ids novos.",
    "graph.explain.pull.rebase.none":
        "Pull com rebase: {remote} já tinha as suas alterações, então {branch} agora simplesmente aponta para {to}.",
    "graph.explain.fetch.one":
        "Fetch de {count} novo commit: {remote} agora aponta para {to}. Suas próprias branches não se moveram.",
    "graph.explain.fetch.other":
        "Fetch de {count} novos commits: {remote} agora aponta para {to}. Suas próprias branches não se moveram.",
    "graph.explain.fetch.none":
        "Fetch feito: {remote} agora aponta para {to}, sem precisar de novos commits. Suas próprias branches não se moveram.",
    "graph.explain.fetch.pruned":
        "{remote} sumiu: essa branch não existe mais no remoto, então o Git removeu também a branch de rastreamento remoto dela.",
    "graph.explain.push": "Push de {branch}: o remoto agora tem os seus commits, e {remote} foi de {from} para {to}.",
    "graph.explain.push.new": "Push de {branch} pela primeira vez: o remoto agora a tem, e {remote} aponta para {to}.",
    "graph.explain.push.force":
        "Push forçado de {branch}: {remote} pulou de {from} para {to}, e o estado antigo da branch no remoto foi sobrescrito.",
    "graph.explain.push.delete":
        "Branch excluída no remoto: {remote} sumiu, e as suas branches locais não foram tocadas.",
    "graph.explain.push.many":
        "Push de {count} branches: as branches de rastreamento remoto delas agora coincidem com as suas locais.",
    "graph.explain.other.remoteConfig":
        "Você mudou as configurações de um remoto, então o Git atualizou também as branches de rastreamento remoto dele. Nada mudou no remoto em si.",
    "graph.explain.createSwitch":
        "Nova branch {branch} em {commit}, e você está nela: é só um rótulo novo, nenhum commit foi copiado.",
    "graph.explain.branchCreate":
        "Nova branch {branch} em {commit}: é só um rótulo novo, nenhum commit foi copiado. O HEAD continua onde estava.",
    "graph.explain.switch":
        "Mudou para {branch}: o HEAD agora aponta para ela, e os seus arquivos mostram o estado de {commit}.",
    "graph.explain.switch.same":
        "Mudou para {branch}: ela está no mesmo commit {commit}, então só o HEAD mudou e os seus arquivos continuaram iguais.",
    "graph.explain.switch.unborn":
        "O HEAD agora aponta para {branch}, que ainda não tem commits: o seu próximo commit a cria.",
    "graph.explain.switch.forced":
        "Mudou para {branch} e a moveu de {from} para {to}: o HEAD e os seus arquivos foram junto.",
    "graph.explain.switch.lost.one":
        "Mudou para {branch} e deixou {commit} para trás: nenhuma branch leva a ele, então agora está inalcançável. O reflog ainda o tem.",
    "graph.explain.switch.lost.other":
        "Mudou para {branch} e deixou {count} commits para trás: nenhuma branch leva a eles, então agora estão inalcançáveis. O reflog ainda os tem.",
    "graph.explain.detach":
        "O HEAD agora está desanexado em {commit}: você está num commit, e não numa branch, então novos commits não pertenceriam a nenhuma branch.",
    "graph.explain.detach.move":
        "O HEAD foi de {from} para {to} e continua desanexado: nenhuma branch se move junto com ele.",
    "graph.explain.detach.move.lost.one":
        "O HEAD foi de {from} para {to} e deixou {commit} para trás: nenhuma branch leva a ele, então agora está inalcançável. O reflog ainda o tem.",
    "graph.explain.detach.move.lost.other":
        "O HEAD foi de {from} para {to} e deixou {count} commits para trás: nenhuma branch leva a eles, então agora estão inalcançáveis. O reflog ainda os tem.",
    "graph.explain.detach.bisect":
        "O bisect fez checkout de {commit} para você: teste-o e depois marque com {first} ou {second}.",
    "graph.explain.branchForce":
        "{branch} foi de {from} para {to} sem sofrer checkout: uma branch é só um rótulo que você pode mover para qualquer lugar.",
    "graph.explain.branchForce.lost.one":
        "{branch} foi de {from} para {to} sem sofrer checkout. {count} commit agora está inalcançável, mas o reflog ainda o tem.",
    "graph.explain.branchForce.lost.other":
        "{branch} foi de {from} para {to} sem sofrer checkout. {count} commits agora estão inalcançáveis, mas o reflog ainda os tem.",
    "graph.explain.branchDelete":
        "Branch {branch} excluída: só o rótulo se foi, os commits dela continuam alcançáveis.",
    "graph.explain.branchDelete.lost.one":
        "Branch {branch} excluída, e com ela o único caminho até {commit}: esse commit agora está inalcançável.",
    "graph.explain.branchDelete.lost.other":
        "Branch {branch} excluída: {count} commits agora estão inalcançáveis, pois nenhuma branch nem tag leva mais a eles.",
    "graph.explain.branchDelete.remote":
        "Branch de rastreamento remoto {remote} excluída: só a sua cópia local desse rótulo se foi, a branch no remoto não foi tocada.",
    "graph.explain.branchRename":
        "{old} agora se chama {new}: continua sendo o mesmo commit {commit}, só o rótulo mudou.",
    "graph.explain.tagCreate":
        "A tag {tag} agora marca {commit}: ao contrário de uma branch, ela fica parada quando você faz commit.",
    "graph.explain.tagCreate.moved":
        "A tag {tag} agora marca {to} em vez de {from}: tags normalmente nunca se movem, então foi preciso forçar.",
    "graph.explain.tagDelete": "Tag {tag} excluída: o commit {commit} em si não foi tocado.",
    "graph.explain.tagDelete.lost.one":
        "Tag {tag} excluída: ela era o único caminho até {commit}, então esse commit agora está inalcançável.",
    "graph.explain.tagDelete.lost.other":
        "Tag {tag} excluída: nada mais leva aos {count} commits dela, então agora estão inalcançáveis.",
    "graph.explain.stashPush":
        "Stash feito: suas alterações sem commit foram postas de lado e os seus arquivos estão limpos de novo. {command} as traz de volta.",
    "graph.explain.stashPop":
        "Suas alterações do stash voltaram para os seus arquivos, e a entrada do stash deixou de existir.",
    "graph.explain.stashPop.apply":
        "Suas alterações do stash voltaram para os seus arquivos, e a entrada também continua no stash.",
    "graph.explain.stashDrop.one": "Uma entrada do stash foi excluída: as alterações que havia nela se foram.",
    "graph.explain.stashDrop.other":
        "{count} entradas do stash foram excluídas: as alterações que havia nelas se foram.",
    "graph.explain.stage.one":
        "{file} agora está preparado: ele entra no seu próximo commit. O histórico ainda não mudou.",
    "graph.explain.stage.other":
        "{count} arquivos agora estão preparados: eles entram no seu próximo commit. O histórico ainda não mudou.",
    "graph.explain.stage.removed.one":
        "A remoção de {file} está preparada: o seu próximo commit não contém mais o arquivo, mas os commits antigos ainda o têm.",
    "graph.explain.stage.removed.other":
        "A remoção de {count} arquivos está preparada: o seu próximo commit não os contém mais, mas os commits antigos ainda os têm.",
    "graph.explain.unstage.one":
        "{file} não está mais preparado: as suas alterações continuam no arquivo, só não vão entrar no próximo commit.",
    "graph.explain.unstage.other":
        "{count} arquivos não estão mais preparados: as suas alterações continuam nos arquivos, só não vão entrar no próximo commit.",
    "graph.explain.unstage.removed.one":
        "{file} não é mais excluído pelo seu próximo commit. O arquivo continua faltando no disco, então agora conta como uma alteração não preparada.",
    "graph.explain.unstage.removed.other":
        "{count} arquivos não são mais excluídos pelo seu próximo commit. Eles continuam faltando no disco, então agora contam como alterações não preparadas.",
    "graph.explain.unstage.tracked.one":
        "{file} voltou a ser rastreado: o seu próximo commit o mantém em vez de excluí-lo, e o arquivo no disco não mudou.",
    "graph.explain.unstage.tracked.other":
        "{count} arquivos voltaram a ser rastreados: o seu próximo commit os mantém em vez de excluí-los, e os arquivos no disco não mudaram.",
    "graph.explain.discard.one":
        "Suas alterações em {file} foram descartadas: ele voltou à última versão preparada ou commitada. Não há como desfazer.",
    "graph.explain.discard.other":
        "Suas alterações em {count} arquivos foram descartadas: eles voltaram à última versão preparada ou commitada. Não há como desfazer.",
    "graph.explain.deleted.one":
        "{file} foi excluído: o Git nunca o rastreou, então nenhum commit tem uma cópia. Não há como desfazer.",
    "graph.explain.deleted.other":
        "{count} arquivos não rastreados foram excluídos: o Git nunca os rastreou, então nenhum commit tem uma cópia. Não há como desfazer.",
    "graph.explain.patch.stage":
        "{command} preparou as alterações que você escolheu: elas entram no seu próximo commit. O que você pulou continua nos seus arquivos, sem preparação.",
    "graph.explain.patch.unstage":
        "{command} tirou da área de staging as alterações que você escolheu: elas continuam nos seus arquivos, só não entram no seu próximo commit.",
    "graph.explain.patch.discard":
        "{command} jogou fora as alterações que você escolheu: elas sumiram dos seus arquivos para sempre. O que você pulou continua lá.",
    "graph.explain.worktree.one":
        "{file} foi alterado na sua árvore de trabalho: o Git o vê, mas nada está preparado nem commitado ainda.",
    "graph.explain.worktree.other":
        "{count} arquivos foram alterados na sua árvore de trabalho: o Git os vê, mas nada está preparado nem commitado ainda.",
    "graph.explain.worktree.new.one":
        "{file} é um arquivo novo no seu diretório de trabalho: o Git o vê, mas não o rastreia até você prepará-lo.",
    "graph.explain.worktree.new.other":
        "Há {count} arquivos novos no seu diretório de trabalho: o Git os vê, mas não os rastreia até você prepará-los.",
    "graph.explain.worktree.unchanged":
        "{command} não mudou o que o Git vê: os mesmos arquivos contam como alterados de antes, e o histórico não foi tocado.",
    "graph.explain.cd":
        "Agora você está em {folder}: os comandos do Git funcionam neste repositório a partir daqui. Commits, branches e arquivos não mudaram.",
    "graph.explain.cd.moved":
        "O terminal foi para {folder}. Os comandos do Git só funcionam dentro de um repositório, e nada no repositório mudou.",
    "graph.explain.cd.noRepo": "Agora você está em {folder}. Ainda não há um repositório: {command} cria um bem aqui.",
    "graph.explain.readOnly": "{command} só olha: mostrou algo a você e não mudou nada no repositório.",
    "graph.explain.readOnly.noop": "Nada mudou: {command} deixou commits, branches e arquivos exatamente como estavam.",
    "graph.explain.readOnly.nothing": "Nada mudou: commits, branches e arquivos estão exatamente como estavam.",
    "graph.explain.other": "Seu comando mudou o repositório: a lista abaixo mostra exatamente o que se moveu.",
};

export default graphExplain;
