const pushRejected: Record<string, string> = {
    "sim.pushRejected.title": "Push rejeitado",
    "sim.pushRejected.teaser": "O GitHub rejeitou o meu push e eu só quero ir para casa. É um commit só! 😩",
    "sim.pushRejected.intro1":
        "Oi, tem um segundo? Meu rate limiting do `/login` está pronto. Um commit, e eu vou embora.",
    "sim.pushRejected.intro2":
        "Mas o `git push` não passa, alguma coisa de “fetch first”. A Aylin deu push na main hoje de manhã, será que é por isso?",
    "sim.pushRejected.intro3":
        "Dá para levar o meu commit para a main? Só sem force push, por favor. Essa é a única regra em que o Jonas é rígido 😅",
    "sim.pushRejected.q.rules": "Tem alguma regra para a main aqui?",
    "sim.pushRejected.a.rules":
        "Coisa pequena vai direto para a main, sem pull request. O Jonas quer a main em linha reta, então sem commits de merge, se der. E nunca force-push na main: todo mundo faz pull dela.",
    "sim.pushRejected.q.pr": "Isso deve passar por um pull request?",
    "sim.pushRejected.a.pr":
        "Não, não no lumo-api. Mudanças pequenas vão direto para a main, tudo bem. Uma branch separada só ficaria parada lá.",
    "sim.pushRejected.q.aylin": "O que a Aylin enviou?",
    "sim.pushRejected.a.aylin":
        "Coisas de pagamento, ela avisou no canal hoje de manhã. Longe do login, então não deve atrapalhar a minha mudança.",
    "sim.pushRejected.hint1":
        "O Git disse “fetch first”. Então o GitHub tem commits que eu ainda não tenho. Dá para trazer esses primeiro, sem perder os meus?",
    "sim.pushRejected.hint2":
        "É para isso que serve o `git pull`: ele busca os commits do GitHub e os combina com os meus. Com `--rebase`, o meu commit vai por cima em vez de virar um commit de merge, do jeito que o Jonas gosta.",
    "sim.pushRejected.hint3":
        "Minha main agora tem tudo o que o GitHub tem, mais o meu commit por cima. Isso faz do push um simples fast-forward para o GitHub: `git push`. Se alguém foi mais rápido de novo, é `git pull --rebase` e `git push` mais uma vez.",
    "sim.pushRejected.hint4":
        "Tudo junto: `git pull --rebase` (commits do GitHub entram, o meu fica por cima) e depois `git push`. Rejeitado de novo? Então alguém deu push no meio: `git pull --rebase` e `git push` de novo, quantas vezes for preciso. Nunca `--force` na main.",
    "sim.pushRejected.goal.team": "Meu push mantém tudo o que o time colocou na `main`, exatamente como escreveram",
    "sim.pushRejected.goal.pushed": "Meu rate limiting está na `main` no GitHub",
    "sim.pushRejected.goal.synced": "Minha `main` voltou a ser igual à do GitHub, sem sobras",
    "sim.pushRejected.bonus": "O Jonas quer a `main` sem commits de merge: uma linha reta",
    "sim.pushRejected.jonasHotfix":
        "#lumo-api: dei push de um hotfix rápido na main, o CORS estava bloqueando o checkout. Desculpa furar a fila.",
    "sim.pushRejected.r.leaseSaved":
        "Hm, o `--force-with-lease` recusou: o GitHub tem commits que nunca buscamos. Ainda bem, um `--force` simples teria apagado todos.",
    "sim.pushRejected.r.rejectedAgain":
        "De novo?! 😩 Ah, espera, o Jonas acabou de enviar um hotfix. Claro que enviou.",
    "sim.pushRejected.r.malikGone":
        "Peraí… para onde foi o meu rate limiting?! 😰 Me diz que o Git ainda tem isso em algum lugar.",
    "sim.pushRejected.r.aylinUndone":
        "Espera: o que está preparado agora desfaria as alterações de pagamento da Aylin. O meu commit não devia mexer nos arquivos dela!",
    "sim.pushRejected.r.forcedOk":
        "Beleza, funcionou, porque dessa vez nada foi sobrescrito. Mas, por favor, não faça do `--force` na main um hábito. Um segundo depois e o trabalho de alguém teria sumido.",
    "sim.pushRejected.r.mergeCommit":
        "Hm, um commit de merge. O Jonas não gosta disso na main… Dá para fazer sem? Mas não é obrigatório.",
    "sim.pushRejected.r.malikBack": "Ufa, voltou. Não me assusta assim 😅",
    "sim.pushRejected.r.otherBranch":
        "Uma branch separada? A gente não faz pull request para coisa pequena no lumo-api. Tem que ir para a própria `main`.",
    "sim.pushRejected.r.fetchedAgain":
        "Boa ideia buscar primeiro as novidades do GitHub. O Jonas acabou de nos passar a perna.",
    "sim.pushRejected.r.config": "Deixa a minha configuração do Git em paz, por favor 😄 Vamos fazer na mão desta vez.",
    "sim.pushRejected.r.look":
        "Parece normal para mim: o meu commit por cima do que eu puxei ontem. Então qual é o problema do GitHub?",
    "sim.pushRejected.f.aylinLost.line1": "Peraí. Os commits da Aylin sumiram da main no GitHub?! 😱",
    "sim.pushRejected.f.aylinLost.line2": "Ela vai notar assim que fizer pull. E o Jonas vai notar antes dela.",
    "sim.pushRejected.f.aylinLost.explanation":
        "Um force push troca a branch no GitHub pela sua versão, e todo commit que só o GitHub tinha simplesmente cai fora. Aqui eram as alterações de pagamento da Aylin. Todo mundo que faz pull agora recebe uma main sem elas, e quem já as tinha fica com um histórico que não bate mais com o do GitHub. É por isso que os times proíbem force push em branches compartilhadas: integre primeiro (`git pull --rebase`) e depois faça um push normal.",
    "sim.pushRejected.f.aylinLost.rescue":
        "Nada se perdeu de vez: a Aylin ainda tem os dois commits dela no notebook. Avise a ela e ao time na hora, antes que mais alguém faça pull. A Aylin então roda `git fetch`, `git rebase origin/main` e `git push`: os commits dela voltam por cima da nova main, sem outro force push. Não o `git pull --rebase`: ele lembra que os commits dela estavam no GitHub, entende que foram removidos de propósito e os descarta do notebook dela também.",
    "sim.pushRejected.f.jonasLost.line1":
        "Peraí. O Jonas acabou de escrever que deu push num hotfix… e ele sumiu da main?! 😱",
    "sim.pushRejected.f.jonasLost.line2": "Era a correção de CORS do checkout. O checkout quebrou de novo.",
    "sim.pushRejected.f.jonasLost.explanation":
        "Um force push troca a `main` no GitHub pela sua versão, não importa o que esteja lá. O Jonas tinha enviado o hotfix segundos antes, então ele simplesmente caiu fora, e o checkout quebrou de novo. É por isso que ninguém faz force push numa branch compartilhada: você não vê o que chegou um segundo atrás. Um push normal teria sido rejeitado e o teria mantido em segurança: aí você faz pull de novo e envia outra vez.",
    "sim.pushRejected.f.jonasLost.rescue":
        "O Jonas ainda tem o hotfix no notebook dele, então não se perdeu de vez. Avise-o na hora, antes que alguém faça pull. Ele roda `git fetch`, `git rebase origin/main` e `git push`, e a correção volta por cima da main, sem outro force push. Não o `git pull --rebase`: ele lembra que o hotfix estava no GitHub, entende que foi removido de propósito e o descarta do notebook dele também.",
    "sim.pushRejected.outro1": "Passou! O rate limiting está no ar na main 🎉",
    "sim.pushRejected.outro2": "E tudo da Aylin e do Jonas continua lá. Valeu, vou para casa 👋",
    "sim.pushRejected.debrief.summary":
        "Nada estava quebrado. A Aylin tinha enviado dois commits para a main que o Malik ainda não tinha, e o GitHub recusa qualquer push que descartaria commits que ele já tem. Trazer os commits dela e pôr o do Malik por cima transformou o push dele em um fast-forward. Depois o Jonas enviou um hotfix no meio, então aconteceu mais uma vez, e a mesma correção funcionou mais uma vez.",
    "sim.pushRejected.debrief.tip":
        "“Rejected, fetch first” quer dizer que alguém foi mais rápido, e não que algo quebrou. Faça pull e depois push de novo, quantas vezes for preciso. O `git pull --rebase` põe os seus commits por cima e mantém a main em linha reta; o Git atual nem roda um `git pull` simples em branches divergentes até você escolher merge ou rebase. E nunca use `--force` numa branch compartilhada: você não vê o que foi enviado um segundo atrás.",
};

export default pushRejected;
