// Seasonal events: banner, double coins, limited shop themes.
const seasonal: Record<string, string> = {
    "season.code-freeze.name": "Code Freeze",
    "season.code-freeze.pitch":
        "Main dondu, coin'lerin değil: {end} tarihine kadar kazandığın her coin iki kat sayılır.",
    "season.git-birthday.name": "Git'in Doğum Günü",
    "season.git-birthday.pitch":
        "Git {age} yaşında! İlk commit'i {born} tarihinde atıldı; bu yüzden {end} tarihine kadar kazandığın her coin iki kat sayılır.",
    "season.open-source-october.name": "Açık Kaynak Ekimi",
    "season.open-source-october.pitch":
        "Ekim ayı açık kaynağın. {end} tarihine kadar burada kazandığın her coin iki kat sayılır; bir yerlerde de bir repo senden bir pull request bekliyor.",

    "season.timeLeft": "{time} kaldı",
    "season.doubleCoins": "Çift coin",
    "season.doubleCoinsDetail": "Seviyeler, mini oyunlar ve gizli bir komut 2× coin verir. XP'n olduğu gibi kalır.",
    "season.noStack": "Çift XP zaten açık mı? İkisi birleşmez: en fazla 2×.",
    "season.shopCta": "Mağazada: {theme}",
    "season.limited": "Sınırlı",
    "season.onSaleUntil": "{date} tarihine kadar satışta",
    "season.keepsForever": "Bir kez al, etkinlik bittikten çok sonra da senin kalsın.",
    "season.returnsOn": "{date} tarihinde geri dönüyor",
    "season.seasonalHeading": "Sezonluk temalar",
    "season.seasonalNote": "Her biri yalnızca kendi etkinliği sırasında satılır. Bir kez alırsan hep senin olur.",
    "season.ownedNote": "Yıl boyunca terminal temalarında.",
    "season.marker": "{event}: coin'ler iki kat sayılıyor",
    "season.rewardLine": "{event}: +{base} yerine +{coins} coin",
    "season.rail": "{event}, {start} ile {end} arasında sürüyor. {time} kaldı.",
    "season.switcherHint": "Sınırlı: {date} tarihine kadar mağazada",
    "season.doubledFrom": "normalde {base}",
    "season.purchased": "{item} artık senin. Bakiye: {coins} coin.",

    "season.theme.frost-terminal.name": "Ayaz Terminali",
    "season.theme.frost-terminal.description":
        "Buzlu bir çerçevede buzul camı; çıktının arkasında usul usul kar yağıyor.",
    "season.theme.confetti-terminal.name": "Konfeti Terminali",
    "season.theme.confetti-terminal.description":
        "Bitter çikolatanın üstünde doğum günü kreması, eğlencesi hiç bitmeyen rengârenk şeker serpintili bir çerçevede.",
    "season.theme.lantern-terminal.name": "Fener Terminali",
    "season.theme.lantern-terminal.description":
        "Gece yarısı eriği renginde bir ekranda balkabağı turuncusu; çerçevesinde bir mum alevi usulca dolaşıyor.",
};

export default seasonal;
