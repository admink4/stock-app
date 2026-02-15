import { useState, useEffect } from 'react';
import './TradeList.css';

const TradeList = ({ trades, onDelete, onUpdatePrice, onSelectSymbol }) => {
    const [expandedSymbols, setExpandedSymbols] = useState(new Set());

    const toggleExpand = (symbol) => {
        setExpandedSymbols(prev => {
            const next = new Set(prev);
            if (next.has(symbol)) {
                next.delete(symbol);
            } else {
                next.add(symbol);
            }
            return next;
        });
    };

    return (
        <div className="table-container glass-panel">
            <table className="trade-table">
                <thead>
                    <tr>
                        <th style={{ width: '40px' }}></th>
                        <th>Symbol</th>
                        <th>Date Started</th>
                        <th>Quantity</th>
                        <th>Avg. Cost</th>
                        <th>Current Price</th>
                        <th>Market Value</th>
                        <th>P/L ($)</th>
                        <th>P/L (%)</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {trades.map((trade) => (
                        <>
                            <TradeRow
                                key={trade.id}
                                trade={trade}
                                onDelete={onDelete}
                                onUpdatePrice={onUpdatePrice}
                                onSelectSymbol={onSelectSymbol}
                                isExpanded={expandedSymbols.has(trade.symbol)}
                                onToggleExpand={() => toggleExpand(trade.symbol)}
                            />
                            {expandedSymbols.has(trade.symbol) && trade.individualTrades && trade.individualTrades.map(childTrade => (
                                <TradeRow
                                    key={childTrade.id}
                                    trade={{ ...childTrade, isChild: true }}
                                    onDelete={onDelete}
                                    onUpdatePrice={onUpdatePrice}
                                    onSelectSymbol={onSelectSymbol}
                                />
                            ))}
                        </>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const TradeRow = ({ trade, onDelete, onUpdatePrice, onSelectSymbol, isExpanded, onToggleExpand }) => {
    const [localPrice, setLocalPrice] = useState(trade.currentPrice);

    useEffect(() => {
        setLocalPrice(trade.currentPrice);
    }, [trade.currentPrice]);

    const marketValue = trade.quantity * localPrice;
    const totalCost = trade.quantity * trade.entryPrice;
    const pnl = marketValue - totalCost;
    const pnlPercent = totalCost > 0 ? (pnl / totalCost) * 100 : 0;
    const isPositive = pnl >= 0;

    const handlePriceChange = (e) => {
        const val = e.target.value;
        setLocalPrice(val);
    };

    const handleBlur = () => {
        if (localPrice !== trade.currentPrice) {
            onUpdatePrice(trade.id, localPrice);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.target.blur();
        }
    }

    return (
        <tr className={`trade-row ${trade.isChild ? 'child-row' : ''}`} onClick={() => !trade.isChild && onSelectSymbol && onSelectSymbol(trade.symbol)}>
            <td>
                {trade.individualTrades && trade.individualTrades.length > 1 && (
                    <button
                        className="expand-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleExpand();
                        }}
                    >
                        {isExpanded ? '▼' : '▶'}
                    </button>
                )}
            </td>
            <td>
                <div className="symbol-cell" style={{ paddingLeft: trade.isChild ? '20px' : '0' }}>
                    <span className="symbol-text">{trade.symbol}</span>
                    {trade.isChild && <span className="child-indicator">↳</span>}
                </div>
            </td>
            <td className="text-secondary">{trade.entryDate}</td>
            <td>{trade.quantity}</td>
            <td>${trade.entryPrice.toFixed(2)}</td>
            <td>
                <div className="price-input-wrapper">
                    <span className="currency-symbol">$</span>
                    <input
                        type="number"
                        step="0.01"
                        className="inline-price-input"
                        value={localPrice}
                        onChange={handlePriceChange}
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        disabled={trade.isAggregated} // Disable editing consolidated price directly
                        title={trade.isAggregated ? "Edit individual trades to update price" : ""}
                    />
                </div>
            </td>
            <td style={{ fontWeight: 600 }}>${marketValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td className={isPositive ? 'text-green' : 'text-red'}>
                {isPositive ? '+' : ''}{pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </td>
            <td className={isPositive ? 'text-green' : 'text-red'} title={`(${marketValue.toFixed(2)} - ${totalCost.toFixed(2)}) / ${totalCost.toFixed(2)} * 100`}>
                <span className={`pnl-badge ${isPositive ? 'bg-green' : 'bg-red'}`}>
                    {pnlPercent.toFixed(2)}%
                </span>
            </td>
            <td className="actions-cell">
                <button
                    className="delete-btn"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(trade.id);
                    }}
                    title={trade.isAggregated ? "Delete All Positions" : "Delete Position"}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </td>
        </tr>
    );
};

export default TradeList;
