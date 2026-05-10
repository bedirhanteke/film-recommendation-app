import React from 'react';
import logo2 from '../assets/Enneagram-400x400.png';
import { Link } from 'react-router-dom';

const EnneagramNedir = () => {
    const altTipler = [
        {
            kisaAd: "SP1",
            baslik: "Kendini Korumacı (sp) 1",
            altBaslik: "\"Kaygı\"",
            renk: "from-green-700 to-green-900",
            textRenk: "text-blue-200",
            altTextRenk: "text-yellow-200",
            icerik: [
                "<strong>Kendini korumacı Birler</strong>, en mükemmeliyetçi olanlardır. Bu alt tip, Birler arasında <strong>siniri en çok baskılayan</strong> tiptir. Sinirleri oluşurken onu yumuşatmaya çalışmak onların savunma mekanizmalarıdır, böylece arkadaş canlısı ve iyiliksever birilerine dönüşürler.",
                "Temelde ihtiyaçlarının karşılanması için yeterince iyi olmadıkları düşüncesi yatar; bu yüzden bir şeylerin ters gideceğini, hayatlarının tehlikeye gireceğini düşünüp endişelenirler. Bu kendini gerçekleştiren bir kehanet haline gelebilir, endişeleri yüzünden işlerini bozabilirler.",
                "Birisi yaşamlarına tehdir oluşturacak olursa öfke tutkuları tetiklenir. Mükemmel olmadıkları ve kendilerini yaşamaya değer bulmadıkları için kendilerine duydukları öfkenin dışa yansımasıdır. Yaptıkları işleri ve kendilerini daha da mükemmel yapmaya çalışarak sinir tutkularını dışavurular.",
            ]
        },
        {
            kisaAd: "SO1",
            baslik: "Sosyal (so) 1",
            altBaslik: "\"Uyum Sağlama\"",
            renk: "from-blue-600 to-blue-900",
            textRenk: "text-yellow-200",
            altTextRenk: "text-red-300",
            icerik: [
                "Sosyal Birler, farkında olmadan kendilerinin mükemmel olduklarını düşünürler. Farkında olmasalar bile diğer kişilerden üstün olma ihtiyacı duyarlar, bu da öğretmen gibi bir düşünce tarzları olmasına yol açar. Sosyal Birler'de, öfke yarı gizlidir. Kızışmış öfkeyi soğukluğa çevirirler, kendileri de asıl odakları kontrol olan zeki, soğukkanlı kişilere dönüşür.",
                "Rastgele gelişen olayları sevmezler, kendileri veya başkalarının yanlış yapacaklarına dair korkularını yansıtırlar. Sosyal standartlara uymazlar ve bu yüzden başkalarına karşı eleştirel bir tutum takınırlar",
                "Sosyal beceriksizlik ve uyumsuzluklarını sertlikle ifade ederler. İnsanların nasıl davranmaları gerektiği konusunda katı fikirleri vardır. Bu fikirlere uyulmayınca öfke tutkuları ortaya çıkar. Sinirlerini 'mükemmel rol model' veya 'olması gereken kişi' olmaya odaklanarak yaşarlar."
            ]
        },
        {
            kisaAd: "SX1",
            baslik: "Cinsel (sx) 1",
            altBaslik: "\"Kızgınlık\" ~Karşıt Tip~",
            renk: "from-red-700 to-red-900",
            textRenk: "text-red-300",
            altTextRenk: "text-blue-200",
            icerik: [
                "Cinsel Birler mükemmellikten çok diğer insanları düzeltmeye odaklanırlar. Yenilikçi, reformcu kişilerdir. Açıkça sinirli olan tek Birlerdir. Toplumu değiştirmeye ve istediklerini almaya hakları olduğunu düşünürler çünkü \"olması gereken şeyi\" ve \"hakikati\" diğerlerinden daha iyi anladıklarını düşünürler.",
                "Hayat dolu, neşeli, hareketli, konuşkan ve coşkulu bir davranış tarzına sahiptir. Sürekli coşkun olmaları, kızgınlıklarının kişiliklerine yansımasındandır. Daha iyi birinin ellerindeki imkanları (genelde sevgili veya eşleri) çalacağından korkarlar.",
                "Birin karşıt tipidir ve diğer Birle göre daha dürtüsel ve sinirlidirler. Sinir tutkularını diğerlerini düzeltmeye ve istediklerini elde etmeye karşı duydukları karşı konulmaz istekle açığa vururlar.",
            ]
        },
    ];

    const altTipler2 = [
        {
            kisaAd: "SO2",
            baslik: "Sosyal (so) 2",
            altBaslik: "\"Hırs\"",
            renk: "from-indigo-700 to-indigo-900",
            textRenk: "text-yellow-300",
            altTextRenk: "text-pink-300",
            icerik: [
                "Sosyal İkiler, lider ruhlu, kalabalıkları etkileyebilen kişilerdir. Diğerlerine göre daha olgun ve kibri kendini daha çok belli eden İkilerdir. Hayranlığa değer, yetkin, etkili bir imaj çizerler. Bu İkiler genelde bir şeyleri elde etmek için bir şeylerden feda ederler, yani çıkar ilişkisi kurarlar. Cömertlik yaparken bile stratejik bir açıdan bakarlar. İsimleri, 'en üstte' olma ve bu üstün makamdan çıkar sağlama isteklerinden gelir.",
                "Sosyal basamakları kolayca tırmanırlar, toplumsal hiyerarşinin farkındadırlar. Uyumlu olmama, ait olmama duygularını gidermek için kabul görmeyi kafalarına koyarlar. İlişki kurdukları kişiler, onlara sosyal statü hissi verir.",
                "Kibir tutkusu, peşinde koştukları bir pozisyona veya statüye kavuştuklarında oluşan değerli olma duygusunda ortaya çıkar. Üyesi oldukları veya bağlantılı oldukları grup içinde sıradan ve önemsiz görünmek yerine önemli olmak veya yıldız gibi görünmek istemeleri kibirlerini dışavurur."
            ]
        },
        {
            kisaAd: "SP2",
            baslik: "Kendini Korumacı (sp) 2",
            altBaslik: "\"İmtiyaz\" ~Karşıt Tip~",
            renk: "from-purple-700 to-purple-900",
            textRenk: "text-blue-300",
            altTextRenk: "text-yellow-200",
            icerik: [
                "Kendini Korumacı İkiler, yetişkinlerin arasında onları çocuk gibi etkileyerek farkında olmadan onlara yardım etmeye teşvik ederler. Herkes çocukları sever, bu yüzden bu İkiler çocukluk dönemleri bittikten çok sonra bile özel bir muamele görmek için çocuk gibi duruş sergilerler.",
                "Şakacı, sorumluluk sahibi olmayan ve etkileyici kişilerdir. İhmal edilmekten ve ihtiyaçlarının karşılanmamasından korkarlar. Başkaları onlara özen göstersin diye başkaları ile ilgilenirler. İsimlerini, diğerlerine verdikleri şeyler için değil oldukları kişi için sevilmek istemelerinden alırlar.",
                "Karşıt tip olduklarından bu İkilerde kibir pek görülmez, daha korkak ve diğer insanlara yanaşmak konusunda daha kararsızlardır. Kibir tutkusu gizli bir hak ve imtiyaz duygusu olarak açığa çıkar. Çektikleri acıların telafisi olarak diğer insanların onlara ilgi göstermesi gerektiği inancına sahiptirler."
            ]
        },
        {
            kisaAd: "SX2",
            baslik: "Cinsel (sx) 2",
            altBaslik: "\"Baştan Çıkarma/Saldırganlık\"",
            renk: "from-orange-600 to-orange-800",
            textRenk: "text-red-200",
            altTextRenk: "text-blue-200",
            icerik: [
                "İhtiyaçlarının karşılanması ve gururlarının okşanması için Cinsel İkiler spesifik bireyleri etkilerler. İhtiyaçlarının tümünü karşılayacak bir partner elde etmek için tüm cezbetme yollarını kullanırlar ve her istediklerini yaparlar. İsimleri çekici ama bir o kadar da güç kullanmak isteyen yapılarından gelir. Kendi ihtiyaçlarını karşılamak için başkalarının karşı koyamadığı, başkalarında güçlü tutkular uyandıran kişilere dönüşürler.",
                "Naranjo'ya göre davranışları cinsiyete bağlı olarak değişir. Arzu edilir olmaya karşı duydukları güvensizlik nedeniyle, partnerlerini istediklerini yapmaya zorlarlar veya kandırırlar. Kadın İkiler arzu edilmeyi, erkek İkiler ise tüm engelleri aşmayı takıntı haline getirmiştir.",
                "Kibir tutkusu, arzu edilmek veya edilmemek hakkında takıntı seviyesinde aşırı duyarlılıkla kendini gösterir."
            ]
        },
    ];

    const altTipler3 = [
        {
            kisaAd: "SO3",
            baslik: "Sosyal (so) 3",
            altBaslik: "\"Prestij\"",
            renk: "from-indigo-700 to-indigo-900",
            textRenk: "text-yellow-200",
            altTextRenk: "text-pink-300",
            icerik: [
                "Sosyal Üçler işleri halletme ve iyi gözükme konusunda başarı elde etmeye odaklıdır. Kibirlerini insanları etkileme ve görülme ihtiyaçları üzerinden yaşarlar. Sahnede, spot ışıklarının önünde olmayı severler. Sosyal basamakları tırmanıp başarı elde etmenin yollarını bilirler.",
                "En hırslı ve en agresif Üçler, sosyal Üçlerdir. İyi gözükmeye duydukları ihtiyaç yüzünden pazarlamacı gibi bir düşünce sistemleri vardır. Odak noktası 'iyi görünmek'tir. Olumlu, iyi görünmek amacıyla bulundukları sosyal gruba uymak için görüntülerini değiştireceklerdir. Toplumsal açıdan önemli olmayı arzularlar, ama bu önemi Sosyal İkilerin aksine ilişkide oldukları kişiler için değil bizzat kendileri için isterler.",
                "Aldatma tutkuları, saygın imaj yaratmak için ne gerekiyorsa yapmaları durumunda açığa çıkar. En büyük yalanları, o imajın bizzat kendileri olduğunu söylemeleridir."
            ]
        },
        {
            kisaAd: "SP3",
            baslik: "Kendini Korumacı (sp) 3",
            altBaslik: "\"Güvenlik\" ~Karşıt Tip~",
            renk: "from-purple-700 to-purple-900",
            textRenk: "text-white",
            altTextRenk: "text-yellow-200",
            icerik: [
                "Kendini korumacı Üçler, kibirli olmadıkları konusunda kibirlidirler. Diğerleri tarafından imrenilmek isterler ancak bunu açık açık yapmaktan da çekinirler. Sadece iyi 'görünmek' onları tatmin etmez, iyi 'olmak' için çok uğraşırlar. İyi bir insan olmaya, bir insanın nasıl olması gerektiğine dair bir rol model olmaya kararlıdırlar. Ama iyi rol modellerin erdemli olduğuna ve erdemli olmak için de kibirlenmemeleri gerektiğine inanırlar.",
                "Kendini korumacı Üçler, çok çalışıp verimli olarak güvenlik duygusu ararlar. İç huzuru ve güvenliği, yeterince para ve iyi bir mevkide olmayla eşdeğer tutarlar. Varlıklarını daima tehlikede hissettikleri için güvenliklerini sağlamak için bıkmadan usanmadan çalışırlar. Kendi başlarına bir yere gelmiş, yaşamını tehlikede hisseden işkoliklerin alt tipidir.",
                "Aldatma tutkusu büyük bir servetin onları güvende tutacağına dair kendilerini kandırmaları ile gösterir. Aldatma/yalan söyleme aynı zamanda özlemini çektikleri şeyleri elde etmek için kullanılır."
            ]
        },
        {
            kisaAd: "SX3",
            baslik: "Cinsel (sx) 3",
            altBaslik: "\"Karizma\"",
            renk: "from-orange-700 to-orange-900",
            textRenk: "text-red-300",
            altTextRenk: "text-blue-200",
            icerik: [
                "Cinsel Üçler, kişisel çekicilik ve diğerlerine yardım etme yönünde başarılara odaklıdırlar. Kendini Korumacı Üçler gibi kibri reddetmezler, ancak Sosyal Üçler gibi de kibri kabullenmezler. Kendileri hakkında konuşurken diğer Üçlere göre daha çok zorlanırlar, ve genelde ilgi odaklarında desteklemek istedikleri diğer insanlar olur.",
                "Diğer insanları memnun etmek için çok uğraşırlar. Fiziksel çekicilik arzu edilmenin anahtarı gibi gelir, kendi cinsiyetlerini vurgularlar. En çekici olma konusunda başkaları ile rekabet edebilirler. Başarılı olmak, arzu edilebilir olmakla ölçülür.",
                "Aldatma tutkusu, sevginin cevap olduğu, sevilmek için 'ideal sevgili' olarak görülmeleri gerektiği düşüncesi ve bu görüntü kendilerine aitmiş gibi kendilerini kandırmalarıyla açığa çıkar. Rakiplerine üstünlük sağlamak ve arzuladıkları şeye ulaşmak için ikiyüzlü davranırken de görülür."
            ]
        }
    ];

    return (
        <div className="min-h-screen py-20 px-4 sm:px-6 lg:px-8 pt-28"
             style={{
               background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
             }}>
            
            <div className="max-w-7xl mx-auto"> 
                
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl sm:text-5xl font-bold mb-6 text-white">
                        Enneagram: Kişilik Tipleri
                    </h1>
                    
                    <p className="text-lg sm:text-xl text-slate-300 max-w-4xl mx-auto leading-relaxed">
                        Kendinizi daha iyi tanımak ister misiniz? Enneagram sistemi, temel güdüleyici motivasyonlarımıza derin bir içgörü sunan ve insan davranışını anlama ile öngörmede heyecan verici olanaklar açan, geniş ölçüde kabul görmüş bir kişilik modelidir.
                    </p>
                </div>

                {/* Logo */}
                <div className="flex justify-center mb-16">
                    <div className="w-full max-w-lg bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-slate-700/50">
                        <img 
                            src={logo2} 
                            alt="Enneagram Logo" 
                            className="w-full h-auto object-contain"
                        />
                    </div>
                </div>

                {/* Açıklama */}
                <div className="max-w-4xl mx-auto mb-16">
                    <div className="bg-slate-800/60 backdrop-blur-lg border border-slate-700/50 rounded-2xl p-8 space-y-6 text-slate-200 leading-relaxed">
                        
                        <p>
                            Bütünleyici Enneagram (Integrative Enneagram), kendini keşfetme yolculuğunuzu desteklerken, bizi bilinçaltında belirli şekillerde davranmaya iten davranış kalıplarını açığa çıkarır. Bu motivasyonları bilinçli hale getirdiğimizde, onları aşabilir ve daha zengin, daha destekleyici varoluş biçimleri geliştirebiliriz.
                        </p>
                        
                        <p>
                            Enneagram, bireylere, gruplara ve kolektiflere derinlemesine içgörü sunan dokuz Tipten oluşan tipolojik bir çerçevedir. İçerdiği 3 Zekâ Merkezi, 9 Enneagram Tipi, Kanatlar, 27 Alt Tip gibi zengin bileşenlerle, kişisel gelişim için kapsamlı bir harita sunar.
                        </p>
                        
                        <div className="flex items-center justify-center gap-4 pt-4">
                            <p className="text-slate-300 font-medium">
                                En iyi öğrenme yöntemi: Test yaparak başlayın →
                            </p>
                            <Link
                                to="/test"
                                className="px-6 py-3 rounded-xl font-bold text-white transition-all duration-300"
                                style={{
                                    background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
                                    boxShadow: '0 10px 30px rgba(168, 85, 247, 0.4)'
                                }}
                            >
                                Teste Başla
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Tip 1 */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-center mb-12 text-white">
                        Enneagram Tip 1 Alt Tipleri
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {altTipler.map((tip, index) => (
                            <div 
                                key={index}
                                className={`
                                    bg-gradient-to-br ${tip.renk} p-8 rounded-2xl 
                                    border border-slate-700/50 shadow-2xl 
                                    transform transition-all duration-300 
                                    hover:scale-[1.02] hover:shadow-3xl
                                    cursor-pointer text-white
                                `}
                            >
                                <h3 className={`text-xl font-bold mb-2 ${tip.textRenk}`}>
                                    {tip.baslik}
                                </h3>
                                <h4 className={`text-lg font-semibold mb-6 ${tip.altTextRenk}`}>
                                    {tip.altBaslik}
                                </h4>
                                
                                <div className="space-y-4 text-sm leading-relaxed">
                                    {tip.icerik.map((p, pIndex) => (
                                        <React.Fragment key={pIndex}>
                                            <p dangerouslySetInnerHTML={{ __html: p }} />
                                            {pIndex < tip.icerik.length - 1 && 
                                                <hr className="border-white/20"/>
                                            }
                                        </React.Fragment>
                                    ))}
                                </div>
                                
                                <div className="mt-6 pt-4 border-t border-white/20">
                                    <span className="text-white/60 font-semibold">
                                        {tip.kisaAd}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tip 2 */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-center mb-12 text-white">
                        Enneagram Tip 2 Alt Tipleri
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {altTipler2.map((tip, index) => (
                            <div 
                                key={index}
                                className={`
                                    bg-gradient-to-br ${tip.renk} p-8 rounded-2xl 
                                    border border-slate-700/50 shadow-2xl 
                                    transform transition-all duration-300 
                                    hover:scale-[1.02] hover:shadow-3xl
                                    cursor-pointer text-white
                                `}
                            >
                                <h3 className={`text-xl font-bold mb-2 ${tip.textRenk}`}>
                                    {tip.baslik}
                                </h3>
                                <h4 className={`text-lg font-semibold mb-6 ${tip.altTextRenk}`}>
                                    {tip.altBaslik}
                                </h4>
                                
                                <div className="space-y-4 text-sm leading-relaxed">
                                    {tip.icerik.map((p, pIndex) => (
                                        <React.Fragment key={pIndex}>
                                            <p dangerouslySetInnerHTML={{ __html: p }} />
                                            {pIndex < tip.icerik.length - 1 && 
                                                <hr className="border-white/20"/>
                                            }
                                        </React.Fragment>
                                    ))}
                                </div>
                                
                                <div className="mt-6 pt-4 border-t border-white/20">
                                    <span className="text-white/60 font-semibold">
                                        {tip.kisaAd}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tip 3 */}
                <div className="mb-20">
                    <h2 className="text-3xl font-bold text-center mb-12 text-white">
                        Enneagram Tip 3 Alt Tipleri
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {altTipler3.map((tip, index) => (
                            <div 
                                key={index}
                                className={`
                                    bg-gradient-to-br ${tip.renk} p-8 rounded-2xl 
                                    border border-slate-700/50 shadow-2xl 
                                    transform transition-all duration-300 
                                    hover:scale-[1.02] hover:shadow-3xl
                                    cursor-pointer text-white
                                `}
                            >
                                <h3 className={`text-xl font-bold mb-2 ${tip.textRenk}`}>
                                    {tip.baslik}
                                </h3>
                                <h4 className={`text-lg font-semibold mb-6 ${tip.altTextRenk}`}>
                                    {tip.altBaslik}
                                </h4>
                                
                                <div className="space-y-4 text-sm leading-relaxed">
                                    {tip.icerik.map((p, pIndex) => (
                                        <React.Fragment key={pIndex}>
                                            <p dangerouslySetInnerHTML={{ __html: p }} />
                                            {pIndex < tip.icerik.length - 1 && 
                                                <hr className="border-white/20"/>
                                            }
                                        </React.Fragment>
                                    ))}
                                </div>
                                
                                <div className="mt-6 pt-4 border-t border-white/20">
                                    <span className="text-white/60 font-semibold">
                                        {tip.kisaAd}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* CTA Section */}
                <div className="text-center bg-slate-800/60 backdrop-blur-lg border border-slate-700/50 rounded-2xl p-12">
                    <h2 className="text-3xl font-bold text-white mb-4">
                        Kendi Tipini Keşfet
                    </h2>
                    <p className="text-slate-300 mb-8 max-w-2xl mx-auto">
                        Enneagram testini yaparak kişiliğini keşfet ve sana özel film önerilerine ulaş!
                    </p>
                    <Link
                        to="/register"
                        className="inline-block px-8 py-4 rounded-xl font-bold text-white transition-all duration-300"
                        style={{
                            background: 'linear-gradient(135deg, #3b82f6, #a855f7)',
                            boxShadow: '0 10px 30px rgba(59, 130, 246, 0.4)'
                        }}
                    >
                        Kayıt Ol ve Başla
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default EnneagramNedir;