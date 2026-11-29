import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { RecordForm } from '@/components/RecordForm';

export function RecordNewPage() {
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="頭痛を記録"
        showBack
        rightAction={
          <button
            onClick={() => navigate('/dashboard')}
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            キャンセル
          </button>
        }
      />
      <div className="px-4 py-5 max-w-2xl mx-auto">
        <RecordForm
          onSaved={() => navigate('/dashboard')}
          onCancel={() => navigate('/dashboard')}
        />
      </div>
    </div>
  );
}
