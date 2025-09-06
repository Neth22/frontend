import React from 'react';

const StatsSection = () => {
  return (
    <section className="py-16 bg-amber-600 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold mb-2">2500+</div>
            <div className="text-amber-100">Daily Active Users</div>
          </div>
          <div>
            <div className="text-4xl font-bold mb-2">15,000+</div>
            <div className="text-amber-100">Books Available</div>
          </div>
          <div>
            <div className="text-4xl font-bold mb-2">95%</div>
            <div className="text-amber-100">User Satisfaction</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StatsSection;