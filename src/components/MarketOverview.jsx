import { useEffect, useRef, memo } from 'react';

const MarketOverview = () => {
    const containerRef = useRef();

    useEffect(() => {
        if (!containerRef.current) return;

        // Clear previous generic scripts if any (though React handles mounting usually)
        containerRef.current.innerHTML = '';

        const script = document.createElement("script");
        script.src = "https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js";
        script.async = true;
        script.innerHTML = JSON.stringify({
            "symbols": [
                { "proName": "FOREXCOM:SPXUSD", "title": "S&P 500" },
                { "proName": "FOREXCOM:NSXUSD", "title": "US 100" },
                { "proName": "FX_IDC:EURUSD", "title": "EUR/USD" },
                { "proName": "BITSTAMP:BTCUSD", "title": "Bitcoin" },
                { "proName": "BITSTAMP:ETHUSD", "title": "Ethereum" }
            ],
            "showSymbolLogo": true,
            "colorTheme": "dark",
            "isTransparent": true,
            "displayMode": "adaptive",
            "locale": "en"
        });

        containerRef.current.appendChild(script);
    }, []);

    return (
        <div className="market-overview-widget glass-panel" style={{ width: '100%', height: '72px', overflow: 'hidden', marginBottom: '2rem' }}>
            <div className="tradingview-widget-container" ref={containerRef}>
                <div className="tradingview-widget-container__widget"></div>
            </div>
        </div>
    );
};

export default memo(MarketOverview);
