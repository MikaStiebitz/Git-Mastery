const lostCommits: Record<string, string> = {
    "sim.lostCommits.title": "Desfiz um commit, perdi três",
    "sim.lostCommits.teaser": "Eu só queria desfazer o meu último commit. Agora os três sumiram 😱",
    "sim.lostCommits.intro1": "Oi! Você tem um minuto? Acho que acabei de apagar a minha manhã inteira 😬",
    "sim.lostCommits.intro2":
        "Eu tinha três commits na `feature/dark-mode`. O último, a cor de destaque neon, ficou horrível, então rodei `git reset --hard HEAD~1`. Nada mudou no meu editor, então rodei de novo. E mais uma vez, para ter certeza.",
    "sim.lostCommits.intro3":
        "Agora o log parece que eu nunca comecei. O Stack Overflow diz que `{command}` desfaz um reset, mas hoje eu não digito nada que não entendo. Dá para trazer de volta o meu toggle e as cores escuras? Só o neon deve continuar fora.",
    "sim.lostCommits.q.pushed": "Você deu push na branch?",
    "sim.lostCommits.a.pushed":
        "Não, ela só existe neste notebook. Ninguém mais a tem, eu queria abrir o pull request depois da revisão de design.",
    "sim.lostCommits.q.intent": "O que você queria fazer, afinal?",
    "sim.lostCommits.a.intent":
        "Só jogar fora o commit do neon e manter os dois de antes. O toggle e as superfícies escuras estão bons, só o verde neon tem que sair.",
    "sim.lostCommits.q.urgent": "É urgente?",
    "sim.lostCommits.a.urgent":
        "Um pouco: a revisão de design é hoje à tarde, e eu queria mostrar o modo escuro lá. Sem o neon, por favor 🙈",
    "sim.lostCommits.hint1":
        "Eu li uma vez que o Git não apaga commits na hora, só para de mostrá-los. E que ele guarda uma espécie de diário de tudo o que o HEAD fez. Será que os meus três ainda estão lá?",
    "sim.lostCommits.hint2":
        "O `git reflog` é esse diário: cada movimento do HEAD, o mais novo no topo. Abaixo dos meus três resets e do neon está `commit: Add dark surface colors`, a minha branch logo antes do neon. O `git reset --hard <id>`, com o id do começo dessa linha, coloca a branch de volta ali, e o toggle vem junto porque está por baixo.",
    "sim.lostCommits.hint3":
        "Os dois commits bons voltaram! Agora a branch tem que terminar em `Add dark surface colors`, sem nada alterado. O neon ainda está por cima? `git reset --hard HEAD~1`, mas só uma vez desta vez: ninguém mais tem a branch, então o neon pode simplesmente sumir. Arquivos marcados como alterados? O `git reset --hard` sem nada depois faz com que voltem a coincidir com o commit.",
    "sim.lostCommits.hint4":
        "O caminho todo: `git reflog`, ache a linha `commit: Add dark surface colors` e depois `git reset --hard <id>` com o id do começo dessa linha. Se o Git disser “detached HEAD”, rode antes `git switch feature/dark-mode` e depois o reset. Depois disso, o `git status` diz limpo e o `git log` termina com os meus dois commits bons.",
    "sim.lostCommits.goal.back": "Meus dois commits bons voltaram para a `feature/dark-mode`",
    "sim.lostCommits.goal.neonGone":
        "Só o neon sumiu: a minha branch está com checkout feito, exatamente como estava logo antes dele",
    "sim.lostCommits.bonus":
        "Nenhum commit extra de desfazer: a branch nunca foi enviada, então o neon pode simplesmente sumir",
    "sim.lostCommits.r.revert":
        "Isso funciona também! Mas a branch nunca foi enviada. Precisamos mesmo de um commit extra que desfaça o neon?",
    "sim.lostCommits.r.detached": "Peraí, diz “detached HEAD”. Estou desanexado agora? Isso é ruim? 😅",
    "sim.lostCommits.r.filesChanged": "Hm, por que diz que os meus arquivos foram alterados? Eu não toquei em nada.",
    "sim.lostCommits.r.oneBack": "Um voltou! 🎉 Mas o `Add dark surface colors` ainda está faltando…",
    "sim.lostCommits.r.goneAgain":
        "Peraí, agora sumiu tudo de novo 😵 Cada passo vai parar num lugar diferente. Dá para olhar primeiro antes do próximo?",
    "sim.lostCommits.r.allBack": "Os três voltaram!! Agora só o neon, com cuidado desta vez.",
    "sim.lostCommits.r.reflog": "Peraí, o Git anotou tudo o que eu fiz?! Isso existe? 😮",
    "sim.lostCommits.r.look": "Viu? Nem sinal dos meus três commits. Para onde vai um commit quando ele “some”?",
    "sim.lostCommits.r.noSuchTool": "Isso não está no meu notebook, acho. Só tenho o Git aqui, e o nano para editar.",
    "sim.lostCommits.outro1":
        "Toggle de volta, superfícies escuras de volta, neon fora. Bem a tempo da revisão de design 🌙",
    "sim.lostCommits.outro2":
        "E o `git reflog` vai para um post-it. Da próxima vez eu olho antes de digitar a mesma coisa três vezes.",
    "sim.lostCommits.debrief.summary":
        "Cada `git reset --hard HEAD~1` funcionou: cada um moveu a `feature/dark-mode` um commit para trás (o editor só não tinha recarregado), até a branch voltar para a `main`. Os commits nunca foram apagados. O `git reflog` lista todo lugar por onde o HEAD passou, então a branch como estava logo antes do neon estava a um `git reset --hard` de distância. O comando do Stack Overflow só teria desfeito o último dos três resets.",
    "sim.lostCommits.debrief.tip":
        "Quando os commits parecem ter sumido, leia o `git reflog` antes de digitar qualquer outra coisa: ele lista todo lugar por onde o HEAD passou, e o `git reset --hard` com um id dele leva você de volta. Não copie comandos do reflog às cegas: os números mudam a cada passo, o id no começo de uma linha não. E o reset é para histórico que só você tem; depois que uma branch é enviada, use o revert.",
};

export default lostCommits;
