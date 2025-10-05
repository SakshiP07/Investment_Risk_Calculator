
export function calculateRisk({ investmentAmount, riskTolerance, volatility, timeHorizonYears }) {
  // Validate and normalize inputs
  const amountFactor = Math.log10(Math.max(1, Number(investmentAmount) || 0));
  const volFactor = Math.min(3, Math.max(0.5, Number(volatility) || 0.5));
  const horizonFactor = Math.min(30, Math.max(1, Number(timeHorizonYears) || 1));
  const tolerance = Math.min(10, Math.max(1, Number(riskTolerance) || 1));

  const horizonDampen = Math.max(0.5, 1 - horizonFactor / 50); // longer horizon -> slightly lower risk

  
  function computeRisk(stocksPercent) {
    const bondsPercent = Math.max(0, 100 - stocksPercent - 10); // keep ~10% cash
    const cashPercent = 100 - stocksPercent - bondsPercent;

    const stocksRisk = (stocksPercent / 100) * volFactor * 1.5;
    const bondsRisk = (bondsPercent / 100) * (volFactor * 0.5);

    const baseRisk = (stocksRisk + bondsRisk) * (amountFactor / 3);
    return Math.max(1, Math.min(10, baseRisk * horizonDampen * 10));
  }


  //Binary search implemeted to find optimal stock percentage
  let low = 0, high = 100, best = 50;
  for (let i = 0; i < 20; i++) { 
    const mid = (low + high) / 2;
    const riskAtMid = computeRisk(mid);

    if (riskAtMid < tolerance) {
      low = mid;
    } else {
      high = mid;
    }


    if (Math.abs(riskAtMid - tolerance) < Math.abs(computeRisk(best) - tolerance)) {
      best = mid;
    }
  }

  const stocks = Math.round(best);
  const cashReserve = Math.min(15, Math.max(5, Math.round(15 - (stocks / 100) * 10)));
  const bonds = Math.max(0, 100 - stocks - cashReserve);
  const cash = 100 - stocks - bonds;

  
  const riskScore = Number(computeRisk(stocks).toFixed(2));

  let category = 'Moderate';
  if (riskScore < 4) category = 'Conservative';
  else if (riskScore > 7) category = 'Aggressive';

  return {
    riskScore,
    recommendedAllocation: { stocks, bonds, cash },
    category,
  };
}

export async function handleCalculate(req, res) {
  try {
    const { investmentAmount, riskTolerance, volatility, timeHorizonYears, userId } = req.body;
    if ([investmentAmount, riskTolerance, volatility, timeHorizonYears].some(v => v === undefined)) {
      return res.status(400).json({ message: 'Missing required parameters' });
    }
    const result = calculateRisk({ investmentAmount, riskTolerance, volatility, timeHorizonYears });

    // If userId provided, store in history
    if (userId) {
      const { User } = await import('../models/UserModel.js');
      await User.findByIdAndUpdate(
        userId,
        {
          $push: {
            calculations: {
              inputs: { investmentAmount, riskTolerance, volatility, timeHorizonYears },
              result,
            },
          },
        },
        { new: true }
      );
    }

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}

export async function handleHistory(req, res) {
  try {
    const userId = req.params.userId;
    const { User } = await import('../models/UserModel.js');
    const user = await User.findById(userId).select('calculations');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.calculations.sort((a, b) => b.createdAt - a.createdAt));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
}
