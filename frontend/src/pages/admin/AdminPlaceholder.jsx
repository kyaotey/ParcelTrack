import { Construction } from 'lucide-react';

export default function AdminPlaceholder({ title, message, day }) {
  return (
    <div className="p-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">{title}</h1>
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-sm">
          <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Construction className="w-7 h-7 text-amber-600" />
          </div>
          <p className="text-slate-600">{message}</p>
          <p className="text-sm text-slate-400 mt-2">Coming Day {day}</p>
        </div>
      </div>
    </div>
  );
}
