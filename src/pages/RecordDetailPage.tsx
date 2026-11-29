import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase, type HeadacheLog } from '@/lib/supabase';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RecordForm } from '@/components/RecordForm';
import {
  Activity, Brain, Pill, Clock, Moon, Utensils, FileText, Gauge, CloudRain, Thermometer, Trash2,
} from 'lucide-react';
import { formatDateJP, formatTime, TIME_OF_DAY_LABELS, HEADACHE_LEVEL_LABELS, STRESS_LEVEL_LABELS } from '@/lib/utils';

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-50 last:border-0">
      <Icon className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
      <span className="text-sm text-slate-500 w-24 shrink-0">{label}</span>
      <span className="text-sm text-slate-700 flex-1">{value ?? '未入力'}</span>
    </div>
  );
}

export function RecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [log, setLog] = useState<HeadacheLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase
        .from('headache_logs')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      setLog(data as HeadacheLog | null);
      setLoading(false);
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    const { error } = await supabase.from('headache_logs').delete().eq('id', id);
    setDeleting(false);
    if (!error) navigate('/dashboard');
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="記録の詳細" showBack onBack={() => navigate('/dashboard')} />
        <div className="p-8 text-center text-slate-400 text-sm">読み込み中...</div>
      </div>
    );
  }

  if (!log) {
    return (
      <div>
        <PageHeader title="記録の詳細" showBack onBack={() => navigate('/dashboard')} />
        <div className="p-8 text-center text-slate-400 text-sm">記録が見つかりませんでした。</div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div>
        <PageHeader
          title="記録を編集"
          showBack
          onBack={() => setIsEditing(false)}
        />
        <div className="px-4 py-5 max-w-2xl mx-auto">
          <RecordForm
            initialData={log}
            onSaved={() => navigate('/dashboard')}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="記録の詳細"
        showBack
        onBack={() => navigate('/dashboard')}
        rightAction={
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            編集
          </button>
        }
      />

      <div className="px-4 py-5 max-w-2xl mx-auto space-y-4">
        <Card>
          <div className="mb-3">
            <div className="text-lg font-bold text-slate-800">{formatDateJP(log.occurred_at)}</div>
            <div className="text-sm text-slate-400">{formatTime(log.occurred_at)}</div>
          </div>

          <div className="space-y-1">
            <DetailRow icon={Activity} label="頭痛の有無" value={log.headache_level > 0 ? 'あり' : 'なし'} />
            <DetailRow
              icon={Activity}
              label="頭痛度合い"
              value={log.headache_level > 0 ? `${log.headache_level}/5（${HEADACHE_LEVEL_LABELS[log.headache_level] ?? ''}）` : '—'}
            />
            <DetailRow
              icon={Brain}
              label="ストレス度"
              value={`${log.stress_level}/5（${STRESS_LEVEL_LABELS[log.stress_level] ?? ''}）`}
            />
            <DetailRow icon={Pill} label="服薬状況" value={log.medication_taken ? '飲んだ' : '飲んでいない'} />
            <DetailRow icon={Clock} label="発生時間帯" value={log.time_of_day ? TIME_OF_DAY_LABELS[log.time_of_day] ?? log.time_of_day : null} />
            <DetailRow icon={Moon} label="睡眠時間" value={log.sleep_hours !== null ? `${log.sleep_hours} 時間` : null} />
            <DetailRow icon={CloudRain} label="天気" value={log.weather} />
            <DetailRow icon={Gauge} label="気圧" value={log.pressure !== null ? `${log.pressure} hPa` : null} />
            <DetailRow icon={Thermometer} label="気温" value={log.temperature !== null ? `${log.temperature} ℃` : null} />
            <DetailRow icon={Utensils} label="食事内容" value={log.meal_content} />
            <DetailRow icon={FileText} label="メモ" value={log.memo} />
          </div>
        </Card>

        <button
          onClick={() => setShowDeleteConfirm(true)}
          className="w-full flex items-center justify-center gap-2 text-red-500 hover:text-red-600 text-sm font-medium py-3"
        >
          <Trash2 className="w-4 h-4" />
          この記録を削除する
        </button>
      </div>

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-base font-bold text-slate-800 mb-2">この記録を削除しますか？</h3>
            <p className="text-sm text-slate-500 mb-6">削除した記録は復元できません。</p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setShowDeleteConfirm(false)}>
                キャンセル
              </Button>
              <Button
                className="flex-1 bg-red-500 hover:bg-red-600"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? '削除中...' : '削除する'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
