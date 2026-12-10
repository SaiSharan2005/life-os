import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useReview, useUpdateReview, useDeleteReview } from '../hooks/useReviews';
import { ArrowLeft, Edit3, Trash2, FileText, Calendar, Save, X, Heart, Zap } from 'lucide-react';
import { format } from 'date-fns';

export const ReviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const reviewId = parseInt(id || '0');
  const { data: response, isLoading, error } = useReview(reviewId);
  const updateReview = useUpdateReview();
  const deleteReview = useDeleteReview();

  const [isEditing, setIsEditing] = useState(false);
  const [editReflection, setEditReflection] = useState('');
  const [editMood, setEditMood] = useState(0);
  const [editEnergy, setEditEnergy] = useState(0);

  const review = response?.data;

  const handleStartEdit = () => {
    if (!review) return;
    setEditReflection(review.reflection || '');
    setEditMood(review.mood_score || 5);
    setEditEnergy(review.energy_score || 5);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!review) return;
    updateReview.mutate({
      id: review.id,
      data: { 
        reflection: editReflection,
        mood_score: editMood,
        energy_score: editEnergy
      }
    }, {
      onSuccess: () => setIsEditing(false)
    });
  };

  const handleDelete = () => {
    if (!review) return;
    if (window.confirm('Delete this review? This cannot be undone.')) {
      deleteReview.mutate(review.id, {
        onSuccess: () => navigate('/reviews')
      });
    }
  };

  if (isLoading) return (
    <div className="p-8 space-y-4 animate-pulse max-w-4xl mx-auto">
      <div className="h-8 w-48 bg-secondary/60 rounded-xl" />
      <div className="h-28 bg-secondary/40 rounded-3xl" />
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 h-64 bg-secondary/40 rounded-3xl" />
        <div className="h-64 bg-secondary/40 rounded-3xl" />
      </div>
    </div>
  );

  if (error || !review) return (
    <div className="p-8 text-destructive border border-destructive/20 rounded-2xl bg-destructive/5 m-8 backdrop-blur-md font-medium">
      Failed to load review.
    </div>
  );

  const scoreBar = (score: number) => (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-secondary/60 rounded-full h-2 overflow-hidden border border-border/30 shadow-inner">
        <div
          className="h-2 rounded-full bg-gradient-to-r from-primary/70 to-primary transition-all duration-700"
          style={{ width: `${(score / 10) * 100}%` }}
        />
      </div>
      <span className="text-sm font-bold text-muted-foreground w-6 text-right">{score}</span>
    </div>
  );

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6 h-full overflow-y-auto custom-scrollbar">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Back button */}
      <button
        onClick={() => navigate('/reviews')}
        className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group animate-[fadeInUp_0.4s_ease-out_both]"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Reviews
      </button>

      {/* Header Card */}
      <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-xl shadow-black/5 flex items-start justify-between animate-[fadeInUp_0.6s_ease-out_0.05s_both]">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-inner">
            <FileText size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground capitalize tracking-tight">
              {review.type} Review
            </h1>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground px-3 py-1 bg-secondary/60 rounded-lg border border-border/50">
                <Calendar size={14} />
                <span>{format(new Date(review.period_start), 'MMM d, yyyy')} – {format(new Date(review.period_end), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="p-2.5 rounded-xl hover:bg-secondary text-muted-foreground transition-colors border border-border/50"
              >
                <X size={16} />
              </button>
              <button
                onClick={handleSave}
                disabled={updateReview.isPending}
                className="px-4 py-2.5 text-sm rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/25 disabled:opacity-50 font-bold flex items-center gap-2"
              >
                <Save size={16} /> {updateReview.isPending ? 'Saving...' : 'Save'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleStartEdit}
                className="p-2.5 rounded-xl hover:bg-secondary text-muted-foreground hover:text-foreground transition-all border border-transparent hover:border-border/50"
              >
                <Edit3 size={18} />
              </button>
              <button
                onClick={handleDelete}
                className="p-2.5 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-all border border-transparent hover:border-destructive/20"
              >
                <Trash2 size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Reflection */}
        <div className="md:col-span-2 space-y-4 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
          <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-sm">
            <h2 className="font-bold text-lg text-foreground mb-5 tracking-tight">Reflection</h2>
            {isEditing ? (
              <textarea
                value={editReflection}
                onChange={e => setEditReflection(e.target.value)}
                rows={12}
                className="w-full bg-background/80 border border-border/50 rounded-xl p-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 resize-y font-mono text-sm backdrop-blur-sm"
              />
            ) : (
              <div 
                className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground leading-relaxed font-medium"
                dangerouslySetInnerHTML={{ __html: review.reflection || '<p class="italic opacity-50">No reflection content yet. Click Edit to add your thoughts.</p>' }}
              />
            )}
          </div>
        </div>

        {/* Wellbeing */}
        <div className="space-y-4 animate-[fadeInUp_0.6s_ease-out_0.15s_both]">
          <div className="bg-card/40 backdrop-blur-md border border-border/30 rounded-3xl p-6 shadow-sm">
            <h2 className="font-bold text-xs uppercase tracking-widest text-muted-foreground mb-6">Wellbeing</h2>
            <div className="space-y-6">
              {/* Mood */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-pink-500/10 rounded-lg text-pink-500 border border-pink-500/20">
                      <Heart size={14} />
                    </div>
                    <span className="text-sm font-bold text-foreground">Mood</span>
                  </div>
                  <span className="text-2xl font-extrabold text-primary tabular-nums">
                    {isEditing ? editMood : (review.mood_score ?? '—')}
                  </span>
                </div>
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={editMood}
                      onChange={e => setEditMood(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-xs font-bold text-muted-foreground">
                      <span>1</span><span>10</span>
                    </div>
                  </div>
                ) : review.mood_score ? scoreBar(review.mood_score) : (
                  <p className="text-xs text-muted-foreground/50 italic">Not recorded</p>
                )}
              </div>
              
              {/* Energy */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/20">
                      <Zap size={14} />
                    </div>
                    <span className="text-sm font-bold text-foreground">Energy</span>
                  </div>
                  <span className="text-2xl font-extrabold text-primary tabular-nums">
                    {isEditing ? editEnergy : (review.energy_score ?? '—')}
                  </span>
                </div>
                {isEditing ? (
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={editEnergy}
                      onChange={e => setEditEnergy(Number(e.target.value))}
                      className="w-full accent-primary"
                    />
                    <div className="flex justify-between text-xs font-bold text-muted-foreground">
                      <span>1</span><span>10</span>
                    </div>
                  </div>
                ) : review.energy_score ? scoreBar(review.energy_score) : (
                  <p className="text-xs text-muted-foreground/50 italic">Not recorded</p>
                )}
              </div>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={handleStartEdit}
              className="w-full py-3 rounded-2xl border border-dashed border-border/60 text-sm font-bold text-muted-foreground hover:text-foreground hover:border-primary/30 hover:bg-secondary/30 transition-all duration-300"
            >
              Edit Wellbeing Scores
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
