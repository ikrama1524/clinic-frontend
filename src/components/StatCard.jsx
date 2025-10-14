// StatCard component for secondary statistics

const StatCard = ({ 
  icon: Icon, 
  title, 
  value, 
  change, 
  changeType = 'neutral',
  bgColor = 'bg-white',
  iconColor = 'text-blue-600',
  isLoading = false 
}) => {
  const getChangeColor = () => {
    switch (changeType) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getChangeIcon = () => {
    switch (changeType) {
      case 'positive': return '↗';
      case 'negative': return '↘';
      default: return '→';
    }
  };

  return (
    <div className={`${bgColor} rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 hover:border-gray-200`}>
      <div className="flex items-center justify-between">
        <div className={`p-3 rounded-lg bg-gray-50 ${iconColor}`}>
          <Icon className="h-6 w-6" />
        </div>
        {change && (
          <div className={`flex items-center text-sm ${getChangeColor()}`}>
            <span className="mr-1">{getChangeIcon()}</span>
            <span className="font-medium">{change}</span>
          </div>
        )}
      </div>
      
      <div className="mt-4">
        <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
        {isLoading ? (
          <div className="animate-pulse h-8 w-16 bg-gray-200 rounded"></div>
        ) : (
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        )}
      </div>
    </div>
  );
};

export default StatCard;