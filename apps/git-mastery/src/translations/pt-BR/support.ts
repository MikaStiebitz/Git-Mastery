/**
 * Asking for support, and thanking the people who give it: the nudge on the home page, the card
 * under a solved level, the supporter perks and the code field in the sponsor dialog.
 * `{count}` and `{name}` are filled in by the components; backticks mark a command.
 */
const support: Record<string, string> = {
    // The firm ask: a dialog on the home page
    "support.nudge.title": "Está gostando do GitMastery?",
    "support.nudge.body.early":
        "Você já resolveu {count} níveis, sem anúncios, sem conta e sem paywall. O domínio, os servidores e o desenvolvimento continuam custando dinheiro e tempo, e quem arca com isso é um único desenvolvedor. O patrocínio é a única coisa que mantém o GitMastery gratuito.",
    "support.nudge.body.late":
        "{count} níveis resolvidos, impressionante! Para o GitMastery continuar gratuito para todos, o domínio, os servidores e os novos níveis precisam de apoio. Um café por mês já mantém o projeto de pé.",
    "support.nudge.later": "Lembrar mais tarde",
    "support.nudge.already": "Eu já apoio",
    "support.nudge.note": "Continue aprendendo de qualquer jeito: tudo segue gratuito, com ou sem patrocínio.",

    // The small ask under a solved level
    "support.card.title": "O GitMastery só continua gratuito com patrocinadores",
    "support.card.body":
        "Domínio, servidores e novos níveis são pagos só com patrocínio. Um café por mês é o suficiente.",
    "support.card.dismiss": "Fechar",

    // What a supporter gets
    "support.perks.title": "Seu agradecimento",
    "support.perks.note": "Puramente estético: todos aprendem o mesmo, nada fica trancado atrás de um patrocínio.",
    "support.perk.theme": "O terminal Barista, um visual exclusivo para o terminal (no menu de temas do terminal)",
    "support.perk.command": "Um comando secreto do terminal: `coffee`",
    "support.perk.badge": "Um coração preenchido na barra superior, e os lembretes param",

    // The code field
    "support.redeem.toggle": "Tenho um código de apoiador",
    "support.redeem.label": "Código de apoiador",
    "support.redeem.submit": "Resgatar",
    "support.redeem.checking": "Verificando…",
    "support.redeem.hint": "Você recebe o código na mensagem de agradecimento depois de patrocinar.",
    "support.redeem.error.invalid": "Esse código não está certo. Cole-o inteiro, sem espaços nas pontas.",
    "support.redeem.error.unsupported":
        "Este código é mais novo que esta versão do app. Recarregue a página e tente de novo.",
    "support.redeem.error.storage": "Seu navegador não deixa esta página salvar nada (modo privado?).",

    // What a supporter sees in the dialog
    "support.thanks.title": "Obrigado!",
    "support.thanks.title.named": "Obrigado, {name}!",
    "support.thanks.lead": "Você mantém o GitMastery gratuito para todos. Isto é seu:",
    "support.thanks.more": "Quer dar mais?",
    "support.thanks.forget": "Sair como apoiador neste dispositivo",

    // Elsewhere
    "support.theme.hint": "Um agradecimento para apoiadores",
    "support.badge.label": "Apoiador, obrigado!",
};

export default support;
