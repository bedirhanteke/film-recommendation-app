import { useState } from "react";

const questionsData = [
  { id: 1, text: "İşlerin 'doğru' ve kusursuz bir şekilde yapılması benim için hayati önem taşır; hata yapmaktan çok korkarım.", type: "1" },
  { id: 2, text: "Başkalarının ihtiyaçlarını kendi ihtiyaçlarımın önüne koyarım ve yardımseverliğimin takdir edilmesini beklerim.", type: "2" },
  { id: 3, text: "Başarı odaklıyımdır; insanların beni başarılarımla ve statümle tanıması benim için önemlidir.", type: "3" },
  { id: 4, text: "Kendimi sık sık başkalarından farklı, anlaşılmamış veya eksik hissederim; duygusal derinlik benim için her şeydir.", type: "4" },
  { id: 5, text: "Duygusal taleplerden bunalırım, bu yüzden kendimi izole edip bilgi biriktirmeyi ve gözlem yapmayı tercih ederim.", type: "5" },
  { id: 6, text: "Her zaman olası tehlikelere karşı tetikteyimdir; güven ve sadakat benim için en önemli değerlerdir.", type: "6" },
  { id: 7, text: "Acıdan, sıkıntıdan ve kısıtlanmaktan kaçınmak için sürekli yeni deneyimler ve heyecanlar peşinde koşarım.", type: "7" },
  { id: 8, text: "Kontrolün elimde olmasını isterim; zayıf görünmekten nefret ederim ve çatışmadan kaçınmam.", type: "8" },
  { id: 9, text: "Huzurumu kaçıracak her türlü çatışmadan uzak dururum, bazen ne istediğimi bile unutacak kadar uyumlu olabilirim.", type: "9" },
  { id: 10, text: "Kendimi ve çevremdekileri sürekli eleştirir, her şeyi daha iyi hale getirmeye çalışırım.", type: "1" },
  { id: 11, text: "İnsanlarla yakın ilişki kurmak benim için çok kolaydır, ancak bazen onların hayatına fazla müdahil olabilirim.", type: "2" },
  { id: 12, text: "Rekabetçi ortamlarda canlanırım ve kaybetmeye tahammülüm yoktur.", type: "3" },
  { id: 13, text: "Sıradan olmaktan çok korkarım; estetik ve özgünlük benim yaşam tarzımdır.", type: "4" },
  { id: 14, text: "Enerjimi idareli kullanmam gerekir; insanların zamanımı ve alanımı işgal etmesinden hoşlanmam.", type: "5" },
  { id: 15, text: "Otoriteye karşı hem şüphe duyarım hem de güvenilir bir otorite figürü ararım.", type: "6" },
  { id: 16, text: "Bir şeye odaklanmakta zorlanırım, aklım hep yapabileceğim diğer keyifli seçeneklerdedir.", type: "7" },
  { id: 17, text: "Adaletsizliğe karşı hemen tepki veririm; koruyucu ve baskın bir yapım vardır.", type: "8" },
  { id: 18, text: "'Hayır' demekte çok zorlanırım, işleri akışına bırakmayı ve ertelemeyi tercih ederim.", type: "9" },
  { id: 19, text: "Fiziksel güvenliğim, maddi durumum ve konforum benim için diğer her şeyden önceliklidir.", type: "subnet_sp" },
  { id: 20, text: "Bir grubun parçası olmak, sosyal statü ve aidiyet benim için çok önemlidir.", type: "subnet_so" },
  { id: 21, text: "Birebir ilişkilerde yoğunluk ve tutku ararım, yüzeysel iletişim beni tatmin etmez.", type: "subnet_sx" },
  { id: 22, text: "Kurallara uyulmadığında içten içe öfkelenirim ama bunu her zaman dışa vurmam.", type: "1" },
  { id: 23, text: "Sevilmek için 'iyi insan' olmam gerektiğine inanırım.", type: "2" },
  { id: 24, text: "Duygularımı bir kenara bırakıp verimli ve üretken olmaya odaklanırım.", type: "3" },
  { id: 25, text: "Melankolik ruh halimden bazen gizli bir keyif alırım; acı çekmek beni derinleştirir.", type: "4" },
  { id: 26, text: "Bir konuyu en ince detayına kadar öğrenmeden o konuda harekete geçmek istemem.", type: "5" },
  { id: 27, text: "Karar verirken sürekli başkalarına danışma ihtiyacı hissederim, kendi yargıma güvenmekte zorlanırım.", type: "6" },
  { id: 28, text: "Gelecekle ilgili hep güzel planlarım vardır; olumsuzlukları görmezden gelme eğilimindeyimdir.", type: "7" },
  { id: 29, text: "İnsanların benim hakkımda ne düşündüğü umurumda değildir; ben kendi doğrularımla yaşarım.", type: "8" },
  { id: 30, text: "İnatçıyımdır ama bunu pasif bir şekilde, sadece 'yapmayarak' gösteririm.", type: "9" },
  { id: 31, text: "Detaylar, düzen ve organizasyon benim için rahatlatıcıdır.", type: "1" },
  { id: 32, text: "İlişkilerimde bazen boğucu olabildiğimi fark ederim; çok fazla ilgi beklerim.", type: "2" },
  { id: 33, text: "Başarısızlık benim için bir seçenek değildir; imajımı zedeleyecek her şeyden kaçınırım.", type: "3" },
  { id: 34, text: "Sahip olduklarımın kıymetini bilmek yerine, sahip olmadıklarıma odaklanıp hüzünlenirim.", type: "4" },
  { id: 35, text: "Özel hayatımın gizliliği benim için kutsaldır; kimsenin zihnime davetsiz girmesini istemem.", type: "5" },
  { id: 36, text: "En kötü senaryoyu düşünüp ona göre hazırlık yapmadan rahat edemem.", type: "6" },
  { id: 37, text: "Özgürlüğümün kısıtlandığını hissettiğim an oradan uzaklaşmak isterim.", type: "7" },
  { id: 38, text: "Öfkem saman alevi gibidir; parlar ve sonra hiçbir şey olmamış gibi devam edebilirim.", type: "8" },
  { id: 39, text: "Başkalarının görüşlerini o kadar çok dinlerim ki kendi fikrimin ne olduğunu unuturum.", type: "9" },
  { id: 40, text: "Hayattaki önceliğim, temel ihtiyaçlarımın karşılandığından emin olmak ve risk almamaktır.", type: "subnet_sp" },
];

