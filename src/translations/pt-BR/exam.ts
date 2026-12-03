// Final exam: the screens around it, and every exam task (exam.task.<id>.*).
const exam: Record<string, string> = {
    "exam.title": "Prova final",
    "exam.briefing.lead": "Quatro situações reais de Git, um relógio, nenhuma dica. Passe, e o certificado é seu.",
    "exam.rules.time.title": "{minutes} minutos",
    "exam.rules.time.body":
        "Um único relógio para a prova inteira. Ele continua correndo se você recarregar ou sair da página.",
    "exam.rules.tasks.title": "{count} tarefas",
    "exam.rules.tasks.body": "Uma de cada parte do curso. Alterne entre elas quando quiser.",
    "exam.rules.hints.title": "Sem dicas",
    "exam.rules.hints.body":
        "Sem botão de dica, sem checklist que se marca sozinha, sem modo visual. Só você e o terminal.",
    "exam.rules.pass.title": "Passe com {passMark} de {count}",
    "exam.rules.pass.body":
        "Uma tarefa conta assim que o repositório está no estado certo. Qualquer caminho que o Git de verdade aceite vale.",
    "exam.start": "Começar a prova",
    "exam.locked.title": "Libera depois do último nível",
    "exam.locked.body": "Conclua antes todos os níveis deste curso. Você concluiu {done} de {total}.",
    "exam.locked.cta": "Continuar o curso",
    "exam.backToCourse": "Voltar ao curso",
    "exam.best.passed": "Aprovado em {date} · melhor resultado {solved} de {total}",
    "exam.best.notPassed": "Melhor até agora: {solved} de {total} tarefas · tentativas: {attempts}",
    "exam.grandfathered":
        "Seu certificado foi emitido antes de a prova existir e continua válido. Passe na prova e ela será adicionada ao seu certificado.",
    "exam.rail.label": "Seu caminho até o certificado",
    "exam.rail.certificate": "Certificado",
    "exam.rail.stageDone": "{done} de {total} níveis",
    "exam.hud.tasks": "Tarefas da prova",
    "exam.hud.taskButton": "Tarefa {n}: {title}, {state}",
    "exam.hud.solved": "resolvida",
    "exam.hud.open": "em aberto",
    "exam.hud.progress": "{solved} de {total} resolvidas · {passMark} para passar",
    "exam.clock.label": "Tempo restante",
    "exam.clock.lastMinute": "Último minuto",
    "exam.clock.announceFive": "Faltam 5 minutos.",
    "exam.clock.announceOne": "Falta 1 minuto.",
    "exam.submit": "Entregar",
    "exam.task.counter": "Tarefa {n} de {total}",
    "exam.task.goals": "Objetivo",
    "exam.task.solvedTitle": "Resolvida",
    "exam.task.solvedBody": "O repositório está onde deveria estar. Esta tarefa conta.",
    "exam.task.next": "Próxima tarefa",
    "exam.task.reset": "Recomeçar tarefa",
    "exam.task.tabTask": "Tarefa",
    "exam.task.tabGraph": "Grafo",
    "exam.task.keepsState":
        "Cada tarefa tem o seu próprio repositório. Ele fica como você o deixou quando você troca de tarefa ou recarrega a página.",
    "exam.reset.title": "Recomeçar esta tarefa?",
    "exam.reset.body": "O repositório dela volta ao começo de tudo. O relógio continua correndo.",
    "exam.reset.confirm": "Recomeçar tarefa",
    "exam.keepWorking": "Continuar trabalhando",
    "exam.submitDialog.title": "Entregar agora?",
    "exam.submitDialog.pass": "Você resolveu {solved} de {total}. Isso basta para passar.",
    "exam.submitDialog.fail": "Você resolveu {solved} de {total}. São necessárias {passMark} para passar.",
    "exam.announce.solved": "Tarefa {n} resolvida.",
    "exam.terminal.intro": "Prova final · tarefa {n}: {title}",
    "exam.terminal.solved": "✓ Tarefa resolvida. Ela conta, mesmo que você continue digitando aqui.",
    "exam.terminal.noHints": "Sem dicas aqui dentro. A tarefa está resolvida assim que o repositório estiver certo.",
    "exam.terminal.noNext": "Não existe 'next' na prova. Escolha outra tarefa acima ou entregue.",
    "exam.terminal.opening": "Abrindo {file} no editor...",
    "exam.terminal.unlocked": "🎓 A prova final foi liberada: {count} tarefas, {minutes} minutos, sem dicas.",
    "exam.terminal.redirecting": "Levando você ao resumo da prova...",
    "exam.result.passed": "Aprovado!",
    "exam.result.failed": "Ainda não passou",
    "exam.result.passedBody": "Você resolveu {solved} de {total} tarefas em {time}. Seu certificado foi liberado.",
    "exam.result.failedBody":
        "Você resolveu {solved} de {total} tarefas. São necessárias {passMark} para passar, e uma nova tentativa traz uma nova combinação de tarefas.",
    "exam.result.timeout": "O tempo acabou.",
    "exam.result.score": "Tarefas resolvidas",
    "exam.result.time": "Tempo usado",
    "exam.result.taskSolved": "resolvida",
    "exam.result.taskMissed": "não resolvida",
    "exam.result.getCertificate": "Pegar seu certificado",
    "exam.result.retry": "Começar uma nova tentativa",
    "exam.result.practice": "Praticar os níveis",
    "exam.certificate.pending": "Prova final pendente",
    "exam.certificate.pendingBody": "Todos os níveis concluídos. Passe na prova final para liberar este certificado.",
    "exam.certificate.take": "Fazer a prova final",
    "exam.certificate.passed": "Prova aprovada · {solved}/{total}",
    "exam.map.facts": "{minutes} min · {count} tarefas · sem dicas",
    "exam.map.locked": "Libera quando todos os níveis acima forem concluídos ({done} de {total}).",
    "exam.map.ready": "Todos os níveis foram concluídos. Falta só um passo entre você e o seu certificado.",
    "exam.map.passed": "Aprovado com {solved} de {total} tarefas. Refaça quando quiser para bater o seu tempo.",
    "exam.map.grandfathered": "Seu certificado continua válido. Passe na prova para adicioná-la ao certificado.",
    "exam.map.open": "Abrir a prova",
    "exam.map.passedChip": "Aprovado",
    "exam.task.beginner-first-commit.title": "Seu primeiro commit",
    "exam.task.beginner-first-commit.brief":
        "O site de portfólio do Robin, com `index.html` e `style.css`, ainda não está sob controle de versão. Transforme a pasta em um repositório Git e registre os dois arquivos em um primeiro commit na `main`.",
    "exam.task.beginner-first-commit.goal.repo": "A pasta é um repositório Git na branch `main`",
    "exam.task.beginner-first-commit.goal.committed": "`index.html` e `style.css` estão commitados na `main`",
    "exam.task.beginner-first-commit.goal.clean": "Nada ficou sem commit",
    "exam.task.beginner-partial-commit.title": "Commite só o que está pronto",
    "exam.task.beginner-partial-commit.brief":
        "Sua alteração em `src/app.js` (to-dos vazios agora são ignorados) está pronta, mas `src/experiment.js` é um experimento pela metade. Faça o commit da alteração pronta na `main`, mas mantenha o experimento fora de todos os commits sem perdê-lo.",
    "exam.task.beginner-partial-commit.goal.app": "A alteração pronta em `src/app.js` está commitada na `main`",
    "exam.task.beginner-partial-commit.goal.experiment":
        "`src/experiment.js` não está em nenhum commit da `main`, mas continua no seu diretório de trabalho",
    "exam.task.beginner-rename-file.title": "Mover as anotações do time",
    "exam.task.beginner-rename-file.brief":
        "As anotações do time em `notes.txt` devem ir para a pasta `docs` como Markdown. Mova o arquivo para `docs/notes.md` sem alterar o conteúdo e faça o commit da mudança na `main`.",
    "exam.task.beginner-rename-file.goal.moved": "`docs/notes.md` está commitado na `main` com o conteúdo original",
    "exam.task.beginner-rename-file.goal.old-gone": "`notes.txt` não faz mais parte da `main`",
    "exam.task.beginner-rename-file.goal.clean": "Nada ficou sem commit",
    "exam.task.beginner-remove-file.title": "Remover um arquivo de log perdido",
    "exam.task.beginner-remove-file.brief":
        "Um colega commitou o `debug.log` sem querer, e arquivos de log não pertencem ao repositório. Remova-o da `main` em um commit, apague-o também do seu disco e mantenha todos os outros arquivos.",
    "exam.task.beginner-remove-file.goal.removed": "`debug.log` não faz mais parte da `main`",
    "exam.task.beginner-remove-file.goal.deleted": "`debug.log` não existe mais no seu diretório de trabalho",
    "exam.task.beginner-remove-file.goal.others": "`README.md`, `package.json` e `src/server.js` continuam commitados",
    "exam.task.beginner-remove-file.goal.clean": "Nada ficou sem commit",
    "exam.task.beginner-feature-branch.title": "Começar uma branch de feature",
    "exam.task.beginner-feature-branch.brief":
        "Você criou uma página de contato, `contact.html`, mas ela ainda não está pronta para a `main`. Faça o commit dela em uma nova branch `feature/contact` e deixe a `main` exatamente onde está.",
    "exam.task.beginner-feature-branch.goal.committed": "`contact.html` está commitado na branch `feature/contact`",
    "exam.task.beginner-feature-branch.goal.main-unchanged": "A `main` ainda aponta para o mesmo commit de antes",
    "exam.task.beginner-feature-branch.goal.clean": "Nada ficou sem commit",
    "exam.task.beginner-branch-cleanup.title": "Limpar branches antigas",
    "exam.task.beginner-branch-cleanup.brief":
        "Hora de arrumar a casa: `feature/old-header` já foi mesclada na `main`, e a ideia `experiment/dark-mode` foi abandonada de vez. Exclua as duas branches, mas mantenha a `feature/search`, que ainda está em andamento, e deixe a `main` como está.",
    "exam.task.beginner-branch-cleanup.goal.merged-gone": "A branch já mesclada `feature/old-header` foi excluída",
    "exam.task.beginner-branch-cleanup.goal.experiment-gone":
        "`experiment/dark-mode` foi excluída, e nenhuma outra branch guarda o commit dela",
    "exam.task.beginner-branch-cleanup.goal.search-kept": "`feature/search` ainda existe, sem alterações",
    "exam.task.beginner-branch-cleanup.goal.main-unchanged": "A `main` está sem alterações",
    "exam.task.beginner-publish-branch.title": "Publicar sua branch",
    "exam.task.beginner-publish-branch.brief":
        "Seus dois commits em `feature/login` só existem na sua máquina, e a sua última correção em `src/login.js` nem foi commitada ainda. Um colega quer revisar tudo: leve tudo para o `origin` como `feature/login` e faça a sua branch local rastrear `origin/feature/login`.",
    "exam.task.beginner-publish-branch.goal.fix": "A correção em `src/login.js` está commitada em `feature/login`",
    "exam.task.beginner-publish-branch.goal.pushed":
        "O `origin` tem `feature/login`, em sincronia com a sua branch local",
    "exam.task.beginner-publish-branch.goal.tracking": "Sua `feature/login` local rastreia `origin/feature/login`",
    "exam.task.beginner-connect-remote.title": "Conectar ao GitHub",
    "exam.task.beginner-connect-remote.brief":
        "Seu portfólio sempre existiu só no seu notebook. Você acabou de criar um repositório vazio em `https://github.com/robin/portfolio.git`: registre-o como `origin`, envie a `main` para lá e faça a sua `main` local rastrear `origin/main`.",
    "exam.task.beginner-connect-remote.goal.remote":
        "Um remoto chamado `origin` aponta para `https://github.com/robin/portfolio.git`",
    "exam.task.beginner-connect-remote.goal.pushed": "O `origin` tem a `main`, em sincronia com a sua `main` local",
    "exam.task.beginner-connect-remote.goal.tracking": "Sua `main` local rastreia `origin/main`",
    "exam.task.advanced-merge-conflict.title": "Merge com conflito",
    "exam.task.advanced-merge-conflict.brief":
        "A `feature/pricing` aumenta o preço Pro para `$12 / month`, enquanto a `main` ganhou o novo título `Plans for growing teams` na linha logo acima. Traga a `feature/pricing` para a `main` de modo que o `pricing.html` mantenha o título da `main` e mostre só o novo preço.",
    "exam.task.advanced-merge-conflict.goal.merged":
        "A `main` contém o commit `Raise Pro price to $12` da `feature/pricing`",
    "exam.task.advanced-merge-conflict.goal.content":
        "`pricing.html` na `main`: o título da `main`, só o preço `$12 / month`, sem marcadores de conflito",
    "exam.task.advanced-merge-conflict.goal.finished":
        "Nenhum merge, rebase ou outra operação do Git ficou pela metade, e nada ficou sem commit",
    "exam.task.advanced-finish-merge.title": "Concluir um merge interrompido",
    "exam.task.advanced-finish-merge.brief":
        'Um merge de `hotfix/timeout` na `main` parou com um conflito em `config.json`. Conclua-o de modo que o `config.json` na `main` seja um JSON válido com o `"timeout": 30` do hotfix, o novo `"retries": 3` da `main` e todas as outras configurações inalteradas.',
    "exam.task.advanced-finish-merge.goal.merged": "A `main` contém o commit de `hotfix/timeout`",
    "exam.task.advanced-finish-merge.goal.config":
        '`config.json` na `main`: JSON válido, `"timeout": 30`, `"retries": 3`, demais configurações mantidas',
    "exam.task.advanced-finish-merge.goal.finished":
        "Nenhum merge, rebase ou outra operação do Git ficou pela metade, e nada ficou sem commit",
    "exam.task.advanced-revert-public.title": "Desfazer um commit enviado",
    "exam.task.advanced-revert-public.brief":
        "O commit mais novo da `main`, `Enable experimental cache`, já está no `origin` e quebrou a produção. Desfaça exatamente o que esse commit alterou sem reescrever o histórico publicado e leve a correção também para o `origin/main`.",
    "exam.task.advanced-revert-public.goal.kept": "`Enable experimental cache` continua no histórico da `main`",
    "exam.task.advanced-revert-public.goal.undone":
        "Na `main`, `experimentalCache` voltou a ser `false` e `src/cache.js` sumiu",
    "exam.task.advanced-revert-public.goal.health": "O endpoint `/health` do commit anterior continua na `main`",
    "exam.task.advanced-revert-public.goal.pushed":
        "O `origin/main` também tem o desfazer: ele aponta para o mesmo commit da `main`",
    "exam.task.advanced-undo-local-commit.title": "Remover um segredo commitado",
    "exam.task.advanced-undo-local-commit.brief":
        "Seu commit mais novo na `main` ainda não foi enviado, mas, junto com a alteração desejada em `src/app.js`, ele também levou o `secrets.env`. Garanta que nenhum commit da `main` contenha o `secrets.env` e que o Git pare de rastreá-lo, enquanto a alteração em `src/app.js` continua commitada e o próprio arquivo continua no seu disco.",
    "exam.task.advanced-undo-local-commit.goal.no-secret": "Nenhum commit no histórico da `main` contém `secrets.env`",
    "exam.task.advanced-undo-local-commit.goal.change": "A alteração de retry em `src/app.js` está commitada na `main`",
    "exam.task.advanced-undo-local-commit.goal.on-disk":
        "`secrets.env` continua no seu disco, mas o Git não o rastreia nem o prepara",
    "exam.task.advanced-stash-hotfix.title": "Correção rápida no meio do caminho",
    "exam.task.advanced-stash-hotfix.brief":
        "Você está no meio do `src/profile.js` na `feature/profile` quando alguém nota o título `Instalation` no `README.md` da `main`. Corrija para `Installation` em um commit na `main` e depois continue de onde parou: de volta à `feature/profile`, com o seu trabalho inacabado ainda sem commit (uma entrada de stash sobrando não tem problema).",
    "exam.task.advanced-stash-hotfix.goal.fixed":
        "`README.md` na `main` diz `Installation`, commitado sem o seu trabalho em `src/profile.js`",
    "exam.task.advanced-stash-hotfix.goal.back":
        "Você voltou para a `feature/profile`, que ainda aponta para o mesmo commit",
    "exam.task.advanced-stash-hotfix.goal.work":
        "Seu trabalho inacabado em `src/profile.js` voltou para a árvore de trabalho, sem commit",
    "exam.task.advanced-stash-apply-branch.title": "Escolher o stash certo",
    "exam.task.advanced-stash-apply-branch.brief":
        "Seu stash guarda duas entradas: `search filter`, com trabalho em `src/search.js`, e `debug logging` por cima dela. Faça o commit do trabalho do filtro de busca em uma nova branch `feature/search-filter`, deixe a `main` como está e mantenha o debug logging no stash para depois.",
    "exam.task.advanced-stash-apply-branch.goal.branch":
        "`feature/search-filter` tem o trabalho do filtro de busca commitado, sem o debug logging",
    "exam.task.advanced-stash-apply-branch.goal.main": "A `main` ainda aponta para o mesmo commit",
    "exam.task.advanced-stash-apply-branch.goal.clean": "Nada ficou sem commit na árvore de trabalho",
    "exam.task.advanced-stash-apply-branch.goal.debug-kept": "As alterações de `debug logging` ainda estão no stash",
    "exam.task.advanced-pull-before-push.title": "Atualize e depois envie",
    "exam.task.advanced-pull-before-push.brief":
        "Seu commit `Add coupon support to cart` na `main` ainda não foi enviado, e enquanto isso um colega enviou `Validate shipping address` ao `origin/main`. Leve o seu commit ao `origin/main` sem perder o dele, de modo que `main` e `origin/main` terminem no mesmo commit.",
    "exam.task.advanced-pull-before-push.goal.published":
        "O `origin/main` tem a sua alteração do cupom e ainda tem `Validate shipping address`",
    "exam.task.advanced-pull-before-push.goal.synced": "`main` e `origin/main` apontam para o mesmo commit",
    "exam.task.advanced-pull-before-push.goal.finished":
        "Nenhum merge, rebase ou outra operação do Git ficou pela metade, e nada ficou sem commit",
    "exam.task.advanced-release-tag.title": "Entregar a versão 2.0",
    "exam.task.advanced-release-tag.brief":
        "O QA aprovou a `release/2.0`. Entregue-a: tudo da `release/2.0` vai para a `main` (que ganhou uma correção própria nesse meio tempo), a tag `v2.0.0` marca a ponta resultante da `main` e a branch de release é excluída depois.",
    "exam.task.advanced-release-tag.goal.merged":
        "Tudo da `release/2.0` está na `main`, e a `main` não perdeu nenhum dos seus commits",
    "exam.task.advanced-release-tag.goal.tagged": "A tag `v2.0.0` aponta para a ponta da `main`",
    "exam.task.advanced-release-tag.goal.deleted": "A branch `release/2.0` não existe mais",
    "exam.task.pro-rebase-onto-main.title": "Atualizar uma branch de feature",
    "exam.task.pro-rebase-onto-main.brief":
        "Enquanto você trabalhava na `feature/api`, dois commits de um colega chegaram à `main` no `origin`, e a sua `main` local ainda não os tem. Atualize a sua `main` local e depois coloque a `feature/api` por cima dela com um histórico linear, mantendo os seus dois commits.",
    "exam.task.pro-rebase-onto-main.goal.main-updated": "Sua `main` local está atualizada com a `main` do `origin`",
    "exam.task.pro-rebase-onto-main.goal.based": "A `feature/api` se apoia nos dois novos commits do seu colega",
    "exam.task.pro-rebase-onto-main.goal.linear": "A `feature/api` tem um histórico linear, sem commits de merge",
    "exam.task.pro-rebase-onto-main.goal.commits":
        "Seus dois commits continuam na `feature/api`, com as suas alterações",
    "exam.task.pro-rebase-conflict.title": "Atualizar uma branch apesar de um conflito",
    "exam.task.pro-rebase-conflict.brief":
        "A `main` ganhou uma nova configuração `retries` em `src/config.js`, exatamente na linha em que a sua branch `feature/currency` adicionou `currency`. Coloque a sua branch por cima da `main` atual com um histórico linear, mantendo as duas configurações e os seus dois commits, e não deixe nada pela metade.",
    "exam.task.pro-rebase-conflict.goal.rebased":
        "A `feature/currency` se apoia na `main` atual com um histórico linear",
    "exam.task.pro-rebase-conflict.goal.commits": "Seus dois commits continuam na `feature/currency`",
    "exam.task.pro-rebase-conflict.goal.config":
        'Na `feature/currency`, `src/config.js` tem `retries: 3` e `currency: "EUR"`, sem marcadores de conflito',
    "exam.task.pro-rebase-conflict.goal.finished": "Nada ficou pela metade nem sem commit",
    "exam.task.pro-squash-wip.title": "Arrumar uma branch bagunçada",
    "exam.task.pro-squash-wip.brief":
        "Antes da revisão, limpe a `feature/checkout`: os quatro commits dela (um de verdade, dois commits WIP e uma correção de typo) devem virar um único commit chamado `Add checkout page` em cima da `main`. Os arquivos devem continuar exatamente como estão agora.",
    "exam.task.pro-squash-wip.goal.one-commit": "A `feature/checkout` está exatamente um commit à frente da `main`",
    "exam.task.pro-squash-wip.goal.subject": "Esse commit se chama `Add checkout page`",
    "exam.task.pro-squash-wip.goal.content": "Os arquivos da `feature/checkout` estão exatamente como antes",
    "exam.task.pro-drop-commit.title": "Remover um commit do histórico",
    "exam.task.pro-drop-commit.brief":
        "O commit do meio da `feature/reports`, `Add debug logging`, foi um erro. Antes de abrir o pull request, remova-o da branch como se nunca tivesse existido e mantenha os outros dois commits com o código deles.",
    "exam.task.pro-drop-commit.goal.no-commit": "O histórico da `feature/reports` não contém mais `Add debug logging`",
    "exam.task.pro-drop-commit.goal.no-code": "Nem `src/debug.js` nem nenhuma chamada de debug sobrou na branch",
    "exam.task.pro-drop-commit.goal.kept":
        "`Add monthly report` e `Export report as CSV` continuam lá, com o código deles",
    "exam.task.pro-reflog-rescue.title": "Resgatar um commit perdido",
    "exam.task.pro-reflog-rescue.brief":
        "Ontem o seu commit `Add payment validation` foi jogado fora por engano: nenhuma branch aponta mais para ele, e você já fez o commit `Document setup steps` desde então. Traga o commit perdido de volta para a `main` sem perder o mais novo.",
    "exam.task.pro-reflog-rescue.goal.restored": "A `main` contém de novo o commit `Add payment validation`",
    "exam.task.pro-reflog-rescue.goal.code": "`src/payment.js` na `main` tem de novo a função `validateCard`",
    "exam.task.pro-reflog-rescue.goal.kept":
        "`Document setup steps` e as alterações dele no `README.md` continuam na `main`",
    "exam.task.pro-restore-deleted-branch.title": "Trazer de volta uma branch excluída",
    "exam.task.pro-restore-deleted-branch.brief":
        "Você excluiu a `feature/search` por engano e depois atualizou a `main`. A branch nunca chegou ao `origin`, então os dois commits dela não existem em nenhum outro lugar. Traga-a de volta exatamente como era, no último commit dela, `Rank title matches first`, faça backup dela no `origin` desta vez e deixe a `main` como está.",
    "exam.task.pro-restore-deleted-branch.goal.restored":
        "A `feature/search` existe de novo e aponta para `Rank title matches first`",
    "exam.task.pro-restore-deleted-branch.goal.backed-up": "O `origin` tem a `feature/search` nesse mesmo commit",
    "exam.task.pro-restore-deleted-branch.goal.main-unchanged": "A `main` está sem alterações",
    "exam.task.pro-cherry-pick-hotfix.title": "Entregar só o hotfix",
    "exam.task.pro-cherry-pick-hotfix.brief":
        "A correção de segurança `Fix XSS in comments` está na `develop`, entre dois commits de uma funcionalidade de feed inacabada. Entregue só essa correção: coloque-a na `main`, marque-a com a tag `v1.0.1` e publique a `main` e a tag no `origin`.",
    "exam.task.pro-cherry-pick-hotfix.goal.fix":
        "A `main` tem o commit `Fix XSS in comments` com o código de escape dele",
    "exam.task.pro-cherry-pick-hotfix.goal.only-fix": "Nada do trabalho do feed da `develop` está na `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.tag": "A tag `v1.0.1` aponta para o commit mais novo da `main`",
    "exam.task.pro-cherry-pick-hotfix.goal.published": "O `origin` tem a `main` atualizada e a tag `v1.0.1`",
    "exam.task.pro-amend-release.title": "Corrigir o commit de release",
    "exam.task.pro-amend-release.brief":
        "Seu commit mais novo `Prepare relase` tem um erro de digitação e está sem o `CHANGELOG.md`, que ainda não é rastreado. Ele ainda não chegou ao `origin`, então corrija o próprio commit em vez de adicionar outro: mensagem `Prepare release`, com o changelog incluído. Depois marque-o com uma tag anotada `v3.0.0`.",
    "exam.task.pro-amend-release.goal.message": "O commit mais novo da `main` se chama `Prepare release`",
    "exam.task.pro-amend-release.goal.changelog":
        "Ele contém o `CHANGELOG.md` e ainda eleva o `package.json` para `3.0.0`",
    "exam.task.pro-amend-release.goal.no-extra":
        "Nenhum commit extra: ele continua diretamente em cima de `Add PDF export`",
    "exam.task.pro-amend-release.goal.tag": "Uma tag anotada `v3.0.0` aponta para esse commit",
};

export default exam;
