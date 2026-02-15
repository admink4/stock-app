import { useRef, useEffect, memo } from 'react';

const SymbolChart = ({ symbol = "AAPL" }) => {
    const container = useRef();

    useEffect(() => {
        if (!container.current) return;
        container.current.innerHTML = ''; // Clear previous renders

        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
        script.type = "text/javascript";
        script.async = true;
        script.innerHTML = `
      {
        "width": "100%",
        "height": "400",
        "symbol": "${symbol}",
        "interval": "D",
        "timezone": "Etc/UTC",
        "theme": "dark",
        "style": "1",
        "locale": "en",
        "enable_publishing": false,
        "allow_symbol_change": true,
        "calendar": false,
        "support_host": "https://www.tradingview.com"
      }`;
        container.current.appendChild(script);
    }, [symbol]);

    return (
        <div className="glass-panel chart-panel">
            <h3 style={{ marginBottom: '0.5rem' }}>Market Watch ({symbol})</h3>
            <div className="tradingview-widget-container" ref={container} style={{ height: "400px", width: "100%" }}>
                <div className="tradingview-widget-container__widget"></div>
            </div>
        </div>
    );
};

export default memo(SymbolChart);
