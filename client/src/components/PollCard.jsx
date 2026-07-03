import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/PollCard.css';

function PollCard({ poll }) {
  const totalVotes = poll.totalVotes || 0;

  return (
    <Link to={`/poll/${poll._id}`} className="poll-card">
      <div className="poll-card-header">
        <div className="poll-card-live-dot"></div>
        <span className="poll-card-live-label">LIVE</span>
      </div>
      <h3 className="poll-card-question">{poll.question}</h3>
      <div className="poll-card-footer">
        <span className="poll-card-options">{poll.options?.length || 0} options</span>
        <span className="poll-card-votes">
          {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
        </span>
      </div>
    </Link>
  );
}

export default PollCard;
