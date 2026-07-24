export default function WhatsAppButton() {
  const whatsappUrl = "https://wa.me/250788123456?text=Hello%20DiF%20Property%20Care%2C%20I%20would%20like%20to%20inquire%20about%20your%20services";

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-green-500 text-white p-3 sm:p-4 rounded-full shadow-lg hover:bg-green-600 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl z-50 min-h-[56px] min-w-[56px] flex items-center justify-center"
    >
      <svg className="w-7 h-7 sm:w-8 sm:h-8" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.868-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.882-.783-1.478-1.75-1.651-2.047-.173-.298-.018-.46.13-.608.135-.135.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.488-.495-.67-.5-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.371-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.485.713.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.412.248-.694.248-1.287.173-1.412-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 a 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 a 0 01-1.51-5.263c0-5.455 4.436-9.884 9.888-9.884 2.64 0 5.115 1.03 6.972 2.896a9.824 9.824 a 0 012.893 6.978c0 5.454-4.435 9.882-9.867 9.882z"/>
      </svg>
    </a>
  );
}
