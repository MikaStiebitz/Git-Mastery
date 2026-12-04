/**
 * The emergency finder ("Help, I …"). Key scheme: see src/lib/rescue/keys.ts.
 *
 * Every `phrase` continues the sentence started by `rescue.prefix`, so the page can print
 * "Help, I" in the marquee face and the rest in reading type. Every step note belongs to the
 * command above it; commands themselves live in src/lib/rescue/situations.ts and are never
 * translated.
 */
const rescue: Record<string, string> = {
    "nav.rescue": "Socorro Git",
    "rescue.prefix": "Socorro,",
    "rescue.intro":
        "Acidentes reais de Git e os comandos que tiram você deles. Cada solução foi testada no Git de verdade, e a maioria leva direto a um nível onde você pode praticá-la.",
    "rescue.searchLabel": "Descreva o que aconteceu ou cole a mensagem de erro",
    "rescue.searchHint": "Descreva com as suas palavras ou cole o que o Git exibiu.",
    "rescue.searchShortcut": "Pressione / para buscar de qualquer lugar.",
    "rescue.count": "{count} soluções",
    "rescue.results": "{count} resultados",
    "rescue.resultsOne": "1 resultado",
    "rescue.noResultsStatus": "Nenhum resultado",
    "rescue.clear": "Limpar busca",
    "rescue.categoriesLabel": "Ir para um tópico",
    "rescue.emptyTitle": "Nada corresponde a “{query}”",
    "rescue.emptyText":
        "Tente menos palavras ou palavras diferentes, ou cole exatamente a linha que o Git exibiu. Mensagens de erro costumam ser o caminho mais rápido.",
    "rescue.showAll": "Mostrar todas as soluções",
    "rescue.suggest": "Sugerir um perrengue no GitHub",
    "rescue.missing": "Está faltando a encrenca em que você se meteu?",
    "rescue.back": "Todas as soluções",
    "rescue.gitSays": "O que o Git diz",
    "rescue.fixTitle": "A solução",
    "rescue.whyTitle": "Por que isso funciona",
    "rescue.relatedTitle": "Costuma vir a seguir",
    "rescue.practiceTitle": "Pratique com segurança",
    "rescue.practiceText":
        "Pratique em um nível os comandos por trás desta solução, onde nada do que você quebrar é de verdade.",
    "rescue.practiceButton": "Jogar o nível",
    "rescue.playgroundTitle": "Experimente no playground",
    "rescue.playgroundText":
        "Recrie a situação em um repositório de teste e rode a solução até virar rotina. Nada ali é de verdade.",
    "rescue.playgroundButton": "Abrir o playground",
    "rescue.copy": "Copiar",
    "rescue.copied": "Copiado",
    "rescue.copyFailed": "Falha ao copiar",
    "rescue.examplesHint": "é um exemplo. Troque pelo seu.",
    "rescue.danger.discards": "Descarta alterações sem commit",
    "rescue.danger.rewrites": "Reescreve o histórico enviado",
    "rescue.variant.local": "Ainda sem push",
    "rescue.variant.pushed": "Já enviado por push",
    "rescue.category.setup": "Primeiros passos",
    "rescue.category.commits": "Commits",
    "rescue.category.undo": "Desfazer e recuperar",
    "rescue.category.conflicts": "Conflitos",
    "rescue.category.branches": "Branches e HEAD",
    "rescue.category.remote": "Push e pull",
    "rescue.category.history": "Trabalho de detetive",
    "rescue.graph.title": "O que acontece com o seu histórico",
    "rescue.graph.before": "Antes",
    "rescue.graph.after": "Depois",
    "rescue.graph.points": "{ref} aponta para {commit}.",
    "rescue.graph.headOn": "O HEAD está em {branch}.",
    "rescue.graph.detached": "O HEAD está desanexado em {commit}.",
    "rescue.graph.new": "Novo commit: {commits}.",
    "rescue.graph.gone": "Não está mais em nenhuma branch, mas continua no reflog: {commits}.",
    "rescue.not-a-git-repository.phrase": "apareceu “not a git repository”",
    "rescue.not-a-git-repository.summary":
        "O Git não encontra um repositório nesta pasta nem em nenhuma pasta acima dela. Quase sempre falta só um `cd`.",
    "rescue.not-a-git-repository.why":
        "O Git procura uma pasta oculta `.git` na pasta atual e depois em cada pasta pai. Se não houver nenhuma, ele desiste com esta mensagem. Depois de um `git clone`, o repositório fica dentro da nova pasta que o clone criou, então entre nela com `cd` primeiro. Só rode `git init` se o projeto for realmente novo, e nunca na sua pasta pessoal: isso transformaria todo o seu diretório pessoal num único repositório gigante.",
    "rescue.not-a-git-repository.terms":
        "pasta errada, diretório, cd, init, clone, repositório não encontrado, não é um repositório git, fatal not a git repository, trocar de pasta, pasta do projeto, depois de clonar, sem repo",
    "rescue.not-a-git-repository.default.1":
        "Entre na pasta que contém o seu projeto. Depois de um `git clone`, é a pasta que o clone acabou de criar.",
    "rescue.not-a-git-repository.default.2":
        "Agora funciona. Se ainda falhar, `ls -a` deve mostrar uma pasta `.git` aqui.",
    "rescue.author-identity-unknown.phrase": "apareceu “Please tell me who you are” ao fazer commit",
    "rescue.author-identity-unknown.summary":
        "Todo commit registra um autor, e o Git ainda não sabe quem é você. Duas linhas de configuração resolvem de vez.",
    "rescue.author-identity-unknown.why":
        "O Git grava um nome e um e-mail em cada commit e se recusa a adivinhá-los. Defini-los com `--global` guarda os dois uma vez para todos os repositórios deste computador. Omita o `--global` para definir outra identidade só para um repositório, por exemplo um e-mail de trabalho num projeto do trabalho. Use o e-mail que o seu serviço de Git conhece, para que os commits fiquem ligados à sua conta.",
    "rescue.author-identity-unknown.terms":
        "nome, e-mail, identidade, config, primeiro commit, configuração, quem é você, user.name, user.email, autor desconhecido",
    "rescue.author-identity-unknown.default.1": "Seu nome, como deve aparecer em cada commit.",
    "rescue.author-identity-unknown.default.2":
        "Use o e-mail da sua conta do GitHub ou do GitLab, para que os commits apareçam como seus.",
    "rescue.author-identity-unknown.default.3": "Rode de novo o commit que falhou. Agora ele passa.",
    "rescue.stuck-in-editor.phrase": "travei no Vim depois do git commit",
    "rescue.stuck-in-editor.summary":
        "O `git commit` sem `-m` abre um editor, muitas vezes o Vim. Veja como salvar o commit ou cancelá-lo, e como nunca mais cair ali.",
    "rescue.stuck-in-editor.why":
        'Sem uma mensagem, o Git abre o seu editor padrão para você escrever uma, e em muitos sistemas esse editor é o Vim. O Vim começa num modo em que digitar não insere texto, e é por isso que parece travado. Da próxima vez, passe a mensagem logo com `git commit -m "mensagem"` ou troque uma vez por um editor mais amigável: `git config --global core.editor nano`.',
    "rescue.stuck-in-editor.warning":
        "Só o `:cq` cancela com certeza. O `:q!` cancela um git commit simples porque a mensagem ainda está vazia, mas em amend, merge, revert ou rebase o Git já preencheu uma mensagem, então o `:q!` segue em frente com ela. Depois de um merge, o `:cq` interrompe só o commit: o `git merge --abort` é que desfaz o merge. Depois de um revert, o `git reset --merge` faz o mesmo.",
    "rescue.stuck-in-editor.terms":
        "sair do vim, fechar o vim, fechar o editor, não consigo digitar, salvar mensagem de commit, escape, esc, wq, quit vim, exit vim, tela estranha ao fazer commit",
    "rescue.stuck-in-editor.save.label": "Salvar o commit",
    "rescue.stuck-in-editor.save.1": "Tira você de qualquer modo em que esteja. Pressionar duas vezes não faz mal.",
    "rescue.stuck-in-editor.save.2":
        "Modo de inserção. Digite a mensagem do commit na primeira linha, vazia, acima das linhas que começam com `#`.",
    "rescue.stuck-in-editor.save.3": "De volta ao modo normal.",
    "rescue.stuck-in-editor.save.4": "Salva e sai. O Git salva o commit com a sua mensagem.",
    "rescue.stuck-in-editor.cancel.label": "Cancelar o commit",
    "rescue.stuck-in-editor.cancel.1": "Primeiro, de volta ao modo normal.",
    "rescue.stuck-in-editor.cancel.2":
        "Sai com erro, então o Git cancela o commit. Suas alterações preparadas continuam preparadas.",
    "rescue.committed-to-wrong-branch.phrase": "fiz commit na branch errada",
    "rescue.committed-to-wrong-branch.summary":
        "Seu commit foi parar na main em vez de na sua branch de feature. Mova-o para lá sem perder nada.",
    "rescue.committed-to-wrong-branch.why":
        "Uma branch é só um rótulo que aponta para um commit. O commit em si está bem, só está com o rótulo errado. Então você coloca o rótulo certo nele, seja uma branch novinha ou uma cópia numa já existente, e depois volta a main um commit. Nada é apagado no caminho.",
    "rescue.committed-to-wrong-branch.warning":
        "Só vale para commits que você ainda não enviou por push. Se a main no remoto já tem o commit, faça um revert dele na main e um cherry-pick para a sua branch.",
    "rescue.committed-to-wrong-branch.terms":
        "branch errada, commit movido, commit na main, commit na master, mover para a branch, commit no lugar errado",
    "rescue.committed-to-wrong-branch.new-branch.label": "Mover para uma branch nova",
    "rescue.committed-to-wrong-branch.new-branch.1":
        "Cria a branch bem onde você está e muda para ela. Seu commit agora está nela, e as alterações sem commit vão junto.",
    "rescue.committed-to-wrong-branch.new-branch.2":
        "Volta a main um commit sem tocar nos seus arquivos. Três commits errados? Use `HEAD~3`.",
    "rescue.committed-to-wrong-branch.existing-branch.label": "Mover para uma branch existente",
    "rescue.committed-to-wrong-branch.existing-branch.1": "Mude para a branch à qual o commit pertence.",
    "rescue.committed-to-wrong-branch.existing-branch.2":
        "Copia o commit mais novo da main para esta branch. Em caso de conflito: corrija o arquivo, faça `git add` nele e depois `git cherry-pick --continue`. O Git se recusa enquanto houver algo preparado: rode `git stash` antes e `git stash pop` no fim de tudo.",
    "rescue.committed-to-wrong-branch.existing-branch.3": "De volta à main.",
    "rescue.committed-to-wrong-branch.existing-branch.4":
        "Volta a main um commit. Ao contrário do `--hard`, o `--keep` para em vez de sobrescrever alterações sem commit.",
    "rescue.typo-in-commit-message.phrase": "errei a mensagem do meu último commit",
    "rescue.typo-in-commit-message.summary":
        "Corrija a mensagem do último commit com um comando e saiba quando é seguro enviar a mudança por push.",
    "rescue.typo-in-commit-message.why":
        "Commits não podem ser editados, então o `--amend` monta um novo commit com as mesmas alterações e a sua nova mensagem e o coloca no lugar do antigo. É por isso que o hash muda. Se ninguém tem o commit antigo ainda, ninguém percebe. Se você já enviou por push, o remoto ainda tem o antigo, e por isso você precisa de um push forçado, e por isso só deve fazer isso numa branch em que ninguém mais trabalha.",
    "rescue.typo-in-commit-message.terms":
        "mensagem de commit, reword, mudar mensagem, editar mensagem, corrigir mensagem, erro de digitação, typo",
    "rescue.typo-in-commit-message.local.1":
        "Troca o último commit por uma cópia com a nova mensagem. Tudo o que você preparou entra junto, então confira o `git status` antes.",
    "rescue.typo-in-commit-message.pushed.1": "A mesma correção de antes do push: uma cópia corrigida do commit.",
    "rescue.typo-in-commit-message.pushed.2":
        "Sobrescreve a branch remota, mas se recusa se um colega enviou algo que você ainda não viu. Só na sua própria branch: numa branch compartilhada, conviva com o erro de digitação.",
    "rescue.forgot-file-in-commit.phrase": "esqueci de adicionar um arquivo no meu último commit",
    "rescue.forgot-file-in-commit.summary":
        "Adicione o arquivo que faltou ao commit que você acabou de fazer ou faça um segundo commit se ele já foi enviado.",
    "rescue.forgot-file-in-commit.why":
        "O `--amend` troca o seu último commit por um novo que contém tudo o que está preparado agora, e o `--no-edit` mantém a mensagem. Como o commit é substituído, só faça isso antes do push. Quando outras pessoas já podem tê-lo, um pequeno commit complementar é a correção honesta e segura.",
    "rescue.forgot-file-in-commit.terms":
        "arquivo faltando, esqueci o arquivo, adicionar ao último commit, amend, esqueci de adicionar",
    "rescue.forgot-file-in-commit.local.1": "Prepare o arquivo que você esqueceu.",
    "rescue.forgot-file-in-commit.local.2":
        "Incorpora o arquivo ao último commit e mantém a mensagem. Tudo o mais que estiver preparado entra junto.",
    "rescue.forgot-file-in-commit.pushed.1": "Prepare o arquivo que você esqueceu.",
    "rescue.forgot-file-in-commit.pushed.2": "Um pequeno commit complementar. Nada é reescrito.",
    "rescue.forgot-file-in-commit.pushed.3": "Um push normal, seguro em qualquer branch.",
    "rescue.squash-commits.phrase": "fiz commits pequenos demais e quero juntá-los (squash)",
    "rescue.squash-commits.summary":
        "Transforme “wip”, “fix typo” e “wip 2” em um único commit limpo antes que alguém revise a sua branch.",
    "rescue.squash-commits.why":
        'O rebase interativo reaplica os seus últimos commits um por um e deixa você decidir o que acontece com cada um. O `squash` derrete um commit no de cima, então a primeira linha precisa continuar como `pick`. Também há um atalho sem o editor: `git reset --soft HEAD~3` seguido de `git commit -m "Add login form"` transforma os três últimos commits em um só.',
    "rescue.squash-commits.warning":
        "Isso reescreve os commits. Se você já os enviou por push, envie de novo com `git push --force-with-lease`, e só na sua própria branch.",
    "rescue.squash-commits.terms":
        "squash, juntar commits, combinar commits, unir commits em um, limpar histórico, fixup, commits demais",
    "rescue.squash-commits.default.1":
        "Abre os seus três últimos commits no editor, o mais antigo no topo. Use outro número para mais ou menos.",
    "rescue.squash-commits.default.2":
        "Deixe a primeira linha como `pick`. Em todas as outras, troque `pick` por `squash` (ou só `s`). Salve e feche.",
    "rescue.squash-commits.default.3":
        "O Git abre o editor mais uma vez com todas as mensagens. Escreva uma boa mensagem, salve e feche. Pronto.",
    "rescue.committed-a-secret.phrase": "fiz commit de uma senha ou chave de API",
    "rescue.committed-a-secret.summary":
        "Primeiro revogue o segredo, depois tire-o do seu histórico. O que isso exige depende de você ter enviado ou não por push.",
    "rescue.committed-a-secret.why":
        "Remover um arquivo em um novo commit não basta: todo commit mais antigo ainda o contém. Por isso a correção ou reescreve o último commit (antes do push) ou todos os commits (depois do push). Mas reescrever o histórico não desfaz o que já foi público: clones, forks e bots que varrem commits novos atrás de chaves podem já tê-lo. Revogar a chave é a correção de verdade; a limpeza do histórico só impede que ela se espalhe mais.",
    "rescue.committed-a-secret.warning":
        "Revogue a chave ou troque a senha primeiro. Depois que foi enviada por push, trate-a como pública, mesmo depois de limpar o histórico.",
    "rescue.committed-a-secret.terms":
        "senha, chave de api, token, segredo, credenciais, arquivo env, vazou, vazamento, remover do histórico, password, api key, secret",
    "rescue.committed-a-secret.local.1":
        "Revogue ou troque o segredo de qualquer jeito se houver alguma chance de ele ter saído da sua máquina.",
    "rescue.committed-a-secret.local.2": "Tira o arquivo do Git, mas o mantém no seu disco.",
    "rescue.committed-a-secret.local.3":
        "Adiciona o arquivo ao `.gitignore` em uma linha própria, para que o Git o ignore daqui em diante.",
    "rescue.committed-a-secret.local.4": "Prepare a nova regra de ignorar.",
    "rescue.committed-a-secret.local.5":
        "Reescreve o último commit sem o arquivo. Só basta se o arquivo veio com esse commit: `git log --oneline -- .env` deve listar exatamente um commit, o mesmo que `git log --oneline -1` mostra.",
    "rescue.committed-a-secret.pushed.1":
        "Revogue a chave e crie uma nova, agora mesmo. Bots varrem repositórios públicos atrás de chaves em questão de minutos.",
    "rescue.committed-a-secret.pushed.2":
        "O filter-repo só funciona num clone novo, então faça um. Sua pasta atual fica intocada como backup.",
    "rescue.committed-a-secret.pushed.3": "Trabalhe no clone novo a partir daqui.",
    "rescue.committed-a-secret.pushed.4":
        "Remove o arquivo de todos os commits. O `git filter-repo` é uma ferramenta à parte (`pip install git-filter-repo`). Ele remove o remoto `origin` de propósito.",
    "rescue.committed-a-secret.pushed.5": "Conecte o remoto de novo.",
    "rescue.committed-a-secret.pushed.6":
        "Sobrescreve todas as branches do remoto com o histórico limpo. Branches protegidas precisam de um administrador para permitir isso.",
    "rescue.committed-a-secret.pushed.7": "O mesmo para as tags.",
    "rescue.committed-a-secret.pushed.8":
        "Todo mundo do time clona de novo, ou um clone antigo traz o arquivo de volta. Copie o seu `.env` para o novo clone e adicione-o ao `.gitignore`.",
    "rescue.committed-ignored-file.phrase": "fiz commit de um arquivo que deveria ser ignorado",
    "rescue.committed-ignored-file.summary":
        "`node_modules`, saída de build ou logs foram parar no Git. Pare de rastreá-los sem apagá-los do seu disco.",
    "rescue.committed-ignored-file.why":
        "O `.gitignore` só impede que o Git pegue arquivos novos. Um arquivo que o Git já rastreia continua rastreado, com regra de ignorar ou sem ela. O `git rm --cached` o remove do Git, mas não do seu disco, e a regra de ignorar o mantém de fora daí em diante. Commits mais antigos ainda o contêm, o que não tem problema para saída de build. Para segredos, tem: veja o guia sobre senhas commitadas.",
    "rescue.committed-ignored-file.terms":
        "node_modules, pasta de build, dist, gitignore não funciona, deixar de rastrear, arquivos grandes, untrack",
    "rescue.committed-ignored-file.default.1": "Adiciona a pasta ao `.gitignore`, em uma linha própria.",
    "rescue.committed-ignored-file.default.2": "Para de rastreá-la. Os arquivos continuam no seu disco.",
    "rescue.committed-ignored-file.default.3": "Prepare a nova regra de ignorar, ou ela não faz parte da correção.",
    "rescue.committed-ignored-file.default.4":
        "Faça o commit da remoção. Atenção: quando os colegas fizerem pull disso, o Git apaga a pasta nas máquinas deles também, então eles rodam `npm install` de novo.",
    "rescue.undo-last-commit.phrase": "quero desfazer meu último commit, mas manter as alterações",
    "rescue.undo-last-commit.summary":
        "Desfaça o último commit e mantenha todas as alterações dele, prontas para ajustar e commitar de novo.",
    "rescue.undo-last-commit.why":
        "O `reset --soft` só volta a branch um commit. Seus arquivos e a área de staging ficam exatamente como estavam, então as alterações daquele commit simplesmente voltam a ficar preparadas. Depois que um commit é enviado por push, voltar a branch puxaria o tapete de todo mundo que o tem. O `revert`, em vez disso, adiciona um novo commit que o desfaz, e o `cherry-pick --no-commit` traz as alterações de volta para a sua cópia de trabalho para você continuar.",
    "rescue.undo-last-commit.terms":
        "desfazer commit, descommitar, desfazer o commit, manter alterações, reset soft, undo commit",
    "rescue.undo-last-commit.local.1":
        "O commit saiu da branch, e todas as alterações dele voltaram a ficar preparadas. Edite e faça o commit quando estiver pronto.",
    "rescue.undo-last-commit.pushed.1":
        "Adiciona um commit que desfaz o último, sem reescrever nada que o seu time já tem.",
    "rescue.undo-last-commit.pushed.2": "Compartilhe o desfazer.",
    "rescue.undo-last-commit.pushed.3":
        "Use o hash do commit que você reverteu: as alterações dele voltam como trabalho preparado, para você continuar.",
    "rescue.throw-away-last-commit.phrase": "quero jogar fora meu último commit por completo",
    "rescue.throw-away-last-commit.summary":
        "Apague o último commit e as alterações dele ou desfaça-o com um novo commit se você já enviou por push.",
    "rescue.throw-away-last-commit.why":
        "O `reset --hard` volta a branch e restaura todos os arquivos rastreados para coincidirem. O commit não é destruído de imediato: o `git reflog` ainda consegue achá-lo por um tempo, caso você mude de ideia. Edições sem commit em arquivos rastreados são outra história: essas se perdem para sempre. Arquivos não rastreados ficam em paz. Depois de um push, o `revert` é o jeito seguro: o commit continua no histórico e um novo commit o cancela.",
    "rescue.throw-away-last-commit.terms":
        "apagar commit, remover commit, descartar commit, jogar fora commit, reset hard, deletar commit",
    "rescue.throw-away-last-commit.local.1":
        "Apaga o último commit e restaura todos os arquivos rastreados. O commit continua localizável no `git reflog` por um tempo; as alterações sem commit, não.",
    "rescue.throw-away-last-commit.pushed.1": "Adiciona um commit que desfaz o último. O histórico continua intacto.",
    "rescue.throw-away-last-commit.pushed.2": "Compartilhe o desfazer.",
    "rescue.undo-pushed-commit.phrase": "dei push num commit que quebrou tudo",
    "rescue.undo-pushed-commit.summary":
        "Desfaça com segurança um commit enviado por push com o `git revert`, sem reescrever um histórico que o seu time já puxou.",
    "rescue.undo-pushed-commit.why":
        "O `revert` não apaga nada. Ele cria um novo commit que faz exatamente o oposto do ruim, e assim todo mundo pode simplesmente fazer pull dele. Isso o torna o desfazer certo para qualquer coisa que já foi compartilhada. Você pode reverter qualquer commit, não só o último. E se precisar da alteração de novo mais tarde, reverta o revert.",
    "rescue.undo-pushed-commit.terms":
        "quebrou a produção, rollback, desfazer push, deploy ruim, reverter commit, revert, quebrou tudo",
    "rescue.undo-pushed-commit.default.1": "Encontre o commit que quebrou as coisas e copie o hash dele.",
    "rescue.undo-pushed-commit.default.2":
        "Cria um novo commit que desfaz exatamente aquele. Em caso de conflito: corrija o arquivo, faça `git add` nele e depois `git revert --continue`. Para um commit de merge, acrescente `-m 1`.",
    "rescue.undo-pushed-commit.default.3": "Entregue a correção. Um push normal, nada é forçado.",
    "rescue.lost-commits-after-reset.phrase": "perdi commits depois de um git reset --hard",
    "rescue.lost-commits-after-reset.summary":
        "Eles não sumiram. O reflog lembra de todo lugar por onde o HEAD passou, então você pode voltar direto.",
    "rescue.lost-commits-after-reset.why":
        "Um commit só é realmente apagado quando nada mais aponta para ele e o Git faz a limpeza, o que leva semanas. Até lá, o reflog, o diário do Git sobre por onde o HEAD andou, ainda o lista. Encontre o momento antes do reset e coloque a sua branch de volta lá. Logo depois de um reset ruim, o `git reset --hard ORIG_HEAD` também leva você até lá. Alterações sem commit que o `reset --hard` jogou fora nunca chegaram a um commit, então o reflog não consegue trazê-las de volta.",
    "rescue.lost-commits-after-reset.terms":
        "commits perdidos, recuperar commits, desfazer reset, commits sumiram, reflog, perdi commits",
    "rescue.lost-commits-after-reset.default.1":
        "Lista todos os lugares por onde o HEAD passou, do mais recente para o mais antigo. Encontre a linha logo abaixo de “reset: moving to HEAD~2” e copie o hash dela.",
    "rescue.lost-commits-after-reset.default.2":
        "Coloca a sua branch de volta lá. O `HEAD@{1}` funciona no lugar do hash se você não fez nada desde o reset.",
    "rescue.deleted-a-branch.phrase": "excluí uma branch de que ainda precisava",
    "rescue.deleted-a-branch.summary":
        "Excluir uma branch só apaga o rótulo. Coloque-o de volta no último commit dela e tudo volta.",
    "rescue.deleted-a-branch.why":
        "Uma branch é só um nome para um commit. O `git branch -D` remove o nome, mas os commits ficam no repositório por semanas. O Git até exibiu o hash do último commit quando excluiu a branch. Se ele já rolou para fora da tela, o reflog o tem. E se a branch já tinha sido enviada por push, o `git switch feature/login` simplesmente a recria a partir do remoto.",
    "rescue.deleted-a-branch.terms":
        "branch excluída, restaurar branch, recuperar branch, branch -D, desfazer exclusão, apaguei a branch",
    "rescue.deleted-a-branch.default.1":
        "Só é preciso se o hash já rolou para fora da tela. O último commit da branch está na linha logo abaixo de “checkout: moving from feature/login to …”, e não nessa linha.",
    "rescue.deleted-a-branch.default.2":
        "Recria a branch nesse commit, usando o hash que o Git exibiu quando excluiu a branch.",
    "rescue.discard-local-changes.phrase": "quero jogar fora minhas alterações em um arquivo",
    "rescue.discard-local-changes.summary":
        "Volte um arquivo ao que era no seu último commit e comece de novo, para um arquivo ou para todos.",
    "rescue.discard-local-changes.why":
        "O `git restore` copia o arquivo de volta da área de staging, que coincide com o seu último commit, a menos que você tenha preparado algo. Já preparou a alteração? O `git restore --staged --worktree index.html` volta até o último commit. O `git restore .` faz isso para todos os arquivos rastreados. Arquivos novos, não rastreados, não são tocados por nada disso: o `git clean -nd` os lista e o `git clean -fd` os apaga.",
    "rescue.discard-local-changes.terms":
        "descartar alterações, desfazer alterações, reverter arquivo, resetar arquivo, recomeçar, jogar fora, restore",
    "rescue.discard-local-changes.default.1":
        "Joga fora as suas edições não preparadas neste arquivo. Não há como desfazer edições que nunca foram commitadas.",
    "rescue.staged-wrong-file.phrase": "preparei um arquivo sem querer",
    "rescue.staged-wrong-file.summary": "Tire um arquivo do próximo commit sem mexer no que há nele.",
    "rescue.staged-wrong-file.why":
        "Preparar só coloca um arquivo na lista do próximo commit. O `restore --staged` o tira dessa lista de novo e deixa as suas edições em paz. Num repositório novinho, sem nenhum commit, use `git rm --cached secrets.txt`, porque ainda não existe um último commit de onde restaurar.",
    "rescue.staged-wrong-file.terms":
        "tirar da preparação, remover do staging, desfazer git add, área de staging, índice, unstage",
    "rescue.staged-wrong-file.default.1":
        "Tira o arquivo da preparação. As suas alterações nele continuam exatamente como estão.",
    "rescue.deleted-a-file.phrase": "apaguei um arquivo sem querer",
    "rescue.deleted-a-file.summary":
        "Traga de volta do Git um arquivo apagado, seja que você o apagou há um minuto ou num commit da semana passada.",
    "rescue.deleted-a-file.why":
        "Desde que um arquivo tenha sido commitado uma vez, o Git ainda tem todas as versões commitadas dele. Se a exclusão ainda não foi commitada, restaure-o a partir do seu último commit. Se foi, procure o commit que o apagou e pegue a versão de logo antes: `~1` significa um commit antes. Um arquivo que nunca foi commitado nunca esteve no Git, então o Git não consegue trazê-lo de volta.",
    "rescue.deleted-a-file.terms":
        "arquivo apagado, recuperar arquivo, restaurar arquivo, trazer arquivo de volta, rm por engano, deletei o arquivo",
    "rescue.deleted-a-file.uncommitted.label": "Ainda sem commit",
    "rescue.deleted-a-file.uncommitted.1":
        "Traz o arquivo de volta a partir do seu último commit, seja que você o apagou com `rm` ou com `git rm`.",
    "rescue.deleted-a-file.committed.label": "Exclusão commitada",
    "rescue.deleted-a-file.committed.1":
        "A linha mais nova é o commit que apagou o arquivo. Mantenha o `--`: o arquivo não existe mais, então o Git precisa saber que é um caminho.",
    "rescue.deleted-a-file.committed.2": "Restaura o arquivo como estava um commit antes da exclusão.",
    "rescue.deleted-a-file.committed.3": "Prepare-o de novo.",
    "rescue.deleted-a-file.committed.4": "E faça o commit para trazê-lo de volta ao histórico.",
    "rescue.merged-wrong-branch.phrase": "fiz merge da branch errada",
    "rescue.merged-wrong-branch.summary":
        "Desfaça um merge que você não queria fazer, antes ou depois de enviá-lo por push.",
    "rescue.merged-wrong-branch.why":
        "Antes de um merge, o Git guarda onde a sua branch estava como `ORIG_HEAD`, então resetar para ele desfaz o merge de uma vez. Faça isso na hora: o próximo reset, rebase ou pull sobrescreve o `ORIG_HEAD`. Depois do push, reverta o commit de merge. Uma pegadinha: o Git então considera a branch mesclada, então, se você a quiser de verdade mais tarde, reverta o revert primeiro.",
    "rescue.merged-wrong-branch.terms":
        "desfazer merge, merge errado, reverter merge, merge acidental, commit de merge, undo merge",
    "rescue.merged-wrong-branch.local.1":
        "Coloca a sua branch de volta onde estava antes do merge. Também restaura alterações sem commit em arquivos rastreados.",
    "rescue.merged-wrong-branch.pushed.1":
        "`a1b2c3d` é o commit de merge. O `-m 1` diz qual lado manter: a branch na qual você fez o merge.",
    "rescue.merged-wrong-branch.pushed.2": "Compartilhe o desfazer.",
    "rescue.merge-conflict.phrase": "caí num conflito de merge",
    "rescue.merge-conflict.summary":
        "As duas branches mudaram as mesmas linhas e o Git quer que você decida. Resolva em quatro passos ou desista.",
    "rescue.merge-conflict.why":
        "O Git mescla sozinho tudo o que consegue. Só onde os dois lados mudaram as mesmas linhas ele para e escreve as duas versões no arquivo, entre `<<<<<<<`, `=======` e `>>>>>>>`. Você escolhe o que fica, o `git add` avisa o Git que o arquivo está resolvido, e o commit conclui o merge. Nada se perde enquanto você faz isso, e o `git merge --abort` leva você de volta ao começo a qualquer momento.",
    "rescue.merge-conflict.terms":
        "marcadores de conflito, both modified, resolver conflito, merge falhou, abortar merge, conflito de merge",
    "rescue.merge-conflict.resolve.label": "Resolver",
    "rescue.merge-conflict.resolve.1": "Lista os arquivos com conflito em “both modified”.",
    "rescue.merge-conflict.resolve.2":
        "Abra cada um desses arquivos. Entre `<<<<<<<` e `>>>>>>>` você vê as duas versões: mantenha o que deve ficar e apague as três linhas de marcador.",
    "rescue.merge-conflict.resolve.3": "Marca o arquivo como resolvido. Repita para cada arquivo em conflito.",
    "rescue.merge-conflict.resolve.4": "Conclui o merge com a mensagem preparada pelo Git, sem abrir um editor.",
    "rescue.merge-conflict.abort.label": "Quero sair",
    "rescue.merge-conflict.abort.1":
        "Cancela o merge e devolve tudo ao que era. Suas outras alterações sem commit sobrevivem.",
    "rescue.rebase-conflict.phrase": "travei num rebase com conflitos",
    "rescue.rebase-conflict.summary":
        "Um rebase parou no meio por causa de um conflito. Conclua-o ou volte ao que era.",
    "rescue.rebase-conflict.why":
        "Um rebase reaplica os seus commits um por vez em cima de outra branch e pausa em cada um que entra em conflito. Por isso você pode ter que resolver, adicionar e continuar mais de uma vez. Atenção: durante um rebase os lados ficam trocados em relação a um merge. O `HEAD` é a branch sobre a qual você está fazendo o rebase, e a sua própria alteração é o outro lado. O `git rebase --abort` está sempre disponível até o último commit passar.",
    "rescue.rebase-conflict.terms":
        "rebase travado, could not apply, continuar rebase, abortar rebase, conflito de rebase interativo, rebase parado",
    "rescue.rebase-conflict.resolve.label": "Resolver",
    "rescue.rebase-conflict.resolve.1":
        "Corrija os arquivos em conflito. Cuidado: num rebase, o lado `HEAD` é a branch sobre a qual você está fazendo o rebase, e o seu commit é o outro.",
    "rescue.rebase-conflict.resolve.2": "Marca o arquivo como resolvido.",
    "rescue.rebase-conflict.resolve.3":
        "Segue com os commits restantes. Se o editor abrir para a mensagem, salve e feche. Repita para cada commit que entrar em conflito.",
    "rescue.rebase-conflict.abort.label": "Quero sair",
    "rescue.rebase-conflict.abort.1": "Sua branch volta exatamente para onde estava antes do rebase.",
    "rescue.local-changes-would-be-overwritten.phrase":
        "não consigo trocar de branch por causa das minhas alterações locais",
    "rescue.local-changes-would-be-overwritten.summary":
        "O Git não troca enquanto o seu trabalho sem commit se perderia. Ponha-o de lado, troque e traga-o de volta depois.",
    "rescue.local-changes-would-be-overwritten.why":
        "Trocar de branch reescreve os seus arquivos, e o Git se recusa a fazer isso quando destruiria edições que não existem em nenhum outro lugar. O `git stash` move essas edições para uma prateleira e deixa a árvore de trabalho limpa. O `git stash` simples só leva arquivos rastreados: se o Git reclamar de arquivos não rastreados, use `git stash -u`. Aplicar o stash numa branch diferente pode dar conflito; o Git então mantém o stash, então nada se perde.",
    "rescue.local-changes-would-be-overwritten.terms":
        "would be overwritten, não consigo trocar, guardar alterações, stash, alterações sem commit, erro de checkout",
    "rescue.local-changes-would-be-overwritten.default.1":
        "Coloca as suas alterações sem commit numa prateleira. A árvore de trabalho está limpa agora.",
    "rescue.local-changes-would-be-overwritten.default.2": "Agora a troca funciona.",
    "rescue.local-changes-would-be-overwritten.default.3": "Depois, de volta à sua própria branch …",
    "rescue.local-changes-would-be-overwritten.default.4": "… tire as alterações da prateleira de novo.",
    "rescue.detached-head.phrase": "caí no estado “detached HEAD”",
    "rescue.detached-head.summary":
        "O HEAD aponta para um commit em vez de uma branch. Guarde o que você fez numa nova branch ou simplesmente volte.",
    "rescue.detached-head.why":
        "Normalmente o HEAD aponta para uma branch, e cada novo commit move essa branch para a frente. Depois de fazer checkout direto de um commit, o HEAD aponta para o próprio commit: você não está em nenhuma branch. Dá para olhar em volta e até fazer commits, mas nada guarda esses commits quando você sai. Criar uma branch dá a eles um nome que os guarda.",
    "rescue.detached-head.terms":
        "detached, HEAD desanexado, sem cabeça, fora de qualquer branch, não estou em nenhuma branch, checkout de um commit, HEAD detached at, head solto",
    "rescue.detached-head.keep.label": "Guardar o que eu fiz",
    "rescue.detached-head.keep.1":
        "Cria uma branch bem onde você está. Tudo o que você commitou enquanto estava desanexado agora está seguro nela.",
    "rescue.detached-head.leave.label": "Só voltar",
    "rescue.detached-head.leave.1":
        "De volta à main. O Git avisa sobre os commits que você deixa para trás e exibe o hash deles, então você ainda poderia salvá-los com `git branch <nome> <hash>`.",
    "rescue.branch-behind-main.phrase": "preciso da main mais recente na minha branch de feature",
    "rescue.branch-behind-main.summary":
        "A main andou enquanto você trabalhava. Traga os novos commits dela para a sua branch com um rebase ou um merge.",
    "rescue.branch-behind-main.why":
        "Os dois jeitos terminam com a sua branch contendo tudo o que há na main. Um rebase reaplica os seus commits em cima da main mais nova, o que dá um histórico em linha reta, mas cria novos commits, então uma branch que você já enviou por push precisa de um push forçado. Um merge adiciona um commit de merge e não reescreve nada, que é a escolha segura quando outras pessoas trabalham na mesma branch.",
    "rescue.branch-behind-main.terms":
        "atualizar branch, sincronizar com a main, atrás da main, desatualizada, rebase na main, merge da main na branch",
    "rescue.branch-behind-main.rebase.label": "Rebase",
    "rescue.branch-behind-main.rebase.1": "Confirme que você está na sua branch de feature.",
    "rescue.branch-behind-main.rebase.2": "Baixa os commits mais novos do remoto sem mudar os seus arquivos.",
    "rescue.branch-behind-main.rebase.3":
        "Reaplica os seus commits em cima da main mais recente. Conflitos? Veja o guia sobre conflitos de rebase.",
    "rescue.branch-behind-main.rebase.4":
        "Só se você já tinha enviado a branch por push. Ignore a dica do Git de fazer pull aqui: ele misturaria as cópias antigas de volta. O `--force-if-includes` ainda para se um colega enviou algo para a branch nesse meio tempo.",
    "rescue.branch-behind-main.merge.label": "Merge",
    "rescue.branch-behind-main.merge.1": "Confirme que você está na sua branch de feature.",
    "rescue.branch-behind-main.merge.2": "Baixa os commits mais novos do remoto sem mudar os seus arquivos.",
    "rescue.branch-behind-main.merge.3":
        "Faz o merge dos novos commits da main na sua branch com um commit de merge. Seguro em branches compartilhadas.",
    "rescue.wrong-branch-name.phrase": "dei o nome errado à minha branch",
    "rescue.wrong-branch-name.summary":
        "Renomeie uma branch localmente e também no remoto, se você já a enviou por push.",
    "rescue.wrong-branch-name.why":
        "Renomear só muda o rótulo. Commits e histórico continuam iguais. No remoto não existe renomear: você envia o novo nome e exclui o antigo. O `-u` importa: depois de renomear, a branch ainda rastreia o nome antigo no remoto, e o `git push` simples se recusaria até você apontá-la para o novo.",
    "rescue.wrong-branch-name.terms":
        "renomear branch, erro de digitação no nome da branch, mudar nome da branch, mover branch",
    "rescue.wrong-branch-name.local.1":
        "Renomeia a branch em que você está. Para outra branch: `git branch -m nome-antigo novo-nome`.",
    "rescue.wrong-branch-name.pushed.1": "Renomeie-a localmente primeiro.",
    "rescue.wrong-branch-name.pushed.2":
        "Envia o novo nome e o torna o upstream, então o `git push` simples volta a funcionar.",
    "rescue.wrong-branch-name.pushed.3":
        "Exclui o nome antigo no remoto. No GitHub isso fecha os pull requests abertos a partir dele, então, com um PR aberto, renomeie a branch no próprio GitHub.",
    "rescue.tagged-wrong-commit.phrase": "marquei o commit errado com uma tag",
    "rescue.tagged-wrong-commit.summary": "Mova uma tag para o commit certo, localmente e no remoto.",
    "rescue.tagged-wrong-commit.why":
        'Tags existem para ficar paradas, então o Git não move uma em silêncio. Você a exclui e a cria de novo. A tag antiga era anotada, com mensagem? Recrie-a com `git tag -a v1.0 a1b2c3d -m "Release 1.0"`. Colegas que já fizeram fetch da tag antiga a mantêm até rodarem `git fetch --tags --force`.',
    "rescue.tagged-wrong-commit.terms":
        "mover tag, retag, tag errada, tag de release, excluir tag, tag já existe, apaguei a tag",
    "rescue.tagged-wrong-commit.local.1": "Exclui a tag. O Git exibe para qual commit ela apontava.",
    "rescue.tagged-wrong-commit.local.2": "Cria a tag de novo, no commit certo.",
    "rescue.tagged-wrong-commit.pushed.1": "Exclui a tag localmente.",
    "rescue.tagged-wrong-commit.pushed.2": "Cria de novo no commit certo.",
    "rescue.tagged-wrong-commit.pushed.3": "Exclui a tag antiga no remoto.",
    "rescue.tagged-wrong-commit.pushed.4": "Envia a tag corrigida.",
    "rescue.push-rejected.phrase": "tive meu push rejeitado",
    "rescue.push-rejected.summary":
        "Alguém enviou antes de você. Coloque os seus commits em cima dos dele e envie de novo, sem forçar.",
    "rescue.push-rejected.why":
        "O Git só aceita um push que se apoie no que o remoto já tem. Os novos commits de um colega faltam na sua branch, então o seu push os apagaria, e o Git diz não. O `pull --rebase` baixa os commits dele e reaplica os seus por cima, e depois disso o seu push é um simples passo à frente. Tem alterações sem commit? Acrescente `--autostash`.",
    "rescue.push-rejected.warning":
        "A mensagem diz non-fast-forward logo depois de você ter feito amend ou rebase em commits que já tinha enviado? Então fazer pull desfaria a sua reescrita. Use `git push --force-with-lease` na sua própria branch.",
    "rescue.push-rejected.terms":
        "push rejeitado, não consigo fazer push, failed to push, o remoto contém trabalho, atrás do remoto, rejected, non-fast-forward",
    "rescue.push-rejected.default.1":
        "Baixa os commits dos seus colegas e coloca os seus por cima. Conflitos? Resolva como num rebase.",
    "rescue.push-rejected.default.2": "Agora passa.",
    "rescue.no-upstream-branch.phrase": "não consigo fazer push: “has no upstream branch”",
    "rescue.no-upstream-branch.summary":
        "Sua nova branch ainda não existe no remoto. Um push com -u a cria e liga as duas.",
    "rescue.no-upstream-branch.why":
        "Uma nova branch local não tem par no remoto, então o `git push` simples não sabe para onde ir. O `-u` (abreviação de `--set-upstream`) envia a branch e lembra do par, e depois disso push e pull funcionam sem argumentos. Desde o Git 2.37 dá para automatizar isso: `git config --global push.autoSetupRemote true`.",
    "rescue.no-upstream-branch.terms":
        "sem upstream, definir upstream, primeiro push, push de branch nova, branch de rastreamento, no upstream",
    "rescue.no-upstream-branch.default.1":
        "Envia a branch e faz de `origin/feature/login` o upstream dela. Daqui em diante `git push` e `git pull` simples funcionam.",
    "rescue.pull-divergent-branches.phrase": "não consigo fazer pull: “You have divergent branches”",
    "rescue.pull-divergent-branches.summary":
        "Você e o remoto têm commits novos, e o Git quer saber como combiná-los. Escolha uma vez e a mensagem some.",
    "rescue.pull-divergent-branches.why":
        "Quando os dois lados andaram, um pull pode mesclá-los ou reaplicar os seus commits por cima. As versões recentes do Git não escolhem mais uma em silêncio e perguntam a você. Rebase mantém o histórico em linha reta; merge mantém cada commit exatamente como era. Os dois servem, o importante é escolher de propósito.",
    "rescue.pull-divergent-branches.terms":
        "branches divergentes, reconciliar, pull rebase, pull merge, fast-forward only, divergent branches",
    "rescue.pull-divergent-branches.default.1":
        "Reaplica os seus commits locais em cima dos remotos: histórico em linha reta, sem commit de merge.",
    "rescue.pull-divergent-branches.default.2":
        "Opcional: torne isso o padrão e nunca mais veja a mensagem. Prefere merges? Use `false` em vez de `true`.",
    "rescue.unrelated-histories.phrase": "apareceu “refusing to merge unrelated histories”",
    "rescue.unrelated-histories.summary":
        "Seu repositório local e o remoto começaram separados, em geral com um README criado no GitHub. Una-os uma vez.",
    "rescue.unrelated-histories.why":
        "Os dois históricos não têm nenhum commit em comum, então o Git se recusa a fazer o merge por padrão para proteger você de juntar dois projetos sem relação por engano. Quando eles realmente são o mesmo projeto, a flag permite o merge uma vez. Se os dois lados tiverem um arquivo com o mesmo nome, como o README.md, resolva esse conflito como qualquer outro.",
    "rescue.unrelated-histories.terms":
        "históricos sem relação, repositório novo, primeiro push, readme, repo criado no github, unrelated histories",
    "rescue.unrelated-histories.default.1":
        "Faz o merge do histórico remoto, muitas vezes só um README, no seu. O `--no-rebase` faz disso um merge, independentemente de como o pull está configurado.",
    "rescue.unrelated-histories.default.2": "Envia o histórico combinado e liga a main a origin/main.",
    "rescue.find-breaking-commit.phrase": "não sei qual commit quebrou o app",
    "rescue.find-breaking-commit.summary":
        "Deixe o Git achar o commit culpado com uma busca binária: um punhado de testes, mesmo entre centenas de commits.",
    "rescue.find-breaking-commit.why":
        "O bisect divide ao meio o intervalo de suspeitos a cada resposta. Entre um commit bom e um ruim com 100 commits de distância, você testa umas sete vezes. Funciona com qualquer teste que você consiga rodar: abrir o app, rodar um script. O `git bisect run npm test` até faz o teste para você.",
    "rescue.find-breaking-commit.terms":
        "qual commit quebrou, regressão, achar bug, busca binária, primeiro commit ruim, bisect",
    "rescue.find-breaking-commit.default.1": "Começa a busca.",
    "rescue.find-breaking-commit.default.2": "O commit em que você está está quebrado.",
    "rescue.find-breaking-commit.default.3":
        "Este ainda funcionava. O Git faz checkout de um commit no meio do caminho.",
    "rescue.find-breaking-commit.default.4":
        "Teste o app e responda `git bisect good` ou `git bisect bad`. Repita até o Git dizer qual é o primeiro commit ruim.",
    "rescue.find-breaking-commit.default.5": "Encerra a busca e leva você de volta ao ponto de partida.",
    "rescue.who-changed-this-line.phrase": "preciso saber quem mudou esta linha e por quê",
    "rescue.who-changed-this-line.summary":
        "Encontre o commit por trás de qualquer linha de código, com o autor, a data e o motivo de ela ter sido escrita.",
    "rescue.who-changed-this-line.why":
        "O blame rotula cada linha com o commit que mexeu nela por último. A mensagem e o diff desse commit geralmente dizem por quê. Para seguir uma linha por todas as suas alterações, e não só a última, use `git log -L 10,20:index.html`. E o `-w` faz o blame pular commits que só mudaram espaços em branco.",
    "rescue.who-changed-this-line.terms":
        "blame, quem escreveu isso, autor da linha, histórico da linha, annotate, quem mexeu",
    "rescue.who-changed-this-line.default.1": "Mostra commit, autor e data das linhas 10 a 20.",
    "rescue.who-changed-this-line.default.2":
        "Mostra a mensagem e o diff completo desse commit. Tire um `^` no início do hash, se o blame exibiu um.",
};

export default rescue;
