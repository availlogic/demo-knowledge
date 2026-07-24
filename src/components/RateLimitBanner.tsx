import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';

export const RateLimitBanner: React.FC = () => {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 my-4 shadow-sm">
      <div className="flex items-start space-x-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-xs md:text-sm font-bold text-amber-900 mb-1">
            Demo Rate Limit Reached (20 Requests / Hour)
          </h4>
          <p className="text-xs text-amber-800 leading-relaxed mb-3">
            You have reached the maximum hourly demo allowance for your IP address. To test without limits or deploy a dedicated knowledge assistant for your organization, speak with our team.
          </p>
          <a
            href="https://availlogic.com/book"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-3 py-1.5 rounded-lg transition-colors shadow-xs"
          >
            <span>Book Consultation for Unlimited Access</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
