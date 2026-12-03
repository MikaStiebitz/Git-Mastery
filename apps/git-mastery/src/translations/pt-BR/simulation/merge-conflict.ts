const mergeConflict: Record<string, string> = {
    "sim.mergeConflict.title": "Conflito no pull request",
    "sim.mergeConflict.teaser":
        "Meu pull request tem conflitos, e a demo para o cliente está chegando. Dá para me ajudar? 😬",
    "sim.mergeConflict.intro1":
        "Oi, tem um segundo? A demo para o cliente é daqui a pouco, e o meu PR do banner não faz merge 😬",
    "sim.mergeConflict.intro2":
        "O GitHub diz “This branch has conflicts that must be resolved”. Então fiz fetch e merge do `origin/main` na minha branch, e agora o Git diz CONFLICT. Dá uma olhada no terminal.",
    "sim.mergeConflict.intro3":
        "O Tim adicionou um link de cupom ao banner na main enquanto eu mudava o título. Preciso dos dois. Dá para concluir o merge e subir a minha branch `feature/new-banner` de volta para o GitHub?",
    "sim.mergeConflict.q.result": "Como o banner deve ficar no final?",
    "sim.mergeConflict.a.result":
        "Meu título novo em cima, o link de cupom do Tim logo abaixo. O cliente quer ver os dois na demo. Só o antigo “Welcome to Lumo” pode sair.",
    "sim.mergeConflict.q.branch": "Mais alguém trabalha na sua branch?",
    "sim.mergeConflict.a.branch":
        "Não, a `feature/new-banner` é só minha. O Tim e o Jonas só revisam o pull request. Se precisar reescrever algo nela, pode.",
    "sim.mergeConflict.q.main": "Não dá para colocar direto na main?",
    "sim.mergeConflict.a.main":
        "Não, a main é protegida. Tudo entra por pull request, até para o Jonas. O GitHub só me deixa fazer o merge quando a minha branch tiver tudo o que há na main.",
    "sim.mergeConflict.hint1":
        "As alterações do Tim saíram da minha branch de novo. Elas precisam voltar antes de resolvermos qualquer coisa: o `git merge origin/main` começa o merge de novo, conflito incluído.",
    "sim.mergeConflict.hint2":
        "O Git não conseguiu escolher entre duas linhas vizinhas, então escreveu as duas versões em `src/banner.js`, entre `<<<<<<<` e `>>>>>>>`. Abra com `nano src/banner.js`, mantenha o meu título e o link de cupom do Tim e apague o título antigo e as três linhas de marcador.",
    "sim.mergeConflict.hint3":
        "O arquivo está certo agora, mas o Git ainda não sabe disso. O `git add src/banner.js` marca o conflito como resolvido, o `git commit` (ou `git merge --continue`) conclui o merge e o `git push` atualiza o pull request. Depois de um rebase, é `git rebase --continue` e depois `git push --force-with-lease`.",
    "sim.mergeConflict.hint4":
        "Tudo em ordem: `nano src/banner.js` (meu título e o link do Tim, sem marcadores), `git add src/banner.js`, `git merge --continue`, `git push`.",
    "sim.mergeConflict.goal.merged":
        "O merge está concluído: a minha branch tem a main mais recente, com o commit do Tim, e todo o meu trabalho",
    "sim.mergeConflict.goal.banner":
        "O banner tem o meu título novo e o link de cupom do Tim, sem marcadores de conflito, e nada mais se perdeu",
    "sim.mergeConflict.goal.pushed": "Minha branch está no GitHub, então o pull request pode ser mesclado",
    "sim.mergeConflict.bonus":
        "Nenhum commit com `<<<<<<<` chega ao GitHub. Da última vez, eles foram parar no site de verdade 🙈",
    "sim.mergeConflict.r.markersCommitted1": "Peraí, essas linhas `<<<<<<<` ainda estão no commit! 😱",
    "sim.mergeConflict.r.markersCommitted2":
        "Da última vez elas foram parar no site de verdade. Não podem ficar aí de jeito nenhum.",
    "sim.mergeConflict.r.couponLost":
        "Hm, agora o link de cupom sumiu. Preciso dos dois, o meu título e o link do Tim!",
    "sim.mergeConflict.r.headlineLost":
        "Peraí, agora o meu título novo sumiu 😅 Preciso dos dois, o meu título e o link do Tim.",
    "sim.mergeConflict.r.twoHeadlines":
        "Os marcadores sumiram, boa. Mas agora há dois títulos: o antigo “Welcome to Lumo” tem que sair.",
    "sim.mergeConflict.r.notMarked": "Mas o arquivo está pronto… A gente precisa avisar o Git de algum jeito?",
    "sim.mergeConflict.r.mergeUndone":
        "Ok, tudo voltou ao que era antes do merge. Mas sem o merge, não tem banner novo na demo 😅",
    "sim.mergeConflict.r.status":
        "“both modified”: então o Tim e eu mudamos o `banner.js`. E o resto, o Git já mesclou sozinho?",
    "sim.mergeConflict.r.pushMain":
        "A main não aceita nada direto, ela é protegida. Minhas alterações sobem na `feature/new-banner`, e o pull request faz o resto.",
    "sim.mergeConflict.r.editor":
        "A gente não tem nada disso configurado neste notebook. Eu só edito arquivos com o `nano` ou na aba Arquivos.",
    "sim.mergeConflict.outro1": "O GitHub diz “This branch has no conflicts with the base branch” ✅",
    "sim.mergeConflict.outro2": "Vou fazer o merge agora mesmo. Título e cupom, os dois na demo. Valeu demais!",
    "sim.mergeConflict.debrief.summary":
        "Enquanto a Sofia mudava o título do banner na branch dela, o Tim adicionou um link de cupom na main, na linha logo abaixo. O Git mescla sozinho alterações em lugares diferentes (a folha de estilo e a correção da newsletter da Lena passaram sem dizer nada), mas alterações em linhas vizinhas precisam de uma pessoa. As duas alterações ficaram, o `git add` marcou o conflito como resolvido, um commit de merge o concluiu e o push deixou o pull request em dia com a main.",
    "sim.mergeConflict.debrief.note.resolve": "manter os dois, o título novo e o link de cupom, e tirar os marcadores",
    "sim.mergeConflict.debrief.tip":
        "Um conflito não é um erro, é o Git fazendo uma pergunta: quais linhas pertencem ao resultado? Leia os dois lados, mantenha o que as duas pessoas queriam e apague todas as linhas de marcador. Antes do `git add`, confira o arquivo mais uma vez atrás de `<<<<<<<`: o Git não faz essa checagem por você.",
};

export default mergeConflict;
