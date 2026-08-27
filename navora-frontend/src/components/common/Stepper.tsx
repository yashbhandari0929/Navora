import { Check } from 'lucide-react';

interface Step {
  id: string;
  label: string;
  description?: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number; // 0-indexed
}

export const Stepper = ({ steps, currentStep }: StepperProps) => {
  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <div key={step.id} className="flex flex-col items-center relative z-10 w-full">
              <div className="flex items-center w-full">
                {/* Connecting Line (Left) */}
                <div 
                  className={`h-[2px] flex-1 ${index === 0 ? 'bg-transparent' : (isCompleted || isCurrent) ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'}`} 
                />
                
                {/* Circle */}
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm border-2 transition-colors
                    ${isCompleted ? 'bg-blue-600 border-blue-600 text-white' : 
                      isCurrent ? 'bg-white dark:bg-slate-900 border-blue-600 text-blue-600' : 
                      'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                    }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : (index + 1)}
                </div>

                {/* Connecting Line (Right) */}
                <div 
                  className={`h-[2px] flex-1 ${index === steps.length - 1 ? 'bg-transparent' : isCompleted ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-700'}`} 
                />
              </div>
              
              {/* Labels */}
              <div className="text-center mt-3 absolute top-8 w-32 -ml-16 left-1/2">
                <p className={`text-sm font-medium ${isCurrent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'}`}>
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs text-slate-500 hidden sm:block mt-0.5">
                    {step.description}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
