
const TradingTips = () => {
    const tips = [
        "Use stop-loss orders to limit potential losses on every trade.",
        "Don't invest money you can't afford to lose.",
        "Diversify your portfolio across different sectors and asset classes.",
        "Avoid emotional trading; stick to your plan.",
        "Research before you invest; don't just follow the crowd.",
        "Keep up with market news and economic indicators (like jobs reports, inflation).",
        "Consider dollar-cost averaging to mitigate timing risks.",
        "Review your portfolio regularly, but don't obsess over daily fluctuations.",
        "Understanding risk/reward ratio is crucial for long-term success.",
        "Beware of high fees in actively managed funds; low-cost index funds often outperform."
    ];

    const randomTip = tips[Math.floor(Math.random() * tips.length)];

    return (
        <div className="glass-panel trading-tips animate-fade-in" style={{ padding: '1.5rem', marginTop: '1rem' }}>
            <h3 style={{ marginTop: 0, marginBottom: '0.5rem', color: '#ffd700' }}>💡 Pro Tip</h3>
            <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.5', fontStyle: 'italic', color: '#ddd' }}>
                "{randomTip}"
            </p>
        </div>
    );
};

export default TradingTips;
