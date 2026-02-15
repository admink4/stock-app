import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const PortfolioAllocation = ({ trades }) => {
    if (!trades || trades.length === 0) return null;

    // Group by symbol to calculate total value per symbol
    const allocation = trades.reduce((acc, trade) => {
        const value = trade.quantity * trade.currentPrice;
        if (acc[trade.symbol]) {
            acc[trade.symbol] += value;
        } else {
            acc[trade.symbol] = value;
        }
        return acc;
    }, {});

    const data = Object.keys(allocation).map(symbol => ({
        name: symbol,
        value: allocation[symbol]
    }));

    const COLORS = ['#58a6ff', '#238636', '#8957e5', '#da3633', '#f1e05a', '#f0652f'];

    return (
        <div className="glass-panel chart-panel">
            <h3>Portfolio Allocation</h3>
            <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={data}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#161b22',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '8px'
                            }}
                            itemStyle={{ color: '#c9d1d9' }}
                            formatter={(value) => `$${value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
                        />
                        <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default PortfolioAllocation;