const scaleOptions = [
  { value: 1, label: "Hiç\nKatılmıyorum", short: "1" },
  { value: 2, label: "Katılmıyorum", short: "2" },
  { value: 3, label: "Nötr", short: "3" },
  { value: 4, label: "Katılıyorum", short: "4" },
  { value: 5, label: "Tamamen\nKatılıyorum", short: "5" },
];

const typeDescriptions = {
  "Tip 1": "Mükemmeliyetçi, titiz, düzeni seven, adalet odaklı",
  "Tip 2": "Yardımsever, ilişki odaklı, başkalarının ihtiyaçlarına duyarlı",
  "Tip 3": "Başarı odaklı, verimli, prestij peşinde, rekabetçi",
  "Tip 4": "Yaratıcı, duygusal, özgün, melankolik eğilimli",
  "Tip 5": "Araştırmacı, analitik, gözlemci, bilgi odaklı",
  "Tip 6": "Sadık, şüpheci, sorumlu, risk almanın karşısında",
  "Tip 7": "Heyecan arayan, iyimser, meşgul, çok ilgili",
  "Tip 8": "Güçlü, baskın, kontrol arayan, çatışmadan kaçınmayan",
  "Tip 9": "Barışçıl, uyumlu, pasif, harita gibi yavaş",
};

const typeGradients = {
  "1": "from-red-400 to-red-600",
  "2": "from-orange-400 to-orange-600",
  "3": "from-yellow-400 to-yellow-600",
  "4": "from-purple-400 to-purple-600",
  "5": "from-blue-400 to-blue-600",
  "6": "from-green-400 to-green-600",
  "7": "from-pink-400 to-pink-600",
  "8": "from-red-600 to-red-800",
  "9": "from-teal-400 to-teal-600",
};

