import { CheckCircle } from 'lucide-react';

export const VerifiedBadge = ({ size = 16 }) => {
  return (
    <span className="inline-flex items-center" title="Verified user">
      <CheckCircle className="text-blue-500" style={{ width: `${size}px`, height: `${size}px` }} />
    </span>
  );
};
