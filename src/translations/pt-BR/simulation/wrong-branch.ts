const wrongBranch: Record<string, string> = {
    "sim.wrongBranch.title": "Commit direto na main",
    "sim.wrongBranch.teaser": "Fiz commit direto na main sem querer, e agora o GitHub está rejeitando o meu push 😅",
    "sim.wrongBranch.intro1": "Oi, tem um minutinho? Acho que quebrei alguma coisa 😅",
    "sim.wrongBranch.intro2":
        "Minha correção do formulário da newsletter está pronta, dois commits. Mas quando faço push, o GitHub diz não. Dá uma olhada no terminal.",
    "sim.wrongBranch.intro3":
        "O Jonas disse hoje de manhã que aqui nada vai direto para a main, tudo passa por uma branch e um pull request. Dá para mover os meus dois commits para `fix/newsletter-form` e enviar essa branch?",
    "sim.wrongBranch.q.pushed": "Alguma coisa chegou ao GitHub?",
    "sim.wrongBranch.a.pushed": "Não, o push foi rejeitado. Então os dois commits só existem aqui no meu notebook.",
    "sim.wrongBranch.q.why": "Por que o GitHub rejeita?",
    "sim.wrongBranch.a.why":
        "A nossa main é protegida: tudo tem que entrar por pull request, para alguém revisar antes. Nem o Jonas consegue fazer push direto na main.",
    "sim.wrongBranch.q.keep": "Você quer manter os commits?",
    "sim.wrongBranch.a.keep": "Quero, com certeza! A validação funciona. Só não é lugar de ir na main.",
    "sim.wrongBranch.hint1":
        "Alguém me disse que uma branch é só um rótulo num commit. Será que dá para colar um rótulo novo no meu último commit? Tipo `git branch fix/newsletter-form`.",
    "sim.wrongBranch.hint2":
        "Meus commits estão seguros na branch agora. A minha main tem que ficar igual à do GitHub de novo, e `origin/main` é o que o GitHub tem: `git reset --hard origin/main` enquanto você está na main.",
    "sim.wrongBranch.hint3":
        "Agora a branch só precisa subir. Na primeira vez, o Git precisa saber para onde ela vai: `git push -u origin fix/newsletter-form`. O `-u` lembra disso para a próxima.",
    "sim.wrongBranch.hint4":
        "Tudo em ordem: `git branch fix/newsletter-form` (salvar), `git reset --hard origin/main` (limpar a main), `git push -u origin fix/newsletter-form` (enviar).",
    "sim.wrongBranch.goal.branch": "Meus dois commits estão numa branch chamada `fix/newsletter-form`",
    "sim.wrongBranch.goal.main": "Minha main voltou a ser igual à do GitHub, sem nada meu nela",
    "sim.wrongBranch.goal.pushed": "A branch está no GitHub, então posso abrir o pull request",
    "sim.wrongBranch.bonus": "Meus commits nunca somem, nem por um instante",
    "sim.wrongBranch.r.lost1": "Peraí… para onde foram os meus dois commits?! 😰",
    "sim.wrongBranch.r.lost2": "Por favor, me diz que eles não sumiram.",
    "sim.wrongBranch.r.recovered": "Ufa, voltaram! Como você achou?",
    "sim.wrongBranch.r.pushMainAgain": "Viu? Foi exatamente isso que eu recebi. A main não aceita nada direto.",
    "sim.wrongBranch.r.upstreamMismatch":
        "Ah, como a branch já foi a main, ela ainda está ligada ao `origin/main`. O Git quer saber para onde ela deve ir agora.",
    "sim.wrongBranch.r.status": "“Your branch is ahead of 'origin/main' by 2 commits”: esses são os meus dois, né?",
    "sim.wrongBranch.r.log": "Isso, os dois de cima são meus. O resto é do time.",
    "sim.wrongBranch.r.wrongName":
        "Ah, a branch está aí! Só que o Jonas disse que branches de correção sempre se chamam `fix/…`. Dá para renomear para `fix/newsletter-form`?",
    "sim.wrongBranch.r.branchCreated": "Que bom, a branch está aí! Mas a main ainda tem os meus commits, né?",
    "sim.wrongBranch.r.mainClean": "E a main está limpa de novo. Agora só falta subir?",
    "sim.wrongBranch.outro1": "Subiu! Vou abrir o pull request agora mesmo.",
    "sim.wrongBranch.outro2": "Valeu, você salvou o meu dia 🙌",
    "sim.wrongBranch.debrief.summary":
        "Os dois commits da Lena estavam certos, só estavam na main local dela, e o GitHub só aceita a main por pull request. Uma branch é só um ponteiro para um commit, então nada precisou ser copiado: uma nova branch apontou para o trabalho dela, a main voltou para `origin/main` e a branch foi para o GitHub.",
    "sim.wrongBranch.debrief.tip":
        "Primeiro salve, depois dê reset. Enquanto uma branch aponta para o seu trabalho, o `git reset --hard` não consegue perdê-lo. E se um dia perder, o `git reflog` lembra de todo commit em que o HEAD esteve.",
};

export default wrongBranch;
