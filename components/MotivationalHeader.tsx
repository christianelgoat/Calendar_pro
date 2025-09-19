import React, { useState, useMemo } from 'react';

const quotes = [
    { text: "El secreto para salir adelante es empezar.", author: "Mark Twain" },
    { text: "La disciplina es el puente entre las metas y los logros.", author: "Jim Rohn" },
    { text: "No mires el reloj; haz lo que él hace. Sigue moviéndote.", author: "Sam Levenson" },
    { text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.", author: "Robert Collier" },
    { text: "La mejor manera de predecir el futuro es crearlo.", author: "Peter Drucker" },
    { text: "Cree que puedes y ya estás a medio camino.", author: "Theodore Roosevelt" },
    { text: "Un hoy vale dos mañanas.", author: "Benjamin Franklin" },
    { text: "La concentración es la raíz de todas las capacidades del hombre.", author: "Bruce Lee" },
    { text: "El fracaso es la oportunidad de empezar de nuevo con más inteligencia.", author: "Henry Ford" },
    { text: "La acción es la clave fundamental de todo éxito.", author: "Pablo Picasso" },
    { text: "El futuro pertenece a quienes creen en la belleza de sus sueños.", author: "Eleanor Roosevelt" },
    { text: "Nunca es tarde para ser lo que podrías haber sido.", author: "George Eliot" },
];

const MotivationalHeader: React.FC = () => {
    const quote = useMemo(() => {
        const randomIndex = Math.floor(Math.random() * quotes.length);
        return quotes[randomIndex];
    }, []);

    return (
        <div className="text-center px-4 pb-4">
            <blockquote className="text-xl md:text-2xl font-light text-stone-200 italic">
                “{quote.text}”
            </blockquote>
            <cite className="block text-right mt-2 text-amber-400 font-semibold tracking-wide">
                — {quote.author}
            </cite>
        </div>
    );
};

export default MotivationalHeader;