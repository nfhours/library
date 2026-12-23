"""Рипа 1603, этап 3б: решения владельца (23.12.2026) — словари механических замен.
FR_TITLE: современная орфография французских названий (формулировки 1677 не меняются).
EN_BRIT: британская орфография EN (названия, текст, словарь)."""
import re

FR_TITLE = {
    "soy-mesme": "soi-même", "Ame bien-heureuse": "Âme bienheureuse", "Arithmetique": "Arithmétique",
    "Bon-augure": "Bon augure", "Authorité": "Autorité", "Beatitudes": "Béatitudes", "Benignité": "Bénignité",
    "Celerité": "Célérité", "Clemence": "Clémence", "Connoissance": "Connaissance", "Reconnoissance": "Reconnaissance",
    "Comedie": "Comédie", "Colerique": "Colérique", "Melancolique": "Mélancolique", "Coniugale": "Conjugale",
    "Consideration": "Considération", "Accoustumance": "Accoutumance", "Desir": "Désir", "Detraction": "Détraction",
    "Devotion": "Dévotion", "Desespoir": "Désespoir", "Economie": "Économie", "Aumosne": "Aumône",
    "Elemens": "Éléments", "Eloquence": "Éloquence", "Equité": "Équité", "Egalité": "Égalité", "Equinoxe": "Équinoxe",
    "Eternité": "Éternité", "Fecondité": "Fécondité", "Foy": "Foi", "Chrestienne": "Chrestienne", "Fidelité": "Fidélité",
    "Felicité": "Félicité", "eternelle": "éternelle", "Poëtique": "Poétique", "Iustice": "Justice",
    "Republique": "République", "Grace": "Grâce", "Honnesteté": "Honnêteté", "Heresie": "Hérésie",
    "Idolatrie": "Idolâtrie", "Impieté": "Impiété", "Irresolution": "Irrésolution", "Embusche": "Embûche",
    "Liberalité": "Libéralité", "Medisance": "Médisance", "Mansuetude": "Mansuétude", "Mathematique": "Mathématique",
    "Meditation": "Méditation", "Medecine": "Médecine", "Mediocrité": "Médiocrité", "Memoire": "Mémoire",
    "Merite": "Mérite", "Metaphysique": "Métaphysique", "Misere": "Misère", "Misericorde": "Miséricorde",
    "Amerique": "Amérique", "Necessité": "Nécessité", "Obeïssance": "Obéissance", "perduë": "perdue",
    "Oeuvre": "Œuvre", "Peché": "Péché", "Epargne": "Épargne", "Penitence": "Pénitence", "pechez": "péchés",
    "Perseverance": "Persévérance", "Pieté": "Piété", "Poësie": "Poésie", "Poëme": "Poème", "Heroïque": "Héroïque",
    "Satyrique": "Satirique", "Prevoyance": "Prévoyance", "Estat": "État", "Reprehension": "Répréhension",
    "Reformation": "Réformation", "Vraye": "Vraie", "Veuë": "Vue", "Ouye": "Ouïe", "Goust": "Goût",
    "Seureté": "Sûreté", "Sincerité": "Sincérité", "Esté": "Été", "Hyver": "Hiver", "Esperance": "Espérance",
    "Sotise": "Sottise", "Estude": "Étude", "Temperance": "Tempérance", "Theologie": "Théologie",
    "Verité": "Vérité", "inquiete": "inquiète", "Vsure": "Usure", "Zele": "Zèle",
}
FR_TITLE["Chrestienne"] = "Chrétienne"

EN_BRIT = {
    "toward": "towards", "Toward": "Towards", "Neighbor": "Neighbour", "neighbor": "neighbour",
    "neighbors": "neighbours", "Favor": "Favour", "favor": "favour", "favors": "favours", "favored": "favoured",
    "Vigor": "Vigour", "vigor": "vigour", "Judgment": "Judgement", "judgment": "judgement", "judgments": "judgements",
    "Honor": "Honour", "honor": "honour", "honors": "honours", "honored": "honoured", "Honors": "Honours",
    "License": "Licence", "Candor": "Candour", "candor": "candour", "Rigor": "Rigour", "rigor": "rigour",
    "Tranquility": "Tranquillity", "tranquility": "tranquillity", "Succor": "Succour", "succor": "succour",
    "Labors": "Labours", "labors": "labours", "Labor": "Labour", "labor": "labour", "Valor": "Valour",
    "valor": "valour", "Defense": "Defence", "defense": "defence", "color": "colour", "colors": "colours",
    "colored": "coloured", "Color": "Colour", "behavior": "behaviour", "humor": "humour", "humors": "humours",
    "armor": "armour", "Armor": "Armour", "splendor": "splendour", "ardor": "ardour", "fervor": "fervour",
    "rancor": "rancour", "clamor": "clamour", "odor": "odour", "odors": "odours", "savor": "savour",
    "endeavor": "endeavour", "harbor": "harbour", "vapor": "vapour", "vapors": "vapours", "center": "centre",
    "Center": "Centre", "theater": "theatre", "meter": "metre", "luster": "lustre", "scepter": "sceptre",
    "sepulcher": "sepulchre", "gray": "grey", "plow": "plough", "plowing": "ploughing", "mold": "mould",
    "jewelry": "jewellery", "traveler": "traveller", "travelers": "travellers", "counselor": "counsellor",
    "marvelous": "marvellous", "fulfill": "fulfil", "skillful": "skilful", "willful": "wilful",
}
_EN_RE = re.compile(r"(?<![\w'-])(" + "|".join(sorted(map(re.escape, EN_BRIT), key=len, reverse=True)) + r")(?![\w-])")


def fr_title(s):
    for a in sorted(FR_TITLE, key=len, reverse=True):
        s = re.sub(r"(?<![\w-])" + re.escape(a) + r"(?![\w-])", FR_TITLE[a], s)
    return s


def en_brit(s):
    return _EN_RE.sub(lambda m: EN_BRIT[m[1]], s)
