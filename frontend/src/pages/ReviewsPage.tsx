import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReviews, useCreateReview } from '../hooks/useReviews';
import { format } from 'date-fns';
import { RotateCcw, Plus, Calendar, FileText, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

export const ReviewsPage: React.FC = () => {
  const [filter, setFilter] = useState<string>('weekly');
  const { data: response, isLoading, error } = useReviews(filter);
  const createReview = useCreateReview();
  const navigate = useNavigate();
  
  const reviews = response?.data || [];

  const handleCreateReview = () => {
    // In a real implementation, this would open a modal to select the period and type.
    const now = new Date();
    createReview.mutate({
      type: filter,
      period_start: new Date(now.setDate(now.getDate() - 7)).toISOString(),
      period_end: new Date().toISOString(),
      reflection: '<h3>What went well?</h3><p></p><h3>What could be improved?</h3><p></p>'
    });
  };

  return (
    <div className="p-6 md:p-8 max-w-[1000px] mx-auto w-full space-y-8 flex flex-col h-full relative">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end shrink-0 gap-4 animate-[fadeInUp_0.6s_ease-out_both]">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-primary/10 rounded-xl text-primary shadow-inner">
              <RotateCcw size={24} />
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Reviews
            </h1>
          </div>
          <p className="text-muted-foreground font-medium ml-1">Reflect on your progress and plan ahead.</p>
        </div>
        <button 
          onClick={handleCreateReview}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95 flex items-center gap-2"
        >
          <Plus size={18} strokeWidth={3} /> New {filter.charAt(0).toUpperCase() + filter.slice(1)} Review
        </button>
      </div>

      {/* Segmented Control Filter */}
      <div className="shrink-0 animate-[fadeInUp_0.6s_ease-out_0.1s_both]">
        <div className="inline-flex items-center p-1 bg-secondary/60 rounded-xl border border-border/50 backdrop-blur-sm shadow-inner">
          {['daily', 'weekly', 'monthly', 'quarterly', 'yearly'].map(type => (
            <button 
              key={type}
              onClick={() => setFilter(type)}
              className={cn(
                "px-5 py-2.5 text-sm rounded-lg transition-all duration-300 font-bold capitalize flex items-center gap-2",
                filter === type 
                  ? "bg-background text-foreground shadow-sm shadow-black/5" 
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-8">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i, index) => (
              <div key={i} className="h-28 rounded-2xl bg-secondary/40 backdrop-blur-md border border-border/30 animate-pulse" style={{ animation: `fadeInUp 0.6s ease-out ${0.1 * index}s both` }}></div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-destructive border border-destructive/20 rounded-2xl bg-destructive/5 backdrop-blur-md shadow-lg animate-[fadeInUp_0.6s_ease-out_both] font-medium flex items-center justify-center">
            Failed to load reviews.
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-24 border border-dashed border-border/60 rounded-3xl bg-card/20 backdrop-blur-sm shadow-sm animate-[fadeInUp_0.6s_ease-out_both] flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-secondary/50 rounded-full flex items-center justify-center mb-6 shadow-inner text-muted-foreground">
              <RotateCcw size={32} />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-3 tracking-tight">No {filter} reviews yet</h3>
            <p className="text-muted-foreground font-medium mb-8 max-w-md mx-auto leading-relaxed">
              Take time to reflect on what worked, what didn't, and how you can improve moving forward.
            </p>
            <button 
              onClick={handleCreateReview}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-xl font-bold text-sm inline-flex items-center gap-2 transition-all shadow-xl shadow-primary/25 hover:scale-105 active:scale-95"
            >
              <Plus size={18} strokeWidth={3} />
              Start {filter.charAt(0).toUpperCase() + filter.slice(1)} Review
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {reviews.map((review: any, index: number) => (
              <div 
                key={review.id} 
                onClick={() => navigate(`/reviews/${review.id}`)}
                className="group bg-card/40 backdrop-blur-md border border-border/30 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300 cursor-pointer flex items-center gap-5 relative overflow-hidden"
                style={{ animation: `fadeInUp 0.6s ease-out ${0.05 * index}s both` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center" />
                
                <div className="w-14 h-14 rounded-2xl bg-secondary/60 flex items-center justify-center shrink-0 border border-border/50 group-hover:bg-background group-hover:text-primary transition-colors shadow-inner">
                  <FileText size={24} className="text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[17px] text-foreground group-hover:text-primary transition-colors truncate capitalize flex items-center gap-2">
                    {review.type} Review
                    <span className="text-muted-foreground font-normal text-sm opacity-50">-</span>
                    <span className="text-foreground/80 font-semibold">{format(new Date(review.period_start), 'MMMM d')}</span>
                  </h3>
                  <div className="flex items-center gap-4 mt-2 text-[13px] font-medium text-muted-foreground">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary/50 border border-border/40">
                      <Calendar size={14} />
                      <span>{format(new Date(review.period_start), 'MMM d')} - {format(new Date(review.period_end), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                  <button className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors shadow-sm">
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
