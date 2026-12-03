// Reflog Rescue minigame.
//
// Placeholders: {hash}, {selector} (HEAD@{n}), {branch}, {copy} and the counters are filled in by
// the component and rendered as code where they are Git's own words. Text in `backticks` renders
// as code, isolated left-to-right so an RTL sentence cannot mirror `HEAD@{1}` or move the dash of
// `-m`. Commands, flags, hashes and Git's own messages stay in backticks in every language, and
// commit subjects stay in English: they are what Git prints.
const reflogRescue: Record<string, string> = {
    "minigame.reflogRescue.name": "Reflog Rescue",
    "minigame.reflogRescue.description":
        "Encontre o commit perdido no reflog com o menor número de jogadas possível e depois traga-o de volta",
    "minigame.reflogRescue.category": "Recuperação",
    "minigame.reflogRescue.intro.pitch":
        "Cinco acidentes de Git, cinco commits perdidos. Leia o reflog, descubra o que sumiu com o menor número de jogadas possível e escolha o comando que o traz de volta.",
    "minigame.reflogRescue.intro.read":
        "Leia primeiro: as mensagens do reflog entregam a maioria dos commits perdidos.",
    "minigame.reflogRescue.intro.inspect":
        "Inspecionar uma entrada com `git show` custa uma jogada. Um palpite errado também.",
    "minigame.reflogRescue.intro.rescue":
        "Achou? Escolha o comando que o traz de volta. Um resgate rápido e certeiro rende um pequeno bônus.",
    "minigame.reflogRescue.intro.meta": "{rounds} rodadas · até {max} pontos",
    "minigame.reflogRescue.intro.path": "Trilha de aprendizado: {path}",
    "minigame.reflogRescue.start": "Começar o resgate",
    "minigame.reflogRescue.hud.round": "Rodada {round} de {total}",
    "minigame.reflogRescue.hud.moves": "Jogadas nesta rodada: {moves}",
    "minigame.reflogRescue.hud.bonus": "Bônus de velocidade: {seconds} segundos restantes",
    "minigame.reflogRescue.hud.score": "Pontos: {score}",
    "minigame.reflogRescue.reflog": "Entradas do reflog",
    "minigame.reflogRescue.entry.inspected": "inspecionada",
    "minigame.reflogRescue.entry.wrong": "não é o commit perdido",
    "minigame.reflogRescue.entry.found": "o commit perdido",
    "minigame.reflogRescue.console.idle": "Escolha uma entrada. Inspecione-a ou aponte-a, se você já souber.",
    "minigame.reflogRescue.console.ready": "{selector} está selecionada. Inspecioná-la custa uma jogada.",
    "minigame.reflogRescue.console.announce": "{selector} inspecionada: “{subject}”, {date}, {summary}.",
    "minigame.reflogRescue.action.inspect": "Inspecionar {selector} com git show. Custa uma jogada.",
    "minigame.reflogRescue.action.cost": "+1 jogada",
    "minigame.reflogRescue.action.shown": "mostrada",
    "minigame.reflogRescue.action.pick": "Este é o commit perdido",
    "minigame.reflogRescue.wrongPick": "{selector} não é ele.",
    "minigame.reflogRescue.why.current": "{hash} é onde o HEAD está agora, então não está perdido.",
    "minigame.reflogRescue.why.reachable": "{hash} ainda está em {branch}, então nada se perdeu ali.",
    "minigame.reflogRescue.why.rewritten":
        "{hash} é a cópia antiga de um commit que o rebase reaplicou como {copy}. As alterações dele continuam em {branch}.",
    "minigame.reflogRescue.found.title": "Achou: {selector} é o commit perdido.",
    "minigame.reflogRescue.found.perfect": "Direto do reflog, sem desperdiçar nenhuma jogada.",
    "minigame.reflogRescue.found.moves": "Encontrado em {moves} jogadas.",
    "minigame.reflogRescue.rescue.question": "Qual comando o traz de volta?",
    "minigame.reflogRescue.rescue.right": "Resgatado!",
    "minigame.reflogRescue.rescue.wrong": "Isso não vai resgatá-lo.",
    "minigame.reflogRescue.rescue.answer": "O resgate:",
    "minigame.reflogRescue.points": "+{points} pontos",
    "minigame.reflogRescue.score.base": "{points} base",
    "minigame.reflogRescue.score.moves": "{points} jogadas extras",
    "minigame.reflogRescue.score.wrong": "{points} comando errado",
    "minigame.reflogRescue.score.floor": "{points} mínimo",
    "minigame.reflogRescue.score.speed": "{points} bônus de velocidade",
    "minigame.reflogRescue.next": "Próximo acidente",
    "minigame.reflogRescue.toResults": "Ver os resultados",
    "minigame.reflogRescue.results.title": "Relatório de resgate",
    "minigame.reflogRescue.results.outOf": "de {max} pontos",
    "minigame.reflogRescue.results.moves.one": "1 jogada",
    "minigame.reflogRescue.results.moves.other": "{moves} jogadas",
    "minigame.reflogRescue.results.rescued": "resgatado",
    "minigame.reflogRescue.results.missed": "comando errado",
    "minigame.reflogRescue.verdict.flawless":
        "Impecável. Todos os commits encontrados direto no reflog e trazidos de volta com o comando certo.",
    "minigame.reflogRescue.verdict.solid": "Resgates sólidos. Alguns desvios, mas você se vira bem com o reflog.",
    "minigame.reflogRescue.verdict.learning":
        "Cada desvio ensina você o reflog. Jogue de novo e leia as mensagens antes de inspecionar.",
    "minigame.reflogRescue.graph.lost":
        "Grafo de commits: o commit perdido fica solto ao lado de {branch}, sem nada apontando para ele.",
    "minigame.reflogRescue.graph.rescued.extend": "Grafo de commits: {branch} avançou até o commit resgatado.",
    "minigame.reflogRescue.graph.rescued.move":
        "Grafo de commits: {branch} andou para o lado, até o commit resgatado, e a antiga ponta dela ficou solta.",
    "minigame.reflogRescue.graph.rescued.copy":
        "Grafo de commits: uma cópia do commit perdido, {copy}, é a nova ponta de {branch}. O original continua solto.",
    "minigame.reflogRescue.graph.rescued.branch":
        "Grafo de commits: a nova branch {branch} guarda o commit resgatado, e o HEAD continua onde estava.",
    "minigame.reflogRescue.s.resetTooFar.title": "Um HEAD~ a mais",
    "minigame.reflogRescue.s.resetTooFar.story":
        "Você queria descartar o seu commit de debug com `git reset --hard HEAD~1`, mas digitou `HEAD~2`. O formulário de pagamento que você tinha acabado de terminar foi junto.",
    "minigame.reflogRescue.s.resetTooFar.goal": "Encontre “Add payment form”.",
    "minigame.reflogRescue.s.resetTooFar.why.debug":
        "{hash} é o commit de debug que você queria eliminar. Deixe-o perdido.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToLost":
        "A branch `main` volta para o formulário de pagamento, e o commit de debug que você queria eliminar continua eliminado.",
    "minigame.reflogRescue.s.resetTooFar.opt.resetToDebug":
        "Isso traz o commit de debug de volta também, porque `HEAD@{1}` é o commit de debug. Você estaria de volta ao ponto de partida.",
    "minigame.reflogRescue.s.resetTooFar.opt.revert":
        "O `git revert` adiciona um novo commit que desfaz “Update checkout copy”. Nada volta.",
    "minigame.reflogRescue.s.resetTooFar.opt.checkout":
        "Você veria o commit com o HEAD desanexado, mas a `main` continuaria apontando para o errado.",
    "minigame.reflogRescue.s.deletedBranch.title": "Excluída antes do merge",
    "minigame.reflogRescue.s.deletedBranch.story":
        "Arrumando a casa, você excluiu `feature/search` à força com `git branch -D`. Ela nunca foi mesclada: dois commits de trabalho na busca se foram.",
    "minigame.reflogRescue.s.deletedBranch.goal":
        "Encontre a ponta da `feature/search`, o último commit que você fez nela.",
    "minigame.reflogRescue.s.deletedBranch.why.notTip":
        "{hash} estava na `feature/search`, mas não é a ponta. Se você o resgatar, “Add search filters” continua perdido.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtTip":
        "A branch volta exatamente onde estava, com os dois commits.",
    "minigame.reflogRescue.s.deletedBranch.opt.checkoutNew":
        "Isso começa uma branch nova a partir da `main`, sem nada do trabalho da busca.",
    "minigame.reflogRescue.s.deletedBranch.opt.resetMain":
        "Isso arrasta a `main` para o trabalho de busca não mesclado e joga fora “Bump version to 2.3.1”.",
    "minigame.reflogRescue.s.deletedBranch.opt.branchAtOlder":
        "Quase, mas `0b8c5d2` é o commit mais antigo. A branch voltaria sem “Add search filters”.",
    "minigame.reflogRescue.s.greedyAmend.title": "O amend ganancioso",
    "minigame.reflogRescue.s.greedyAmend.story":
        "Você queria fazer o commit do reset de senha como um novo commit, mas digitou `git commit --amend`. O seu commit “Add login form” foi engolido.",
    "minigame.reflogRescue.s.greedyAmend.goal": "Encontre “Add login form” como era antes do amend.",
    "minigame.reflogRescue.s.greedyAmend.why.amended":
        "{hash} é o commit alterado pelo amend, o que você tem agora. Você precisa da versão de antes do amend.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetSoft":
        "A branch `auth` volta ao commit do formulário de login, e o reset de senha continua preparado, pronto para um commit próprio.",
    "minigame.reflogRescue.s.greedyAmend.opt.resetHard":
        "O formulário de login volta, mas o `--hard` joga fora as alterações do reset de senha.",
    "minigame.reflogRescue.s.greedyAmend.opt.revert":
        "Isso desfaz o commit alterado inteiro, formulário de login incluído.",
    "minigame.reflogRescue.s.greedyAmend.opt.amendAgain":
        "Fazer amend de novo só reescreve o commit mais uma vez. O original continua perdido.",
    "minigame.reflogRescue.s.droppedInRebase.title": "Uma linha a mais",
    "minigame.reflogRescue.s.droppedInRebase.story":
        "Durante o `git rebase -i origin/main`, você apagou uma linha a mais da lista de tarefas. O rebase terminou sem dizer nada, e “Add CSV export” sumiu.",
    "minigame.reflogRescue.s.droppedInRebase.goal": "Encontre o commit original “Add CSV export”.",
    "minigame.reflogRescue.s.droppedInRebase.opt.cherryPick":
        "O `git cherry-pick` reaplica o commit descartado como um novo commit em cima de `report`, como se você nunca tivesse apagado a linha.",
    "minigame.reflogRescue.s.droppedInRebase.opt.abort":
        "O rebase já terminou, então não há nada para abortar. O Git só responde `No rebase in progress?`.",
    "minigame.reflogRescue.s.droppedInRebase.opt.resetHard":
        "Isso volta a `report` para o commit da exportação CSV de antes do rebase: o rebase e “Add chart legend” somem.",
    "minigame.reflogRescue.s.droppedInRebase.opt.revert":
        "O `git revert` desfaz um commit que está na sua branch, e a exportação CSV não está na `report`. Não há nada para desfazer, e nada volta.",
    "minigame.reflogRescue.s.detachedHead.title": "Deixado para trás com o HEAD desanexado",
    "minigame.reflogRescue.s.detachedHead.story":
        "Para testar um hotfix, você fez checkout da tag `v2.0.0` e commitou a correção ali mesmo. Depois o `git switch main` avisou que você estava deixando um commit para trás. Você não leu.",
    "minigame.reflogRescue.s.detachedHead.goal": "Encontre o commit que você fez enquanto o HEAD estava desanexado.",
    "minigame.reflogRescue.s.detachedHead.opt.branchAtFix":
        "Uma branch dá um nome à correção, então ela não se perde de novo. O próprio aviso do Git sugere exatamente isso.",
    "minigame.reflogRescue.s.detachedHead.opt.switchCreate":
        "Isso cria uma branch a partir da `main`, onde você está agora, e não a partir da sua correção.",
    "minigame.reflogRescue.s.detachedHead.opt.checkoutFix":
        "Você veria a correção de novo, mas com o HEAD desanexado. Ainda nenhuma branch a guarda.",
    "minigame.reflogRescue.s.detachedHead.opt.resetMain":
        "Isso arrasta a `main` de volta para `v2.0.0` mais a correção e joga fora tudo o que veio depois da tag.",
    "minigame.reflogRescue.s.undoneMerge.title": "O reset do pânico",
    "minigame.reflogRescue.s.undoneMerge.story":
        "Você fez o merge da `feature/invoices` na `main` e excluiu a branch. Um teste falhou, você entrou em pânico e rodou `git reset --hard HEAD~1`. O teste era só instável, e agora o merge sumiu.",
    "minigame.reflogRescue.s.undoneMerge.goal": "Encontre o commit de merge.",
    "minigame.reflogRescue.s.undoneMerge.why.branchWork":
        "{hash} era trabalho da branch `feature/invoices`, já excluída. Resgatá-lo traz de volta a branch, não o merge que você desfez.",
    "minigame.reflogRescue.s.undoneMerge.opt.resetToMerge":
        "A branch `main` aponta para o merge de novo, com todos os commits de invoices de volta ao lugar.",
    "minigame.reflogRescue.s.undoneMerge.opt.mergeAgain":
        "A branch foi excluída, então o Git responde `not something we can merge`.",
    "minigame.reflogRescue.s.undoneMerge.opt.revert":
        "O `git revert` desfaz “Fix tax rounding” com um novo commit. O merge continua perdido.",
    "minigame.reflogRescue.s.undoneMerge.opt.cherryPick":
        "Um cherry-pick de um merge falha sem `-m`, e mesmo com ele você teria uma cópia plana em vez do merge de verdade.",
};

export default reflogRescue;
