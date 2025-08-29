"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PortfolioManager from "./components/PortfolioManager";
const coinsList = [
  { id: "bitcoin", name: "Bitcoin", icon: "₿" },
  { id: "ethereum", name: "Ethereum", icon: "Ξ" },
  { id: "cardano", name: "Cardano", icon: "₳" },
  { id: "dogecoin", name: "Dogecoin", icon: "Ð" },
];

const PortfolioCard = ({ crypto, price, change24h, delay }) => {
  const isPositive = change24h >= 0;
  const priceFormatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

  return (
    <motion.div
      className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-lg border border-gray-200 dark:border-slate-700 transition-colors duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <h3 className="text-xl font-bold mb-2 flex items-center">
        <span className="text-2xl mr-2">{crypto.icon}</span> {crypto.name}
      </h3>
      <p className="text-3xl font-light">{priceFormatted}</p>
      <p
        className={`text-sm mt-1 font-semibold ${
          isPositive ? "text-green-500" : "text-red-500"
        }`}
      >
        {isPositive ? "▲" : "▼"} {change24h.toFixed(2)}%
      </p>
    </motion.div>
  );
};

const WhatIfCard = ({
  crypto,
  whatIfAmount,
  setWhatIfAmount,
  selectedDate,
  setSelectedDate,
  historicalPrice,
  whatIfResult,
  handleCalculate,
  isLoading,
  isDarkMode,
}) => {
  const isPositive = whatIfResult && whatIfResult.percentChange >= 0;

  return (
    <motion.div
      className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-lg border border-gray-200 dark:border-slate-700 transition-colors duration-300"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <h3 className="text-xl font-bold mb-4">What If I Invested...</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Simulate your investment in {crypto.name} on a custom date.
      </p>

      <div className="flex flex-col gap-4 mb-4 w-full">
  {/* Investment Amount */}
  <div className="relative w-full">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-600 font-bold">
      $
    </span>
    <input
      type="number"
      min={0}
      value={whatIfAmount}
      onChange={(e) => setWhatIfAmount(e.target.value)}
      placeholder="Amount"
      className="w-full pl-8 pr-3 py-2 rounded-lg bg-gray-100 dark:bg-slate-700 text-slate-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-colors duration-300"
    />
  </div>

  {/* Date Selector */}
  <div className="w-full">
    <input
      type="date"
      value={selectedDate}
      onChange={(e) => setSelectedDate(e.target.value)}
      className="w-full py-2 px-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-100 dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 transition-colors duration-300"
      max={new Date().toISOString().split("T")[0]}
    />
  </div>

  {/* Calculate Button */}
  <motion.button
    onClick={handleCalculate}
    className={`w-full px-6 py-2 rounded-full font-semibold shadow-md active:scale-95 transition-all ${
      isDarkMode
        ? "bg-sky-500 hover:bg-sky-600 text-white"
        : "bg-blue-500 hover:bg-blue-600 text-white"
    }`}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    disabled={isLoading}
  >
    {isLoading ? "Loading..." : "Calculate"}
  </motion.button>
</div>


      {/* Results */}
      {whatIfResult && (
        <motion.div
          className="mt-4 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Historical price on {whatIfResult.date}:{" "}
            <span className="font-bold text-slate-800 dark:text-white">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(historicalPrice)}
            </span>
          </p>
          <p className="text-2xl mt-2 font-bold">
            Today's Value:{" "}
            <span
              className={`ml-2 ${
                isPositive ? "text-green-500" : "text-red-500"
              }`}
            >
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(whatIfResult.todayValue)}
            </span>
          </p>
          <p
            className={`text-lg font-semibold ${
              isPositive ? "text-green-500" : "text-red-500"
            }`}
          >
            ({isPositive ? "+" : ""}
            {whatIfResult.percentChange.toFixed(2)}%)
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

const App = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [bgColor, setBgColor] = useState("#f8fafc");
  const [livePrices, setLivePrices] = useState({});
  const [whatIfAmount, setWhatIfAmount] = useState("1000"); // keep as string
  const [whatIfResult, setWhatIfResult] = useState(null);
  const [historicalPrice, setHistoricalPrice] = useState(null);
  const [selectedCoin, setSelectedCoin] = useState(coinsList[0].id);
  const [selectedDate, setSelectedDate] = useState(
    new Date(new Date().setFullYear(new Date().getFullYear() - 1))
      .toISOString()
      .split("T")[0]
  );
  const [isLoading, setIsLoading] = useState(false);

  // Apply dark/light mode + background
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDarkMode);
    document.body.style.backgroundColor = bgColor;
  }, [isDarkMode, bgColor]);

  // Fetch live prices
  const fetchLivePrices = async () => {
    try {
      const ids = coinsList.map((c) => c.id).join(",");
      const resp = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
      );
      const data = await resp.json();
      setLivePrices(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchLivePrices();
    const interval = setInterval(fetchLivePrices, 60000);
    return () => clearInterval(interval);
  }, []);

  // Calculate "what if" investment
  const handleCalculate = async () => {
    const amount = Number(whatIfAmount);
    if (!amount || amount <= 0) return alert("Enter a valid amount.");

    setIsLoading(true);
    setWhatIfResult(null);

    try {
      const [year, month, day] = selectedDate.split("-");
      const formattedDate = `${day}-${month}-${year}`;
      const resp = await fetch(
        `https://api.coingecko.com/api/v3/coins/${selectedCoin}/history?date=${formattedDate}`
      );
      const data = await resp.json();
      if (!data?.market_data?.current_price?.usd)
        throw new Error("Historical price not available.");
      setHistoricalPrice(data.market_data.current_price.usd);

      const todayPrice = livePrices[selectedCoin]?.usd || 0;
      const todayValue = (amount / data.market_data.current_price.usd) * todayPrice;
      const percentChange =
        ((todayPrice - data.market_data.current_price.usd) /
          data.market_data.current_price.usd) *
        100;

      setWhatIfResult({
        todayValue,
        percentChange,
        date: selectedDate,
      });
    } catch (err) {
      console.error(err);
      alert("Failed to fetch historical price.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-500">
      <div className="container mx-auto p-4 md:p-8">
        {/* Header */}
        <motion.header
          className="text-center mb-8"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 dark:text-white transition-colors duration-500 mb-2">
            Crypto Portfolio Simulator
          </h1>
          <p className="text-lg text-slate-600 dark:text-gray-300 transition-colors duration-500">
            Track multiple coins and simulate investments on any date.
          </p>
        </motion.header>

        {/* Background Color Picker */}
        <div className="mb-6 flex items-center gap-4">
          <label className="font-semibold text-slate-700 dark:text-gray-300">
            Background:
          </label>
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="w-12 h-12 rounded-lg border border-gray-300 dark:border-slate-600 cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {coinsList.map((coin, i) => (
            <PortfolioCard
              key={coin.id}
              crypto={coin}
              price={livePrices[coin.id]?.usd || 0}
              change24h={livePrices[coin.id]?.usd_24h_change || 0}
              delay={0.2 + i * 0.1}
            />
          ))}

          <WhatIfCard
            crypto={coinsList.find((c) => c.id === selectedCoin)}
            whatIfAmount={whatIfAmount}
            setWhatIfAmount={setWhatIfAmount}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            historicalPrice={historicalPrice}
            whatIfResult={whatIfResult}
            handleCalculate={handleCalculate}
            isLoading={isLoading}
            isDarkMode={isDarkMode}
          />
          {/* Portfolio Manager */}
<PortfolioManager coinsList={coinsList} livePrices={livePrices} />

          {/* Coin selector */}
          <div className="mt-4 flex gap-4 flex-wrap">
            {coinsList.map((coin) => (
              <button
                key={coin.id}
                onClick={() => setSelectedCoin(coin.id)}
                className={`px-4 py-2 rounded-full font-semibold transition-colors ${
                  selectedCoin === coin.id
                    ? "bg-blue-500 text-white dark:bg-sky-500"
                    : "bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-white"
                }`}
              >
                {coin.name}
              </button>
            ))}
          </div>
        </div>

        {/* Dark mode toggle */}
        <motion.button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`fixed bottom-8 right-8 p-4 rounded-full shadow-2xl z-50 transition-colors duration-300 transform hover:scale-110 ${
            isDarkMode ? "bg-white text-gray-800" : "bg-slate-800 text-white"
          }`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
        >
          {isDarkMode ? "☀️" : "🌙"}
        </motion.button>
      </div>
    </div>
  );
};

export default App;