export default function Test() {
  const [isTestStarted, setIsTestStarted] = useState(false);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = questionsData.length === answeredCount;
  const progress = (answeredCount / questionsData.length) * 100;

  const handleSelect = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const calculateResult = () => {
    const scores = {
      "1": 0, "2": 0, "3": 0, "4": 0, "5": 0, "6": 0, "7": 0, "8": 0, "9": 0,
      "subnet_sp": 0, "subnet_so": 0, "subnet_sx": 0
    };

    questionsData.forEach((q) => {
      const score = answers[q.id] || 0;
      if (scores[q.type] !== undefined) {
        scores[q.type] += score;
      }
    });

    let maxTypeScore = 0;
    let dominantType = "Belirsiz";
    for (let i = 1; i <= 9; i++) {
      const s = scores[i.toString()];
      if (s > maxTypeScore) {
        maxTypeScore = s;
        dominantType = i;
      }
    }

    let maxSubScore = 0;
    let dominantSub = "Dengeli";
    const subMap = {
      "subnet_sp": "Kendini Koruma (SP)",
      "subnet_so": "Sosyal (SO)",
      "subnet_sx": "Cinsel/Birebir (SX)"
    };

    ["subnet_sp", "subnet_so", "subnet_sx"].forEach((sub) => {
      if (scores[sub] > maxSubScore) {
        maxSubScore = scores[sub];
        dominantSub = subMap[sub];
      }
    });

    setResult({ type: dominantType, subtype: dominantSub });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isTestStarted) {
    return (
      <div
        className="min-h-screen pt-24"
        style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)" }}
      >
        <div className="relative z-10 flex items-center justify-center py-20 px-4 min-h-screen">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
                Enneagram
              </h1>
              <p className="text-slate-400 text-lg">Kendinizi Keşfedin</p>
            </div>

            <div className="bg-slate-800/60 backdrop-blur-lg border border-slate-700/50 rounded-2xl p-10 md:p-12 shadow-2xl">
              <div className="space-y-6 text-slate-200 leading-relaxed">
                <p className="text-lg">
                  Bütünleyici Enneagram, kendini keşfetme yolculuğunuzu desteklerken,
                  bizi bilinçaltında belirli şekillerde davranmaya iten davranış kalıplarını açığa çıkarır.
                </p>

                <p className="text-lg">
                  Bu motivasyonları bilinçli hale getirdiğimizde, onları aşabilir ve daha zengin,
                  daha destekleyici varoluş biçimleri geliştirebiliriz.
                </p>

                <div className="bg-purple-500/20 border border-purple-400/50 p-6 rounded-xl my-8">
                  <p className="text-purple-200 font-semibold">
                    ✨ Enneagram, 9 Tip, 3 Zekâ Merkezi ve 27 Alt Tip ile kapsamlı bir kişisel gelişim haritası sunar.
                  </p>
                </div>

                <p className="text-center text-slate-400 text-sm italic">
                  Test yaklaşık 5-10 dakika sürer • 40 soru
                </p>
              </div>

              <button
                onClick={() => setIsTestStarted(true)}
                className="w-full mt-10 py-4 px-8 font-bold text-lg rounded-xl transition-all transform hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, #a855f7, #3b82f6)",
                  color: "white",
                  boxShadow: "0 10px 30px rgba(168, 85, 247, 0.4)",
                }}
              >
                Teste Başla →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen py-10 px-4"
      style={{ background: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)" }}
    >
      {!result && (
        <div className="fixed top-20 left-0 right-0 z-40">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl p-5 border border-slate-700/50 shadow-xl">
              <h1 className="text-2xl md:text-3xl font-bold text-center text-white mb-4">
                Enneagram Testi
              </h1>

              <div className="space-y-2">
                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${progress}%`,
                      background: "linear-gradient(90deg, #a855f7, #3b82f6)",
                    }}
                  />
                </div>

                <p className="text-center text-slate-300 text-sm font-semibold">
                  %{Math.round(progress)} tamamlandı • {answeredCount}/{questionsData.length} soru
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto pt-56">
        {/* Sonuç Kartı */}
        {result && (
          <div className="mb-12 p-10 bg-slate-800/60 backdrop-blur-lg border border-slate-700/50 rounded-2xl shadow-2xl">
            <h2 className="text-3xl md:text-4xl font-bold text-center text-white mb-10">
              Sizin Enneagram Tipiniz
            </h2>

            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div
                    className={`bg-gradient-to-br ${typeGradients[result.type]} p-8 rounded-2xl text-center shadow-lg transform hover:scale-105 transition-transform`}
                  >
                    <p className="text-white/80 font-semibold uppercase tracking-wider mb-3 text-sm">
                      Baskın Tip
                    </p>
                    <p className="text-6xl font-extrabold text-white mb-4">
                      {result.type}
                    </p>
                    <p className="text-white/90 font-medium text-lg">
                      {typeDescriptions[`Tip ${result.type}`]}
                    </p>
              </div>

              <div className="bg-gradient-to-br from-indigo-500 to-purple-500 p-8 rounded-2xl text-center shadow-lg transform hover:scale-105 transition-transform">
                <p className="text-white/80 font-semibold uppercase tracking-wider mb-3 text-sm">
                  İçgüdü Türü
                </p>
                <p className="text-3xl font-bold text-white mb-4">
                  {result.subtype}
                </p>
                <p className="text-white/80 text-sm">
                  Davranışlarınızı şekillendiren temel motivasyon
                </p>
              </div>
            </div>

            <div className="bg-blue-500/20 border border-blue-400/50 p-6 rounded-xl mb-8">
              <p className="text-slate-200 text-sm">
                <span className="font-semibold">💡 Not:</span> Bu sonuç bilgilendirici amaçlıdır.
                Enneagram hakkında daha fazla öğrenmek için ek kaynakları incelemek faydalı olabilir.
              </p>
            </div>

            <div className="flex gap-4 justify-center flex-wrap">
              <button
                onClick={() => setResult(null)}
                className="px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg transition border border-slate-600"
              >
                Testi Tekrarla
              </button>
              <button
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                  setIsTestStarted(false);
                }}
                className="px-8 py-3 text-white font-semibold rounded-lg hover:shadow-lg transition"
                style={{ background: "linear-gradient(135deg, #a855f7, #3b82f6)" }}
              >
                Başa Dön
              </button>
            </div>
          </div>
        )}

        {/* Sorular */}
        {!result && (
          <div className="space-y-5">
            {questionsData.map((q, index) => (
              <div
                key={q.id}
                className="bg-slate-800/60 hover:bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 transition-all duration-200"
              >
                <div className="flex items-start gap-4 mb-5">
                  <span
                    className="text-white font-bold py-2 px-4 rounded-lg text-sm flex-shrink-0 min-w-fit"
                    style={{ background: "linear-gradient(135deg, #a855f7, #3b82f6)" }}
                  >
                    {index + 1}
                  </span>
                  <p className="text-white text-base font-medium leading-relaxed">
                    {q.text}
                  </p>
                </div>

                <div className="grid grid-cols-5 gap-2 mt-5">
                  {scaleOptions.map((option) => {
                    const isSelected = answers[q.id] === option.value;

                    return (
                      <button
                        key={option.value}
                        onClick={() => handleSelect(q.id, option.value)}
                        className={`
                          flex flex-col items-center justify-center py-3 px-2 rounded-xl transition-all duration-200 border font-semibold text-xs md:text-sm
                          ${
                            isSelected
                              ? "border-transparent text-white shadow-lg scale-105"
                              : "bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500"
                          }
                        `}
                        style={
                          isSelected
                            ? { background: "linear-gradient(135deg, #a855f7, #3b82f6)" }
                            : {}
                        }
                      >
                        <span className="text-lg font-bold">{option.value}</span>

                        {/* \n satır kırılması görünsün */}
                        <span className="text-[9px] md:text-[10px] uppercase text-center leading-tight mt-1 whitespace-pre-line">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Sonuç Butonu */}
            <div className="pt-8 pb-6 text-center">
              <button
                onClick={calculateResult}
                disabled={!allAnswered}
                className={`
                  py-4 px-12 rounded-xl text-lg font-bold shadow-lg transition-all transform mx-auto
                  ${allAnswered ? "text-white hover:scale-105 cursor-pointer" : "bg-slate-700 text-slate-400 cursor-not-allowed"}
                `}
                style={
                  allAnswered
                    ? {
                        background: "linear-gradient(135deg, #a855f7, #3b82f6)",
                        boxShadow: "0 10px 30px rgba(168, 85, 247, 0.4)",
                      }
                    : {}
                }
              >
                {allAnswered
                  ? "Sonucu Göster →"
                  : `Lütfen Tüm Soruları Yanıtlayın (${answeredCount}/${questionsData.length})`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
