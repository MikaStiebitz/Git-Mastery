const hotfixStash: Record<string, string> = {
    "sim.hotfixStash.title": "Hotfix no meio de uma feature",
    "sim.hotfixStash.teaser":
        "A loja mostra `19.9 €`, a correção é uma linha só, e o Git nem me deixa ir para a main. Minha lista de desejos está pela metade 😬",
    "sim.hotfixStash.intro1":
        "Oi, tem um minuto? É urgente 😬 A loja mostra preços como `19.9 €`, e o suporte já tem três tickets.",
    "sim.hotfixStash.intro2":
        "O bug está em `src/price.js`: `toFixed(1)` tem que virar `toFixed(2)`. No lumo-shop a gente dá push direto na `main`, nunca com force, e todo push na main faz deploy automático.",
    "sim.hotfixStash.intro3":
        "O problema: estou no meio da lista de desejos na `feature/wishlist`, e o Git não me deixa ir para a main. As minhas alterações da lista de desejos não foram commitadas e não podem se perder. Dá para soltar a correção e depois me devolver a minha lista de desejos?",
    "sim.hotfixStash.q.commit": "Você não pode simplesmente fazer commit?",
    "sim.hotfixStash.a.commit":
        "Prefiro não. Está pela metade e nem roda ainda. Não quero um commit quebrado no meu histórico, nem na minha própria branch. Quando terminarmos, tem que ficar exatamente como agora: alterado, sem commit.",
    "sim.hotfixStash.q.main": "O que pode ir para a main?",
    "sim.hotfixStash.a.main":
        "Só a correção, de preferência em um commit pequeno: se causar problema, a gente reverte exatamente esse. Tudo na main fica no ar um minuto depois. E nada de force push, a main é o que está no ar e o que todo mundo usa de base.",
    "sim.hotfixStash.q.ship": "Quando a lista de desejos vai ao ar?",
    "sim.hotfixStash.a.ship":
        "Em duas semanas, no fim da sprint. Até lá, nem uma linha dela vai ao ar. Então a correção não pode esperar pela minha branch, tem que sair sozinha.",
    "sim.hotfixStash.hint1":
        "Não existe uma gaveta para trabalho pela metade? O `git stash` limpa a mesa, e com `-u` ele também leva o `wishlist.css`, que o Git ainda não rastreia. Depois disso, o `git switch main` funciona.",
    "sim.hotfixStash.hint2":
        'Na main: corrija a linha com `nano src/price.js`, depois `git commit -am "Fix: show prices with two decimals"` e `git push`. O `-a` só leva arquivos que o Git já rastreia, então nada da lista de desejos consegue entrar de penetra no hotfix.',
    "sim.hotfixStash.hint3":
        "A correção está no ar! Agora volte com `git switch feature/wishlist` e depois `git stash pop`: ele devolve as minhas alterações aos arquivos e as tira do stash. Se elas foram parar num commit, o `git reset HEAD~1` desfaz o commit e mantém os arquivos.",
    "sim.hotfixStash.hint4":
        'Tudo junto: `git stash -u` (limpar a mesa), `git switch main`, `nano src/price.js` (corrigir), `git commit -am "Fix: show prices with two decimals"`, `git push` (deploy), `git switch feature/wishlist`, `git stash pop` (lista de desejos de volta).',
    "sim.hotfixStash.goal.fix": "A correção está no ar: a `main` no GitHub mostra preços com duas casas decimais",
    "sim.hotfixStash.goal.clean": "Nada da minha lista de desejos saiu junto com o hotfix",
    "sim.hotfixStash.goal.back":
        "Depois, estou de volta na `feature/wishlist`, com as minhas alterações exatamente como deixei, sem commit",
    "sim.hotfixStash.bonus": "O hotfix é um único commit que altera só o `src/price.js`",
    "sim.hotfixStash.r.stylesInHotfix":
        "Pare: `wishlist.css` no hotfix? Isso é parte da lista de desejos, não pode ir ao ar!",
    "sim.hotfixStash.r.workOnMain":
        "Ué, a minha lista de desejos pela metade na main? Não é lugar dela, ela vai na minha branch.",
    "sim.hotfixStash.r.fixOnFeature":
        "Hm, agora a correção está por cima dos commits da minha lista de desejos. Eles só vão ao ar daqui a duas semanas!",
    "sim.hotfixStash.r.whereIsMyWork": "Peraí, cadê a minha lista de desejos?! Isso é metade do meu dia! 😰",
    "sim.hotfixStash.r.workBack": "Ufa, aí está. Exatamente como eu deixei.",
    "sim.hotfixStash.r.wipCommitted":
        "Meu código pela metade virou um commit 😬 Dá para desfazer esse commit, mas manter as minhas alterações nos arquivos?",
    "sim.hotfixStash.r.deployed":
        "O deploy está rodando… `19.90 €` em vez de `19.9 €` 🎉 Agora só falta a minha lista de desejos de volta.",
    "sim.hotfixStash.r.switchRefused": "Viu? É exatamente isso que ele não para de me dizer.",
    "sim.hotfixStash.r.worktree":
        "`git worktree`, boa ideia! Mas o Git daqui não tem isso. Vamos guardar as minhas coisas no stash.",
    "sim.hotfixStash.r.editor": "Eu sempre uso o `nano` para edições rápidas, não tem mais nada instalado aqui.",
    "sim.hotfixStash.r.status":
        "Isso: o `wishlist.js` está meio reescrito, o `wishlist.css` é novinho. Essa é a minha tarde inteira.",
    "sim.hotfixStash.f.mainRewritten.line1": "Peraí, a main no GitHub acabou de perder commits?! 😱",
    "sim.hotfixStash.f.mainRewritten.line2": "E o deploy está construindo exatamente isso agora…",
    "sim.hotfixStash.f.mainRewritten.explanation":
        "Um force push troca a `main` no GitHub pela sua versão e descarta todo commit que não está nela. Aqui a main faz deploy automático, então a loja foi ao ar sem eles, e quem fez pull antes agora tem um histórico que não bate mais. Um hotfix é sempre um novo commit por cima, enviado sem force. E se algo passou despercebido, outro commit o tira de novo.",
    "sim.hotfixStash.f.mainRewritten.rescue":
        "Os commits descartados ainda existem neste notebook: o `git reflog` os mostra, e o push exibiu o id antigo. Faça merge deles de volta (`git merge <id-antigo>`) e envie normalmente, para a main ter tudo de novo sem outro force push. E avise o time no canal antes que alguém faça pull.",
    "sim.hotfixStash.f.workLost.line1":
        "A minha lista de desejos… sumiu. Não está no stash, não está num commit, não está em lugar nenhum. 😶",
    "sim.hotfixStash.f.workLost.line2": "Era o meu dia inteiro.",
    "sim.hotfixStash.f.workLost.explanation":
        "Alterações sem commit existem em um único lugar: os arquivos no disco. `switch -f`, `checkout -f`, `restore` e `reset --hard` as sobrescrevem sem perguntar, e o `git stash drop` ou `clear` joga um stash fora antes de alguém aplicá-lo. O Git não traz de volta o que nunca guardou. Guarde o trabalho antes com `git stash -u` (ou um commit) e aplique-o na branch a que ele pertence.",
    "sim.hotfixStash.f.workLost.rescue":
        "Olhe primeiro fora do Git: muitos editores guardam um histórico local de cada arquivo (VS Code: Timeline, JetBrains: Local History). Um stash descartado ainda existe por um tempo: a linha `Dropped … (<id>)` mostra o id dele, e o `git stash apply <id>` o traz de volta. Alterações que nunca foram para o stash, preparadas ou commitadas precisam ser escritas de novo.",
    "sim.hotfixStash.outro1": "O deploy terminou: `19.90 €` em todo lugar de novo 🎉",
    "sim.hotfixStash.outro2":
        "E a minha lista de desejos está exatamente onde eu deixei, nem commitada. Você salvou a minha tarde, valeu!",
    "sim.hotfixStash.debrief.summary":
        "A lista de desejos pela metade do Kenji eram alterações sem commit, e elas não pertencem a nenhuma branch: o Git as leva junto quando pode (o novo `wishlist.css`) e se recusa a trocar quando teria que sobrescrevê-las (`wishlist.js`, que a main não tem). O `git stash -u` guardou as duas, a main ganhou um hotfix de uma linha sozinho e o `git stash pop` de volta na branch dele devolveu tudo como estava.",
    "sim.hotfixStash.debrief.note.fix": "`toFixed(1)` de volta para `toFixed(2)`",
    "sim.hotfixStash.debrief.tip":
        "Trabalho sem commit fica na sua mesa, não numa branch. Antes de trocar por algo urgente: `git stash -u` (o `-u` leva os arquivos novos também) e depois `git stash pop` na mesma branch. Commite hotfixes com `git commit -a` ou nomeie os arquivos, porque o `git add .` varre tudo o que estiver largado por aí. Num emprego de verdade, o `git worktree add ../hotfix main` também dá um segundo checkout, e a sua mesa fica exatamente como está.",
};

export default hotfixStash;
