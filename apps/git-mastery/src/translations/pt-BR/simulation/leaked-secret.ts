const leakedSecret: Record<string, string> = {
    "sim.leakedSecret.title": "Chave de produção num commit",
    "sim.leakedSecret.teaser":
        "Quase enviei a nossa chave de pagamento de produção para o GitHub. Ela está num dos meus commits 🙈",
    "sim.leakedSecret.intro1":
        "Oi, dá para você vir aqui um segundo? Preciso de outro par de olhos antes de dar push 😬",
    "sim.leakedSecret.intro2":
        "Meu webhook de pagamento está pronto, dois commits. Olhei uma última vez e aí está: o meu `.env` está no commit de configuração. Com a nossa chave de produção do provedor de pagamento.",
    "sim.leakedSecret.intro3":
        "Nada foi enviado ainda. Dá para tirar a chave dos meus commits para eu poder enviar a branch e abrir o PR? Se a chave for parar no GitHub, tenho que mandar revogá-la no provedor de pagamento na hora.",
    "sim.leakedSecret.q.pushed": "Alguma coisa já está no GitHub?",
    "sim.leakedSecret.a.pushed":
        "Não, parei logo antes do `git push`. E tem que continuar assim: depois que a chave está no GitHub, nem que seja por um minuto, ela conta como pública. Aí eu teria que revogá-la e trocá-la em todo lugar, e preferia não ter que explicar isso para o Jonas.",
    "sim.leakedSecret.q.env": "Podemos simplesmente apagar o `.env`?",
    "sim.leakedSecret.a.env":
        "Por favor, não! Sem o `.env` o app não inicia no meu notebook, ele tem o meu banco de dados e a chave para testes. Ele só nunca pode ir parar no Git.",
    "sim.leakedSecret.q.commits": "Faz diferença se os seus dois commits virarem um?",
    "sim.leakedSecret.a.commits":
        "A chave importa mais. Mas, se der, mantenha como dois: o Jonas revisa commit por commit, e a configuração e o webhook são duas coisas diferentes.",
    "sim.leakedSecret.hint1":
        "A chave está no mais antigo dos meus dois commits. Um novo commit que apaga o `.env` não ajuda, o antigo sobe com o push de qualquer jeito. A gente tem que mudar esse commit em si. Nada foi enviado, então podemos.",
    "sim.leakedSecret.hint2":
        "Dois jeitos que eu conheço: o `git rebase -i HEAD~2` para num commit mais antigo se você marcá-lo como `edit`, e aí dá para alterá-lo ali. Ou o `git reset --soft HEAD~2` desmonta os dois commits e você commita de novo. De qualquer jeito, o `git rm --cached .env` tira o arquivo do Git mas o deixa no meu disco.",
    "sim.leakedSecret.hint3":
        "A chave saiu dos meus commits. Agora o `.env` precisa ir para o `.gitignore`, para não voltar de fininho: `nano .gitignore`, adicione uma linha `.env`, depois `git add .gitignore` e faça o commit. Depois `git push -u origin feature/payment-webhook`. Só o push mostra algo ao GitHub, então ele vem por último.",
    "sim.leakedSecret.hint4":
        "Tudo junto: `git rebase -i HEAD~2` e troque `pick` por `edit` na frente de 'Add payment provider config'. Quando o Git parar ali: `git rm --cached .env`, `nano .gitignore` (adicione `.env`), `git add .gitignore`, `git commit --amend --no-edit`, `git rebase --continue`. Depois `git push -u origin feature/payment-webhook`. O rebase reescreve o commit antigo como se o `.env` nunca tivesse estado nele e reaplica o commit do webhook por cima.",
    "sim.leakedSecret.goal.key": "A chave não está mais em nenhum commit no meu notebook, nem num mais antigo",
    "sim.leakedSecret.goal.work": "Minha branch ainda tem a minha configuração e o meu webhook, só que sem o `.env`",
    "sim.leakedSecret.goal.ignore": "O `.env` está no `.gitignore` commitado, então isso não pode acontecer de novo",
    "sim.leakedSecret.goal.env": "Meu `.env` local fica no meu notebook, sem alterações, e o Git o ignora",
    "sim.leakedSecret.goal.pushed": "A branch está no GitHub com tudo nela, então posso abrir o PR",
    "sim.leakedSecret.bonus":
        "Meus dois commits continuam sendo dois commits com as mensagens deles, só que sem o `.env`",
    "sim.leakedSecret.r.workGone":
        "Peraí, cadê a minha configuração e o meu webhook? Não estão na branch nem nos meus arquivos 😰",
    "sim.leakedSecret.r.envGone":
        "Espera, o que aconteceu com o meu `.env` local? Sem ele o app não inicia 😟 Preciso dele exatamente como era, só que fora do Git.",
    "sim.leakedSecret.r.removedOnTop":
        "Hm, mas a chave ainda está no commit anterior. Se eu der push agora, ela vai para o GitHub do mesmo jeito, só um commit mais abaixo.",
    "sim.leakedSecret.r.keyElsewhere":
        "Minha branch está limpa agora. Mas outra branch ou tag aqui ainda tem os commits antigos com a chave. Um `git push --all` e ela vaza mesmo assim. Dá para nos livrarmos dela?",
    "sim.leakedSecret.r.ignoredButTracked":
        "Peraí, o `.env` está no `.gitignore` agora, mas continua no commit?! Achei que era exatamente para isso que servia o `.gitignore`. Ou ele só vale para arquivos que o Git ainda não conhece?",
    "sim.leakedSecret.r.nano": "Isso não existe neste terminal. Eu sempre edito arquivos com o `nano` mesmo.",
    "sim.leakedSecret.r.filterRepo":
        "Essa é a artilharia pesada para histórico que já está no GitHub. Não precisamos dela: nada foi enviado ainda, são só os meus dois commits locais.",
    "sim.leakedSecret.r.look":
        "Boa ideia olhar primeiro. O `.env` está em 'Add payment provider config', o mais antigo. O commit do webhook depois dele está certo.",
    "sim.leakedSecret.f.keyOnGitHub.line1": "Não… a chave está no GitHub agora. 😰",
    "sim.leakedSecret.f.keyOnGitHub.line2":
        "Limpar não adianta mais. Tenho que ligar para o provedor de pagamento e mandar revogar agora mesmo.",
    "sim.leakedSecret.f.keyOnGitHub.explanation":
        "Um push envia todos os commits da branch, não só o mais recente. Enquanto um commit mais antigo tiver a chave, um commit que apaga o arquivo não muda nada. Depois que um segredo está no GitHub, ele conta como vazado: bots varrem pushes novos atrás de chaves em minutos, e clones, forks e caches guardam cópias que nenhuma reescrita de histórico alcança. Então tire-a dos commits antes do push e, se for tarde demais, revogue-a.",
    "sim.leakedSecret.f.keyOnGitHub.rescue":
        "Revogue a chave no provedor primeiro e emita uma nova, que só entra no `.env` local ou no cofre de segredos do time. Depois limpe: reescreva a branch sem o `.env` (ou use o `git filter-repo` se ele estiver fundo no histórico), force o push e peça ao suporte do GitHub que limpe as visualizações em cache. Confira nos logs do provedor para que a chave antiga foi usada e conte ao time o que aconteceu.",
    "sim.leakedSecret.outro1": "Enviado, e nem sinal da chave 🙌 Abrindo o PR agora mesmo.",
    "sim.leakedSecret.outro2":
        "E com o `.env` no `.gitignore`, isso também não pode acontecer com mais ninguém. Valeu demais!",
    "sim.leakedSecret.debrief.summary":
        "O `.env` da Aylin, com a chave de pagamento de produção, tinha escorregado para o commit de configuração dela, e o commit do webhook estava por cima. Um commit que apaga o arquivo não teria ajudado: um push envia o histórico todo, e o commit mais antigo ainda levaria a chave ao GitHub. Como nada tinha sido enviado, esse commit em si pôde ser reescrito sem o `.env`, e o `.gitignore` agora o mantém de fora de vez.",
    "sim.leakedSecret.debrief.note.edit": "coloque `edit` na frente de “Add payment provider config”",
    "sim.leakedSecret.debrief.note.ignore": "adicione a linha `.env`",
    "sim.leakedSecret.debrief.tip":
        "Olhe o que você vai enviar (`git log -p` ou `git show --stat`) e coloque o `.env` no `.gitignore` antes do primeiro commit. Histórico não enviado pode ser reescrito. Depois que um segredo é enviado, revogue-o primeiro e limpe depois. E não conte com a proteção de push do GitHub: ela só reconhece formatos de chave conhecidos.",
};

export default leakedSecret;
