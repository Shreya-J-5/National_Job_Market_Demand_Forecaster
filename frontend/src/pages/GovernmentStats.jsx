import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Landmark, FileSpreadsheet, MapPin, TrendingUp, BarChart3, HelpCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const GovernmentStats = () => {
  const [districtData, setDistrictData] = useState([]);
  
  // Dummy analytics data for Gujarat overall
  const gujaratStats = [
    { label: 'Workforce Size', count: '3.1 Crores' },
    { label: 'Employment Rate', count: '94.8%' },
    { label: 'Average Annual Package', count: '₹4,80,000' },
    { label: 'Growth Sectors Active', count: '15' },
  ];

  useEffect(() => {
    // Generate dummy district metrics list
    setDistrictData([
      { name: 'Ahmedabad', rate: 94.2, unemployed: '5.8%', avgSalary: '₹45,000' },
      { name: 'Surat', rate: 95.8, unemployed: '4.2%', avgSalary: '₹38,000' },
      { name: 'Vadodara', rate: 93.5, unemployed: '6.5%', avgSalary: '₹35,000' },
      { name: 'Rajkot', rate: 92.9, unemployed: '7.1%', avgSalary: '₹32,000' },
      { name: 'Gandhinagar', rate: 96.1, unemployed: '3.9%', avgSalary: '₹48,000' },
      { name: 'Bhavnagar', rate: 91.8, unemployed: '8.2%', avgSalary: '₹28,000' },
      { name: 'Jamnagar', rate: 92.4, unemployed: '7.6%', avgSalary: '₹30,000' },
      { name: 'Kutch', rate: 91.4, unemployed: '8.6%', avgSalary: '₹27,000' },
    ]);
  }, []);

  return (
    <div className="space-y-8">
      {/* Header banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gov-navy flex items-center">
            <Landmark className="w-7 h-7 text-gov-blue mr-2" />
            Gujarat State Employment statistics
          </h1>
          <p className="text-sm text-slate-500 font-semibold mt-1">
            Official public registry statistics and district metrics from the National Employment Exchange.
          </p>
        </div>
      </div>

      {/* Gujarat stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {gujaratStats.map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{stat.label}</span>
            <span className="text-2xl font-extrabold my-1 text-gov-blue">{stat.count}</span>
            <span className="text-[9px] text-slate-400 font-medium">State Census Bureau</span>
          </div>
        ))}
      </div>

      {/* District table listings */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="font-extrabold text-base text-gov-navy flex items-center border-b border-slate-100 pb-3">
          <MapPin className="w-5 h-5 text-gov-blue mr-2" />
          District-wise Employment Index
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-semibold text-slate-700">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-3 px-2">District Name</th>
                <th className="py-3 px-2">Employment Rate (%)</th>
                <th className="py-3 px-2">Unemployment Rate (%)</th>
                <th className="py-3 px-2">Average Monthly Salary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {districtData.map((d, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3.5 px-2 text-slate-900 font-extrabold">{d.name}</td>
                  <td className="py-3.5 px-2 text-gov-green">{d.rate}%</td>
                  <td className="py-3.5 px-2 text-red-500">{d.unemployed}</td>
                  <td className="py-3.5 px-2 text-slate-700">{d.avgSalary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GovernmentStats;
