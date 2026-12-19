"""
Generator dan validator dataset fine-tuning Bakaba (Stage 2 + kamus mini RAG).
Menghasilkan data/dataset_bakaba.jsonl berbasis data/minang_kb.json:
- bakaba_translate_scene: 100 skenario unik x 4 dialek berbeda (400 sampel)
- bakaba_branch_stylize: 10 dilema cabang x 4 dialek berbeda (40 sampel)
"""

import difflib
import json
import re
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
KB_PATH = BASE_DIR / "minang_kb.json"
OUT_PATH = BASE_DIR / "dataset_bakaba.jsonl"

STYLIZER_SYS = (
    "Anda adalah Tukang Kaba Minangkabau ahli bahasa daerah. Ubah narasi adegan Bahasa Indonesia "
    "menjadi narasi lisan Bakaba Bahasa Minangkabau yang luwes, alami, sesuai dialek Luhak Nan Tigo "
    "dan etika Kato Nan Ampek dalam JSON valid TANPA mengubah jalan cerita maupun nama tokoh."
)

BRANCH_STYLIZER_SYS = (
    "Anda adalah Tukang Kaba Minangkabau ahli Kato Nan Ampek. Terjemahkan pertanyaan cabang dan dua "
    "pilihan sikap (santun vs sumbang) ke Baso Minangkabau sesuai dialek pilihan dalam JSON valid "
    "TANPA mengubah konteks cerita."
)


def extract_relevant_glossary(text_indo: str, dialect_key: str, kb: dict, limit: int = 14) -> str:
    gloss = kb.get("minang_glossary", {})
    general = gloss.get("general", {})
    overrides = gloss.get("dialect_overrides", {}).get(dialect_key, {})
    merged = {**general, **overrides}
    low = (text_indo or "").lower()
    raw_tokens = re.findall(r"[a-z]+(?:-[a-z]+)?", low)
    tok_set = set(raw_tokens)

    pairs = []
    seen = set()

    def _add(k, v):
        if k not in seen and len(pairs) < limit:
            pairs.append(f"{k}={v}")
            seen.add(k)

    # 1. Frasa multi-kata terlebih dahulu
    for k, v in merged.items():
        if (" " in k or "-" in k) and k in low:
            _add(k, v)

    # 2. Override dialek
    for k, v in overrides.items():
        if " " not in k and k in tok_set:
            _add(k, v)

    # 3. Kecocokan token eksak & akar imbuhan (-nya, ber-, me-, ter-)
    for tok in raw_tokens:
        if tok in merged:
            _add(tok, merged[tok])
            continue
        if tok.endswith("nya") and len(tok) > 5:
            stem = tok[:-3]
            if stem in merged:
                _add(tok, f"{merged[stem]}nyo")
                continue
        for pref in ("ber", "ter", "men", "mem", "me"):
            if tok.startswith(pref) and len(tok) > len(pref) + 3:
                stem = tok[len(pref):]
                if stem in merged:
                    _add(stem, merged[stem])
                    break

    if not pairs:
        for k, v in list(overrides.items())[:5]:
            _add(k, v)
    return ", ".join(pairs)


def build_scene_user_prompt(
    narration_indo: str,
    dialect_key: str,
    d_info: dict,
    kato_type: str,
    mood: str,
    glossary_str: str,
    must_keep_names: list = None,
) -> str:
    sig_vocab = ", ".join(d_info.get("signature_vocab", [])[:8])
    names_str = ", ".join(must_keep_names) if must_keep_names else "-"
    return (
        f"Ubah narasi adegan berikut ke Baso Minangkabau dialek {d_info['name']} ({dialect_key}) "
        f"gaya Tukang Kaba (etika: {kato_type}, mood: {mood}) dalam JSON valid TANPA mengubah nama tokoh atau jalan cerita.\n"
        f"Nama Tokoh (JANGAN UBAH): {names_str}\n"
        f"Kosakata Khas Dialek: {sig_vocab}\n"
        f"Referensi Kamus Mini (RAG): {glossary_str}\n"
        f"Narasi Indonesia: {narration_indo}\n"
        'Kembalikan HANYA JSON: {"narration_minang": "...", "kato_type": "...", "idioms": [{"word": "...", "meaning": "..."}]}'
    )


def build_branch_user_prompt(
    prompt_indo: str,
    mandaki_indo: str,
    sumbang_indo: str,
    dialect_key: str,
    d_info: dict,
    glossary_str: str,
) -> str:
    sig_vocab = ", ".join(d_info.get("signature_vocab", [])[:8])
    return (
        f"Terjemahkan pertanyaan cabang dan dua pilihan Kato Nan Ampek berikut ke Baso Minangkabau "
        f"dialek {d_info['name']} ({dialect_key}) dalam JSON valid.\n"
        f"Kosakata Khas Dialek: {sig_vocab}\n"
        f"Referensi Kamus Mini (RAG): {glossary_str}\n"
        f"Pertanyaan Indonesia: {prompt_indo}\n"
        f"Opsi Santun Indonesia: {mandaki_indo}\n"
        f"Opsi Sumbang Indonesia: {sumbang_indo}\n"
        'Kembalikan HANYA JSON: {"prompt_minang": "...", "mandaki_minang": "...", "sumbang_minang": "..."}'
    )


