import { useState, useEffect } from 'react';
import './TradeForm.css';

const TradeForm = ({ onAdd, onCancel }) => {
    const [inputMode, setInputMode] = useState('quantity'); // 'quantity' or 'investment'
    const [formData, setFormData] = useState({
        symbol: '',
        quantity: '',
        entryPrice: '',
        totalInvestment: '',
        entryDate: new Date().toISOString().split('T')[0]
    });

    // Auto-calculate quantity when using investment mode
    useEffect(() => {
        if (inputMode === 'investment' && formData.totalInvestment && formData.entryPrice) {
            const investment = parseFloat(formData.totalInvestment);
            const price = parseFloat(formData.entryPrice);
            if (price > 0) {
                const calculatedQty = investment / price;
                setFormData(prev => ({ ...prev, quantity: calculatedQty.toFixed(8) }));
            }
        }
    }, [formData.totalInvestment, formData.entryPrice, inputMode]);

    // Auto-calculate investment when using quantity mode
    useEffect(() => {
        if (inputMode === 'quantity' && formData.quantity && formData.entryPrice) {
            const qty = parseFloat(formData.quantity);
            const price = parseFloat(formData.entryPrice);
            if (qty > 0 && price > 0) {
                const calculatedInvestment = qty * price;
                setFormData(prev => ({ ...prev, totalInvestment: calculatedInvestment.toFixed(2) }));
            }
        }
    }, [formData.quantity, formData.entryPrice, inputMode]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.symbol || !formData.quantity || !formData.entryPrice) return;

        const newTrade = {
            id: crypto.randomUUID(),
            symbol: formData.symbol.toUpperCase().trim(),
            quantity: parseFloat(formData.quantity),
            entryPrice: parseFloat(formData.entryPrice),
            currentPrice: parseFloat(formData.entryPrice),
            entryDate: formData.entryDate,
            addedAt: new Date().toISOString()
        };

        onAdd(newTrade);
        // Reset form
        setFormData({
            symbol: '',
            quantity: '',
            entryPrice: '',
            totalInvestment: '',
            entryDate: new Date().toISOString().split('T')[0]
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'symbol') {
            // Force uppercase and remove whitespace to prevent weird input artifacts
            setFormData({ ...formData, [name]: value.toUpperCase() });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    return (
        <div className="glass-panel trade-form-wrapper">
            <div className="form-header">
                <h3 style={{ marginTop: 0 }}>Add New Position</h3>
                <div className="input-mode-toggle">
                    <button
                        type="button"
                        className={`mode-btn ${inputMode === 'quantity' ? 'active' : ''}`}
                        onClick={() => setInputMode('quantity')}
                    >
                        By Shares
                    </button>
                    <button
                        type="button"
                        className={`mode-btn ${inputMode === 'investment' ? 'active' : ''}`}
                        onClick={() => setInputMode('investment')}
                    >
                        By $ Invested
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="trade-form">
                <div className="form-group">
                    <label>Symbol</label>
                    <input
                        className="input-field"
                        name="symbol"
                        placeholder="e.g. AAPL, XOM"
                        value={formData.symbol}
                        onChange={handleChange}
                        autoFocus
                        required
                        maxLength={8}
                    />
                </div>

                <div className="form-group">
                    <label>Entry Price per Share ($)</label>
                    <input
                        type="number"
                        step="any"
                        min="0"
                        className="input-field"
                        name="entryPrice"
                        placeholder="0.00"
                        value={formData.entryPrice}
                        onChange={handleChange}
                        required
                    />
                </div>

                {inputMode === 'quantity' ? (
                    <div className="form-group">
                        <label>Shares (Quantity)</label>
                        <input
                            type="number"
                            step="any"
                            min="0"
                            className="input-field"
                            name="quantity"
                            placeholder="e.g. 10 or 0.5"
                            value={formData.quantity}
                            onChange={handleChange}
                            required
                        />
                        {formData.totalInvestment && (
                            <span className="calculated-hint">
                                = ${parseFloat(formData.totalInvestment).toLocaleString(undefined, { minimumFractionDigits: 2 })} invested
                            </span>
                        )}
                    </div>
                ) : (
                    <div className="form-group">
                        <label>Total Investment ($)</label>
                        <input
                            type="number"
                            step="any"
                            min="0"
                            className="input-field"
                            name="totalInvestment"
                            placeholder="e.g. 1000"
                            value={formData.totalInvestment}
                            onChange={handleChange}
                            required
                        />
                        {formData.quantity && parseFloat(formData.quantity) > 0 && (
                            <span className="calculated-hint">
                                = {parseFloat(formData.quantity).toFixed(6)} shares
                            </span>
                        )}
                    </div>
                )}

                <div className="form-group">
                    <label>Date Started</label>
                    <input
                        type="date"
                        className="input-field"
                        name="entryDate"
                        value={formData.entryDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-actions">
                    <button type="button" className="cancel-btn" onClick={onCancel}>Cancel</button>
                    <button type="submit" className="primary-btn">Add Trade</button>
                </div>
            </form>
        </div>
    );
};

export default TradeForm;
