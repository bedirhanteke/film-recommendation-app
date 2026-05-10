import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pt-24">
      <div className="mx-auto max-w-screen-xl px-4 py-16 sm:px-6 lg:px-8">
        <header className="text-center mb-16">
          <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
            Cinenneagram
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Enneagram profilinize göre film önerileri keşfedin. Kişiliğinize en uygun yapımları hızlıca bulun.
          </p>
        </header>

        <section className="grid gap-8 lg:grid-cols-3 mb-20">
          <article className="rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl transition hover:-translate-y-1 hover:border-cyan-500">
            <h2 className="text-2xl font-semibold text-white mb-4">Enneagram Nedir?</h2>
            <p className="text-slate-400 leading-relaxed">
              Kişilik tiplerini anlamak, tercihlerinizi ve motivasyonlarınızı daha iyi kavramak için kritik bir adımdır.
            </p>
            <Link
              to="/enneagram-nedir"
              className="mt-8 inline-flex rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              Keşfet
            </Link>
          </article>

          <article className="rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl transition hover:-translate-y-1 hover:border-blue-500">
            <h2 className="text-2xl font-semibold text-white mb-4">Film Önerileri</h2>
            <p className="text-slate-400 leading-relaxed">
              Kişilik tipinize göre seçilmiş film önerileri ile yeni favori filmlerinizi keşfedin.
            </p>
            <Link
              to="/dashboard"
              className="mt-8 inline-flex rounded-full bg-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-blue-400"
            >
              Hemen Deneyin
            </Link>
          </article>

          <article className="rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl transition hover:-translate-y-1 hover:border-purple-500">
            <h2 className="text-2xl font-semibold text-white mb-4">Teste Başlayın</h2>
            <p className="text-slate-400 leading-relaxed">
              Hangi Enneagram tipine ait olduğunuzu keşfetmek için kısa testi tamamlayın.
            </p>
            <Link
              to="/test"
              className="mt-8 inline-flex rounded-full bg-purple-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-purple-400"
            >
              Teste Başla
            </Link>
          </article>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <article className="rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl">
            <h2 className="text-2xl font-semibold text-white mb-4">AI Destekli Öneriler</h2>
            <p className="text-slate-400 leading-relaxed">
              Yapay zeka destekli öneri sistemi, kişilik özelliklerinizi değerlendirir ve ruh halinize en uygun filmleri önerir.
            </p>
          </article>

          <article className="rounded-3xl border border-slate-700 bg-slate-900/80 p-8 shadow-xl">
            <h2 className="text-2xl font-semibold text-white mb-4">Minimal bir deneyim</h2>
            <p className="text-slate-400 leading-relaxed">
              Kullanımı kolay bir arayüz ile Enneagram tabanlı sinema keşfi, hızlı kayıt ve anında öneriler sunar.
            </p>
          </article>
        </section>
      </div>
    </div>
  );
};

export default Home;