# 62 skenario adegan unik (Minang folklore, adat, Nusantara, fabel, kehidupan modern)
# dengan 4 terjemahan dialek yang berbeda untuk tiap skenario.
SCENE_BANK = [
    # --- 1. Malin Kundang (5 adegan) ---
    {
        "indo": "Mande Rubayah membesarkan Malin Kundang sendirian di tepi pantai sambil bekerja keras setiap hari.",
        "names": ["Mande Rubayah", "Malin Kundang"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "Mande", "meaning": "Panggilan sayang dan hormat untuk ibu di ranah Minang."}],
        "d": {
            "agam": "Mande Rubayah manggadangkan Malin Kundang surang diri di tapi pantai sambia bakarajo kareh saban hari bana.",
            "tanah_datar": "Bundo Mande Rubayah mambimbiang Malin Kundang surang diri di nagari tapi pantai sambia bajariah tiap hari.",
            "limapuluh_kota": "Mande Rubayah gadangkan Malin Kundang surang diri di tapi pantai, elok bana usaho baliau bakarajo tiok hari.",
            "pesisir": "Mande Rubayah mambesarkan Malin Kundang surang di tapi lauik sambia bakarajo kareh mancari ikan tiok pagi.",
        },
    },
    {
        "indo": "Malin Kundang berpamitan kepada ibunya untuk berlayar merantau mencari ilmu dan rezeki.",
        "names": ["Malin Kundang"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "marantau", "meaning": "Tradisi pergi keluar kampung mencari ilmu, pengalaman, dan kemandirian."}],
        "d": {
            "agam": "Malin Kundang mamintak izin ka mandenyo untuak marantau jauh ko mancari ilimu jo rasaki nan halal.",
            "tanah_datar": "Malin Kundang mahaturkan sambah kapado Bundo untuak malangkah marantau manuntuik ilimu jo rasaki nagari.",
            "limapuluh_kota": "Malin Kundang pamik ka mandenyo nak pai marantau jauh basamo kawan mancari ilimu jo rasaki elok.",
            "pesisir": "Malin Kundang pamik ka mandenyo untuak balayia ka lauik marantau mancari ilimu jo rasaki di rantau urang.",
        },
    },
    {
        "indo": "Kapal dagang besar itu akhirnya berlabuh di pantai kampung setelah bertahun-tahun berlalu.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "biduak", "meaning": "Perahu atau kapal kayu tradisional masyarakat pesisir Minangkabau."}],
        "d": {
            "agam": "Kapa dagang gadang tu akhianyo balabuah di pantai kampuang sasudah batahun-tahun lamo bana balalu.",
            "tanah_datar": "Kapa dagang nan gadang itu tibo balabuah di tapian nagari sasudah batahun-tahun lamonyo barjalan.",
            "limapuluh_kota": "Kapa dagang gadang ko lai tibo juo balabuah di pantai, alah batahun-tahun lamonyo baru nampak baliak.",
            "pesisir": "Kapa dagang gadang nan manambuih ombak lauik tu akhianyo balabuah di tapian pantai sasudah batahun-tahun.",
        },
    },
    {
        "indo": "Mande Rubayah berlari menyambut Malin Kundang, tetapi Malin merasa malu mengakuinya di depan istrinya.",
        "names": ["Mande Rubayah", "Malin Kundang", "Malin"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "Sumbang Kato", "meaning": "Tutur kata kasar atau menyakiti hati orang tua yang melanggar adat."}],
        "d": {
            "agam": "Mande Rubayah balari manyambuik Malin Kundang, tapi Malin indak namuah mangakui mandenyo dek malu bana di muko bininyo.",
            "tanah_datar": "Bundo Mande Rubayah balari manyambuik Malin Kundang, namun hati Malin taunyi malu mangakui di hadapan istrinyo.",
            "limapuluh_kota": "Mande Rubayah balari capek manyambuik Malin Kundang, eh Malin ndak mau mangakuinyo dek malu di muko istrinyo.",
            "pesisir": "Mande Rubayah balari di tapian manyambuik Malin Kundang, tapi Malin bangga diri malu mangakui di muko bininyo.",
        },
    },
    {
        "indo": "Badai besar datang mengguncang laut hingga kapal Malin Kundang hancur menjadi batu di pantai.",
        "names": ["Malin Kundang"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "bakato paliharo lidah", "meaning": "Berhati-hati menjaga ucapan agar tidak melukai hati orang lain."}],
        "d": {
            "agam": "Badai gadang datang mangguncang lauik sampai kapa Malin Kundang hancua barubah manjadi batu di pantai ko.",
            "tanah_datar": "Badai nan dahsyat mangguncang samudera hinggo kapa Malin Kundang karam dan manjadi batu pusako di tapian.",
            "limapuluh_kota": "Badai gadang tibo mangguncang lauik, kapa Malin Kundang lai karam hancua sampai manjadi batu di pantai tu.",
            "pesisir": "Ombak badai gadang manghantam lauik sampai kapa dagang Malin Kundang hancua karam manjadi batu di pantai.",
        },
    },

    # --- 2. Sabai Nan Aluih (4 adegan) ---
    {
        "indo": "Sabai Nan Aluih dikenal sebagai gadis yang cerdas, lembut tutur katanya, dan hormat kepada orang tua.",
        "names": ["Sabai Nan Aluih"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "nan indah baso", "meaning": "Keindahan budi bahasa dan kesantunan tutur kata."}],
        "d": {
            "agam": "Sabai Nan Aluih tanamo gadih cadiak, lambuik bana tutua katonyo, sarato hormat di kampuang ka urang tuo.",
            "tanah_datar": "Sabai Nan Aluih masyhur sabagai gadih cadiak nagari nan haluih budi basonyo sarato takzim kapado nan tuo.",
            "limapuluh_kota": "Sabai Nan Aluih dikenal gadih cadiak, elok bana caro mangeceknyo, lai hormat juo ka urang tuo dunsanak.",
            "pesisir": "Sabai Nan Aluih terkenal gadih cadiak nan lambuik basonyo, selalu hormat kapado mande jo apaknyo di rumah.",
        },
    },
    {
        "indo": "Rajo Nan Panjang datang melamar dengan sikap sombong dan memaksa kehendaknya di balai desa.",
        "names": ["Rajo Nan Panjang"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "Gadang jan malendo", "meaning": "Yang berkuasa tidak boleh menindas atau memaksa yang lemah."}],
        "d": {
            "agam": "Rajo Nan Panjang datang malamar jo sikok angkuh bana sarato mamakso kahandaknyo di balai kampuang ko.",
            "tanah_datar": "Rajo Nan Panjang tibo maminang jo tingkah laku congkak sambia mamaksokan kahandaknyo di balai adaik nagari.",
            "limapuluh_kota": "Rajo Nan Panjang datang malamar, ndak elok sikapnyo angkuh mamakso kahandak surang di balai dunsanak.",
            "pesisir": "Rajo Nan Panjang tibo malamar jo lagak sombong bana, mamakso kahandaknyo di balai tampek urang bakumpua.",
        },
    },
    {
        "indo": "Mangkudun, adik Sabai, masih kecil sehingga Sabai maju membela kehormatan keluarganya.",
        "names": ["Mangkudun", "Sabai"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "marwah", "meaning": "Kehormatan dan harga diri keluarga serta kaum."}],
        "d": {
            "agam": "Mangkudun, adiak Sabai, masih ketek bana sahinggo Sabai maju barani mambela marwah kaluarganyo di kampuang.",
            "tanah_datar": "Mangkudun, adiak Sabai, masih ketek umuanyo mako Sabai tagak barani manjago marwah kaum di nagari.",
            "limapuluh_kota": "Mangkudun, adiak Sabai, ketek lai umuanyo jadi Sabai maju mambela harga diri basamo kaluarga awak.",
            "pesisir": "Mangkudun, adiak Sabai, masih ketek bana maka Sabai tampil di muko mambela kehormatan kaluarganyo.",
        },
    },
    {
        "indo": "Sabai Nan Aluih menasihati warga agar selalu menyelesaikan masalah dengan adil dan berani.",
        "names": ["Sabai Nan Aluih"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "mufakaik", "meaning": "Keputusan bulat yang dicapai lewat musyawarah adil."}],
        "d": {
            "agam": "Sabai Nan Aluih maagiahan pasan ka warga kampuang supayo manyalasaian parsoalan jo adia sarato barani bana.",
            "tanah_datar": "Sabai Nan Aluih mambari pituah kapado isi nagari supayo manimbang parkaro jo adia sarato bulek mufakaik.",
            "limapuluh_kota": "Sabai Nan Aluih maajak dunsanak basamo supayo salasaian masalah tu elok-elok, adia, ndak takuik mambela bana.",
            "pesisir": "Sabai Nan Aluih manasehati warga supayo selalu adia jo barani manyalasaian sagalo persoalan di tangah lauik kahidupan.",
        },
    },

    # --- 3. Siti Nurbaya (4 adegan) ---
    {
        "indo": "Siti Nurbaya dan Samsulbahri berjanji saling setia menuntut ilmu di Kota Padang.",
        "names": ["Siti Nurbaya", "Samsulbahri"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "manuntuik ilimu", "meaning": "Mencari pengetahuan demi masa depan yang bermartabat."}],
        "d": {
            "agam": "Siti Nurbaya jo Samsulbahri bajanji satia bana samo-samo manuntuik ilimu tinggi di Kota Padang ko.",
            "tanah_datar": "Siti Nurbaya sarato Samsulbahri mambuhua janji satia untuak baraja manuntuik ilimu di Kota Padang.",
            "limapuluh_kota": "Siti Nurbaya jo Samsulbahri bajanji basamo nak satia taruih baraja elok-elok di Kota Padang.",
            "pesisir": "Siti Nurbaya jo Samsulbahri bajanji satia di tapi pantai Padang untuak samo-samo manuntuik ilimu.",
        },
    },
    {
        "indo": "Datuak Maringgih berbuat curang untuk merusak usaha dagang ayah Siti Nurbaya.",
        "names": ["Datuak Maringgih", "Siti Nurbaya"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "cadiak jan manjua", "meaning": "Kepandaian tidak boleh dipakai untuk menipu sesama."}],
        "d": {
            "agam": "Datuak Maringgih babuek curang bana untuak marusak usaho dagang apak Siti Nurbaya di kampuang ko.",
            "tanah_datar": "Datuak Maringgih manampuah jalan culas untuak mangguncang parniagaan apak Siti Nurbaya di tangah nagari.",
            "limapuluh_kota": "Datuak Maringgih ndak luruih hatinyo, babuek curang nak marusak usaho dagang apak Siti Nurbaya.",
            "pesisir": "Datuak Maringgih bajalan curang di palabuhan demi marusak usaho dagang apak Siti Nurbaya.",
        },
    },
    {
        "indo": "Demi menyelamatkan ayahnya, Siti Nurbaya mengambil keputusan berat dengan penuh ketegaran hati.",
        "names": ["Siti Nurbaya"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "luruih manahan tiliak", "meaning": "Kejujuran dan keteguhan hati tahan menghadapi ujian."}],
        "d": {
            "agam": "Demi manyalamaikan apaknyo, Siti Nurbaya maambiak kaputusan barek ko jo hati nan taguah bana.",
            "tanah_datar": "Dek bakti manyalamaikan apaknyo, Siti Nurbaya manarimo kaputusan barek jo kasabaran sarato kateguhan budi.",
            "limapuluh_kota": "Untuak manolong apaknyo, Siti Nurbaya maambiak langkah barek tapi hatinyo lai sabar jo kuaik.",
            "pesisir": "Demi manyalamaikan apaknyo, Siti Nurbaya maambiak kaputusan barek sambia manahan ombak kasadiahan di dado.",
        },
    },
    {
        "indo": "Kisah Siti Nurbaya mengajarkan bahwa kasih sayang dan kebenaran lebih tinggi dari harta.",
        "names": ["Siti Nurbaya"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "nan baiak budi", "meaning": "Budi pekerti luhur jauh lebih bernilai daripada kekayaan."}],
        "d": {
            "agam": "Kaba Siti Nurbaya maaja denai sadonyo bahwo kasiah sayang jo kabanaran labiah tinggi bana dari harato.",
            "tanah_datar": "Tambo kaba Siti Nurbaya manunjuakkan bahwo kasiah jo kabanaran jauah labiah mulia dari harato pusako.",
            "limapuluh_kota": "Carito Siti Nurbaya ko maaja awak basamo, kasiah jo kabanaran labiah tinggi nilainyo dari pitih.",
            "pesisir": "Kisah Siti Nurbaya maaja ambo jo dunsanak bahwo kasiah sayang jo kabanaran labiah barharago dari ameh.",
        },
    },

    # --- 4. Cindua Mato (4 adegan) ---
    {
        "indo": "Cindua Mato menghadap Bundo Kanduang dengan sopan di dalam Istano Basa Pagaruyung.",
        "names": ["Cindua Mato", "Bundo Kanduang"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "Istano Basa", "meaning": "Istana kebesaran adat Kerajaan Pagaruyung di Tanah Datar."}],
        "d": {
            "agam": "Cindua Mato maadok Bundo Kanduang jo sopan bana di ruang dalam Istano Basa Pagaruyung tu.",
            "tanah_datar": "Cindua Mato mahaturkan sambah kapado Bundo Kanduang di balairung Istano Basa Pagaruyung nan mulia.",
            "limapuluh_kota": "Cindua Mato datang elok-elok maadok Bundo Kanduang di dalam Istano Basa Pagaruyung basamo pangulu.",
            "pesisir": "Cindua Mato maadok kapado Bundo Kanduang jo panuah hormat di dalam Istano Basa Pagaruyung.",
        },
    },
    {
        "indo": "Bundo Kanduang memberi pesan bijak kepada Cindua Mato sebelum berangkat menjalankan tugas nagari.",
        "names": ["Bundo Kanduang", "Cindua Mato"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "pituah", "meaning": "Nasihat adat bernilai luhur yang diwariskan orang tua."}],
        "d": {
            "agam": "Bundo Kanduang mambari pasan bijak ka Cindua Mato sabalun pai manjalankan tugas kampuang ko.",
            "tanah_datar": "Bundo Kanduang malapeh pituah adaik kapado Cindua Mato sabalun malangkah manjalankan amanah nagari.",
            "limapuluh_kota": "Bundo Kanduang mambari pasan elok ka Cindua Mato sabalun pai ka tugas nagari tu.",
            "pesisir": "Bundo Kanduang bapasan bijak kapado Cindua Mato sabalun barangkek manjalankan amanah di rantau.",
        },
    },
    {
        "indo": "Cindua Mato memilih bicara lembut dan bijaksana daripada membalas amarah utusan lawan.",
        "names": ["Cindua Mato"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "Muluik manih kucindan murah", "meaning": "Tutur kata yang lembut dan santun meredakan amarah."}],
        "d": {
            "agam": "Cindua Mato mamileh bakato lambuik bana daripado mambaleh bangih utusan lawan di balai ko.",
            "tanah_datar": "Cindua Mato mamiliah kato haluih jo aka budi, indak mambaleh bangih utusan lawan di majelis adaik.",
            "limapuluh_kota": "Cindua Mato ndak mudah bangih, inyo mamileh mangecek elok-elok daripado balawan jo utusan tu.",
            "pesisir": "Cindua Mato tanang manjawek jo kato lambuik daripado mambaleh bangih utusan nan datang dari jauh.",
        },
    },
    {
        "indo": "Berkat kearifan Cindua Mato, perdamaian di seluruh nagari tetap terjaga dengan baik.",
        "names": ["Cindua Mato"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "nagari", "meaning": "Kesatuan masyarakat adat tradisional di Minangkabau."}],
        "d": {
            "agam": "Dek bijaknyo Cindua Mato, kadamaian di saluruah kampuang lai tajago rancak bana.",
            "tanah_datar": "Bakaik arif bijaksano Cindua Mato, rukun jo damai di saluruah nagari tatap taguah tajago.",
            "limapuluh_kota": "Dek eloknyo sikap Cindua Mato, kadamaian basamo di nagari awak lai taruih tajago.",
            "pesisir": "Barkat kapandaian Cindua Mato, kadamaian warga di seluruh nagari sampai ka tapi pantai tatap tajago.",
        },
    },

    # --- 5. Danau Maninjau / Bujang Sembilan (4 adegan) ---
    {
        "indo": "Di tepi hutan Maninjau, Sani tinggal bersama sembilan orang kakaknya yang bernama Bujang Sembilan.",
        "names": ["Sani", "Bujang Sembilan"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "badunsanak", "meaning": "Hidup rukun dan saling menjaga dalam ikatan persaudaraan."}],
        "d": {
            "agam": "Di tapi rimbo Maninjau, Sani tingga jo sambilan urang udanyo nan banamo Bujang Sembilan tu.",
            "tanah_datar": "Di pinggia rimbo Maninjau, Sani badunsanak jo sambilan udanyo nan bagala Bujang Sembilan di nagari.",
            "limapuluh_kota": "Di tapi rimbo Maninjau, Sani tingga basamo sambilan udanyo, namonyo Bujang Sembilan nan kompak.",
            "pesisir": "Di tapi rimbo Maninjau, Sani tingga jo sambilan udanyo nan tanamo sabagai Bujang Sembilan.",
        },
    },
    {
        "indo": "Sani dan Giran bekerja jujur di ladang, namun beberapa saudara mulai menyimpan prasangka buruk.",
        "names": ["Sani", "Giran"],
        "kato": "Kato Mandata", "mood": "tegang",
        "idioms": [{"word": "prasangka", "meaning": "Dugaan buruk tanpa bukti yang bisa merusak persaudaraan."}],
        "d": {
            "agam": "Sani jo Giran bakarajo luruih bana di ladang, tapi sabagian udanyo mulai manyimpan sangko buruak.",
            "tanah_datar": "Sani sarato Giran bakarajo amanah di ladang, namun babarapo dunsanak baprasangka buruak indak badasar.",
            "limapuluh_kota": "Sani jo Giran bakarajo elok di ladang, eh dunsanak lain ndak picayo mulai basangko buruak.",
            "pesisir": "Sani jo Giran bakarajo jujur di ladang, tapi sabagian saudaranyo mulai manyimpan sangko buruak.",
        },
    },
    {
        "indo": "Giran berdoa agar kebenaran terungkap saat gunung mulai mengeluarkan asap dan gemuruh.",
        "names": ["Giran"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "Gunuang Tinjau", "meaning": "Gunung dalam legenda terbentuknya Danau Maninjau di Agam."}],
        "d": {
            "agam": "Giran badoa supayo kabanaran tabukak katiko gunuang mulai mangaluakan asok jo suaro gemuruh bana.",
            "tanah_datar": "Giran badoa kapado Tuhan supayo hakikat kabanaran nampak katiko gunuang bagatar mangaluakan asok.",
            "limapuluh_kota": "Giran badoa nak tarang kabanaran tu katiko gunuang mulai mangaluakan asok jo bunyi kuaik.",
            "pesisir": "Giran badoa sungguah-sungguah agar kabanaran terungkap wakatu gunuang bagemuruh mangaluakan asok taba.",
        },
    },
    {
        "indo": "Legenda Danau Maninjau mengingatkan kita agar tidak mudah menuduh saudara tanpa bukti jelas.",
        "names": ["Danau Maninjau"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "tabayyun", "meaning": "Meneliti kebenaran kabar terlebih dahulu sebelum mengambil sikap."}],
        "d": {
            "agam": "Kaba Danau Maninjau ko maingekan denai sadonyo jan mudah manuduah dunsanak indak ado bukti jaleh.",
            "tanah_datar": "Tambo Danau Maninjau manasihati isi nagari supayo indak mamfitnah dunsanak sabalun jaleh buktinyo.",
            "limapuluh_kota": "Carito Danau Maninjau maingekan awak, ndak elok manuduah dunsanak kalau buktinyo ndak lai jaleh.",
            "pesisir": "Kisah Danau Maninjau maingekan kito supayo jangan mudah manuduah saudara tanpa bukti nan pasti.",
        },
    },

    # --- 6. Tradisi Batu Batikam & Pagaruyung (3 adegan) ---
    {
        "indo": "Datuak Perpatih Nan Sabatang dan Datuak Katumanggungan bermusyawarah demi kedamaian seluruh rakyat.",
        "names": ["Datuak Perpatih Nan Sabatang", "Datuak Katumanggungan"],
        "kato": "Kato Malereang", "mood": "syahdu",
        "idioms": [{"word": "Bulek kato dek mufakaik", "meaning": "Kesepakatan kuat lahir dari musyawarah bersama."}],
        "d": {
            "agam": "Datuak Perpatih Nan Sabatang jo Datuak Katumanggungan barundiang bana demi kadamaian rakyat kampuang.",
            "tanah_datar": "Datuak Perpatih Nan Sabatang sarato Datuak Katumanggungan bamufakaik adaik demi karukunan saluruah nagari.",
            "limapuluh_kota": "Datuak Perpatih Nan Sabatang jo Datuak Katumanggungan duduak basamo barundiang untuak damai dunsanak.",
            "pesisir": "Datuak Perpatih Nan Sabatang jo Datuak Katumanggungan bamufakaik dengan hati tanang demi damai rakyat.",
        },
    },
    {
        "indo": "Untuk mengakhiri perselisihan, sebuah keris ditancapkan ke batu sebagai tanda sumpah perdamaian.",
        "names": [],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "Batu Batikam", "meaning": "Situs cagar budaya di Tanah Datar simbol perdamaian adat Minang."}],
        "d": {
            "agam": "Untuak maakhiri salisiah ko, sabuah karih ditancapkan ka batu sabagai tando sumpah damai bana.",
            "tanah_datar": "Sabagai panutuik sangketo nagari, sabuah karih ditikamkan ka batu pusako tando sumpah damai abadi.",
            "limapuluh_kota": "Supayo ndak basalisiah lai, karih ditancapkan ka batu gadang tu jadi tando damai basamo.",
            "pesisir": "Untuak mahakhiri perselisihan, sabuah karih ditancapkan ka batu kareh sabagai sumpah damai nan taguah.",
        },
    },
    {
        "indo": "Kedua pemimpin itu menunjukkan bahwa musyawarah selalu lebih kuat daripada kekerasan senjata.",
        "names": [],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "duduak basamo balapang-lapang", "meaning": "Berunding bersama melapangkan jalan keluar."}],
        "d": {
            "agam": "Kaduo pamimpin tu manunjuakkan bahwo rundiangan kampuang labiah kuek bana dari kakarasan sanjato.",
            "tanah_datar": "Kaduo datuak pusako mambuktikan bahwo mufakaik nagari jauh labiah kokoh dari kekuatan sanjato.",
            "limapuluh_kota": "Kaduo pamimpin ko manunjuakkan lai, duduak basamo mufakaik labiah elok dari bagaduah sanjato.",
            "pesisir": "Kaduo pamimpin itu mambuktikan bahwo musyawarah jo kato haluih labiah kuek dari adu sanjato.",
        },
    },

    # --- 7. Surau, Silek & Pandai Sikek (6 adegan) ---
    {
        "indo": "Pada waktu senja, Buyung berjalan menuju surau membawa lampu minyak untuk belajar mengaji.",
        "names": ["Buyung"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "surau", "meaning": "Pusat pendidikan agama, adat, dan budi pekerti pemuda Minang."}],
        "d": {
            "agam": "Wakatu sanjo ko, Buyung bajalan ka surau mambao lampu minyak untuak baraja mangaji jo kawan.",
            "tanah_datar": "Tatkalo sanjo manjalang, Buyung malangkah manuju surau nagari mambao palito untuak mangaji syarak.",
            "limapuluh_kota": "Sanjo lah tibo, Buyung bajalan ka surau mambao lampu minyak nak baraja mangaji basamo.",
            "pesisir": "Sore hari nan tanang, Buyung bajalan manuju surau tapi kampung untuak baraja mangaji jo guru.",
        },
    },
    {
        "indo": "Di halaman surau, para pemuda berlatih langkah Silek dengan tenang dan saling menghormati.",
        "names": [],
        "kato": "Kato Mandata", "mood": "tegang",
        "idioms": [{"word": "Silek", "meaning": "Bela diri tradisional Minangkabau untuk menjaga diri dan ketenangan jiwa."}],
        "d": {
            "agam": "Di halaman surau tu, para bujang baraja langkah Silek jo tanang bana sarato saliang mahormati.",
            "tanah_datar": "Di galanggang surau nagari, anak mudo malatih langkah Silek pusako dengan sambah jo raso hormat.",
            "limapuluh_kota": "Di halaman surau, kawan-kawan mudo latihan Silek basamo elok-elok, saliang manjago dunsanak.",
            "pesisir": "Di halaman surau dakek pantai, pemuda barlatih langkah Silek jo jiwa tanang tanpa ado raso angkuh.",
        },
    },
    {
        "indo": "Lina dengan sabar menenun kain Songket benang emas bermotif Pucuak Rabuang di rumahnya.",
        "names": ["Lina"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "Pucuak Rabuang", "meaning": "Motif tunas bambu yang melambangkan hidup berguna sepanjang masa."}],
        "d": {
            "agam": "Lina saba bana mananun kain Songket banang ameh motif Pucuak Rabuang di rumah gadangnyo ko.",
            "tanah_datar": "Lina tekun mananun kain Songket pusako Pandai Sikek bamotif Pucuak Rabuang di anjuang rumahnyo.",
            "limapuluh_kota": "Lina elok bana kasabarannyo mananun Songket banang ameh motif Pucuak Rabuang di rumah.",
            "pesisir": "Lina saba mananun kain Songket bamotif Pucuak Rabuang untuk kaba kebanggaan urang kampung.",
        },
    },
    {
        "indo": "Nenek berpesan kepada Lina agar setiap benang emas ditenun dengan ketulusan dan ketelitian.",
        "names": ["Lina"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "niniak", "meaning": "Nenek atau tetua perempuan yang menjaga warisan budaya kaum."}],
        "d": {
            "agam": "Niniak bapasan ka Lina supayo satiap banang ameh ditanun jo hati tuluih sarato taliti bana.",
            "tanah_datar": "Niniak mambari pituah kapado Lina supayo tiok banang ameh Songket ditanun panuah adab jo taliti.",
            "limapuluh_kota": "Niniak bapasan elok ka Lina, satiap banang ameh tu ndak buliah asal jadi, harus tuluih jo taliti.",
            "pesisir": "Niniak manasehati Lina supayo satiap banang ameh ditanun dengan saba, tuluih, jo rapi.",
        },
    },
    {
        "indo": "Paman mengajak kemenakannya menyimpan hasil panen padi ke dalam Rangkiang sebelum hujan tiba.",
        "names": [],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "Rangkiang", "meaning": "Lumbung padi adat lambang ketahanan pangan kaum."}],
        "d": {
            "agam": "Mamak maajak kamanakannyo manyimpan padi panen ka dalam Rangkiang sabalun hujan labek tibo di kampuang.",
            "tanah_datar": "Mamak mambimbiang kamanakan maisi hasil sawah ka Rangkiang pusako nagari sabalun musim hujan datang.",
            "limapuluh_kota": "Mamak maajak kamanakan basamo manyimpan padi ka dalam Rangkiang, elok disimpan sabalun hujan tibo.",
            "pesisir": "Mamak maajak kamanakan mangangkek padi panen ka dalam Rangkiang sabalun angin hujan datang.",
        },
    },
    {
        "indo": "Warga kampung bergotong royong memasang bendera Marawa menyambut pesta adat di halaman Rumah Gadang.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "Marawa", "meaning": "Bendera tiga warna (hitam, merah, kuning) lambang tiga Luhak."}],
        "d": {
            "agam": "Warga kampuang bagotong royong mamasang Marawa tigo warno manyambuik baralek di halaman Rumah Gadang ko.",
            "tanah_datar": "Isi nagari saiyo sakato managakkan Marawa pusako manyambuik baralek adaik di muko Rumah Gadang.",
            "limapuluh_kota": "Dunsanak basamo gotong royong mamasang bendera Marawa, rami lai halaman Rumah Gadang manyambuik baralek.",
            "pesisir": "Warga bagotong royong mamasang bendera Marawa tinggi-tinggi manyambuik pesta baralek di halaman Rumah Gadang.",
        },
    },

    # --- 8. Cerita Puti Bungsu & Anggun Nan Tongga (4 adegan) ---
    {
        "indo": "Puti Bungsu turun ke taman mata air bersama saudara-saudaranya saat embun pagi masih berkilau.",
        "names": ["Puti Bungsu"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "ambun pagi", "meaning": "Kiasan kesejukan hati dan kemurnian niat."}],
        "d": {
            "agam": "Puti Bungsu turun ka taman mato aia jo kakak-kakaknyo katiko ambun pagi masih bakilau rancak bana.",
            "tanah_datar": "Puti Bungsu malangkah ka tapian mato aia nagari sarato dunsanaknyo di bawah kilau ambun pagi.",
            "limapuluh_kota": "Puti Bungsu turun basamo dunsanak ka taman aia, elok bana pagi tu ambun masih barcahayo.",
            "pesisir": "Puti Bungsu bajalan ka taman mato aia nan janiah wakatu ambun pagi masih manyinari dahan kayu.",
        },
    },
    {
        "indo": "Anggun Nan Tongga berlayar melewati ombak besar demi membebaskan pamannya yang ditawan.",
        "names": ["Anggun Nan Tongga"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "pantang suruik", "meaning": "Sikap berani dan pantang mundur membela kebenaran."}],
        "d": {
            "agam": "Anggun Nan Tongga balayia manambuih ombak gadang bana demi mambebaskan mamaknyo nan ditahan urang.",
            "tanah_datar": "Anggun Nan Tongga barlayia gagah marangkuah galombang gadang demi marabuik mamaknyo nan ditawan musuah.",
            "limapuluh_kota": "Anggun Nan Tongga ndak takuik ombak gadang, balayia juo nak manolong mamaknyo nan ditawan.",
            "pesisir": "Anggun Nan Tongga mandayuang kapa manambuih ombak lauik gadang demi mambebaskan mamaknyo di rantau.",
        },
    },
    {
        "indo": "Puti Gondan Gandoriah menunggu kabar di dermaga sambil berdoa untuk keselamatan saudaranya.",
        "names": ["Puti Gondan Gandoriah"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "tapian", "meaning": "Dermaga atau tepi pantai tempat kapal berangkat dan berlabuh."}],
        "d": {
            "agam": "Puti Gondan Gandoriah mananti kaba di dermaga ko sambia badoa untuak kasalamatan dunsanaknyo.",
            "tanah_datar": "Puti Gondan Gandoriah mananti kaba di tapian nagari sambia mambisikkan doa untuak kasalamatan kaum.",
            "limapuluh_kota": "Puti Gondan Gandoriah sabar manunggu kaba di dermaga, lai badoa taruih untuak dunsanaknyo.",
            "pesisir": "Puti Gondan Gandoriah manunggu kapa di tapian lauik sambia badoa agar saudaranyo salamaik sampai pulang.",
        },
    },
    {
        "indo": "Ketika perahu kembali ke pantai, seluruh warga bersorak gembira menyambut mereka pulang.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "baimbauan", "meaning": "Saling mengabarkan dan berbagi kegembiraan bersama warga."}],
        "d": {
            "agam": "Katiko biduak baliak ka pantai, sadonyo warga kampuang basorak sanang bana manyambuik urang pulang.",
            "tanah_datar": "Tatkalo kapa tibo di tapian, isi nagari basorak gambira manyambuik kaba baiak baimbauan.",
            "limapuluh_kota": "Wakatu biduak lah baliak ka pantai, dunsanak basamo basorak sanang lai manyambuik pulang.",
            "pesisir": "Saat biduak marapek ka pantai, seluruh warga tapian basorak gambira manyambuik kawan baliak dari lauik.",
        },
    },

    # --- 9. Musyawarah, Baralek & Rantau (6 adegan) ---
    {
        "indo": "Di kedai kampung pada malam hari, alunan saluang membuat Riko rindu pulang ke rumah.",
        "names": ["Riko"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "lapau", "meaning": "Kedai tradisional tempat warga bercengkerama dan bertukar kabar."}],
        "d": {
            "agam": "Di lapau kampuang malam ko, bunyi saluang mambuek Riko taragak bana nak baliak ka rumah.",
            "tanah_datar": "Di lapau nagari wakatu malam, alunan saluang manggamik hati Riko rindu ka halaman Rumah Gadang.",
            "limapuluh_kota": "Di lapau malam hari, lagu saluang buek Riko taragak lai nak pulang basuo dunsanak di rumah.",
            "pesisir": "Di lapau tapi pantai malam hari, tiupan saluang bambu mambuek hati Riko rindu pulang ka kampung.",
        },
    },
    {
        "indo": "Bapak dan ibu menyambut Riko dengan senyum hangat ketika dia pulang dari rantau membawa buku.",
        "names": ["Riko"],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "mambangun nagari", "meaning": "Membawa pulang ilmu untuk kemajuan kampung halaman."}],
        "d": {
            "agam": "Apak jo mande manyambuik Riko jo sanyum hangek katiko inyo baliak dari rantau mambao buku.",
            "tanah_datar": "Apak sarato Bundo manyambuik Riko panuah syukur tatkalo pulang dari rantau mambao buku ilimu.",
            "limapuluh_kota": "Apak jo mande sanang bana manyambuik Riko, lai pulang elok dari rantau mambao buku untuak kampuang.",
            "pesisir": "Apak jo mande manyambuik Riko jo sanyum gembira katiko baliak dari rantau mambao banyak buku.",
        },
    },
    {
        "indo": "Dua sahabat dari Bukittinggi dan Padang bertukar cerita tentang makanan khas daerah mereka.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "Lain lubuak lain ikannyo", "meaning": "Setiap daerah punya keunikan tradisi yang patut dihargai."}],
        "d": {
            "agam": "Duo kawan dari Bukittinggi jo Padang batuka carito rancak bana soal kuliner khas daerah masing-masing.",
            "tanah_datar": "Duo sahabaik dari darek jo pesisir batuka kaba soal ragam adat jo hidangan khas nagari.",
            "limapuluh_kota": "Duo dunsanak dari Bukittinggi jo Padang asyik bacerito basamo soal makanan elok daerah awak.",
            "pesisir": "Duo kawan dari Bukittinggi jo Padang bakaba akrab soal gulai jo makanan khas pantai masing-masing.",
        },
    },
    {
        "indo": "Datuak menyodorkan carano sirih sebagai tanda penghormatan saat menyambut tamu dari jauh.",
        "names": ["Datuak"],
        "kato": "Kato Malereang", "mood": "syahdu",
        "idioms": [{"word": "carano", "meaning": "Wadah sirih adat pembuka musyawarah lambang penghormatan tamu."}],
        "d": {
            "agam": "Datuak manyorongkan carano siriah sabagai tando hormat bana wakatu manyambuik tamu dari jauh tu.",
            "tanah_datar": "Datuak manjorongkan carano siriah langkok sabagai pambukak pasambahan manyambuik tamu nagari.",
            "limapuluh_kota": "Datuak maagiahkan carano siriah elok-elok ka tamu jauh, tando hormat basamo dunsanak.",
            "pesisir": "Datuak manyorongkan carano siriah di muko tamu dari jauh sabagai lambang hati tarbukak jo hormat.",
        },
    },
    {
        "indo": "Pengantin perempuan memakai suntiang emas berkilau dan duduk sopan di samping keluarganya.",
        "names": [],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "Suntiang", "meaning": "Mahkota emas pengantin perempuan Minang lambang tanggung jawab besar."}],
        "d": {
            "agam": "Anak daro mamakai suntiang ameh bakilau rancak bana sarato duduak sopan di dakek kaluarganyo.",
            "tanah_datar": "Anak daro bamusako suntiang ameh nan agung di palaminan, duduak santun di samping Bundo Kanduang.",
            "limapuluh_kota": "Anak daro elok bana mamakai suntiang ameh, duduak sopan lai basamo dunsanak jo kaluarga.",
            "pesisir": "Anak daro tampak anggun mamakai suntiang ameh nan bakilau duduak santun di samping apak jo mande.",
        },
    },
    {
        "indo": "Warga bersama-sama membersihkan saluran air sawah agar panen musim ini semakin melimpah.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "Barek samo dipikua", "meaning": "Pekerjaan berat terasa ringan jika dikerjakan bergotong royong."}],
        "d": {
            "agam": "Warga kampuang samo-samo mambarasiahan bandar sawah supayo panen musim ko makin banyak bana.",
            "tanah_datar": "Isi nagari bagotong royong mambarasiahan tali banda sawah supayo hasil padi musim iko malimpah.",
            "limapuluh_kota": "Dunsanak basamo mambarasiahan aia sawah, elok dikarajokan rame-rame biar panen awak banyak.",
            "pesisir": "Warga bakarajo basamo mambarasiahan saluran aia sawah agar panen tahun ko tambah subua jo banyak.",
        },
    },

    # --- 10. Cerita Nusantara (Out-of-Domain) (6 adegan) ---
    {
        "indo": "Mbok Srini merawat Timun Mas dengan penuh kasih sayang di sebuah rumah sederhana dekat hutan.",
        "names": ["Mbok Srini", "Timun Mas"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "kasiah indak babateh", "meaning": "Kasih sayang orang tua kepada anaknya tanpa pamrih."}],
        "d": {
            "agam": "Mbok Srini marawaik Timun Mas jo kasiah sayang bana di rumah ketek dakek rimbo tu.",
            "tanah_datar": "Mbok Srini mangasuah Timun Mas panuah kasiah tuluih di rumah sederhana di pinggia rimbo.",
            "limapuluh_kota": "Mbok Srini marawaik Timun Mas elok bana di rumah ketek dakek rimbo, sayang nian inyo.",
            "pesisir": "Mbok Srini mambesarkan Timun Mas jo kasiah sayang tuluih di rumah sederhana dakek rimbo.",
        },
    },
    {
        "indo": "Timun Mas berlari cepat melewati hutan sambil membawa empat bungkusan ajaib dari pertapa.",
        "names": ["Timun Mas"],
        "kato": "Kato Mandata", "mood": "tegang",
        "idioms": [{"word": "barani", "meaning": "Keberanian menghadapi ancaman dengan akal dan ketenangan."}],
        "d": {
            "agam": "Timun Mas balari kancang bana malinteh rimbo sambia mambao ampek bungkuih sakti dari pandito.",
            "tanah_datar": "Timun Mas malangkah capek manambuih rimbo mambao ampek bungkuih ajaib dari orang arif.",
            "limapuluh_kota": "Timun Mas balari kuaik malinteh rimbo, dibaoknyo ampek bungkuih ajaib tu untuak manjago diri.",
            "pesisir": "Timun Mas balari capek di tangah rimbo sambia mamacik ampek bungkuih ajaib pambarian sang pertapa.",
        },
    },
    {
        "indo": "Toba melanggar janjinya karena marah, lalu langit berubah gelap disertai hujan deras tak berhenti.",
        "names": ["Toba"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "janjilah utang", "meaning": "Janji yang sudah diucapkan wajib ditepati."}],
        "d": {
            "agam": "Toba malangga janjinyo dek bangih bana, sudah tu langik kalam disertai hujan labek indak baranti.",
            "tanah_datar": "Toba mungkia janji dek amarah, maka langik barubah galok diiringi hujan daras tak baranti.",
            "limapuluh_kota": "Toba malangga janji dek bangih, ndak lamo langik jadi kalam turun hujan labek taruih.",
            "pesisir": "Toba malangga janji dek emosi bangih, saketiko langik galok mambao badai hujan daras tak putuih.",
        },
    },
    {
        "indo": "Bawang Putih tetap bersikap ramah dan rajin membantu nenek tua di tepi sungai.",
        "names": ["Bawang Putih"],
        "kato": "Kato Mandaki", "mood": "ceria",
        "idioms": [{"word": "muluik manih", "meaning": "Sifat ramah dan sopan mendatangkan pertolongan dan berkah."}],
        "d": {
            "agam": "Bawang Putih tatap ramah bana jo rajin manolong niniak tuo di tapi batang aia ko.",
            "tanah_datar": "Bawang Putih tatap santun budinyo sarato ringan tangan manolong niniak tuo di tapian sungai.",
            "limapuluh_kota": "Bawang Putih elok bana sifatnyo, lai rajin manolong niniak tuo di tapi sungai tu.",
            "pesisir": "Bawang Putih tatap ramah jo saba manolong niniak tuo nan duduak di tapi batang aia.",
        },
    },
    {
        "indo": "Roro Jonggrang meminta Bandung Bondowoso membangun seribu candi hanya dalam satu malam.",
        "names": ["Roro Jonggrang", "Bandung Bondowoso"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "akal budi", "meaning": "Kecerdikan menggunakan pertimbangan matang dalam bertindak."}],
        "d": {
            "agam": "Roro Jonggrang mamintak Bandung Bondowoso managakkan saribu candi hanyo samalam sajo bana.",
            "tanah_datar": "Roro Jonggrang mangajukan syaraik kapado Bandung Bondowoso mambangun saribu candi dalam satu malam.",
            "limapuluh_kota": "Roro Jonggrang mamintak syarat barek ka Bandung Bondowoso, nak dibuek saribu candi samalam ko.",
            "pesisir": "Roro Jonggrang mamintak Bandung Bondowoso managakkan saribu candi dalam waktu satu malam saja.",
        },
    },
    {
        "indo": "Sangkuriang bekerja sepanjang malam, namun fajar datang lebih cepat sehingga perahu besarnya terbalik.",
        "names": ["Sangkuriang"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "saba", "meaning": "Kesabaran mengendalikan amarah agar tidak merugikan diri sendiri."}],
        "d": {
            "agam": "Sangkuriang bakarajo sapanjang malam, tapi pagi datang capek bana sahinggo biduak gadangnyo tabaliak.",
            "tanah_datar": "Sangkuriang bajariah sapanjang malam, namun fajar tibo dahulu mako biduak gadang itu tabaliak.",
            "limapuluh_kota": "Sangkuriang bakarajo taruih samalam, eh fajar lah tibo capek jadi biduak gadangnyo tabaliak.",
            "pesisir": "Sangkuriang bakarajo kuaik samalam suntuk, tapi pagi tibo labiah capek sampai biduaknyo tabaliak di bukik.",
        },
    },

    # --- 11. Fabel Hewan (Out-of-Domain) (6 adegan) ---
    {
        "indo": "Si Kancil berjalan pelan di tepi sungai lalu menemukan cara cerdik menghindari bahaya.",
        "names": ["Si Kancil"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "cadiak", "meaning": "Cerdik dan bijak memanfaatkan akal dalam keadaan sulit."}],
        "d": {
            "agam": "Si Kancil bajalan palahan di tapi batang aia sudah tu mandapek akal cadiak bana mahindari bahayo.",
            "tanah_datar": "Si Kancil malangkah tanang di tapian sungai lalu manamukan jalan cadiak malapehkan bahayo.",
            "limapuluh_kota": "Si Kancil bajalan elok-elok di tapi sungai, lai dapek akal cadiaknyo lari dari bahayo.",
            "pesisir": "Si Kancil bajalan tanang di pinggia batang aia lalu nemu caro cadiak mahindari bahayo di rimbo.",
        },
    },
    {
        "indo": "Harimau tua akhirnya menyadari bahwa kekuatan otot tidak ada artinya tanpa kebijaksanaan hati.",
        "names": ["Harimau"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "aka budi", "meaning": "Akal dan budi pekerti lebih berharga daripada kekuatan fisik."}],
        "d": {
            "agam": "Harimau tuo akhianyo sadar bana bahwo kuek badan indak baguno kalau hati indak bijaksano.",
            "tanah_datar": "Harimau tuo insyaf di dalam hati bahwo gagah badan tiado arati tanpa aka budi nan luhua.",
            "limapuluh_kota": "Harimau tuo akhianyo sadar juo, ndak guno kuek surang kalau hati ndak lai bijak.",
            "pesisir": "Harimau tuo akhianyo paham bahwo tenaga kuek ndak ada artinyo tanpa kabijaksanaan hati.",
        },
    },
    {
        "indo": "Semut kecil dan merpati saling menolong saat banjir besar melanda hutan mereka.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "kaba buruak bahambauan", "meaning": "Dalam kesusahan, datanglah menolong sesama dengan tulus."}],
        "d": {
            "agam": "Samuik ketek jo burung merpati saliang manolong bana wakatu banjir gadang datang ka rimbo tu.",
            "tanah_datar": "Samuik ketek sarato merpati tolong-manolong tatkalo aia gadang manimpo isi rimbo.",
            "limapuluh_kota": "Samuik ketek jo merpati elok bana saliang manolong basamo wakatu banjir tibo di rimbo.",
            "pesisir": "Samuik ketek jo merpati saliang mambantu wakatu aia banjir gadang marandam rimbo.",
        },
    },
    {
        "indo": "Burung bangau terbang jauh melewati gunung, tetapi selalu rindu kembali ke rawa kelahirannya.",
        "names": [],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "tabang bangau", "meaning": "Sejauh apa pun pergi, hati selalu rindu pulang ke kampung halaman."}],
        "d": {
            "agam": "Burung bangau tabang jauh malinteh gunuang, tapi taragak bana baliak ka rawa kampuangnyo.",
            "tanah_datar": "Burung bangau tabang tinggi malangkahi bukik, namun rindu pulang ka kubangan asa tetap taguah.",
            "limapuluh_kota": "Burung bangau tabang jauh ka lurah jo bukik, lai pulang juo ka tampek asalnyo.",
            "pesisir": "Burung bangau tabang jauah di ateh lauik jo gunuang, tapi hatinyo tatap baliak ka kampuang halaman.",
        },
    },
    {
        "indo": "Kelinci yang sombong tertidur di bawah pohon sehingga kura-kura berhasil menang perlombaan.",
        "names": [],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "jan angkuh", "meaning": "Jangan meremehkan usaha orang lain yang tekun dan sabar."}],
        "d": {
            "agam": "Kalinci nan angkuh bana talalok di bawah batang kayu sahinggo kura-kura manang balapan ko.",
            "tanah_datar": "Kalinci nan congkak lena tidua di bawah pohon mako kura-kura nan sabar manang parlombaan.",
            "limapuluh_kota": "Kalinci sombong tu talalok di bawah pohon, ndak disangko kura-kura nan rajin lai manang.",
            "pesisir": "Kalinci sombong tatidua di bawah pohon tapi kura-kura nan saba bajalan taruih sampai manang.",
        },
    },
    {
        "indo": "Lebah bekerja bersama membangun sarang yang kuat dan menghasilkan madu manis untuk semua.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "ringan samo dijinjiang", "meaning": "Kerja sama membuat beban terasa ringan dan bermanfaat."}],
        "d": {
            "agam": "Labah bakarajo samo-samo mambangun sarang kuek bana nan manghasilkan madu manih untuak sadonyo.",
            "tanah_datar": "Labah saiyo sakato managakkan sarang nan kokoh manghasilkan madu manih untuak basamo.",
            "limapuluh_kota": "Labah elok bana karajo basamo buek sarang kuek, dapek madu manih untuak sadonyo dunsanak.",
            "pesisir": "Labah bagotong royong mambangun sarang kuek agar madu manih bisa dinikmati basamo.",
        },
    },

    # --- 12. Kehidupan Modern, Sekolah, Teknologi & Nelayan (Out-of-Domain) (10 adegan) ---
    {
        "indo": "Andi pergi ke sekolah pagi-pagi membawa buku tulis dan tas buatan ibunya.",
        "names": ["Andi"],
        "kato": "Kato Mandaki", "mood": "ceria",
        "idioms": [{"word": "ilimu", "meaning": "Pengetahuan sebagai bekal hidup yang berguna bagi masyarakat."}],
        "d": {
            "agam": "Andi pai ka sakolah pagi-pagi bana mambao buku tulih jo tas jaitan mandenyo ko.",
            "tanah_datar": "Andi barangkek ka sakolah pagi hari mambao buku ilimu sarato tas buatan bundonyo.",
            "limapuluh_kota": "Andi pai sakolah pagi-pagi, lai dibaoknyo buku tulih jo tas jaitan mande elok tu.",
            "pesisir": "Andi pai ka sakolah pagi-pagi sambia mambao buku tulih jo tas buatan mandenyo di rumah.",
        },
    },
    {
        "indo": "Di ruang kelas, Dina mengajari temannya membaca cerita daerah menggunakan komputer sekolah.",
        "names": ["Dina"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "literasi", "meaning": "Kemampuan membaca, memahami, dan melestarikan kisah budaya."}],
        "d": {
            "agam": "Di dalam kalas, Dina maaja kawannyo mambaco kaba daerah pakai komputer sakolah rancak ko.",
            "tanah_datar": "Di ruang baraja, Dina mambimbiang dunsanaknyo mambaco tambo daerah mamakai komputer sakolah.",
            "limapuluh_kota": "Di kalas, Dina maaja kawan basamo mambaco carito daerah pakai komputer, elok bana samangaiknyo.",
            "pesisir": "Di ruang kalas, Dina maaja kawannyo mambaco kaba kampung mamakai komputer di sakolah.",
        },
    },
    {
        "indo": "Pak Hasan mendayung perahu kayu di tengah hujan deras demi membawa pulang ikan segar.",
        "names": ["Pak Hasan"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "biduak", "meaning": "Perahu kayu sederhana yang dipakai nelayan melaut."}],
        "d": {
            "agam": "Pak Hasan mandayuang biduak kayu di tangah hujan labek bana demi mambao pulang ikan segar.",
            "tanah_datar": "Pak Hasan mandayuang biduak jo tabah di tangah hujan daras untuak rasaki anak kamanakan.",
            "limapuluh_kota": "Pak Hasan lai mandayuang biduak di hujan labek tu, nak mambao pulang ikan untuak kaluarga.",
            "pesisir": "Pak Hasan mandayuang biduak di ateh ombak lauik di tangah hujan daras demi ikan segar untuak rumah.",
        },
    },
    {
        "indo": "Raka meminta maaf kepada gurunya karena terlambat masuk kelas dan berjanji tidak mengulanginya.",
        "names": ["Raka"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "sumbang", "meaning": "Perilaku kurang tepat yang perlu diperbaiki dengan rendah hati."}],
        "d": {
            "agam": "Raka mamintak maaf ka gurunyo dek talambek masuak kalas, bajanji indak ka maulanginyo lai.",
            "tanah_datar": "Raka mahaturkan maaf kapado Angku Guru dek talambek masuak sarato bajanji manepati waktu.",
            "limapuluh_kota": "Raka mamintak maaf elok-elok ka guru dek talambek, inyo bajanji ndak maulang lai doh.",
            "pesisir": "Raka manunduak mamintak maaf ka gurunyo karena talambek masuak, bajanji disiplin mulai bisuak.",
        },
    },
    {
        "indo": "Putri dan teman-temannya menanam pohon di halaman sekolah agar udara menjadi sejuk kembali.",
        "names": ["Putri"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "Alam takambang jadi guru", "meaning": "Alam yang terbentang luas menjadi sumber ilmu dan harus dijaga."}],
        "d": {
            "agam": "Putri jo kawan-kawannyo mananam batang kayu di halaman sakolah supayo udaro sajuak bana baliak.",
            "tanah_datar": "Putri sarato sahabaiknyo mananam tunas pohon di halaman sakolah manjago alam nan takambang.",
            "limapuluh_kota": "Putri jo kawan basamo mananam pohon di sakolah, biar udaro lai sajuak jo elok baliak.",
            "pesisir": "Putri jo dunsanak sakolah mananam pohon di halaman biar angin siang terasa sajuak jo rindang.",
        },
    },
    {
        "indo": "Fajar memanfaatkan ponsel pintar untuk merekam dongeng kakeknya agar tidak hilang ditelan waktu.",
        "names": ["Fajar"],
        "kato": "Kato Mandaki", "mood": "ceria",
        "idioms": [{"word": "kaba", "meaning": "Tradisi cerita lisan yang diwariskan dari generasi ke generasi."}],
        "d": {
            "agam": "Fajar mamakai ponsel cadiak untuak marekam kaba inieknyo supayo indak hilang ditelan zaman ko.",
            "tanah_datar": "Fajar mamanfaatkan teknologi untuak manyimpan kaba pusako inieknyo supayo tatap hiduik di nagari.",
            "limapuluh_kota": "Fajar marekam carito inieknyo pakai ponsel, elok bana idenyo biar kaba lama ndak hilang.",
            "pesisir": "Fajar marekam dongeng inieknyo jo ponsel pintar agar kaba kampung tatap dikenang anak cucu.",
        },
    },
    {
        "indo": "Ibu Sari membuka toko kecil di pasar pagi dengan jujur sehingga banyak pembeli percaya.",
        "names": ["Ibu Sari"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "pakan", "meaning": "Pasar tradisional tempat warga berdagang dan bersilaturahmi."}],
        "d": {
            "agam": "Ibu Sari mambukak kadai ketek di pakan pagi jo jujur bana sahinggo banyak urang picayo.",
            "tanah_datar": "Ibu Sari badagang amanah di pakan nagari sahinggo ramai pambali manaruh raso picayo.",
            "limapuluh_kota": "Ibu Sari mambukak kadai di pakan pagi, elok jo jujur dagangnyo jadi banyak langganan.",
            "pesisir": "Ibu Sari badagang jujur di pakan pagi dakek palabuhan sahinggo pembeli salalu baliak kapadonyo.",
        },
    },
    {
        "indo": "Meski berbeda bahasa daerah, Beni dan Maya tetap berteman akrab saat bekerja kelompok.",
        "names": ["Beni", "Maya"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "tagak samo tinggi", "meaning": "Setiap orang memiliki martabat setara dan patut dihargai."}],
        "d": {
            "agam": "Walau beda bahaso daerah, Beni jo Maya tatap bakawan akrab bana katiko karajo kalompok.",
            "tanah_datar": "Walau balain logat nagari, Beni sarato Maya tatap rukun badunsanak dalam musyawarah kalompok.",
            "limapuluh_kota": "Biar beda logat, Beni jo Maya lai akrab juo bakarajo basamo manyalasaian tugas kalompok.",
            "pesisir": "Walau babeda bahaso kampung, Beni jo Maya tatap kompak badunsanak wakatu karajo kalompok.",
        },
    },
    {
        "indo": "Tomi merasa gugup saat tampil bercerita di depan kelas, tetapi teman-temannya memberi semangat.",
        "names": ["Tomi"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "samo mandaki", "meaning": "Saling mendukung dalam menghadapi tantangan maupun kesulitan."}],
        "d": {
            "agam": "Tomi raso takuik saketek katiko tampil bakaba di muko kalas, tapi kawannyo mambari sumangaik bana.",
            "tanah_datar": "Tomi gamang tatkalo tampil bakaba di hadapan majelis kalas, namun sahabaiknyo manguatkan hatinyo.",
            "limapuluh_kota": "Tomi gugup nampaknyo tampil di muko kalas, untuang dunsanak basamo mambari sumangaik elok.",
            "pesisir": "Tomi maraso gugup tampil bakaba di muko kalas, tapi kawan-kawannyo basorak mambari sumangaik.",
        },
    },
    {
        "indo": "Kakek menasihati cucunya agar rajin membaca, menjaga sopan santun, dan tidak melupakan asal usul.",
        "names": [],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "dima bumi dipijak", "meaning": "Hormati adat dan jaga sopan santun di mana pun kita berada."}],
        "d": {
            "agam": "Iniek bapasan ka cucunyo supayo rajin mambaco, manjago sopan santun, indak malupokan kampuang asa.",
            "tanah_datar": "Iniek malapeh pituah kapado cucunyo supayo tekun baraja, haluih budi, sarato tak lupa nagari asa.",
            "limapuluh_kota": "Iniek bapasan elok ka cucu, rajinlah mambaco, sopanlah mangecek, ndak buliah lupo asal awak.",
            "pesisir": "Iniek manasehati cucunyo supayo rajin baraja, sopan di rantau, jo jangan malupokan kampung asal.",
        },
    },

    # --- 13. Tambahan Terarah: Malin Kundang Lengkap & Imbuhan ---
    {
        "indo": "Mande Rubayah mencari kayu bakar setiap pagi di kaki Gunung Padang untuk menghidupi anaknya.",
        "names": ["Mande Rubayah"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "Mande", "meaning": "Panggilan sayang dan hormat untuk ibu di Minangkabau."}],
        "d": {
            "agam": "Mande Rubayah mancari kayu baka pagi bana di kaki Gunuang Padang untuak rasaki anaknyo.",
            "tanah_datar": "Bundo Mande Rubayah mancari kayu baka tiok pagi di kaki Gunuang Padang demi manafkahi anak kanduangnyo.",
            "limapuluh_kota": "Mande Rubayah pai mancari kayu baka tiok pagi di kaki Gunuang Padang, elok bana usaho baliau untuak anaknyo.",
            "pesisir": "Mande Rubayah mancari kayu baka di kaki Gunuang Padang tapi pantai untuak maiduiki anaknyo surang diri.",
        },
    },
    {
        "indo": "Setelah terdampar di pantai asing, Malin Kundang bekerja keras hingga menjadi saudagar kaya.",
        "names": ["Malin Kundang"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "rantau", "meaning": "Wilayah luar Luhak tempat perantau menimba ilmu dan pengalaman."}],
        "d": {
            "agam": "Sasudah tadampar di pantai urang, Malin Kundang bakarajo kareh bana sampai manjadi padagang kayo.",
            "tanah_datar": "Sasudah tadampar di tapian rantau, Malin Kundang bajariah kuek hinggo manjadi saudagar kayo raya.",
            "limapuluh_kota": "Sasudah tadampar di pantai jauh, Malin Kundang lai bakarajo kuaik sampai jadi saudagar kayo bana.",
            "pesisir": "Sasudah tadampar di pantai asing, Malin Kundang badagang kareh sampai sukses manjadi saudagar kayo.",
        },
    },
    {
        "indo": "Istri Malin Kundang terkejut melihat ibu tua berpakaian lusuh datang memeluk suaminya.",
        "names": ["Malin Kundang"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "bundo", "meaning": "Sosok ibu bijaksana penjaga nilai adat dan marwah keluarga."}],
        "d": {
            "agam": "Bini Malin Kundang takajuik bana maliek mande tuo babaju lusuah datang mamaluak lakinyo ko.",
            "tanah_datar": "Istri Malin Kundang takajuik manampak bundo tuo babaju sederhana datang marangkuah suaminyo di tapian.",
            "limapuluh_kota": "Bini Malin Kundang takajuik lai maliek mande tuo babaju lusuah datang mamaluak lakinyo tu.",
            "pesisir": "Bini Malin Kundang takajuik bana maliek mande tuo babaju lusuah balari mamaluak suaminyo di dermaga.",
        },
    },
    {
        "indo": "Mande Rubayah mengenali bekas luka lama di lengan Malin Kundang saat mendekat di dermaga.",
        "names": ["Mande Rubayah", "Malin Kundang"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "tapian", "meaning": "Tepi pantai atau dermaga tempat perahu bersandar."}],
        "d": {
            "agam": "Mande Rubayah kanal bana bakeh luko lamo di langan Malin Kundang wakatu madakek ka dermaga tu.",
            "tanah_datar": "Mande Rubayah mangenali tando luko lamo di langan Malin Kundang tatkalo marapek di tapian nagari.",
            "limapuluh_kota": "Mande Rubayah lai kanal bakeh luko di langan Malin Kundang wakatu mandakek ka tapian dermaga.",
            "pesisir": "Mande Rubayah mangenali bakeh luko di langan Malin Kundang katiko balari dakek kapa di tapian.",
        },
    },
    {
        "indo": "Malin Kundang marah-marah dan menolak mengakui ibunya di hadapan awak kapal.",
        "names": ["Malin Kundang"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "durhako", "meaning": "Sikap menolak, menyakiti, atau melanggar bakti kepada orang tua."}],
        "d": {
            "agam": "Malin Kundang bangih bana jo manulak mangakui mandenyo di muko awak kapa ko.",
            "tanah_datar": "Malin Kundang murko sarato anggan mangakui bundo kanduangnyo di hadapan awak kapa dagang.",
            "limapuluh_kota": "Malin Kundang bangih bana ndak mau mangakui mandenyo di muko awak kapa, sungguah durhako.",
            "pesisir": "Malin Kundang bangih bana di ateh kapa, manulak mangakui mandenyo surang di hadapan awak kapa.",
        },
    },
    {
        "indo": "Dengan hati hancur, ibunya berlutut di atas pasir pantai sambil berdoa kepada Tuhan.",
        "names": [],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "mande", "meaning": "Panggilan sayang dan hormat untuk ibu di Minangkabau."}],
        "d": {
            "agam": "Jo hati hancua bana, mandenyo basujuik di ateh pasia pantai sambia badoa ka Tuhan.",
            "tanah_datar": "Dengan dada pilu, bundonyo basujuik di tapian pantai mambisikkan doa kapado Tuhan Yang Maha Kuaso.",
            "limapuluh_kota": "Hati mandenyo hancua bana, baliau basujuik di pasia pantai lai badoa khusyuk ka Tuhan.",
            "pesisir": "Dengan hati remuk, mandenyo basujuik di pasia pantai lauik sambia badoa panuah air mato.",
        },
    },
    {
        "indo": "Petir menyambar langit yang gelap ketika kapal Malin Kundang diterjang badai di tengah laut.",
        "names": ["Malin Kundang"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "patuih", "meaning": "Petir dan guruh di langit tanda murka alam dalam legenda."}],
        "d": {
            "agam": "Patuih manyambar langik kalam katiko kapa Malin Kundang dihantam badai di tangah lauik ko.",
            "tanah_datar": "Patuih manggagar di langik galok tatkalo kapa Malin Kundang dilando galombang badai nan dahsyat.",
            "limapuluh_kota": "Patuih manyambar langik nan kalam, kapa Malin Kundang karam dihampeh badai gadang di lauik.",
            "pesisir": "Patuih manyambar di ateh ombak kalam wakatu kapa dagang Malin Kundang diterjang badai lauik.",
        },
    },
    {
        "indo": "Malin Kundang akhirnya berubah menjadi batu bersujud di Pantai Air Manis sebagai pengingat abadi.",
        "names": ["Malin Kundang", "Pantai Air Manis"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "kaba", "meaning": "Tradisi cerita lisan Minangkabau yang sarat pesan moral."}],
        "d": {
            "agam": "Malin Kundang akhianyo barubah jadi batu basujuik di Pantai Air Manis sabagai paingek salamo-lamonyo bana.",
            "tanah_datar": "Malin Kundang akhianyo disumpah manjadi batu basujuik di Pantai Air Manis sabagai tambo pangajaran nagari.",
            "limapuluh_kota": "Malin Kundang lai barubah jadi batu basujuik di Pantai Air Manis untuak palajaran awak basamo.",
            "pesisir": "Akhianyo Malin Kundang disumpah manjadi batu basujuik di tapi Pantai Air Manis dek durhako ka mande.",
        },
    },
    {
        "indo": "Malin Kundang melihat pantai yang tenang sambil memikirkan kapalnya yang rusak.",
        "names": ["Malin Kundang"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "kapa", "meaning": "Kapal dagang kayu besar penghubung pesisir dengan tanah rantau."}],
        "d": {
            "agam": "Malin Kundang maliek pantai tanang bana sambia mangana kapanyo nan lah rusak tu.",
            "tanah_datar": "Malin Kundang mamandang tapian nan tanang sambia bafikia nasib kapa dagangnyo nan rusak.",
            "limapuluh_kota": "Malin Kundang maliek pantai elok nan tanang, hatinyo risau mangana kapanyo rusak.",
            "pesisir": "Malin Kundang maliek ombak pantai nan tanang sambia mangana kapa kayunyo nan rusak di lauik.",
        },
    },
    {
        "indo": "Malin Kundang berjalan melewati ladang sawah yang hijau sebelum tiba di rumahnya.",
        "names": ["Malin Kundang"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "kampuang", "meaning": "Kampung halaman tempat asal keluarga dan adat berada."}],
        "d": {
            "agam": "Malin Kundang bajalan malinteh sawah hijau ko sabalun tibo di rumah mandenyo di kampuang.",
            "tanah_datar": "Malin Kundang malangkah malinteh sawah nan subua sabalun sampai di halaman rumah nagari.",
            "limapuluh_kota": "Malin Kundang bajalan malinteh sawah hijau nan elok sabalun baliak ka rumahnyo.",
            "pesisir": "Malin Kundang bajalan malinteh ladang sawah hijau manuju rumah lamo mandenyo.",
        },
    },
    {
        "indo": "Malin Kundang bertanya kepada ibunya di Rumah Gadang dengan penuh penyesalan.",
        "names": ["Malin Kundang"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "rumah gadang", "meaning": "Rumah adat panggung Minangkabau tempat musyawarah dan keluarga kaum."}],
        "d": {
            "agam": "Malin Kundang batanyo ka mandenyo di Rumah Gadang jo hati manyasa bana.",
            "tanah_datar": "Malin Kundang batanyo santun kapado bundonyo di Rumah Gadang panuah raso khilaf.",
            "limapuluh_kota": "Malin Kundang batanyo elok-elok ka mandenyo di Rumah Gadang, lai manyasa hatinyo.",
            "pesisir": "Malin Kundang batanyo lambuik kapado mandenyo di Rumah Gadang sambia manunduak manyasa.",
        },
    },
    {
        "indo": "Malin Kundang meminta maaf kepada ibunya setelah sadar atas kesalahannya.",
        "names": ["Malin Kundang"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "mande", "meaning": "Panggilan sayang dan hormat untuk ibu di Minangkabau."}],
        "d": {
            "agam": "Malin Kundang mamintak maaf ka mandenyo sasudah sadar bana ateh kasalahannyo ko.",
            "tanah_datar": "Malin Kundang mahaturkan maaf kapado bundonyo sasudah insyaf ateh khilafnyo di masa lalu.",
            "limapuluh_kota": "Malin Kundang mintak maaf elok-elok ka mandenyo sasudah tau salahnyo, hatinyo lai sadiah.",
            "pesisir": "Malin Kundang basujuik mamintak maaf kapado mandenyo sasudah manyadari kasalahannyo di rantau.",
        },
    },

    # --- 14. Tambahan Terarah: Sitti Nurbaya Lengkap ---
    {
        "indo": "Baginda Sulaiman mendidik putrinya Sitti Nurbaya dengan kasih sayang di Kota Padang.",
        "names": ["Baginda Sulaiman", "Sitti Nurbaya"],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "ilimu", "meaning": "Pengetahuan yang menjadi bekal kebaikan dan kemajuan nagari."}],
        "d": {
            "agam": "Baginda Sulaiman mandidiak anaknyo Sitti Nurbaya jo kasiah sayang bana di Kota Padang ko.",
            "tanah_datar": "Baginda Sulaiman mambimbiang putrinyo Sitti Nurbaya panuah adaik jo kasiah di Kota Padang.",
            "limapuluh_kota": "Baginda Sulaiman elok bana mandidiak Sitti Nurbaya jo sayang di Kota Padang.",
            "pesisir": "Baginda Sulaiman mangasuah Sitti Nurbaya jo ilimu jo budi di tapi Kota Padang.",
        },
    },
    {
        "indo": "Samsulbahri berangkat berlayar menuju Batavia untuk melanjutkan sekolah kedokteran.",
        "names": ["Samsulbahri", "Batavia"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "marantau", "meaning": "Tradisi pergi keluar kampung mencari ilmu, pengalaman, dan kemandirian."}],
        "d": {
            "agam": "Samsulbahri pai balayia marantau ka Batavia untuak malanjuikan sakolah dokter bana.",
            "tanah_datar": "Samsulbahri malangkah marantau manuju Batavia demi manuntuik ilimu kadokteran nan tinggi.",
            "limapuluh_kota": "Samsulbahri balayia marantau ka Batavia, lai nak lanjuik sakolah dokter di sinan.",
            "pesisir": "Samsulbahri naiak kapa balayia ka Batavia untuak malanjuikan sakolah dokter di rantau.",
        },
    },
    {
        "indo": "Datuk Maringgih yang licik menyuruh kaki tangannya membakar toko milik Baginda Sulaiman.",
        "names": ["Datuk Maringgih", "Baginda Sulaiman"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "datuak", "meaning": "Gelar kehormatan bagi Penghulu atau pemimpin kaum adat."}],
        "d": {
            "agam": "Datuk Maringgih nan culas bana manyuruah anak buahnyo mambaka kadai Baginda Sulaiman tu.",
            "tanah_datar": "Datuk Maringgih nan licik mamarentahkan urang suruahannyo mambaka kadai dagang Baginda Sulaiman.",
            "limapuluh_kota": "Datuk Maringgih ndak elok hatinyo, disuruahnyo urang mambaka kadai milik Baginda Sulaiman.",
            "pesisir": "Datuk Maringgih nan culas manyuruah kaki tangannyo mambaka kadai Baginda Sulaiman malam-malam.",
        },
    },
    {
        "indo": "Setelah usahanya hancur, Baginda Sulaiman terjerat utang besar kepada Datuk Maringgih.",
        "names": ["Baginda Sulaiman", "Datuk Maringgih"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "budi", "meaning": "Akhlak dan budi pekerti luhur yang lebih berharga dari harta."}],
        "d": {
            "agam": "Sasudah usahonyo hancua bana, Baginda Sulaiman tajarek utang gadang ka Datuk Maringgih.",
            "tanah_datar": "Sasudah parniagaannyo musnah, Baginda Sulaiman tajarat utang barek kapado Datuk Maringgih.",
            "limapuluh_kota": "Sasudah usahonyo habih, Baginda Sulaiman lai tajarek utang gadang ka Datuk Maringgih.",
            "pesisir": "Sasudah kadainyo hancua, Baginda Sulaiman tajarek utang gadang di tangan Datuk Maringgih.",
        },
    },
    {
        "indo": "Sitti Nurbaya menangis di hadapan Datuk Maringgih yang marah-marah di dalam rumah.",
        "names": ["Sitti Nurbaya", "Datuk Maringgih"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "sumbang kato", "meaning": "Tutur kata kasar atau tidak sopan kepada orang lain."}],
        "d": {
            "agam": "Sitti Nurbaya manangih bana di muko Datuk Maringgih nan bangih dalam rumah ko.",
            "tanah_datar": "Sitti Nurbaya mangaluaan aia mato pilu di muko Datuk Maringgih nan bangih bana di rumah.",
            "limapuluh_kota": "Sitti Nurbaya manangih sadiah di muko Datuk Maringgih nan bangih bana di rumah.",
            "pesisir": "Sitti Nurbaya manangih di dapan Datuk Maringgih nan bangih-bangih di ruang dalam rumah.",
        },
    },
    {
        "indo": "Sitti Nurbaya rela berkorban menikah demi menyelamatkan ayahnya dari penjara.",
        "names": ["Sitti Nurbaya"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "bakorban", "meaning": "Merelakan kepentingan diri demi keselamatan dan kehormatan keluarga."}],
        "d": {
            "agam": "Sitti Nurbaya rela bakorban manikah demi manyalamaikan apaknyo dari panjaro ko.",
            "tanah_datar": "Sitti Nurbaya tuluih bakorban demi marwah jo kasalamatan apaknyo dari hukuman panjaro.",
            "limapuluh_kota": "Sitti Nurbaya lai rela bakorban manikah demi manolong apaknyo lapeh dari panjaro.",
            "pesisir": "Sitti Nurbaya rela bakorban hati manikah agar apaknyo salamaik dari panjaro.",
        },
    },
    {
        "indo": "Sitti Nurbaya menulis surat penuh rindu untuk Samsulbahri yang berada jauh di rantau.",
        "names": ["Sitti Nurbaya", "Samsulbahri"],
        "kato": "Kato Mandata", "mood": "syahdu",
        "idioms": [{"word": "surek", "meaning": "Surat atau pesan tertulis yang disampaikan dari jauh."}],
        "d": {
            "agam": "Sitti Nurbaya manulih surek taragak bana untuak Samsulbahri nan jauh di rantau tu.",
            "tanah_datar": "Sitti Nurbaya mangarang surek panuah rindu kapado Samsulbahri nan jauh di tanah rantau.",
            "limapuluh_kota": "Sitti Nurbaya manulih surek rindu elok untuak Samsulbahri nan jauh di rantau.",
            "pesisir": "Sitti Nurbaya manulih surek rindu di meja kayu untuak Samsulbahri di sabarang lauik.",
        },
    },
    {
        "indo": "Sitti Nurbaya dan Samsulbahri berbicara jujur tentang masa depan mereka di rumah.",
        "names": ["Sitti Nurbaya", "Samsulbahri"],
        "kato": "Kato Mandata", "mood": "syahdu",
        "idioms": [{"word": "baso", "meaning": "Bahasa dan sopan santun dalam bertutur kata."}],
        "d": {
            "agam": "Sitti Nurbaya jo Samsulbahri basabuik luruih bana soal maso depan mareka di rumah.",
            "tanah_datar": "Sitti Nurbaya jo Samsulbahri baolah rundiangan luruih soal nasib isuak di rumah nagari.",
            "limapuluh_kota": "Sitti Nurbaya jo Samsulbahri bacerito elok-elok soal maso depan basamo di rumah.",
            "pesisir": "Sitti Nurbaya jo Samsulbahri basabuik jujur soal cita-cita mareka di rumah tapi pantai.",
        },
    },

    # --- 15. Tambahan Terarah: Tenggelamnya Kapal Van der Wijck ---
    {
        "indo": "Zainuddin tiba di desa asal ayahnya di Batipuh untuk belajar adat dan agama.",
        "names": ["Zainuddin", "Batipuh"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "adaik", "meaning": "Aturan dan nilai budaya hidup masyarakat Minangkabau."}],
        "d": {
            "agam": "Zainuddin tibo di kampuang apaknyo di Batipuh untuak baraja adaik jo agamo bana.",
            "tanah_datar": "Zainuddin sampai di nagari Batipuh tanah asa apaknyo demi manuntuik ilimu adaik jo syarak.",
            "limapuluh_kota": "Zainuddin tibo di Batipuh kampuang apaknyo, nak baraja elok soal adaik jo agamo.",
            "pesisir": "Zainuddin datang dari jauh ka Batipuh untuak mangenal adaik jo agamo di kampung apaknyo.",
        },
    },
    {
        "indo": "Hayati menuliskan surat perpisahan yang lembut untuk Zainuddin sebelum berangkat ke kota.",
        "names": ["Hayati", "Zainuddin"],
        "kato": "Kato Malereang", "mood": "syahdu",
        "idioms": [{"word": "surek", "meaning": "Surat atau pesan tertulis yang disampaikan dari jauh."}],
        "d": {
            "agam": "Hayati manulih surek bapisah lambuik bana untuak Zainuddin sabalun pai ka kota ko.",
            "tanah_datar": "Hayati manyampaikan surek pamitan nan haluih kapado Zainuddin sabalun malangkah ka kota.",
            "limapuluh_kota": "Hayati manulih surek bapisah elok untuak Zainuddin sabalun pai marantau ka kota.",
            "pesisir": "Hayati manulih surek pamit lambuik untuak Zainuddin sabalun naiak kapa ka kota.",
        },
    },
    {
        "indo": "Zainuddin bangkit dari kesedihan dan menjadi penulis terkenal di kota rantau.",
        "names": ["Zainuddin"],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "rantau", "meaning": "Wilayah luar Luhak tempat perantau menimba ilmu dan pengalaman."}],
        "d": {
            "agam": "Zainuddin jago dari sadiah bana, sudah tu manjadi panulih tanamo di kota rantau.",
            "tanah_datar": "Zainuddin bangkik dari duka hati hinggo manjadi pujangga masyhur di tanah rantau.",
            "limapuluh_kota": "Zainuddin lai bangkik dari sadiah, kini manjadi panulih elok nan tanamo di rantau.",
            "pesisir": "Zainuddin bangkik gagah dari sadiah sampai tanamo sabagai panulih di kota rantau.",
        },
    },
    {
        "indo": "Kapal Van der Wijck diterjang gelombang besar di tengah laut gelap hingga miring.",
        "names": ["Van der Wijck"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "kapa", "meaning": "Kapal dagang kayu besar penghubung pesisir dengan tanah rantau."}],
        "d": {
            "agam": "Kapa Van der Wijck dihantam ombak gadang bana di tangah lauik kalam sampai miriang.",
            "tanah_datar": "Kapa Van der Wijck dilando galombang dahsyat di tangah samudera galok hinggo oliang.",
            "limapuluh_kota": "Kapa Van der Wijck karam dihantam ombak gadang di lauik kalam, miriang nian badannyo.",
            "pesisir": "Kapa gadang Van der Wijck dihampeh ombak lauik kalam sampai miriang di tangah badai.",
        },
    },
    {
        "indo": "Dengan hati tulus, Zainuddin memaafkan Hayati dan mengenang persahabatan mereka sepanjang masa.",
        "names": ["Zainuddin", "Hayati"],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "budi", "meaning": "Akhlak dan budi pekerti luhur yang lebih berharga dari harta."}],
        "d": {
            "agam": "Jo hati tuluih bana, Zainuddin mamaafkan Hayati jo mangana kawan mareka salamo-lamonyo.",
            "tanah_datar": "Dengan kalapangan hati, Zainuddin mamaafkan Hayati sarato mangana budi baiak mareka.",
            "limapuluh_kota": "Zainuddin lai tuluih mamaafkan Hayati, elok bana dikenang persahabatan mareka.",
            "pesisir": "Dengan hati lapang di tapi lauik, Zainuddin mamaafkan Hayati tanpa manyimpan dendam.",
        },
    },

    # --- 16. Tambahan Terarah: Sabai Nan Aluih, Batu Menangis & Ragam Latar ---
    {
        "indo": "Rajo Babanding berpesan kepada Sabai Nan Aluih agar selalu teguh membela kebenaran.",
        "names": ["Rajo Babanding", "Sabai Nan Aluih"],
        "kato": "Kato Manurun", "mood": "syahdu",
        "idioms": [{"word": "pituah", "meaning": "Nasihat adat bernilai luhur dari tetua kepada generasi muda."}],
        "d": {
            "agam": "Rajo Babanding bapasan ka Sabai Nan Aluih supayo taguah bana mambela kabanaran ko.",
            "tanah_datar": "Rajo Babanding malapeh pituah kapado Sabai Nan Aluih agar istiqamah manjago kabanaran.",
            "limapuluh_kota": "Rajo Babanding bapasan elok ka Sabai Nan Aluih, lai taguah mambela nan bana.",
            "pesisir": "Rajo Babanding bapasan bijak kapado Sabai Nan Aluih agar barani mambela kabanaran.",
        },
    },
    {
        "indo": "Rajo Nan Panjang tertawa sombong di tengah lapangan desa sebelum ditantang Sabai.",
        "names": ["Rajo Nan Panjang", "Sabai"],
        "kato": "Kato Malereang", "mood": "tegang",
        "idioms": [{"word": "galanggang", "meaning": "Halaman terbuka tempat latihan silek atau acara adat."}],
        "d": {
            "agam": "Rajo Nan Panjang galak angkuh bana di tangah galanggang kampuang sabalun dilawan Sabai.",
            "tanah_datar": "Rajo Nan Panjang galak congkak di balai galanggang nagari sabalun dihadang Sabai.",
            "limapuluh_kota": "Rajo Nan Panjang galak sombong di galanggang, ndak tau Sabai lai maju malawan.",
            "pesisir": "Rajo Nan Panjang galak angkuh di tangah lapangan desa sabalun Sabai tampil mambela.",
        },
    },
    {
        "indo": "Di pasar nagari yang ramai, Darmi bersikap sombong dan malu mengakui ibunya yang sederhana.",
        "names": ["Darmi"],
        "kato": "Kato Mandaki", "mood": "tegang",
        "idioms": [{"word": "pakan", "meaning": "Pasar tradisional mingguan tempat berdagang dan bersilaturahmi."}],
        "d": {
            "agam": "Di pakan rami ko, Darmi basikap angkuh bana jo malu mangakui mandenyo nan sederhana.",
            "tanah_datar": "Di pakan nagari nan rami, Darmi sombong sarato malu mangakui bundo kanduangnyo.",
            "limapuluh_kota": "Di pakan rami, Darmi ndak elok sikapnyo, malu mangakui mandenyo nan sederhana.",
            "pesisir": "Di pakan tapi pantai nan rami, Darmi angkuh bana jo malu mangakui mandenyo surang.",
        },
    },
    {
        "indo": "Warga pasar terkejut melihat Darmi menangis menyesal saat kakinya mulai menjadi batu.",
        "names": ["Darmi"],
        "kato": "Kato Manurun", "mood": "tegang",
        "idioms": [{"word": "durhako", "meaning": "Sikap menolak, menyakiti, atau melanggar bakti kepada orang tua."}],
        "d": {
            "agam": "Warga pakan takajuik bana maliek Darmi manangih manyasa katiko kakinyo mulai jadi batu.",
            "tanah_datar": "Isi pakan takajuik manampak Darmi manangih pilu tatkalo kakinyo barubah manjadi batu.",
            "limapuluh_kota": "Urang pakan takajuik maliek Darmi manangih manyasa, kakinyo lai mulai jadi batu.",
            "pesisir": "Warga pakan takajuik maliek Darmi manangih manyasa wakatu kakinyo barubah jadi batu.",
        },
    },
    {
        "indo": "Pada malam hari di dalam surau, para murid duduk melingkar mendengarkan cerita guru.",
        "names": [],
        "kato": "Kato Mandaki", "mood": "syahdu",
        "idioms": [{"word": "surau", "meaning": "Pusat pendidikan agama, adat, dan budi pekerti anak laki-laki Minang."}],
        "d": {
            "agam": "Malam hari di dalam surau ko, para murid duduak malingka mandanga kaba guru bana.",
            "tanah_datar": "Tatkalo malam di surau nagari, anak didik duduak takzim manyimak pituah Angku Guru.",
            "limapuluh_kota": "Di surau malam hari, murid-murid duduak basamo elok-elok mandanga carito guru.",
            "pesisir": "Malam nan tanang di surau kampung, para murid duduak malingka mandanga kaba guru.",
        },
    },
    {
        "indo": "Setelah berjuang bersama, seluruh warga kampung berbahagia merayakan kemenangan di halaman.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "badunsanak", "meaning": "Hidup rukun dan saling membantu dalam ikatan persaudaraan."}],
        "d": {
            "agam": "Sasudah bajuang samo-samo, sadonyo warga kampuang sanang bana marayokan kamanangan di halaman.",
            "tanah_datar": "Sasudah bajariah basamo, isi nagari bagambira marayokan kamanangan di halaman balairung.",
            "limapuluh_kota": "Sasudah bajuang basamo, dunsanak sanang bana lai marayokan kamanangan di halaman.",
            "pesisir": "Sasudah bajuang basamo, warga kampung berbahagia marayokan kamanangan di halaman gadang.",
        },
    },
    {
        "indo": "Pedagang kain songket menata dagangannya di pasar nagari sambil tersenyum ramah.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "songket", "meaning": "Kain tenun tangan berbenang emas khas Pandai Sikek."}],
        "d": {
            "agam": "Padagang kain songket manato dagangannyo di pakan ko sambia tasanyum ramah bana.",
            "tanah_datar": "Padagang songket pusako manato kainnyo di pakan nagari dengan budi ramah.",
            "limapuluh_kota": "Padagang songket elok bana manyusun dagangannyo di pakan sambia tasanyum ka dunsanak.",
            "pesisir": "Padagang kain songket manato barang di pakan pagi sambia manyapo pembeli jo sanyum.",
        },
    },
    {
        "indo": "Di ruang sidang balairung yang megah, para penghulu sepakat menjaga kedamaian kaum.",
        "names": [],
        "kato": "Kato Malereang", "mood": "syahdu",
        "idioms": [{"word": "mufakaik", "meaning": "Kesepakatan bersama yang lahir lewat musyawarah adil."}],
        "d": {
            "agam": "Di ruang balairung gagah ko, para pangulu saiyo bana manjago kadamaian kaumnyo.",
            "tanah_datar": "Di balairung Istano nan mulia, niniak mamak bulek mufakaik manjago karukunan kaum.",
            "limapuluh_kota": "Di balairung gadang, para pangulu duduak basamo sepakat manjago damai dunsanak.",
            "pesisir": "Di ruang balairung nagari, para datuak bamufakaik menjaga kadamaian warga jo kaum.",
        },
    },
    {
        "indo": "Dua sahabat itu berjalan kaki melewati jembatan kayu di atas sungai hutan yang jernih.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "dunsanak", "meaning": "Saudara, kerabat, atau sesama warga yang terikat kekeluargaan."}],
        "d": {
            "agam": "Duo kawan tu bajalan malinteh titian kayu di ateh batang aia rimbo nan janiah bana.",
            "tanah_datar": "Duo sahabaik itu malangkah malinteh jambatan kayu di ateh sungai rimbo nan janiah.",
            "limapuluh_kota": "Duo dunsanak bajalan malinteh jambatan kayu elok di ateh sungai rimbo nan janiah.",
            "pesisir": "Duo kawan bajalan malinteh titian kayu di ateh batang aia rimbo nan barasiah.",
        },
    },
    {
        "indo": "Pagi-pagi sekali, para nelayan menyiapkan perahu kayu di dermaga sebelum melaut.",
        "names": [],
        "kato": "Kato Mandata", "mood": "ceria",
        "idioms": [{"word": "biduak", "meaning": "Perahu kayu tradisional masyarakat pesisir dan sungai."}],
        "d": {
            "agam": "Pagi-pagi bana, nalayan manyiapkan biduak kayu di dermaga sabalun pai ka lauik.",
            "tanah_datar": "Fajar menyingsing, nalayan marapikan biduak kayu di tapian sabalun malayia mancari rasaki.",
            "limapuluh_kota": "Pagi hari lai, nalayan basamo manyiapkan biduak di dermaga sabalun pai malaut.",
            "pesisir": "Pagi-pagi di tapian lauik, nalayan manyiapkan biduak kayu jo jalo sabalun balayia.",
        },
    },
    {
        "indo": "Anak-anak berkumpul di halaman kampung mendengarkan kakek bercerita tentang asal-usul nagari.",
        "names": [],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "tambo", "meaning": "Kisah sejarah dan asal-usul adat istiadat Minangkabau."}],
        "d": {
            "agam": "Anak-anak bakumpua di halaman kampuang mandanga iniek bakaba soal asal-usul nagari bana.",
            "tanah_datar": "Anak-anak duduak rapi di halaman nagari manyimak tambo pusako dari iniek tuo.",
            "limapuluh_kota": "Anak-anak rami bakumpua di halaman, elok mandanga iniek bacerito asal nagari.",
            "pesisir": "Anak-anak bakumpua di halaman kampung mandanga iniek bakaba tambo masa lalu.",
        },
    },
    {
        "indo": "Sang ibu tersenyum terharu saat anaknya berhasil menyelesaikan pendidikan dengan nilai baik.",
        "names": [],
        "kato": "Kato Manurun", "mood": "ceria",
        "idioms": [{"word": "ilimu", "meaning": "Pengetahuan yang menjadi bekal kebaikan dan kemajuan nagari."}],
        "d": {
            "agam": "Mandehnyo tasanyum haru bana katiko anaknyo tamat baraja jo nilai rancak.",
            "tanah_datar": "Bundo tasanyum syukur tatkalo anak kanduangnyo manyalasaian ilimu jo prestasi mulia.",
            "limapuluh_kota": "Mande sanang haru bana, anaknyo lai tamat sakolah jo nilai nan elok.",
            "pesisir": "Mandehnyo tasanyum barair mato haru wakatu anaknyo sukses tamat baraja tinggi.",
        },
    },
    {
        "indo": "Setiap masalah keluarga dapat diselesaikan dengan kepala dingin, kejujuran, dan saling memaafkan.",
        "names": [],
        "kato": "Kato Malereang", "mood": "syahdu",
        "idioms": [{"word": "mufakaik", "meaning": "Kesepakatan bersama yang lahir lewat musyawarah adil."}],
        "d": {
            "agam": "Satiap masalah kaluarga dapek salasai jo kapalo dingin, jujur bana, jo saliang mamaafkan.",
            "tanah_datar": "Sagalo sangketo kaum dapek dirungkai jo mufakaik, amanah, sarato lapang dado.",
            "limapuluh_kota": "Tiok masalah kaluarga elok disalasaian jo sabar, jujur, jo saliang mamaafkan basamo.",
            "pesisir": "Satiap persoalan rumah dapek salasai jo kato tanang, jujur, jo saling mamaafkan.",
        },
    },
]

