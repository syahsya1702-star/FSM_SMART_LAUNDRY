export function getStatusBadgeStyle(status) {
  switch (status) {
    case 'Available':
      return {
        bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        dot: 'bg-emerald-500',
        cardBorder: 'border-emerald-200 hover:border-emerald-400'
      };
    case 'Standby Alert':
      return {
        bg: 'bg-purple-100 text-purple-900 border-purple-400 animate-pulse',
        dot: 'bg-purple-600',
        cardBorder: 'border-purple-400 ring-2 ring-purple-200'
      };
    case 'In Queue':
    case 'Queued':
      return {
        bg: 'bg-amber-100 text-amber-900 border-amber-300',
        dot: 'bg-amber-500',
        cardBorder: 'border-amber-200 hover:border-amber-400'
      };
    case 'In Use':
    case 'Active':
    case 'Maintenance':
    case 'Cancelled':
    default:
      return {
        bg: 'bg-rose-100 text-rose-800 border-rose-300',
        dot: 'bg-rose-500',
        cardBorder: 'border-rose-200 hover:border-rose-400'
      };
  }
}
