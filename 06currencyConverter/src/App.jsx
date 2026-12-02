// ============================================================================
// 06 - CURRENCY CONVERTER
// ============================================================================
// state: amount, from, to, convertedAmount.
// data:   the custom hook fetches the rate table for `from`.
//
// the bug in the original version:
//   onCurrencyChange={(currency) => setFrom(amount)}
// it ignored the selected currency and set `from` to a number. the fix is
// simply setFrom(currency). small typo, completely broken app.
// ============================================================================

import { useState } from "react";
import { Input } from "./components/index.js";
import useCurrencyInfo from "./hooks/useCurrencyInfo.js";

function App() {
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState("usd");
  const [to, setTo] = useState("inr");
  const [convertedAmount, setConvertedAmount] = useState(0);

  const { data: currencyInfo, loading, error } = useCurrencyInfo(from);
  const options = Object.keys(currencyInfo).sort();

  const convert = () => {
    const rate = currencyInfo[to];
    if (!rate) return;
    setConvertedAmount(Number((amount * rate).toFixed(2)));
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    setAmount(convertedAmount);
    setConvertedAmount(amount);
  };

  return (
    <div
      className="w-full h-screen flex flex-wrap justify-center items-center bg-cover bg-no-repeat"
      style={{
        backgroundImage: `url('https://images.pexels.com/photos/3532540/pexels-photo-3532540.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`,
      }}
    >
      <div className="w-full">
        <div className="w-full max-w-md mx-auto border border-gray-200 rounded-lg p-5 backdrop-blur-sm bg-white/30">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              convert();
            }}
          >
            <div className="w-full mb-1">
              <Input
                label="From"
                amount={amount}
                currencyOptions={options}
                onCurrencyChange={(currency) => {
                  setFrom(currency);
                  setConvertedAmount(0);
                }}
                selectCurrency={from}
                onAmountChange={(next) => {
                  setAmount(Number.isFinite(next) ? Math.max(0, next) : 0);
                }}
              />
            </div>

            <div className="relative w-full h-0.5">
              <button
                type="button"
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white rounded-md bg-blue-600 text-white px-2 py-0.5"
                onClick={swap}
              >
                swap
              </button>
            </div>

            <div className="w-full mt-1 mb-4">
              <Input
                label="To"
                amount={convertedAmount}
                currencyOptions={options}
                onCurrencyChange={(currency) => setTo(currency)}
                selectCurrency={to}
                amountDisable
              />
            </div>

            <button
              type="submit"
              disabled={loading || options.length === 0}
              className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg disabled:opacity-50"
            >
              Convert {from.toUpperCase()} to {to.toUpperCase()}
            </button>

            {loading && <p className="mt-3 text-sm">Loading rates…</p>}
            {error && (
              <p className="mt-3 text-sm text-red-700">
                Could not load rates: {error.message}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default App;