# 10 dilema cabang Kato Nan Ampek x 4 dialek berbeda nyata = 40 sampel
BRANCH_BANK = [
    {
        "prompt": "Seorang teman mengajakmu membantah nasihat ibu. Bagaimana sikapmu?",
        "mandaki": "Aku tetap menghormati ibu karena nasihatnya untuk kebaikanku.",
        "sumbang": "Sudahlah, tidak usah dengarkan perkataan orang tua itu!",
        "d": {
            "agam": (
                "Kawan maajak denai mambantah pasan mande. Baa sikap denai?",
                "Denai tatap hormat bana ka mande dek pasannyo untuak kabaiakan awak.",
                "Alah lah, indak usah danga kecek urang tuo tu!",
            ),
            "tanah_datar": (
                "Saurang dunsanak maajak ambo malawan pituah Bundo. Baa patuiknyo sikap ambo?",
                "Ambo tatap manjunjuang sambah kapado Bundo dek pituahnyo mambao barokah.",
                "Indak paralu awak patuahi kato urang tuo tu lai!",
            ),
            "limapuluh_kota": (
                "Kawan maajak awak mambantah pasan mande. Baa eloknyo sikap awak?",
                "Awak tatap hormat ka mande, ndak elok malawan urang tuo doh.",
                "Bialah, ndak usah didanga pasan urang tuo tu!",
            ),
            "pesisir": (
                "Kawan maajak ambo mambantah nasehaik mande. Baa caro ambo manjawek?",
                "Ambo tatap hormat kapado mande, doanyo labiah barharago dari sagalonyo.",
                "Indak paduli ambo, buek sajo apo nan awak suko!",
            ),
        },
    },
    {
        "prompt": "Ibu datang menyambutmu setelah lama merantau, sementara teman kayamu melihat. Apa jawabanmu?",
        "mandaki": "Mohon ampun Ibu, inilah anakmu yang sangat merindukanmu.",
        "sumbang": "Siapa perempuan tua ini? Aku tidak mengenalnya!",
        "d": {
            "agam": (
                "Mande datang manyambuik sasudah lamo marantau, kawan kayo maliek. Apo jawek denai?",
                "Ampun Mande, ikolah anak Mande nan taragak bana pulang.",
                "Siapo padusi tuo ko? Denai indak kanal inyo!",
            ),
            "tanah_datar": (
                "Bundo tibo manyambuik dari rantau di muko tamu mulia. Baa kato nan tapek?",
                "Sambah ampun Bundo, ambolah anak kanduang nan lamo marindukan Bundo.",
                "Bawa jauh urang tuo itu, ambo indak mangenalnyo!",
            ),
            "limapuluh_kota": (
                "Mande datang manyambuik di muko kawan kayo awak. Apo jawek nan elok?",
                "Ampun Mande, ko anak Mande nan lai rindu bana basuo.",
                "Siapo urang tuo ko? Ndak kenal awak doh!",
            ),
            "pesisir": (
                "Mande balari manyambuik di tapian pantai di muko kawan dagang. Baa sikap ambo?",
                "Ampun Mande, iko anak Mande nan baliak dari lauik rantau.",
                "Hei padusi tuo, jangan dakek! Ambo indak kanal angku!",
            ),
        },
    },
    {
        "prompt": "Dua warga berselisih batas sawah dan mulai emosi di balai adat. Bagaimana kamu menengahi?",
        "mandaki": "Mari kita duduk bersama bermusyawarah dengan kepala dingin.",
        "sumbang": "Kalian diam saja, ikuti mauku sekarang juga!",
        "d": {
            "agam": (
                "Duo warga salisiah bateh sawah di balai. Baa caro denai manangahi?",
                "Mari awak duduak samo-samo barundiang bana jo kapalo dingin.",
                "Diam kalian sadonyo, ikuik sajo mau denai kini ko!",
            ),
            "tanah_datar": (
                "Duo kaum basangketo bateh sawah di balai adaik. Baa kato mufakaiknyo?",
                "Eloklah kito duduak basamo balapang-lapang dalam musyawarah nagari.",
                "Tutuik muluik kalian, ikuik kaputusan ambo tanpa bantah!",
            ),
            "limapuluh_kota": (
                "Duo dunsanak batangka soal sawah di balai. Baa eloknyo manangahi?",
                "Mari awak duduak basamo bincang elok-elok biar samo sanang.",
                "Diamlah! Ndak usah banyak kecek, turuik sajo kecek awak!",
            ),
            "pesisir": (
                "Duo warga basalisiah kasa di balai nagari. Baa caro mananangkan?",
                "Mari kito duduak tanang bamufakaik supayo samo adia untuak sadonyo.",
                "Alah diam! Siapo kuek inyo nan manang di siko!",
            ),
        },
    },
    {
        "prompt": "Temanmu terjatuh saat berlatih silat di halaman surau. Apa yang kamu katakan?",
        "mandaki": "Bangunlah kawan, mari kita ulangi langkahnya bersama.",
        "sumbang": "Haha, lemah sekali! Kamu tidak cocok belajar silat!",
        "d": {
            "agam": (
                "Kawan tajatuah wakatu latihan silek di surau. Apo nan denai kecek?",
                "Bangunlah kawan, mari awak ulang langkahnyo samo-samo bana.",
                "Haha, lamah bana! Indak cocok kawan baraja silek!",
            ),
            "tanah_datar": (
                "Dunsanak talincua katiko malatih Silek di galanggang surau. Baa sapaannyo?",
                "Tagaklah dunsanak, ka bukik samo mandaki, mari kito ulang basamo.",
                "Lamah bana langkah tu, balik sajolah ka rumah!",
            ),
            "limapuluh_kota": (
                "Kawan jatuah wakatu baraja silek basamo. Baa kato awak?",
                "Ayo bangun kawan, elok-elok awak cuboi langkah tu lai.",
                "Haha jatuah juo! Ndak pandai awak baraja silek doh!",
            ),
            "pesisir": (
                "Kawan tajatuah di halaman surau wakatu latihan silek. Baa sikap ambo?",
                "Bangun kawan, ndak baa doh, mari kito ulangi pelan-pelan.",
                "Payah bana waang, langkah ringan sajo lah jatuah!",
            ),
        },
    },
    {
        "prompt": "Tamu dari jauh datang membawa salam ke Rumah Gadangmu. Bagaimana kamu menyambutnya?",
        "mandaki": "Selamat datang saudara, silakan naik ke Rumah Gadang kami.",
        "sumbang": "Tunggu di luar saja, di dalam sedang penuh orang.",
        "d": {
            "agam": (
                "Tamu jauh datang mambao salam ka Rumah Gadang. Baa caro manyambuiknyo?",
                "Salamaik datang dunsanak, silahan naiak ka Rumah Gadang kami ko.",
                "Tunggu di lua sajo, di dalam lah panuah bana urang.",
            ),
            "tanah_datar": (
                "Utusan jauh tibo mambao salam jo carano di halaman. Baa sambutannyo?",
                "Salamaik datang di nagari kami, silahan naiak ka ateh Rumah Gadang.",
                "Duduak di halaman sajolah, ruang tangah indak tasadio.",
            ),
            "limapuluh_kota": (
                "Tamu jauh datang basalam ka rumah awak. Baa eloknyo manyambuik?",
                "Salamaik datang dunsanak, lai elok tampeknyo, mari naiak basamo.",
                "Di lua sajolah tunggu, ndak muat di dalam doh.",
            ),
            "pesisir": (
                "Tamu jauh marapek mambao salam. Baa caro ambo manyambuik?",
                "Salamaik datang dunsanak, baa kaba? Silahan masuak ka Rumah Gadang.",
                "Indak usah masuak, bicaro di tangga lua sajo!",
            ),
        },
    },
    {
        "prompt": "Seseorang menertawakan logat bahasa daerah teman barumu. Bagaimana tanggapanmu?",
        "mandaki": "Setiap daerah punya dialek unik yang patut kita hargai.",
        "sumbang": "Memang aneh sekali logatmu, tidak jelas didengar!",
        "d": {
            "agam": (
                "Ado urang manggalakkan logat kawan baru denai. Baa jawek denai?",
                "Lain lubuak lain ikannyo, satiap daerah punyo logat rancak bana.",
                "Batua, aneh bana logat tu, indak jaleh didanga!",
            ),
            "tanah_datar": (
                "Saurang mamandang randah logat nagari lain. Baa nasehaik adaiknyo?",
                "Beda nagari beda adat jo bahasonyo, wajib kito hargai basamo.",
                "Logat itu memang kaku jo salah di talingo ambo!",
            ),
            "limapuluh_kota": (
                "Ado kawan galakkan logat dunsanak baru awak. Baa eloknyo jawek?",
                "Ndak baa kawan, tiok daerah punyo bahaso elok, mari awak haragai.",
                "Lucu bana logatnyo, ndak sama jo bahaso awak doh!",
            ),
            "pesisir": (
                "Saurang managak gelak logat teman baru dari darek. Baa sikap ambo?",
                "Jangan digalakkan kawan, beda logat justru mamparkayo budaya Minang.",
                "Aneh bana bahasomu, ganti sajolah logat tu!",
            ),
        },
    },
    {
        "prompt": "Seorang pembeli meminta perajin merusak motif adat songket agar lebih murah. Apa jawabanmu?",
        "mandaki": "Maaf tuan, setiap motif adat punya filosofi yang harus dijaga.",
        "sumbang": "Kalau tidak paham seni, pergi saja dari sini!",
        "d": {
            "agam": (
                "Pambali mamintak motif songket diubah asalan biar murah. Baa jawek denai?",
                "Maaf tuan, satiap motif ko punyo filosofi nan wajib dijago bana.",
                "Kok indak paham seni, pai jauh sajo dari siko!",
            ),
            "tanah_datar": (
                "Padagang mamintak motif pusako Pucuak Rabuang diganti murah. Baa jawabannyo?",
                "Mohon maaf tuan, pakem motif adaik iko warisan luhua nan indak barubah.",
                "Indak usah balanjo di nagari kami kalau indak mangarati!",
            ),
            "limapuluh_kota": (
                "Pambali nak motif adat songket diganti biar murah. Baa jawek nan elok?",
                "Maaf tuan, ndak dapek diubah doh, tiok motif ado makna eloknyo.",
                "Kalau indak tau harago seni, ndak usah singgah di siko!",
            ),
            "pesisir": (
                "Pembeli mamintak songket diubah asal jadi biar murah. Baa caro manolak santun?",
                "Maaf tuan, motif adaik songket iko pusako, indak bisa diubah pakemnyo.",
                "Kalau cuma mancari murah, pai ka tampek lain sajolah!",
            ),
        },
    },
    {
        "prompt": "Musim kemarau datang dan tetangga kekurangan beras. Apa usulmu kepada Mamak?",
        "mandaki": "Mamak, mari kita buka Rangkiang untuk menolong saudara yang kesulitan.",
        "sumbang": "Jangan bagikan padi kita, biarkan saja mereka mencari sendiri!",
        "d": {
            "agam": (
                "Musim paneh lamo bana, tatangga kurang bareh. Baa usul denai ka Mamak?",
                "Mak, elok awak bukak Rangkiang untuak manolong dunsanak nan susah.",
                "Jan dibagi padi awak, biakan sajo mareka mancari surang!",
            ),
            "tanah_datar": (
                "Kamarau panjang manimpo nagari, kaum sabalah kakurangan pangan. Baa usulnyo?",
                "Sambah Mak, eloklah Rangkiang pusako dibuka demi kaba buruak bahambauan.",
                "Simpan sajo padi kaum kito, urang lain indak urusan kito!",
            ),
            "limapuluh_kota": (
                "Paneh panjang, tatangga awak ndak lai punyo bareh. Baa kato awak ka Mamak?",
                "Mak, mari awak bukak Rangkiang basamo untuak manolong dunsanak.",
                "Ndak usah diagiah Mak, itu kan hasil panen awak surang!",
            ),
            "pesisir": (
                "Musim paneh datang dan warga sabalah kakurangan beras. Baa saran ambo?",
                "Ampun Mak, elok kita bagi saketek padi dari Rangkiang untuak manolong.",
                "Tutuik sajo Rangkiang tu, jangan bagikan ka siapo pun!",
            ),
        },
    },
    {
        "prompt": "Kamu melakukan kesalahan kecil yang membuat guru kecewa. Bagaimana sikapmu?",
        "mandaki": "Mohon maaf guru, saya menyesal dan berjanji memperbaikinya.",
        "sumbang": "Itu bukan salahku, kenapa guru marah kepadaku?",
        "d": {
            "agam": (
                "Denai babuek salah ketek sampai guru sadiah. Baa sikap denai?",
                "Ampun guru, denai manyasa bana jo bajanji mampabaikinyo.",
                "Itu bukan salah denai, manga guru bangih ka denai?",
            ),
            "tanah_datar": (
                "Ambo khilaf sahinggo Angku Guru kurang sanang hati. Baa ucapannyo?",
                "Sambah maaf Angku Guru, ambo mangakui salah jo barjanji maluruihkannyo.",
                "Ambo indak maraso salah, janganlah guru manyalahkan ambo!",
            ),
            "limapuluh_kota": (
                "Awak babuek salah ketek nan buek guru kecewa. Baa eloknyo jawek?",
                "Maaf bana guru, awak manyasa, ndak ka diulang lai doh.",
                "Bukan awak nan salah, manga guru bangih ka awak?",
            ),
            "pesisir": (
                "Ambo babuek salah di kelas sampai guru kecewa. Baa caro ambo manjawek?",
                "Maafkan ambo guru, ambo mangakui khilaf jo siap memperbaikinyo.",
                "Jan salahkan ambo taruih, urang lain juo babuek salah!",
            ),
        },
    },
    {
        "prompt": "Adikmu merasa malu berbicara bahasa daerah di depan teman-temannya. Bagaimana kamu menyemangatinya?",
        "mandaki": "Jangan malu adik, bahasa daerah adalah jati diri yang membanggakan.",
        "sumbang": "Memang memalukan sekali, pakai bahasa lain saja!",
        "d": {
            "agam": (
                "Adiak malu bana mangecek bahaso kampuang di muko kawannyo. Baa caro manyamangati?",
                "Jan malu adiak, bahaso daerah adolah jati diri awak nan rancak bana.",
                "Batua memalukan bana, pakai bahaso lain sajo lah!",
            ),
            "tanah_datar": (
                "Adiak maraso rendah diri bakato Baso Minang di hadapan kawannyo. Baa pituahnyo?",
                "Jangan malu adiak, bahaso nagari adolah marwah jo pusako luhua kito.",
                "Tinggalkan sajolah bahaso lamo itu, kuno didanga!",
            ),
            "limapuluh_kota": (
                "Adiak malu bakato bahaso daerah basamo kawan. Baa kato samangaik awak?",
                "Ndak usah malu adiak, bahaso awak elok bana, bukti cinta kampuang.",
                "Iyolah kuno nampaknyo, ndak usah dipakai di muko kawan!",
            ),
            "pesisir": (
                "Adiak malu mangecek Baso Minang di dapan kawan sakolahnyo. Baa caro ambo?",
                "Jangan malu adiak, Baso Minang iko kebanggaan kito di mana pun barado.",
                "Diam sajolah adiak kalau malu mangecek bahaso kampung!",
            ),
        },
    },
]


