import React from 'react';
import { DownloadIcon } from './icons/DownloadIcon';

interface AboutPageProps {
  onInstallClick: () => void;
  canInstall: boolean;
}

const AboutPage: React.FC<AboutPageProps> = ({ onInstallClick, canInstall }) => {
  return (
    <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-6 sm:p-8 shadow-lg mx-4 text-center animate-fade-in">
      <h2 className="text-2xl font-bold text-stone-100 mb-4">Acerca del Planificador Académico</h2>
      <p className="text-stone-400 mb-8 max-w-prose mx-auto">
        Esta es una aplicación de planificación inteligente diseñada para ayudarte a organizar tu vida académica.
        Usa inteligencia artificial para añadir, modificar y eliminar eventos usando lenguaje natural.
      </p>

      {canInstall && (
        <div className="bg-stone-900/70 p-6 rounded-lg border border-stone-700">
            <h3 className="text-lg font-semibold text-stone-200 mb-3">Instala la Aplicación</h3>
            <p className="text-stone-400 mb-4 text-sm">
                Obtén una mejor experiencia instalando la aplicación en tu dispositivo. Funcionará sin conexión y se sentirá como una app nativa.
            </p>
            <button
              onClick={onInstallClick}
              className="inline-flex items-center justify-center px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-md transition-transform transform hover:scale-105"
            >
              <DownloadIcon />
              <span className="ml-2">Instalar Aplicación</span>
            </button>
        </div>
      )}
       <style>{`
        @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        .animate-fade-in {
            animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default AboutPage;
