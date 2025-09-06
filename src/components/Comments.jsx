import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import StarRating from './StarRating';
import {
  MessageCircle,
  Send,
  Heart,
  Reply,
  MoreHorizontal,
  Flag,
  Edit,
  Trash2,
  Crown,
  User,
  Star
} from 'lucide-react';

const Comments = ({ 
  bookId, 
  comments = [], 
  onAddReview,
  canAddReview = false,
  currentUser = null
}) => {
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    if (!newRating || submitting) return;
    
    setSubmitting(true);
    try {
      await onAddReview(newRating, newComment);
      setNewRating(0);
      setNewComment('');
      setShowReviewForm(false);
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <MessageCircle className="h-5 w-5 mr-2" />
          Reviews & Comments
        </h3>
        <div className="flex items-center space-x-2">
          {canAddReview && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReviewForm(!showReviewForm)}
            >
              <Star className="h-4 w-4 mr-2" />
              Rate & Review
            </Button>
          )}
        </div>
      </div>

      {/* Review Form */}
      {showReviewForm && (
        <div className="border rounded-lg p-4 mb-6 bg-blue-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Rate & Review this book</h4>
            {!canAddReview && (
              <div className="flex items-center text-amber-600 text-sm">
                <Crown className="h-4 w-4 mr-1" />
                Premium Only
              </div>
            )}
          </div>
          
          {/* Rating Section - Required */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating <span className="text-red-500">*</span>
            </label>
            <StarRating
              rating={newRating}
              onRatingChange={setNewRating}
              readonly={!canAddReview}
              size="lg"
            />
          </div>

          {/* Comment Section - Optional */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Review (Optional)
            </label>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={canAddReview ? "Share your thoughts about this book..." : "Upgrade to premium to add reviews"}
              className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows="3"
              disabled={!canAddReview}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setShowReviewForm(false);
                setNewRating(0);
                setNewComment('');
              }}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleSubmitReview}
              disabled={!newRating || submitting || !canAddReview}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Star className="h-4 w-4 mr-2" />
              {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>No reviews or comments yet.</p>
            <p className="text-sm">Be the first to share your thoughts!</p>
          </div>
        ) : (
          comments.map((comment, index) => (
            <div key={index} className="border-b border-gray-100 pb-4 last:border-b-0">
              <div className="flex items-start space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={comment.user?.avatar} />
                  <AvatarFallback className="bg-blue-100 text-blue-600">
                    {comment.userId?.userName || comment.user?.name ? getInitials(comment.userId?.userName || comment.user?.name) : <User className="h-4 w-4" />}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-gray-900">
                        {comment.userId?.userName || comment.user?.name || 'Anonymous User'}
                      </h4>
                      {(comment.userId?.isPremium || comment.user?.isPremium) && (
                        <Crown className="h-4 w-4 text-amber-500" />
                      )}
                      {comment.rating && (
                        <StarRating 
                          rating={comment.rating} 
                          readonly 
                          size="sm"
                        />
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDate(comment.createdAt)}
                    </span>
                  </div>
                  
                  {comment.comment && (
                    <p className="mt-2 text-gray-700 leading-relaxed">
                      {comment.comment}
                    </p>
                  )}
                  
                  {comment.rating && !comment.comment && (
                    <p className="mt-2 text-gray-600 italic">
                      Rated this book {comment.rating}/5 stars
                    </p>
                  )}
                  
                  <div className="flex items-center space-x-4 mt-3">
                    <button className="flex items-center space-x-1 text-gray-500 hover:text-red-500 transition-colors">
                      <Heart className="h-4 w-4" />
                      <span className="text-sm">{comment.likes || 0}</span>
                    </button>
                    <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-500 transition-colors">
                      <Reply className="h-4 w-4" />
                      <span className="text-sm">Reply</span>
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      
      {!canAddReview && comments.length === 0 && (
        <div className="text-center py-4 bg-amber-50 rounded-lg mt-4">
          <Crown className="h-8 w-8 mx-auto mb-2 text-amber-500" />
          <p className="text-amber-800 font-medium">Upgrade to Premium</p>
          <p className="text-amber-600 text-sm">Rate and review books to join the conversation</p>
        </div>
      )}
    </div>
  );
};

export default Comments;