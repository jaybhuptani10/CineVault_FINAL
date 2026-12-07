import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Pencil, ThumbsUp, Trash2 } from "lucide-react";
import axios from "axios";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { formatDistanceToNow } from "date-fns";
import Avatar from "../UI/Avatar";

const VERDICTS = {
  perfection: { label: "Perfection", emoji: "🎯", cls: "bg-emerald-400/15 text-emerald-200 ring-emerald-400/30" },
  "go-for-it": { label: "Go for it", emoji: "👍", cls: "bg-sky-400/15 text-sky-200 ring-sky-400/30" },
  "time-pass": { label: "Time pass", emoji: "⏰", cls: "bg-amber-400/15 text-amber-200 ring-amber-400/30" },
  skip: { label: "Skip", emoji: "❌", cls: "bg-red-400/15 text-red-200 ring-red-400/30" },
};

/** Reviews and verdicts from philmyyshitt members for one title (movie id or "tv-…" id). */
const UserReviewsComponent = ({ movieId, refreshTrigger, onEdit, emptyHint }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(5);
  const [expanded, setExpanded] = useState({});
  const { user } = useSelector((state) => state.auth);
  const myId = user?.userId || user?.id;

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/movies/reviews/${movieId}`);
      const list = (response.data.reviews || []).filter((r) => r.review || r.rating);
      // Your own review first, then newest
      list.sort((a, b) => {
        const ma = myId && String(a.userId) === String(myId);
        const mb = myId && String(b.userId) === String(myId);
        if (ma !== mb) return ma ? -1 : 1;
        return new Date(b.reviewedAt || 0) - new Date(a.reviewedAt || 0);
      });
      setReviews(list);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [movieId, myId]);

  useEffect(() => {
    if (movieId) fetchReviews();
  }, [movieId, refreshTrigger, fetchReviews]);

  const handleDelete = async () => {
    if (!window.confirm("Delete your review?")) return;
    try {
      await axios.delete(`/movies/review/${movieId}`);
      setReviews((prev) => prev.filter((r) => String(r.userId) !== String(myId)));
      toast.info("Review deleted");
      fetchReviews();
    } catch {
      toast.error("Couldn't delete your review");
    }
  };

  const handleLike = async (reviewUserId) => {
    if (!user) {
      toast.info("Log in to mark reviews as helpful");
      return;
    }
    try {
      const response = await axios.post(`/movies/review/${movieId}/${reviewUserId}/like`);
      const { helpfulCount, isLiked } = response.data;
      setReviews((prev) => prev.map((r) => (r.userId === reviewUserId ? { ...r, helpfulCount, isLiked } : r)));
    } catch {
      toast.error("Couldn't update that");
    }
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="flex gap-4 rounded-2xl border border-white/[0.06] p-5">
            <div className="h-10 w-10 animate-pulse rounded-full bg-white/[0.06]" />
            <div className="flex-1 space-y-2.5">
              <div className="h-3.5 w-40 animate-pulse rounded bg-white/[0.06]" />
              <div className="h-3 w-full animate-pulse rounded bg-white/[0.06]" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-white/[0.06]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/10 px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05]">
          <MessageCircle className="h-5 w-5 text-white/50" />
        </div>
        <p className="mt-4 font-jakarta font-semibold">No reviews yet</p>
        <p className="mt-1 max-w-sm text-sm text-white/45">{emptyHint || "Be the first to share what you thought."}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reviews.slice(0, visible).map((review) => {
        const mine = myId && String(review.userId) === String(myId);
        const v = VERDICTS[review.rating];
        const long = (review.review || "").length > 360;
        const open = expanded[review.userId];
        return (
          <article
            key={review.userId}
            className={`rounded-2xl border p-5 transition ${mine ? "border-rose-400/25 bg-rose-500/[0.04]" : "border-white/[0.07] bg-white/[0.02] hover:border-white/15"}`}
          >
            <div className="flex items-start gap-3.5">
              <Link to={`/profile/${review.userId}`} className="shrink-0">
                <Avatar user={{ userId: review.userId, fullName: review.username, profilePic: review.profilePic }} size="h-10 w-10" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <Link to={`/profile/${review.userId}`} className="truncate text-[14px] font-semibold text-white hover:text-rose-300">
                    {review.username}
                  </Link>
                  {mine && <span className="rounded-full bg-rose-400/15 px-2 py-0.5 text-[11px] font-semibold text-rose-200">You</span>}
                  <span className="text-[12px] text-white/35">
                    {review.reviewedAt ? formatDistanceToNow(new Date(review.reviewedAt), { addSuffix: true }) : "Recently"}
                  </span>
                  {v && (
                    <span className={`ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 ring-inset ${v.cls}`}>
                      <span aria-hidden>{v.emoji}</span> {v.label}
                    </span>
                  )}
                </div>

                {review.review ? (
                  <div className="mt-2.5">
                    <p className={`whitespace-pre-line text-[15px] leading-relaxed text-white/80 ${long && !open ? "line-clamp-4" : ""}`}>{review.review}</p>
                    {long && (
                      <button
                        onClick={() => setExpanded((e) => ({ ...e, [review.userId]: !open }))}
                        className="mt-1 cursor-pointer text-[13px] font-semibold text-white/50 hover:text-white"
                      >
                        {open ? "Show less" : "Read more"}
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] italic text-white/35">Left a verdict without a review.</p>
                )}

                <div className="mt-3.5 flex items-center gap-1.5">
                  {review.review && (
                    <button
                      onClick={() => handleLike(review.userId)}
                      disabled={mine}
                      className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold transition disabled:cursor-default ${
                        review.isLiked ? "bg-white/10 text-white" : "text-white/50 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      <ThumbsUp className={`h-3.5 w-3.5 ${review.isLiked ? "fill-white" : ""}`} />
                      Helpful{review.helpfulCount ? ` · ${review.helpfulCount}` : ""}
                    </button>
                  )}
                  {mine && (
                    <>
                      <button
                        onClick={() => onEdit?.(review.review, review.rating)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold text-white/50 transition hover:bg-white/[0.06] hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={handleDelete}
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[12px] font-semibold text-white/50 transition hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}

      {visible < reviews.length && (
        <button
          onClick={() => setVisible((n) => n + 5)}
          className="w-full cursor-pointer rounded-2xl border border-white/[0.08] py-3 text-sm font-semibold text-white/70 transition hover:bg-white/[0.04] hover:text-white"
        >
          Show more reviews ({reviews.length - visible})
        </button>
      )}
    </div>
  );
};

export default UserReviewsComponent;
