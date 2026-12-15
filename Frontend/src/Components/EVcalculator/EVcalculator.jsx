
import React, { useMemo, useState } from "react";
import "./EVcalculator.css";

const EVcalculator = () => {
  const [dailyKm, setDailyKm] = useState(40);
  const [evEfficiency, setEvEfficiency] = useState(7);
  const [electricityRate, setElectricityRate] = useState(8);
  const [petrolMileage, setPetrolMileage] = useState(18);
  const [petrolPrice, setPetrolPrice] = useState(105);
  const [chargingLoss, setChargingLoss] = useState(10);
  const [activePeriod, setActivePeriod] = useState("monthly");

  const results = useMemo(() => {
    const days = 30;
    const yearlyDays = 365;

    const effectiveEfficiency =
      evEfficiency * (1 - chargingLoss / 100);

    const dailyEnergy = dailyKm / effectiveEfficiency;
    const dailyElectricCost = dailyEnergy * electricityRate;
    const dailyPetrolCost = (dailyKm / petrolMileage) * petrolPrice;

    const monthlyEvCost = dailyElectricCost * days;
    const monthlyPetrolCost = dailyPetrolCost * days;
    const monthlySavings = monthlyPetrolCost - monthlyEvCost;

    const yearlyEvCost = dailyElectricCost * yearlyDays;
    const yearlyPetrolCost = dailyPetrolCost * yearlyDays;
    const yearlySavings = yearlyPetrolCost - yearlyEvCost;

    return {
      dailyEnergy,
      dailyElectricCost,
      dailyPetrolCost,
      monthlyEvCost,
      monthlyPetrolCost,
      monthlySavings,
      yearlyEvCost,
      yearlyPetrolCost,
      yearlySavings,
      monthlyEnergy: dailyEnergy * days,
      yearlyEnergy: dailyEnergy * yearlyDays,
      savingsPercentage:
        monthlyPetrolCost > 0
          ? (monthlySavings / monthlyPetrolCost) * 100
          : 0,
    };
  }, [
    dailyKm,
    evEfficiency,
    electricityRate,
    petrolMileage,
    petrolPrice,
    chargingLoss,
  ]);

  const formatCurrency = (value) =>
    `₹${Math.max(0, value).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`;

  const selectedSavings =
    activePeriod === "monthly"
      ? results.monthlySavings
      : results.yearlySavings;

  const selectedEvCost =
    activePeriod === "monthly"
      ? results.monthlyEvCost
      : results.yearlyEvCost;

  const selectedPetrolCost =
    activePeriod === "monthly"
      ? results.monthlyPetrolCost
      : results.yearlyPetrolCost;

  const selectedEnergy =
    activePeriod === "monthly"
      ? results.monthlyEnergy
      : results.yearlyEnergy;

  const updateValue = (setter) => (event) => {
    setter(Number(event.target.value));
  };

  return (
    <section className="evcalc">
      <div className="evcalc__container">

        {/* HEADER */}
        <div className="evcalc__heading">
          <div className="evcalc__eyebrow">
            <span className="evcalc__eyebrow-line"></span>
            SMART EV COST ESTIMATOR
            <span className="evcalc__eyebrow-line"></span>
          </div>

          <h2>
            Calculate Your EV Savings
            <span> Before You Make the Switch.</span>
          </h2>

          <p>
            Discover how much you can save by switching from a petrol
            vehicle to an electric vehicle. Adjust your driving habits
            and energy costs to get a personalised estimate.
          </p>
        </div>

        {/* MAIN CALCULATOR */}
        <div className="evcalc__layout">

          {/* INPUT PANEL */}
          <div className="evcalc__input-panel">
            <div className="evcalc__panel-heading">
              <div>
                <span className="evcalc__step">01 / YOUR DETAILS</span>
                <h3>Driving & Energy Inputs</h3>
                <p>Adjust the values to match your daily usage.</p>
              </div>

              <div className="evcalc__heading-icon">⚡</div>
            </div>

            {/* DAILY DISTANCE */}
            <div className="evcalc__field">
              <div className="evcalc__field-top">
                <label>Daily Driving Distance</label>
                <div className="evcalc__value">
                  {dailyKm} <small>km</small>
                </div>
              </div>

              <input
                type="range"
                min="5"
                max="200"
                step="5"
                value={dailyKm}
                onChange={updateValue(setDailyKm)}
                style={{
                  "--range-progress": `${((dailyKm - 5) / 195) * 100}%`,
                }}
              />

              <div className="evcalc__range-labels">
                <span>5 km</span>
                <span>200 km</span>
              </div>
            </div>

            {/* EV EFFICIENCY */}
            <div className="evcalc__field">
              <div className="evcalc__field-top">
                <label>EV Efficiency</label>
                <div className="evcalc__value">
                  {evEfficiency} <small>km / kWh</small>
                </div>
              </div>

              <input
                type="range"
                min="3"
                max="12"
                step="0.5"
                value={evEfficiency}
                onChange={updateValue(setEvEfficiency)}
                style={{
                  "--range-progress": `${((evEfficiency - 3) / 9) * 100}%`,
                }}
              />

              <div className="evcalc__range-labels">
                <span>3 km/kWh</span>
                <span>12 km/kWh</span>
              </div>
            </div>

            {/* ELECTRICITY RATE */}
            <div className="evcalc__field">
              <div className="evcalc__field-top">
                <label>Electricity Tariff</label>
                <div className="evcalc__value">
                  ₹{electricityRate} <small>/ kWh</small>
                </div>
              </div>

              <input
                type="range"
                min="3"
                max="20"
                step="0.5"
                value={electricityRate}
                onChange={updateValue(setElectricityRate)}
                style={{
                  "--range-progress": `${((electricityRate - 3) / 17) * 100}%`,
                }}
              />

              <div className="evcalc__range-labels">
                <span>₹3</span>
                <span>₹20</span>
              </div>
            </div>

            <div className="evcalc__field-divider"></div>

            <div className="evcalc__comparison-heading">
              <div>
                <span className="evcalc__step">02 / COMPARISON</span>
                <h3>Petrol Vehicle Details</h3>
              </div>
              <span className="evcalc__petrol-icon">⛽</span>
            </div>

            {/* PETROL MILEAGE */}
            <div className="evcalc__field">
              <div className="evcalc__field-top">
                <label>Petrol Vehicle Mileage</label>
                <div className="evcalc__value">
                  {petrolMileage} <small>km / litre</small>
                </div>
              </div>

              <input
                type="range"
                min="8"
                max="35"
                step="1"
                value={petrolMileage}
                onChange={updateValue(setPetrolMileage)}
                style={{
                  "--range-progress": `${((petrolMileage - 8) / 27) * 100}%`,
                }}
              />

              <div className="evcalc__range-labels">
                <span>8 km/l</span>
                <span>35 km/l</span>
              </div>
            </div>

            {/* PETROL PRICE */}
            <div className="evcalc__field">
              <div className="evcalc__field-top">
                <label>Petrol Price</label>
                <div className="evcalc__value">
                  ₹{petrolPrice} <small>/ litre</small>
                </div>
              </div>

              <input
                type="range"
                min="80"
                max="130"
                step="1"
                value={petrolPrice}
                onChange={updateValue(setPetrolPrice)}
                style={{
                  "--range-progress": `${((petrolPrice - 80) / 50) * 100}%`,
                }}
              />

              <div className="evcalc__range-labels">
                <span>₹80</span>
                <span>₹130</span>
              </div>
            </div>

            {/* CHARGING LOSS */}
            <div className="evcalc__field evcalc__loss-field">
              <div className="evcalc__field-top">
                <label>Charging Energy Loss</label>
                <div className="evcalc__value">
                  {chargingLoss}<small>%</small>
                </div>
              </div>

              <input
                type="range"
                min="0"
                max="20"
                step="1"
                value={chargingLoss}
                onChange={updateValue(setChargingLoss)}
                style={{
                  "--range-progress": `${(chargingLoss / 20) * 100}%`,
                }}
              />

              <div className="evcalc__range-labels">
                <span>0%</span>
                <span>20%</span>
              </div>
            </div>

            <div className="evcalc__input-note">
              <span>ⓘ</span>
              These are estimated values. Actual costs may vary depending
              on driving conditions, vehicle performance and electricity rates.
            </div>
          </div>

          {/* RESULT PANEL */}
          <div className="evcalc__result-panel">
            <div className="evcalc__result-top">
              <div>
                <span className="evcalc__step">03 / YOUR RESULTS</span>
                <h3>Your EV Savings</h3>
                <p>Compare your estimated running costs.</p>
              </div>

              <div className="evcalc__result-bolt">⚡</div>
            </div>

            {/* SAVINGS CARD */}
            <div className="evcalc__savings-card">
              <div className="evcalc__savings-decoration evcalc__decoration-one"></div>
              <div className="evcalc__savings-decoration evcalc__decoration-two"></div>

              <div className="evcalc__savings-card-top">
                <span>YOUR ESTIMATED SAVINGS</span>
                <span className="evcalc__saving-tag">
                  {results.savingsPercentage > 0
                    ? `${Math.round(results.savingsPercentage)}% LESS`
                    : "COST COMPARISON"}
                </span>
              </div>

              <div className="evcalc__period-switch">
                <button
                  className={activePeriod === "monthly" ? "active" : ""}
                  onClick={() => setActivePeriod("monthly")}
                >
                  Monthly
                </button>
                <button
                  className={activePeriod === "yearly" ? "active" : ""}
                  onClick={() => setActivePeriod("yearly")}
                >
                  Yearly
                </button>
              </div>

              <div className="evcalc__saving-amount" key={`${activePeriod}-${selectedSavings}`}>
                {formatCurrency(Math.abs(selectedSavings))}
              </div>

              <div className="evcalc__saving-caption">
                {selectedSavings >= 0
                  ? "Estimated money saved with an EV"
                  : "Estimated additional EV running cost"}
              </div>

              <div className="evcalc__savings-footer">
                <div>
                  <span>EV COST</span>
                  <strong>{formatCurrency(selectedEvCost)}</strong>
                </div>
                <div className="evcalc__savings-footer-divider"></div>
                <div>
                  <span>PETROL COST</span>
                  <strong>{formatCurrency(selectedPetrolCost)}</strong>
                </div>
              </div>
            </div>

            {/* COST COMPARISON */}
            <div className="evcalc__cost-section">
              <div className="evcalc__cost-title">
                <h4>Running Cost Comparison</h4>
                <span>{activePeriod === "monthly" ? "30 DAYS" : "365 DAYS"}</span>
              </div>

              <div className="evcalc__cost-row">
                <div className="evcalc__cost-label">
                  <span className="evcalc__cost-dot ev"></span>
                  <span>Electric Vehicle</span>
                  <strong>{formatCurrency(selectedEvCost)}</strong>
                </div>

                <div className="evcalc__cost-track">
                  <div
                    className="evcalc__cost-fill ev"
                    style={{
                      width: `${Math.max(
                        2,
                        (selectedEvCost /
                          Math.max(selectedEvCost, selectedPetrolCost, 1)) *
                          100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="evcalc__cost-row">
                <div className="evcalc__cost-label">
                  <span className="evcalc__cost-dot petrol"></span>
                  <span>Petrol Vehicle</span>
                  <strong>{formatCurrency(selectedPetrolCost)}</strong>
                </div>

                <div className="evcalc__cost-track">
                  <div
                    className="evcalc__cost-fill petrol"
                    style={{
                      width: `${Math.max(
                        2,
                        (selectedPetrolCost /
                          Math.max(selectedEvCost, selectedPetrolCost, 1)) *
                          100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="evcalc__stats">
              <div className="evcalc__stat">
                <div className="evcalc__stat-icon">⚡</div>
                <div>
                  <span>Energy Required</span>
                  <strong>{selectedEnergy.toFixed(1)} kWh</strong>
                </div>
              </div>

              <div className="evcalc__stat">
                <div className="evcalc__stat-icon">🚗</div>
                <div>
                  <span>Daily EV Cost</span>
                  <strong>{formatCurrency(results.dailyElectricCost)}</strong>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="evcalc__cta">
              <div className="evcalc__cta-content">
                <span>POWER YOUR JOURNEY</span>
                <h4>Ready to Switch to Smarter Driving?</h4>
                <p>
                  Explore reliable EV charging solutions for your home
                  or business with Solarex.
                </p>
              </div>

              <a
                href="/contact"
                className="evcalc__cta-button"
              >
                Explore EV Solutions
                <span>↗</span>
              </a>
            </div>

          </div>
        </div>

        {/* BOTTOM NOTE */}
        <div className="evcalc__bottom-note">
          <span>✦</span>
          <p>
            Drive smarter. Spend less. Move towards a cleaner energy future
            with <strong>Solarex.</strong>
          </p>
        </div>

      </div>
    </section>
  );
};

export default EVcalculator;
