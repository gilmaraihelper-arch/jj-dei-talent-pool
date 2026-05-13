import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  loading?: boolean;
  className?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  glow?: boolean;
}

const variantBgStyles = {
  default: 'bg-slate-50 border-slate-200',
  primary: 'bg-blue-50/50 border-blue-200',
  success: 'bg-emerald-50/50 border-emerald-200',
  warning: 'bg-amber-50/50 border-amber-200',
  danger: 'bg-rose-50/50 border-rose-200',
  info: 'bg-cyan-50/50 border-cyan-200',
};

const iconBgStyles = {
  default: 'bg-slate-100 text-slate-600',
  primary: 'bg-blue-100 text-blue-600',
  success: 'bg-emerald-100 text-emerald-600',
  warning: 'bg-amber-100 text-amber-600',
  danger: 'bg-rose-100 text-rose-600',
  info: 'bg-cyan-100 text-cyan-600',
};

export function KPICard({
  title,
  value,
  subtitle,
  icon,
  trend,
  trendValue,
  loading = false,
  className,
  variant = 'default',
  glow = false,
}: KPICardProps) {
  if (loading) {
    return (
      <Card className={cn("overflow-hidden border-0 shadow-lg", className)}>
        <CardContent className="p-6">
          <Skeleton className="h-4 w-24 mb-4" />
          <Skeleton className="h-10 w-32 mb-2" />
          <Skeleton className="h-3 w-40" />
        </CardContent>
      </Card>
    );
  }

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-emerald-600' : trend === 'down' ? 'text-rose-600' : 'text-slate-500';

  return (
    <Card 
      className={cn(
        "overflow-hidden border-0 shadow-lg card-hover animate-slide-in-up",
        variantBgStyles[variant],
        glow && `glow-${variant === 'primary' ? 'primary' : variant === 'success' ? 'success' : 'warning'}`,
        className
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
            <div className="text-3xl font-bold tracking-tight text-foreground">
              {value}
            </div>
            {(subtitle || trend) && (
              <div className="flex items-center gap-2 mt-2">
                {trend && (
                  <span className={cn("flex items-center text-xs font-medium", trendColor)}>
                    <TrendIcon className="w-3 h-3 mr-1" />
                    {trendValue}
                  </span>
                )}
                {subtitle && (
                  <p className="text-xs text-muted-foreground">{subtitle}</p>
                )}
              </div>
            )}
          </div>
          {icon && (
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
              iconBgStyles[variant]
            )}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Large featured KPI card
interface FeaturedKPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
  gradient?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

const gradientStyles = {
  primary: 'from-blue-600 via-indigo-600 to-violet-600',
  success: 'from-emerald-500 via-teal-500 to-cyan-500',
  warning: 'from-orange-500 via-red-500 to-pink-500',
  danger: 'from-rose-500 via-pink-500 to-fuchsia-500',
  info: 'from-cyan-500 via-blue-500 to-indigo-500',
};

export function FeaturedKPICard({
  title,
  value,
  subtitle,
  icon,
  loading = false,
  className,
  gradient = 'primary',
}: FeaturedKPICardProps) {
  if (loading) {
    return (
      <Card className={cn("overflow-hidden border-0 shadow-xl", className)}>
        <CardContent className="p-8">
          <Skeleton className="h-5 w-32 mb-4" />
          <Skeleton className="h-16 w-48 mb-2" />
          <Skeleton className="h-4 w-56" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={cn(
        "overflow-hidden border-0 shadow-xl card-hover animate-slide-in-up",
        className
      )}
    >
      <div className={cn(
        "h-full p-8 text-white bg-gradient-to-br",
        gradientStyles[gradient]
      )}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-white/80 mb-3">{title}</p>
            <div className="text-5xl font-bold tracking-tight mb-2">
              {value}
            </div>
            {subtitle && (
              <p className="text-sm text-white/70">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
              {icon}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

// Mini stat card for grids
interface MiniStatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
  color?: string;
}

export function MiniStatCard({
  label,
  value,
  icon,
  loading = false,
  className,
  color = 'bg-blue-500',
}: MiniStatCardProps) {
  if (loading) {
    return (
      <div className={cn("flex items-center gap-3 p-4 rounded-xl bg-card border", className)}>
        <Skeleton className="w-10 h-10 rounded-lg" />
        <div>
          <Skeleton className="h-3 w-20 mb-1" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center gap-3 p-4 rounded-xl bg-card border shadow-sm card-hover",
      className
    )}>
      {icon && (
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white", color)}>
          {icon}
        </div>
      )}
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}
