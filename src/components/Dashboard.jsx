import { useState, useEffect, useCallback } from 'react';
import TradeForm from './TradeForm';
import TradeList from './TradeList';
import MarketOverview from './MarketOverview';
import PortfolioAllocation from './PortfolioAllocation';
import SymbolChart from './SymbolChart';
import NewsFeed from './NewsFeed';
import TradingTips from './TradingTips';
import MarketHeatmap from './MarketHeatmap';
import { fetchMultipleStockPrices } from '../services/stockApi';
import './Dashboard.css';
import './Charts.css';

const Dashboard = () => {
    const [trades, setTrades] = useState(() => {
        const saved = localStorage.getItem('my-stock-trades');
        return saved ? JSON.parse(saved) : [];
    });

    const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
    const [showAddForm, setShowAddForm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [viewMode, setViewMode] = useState('portfolio'); // 'portfolio' | 'map'

    // Save trades to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('my-stock-trades', JSON.stringify(trades));
    }, [trades]);

    // Fetch live prices for all positions
    const refreshPrices = useCallback(async () => {
        if (trades.length === 0) return;

        setIsLoading(true);
        try {
            const symbols = trades.map(t => t.symbol);
            const prices = await fetchMultipleStockPrices(symbols);

            // Update trades with fetched prices
            setTrades(currentTrades =>
                currentTrades.map(trade => {
                    const livePrice = prices[trade.symbol];
                    if (livePrice !== undefined) {
                        return { ...trade, currentPrice: livePrice };
                    }
                    return trade;
                })
            );

            setLastUpdated(new Date());
        } catch (error) {
            console.error('Failed to refresh prices:', error);
        } finally {
            setIsLoading(false);
        }
    }, [trades.length]); // Only depend on length to avoid infinite loop

    // Fetch prices on initial load and when trades are added
    useEffect(() => {
        // Only refresh if in portfolio mode or if trades changed
        if (trades.length > 0 && viewMode === 'portfolio') {
            refreshPrices();
        }
    }, [trades.length, viewMode]); // Fetch when number of trades changes

    // Auto-refresh prices every 60 seconds
    useEffect(() => {
        if (trades.length === 0 || viewMode !== 'portfolio') return; // Added viewMode condition

        const interval = setInterval(() => {
            refreshPrices();
        }, 60000); // 60 seconds

        return () => clearInterval(interval);
    }, [trades.length, refreshPrices, viewMode]); // Added viewMode to dependency array

    const addTrade = (trade) => {
        setTrades(prev => [trade, ...prev]);
        setSelectedSymbol(trade.symbol);
        setShowAddForm(false);
    };

    const deleteTrade = (id) => {
        if (typeof id === 'string' && id.startsWith('agg-')) {
            const symbol = id.replace('agg-', '');
            setTrades(current => current.filter(t => t.symbol !== symbol));
        } else {
            setTrades(current => current.filter(t => t.id !== id));
        }
    };

    const updateCurrentPrice = (id, newPrice) => {
        const price = parseFloat(newPrice) || 0;
        if (typeof id === 'string' && id.startsWith('agg-')) {
            const symbol = id.replace('agg-', '');
            setTrades(current => current.map(t =>
                t.symbol === symbol ? { ...t, currentPrice: price } : t
            ));
        } else {
            setTrades(current => current.map(t =>
                t.id === id ? { ...t, currentPrice: price } : t
            ));
        }
    };

    // Aggregate trades by symbol for display
    const aggregatedTrades = Object.values(trades.reduce((acc, trade) => {
        if (!acc[trade.symbol]) {
            acc[trade.symbol] = {
                symbol: trade.symbol,
                currentPrice: trade.currentPrice,
                entryDate: trade.entryDate,
                quantity: 0,
                totalCost: 0,
                ids: [],
                individualTrades: []
            };
        }
        acc[trade.symbol].quantity += Number(trade.quantity);
        acc[trade.symbol].totalCost += (Number(trade.quantity) * Number(trade.entryPrice));
        acc[trade.symbol].ids.push(trade.id);
        acc[trade.symbol].individualTrades.push(trade);
        return acc;
    }, {})).map(group => ({
        ...group,
        id: `agg-${group.symbol}`,
        entryPrice: group.totalCost / group.quantity, // Weighted Average Cost
        entryDate: group.ids.length > 1 ? 'Various' : group.entryDate,
        isAggregated: true
    }));

    // Calculations
    const totalInvested = trades.reduce((acc, t) => acc + (t.quantity * t.entryPrice), 0);
    const totalCurrent = trades.reduce((acc, t) => acc + (t.quantity * t.currentPrice), 0);
    const totalPnL = totalCurrent - totalInvested;
    const pnlPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

    return (
        <div className="dashboard">
            <MarketOverview />

            <header className="header animate-fade-in">
                <h1 className="text-gradient">Portfolio Tracker</h1>
                <div className="header-actions">
                    <div className="view-toggle">
                        <button
                            className={`toggle-btn ${viewMode === 'portfolio' ? 'active' : ''}`}
                            onClick={() => setViewMode('portfolio')}
                        >
                            📊 Dashboard
                        </button>
                        <button
                            className={`toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
                            onClick={() => setViewMode('map')}
                        >
                            🗺️ Market Map
                        </button>
                    </div>

                    {viewMode === 'portfolio' && (
                        <>
                            <button
                                className="refresh-btn"
                                onClick={refreshPrices}
                                disabled={isLoading || trades.length === 0}
                                title="Refresh prices"
                            >
                                {isLoading ? '⏳' : '🔄'} Refresh
                            </button>
                            <button
                                className="primary-btn"
                                onClick={() => setShowAddForm(!showAddForm)}
                            >
                                {showAddForm ? 'Close Form' : '+ Add New Trade'}
                            </button>
                        </>
                    )}
                </div>
            </header>

            {viewMode === 'portfolio' ? (
                <>
                    {lastUpdated && (
                        <p className="last-updated">
                            Last updated: {lastUpdated.toLocaleTimeString()}
                        </p>
                    )}

                    {/* Summary Stats */}
                    <div className="stats-grid animate-fade-in">
                        <div className="stat-card glass-panel">
                            <h3>Total Invested</h3>
                            <p className="value">${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                        </div>
                        <div className="stat-card glass-panel">
                            <h3>Current Value</h3>
                            <p className="value">${totalCurrent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                        </div>
                        <div className={`stat-card glass-panel ${totalPnL >= 0 ? 'positive' : 'negative'}`}>
                            <h3>Total P/L</h3>
                            <p className="value">
                                {totalPnL >= 0 ? '+' : ''}${Math.abs(totalPnL).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                <span className="percent">({pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)</span>
                            </p>
                        </div>
                    </div>

                    {/* Charts Section */}
                    {(trades.length > 0) && (
                        <div className="chart-panels-grid animate-fade-in" style={{ marginTop: '2rem' }}>
                            <PortfolioAllocation trades={trades} />
                            <SymbolChart symbol={selectedSymbol} />
                        </div>
                    )}
                    {trades.length === 0 && (
                        <div className="chart-panels-grid animate-fade-in" style={{ marginTop: '2rem' }}>
                            <SymbolChart symbol={selectedSymbol} />
                        </div>
                    )}

                    <div className="insights-grid animate-fade-in">
                        <NewsFeed />
                        <TradingTips />
                    </div>

                    {showAddForm && (
                        <div className="form-container animate-fade-in">
                            <TradeForm onAdd={addTrade} onCancel={() => setShowAddForm(false)} />
                        </div>
                    )}

                    <div className="list-container animate-fade-in">
                        <h2 className="section-title">Your Positions</h2>
                        {trades.length === 0 ? (
                            <div className="empty-state glass-panel">
                                <p>No trades tracked yet. Add one to get started!</p>
                            </div>
                        ) : (
                            <TradeList
                                trades={aggregatedTrades}
                                onDelete={deleteTrade}
                                onUpdatePrice={updateCurrentPrice}
                                onSelectSymbol={setSelectedSymbol}
                            />
                        )}
                    </div>
                </>
            ) : (
                <div className="market-map-container animate-fade-in glass-panel" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>S&P 500 Market Heatmap</h2>
                    </div>
                    <MarketHeatmap />
                </div>
            )}
        </div>
    );
};

export default Dashboard;
