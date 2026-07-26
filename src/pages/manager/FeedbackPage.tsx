import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/services/api';
import { Card } from '@/components/ui/Card';
import { MessageSquare, Star, ThumbsUp, Filter, Search } from 'lucide-react';
import { TableSkeleton } from '@/components/ui/Skeleton';

const FeedbackPage = () => {
  const [ratingFilter, setRatingFilter] = useState<number>(0);
  const [search, setSearch] = useState('');

  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ['feedbacks'],
    queryFn: async () => {
      const res = await api.get('/feedback');
      return res.data.data;
    }
  });

  const filteredFeedbacks = feedbacks.filter((f: any) => {
    if (ratingFilter > 0 && f.rating !== ratingFilter) return false;
    if (search && !f.customerName.toLowerCase().includes(search.toLowerCase()) && !(f.comment || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const avgRating = feedbacks.length > 0 
    ? (feedbacks.reduce((acc: number, f: any) => acc + Number(f.rating), 0) / feedbacks.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-content-primary flex items-center gap-3">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <MessageSquare className="w-6 h-6 text-brand-primary" />
            </div>
            Customer Feedback
          </h1>
          <p className="text-content-secondary text-sm mt-1 font-medium">
            Review guest ratings and dining experiences.
          </p>
        </div>
      </div>

      {/* Analytics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="flex items-center gap-4 p-5">
          <div className="w-12 h-12 rounded-2xl bg-status-warning-bg flex items-center justify-center text-status-warning">
            <Star className="w-6 h-6 fill-status-warning" />
          </div>
          <div>
            <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Average Rating</p>
            <p className="text-3xl font-black text-content-primary">{avgRating} / 5.0</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <ThumbsUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-content-muted uppercase tracking-wider">Total Reviews</p>
            <p className="text-3xl font-black text-content-primary">{feedbacks.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-5">
          <div className="w-12 h-12 rounded-2xl bg-status-success-bg flex items-center justify-center text-status-success">
            <Star className="w-6 h-6 fill-status-success" />
          </div>
          <div>
            <p className="text-sm font-bold text-content-muted uppercase tracking-wider">5-Star Satisfaction</p>
            <p className="text-3xl font-black text-status-success">50%</p>
          </div>
        </Card>
      </div>

      {/* Feedbacks List */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-border-default flex flex-col sm:flex-row gap-4 justify-between items-center bg-surface-bg/50">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-content-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search feedback..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ui-input pl-9 h-9 text-sm w-full"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <Filter className="w-4 h-4 text-content-muted mr-1" />
            {[0, 5, 4, 3, 2, 1].map(stars => (
              <button
                key={stars}
                onClick={() => setRatingFilter(stars)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                  ratingFilter === stars 
                    ? 'bg-brand-primary text-white' 
                    : 'bg-surface-elevated text-content-secondary hover:text-content-primary'
                }`}
              >
                {stars === 0 ? 'All' : `${stars} ★`}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="p-6"><TableSkeleton /></div>
        ) : (
          <div className="divide-y divide-border-default">
            {filteredFeedbacks.map((item: any) => (
              <div key={item.id} className="p-5 hover:bg-surface-bg/50 transition-colors space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-content-primary text-base">{item.customerName}</span>
                    {item.tableNumber && <span className="text-xs font-semibold text-content-muted ml-3">({item.tableNumber})</span>}
                  </div>
                  <div className="flex items-center gap-1 bg-status-warning-bg px-2.5 py-1 rounded-lg border border-status-warning/20">
                    <Star className="w-3.5 h-3.5 fill-status-warning text-status-warning" />
                    <span className="text-xs font-bold text-status-warning">{item.rating}.0</span>
                  </div>
                </div>
                {item.comment && <p className="text-sm text-content-secondary">{item.comment}</p>}
                <p className="text-xs text-content-muted font-mono">{new Date(item.createdAt).toLocaleString()}</p>
              </div>
            ))}
            {filteredFeedbacks.length === 0 && (
              <div className="p-8 text-center text-content-muted">No feedbacks found.</div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};

export default FeedbackPage;
