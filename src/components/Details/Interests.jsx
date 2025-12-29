import React, { useEffect, useState } from "react";
import { getInterestStats } from "../../services/interestService";

const Interests = ({ id }) => {
  const [interestCount, setInterestCount] = useState(null);
  const [isInterested, setIsInterested] = useState(false);
  const [interestLoading, setInterestLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    setInterestLoading(true);

    getInterestStats(id)
      .then((res) => {
        if (!mounted) return;

        setInterestCount(res.data.InterestCount || res.data.interestCount || 0);
        setIsInterested(
          res.data.IsInterested || res.data.isInterested || false
        );
      })
      .catch((err) => {
        console.error("Failed to fetch interest stats", err);
      })
      .finally(() => {
        if (mounted) setInterestLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);
  if (interestLoading) {
    return <div className="text-gray-400">Loading interests...</div>;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-300">
        {interestCount} {interestCount === 1 ? "person" : "people"} interested
      </span>
      {isInterested && <span className="text-green-400 text-sm">(You)</span>}
    </div>
  );
};

export default Interests;
