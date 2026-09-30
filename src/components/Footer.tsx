import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-dark text-brand-light text-center py-6 border-t border-brand-border mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-sm text-brand-muted">
          &copy; {new Date().getFullYear()} <span className="text-brand-green font-bold">IMBED SOFTWARE</span>. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
