export const StatusChip = ({ status }) => {
  const statusConfig = {
    active: { label: 'Active', color: 'bg-green-100 text-green-700', emoji: '🟢' },
    pending_deposit: { label: 'Pending Deposit', color: 'bg-yellow-100 text-yellow-700', emoji: '🟡' },
    in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-700', emoji: '🔵' },
    completed: { label: 'Completed', color: 'bg-purple-100 text-purple-700', emoji: '✅' },
  };

  const config = statusConfig[status] || statusConfig.active;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  );
};

