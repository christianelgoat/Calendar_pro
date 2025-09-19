import React from 'react';
import { TimelineEvent } from '../types';

interface ExamListProps {
  exams: TimelineEvent[];
}

const ExamList: React.FC<ExamListProps> = ({ exams }) => {
  return (
    <div className="bg-stone-800/50 border border-stone-700 rounded-xl p-4 sm:p-6 shadow-lg mx-4">
      <h2 className="text-lg font-bold text-stone-100 mb-6">Todos los Próximos Exámenes</h2>
      <div className="space-y-4">
        {exams.length > 0 ? (
          exams.map(exam => (
            <div key={exam.id} className="p-4 border-l-4 border-red-500 bg-red-900/40 rounded-r-lg">
              <h3 className="font-bold text-md text-stone-100">{exam.name}</h3>
              <p className="text-sm font-medium text-red-300 mt-1">
                {exam.date.toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' })}
              </p>
              {exam.description && (
                <p className="mt-2 text-sm text-stone-300/80">{exam.description}</p>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-8 border-2 border-dashed border-stone-700 rounded-lg">
            <p className="text-stone-500">¡Felicidades! No tienes exámenes próximos.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExamList;