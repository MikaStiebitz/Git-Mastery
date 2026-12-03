const revertPushed: Record<string, string> = {
    "sim.revertPushed.title": "Quebrado em produção",
    "sim.revertPushed.teaser":
        "O checkout está quebrado em produção e eu estou preso na call do incidente. Dá para você pegar o meu notebook? 🔥",
    "sim.revertPushed.intro1":
        "Tem um minuto? O checkout está quebrado em produção desde o deploy de ontem: o total do carrinho só mostra o preço do último item 🔥",
    "sim.revertPushed.intro2":
        "Estou na call do incidente, então pega o meu notebook. Meu palpite é que seja algo em `src/cart.js`, mas não tive tempo de olhar.",
    "sim.revertPushed.intro3":
        "A `main` foi enviada e todo mundo já fez pull, então nada de reescrever histórico e nada de force push. Todo push na main faz deploy: ache o commit que quebrou e solte a correção, sem levar mais nada junto.",
    "sim.revertPushed.q.pushed": "Alguém fez pull desde ontem?",
    "sim.revertPushed.a.pushed":
        "Todo mundo. Saiu com o deploy de ontem, e o time inteiro já fez pull da main desde então. Então o que a gente fizer vai por cima: o histórico de ninguém é reescrito.",
    "sim.revertPushed.q.coupons": "Tem alguma coisa que não pode quebrar?",
    "sim.revertPushed.a.coupons":
        "Os códigos de cupom do Tim. Foram ao ar hoje de manhã, e o marketing já mandou a newsletter com o `WELCOME10`. Se eles pararem de funcionar, esse é o próximo incidente.",
    "sim.revertPushed.q.rollback": "Não dá para simplesmente fazer rollback do deploy?",
    "sim.revertPushed.a.rollback":
        "O nosso deploy é só o que está na `main`, não existe botão de rollback. Voltar para ontem também tiraria do ar o trabalho de hoje de manhã. Corrija a main, e a produção acompanha um minuto depois.",
    "sim.revertPushed.hint1":
        "O total só conta o último item, e começou com o deploy de ontem. Qual dos commits de ontem mudou o `src/cart.js`, e como? Vamos achar esse único commit e desfazer só ele.",
    "sim.revertPushed.hint2":
        "O `git log -p -- src/cart.js` ou o `git blame src/cart.js` mostra quem mudou qual linha. E para desfazer um commit que já foi enviado, existe o `git revert`: ele adiciona um novo commit que faz exatamente o oposto, e tudo o que veio depois fica.",
    "sim.revertPushed.hint3":
        "O `git revert` com o id de “Simplify cart total” desfaz exatamente a minha única linha, então as linhas de cupom do Tim ficam. Depois um `git push` simples: ele só adiciona um commit por cima, então passa sem force e faz o deploy da correção.",
    "sim.revertPushed.hint4":
        "O caminho todo: `git log -p -- src/cart.js` (achar), `git revert <id>` (um novo commit, exatamente o oposto do meu), `git push` (faz o deploy). Se uma tentativa anterior já está no GitHub, desfaça-a também com `git revert`. Se a minha `main` voltou para trás, faça antes `git reset --hard origin/main`. No fim, a minha `main` deve ser exatamente a do GitHub.",
    "sim.revertPushed.goal.history": "O histórico que todo mundo puxou continua como está: a correção vai por cima",
    "sim.revertPushed.goal.fixed":
        "No GitHub, o carrinho soma todos os itens de novo, e os cupons do Tim continuam funcionando",
    "sim.revertPushed.goal.synced": "Minha `main` aqui também tem a correção e coincide com a do GitHub, sem sobras",
    "sim.revertPushed.bonus": "Um revert limpo: exatamente um novo commit que desfaz o meu, mais nada",
    "sim.revertPushed.r.couponsLive":
        "Ué, alguém mexeu nos cupons? O `WELCOME10` parou de funcionar na prod um minuto atrás 😳",
    "sim.revertPushed.r.mainLostCommits":
        "Hm, a minha `main` está sem commits que estão no GitHub desde ontem. Você só os tiraria de lá com um force push, e isso está fora de cogitação.",
    "sim.revertPushed.r.couponsGone":
        "O total soma de novo, claro. Mas agora os cupons do Tim sumiram! Esse é o arquivo inteiro de ontem, não só a minha linha.",
    "sim.revertPushed.r.culprit": "Aí está: `total =` em vez de `total +=`. E o autor é… eu. Ótimo 🤦",
    "sim.revertPushed.r.forced":
        "Passou, mas por favor nada de `--force` na main, nem quando por acaso não perde nada. Um novo commit por cima sobe com um `git push` simples.",
    "sim.revertPushed.r.bisectRun":
        "Não há script de teste neste notebook para o `bisect run`. Marque à mão, `good` ou `bad`: uma olhada no `src/cart.js` diz tudo.",
    "sim.revertPushed.r.editor":
        "Só o `nano` neste notebook, desculpa. `nano src/cart.js` se quiser mudar alguma coisa.",
    "sim.revertPushed.r.look": "Boa, olhe primeiro. Faz uma hora que fico olhando dashboards, não o Git.",
    "sim.revertPushed.f.historyRewritten.line1":
        "Pare. A `main` do GitHub não tem mais o histórico que todo mundo puxou 😱",
    "sim.revertPushed.f.historyRewritten.line2":
        "E isso foi para produção também. Agora o notebook de ninguém bate com o GitHub, e o meu celular já está vibrando.",
    "sim.revertPushed.f.historyRewritten.explanation":
        "A `main` era compartilhada: com deploy, puxada pelo time inteiro, e o Tim, o Malik e a Aylin tinham construído em cima dela. Reescrevê-la no GitHub (um reset ou rebase mais um force push) troca o histórico que todo mundo tem por outro. Commits descartados somem da produção na hora, e o próximo pull de todos briga com um histórico que não existe mais: commits duplicados, conflitos ou alguém dando force push da versão antiga de volta. Um erro já enviado se desfaz com um novo commit por cima: `git revert`.",
    "sim.revertPushed.f.historyRewritten.rescue":
        "Recoloque exatamente o que estava lá, rápido: a ponta antiga está no seu reflog (`git reflog`, logo antes do reset). O `git push --force-with-lease origin <id-antigo>:main` a restaura. Avise o canal do time na hora, para ninguém fazer pull ou push da versão reescrita nesse meio tempo. Depois faça direito: `git revert` do commit quebrado e push normal.",
    "sim.revertPushed.outro1":
        "O deploy terminou, e o carrinho soma todos os itens de novo ✅ Os cupons do Tim também continuam funcionando.",
    "sim.revertPushed.outro2":
        "Vai para o documento do incidente: causa “Simplify cart total” (minha 🙈), corrigida com um novo commit por cima, nada reescrito. Valeu!",
    "sim.revertPushed.debrief.summary":
        "O “Simplify cart total” do Jonas transformou `total = total + …` em `total = …`, então o laço ficou só com o preço do último item. Foi para produção e todo mundo fez pull, e hoje de manhã os códigos de cupom do Tim chegaram ao mesmo arquivo, a poucas linhas de distância. O `git revert` adicionou um novo commit que desfaz exatamente essa linha: os cupons ficaram, e o histórico de ninguém mudou.",
    "sim.revertPushed.debrief.note.id": "o id de “Simplify cart total” no log",
    "sim.revertPushed.debrief.tip":
        "Enviado quer dizer compartilhado: desfaça com um novo commit (`git revert`), nunca reescrevendo o histórico. E reverta o commit, não o arquivo: uma cópia antiga de um arquivo joga fora tudo o que mudou nele desde então.",
};

export default revertPushed;
