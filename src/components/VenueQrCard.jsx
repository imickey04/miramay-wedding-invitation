import { Printer } from 'lucide-react';

export default function VenueQrCard() {
    const photosUrl = `${window.location.origin}/groom#photos`;
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=10&color=6B232B&bgcolor=FAF7F2&data=${encodeURIComponent(
        photosUrl
    )}`;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="flex flex-col items-center">
            <div className="mb-5 text-center print:hidden">
                <p className="text-xs text-textMuted mb-3">
                    Print this card on thick cream cardstock (A5 or 5×7") and place it near the mandap and dining tables.
                </p>
                <button
                    type="button"
                    onClick={handlePrint}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accentPrimary text-bgPrimary text-xs font-medium shadow-xs hover:opacity-95 transition cursor-pointer"
                >
                    <Printer className="w-4 h-4" />
                    <span>Print / Save QR Card as PDF</span>
                </button>
            </div>

            {/* Printable Minimalist Table Tent Card */}
            <div
                id="printable-qr-card"
                className="w-full max-w-[380px] bg-[#FAF7F2] text-[#231F20] border-2 border-[#B89352] rounded-2xl p-8 text-center shadow-md print:shadow-none print:mx-auto"
            >
                <div className="border border-[#B89352]/40 rounded-xl p-6 flex flex-col items-center">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-[#B89352] mb-1">
                        Share the Joy
                    </p>
                    <h3 className="font-serif text-3xl font-bold tracking-[0.1em] text-[#6B232B]">
                        Mira<span className="text-[#B89352] font-normal">May</span>
                    </h3>
                    <p className="text-xs text-[#6B232B]/80 mt-1 mb-5">
                        Mayank &amp; Mirali • Jan 19–20, 2027
                    </p>

                    <div className="p-3 bg-white rounded-xl border border-[#B89352]/50 shadow-xs mb-5">
                        <img
                            src={qrSrc}
                            alt="Scan to upload candid wedding photos"
                            className="w-44 h-44 object-contain"
                        />
                    </div>

                    <p className="font-serif text-base font-semibold text-[#6B232B]">
                        Capture &amp; Share Your Candid Moments
                    </p>
                    <p className="text-xs text-[#5A524C] mt-1 leading-relaxed">
                        Scan the QR code to upload your favorite photos directly to our live wedding wall.
                    </p>
                    <p className="text-xs text-[#6B232B] mt-3 font-medium">
                        આપના ખાસ ફોટા લાઈવ વેડિંગ વોલ પર શેર કરવા QR કોડ સ્કેન કરો
                    </p>
                </div>
            </div>
        </div>
    );
}