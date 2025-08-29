"use client";

import React, { useState, useEffect } from "react";

const PortfolioManager = ({ coinsList, livePrices }) => {
  const [portfolio, setPortfolio] = useState([]);
  const [newCoin, setNewCoin] = useState(coinsList[0].id);
  const [newAmount, setNewAmount] = useState("");

  // Load portfolio from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("cryptoPortfolio");
    if (stored) setPortfolio(JSON.parse(stored));
  }, []);

  // Save portfolio to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cryptoPortfolio", JSON.stringify(portfolio));
  }, [portfolio]);

  const addToPortfolio = () => {
    if (!newAmount || newAmount <= 0) return;
    setPortfolio([...portfolio, { coinId: newCoin, amount: Number(newAmount) }]);
    setNewAmount("");
  };

  const removeFromPortfolio = (index) => {
    setPortfolio(portfolio.filter((_, i) => i !== index));
  };

  const totalValue = portfolio.reduce(
    (acc, item) => acc + (livePrices[item.coinId]?.usd || 0) * item.amount,
    0
  );

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-lg border border-gray-200 dark:border-slate-700 transition-colors duration-300 mt-6">
      <h3 className="text-xl font-bold mb-4">Manage Portfolio</h3>

      {/* Add Coin */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4 items-center">
        <select
          value={newCoin}
          onChange={(e) => setNewCoin(e.target.value)}
          className="w-full sm:w-40 py-2 px-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-100 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-colors duration-300"
        >
          {coinsList.map((coin) => (
            <option key={coin.id} value={coin.id}>
              {coin.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={0}
          placeholder="Amount"
          value={newAmount}
          onChange={(e) => setNewAmount(e.target.value)}
          className="w-full sm:w-32 pl-3 pr-3 py-2 rounded-lg bg-gray-100 dark:bg-slate-700 text-slate-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-colors duration-300"
        />

        <button
          onClick={addToPortfolio}
          className="px-4 py-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white dark:bg-sky-500 dark:hover:bg-sky-600 font-semibold transition-colors duration-300"
        >
          Add
        </button>
      </div>

      {/* Portfolio Table */}
      {portfolio.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-600">
                <th className="py-2 px-3">Coin</th>
                <th className="py-2 px-3">Amount</th>
                <th className="py-2 px-3">Current Price</th>
                <th className="py-2 px-3">Value</th>
                <th className="py-2 px-3">Remove</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.map((item, idx) => {
                const coinData = livePrices[item.coinId] || { usd: 0 };
                const value = item.amount * coinData.usd;
                return (
                  <tr key={idx} className="border-b border-gray-200 dark:border-slate-600">
                    <td className="py-2 px-3">
                      {coinsList.find((c) => c.id === item.coinId).name}
                    </td>
                    <td className="py-2 px-3">{item.amount}</td>
                    <td className="py-2 px-3">${coinData.usd.toFixed(2)}</td>
                    <td className="py-2 px-3 font-semibold">${value.toFixed(2)}</td>
                    <td className="py-2 px-3">
                      <button
                        onClick={() => removeFromPortfolio(idx)}
                        className="px-2 py-1 rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors duration-300"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Total Value */}
          <p className="mt-4 font-bold text-lg text-slate-800 dark:text-white">
            Total Value: ${totalValue.toFixed(2)}
          </p>
        </div>
      )}
    </div>
  );
};

export default PortfolioManager;