def build_and_validate():
    with open(KB_PATH, "r", encoding="utf-8") as f:
        kb = json.load(f)

    dialects = kb["dialects"]
    dialect_keys = ["agam", "tanah_datar", "limapuluh_kota", "pesisir"]
    records = []

    # 1. Task: bakaba_translate_scene
    for idx, sc in enumerate(SCENE_BANK, start=1):
        seen_outputs = set()
        for dk in dialect_keys:
            d_info = dialects[dk]
            minang_txt = sc["d"][dk].strip()
            seen_outputs.add(minang_txt)

            # Validasi nama tokoh tetap utuh
            for name in sc.get("names", []):
                assert name.lower() in minang_txt.lower(), (
                    f"[Scene #{idx} {dk}] Nama tokoh '{name}' hilang di output: {minang_txt}"
                )

            sim = difflib.SequenceMatcher(None, sc["indo"].lower(), minang_txt.lower()).ratio()
            assert sim <= 0.85, (
                f"[Scene #{idx} {dk}] Kemiripan terlalu tinggi ({sim:.2f}) dengan Indo: {minang_txt}"
            )

            gloss = extract_relevant_glossary(sc["indo"], dk, kb, limit=12)
            usr = build_scene_user_prompt(
                narration_indo=sc["indo"],
                dialect_key=dk,
                d_info=d_info,
                kato_type=sc["kato"],
                mood=sc["mood"],
                glossary_str=gloss,
                must_keep_names=sc.get("names", []),
            )
            ast_obj = {
                "narration_minang": minang_txt,
                "kato_type": sc["kato"],
                "idioms": sc["idioms"],
            }
            records.append({
                "task": "bakaba_translate_scene",
                "dialect": dk,
                "messages": [
                    {"role": "system", "content": STYLIZER_SYS},
                    {"role": "user", "content": usr},
                    {"role": "assistant", "content": json.dumps(ast_obj, ensure_ascii=False)},
                ],
            })

        assert len(seen_outputs) == 4, (
            f"[Scene #{idx}] Dialek tidak 4/4 unik ({len(seen_outputs)}): {sc['indo']}"
        )

    # 2. Task: bakaba_branch_stylize
    for idx, br in enumerate(BRANCH_BANK, start=1):
        seen_outputs = set()
        combined_indo = f"{br['prompt']} {br['mandaki']} {br['sumbang']}"
        for dk in dialect_keys:
            d_info = dialects[dk]
            p_min, m_min, s_min = (x.strip() for x in br["d"][dk])
            seen_outputs.add((p_min, m_min, s_min))
            gloss = extract_relevant_glossary(combined_indo, dk, kb, limit=12)
            usr = build_branch_user_prompt(
                prompt_indo=br["prompt"],
                mandaki_indo=br["mandaki"],
                sumbang_indo=br["sumbang"],
                dialect_key=dk,
                d_info=d_info,
                glossary_str=gloss,
            )
            ast_obj = {
                "prompt_minang": p_min,
                "mandaki_minang": m_min,
                "sumbang_minang": s_min,
            }
            records.append({
                "task": "bakaba_branch_stylize",
                "dialect": dk,
                "messages": [
                    {"role": "system", "content": BRANCH_STYLIZER_SYS},
                    {"role": "user", "content": usr},
                    {"role": "assistant", "content": json.dumps(ast_obj, ensure_ascii=False)},
                ],
            })

        assert len(seen_outputs) == 4, (
            f"[Branch #{idx}] Dialek tidak 4/4 unik ({len(seen_outputs)}): {br['prompt']}"
        )

    # Validasi akhir semua baris JSONL
    for i, rec in enumerate(records, start=1):
        parsed = json.loads(rec["messages"][2]["content"])
        if rec["task"] == "bakaba_translate_scene":
            assert set(parsed.keys()) == {"narration_minang", "kato_type", "idioms"}, f"Row {i} bad keys"
            assert len(parsed["narration_minang"]) >= 25, f"Row {i} too short"
        else:
            assert set(parsed.keys()) == {"prompt_minang", "mandaki_minang", "sumbang_minang"}, f"Row {i} bad keys"

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        for rec in records:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    print(f"Dataset tersimpan: {OUT_PATH}")
    print(f"Total baris            : {len(records)}")
    print(f"bakaba_translate_scene : {len(SCENE_BANK) * 4} ({len(SCENE_BANK)} skenario x 4 dialek)")
    print(f"bakaba_branch_stylize  : {len(BRANCH_BANK) * 4} ({len(BRANCH_BANK)} dilema x 4 dialek)")
    print("Validasi selesai: JSON valid, 4/4 dialek unik, nama tokoh terjaga.")


if __name__ == "__main__":
    build_and_validate()
