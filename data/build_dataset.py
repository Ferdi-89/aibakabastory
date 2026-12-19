"""
Generator Dataset Fine-Tuning Bakaba + Kato Nan Ampek (QLoRA Unsloth)
Menghasilkan data/dataset_bakaba.jsonl berbasis data/minang_kb.json
dengan format JSON terstruktur untuk Story Engine KabaAI.
"""

import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
KB_PATH = BASE_DIR / "minang_kb.json"
OUT_PATH = BASE_DIR / "dataset_bakaba.jsonl"

SYSTEM_PROMPT = (
    "Anda adalah Tukang Kaba (pendongeng tradisi lisan Bakaba Minangkabau) sekaligus penjaga "
    "autentisitas budaya Minangkabau. Tugas Anda mengubah cerita mentah menjadi naskah dongeng "
    "visual interaktif dalam format JSON STRICT sesuai dialek Luhak Nan Tigo, tata krama "
    "Kato Nan Ampek (Mandaki, Manurun, Mandata, Malereang), serta menyisipkan petatah-petitih "
    "dan aset budaya Minangkabau asli tanpa halusinasi budaya."
)

# 20 skenario inti dongeng/literasi Minangkabau yang kaya variasi tema, tokoh, dan nilai adat
BASE_STORIES = [
    {
        "topic": "Kisah pemuda dari kampung yang berpamitan merantau kepada ibunya di Rumah Gadang.",
        "title_tpl": "Pasan Bundo di Bawah Atok Gonjong ({dialect_short})",
        "pp_id": "pp_03",
        "kato": "Kato Mandaki",
        "assets": ["rumah_gadang", "baju_kurung_basiba", "tikuluak_tanduak"],
        "scenes": [
            {
                "mood": "syahdu",
                "kato_type": "Kato Manurun",
                "minang": "Di bawah atok gonjong nan manjulang tinggi, Bundo Kanduang mamandang anak bujangnyo nan ka malangkah marantau. 'Nak kanduang sibiran tulang, dima bumi dipijak, di sinan langik dijunjuang.'",
                "indo": "Di bawah atap gonjong yang menjulang tinggi, Bundo Kanduang memandang anak bujangnya yang hendak melangkah merantau. 'Anakku belahan jiwa, di mana bumi dipijak, di situ langit dijunjung.'",
                "visual_en": "Minangkabau mother in maroon Baju Kurung Basiba and Tikuluak Tanduak standing on the carved wooden veranda of a Rumah Gadang with curved gonjong roof, lovingly advising her young son holding a woven travel bundle at sunrise",
                "asset_ids": ["rumah_gadang", "baju_kurung_basiba"],
                "idioms": [
                    {"word": "marantau", "meaning": "Tradisi pergi keluar kampung untuk menuntut ilmu dan kemandirian."},
                    {"word": "Bundo Kanduang", "meaning": "Sosok ibu bijaksana pemegang marwah dan pusaka kaum."}
                ]
            },
            {
                "mood": "syahdu",
                "kato_type": "Kato Mandaki",
                "minang": "Si Buyuang manunduak panuah hormat di hadapan Bundo. 'Ampun Bundo, pasan Bundo ka denai pacik taguah dalam dado; indak ka denai lupokan kampuang jo adaik pusako.'",
                "indo": "Si Buyung menunduk penuh hormat di hadapan Bundo. 'Mohon izin Bundo, pesan Bundo akan saya pegang teguh di dalam dada; tak akan saya lupakan kampung dan adat pusaka.'",
                "visual_en": "Respectful young Minangkabau man bowing gently before his mother near the intricately carved Pucuak Rabuang wooden staircase of a Rumah Gadang, misty hills and Rangkiang rice granary visible in the courtyard",
                "asset_ids": ["pucuak_rabuang", "rangkiang"],
                "idioms": [
                    {"word": "pusako", "meaning": "Warisan nilai adat, martabat, dan harta kaum yang dijaga turun-temurun."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Di tangah jalan ka rantau, kawan lamo maajak Buyuang malupokan pasan Bundo. Baa caro Buyuang manjawek?",
            "prompt_indonesia": "Di tengah perjalanan merantau, teman lama mengajak Buyung melupakan pesan Bundo. Bagaimana Buyung menjawab?",
            "mandaki_label": "Kato Mandata (Tegas & Santun)",
            "mandaki_minang": "Kawan, satinggi-tinggi tabang bangau baliaknyo ka kubangan juo. Pasan Bundo adolah padoman awak.",
            "mandaki_indo": "Kawan, setinggi-tinggi terbang bangau kembalinya ke kubangan juga. Pesan Bundo adalah pedoman kita.",
            "sumbang_label": "Kato Sumbang (Angkuh)",
            "sumbang_minang": "Alah lah, pasan urang tuo tu kuno! Awak lah gadang, bebas buek apo sajo.",
            "sumbang_indo": "Sudahlah, pesan orang tua itu kuno! Kita sudah dewasa, bebas berbuat apa saja."
        }
    },
    {
        "topic": "Kisah Malin Kundang yang berangkat berlayar dari pelabuhan pesisir dan diuji saat sukses pulang ke kampung.",
        "title_tpl": "Kaba Malin jo Sumpah di Tapian ({dialect_short})",
        "pp_id": "pp_05",
        "kato": "Kato Mandaki",
        "assets": ["kapal_rantau", "baju_kurung_basiba"],
        "scenes": [
            {
                "mood": "tegang",
                "kato_type": "Kato Manurun",
                "minang": "Ombak lauik badabua di tapi pantai katiko kapa gadang mulai balabuah. Mande Rubayah balari manuju dermaga, mambao rindu nan lah batahun-tahun tasimpan di dalam hati.",
                "indo": "Ombak laut berdebur di tepi pantai ketika kapal besar mulai berlabuh. Mande Rubayah berlari menuju dermaga, membawa rindu yang bertahun-tahun tersimpan di dalam hati.",
                "visual_en": "Classic wooden Nusantara merchant ship anchored at a dramatic golden-hour West Sumatra harbor, elderly Minangkabau mother in modest worn Baju Kurung Basiba running eagerly along the wooden pier",
                "asset_ids": ["kapal_rantau", "baju_kurung_basiba"],
                "idioms": [
                    {"word": "Mande", "meaning": "Panggilan sayang dan hormat untuk ibu di ranah Minang."}
                ]
            },
            {
                "mood": "tegang",
                "kato_type": "Kato Mandaki",
                "minang": "Di ateh kapa nan mewah, Malin badiri jo pakaian songket baameh. Hatinya diuji antaro mangakui Mande nan barusaho datang atau manyuruakkan asal usulnyo dek raso malu.",
                "indo": "Di atas kapal yang mewah, Malin berdiri dengan busana songket berbenang emas. Hatinya diuji antara mengakui ibu yang bersusah payah datang atau menyembunyikan asal-usulnya karena rasa malu.",
                "visual_en": "Wealthy young Minangkabau merchant dressed in crimson gold Songket standing on the wooden deck of a sailing ship, looking conflicted toward his humble mother below under brooding twilight clouds",
                "asset_ids": ["songket_pandai_sikek", "kapal_rantau"],
                "idioms": [
                    {"word": "nan baiak budi", "meaning": "Budi pekerti mulia yang nilainya lebih tinggi dari segala harta."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Mande Rubayah maimbau namo Malin sambil manangih. Baa sikap Malin?",
            "prompt_indonesia": "Mande Rubayah memanggil nama Malin sambil menangis. Bagaimana sikap Malin?",
            "mandaki_label": "Kato Mandaki (Berbakti & Sujud)",
            "mandaki_minang": "Ampun Mande! Iko anak Mande nan lamo marantau, nan baiak budi labiah harago dari ameh.",
            "mandaki_indo": "Ampun Ibu! Ini anak Ibu yang lama merantau, budi baik jauh lebih berharga dari emas.",
            "sumbang_label": "Kato Sumbang (Durhaka)",
            "sumbang_minang": "Siapo angku padusi tuo ko? Indak mungkin Mande denai bak cando iko!",
            "sumbang_indo": "Siapa perempuan tua ini? Tidak mungkin ibuku berpenampilan seperti ini!"
        }
    },
    {
        "topic": "Pemuda-pemuda nagari belajar mengaji dan berlatih Silek di Surau pada malam purnama.",
        "title_tpl": "Cahayo Ilmu di Surau Nagari ({dialect_short})",
        "pp_id": "pp_01",
        "kato": "Kato Mandata",
        "assets": ["surau", "silek_minang", "saluang"],
        "scenes": [
            {
                "mood": "syahdu",
                "kato_type": "Kato Manurun",
                "minang": "Sanjo lah tibo, lampu minyak di surau mulai banyalo tarang. Angku Guru mamulai pangajian jo pituah lamo: 'Alam takambang jadi guru, jan baranti manuntuik ilimu.'",
                "indo": "Senja telah tiba, lampu minyak di surau mulai menyala terang. Angku Guru memulai pengajian dengan petuah lama: 'Alam terkembang menjadi guru, jangan berhenti menuntut ilmu.'",
                "visual_en": "Serene traditional Minangkabau wooden Surau prayer hall on stilts with tiered roof beside a glowing fish pond at dusk, warm lantern light illuminating young students sitting respectfully",
                "asset_ids": ["surau"],
                "idioms": [
                    {"word": "surau", "meaning": "Pusat pendidikan agama, adat, dan karakter anak laki-laki Minangkabau."},
                    {"word": "Alam takambang jadi guru", "meaning": "Belajar kebijaksanaan dari seluruh fenomena alam semesta."}
                ]
            },
            {
                "mood": "tegang",
                "kato_type": "Kato Mandata",
                "minang": "Salasai mangaji, di halaman galanggang nan ditarangi bulan purnamo, para bujang baraja langkah Silek. Lahia silek mancari kawan, batin silek mancari Tuhan.",
                "indo": "Selesai mengaji, di halaman gelanggang yang diterangi bulan purnama, para pemuda belajar langkah Silek. Lahir silat mencari kawan, batin silat mencari Tuhan.",
                "visual_en": "Two young Minangkabau martial artists wearing loose black Galembong Silek attire practicing graceful balanced stances in a moonlit courtyard beside a wooden Surau and bamboo trees",
                "asset_ids": ["silek_minang", "surau"],
                "idioms": [
                    {"word": "Silek", "meaning": "Seni bela diri tradisional Minangkabau untuk menjaga diri dan ketenangan batin."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Salah saurang kawan takalok dan jatuah wakatu latihan silek. Baa caro awak manyapo kawan tu?",
            "prompt_indonesia": "Salah seorang teman terpeleset dan jatuh saat latihan silek. Bagaimana cara kita menyapanya?",
            "mandaki_label": "Kato Mandata (Menyemangati)",
            "mandaki_minang": "Bangunlah kawan, ka bukik samo mandaki, ka lurah samo manurun. Mari awak ulang langkahnyo basamo.",
            "mandaki_indo": "Bangunlah kawan, ke bukit sama mendaki, ke lurah sama menurun. Mari kita ulangi langkahnya bersama.",
            "sumbang_label": "Kato Sumbang (Mengejek)",
            "sumbang_minang": "Haha, langkah sarupo itu sajo lah jatuah! Indak cocok waang baraja silek!",
            "sumbang_indo": "Haha, langkah seperti itu saja sudah jatuh! Tidak cocok kamu belajar silek!"
        }
    },
    {
        "topic": "Musyawarah adat di Rumah Gadang bersama Datuak Penghulu untuk menyelesaikan sengketa batas sawah nagari.",
        "title_tpl": "Bulek Kato dek Mufakaik di Balai Adat ({dialect_short})",
        "pp_id": "pp_19",
        "kato": "Kato Malereang",
        "assets": ["rumah_gadang", "saluak_deta", "carano"],
        "scenes": [
            {
                "mood": "syahdu",
                "kato_type": "Kato Malereang",
                "minang": "Di ruang tangah Rumah Gadang nan baukia Kaluak Paku, carano siriah langkok disorongkan ka tangah majelis. Datuak mamakai Saluak nan rapi, mambukak rundiangan jo kato nan haluih.",
                "indo": "Di ruang tengah Rumah Gadang yang berukir Kaluak Paku, carano sirih lengkap disodorkan ke tengah majelis. Datuak mengenakan Saluak yang rapi, membuka perundingan dengan kata yang halus.",
                "visual_en": "Interior of a grand Minangkabau Rumah Gadang with gilded Kaluak Paku wood carvings, elder Datuak wearing pleated Saluak headdress offering a gleaming brass Carano bowl with betel leaves during council",
                "asset_ids": ["saluak_deta", "carano", "kaluak_paku"],
                "idioms": [
                    {"word": "carano", "meaning": "Wadah sirih adat pembuka musyawarah lambang penghormatan tertinggi."},
                    {"word": "Saluak", "meaning": "Destar berlipat milik Penghulu lambang luasnya ilmu dan kebijaksanaan."}
                ]
            },
            {
                "mood": "tegang",
                "kato_type": "Kato Malereang",
                "minang": "Dua pihak nan basalisiah mulai maninggikan suaro soal aliran bandar sawah. Datuak tasanyum bijaksano: 'Bulek aia dek pambuluah, bulek kato dek mufakaik. Duduak basamo balapang-lapang.'",
                "indo": "Dua pihak yang berselisih mulai meninggikan suara soal aliran irigasi sawah. Datuak tersenyum bijaksana: 'Bulat air karena pembuluh, bulat kata karena mufakat. Duduk bersama menjadi lapang.'",
                "visual_en": "Minangkabau village elders sitting cross-legged in a circle on woven mats inside a warm wooden Rumah Gadang hall discussing calmly with hand gestures, sunlight streaming through carved windows",
                "asset_ids": ["rumah_gadang", "saluak_deta"],
                "idioms": [
                    {"word": "mufakaik", "meaning": "Kesepakatan bersama yang dicapai lewat musyawarah adil tanpa paksaan."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Ipar dari pihak sabalah masih raso kurang puas jo pembagian aia. Baa caro manyampaikan usulan pakai Kato Malereang?",
            "prompt_indonesia": "Ipar dari pihak sebelah masih merasa kurang puas dengan pembagian air. Bagaimana menyampaikan usulan dengan Kato Malereang?",
            "mandaki_label": "Kato Malereang (Kiasan Halus)",
            "mandaki_minang": "Kok aia hulu janiah, tantu ka muaro elok juo. Eloklah awak bagi giliran supayo sawah samo subua.",
            "mandaki_indo": "Jika air di hulu jernih, tentu ke muara baik pula. Baiknya kita atur giliran agar semua sawah sama subur.",
            "sumbang_label": "Kato Sumbang (Memaksa)",
            "sumbang_minang": "Pokoknyo sawah kami dulu nan dapek aia, nan lain tunggu sajo kalau ado siso!",
            "sumbang_indo": "Pokoknya sawah kami dulu yang dapat air, yang lain tunggu saja kalau ada sisa!"
        }
    },
    {
        "topic": "Perayaan Baralek (pesta adat) di nagari dengan arakan Marawa, denting Talempong, dan pengantin bersuntiang emas.",
        "title_tpl": "Gema Talempong jo Cahayo Suntiang ({dialect_short})",
        "pp_id": "pp_04",
        "kato": "Kato Manurun",
        "assets": ["suntiang", "talempong", "marawa"],
        "scenes": [
            {
                "mood": "ceria",
                "kato_type": "Kato Mandata",
                "minang": "Bendera Marawa hitam-merah-kuniang bakibar gagah di sapanjang jalan nagari. Bunyi Talempong Pacik bapantun rami, manyambuik arakan baralek nan panuah kabahagiaan.",
                "indo": "Bendera Marawa hitam-merah-kuning berkibar gagah di sepanjang jalan nagari. Bunyi Talempong Pacik bersahutan meriah, menyambut arakan pesta adat yang penuh kebahagiaan.",
                "visual_en": "Festive Minangkabau village celebration with tall black-red-yellow Marawa tricolor flags fluttering along a green lane, musicians playing gleaming bronze Talempong kettle-gongs in joyful procession",
                "asset_ids": ["marawa", "talempong"],
                "idioms": [
                    {"word": "Marawa", "meaning": "Bendera tiga warna lambang tiga Luhak di Minangkabau."},
                    {"word": "baralek", "meaning": "Pesta adat pernikahan atau pengangkatan penghulu yang melibatkan seluruh kaum."}
                ]
            },
            {
                "mood": "ceria",
                "kato_type": "Kato Manurun",
                "minang": "Di palaminan baukia ameh, Anak Daro mamakai Suntiang Gadang nan bakilau. Bundo mambisiakkan pituah: 'Bareknyo suntiang di kapalo adolah lambang gadangnyo tangguang jawab rumah tanggo.'",
                "indo": "Di pelaminan berukir emas, Anak Daro mengenakan Suntiang Gadang yang berkilau. Bundo membisikkan petuah: 'Beratnya suntiang di kepala adalah lambang besarnya tanggung jawab berumah tangga.'",
                "visual_en": "Radiant Minangkabau bride wearing an ornate towering golden filigree Suntiang crown and rich crimson gold Songket Pandai Sikek fabric seated gracefully on a traditional carved bridal dais",
                "asset_ids": ["suntiang", "songket_pandai_sikek"],
                "idioms": [
                    {"word": "Anak Daro", "meaning": "Sebutan untuk pengantin perempuan dalam adat Minangkabau."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Tamu dari nagari tetangga datang mambao carano jo salam. Baa caro tuan rumah manyambuik?",
            "prompt_indonesia": "Tamu dari nagari tetangga datang membawa carano dan salam. Bagaimana cara tuan rumah menyambut?",
            "mandaki_label": "Kato Mandaki (Hormat & Ramah)",
            "mandaki_minang": "Salamaik datang dunsanak, kaba baiak baimbauan; silahan naiak ka Rumah Gadang mancicipi siriah jo hidangan.",
            "mandaki_indo": "Selamat datang saudara, kabar baik saling mengundang; silakan naik ke Rumah Gadang mencicipi sirih dan hidangan.",
            "sumbang_label": "Kato Sumbang (Acuh)",
            "sumbang_minang": "Duduak sajolah di lua, di dalam lah panuah urang.",
            "sumbang_indo": "Duduk sajalah di luar, di dalam sudah penuh orang."
        }
    },
    {
        "topic": "Kisah gadis penenun Songket Pandai Sikek yang sabar menjaga warisan motif Pucuak Rabuang di era modern.",
        "title_tpl": "Banang Ameh Pucuak Rabuang ({dialect_short})",
        "pp_id": "pp_14",
        "kato": "Kato Mandaki",
        "assets": ["songket_pandai_sikek", "pucuak_rabuang", "baju_kurung_basiba"],
        "scenes": [
            {
                "mood": "syahdu",
                "kato_type": "Kato Manurun",
                "minang": "Di bawah linduangan gunuang nan babalut kabuik pagi, si Upik tekun mananun banang ameh di alat tanun kayu. Niniak mangajakan motif Pucuak Rabuang nan sarat makna kahidupan.",
                "indo": "Di bawah naungan gunung yang berbalut kabut pagi, si Upik tekun menenun benang emas di alat tenun kayu. Nenek mengajarkan motif Pucuak Rabuang yang sarat makna kehidupan.",
                "visual_en": "Young Minangkabau woman wearing Baju Kurung Basiba carefully weaving shimmering crimson and gold Songket Pandai Sikek fabric with triangular Pucuak Rabuang patterns on a traditional wooden loom",
                "asset_ids": ["songket_pandai_sikek", "baju_kurung_basiba", "pucuak_rabuang"],
                "idioms": [
                    {"word": "Pucuak Rabuang", "meaning": "Motif tunas bambu yang melambangkan manusia berguna sepanjang hayat."}
                ]
            },
            {
                "mood": "syahdu",
                "kato_type": "Kato Mandaki",
                "minang": "Walau zaman barubah capek, Upik batekuk hati mamadukan inovasi digital jo keaslian tenun. 'Sakali aia gadang sakali tapian barubah, namun marwah adaik indak buliah hilang.'",
                "indo": "Walau zaman berubah cepat, Upik bertekad memadukan inovasi digital dengan keaslian tenun. 'Sekali air besar sekali tepian berubah, namun marwah adat tidak boleh hilang.'",
                "visual_en": "Close-up cinematic scene of traditional red-gold carved Minangkabau wooden house veranda where golden woven Songket cloth hangs beautifully catching warm morning sunbeams over misty highland hills",
                "asset_ids": ["songket_pandai_sikek", "rumah_gadang"],
                "idioms": [
                    {"word": "marwah", "meaning": "Kehormatan dan harga diri budaya yang harus dijaga."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Saurang padagang manawarkan mambali songket tapi mamintak motif adatnyo diganti asal-asalan biar murah. Baa jawaban Upik?",
            "prompt_indonesia": "Seorang pedagang menawarkan membeli songket tetapi meminta motif adatnya diganti asal-asalan agar murah. Bagaimana jawaban Upik?",
            "mandaki_label": "Kato Malereang (Halus tapi Berprinsip)",
            "mandaki_minang": "Maaf Tuan, luruih manahan tiliak; setiap banang ameh ko ado filosofinyo, indak dapek kami ubah pakemnyo.",
            "mandaki_indo": "Maaf Tuan, yang lurus tahan diuji; setiap benang emas ini punya filosofinya, tidak dapat kami ubah pakemnya.",
            "sumbang_label": "Kato Sumbang (Kasar)",
            "sumbang_minang": "Kalau indak mangarati seni, indak usah balanjo di siko!",
            "sumbang_indo": "Kalau tidak mengerti seni, tidak usah berbelanja di sini!"
        }
    },
    {
        "topic": "Kisah Mamak membimbing kemenakan merencanakan panen padi dan mengisi Rangkiang kampung untuk musim kemarau.",
        "title_tpl": "Rangkiang Pusako jo Pituah Mamak ({dialect_short})",
        "pp_id": "pp_07",
        "kato": "Kato Manurun",
        "assets": ["rangkiang", "saluak_deta", "rumah_gadang"],
        "scenes": [
            {
                "mood": "ceria",
                "kato_type": "Kato Manurun",
                "minang": "Padi manguniang di sawah batingkek nan rancak dipandang mato. Mamak badiri di halaman Rumah Gadang maaja kamanakan manyimpan hasil panen ka dalam Rangkiang Si Tinjau Lauik.",
                "indo": "Padi menguning di sawah bertingkat yang elok dipandang mata. Mamak berdiri di halaman Rumah Gadang mengajari kemenakan menyimpan hasil panen ke dalam Rangkiang Si Tinjau Lauik.",
                "visual_en": "Golden terraced rice fields framing a Minangkabau courtyard with a traditional stilt wooden Rangkiang rice granary with curved gonjong roof, elder Mamak in Saluak guiding his young nephew",
                "asset_ids": ["rangkiang", "saluak_deta"],
                "idioms": [
                    {"word": "Mamak", "meaning": "Paman dari pihak ibu yang bertugas membimbing dan melindungi kemenakan."},
                    {"word": "Rangkiang", "meaning": "Lumbung padi adat lambang ketahanan pangan dan solidaritas kaum."}
                ]
            },
            {
                "mood": "syahdu",
                "kato_type": "Kato Mandaki",
                "minang": "Mamak bapasan: 'Anak dipangku kamanakan dibimbiang. Sabagian padi disisiahkan untuak kaum nan kasulitan, supayo indak ado dunsanak nan kalaparan di nagari.'",
                "indo": "Mamak berpesan: 'Anak dipangku kemenakan dibimbing. Sebagian padi disisihkan untuk kaum yang kesulitan, agar tidak ada saudara yang kelaparan di nagari.'",
                "visual_en": "Warm golden sunset over a Minangkabau Rumah Gadang and Rangkiang courtyard as villagers happily carry woven baskets of golden rice sheaves together in harmony",
                "asset_ids": ["rumah_gadang", "rangkiang"],
                "idioms": [
                    {"word": "kamanakan", "meaning": "Anak dari saudara perempuan yang menjadi tanggung jawab bimbingan seorang Mamak."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Musim kamarau datang labiah lamo dari biaso, ado tatangga nagari nan mamintak bantuan bareh. Baa usul kamanakan ka Mamak?",
            "prompt_indonesia": "Musim kemarau datang lebih lama dari biasa, ada tetangga nagari meminta bantuan beras. Bagaimana usul kemenakan kepada Mamak?",
            "mandaki_label": "Kato Mandaki (Penuh Empati)",
            "mandaki_minang": "Ampun Mak, kaba buruak bahambauan; eloklah awak bukak Rangkiang untuak manolong dunsanak nan kasulitan.",
            "mandaki_indo": "Mohon izin Mak, kabar duka datang menolong tanpa diundang; baiknya kita buka Rangkiang untuk menolong saudara yang kesulitan.",
            "sumbang_label": "Kato Sumbang (Kikir)",
            "sumbang_minang": "Jan dibagikan Mak! Itu kan hasil sawah awak surang, biakan sajo urang lain.",
            "sumbang_indo": "Jangan dibagikan Mak! Itu kan hasil sawah kita sendiri, biarkan saja orang lain."
        }
    },
    {
        "topic": "Malam rindu seorang perantau mendengar alunan Saluang yang menyayat hati dan memutuskan pulang membangun nagari.",
        "title_tpl": "Dendang Saluang Pangimbuik Rindu ({dialect_short})",
        "pp_id": "pp_09",
        "kato": "Kato Mandaki",
        "assets": ["saluang", "rumah_gadang", "pucuak_rabuang"],
        "scenes": [
            {
                "mood": "syahdu",
                "kato_type": "Kato Mandaki",
                "minang": "Di malam nan sunyi di tanah rantau, alunan Saluang bambu tadanga sayuik-sayuik dari suduik lapau. Hati si Rantau tagerak takana halaman Rumah Gadang jo sanyum Bundo di kampuang.",
                "indo": "Di malam yang sunyi di tanah rantau, alunan Saluang bambu terdengar sayup-sayup dari sudut kedai. Hati perantau tergerak teringat halaman Rumah Gadang dan senyum Bundo di kampung.",
                "visual_en": "Atmospheric moonlit veranda where a Minangkabau musician plays a long slender bamboo Saluang flute under warm oil-lamp glow while a young traveler listens wistfully",
                "asset_ids": ["saluang"],
                "idioms": [
                    {"word": "Saluang", "meaning": "Seruling bambu khas Minang dengan teknik napas bersambung yang melantunkan rasa rindu."},
                    {"word": "lapau", "meaning": "Kedai tradisional tempat warga bercengkerama dan bertukar kabar."}
                ]
            },
            {
                "mood": "ceria",
                "kato_type": "Kato Mandaki",
                "minang": "Satinggi-tinggi tabang bangau, baliaknyo ka kubangan juo. Keesokan harinyo, inyo pulang mambao ilimu teknologi untuak mambangun sakolah literasi budaya di nagarinyo.",
                "indo": "Setinggi-tinggi terbang bangau, kembalinya ke kubangan juga. Keesokan harinya, ia pulang membawa ilmu teknologi untuk membangun sekolah literasi budaya di nagarinya.",
                "visual_en": "Joyful homecoming at a sunlit Minangkabau Rumah Gadang adorned with Pucuak Rabuang wood carvings, young traveler greeting elders and village children with books under a bright mountain sky",
                "asset_ids": ["rumah_gadang", "pucuak_rabuang"],
                "idioms": [
                    {"word": "mambangun nagari", "meaning": "Mengabdikan hasil merantau untuk kemajuan kampung halaman."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Anak-anak kampuang ragu baraja bahaso Minang karano takuik dianggap kuno. Baa caro si Rantau mambari sumangaik?",
            "prompt_indonesia": "Anak-anak kampung ragu belajar bahasa Minang karena takut dianggap kuno. Bagaimana cara perantau memberi semangat?",
            "mandaki_label": "Kato Manurun (Menginspirasi)",
            "mandaki_minang": "Adiak-adiak, adaik jo bahaso adolah jati diri awak. Dengan teknologi, budaya Minang bisa mendunia!",
            "mandaki_indo": "Adik-adik, adat dan bahasa adalah jati diri kita. Dengan teknologi, budaya Minang bisa mendunia!",
            "sumbang_label": "Kato Sumbang (Memarahi)",
            "sumbang_minang": "Kalian ko pamaleh bana! Kalau indak mau baraja, indak usah datang ka siko!",
            "sumbang_indo": "Kalian ini pemalas sekali! Kalau tidak mau belajar, tidak usah datang ke sini!"
        }
    },
    {
        "topic": "Kisah kepahlawanan Cindua Mato yang bijaksana menjaga marwah Istano Pagaruyung dengan kearifan tutur kata.",
        "title_tpl": "Kebijaksanaan Cindua Mato di Istano ({dialect_short})",
        "pp_id": "pp_12",
        "kato": "Kato Mandaki",
        "assets": ["rumah_gadang", "saluak_deta", "marawa"],
        "scenes": [
            {
                "mood": "tegang",
                "kato_type": "Kato Mandaki",
                "minang": "Di bawah atok gonjong bertingkek Istano Basa, Cindua Mato maadok ka Bundo Kanduang jo panuah takzim. Sabuah tantangan gadang datang manguji kadamaian nagari.",
                "indo": "Di bawah atap gonjong bertingkat Istano Basa, Cindua Mato menghadap Bundo Kanduang dengan penuh takzim. Sebuah tantangan besar datang menguji kedamaian nagari.",
                "visual_en": "Grand royal Minangkabau palace Istano Basa Pagaruyung with towering multi-tiered spiked gonjong roofs and red-gold wood carvings, tricolor Marawa flags waving proudly in golden sunlight",
                "asset_ids": ["rumah_gadang", "marawa"],
                "idioms": [
                    {"word": "Istano Basa", "meaning": "Istana kebesaran adat Kerajaan Pagaruyung di Luhak Tanah Datar."}
                ]
            },
            {
                "mood": "syahdu",
                "kato_type": "Kato Mandaki",
                "minang": "Indak jo kakarasan, malainkan jo aka budi jo kato nan bijaksano Cindua Mato manjawek utusan. 'Gadang jan malendo, cadiak jan manjua; damai nagari labiah mulia dari kamenangan sanjato.'",
                "indo": "Bukan dengan kekerasan, melainkan dengan akal budi dan kata yang bijaksana Cindua Mato menjawab utusan. 'Besar jangan melindas, cerdik jangan menipu; damai nagari lebih mulia dari kemenangan senjata.'",
                "visual_en": "Noble young Minangkabau hero Cindua Mato wearing traditional dark velvet tunic and gold Songket sash speaking calmly before elders wearing pleated Saluak in a richly carved wooden hall",
                "asset_ids": ["saluak_deta", "songket_pandai_sikek"],
                "idioms": [
                    {"word": "cadiak pandai", "meaning": "Golongan cendekiawan dalam tatanan kepemimpinan Tungku Tigo Sajarangan."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Utusan lawan mamancing amarah jo kato-kato tajam. Baa caro Cindua Mato mananggapi?",
            "prompt_indonesia": "Utusan lawan memancing amarah dengan kata-kata tajam. Bagaimana cara Cindua Mato menanggapi?",
            "mandaki_label": "Kato Malereang (Diplomatis & Elegan)",
            "mandaki_minang": "Muluik manih kucindan murah; mari awak duduak babincang jo kapalo dingin demi kadamaian basamo.",
            "mandaki_indo": "Mulut manis budi halus; mari kita duduk berbincang dengan kepala dingin demi kedamaian bersama.",
            "sumbang_label": "Kato Sumbang (Emosional)",
            "sumbang_minang": "Jago muluik tuan! Mari awak selesaikan di galanggang sekarang juo!",
            "sumbang_indo": "Jaga mulut tuan! Mari kita selesaikan di gelanggang sekarang juga!"
        }
    },
    {
        "topic": "Kisah dua sahabat dari daerah berbeda di Sumatera Barat yang saling mengenal dialek dan keunikan adat masing-masing.",
        "title_tpl": "Lain Lubuak Lain Ikannyo ({dialect_short})",
        "pp_id": "pp_16",
        "kato": "Kato Mandata",
        "assets": ["rumah_gadang", "carano", "talempong"],
        "scenes": [
            {
                "mood": "ceria",
                "kato_type": "Kato Mandata",
                "minang": "Dua sahabat mudo, si Dodi dari pesisir jo si Rina dari luhak darek, basuo di pakan nagari. Awalnyo tadanga babeda logat jo kosakata, namun kaduonyo galak akrab penuh hormat.",
                "indo": "Dua sahabat muda, si Dodi dari pesisir dan si Rina dari luhak darat, bertemu di pasar nagari. Awalnya terdengar berbeda logat dan kosakata, namun keduanya tertawa akrab penuh hormat.",
                "visual_en": "Cheerful Minangkabau youths dressed in modest traditional daily attire chatting warmly at a vibrant sunlit highland market with Rumah Gadang roofs and volcanic mountains in the background",
                "asset_ids": ["rumah_gadang"],
                "idioms": [
                    {"word": "Luhak Darek", "meaning": "Wilayah inti adat Minangkabau (Tanah Datar, Agam, Limapuluh Kota)."},
                    {"word": "pakan", "meaning": "Pasar tradisional mingguan tempat warga nagari berdagang dan bersilaturahmi."}
                ]
            },
            {
                "mood": "ceria",
                "kato_type": "Kato Mandata",
                "minang": "Sambil mandanga bunyi Talempong di balai seni, mereka manyadari: 'Lain lubuak lain ikannyo, lain padang lain balalangnyo—babeda dialek justru mamparkayo budaya Minangkabau.'",
                "indo": "Sambil mendengar bunyi Talempong di balai seni, mereka menyadari: 'Lain lubuk lain ikannya, lain padang lain belalangnya—berbeda dialek justru memperkaya budaya Minangkabau.'",
                "visual_en": "Vibrant cultural pavilion in West Sumatra where bronze Talempong instruments gleam beside a brass Carano bowl while young friends admire traditional carvings together",
                "asset_ids": ["talempong", "carano"],
                "idioms": [
                    {"word": "badunsanak", "meaning": "Hidup bersaudara rukun dalam ikatan kekeluargaan Minangkabau."}
                ]
            }
        ],
        "branch": {
            "prompt_minang": "Ado kawan baru nan salah manyabuik kato dalam dialek daerah awak. Baa caro awak maraspon?",
            "prompt_indonesia": "Ada teman baru yang salah menyebut kata dalam dialek daerah kita. Bagaimana cara kita merespons?",
            "mandaki_label": "Kato Mandata (Ramah & Menghargai)",
            "mandaki_minang": "Indak baa kawan, lain lubuak lain ikannyo! Mari awak samo-samo baraja kosakata daerah masing-masing.",
            "mandaki_indo": "Tidak apa-apa kawan, lain lubuk lain ikannya! Mari kita sama-sama belajar kosakata daerah masing-masing.",
            "sumbang_label": "Kato Sumbang (Menertawakan)",
            "sumbang_minang": "Aneh bana logat waang tu, salah total bahaso Minangnyo!",
            "sumbang_indo": "Aneh sekali logatmu itu, salah total bahasa Minangnya!"
        }
    }
]


def build_dataset():
    with open(KB_PATH, "r", encoding="utf-8") as f:
        kb = json.load(f)

    dialects = kb["dialects"]
    pp_map = {p["id"]: p for p in kb["petatah_petitih"]}
    asset_map = {a["id"]: a for a in kb["cultural_assets"]}
    style_prefix = kb["visual_style_guardrail"]["global_style_prefix"]

    records = []

    # 1. Generate 40 Story Generation records (10 base stories x 4 Luhak/Rantau dialects)
    for story in BASE_STORIES:
        pp = pp_map[story["pp_id"]]
        for d_key, d_info in dialects.items():
            user_prompt = (
                f"Ubah cerita berikut menjadi naskah Bakaba interaktif (2 adegan pembuka + 1 cabang Kato Nan Ampek) "
                f"dalam format JSON valid.\n"
                f"Cerita: {story['topic']}\n"
                f"Dialek: {d_info['name']} ({d_key})\n"
                f"Petatah-Petitih Terverifikasi (RAG): \"{pp['text']}\" ({pp['meaning']})\n"
                f"Lanskap Wilayah: {d_info['landscape_visual_en']}"
            )

            scenes_out = []
            for idx, sc in enumerate(story["scenes"], start=1):
                guardrail_snippets = [
                    asset_map[aid]["visual_guardrail_en"]
                    for aid in sc["asset_ids"]
                    if aid in asset_map
                ]
                full_visual = (
                    f"{style_prefix} {sc['visual_en']}, set in {d_info['landscape_visual_en']}. "
                    f"Cultural anchors: {'; '.join(guardrail_snippets)}."
                )
                scenes_out.append({
                    "scene_id": idx,
                    "mood": sc["mood"],
                    "kato_type": sc["kato_type"],
                    "narration_minang": sc["minang"],
                    "narration_indonesia": sc["indo"],
                    "visual_prompt_en": full_visual,
                    "target_asset_ids": sc["asset_ids"],
                    "idioms": sc["idioms"]
                })

            b = story["branch"]
            output_obj = {
                "title": story["title_tpl"].format(dialect_short=d_info["short_label"]),
                "dialect": d_info["name"],
                "petatah_petitih_used": {
                    "text": pp["text"],
                    "meaning": pp["meaning"]
                },
                "scenes": scenes_out,
                "branch_choice": {
                    "prompt_minang": b["prompt_minang"],
                    "prompt_indonesia": b["prompt_indonesia"],
                    "options": [
                        {
                            "choice_id": "mandaki",
                            "label": b["mandaki_label"],
                            "text_minang": b["mandaki_minang"],
                            "text_indonesia": b["mandaki_indo"]
                        },
                        {
                            "choice_id": "sumbang",
                            "label": b["sumbang_label"],
                            "text_minang": b["sumbang_minang"],
                            "text_indonesia": b["sumbang_indo"]
                        }
                    ]
                }
            }

            records.append({
                "task": "generate_story",
                "dialect": d_key,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                    {"role": "assistant", "content": json.dumps(output_obj, ensure_ascii=False)}
                ]
            })

    # 2. Generate 80 Branch Continuation records (10 stories x 4 dialects x 2 choices: mandaki vs sumbang)
    for story in BASE_STORIES:
        pp = pp_map[story["pp_id"]]
        b = story["branch"]
        for d_key, d_info in dialects.items():
            # Choice A: Santun (Kato Nan Ampek sesuai adat)
            user_mandaki = (
                f"Lanjutkan kisah Bakaba \"{story['title_tpl'].format(dialect_short=d_info['short_label'])}\" "
                f"menjadi 2 adegan penutup (scene_id 3 dan 4) dalam JSON valid.\n"
                f"Dialek: {d_info['name']}\n"
                f"Pilihan User: {b['mandaki_label']} — \"{b['mandaki_minang']}\""
            )
            out_mandaki = {
                "moral_feedback": {
                    "status": "santun",
                    "kato_badge": b["mandaki_label"],
                    "explanation": (
                        f"Pilihan tepat! Anda mengamalkan tata krama Kato Nan Ampek dengan menjaga kesantunan "
                        f"lisan sesuai pepatah: \"{pp['text']}\"."
                    )
                },
                "scenes": [
                    {
                        "scene_id": 3,
                        "mood": "ceria",
                        "kato_type": "Kato Mandaki",
                        "narration_minang": (
                            f"Mandanga kato nan santun itu, suasana hati manjadi sajuak bak ambun pagi di "
                            f"{d_info['short_label']}. {b['mandaki_minang']} Sadonyo urang tasanyum bangga."
                        ),
                        "narration_indonesia": (
                            f"Mendengar kata yang santun itu, suasana hati menjadi sejuk bak embun pagi di "
                            f"{d_info['short_label']}. {b['mandaki_indo']} Semua orang tersenyum bangga."
                        ),
                        "visual_prompt_en": (
                            f"{style_prefix} Heartwarming reconciliation scene in {d_info['landscape_visual_en']}, "
                            f"Minangkabau elders and youth smiling harmoniously outside a Rumah Gadang with "
                            f"curved gonjong roof, warm golden sunbeams"
                        ),
                        "target_asset_ids": ["rumah_gadang", "baju_kurung_basiba"],
                        "idioms": [
                            {"word": "ambun pagi", "meaning": "Kiasan untuk ketenangan hati dan kesejukan tutur kata."}
                        ]
                    },
                    {
                        "scene_id": 4,
                        "mood": "ceria",
                        "kato_type": "Kato Manurun",
                        "narration_minang": (
                            f"Kisah pun barakhia jo barokah jo kadamaian. Ingek selalu pituah adaik: "
                            f"\"{pp['text']}\"—supayo kito salamaik di kampuang maupun di tanah rantau."
                        ),
                        "narration_indonesia": (
                            f"Kisah pun berakhir dengan keberkahan dan kedamaian. Ingat selalu petuah adat: "
                            f"\"{pp['text']}\"—agar kita selamat di kampung maupun di tanah rantau."
                        ),
                        "visual_prompt_en": (
                            f"{style_prefix} Panoramic celebratory sunset over {d_info['landscape_visual_en']} "
                            f"with majestic Minangkabau Rumah Gadang, Rangkiang, and tricolor Marawa flags "
                            f"glowing peacefully in amber light"
                        ),
                        "target_asset_ids": ["rumah_gadang", "marawa"],
                        "idioms": [
                            {"word": pp["text"], "meaning": pp["meaning"]}
                        ]
                    }
                ]
            }
            records.append({
                "task": "branch_continue",
                "dialect": d_key,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_mandaki},
                    {"role": "assistant", "content": json.dumps(out_mandaki, ensure_ascii=False)}
                ]
            })

            # Choice B: Sumbang Kato (Edukasi Sumbang Duo Baleh + Resolusi Bijak)
            user_sumbang = (
                f"Lanjutkan kisah Bakaba \"{story['title_tpl'].format(dialect_short=d_info['short_label'])}\" "
                f"menjadi 2 adegan penutup (scene_id 3 dan 4) dalam JSON valid.\n"
                f"Dialek: {d_info['name']}\n"
                f"Pilihan User: {b['sumbang_label']} — \"{b['sumbang_minang']}\""
            )
            out_sumbang = {
                "moral_feedback": {
                    "status": "sumbang",
                    "kato_badge": "Peringatan Sumbang Kato",
                    "explanation": (
                        "Hati-hati! Ungkapan tersebut termasuk Sumbang Kato dalam aturan Sumbang Duo Baleh "
                        "karena melukai perasaan lawan bicara. Dalam adat Minang, bajalan paliharo kaki, bakato paliharo lidah."
                    )
                },
                "scenes": [
                    {
                        "scene_id": 3,
                        "mood": "tegang",
                        "kato_type": "Kato Manurun",
                        "narration_minang": (
                            "Saketiko suasana manjadi haniang jo dingin. Kato nan kasa itu manyingguang hati; "
                            "Datuak managuah jo haluih: 'Nak, bajalan paliharo kaki, bakato paliharo lidah. "
                            "Jan sampai sumbang kato mamutuih silaturahmi.'"
                        ),
                        "narration_indonesia": (
                            "Seketika suasana menjadi hening dan dingin. Kata yang kasar itu menyinggung hati; "
                            "Datuak menegur dengan halus: 'Nak, berjalan pelihara kaki, berkata pelihara lidah. "
                            "Jangan sampai sumbang kata memutus silaturahmi.'"
                        ),
                        "visual_prompt_en": (
                            f"{style_prefix} Somber reflective dusk scene inside a carved Minangkabau Rumah Gadang, "
                            f"wise elder wearing pleated Saluak gently counseling a regretful young person under "
                            f"soft lantern light"
                        ),
                        "target_asset_ids": ["saluak_deta", "pucuak_rabuang"],
                        "idioms": [
                            {"word": "Sumbang Kato", "meaning": "Tutur kata yang tidak sopan atau melanggar etika Kato Nan Ampek."}
                        ]
                    },
                    {
                        "scene_id": 4,
                        "mood": "syahdu",
                        "kato_type": "Kato Mandaki",
                        "narration_minang": (
                            f"Menyadari khilafnyo, inyo manunduak mamintak maaf jo panuah raso sasa. "
                            f"Dari palajaran itulah inyo paham makna \"{pp['text']}\" sarato indahnya budi baso Minang."
                        ),
                        "narration_indonesia": (
                            f"Menyadari kekhilafannya, ia menunduk meminta maaf dengan penuh rasa sesal. "
                            f"Dari pelajaran itulah ia paham makna \"{pp['text']}\" serta indahnya budi bahasa Minang."
                        ),
                        "visual_prompt_en": (
                            f"{style_prefix} Emotional gentle forgiveness scene at dawn outside a Rumah Gadang in "
                            f"{d_info['landscape_visual_en']}, young Minangkabau person humbly bowing to ask "
                            f"forgiveness while warm sunlight breaks through morning mist"
                        ),
                        "target_asset_ids": ["rumah_gadang", "baju_kurung_basiba"],
                        "idioms": [
                            {"word": pp["text"], "meaning": pp["meaning"]}
                        ]
                    }
                ]
            }
            records.append({
                "task": "branch_continue",
                "dialect": d_key,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_sumbang},
                    {"role": "assistant", "content": json.dumps(out_sumbang, ensure_ascii=False)}
                ]
            })

    # 3. Generate 80 Bakaba Dialect Stylizer records (Stage 2: ubah narasi adegan Indonesia -> Bahasa Minang Bakaba otentik!)
    STYLIZER_SYS = (
        "Anda adalah Tukang Kaba Minangkabau ahli bahasa daerah. Ubah narasi adegan Bahasa Indonesia "
        "menjadi narasi lisan Bakaba Bahasa Minangkabau yang luwes, alami, sesuai dialek Luhak Nan Tigo "
        "dan etika Kato Nan Ampek dalam JSON valid TANPA mengubah jalan cerita maupun nama tokoh."
    )
    for story in BASE_STORIES:
        for d_key, d_info in dialects.items():
            for sc in story["scenes"]:
                user_st = (
                    f"Ubah narasi adegan berikut ke Baso Minangkabau dialek {d_info['name']} ({d_key}) "
                    f"gaya Tukang Kaba (etika: {sc['kato_type']}, mood: {sc['mood']}) dalam JSON valid.\n"
                    f"Narasi Indonesia: {sc['indo']}"
                )
                out_st = {
                    "narration_minang": sc["minang"],
                    "kato_type": sc["kato_type"],
                    "idioms": sc["idioms"],
                }
                records.append({
                    "task": "bakaba_translate_scene",
                    "dialect": d_key,
                    "messages": [
                        {"role": "system", "content": STYLIZER_SYS},
                        {"role": "user", "content": user_st},
                        {"role": "assistant", "content": json.dumps(out_st, ensure_ascii=False)}
                    ]
                })

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        for rec in records:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    print(f"Berhasil membuat {len(records)} sampel fine-tuning di {OUT_PATH}")


if __name__ == "__main__":
    build_dataset()
