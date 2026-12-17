
export default function Contact() {
  const whatsappNumber = "2348037028669";
  const email = "encocorporatelink@gmail.com";
  const twitter = "https://x.com/ENCOAGROPRODUCTS";

  return (
    <footer className="bg-gray-900 rounded-xl text-green-800 p-8 mt-10">
      <h2 className="text-2xl font-bold mb-6">
        Contact ENCO AGRO STORE
      </h2>

      <div className="flex flex-col gap-5">

        {/* WhatsApp */}
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-green-400 hover:text-green-300"
        >
          <span>🟢 WhatsApp: +2348037028669</span>
        </a>

        {/* Email */}
        <a
          href={`mailto:${email}`}
          className="text-blue-400 hover:text-blue-300"
        >
          ✉️ Email: {email}
        </a>

        {/* Twitter / X */}
        <a
          href={twitter}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-400 hover:text-sky-300"
        >
          𝕏 Follow us ENCOAGROPRODUCTS on (Twitter)
        </a>

        <a
          href="https://wa.me/2348037028669"
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50
          bg-green-500 hover:bg-green-600
          text-white rounded-full px-5 py-4
          shadow-lg font-bold"
        >
            WhatsApp Us
       </a>


      </div>

      <p className="mt-8 text-white-900 text-sm">
        © 2026 Enco Corporate Link Limited.
        All Rights Reserved.
      </p>
    </footer>
  );
}
