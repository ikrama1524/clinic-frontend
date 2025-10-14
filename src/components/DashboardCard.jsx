// DashboardCard component for modern dashboard metrics

const DashboardCard = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  trendValue, 
  gradient,
  isLoading = false 
}) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-green-600';
    if (trend === 'down') return 'text-red-600';
    return 'text-gray-600';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return '↗';
    if (trend === 'down') return '↘';
    return '→';
  };

  return (
    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${gradient} p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105`}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 h-16 w-16 rotate-45 bg-white bg-opacity-10"></div>
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="rounded-lg bg-white bg-opacity-20 p-3">
            <Icon className="h-6 w-6" />
          </div>
          {trend && (
            <div className={`flex items-center text-sm ${getTrendColor()}`}>
              <span className="mr-1">{getTrendIcon()}</span>
              <span className="font-medium">{trendValue}</span>
            </div>
          )}
        </div>
        
        <div>
          <h3 className="text-sm font-medium text-white text-opacity-90 mb-1">
            {title}
          </h3>
          {isLoading ? (
            <div className="flex items-center">
              <div className="animate-pulse h-8 w-20 bg-white bg-opacity-20 rounded"></div>
            </div>
          ) : (
            <>
              <p className="text-2xl font-bold mb-1">{value}</p>
              {subtitle && (
                <p className="text-sm text-white text-opacity-75">{subtitle}</p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;