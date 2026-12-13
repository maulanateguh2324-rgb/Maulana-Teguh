import { useState, FormEvent } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { CAMPUS_SERVICES, FOUNDATION_PROFILE } from '../data/schoolData';
import { submitInquiryToFirestore } from '../lib/spmbService';

export function ContactAndServices() {
  const [selectedTopic, setSelectedTopic] = useState('Informasi SPMB / PPDB');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sentTicket, setSentTicket] = useState<string | null>(null);

  const handleSelectService = (topicValue: string) => {
    setSelectedTopic(topicValue);
    setSentTicket(null);
    document.getElementById('formulir-kontak')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (senderName.trim().length < 3) {
      setError('Mohon masukkan nama lengkap Anda.');
      return;
    }
    if (senderPhone.replace(/\D/g, '').length < 9) {
      setError('Mohon masukkan nomor telepon atau WhatsApp aktif.');
      return;
    }
    if (message.trim().length < 8) {
      setError('Mohon tuliskan pesan atau pertanyaan Anda minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await submitInquiryToFirestore({
        topic: selectedTopic,
        senderName,
        senderPhone,
        message,
      });
      setSentTicket(ticket);
    } catch {
      setError('Gagal mengirim pesan ke basis data. Silakan coba kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="layanan" className="py-14 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-9">
          <p className="text-xs font-semibold tracking-wider text-[#EA580C] mb-2">
            06. Kontak &amp; Layanan Sekolah
          </p>
          <h2 className="font-[Arial,sans-serif] text-3xl font-semibold tracking-tight text-[#0F294A]">
            Hubungi Kami &amp; Layanan Informasi
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-8 sm:mb-10">
          {CAMPUS_SERVICES.map((service) => (
            <div
              key={service.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_8px_28px_-14px_rgba(15,41,74,0.1)] flex flex-col justify-between"
            >
              <div>
                <h3 className="text-base font-semibold text-[#0F294A] mb-1">{service.title}</h3>
                <p className="text-xs text-slate-500 tabular-nums mb-3">{service.hours}</p>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  {service.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSelectService(service.topicValue)}
                className="inline-flex items-center justify-between w-full px-4 min-h-[46px] text-xs font-semibold text-[#0F294A] bg-slate-100/90 hover:bg-[#0F294A] hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                <span>{service.actionLabel}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          ))}
        </div>

        <div id="kontak" className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 items-stretch">
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0F294A] via-[#0D2340] to-[#08182E] text-white rounded-2xl p-6 sm:p-8 shadow-[0_18px_40px_-16px_rgba(8,24,46,0.4)] border border-white/10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#F97316] mb-2">Alamat &amp; Sekretariat</p>
              <h3 className="font-[Arial,sans-serif] text-2xl font-semibold mb-5">
                {FOUNDATION_PROFILE.name}
              </h3>

              <dl className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-1" />
                  <div>
                    <dt className="text-xs text-slate-300">Alamat Kampus</dt>
                    <dd className="text-white leading-relaxed mt-0.5">
                      {FOUNDATION_PROFILE.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#F97316] shrink-0 mt-1" />
                  <div>
                    <dt className="text-xs text-slate-300">WhatsApp &amp; Telepon Admisi</dt>
                    <dd className="text-white tabular-nums mt-0.5">
                      <a
                        href="https://wa.me/6281224162123"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[#F97316] transition-colors"
                      >
                        081224162123
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#F97316] shrink-0 mt-1" />
                  <div>
                    <dt className="text-xs text-slate-300">Email Resmi</dt>
                    <dd className="text-white mt-0.5">
                      <a
                        href="mailto:sditcahayaqolbu@gmail.com"
                        className="hover:text-[#F97316] transition-colors break-all"
                      >
                        sditcahayaqolbu@gmail.com
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#F97316] shrink-0 mt-1" />
                  <div>
                    <dt className="text-xs text-slate-300">Jam Layanan</dt>
                    <dd className="text-white tabular-nums mt-0.5">
                      Senin – Jumat: 07.30 – 15.30 WIB · Sabtu: 08.00 – 13.00 WIB
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-7 pt-5 border-t border-white/15 flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-300 tabular-nums">MRC7+5C Kertajaya, Subang</span>
              <a
                href="https://maps.app.goo.gl/ZUWPXpU6tGe6a9gKA"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka Peta lokasi Yayasan Pendidikan Cahaya Qolbu di Google Maps"
                className="inline-flex items-center gap-1 min-h-[44px] font-semibold text-[#F97316] hover:text-white transition-colors shrink-0"
              >
                <span>Buka Peta</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div
            id="formulir-kontak"
            className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-8 shadow-[0_12px_36px_-18px_rgba(15,41,74,0.12)]"
          >
            {sentTicket ? (
              <div className="h-full flex flex-col justify-center py-4">
                <CheckCircle2 className="w-7 h-7 text-[#1D4ED8] mb-3" />
                <p className="text-xs font-semibold text-[#EA580C]">
                  Tersimpan Permanen · Kode {sentTicket}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#0F294A] mt-1 mb-2">
                  Terima Kasih, {senderName}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">
                  Pesan mengenai <strong>{selectedTopic}</strong> telah tersimpan di Sekretariat
                  Yayasan Pendidikan Cahaya Qolbu. Kami akan menghubungi nomor{' '}
                  <strong>{senderPhone}</strong> pada jam layanan.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSentTicket(null);
                    setMessage('');
                  }}
                  className="self-start px-4 py-2 text-sm font-semibold text-white bg-[#0F294A] hover:bg-[#163B6B] rounded-lg cursor-pointer"
                >
                  Kirim Pesan Baru
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <h3 className="font-[Arial,sans-serif] text-2xl font-semibold text-[#0F294A] mb-1">
                  Kirim Pertanyaan atau Permohonan Layanan
                </h3>
                <p className="text-sm text-slate-600 mb-5">
                  Tim Sekretariat kami siap membantu informasi KOBER, TK IT, SDIT Fullday &amp; Boarding.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mb-4 p-3 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/40 flex items-start gap-2 text-sm text-[#9A3412]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#EA580C]" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="contact-topic" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Topik Layanan
                    </label>
                    <select
                      id="contact-topic"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    >
                      <option value="Informasi SPMB / PPDB">Informasi SPMB / PPDB</option>
                      <option value="Jadwal Kunjungan Kampus & Asrama">Jadwal Kunjungan Kampus &amp; Asrama</option>
                      <option value="Layanan Tata Usaha Sekolah">Layanan Tata Usaha Sekolah</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Nama Lengkap
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Nama Bapak/Ibu"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Nomor WhatsApp
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="08xx-xxxx-xxxx"
                      className="w-full px-3.5 min-h-[46px] text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="contact-message" className="block text-sm font-semibold text-[#0F294A] mb-1.5">
                      Pesan
                    </label>
                    <textarea
                      id="contact-message"
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tuliskan pertanyaan atau rencana kunjungan Anda..."
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-6 min-h-[48px] text-sm font-semibold text-white bg-gradient-to-r from-[#EA580C] to-[#D94E08] hover:from-[#C2410C] hover:to-[#C2410C] shadow-md shadow-[#EA580C]/20 rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? 'Mengirim...' : 'Kirim Pesan'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
