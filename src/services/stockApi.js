/**
 * Stock Price API Service
 * Uses Yahoo Finance via CORS proxy for real-time prices
 */

const CORS_PROXY = 'https://corsproxy.io/?';
const YAHOO_BASE = 'https://query1.finance.yahoo.com/v8/finance/chart/';

/**
 * Fetch current price for a single symbol
 * @param {string} symbol - Stock ticker symbol (e.g., "AAPL")
 * @returns {Promise<number|null>} - Current price or null if failed
 */
export async function fetchStockPrice(symbol) {
    try {
        const url = `${CORS_PROXY}${encodeURIComponent(YAHOO_BASE + symbol + '?interval=1d&range=1d')}`;
        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
            }
        });

        if (!response.ok) {
            console.warn(`Failed to fetch price for ${symbol}: ${response.status}`);
            return null;
        }

        const data = await response.json();

        // Extract the current market price from Yahoo Finance response
        const price = data?.chart?.result?.[0]?.meta?.regularMarketPrice;

        if (typeof price === 'number') {
            return price;
        }

        console.warn(`No price data found for ${symbol}`);
        return null;
    } catch (error) {
        console.error(`Error fetching price for ${symbol}:`, error);
        return null;
    }
}

/**
 * Fetch prices for multiple symbols
 * @param {string[]} symbols - Array of stock ticker symbols
 * @returns {Promise<Object>} - Object mapping symbol to price
 */
export async function fetchMultipleStockPrices(symbols) {
    const uniqueSymbols = [...new Set(symbols)];
    const prices = {};

    // Fetch all prices in parallel
    const results = await Promise.allSettled(
        uniqueSymbols.map(async (symbol) => {
            const price = await fetchStockPrice(symbol);
            return { symbol, price };
        })
    );

    // Process results
    results.forEach((result) => {
        if (result.status === 'fulfilled' && result.value.price !== null) {
            prices[result.value.symbol] = result.value.price;
        }
    });

    return prices;
}

/**
 * Fetch market news
 * @returns {Promise<Array>} - Array of news articles
 */
export async function fetchMarketNews() {
    try {
        // Fetch general market news (SPY covers S&P 500)
        const url = `${CORS_PROXY}${encodeURIComponent('https://query2.finance.yahoo.com/v1/finance/search?q=SPY&newsCount=5')}`;
        const response = await fetch(url);

        if (!response.ok) return [];

        const data = await response.json();
        return data.news || [];
    } catch (error) {
        console.error('Error fetching news:', error);
        return [];
    }
}

/**
 * Fetch historical chart data
 * @param {string} symbol - Stock ticker
 * @param {string} range - Time range (1d, 5d, 1mo, 3mo, 6mo, 1y, 5y, ytd, max)
 * @param {string} interval - Data interval (1m, 5m, 15m, 1d, 1wk, 1mo)
 * @returns {Promise<Object>} - Chart data and meta info
 */
export async function fetchHistoricalData(symbol, range = '1mo', interval = '1d') {
    try {
        const url = `${CORS_PROXY}${encodeURIComponent(`${YAHOO_BASE}${symbol}?range=${range}&interval=${interval}`)}`;
        const response = await fetch(url);

        if (!response.ok) {
            console.warn(`Failed to fetch history for ${symbol}: ${response.status}`);
            return null;
        }

        const data = await response.json();
        const result = data?.chart?.result?.[0];

        if (!result) return null;

        const { timestamp, indicators, meta } = result;
        const quotes = indicators?.quote?.[0];

        if (!timestamp || !quotes) return null;

        const prices = timestamp.map((time, i) => ({
            date: new Date(time * 1000).toLocaleDateString(),
            timestamp: time * 1000,
            price: quotes.close[i],
            open: quotes.open[i],
            high: quotes.high[i],
            low: quotes.low[i],
            volume: quotes.volume[i]
        })).filter(item => item.price != null); // Filter out nulls

        return {
            prices,
            meta: {
                currency: meta.currency,
                symbol: meta.symbol,
                regularMarketPrice: meta.regularMarketPrice,
                previousClose: meta.chartPreviousClose,
                marketCap: meta.instrumentType === 'EQUITY' ? 'N/A' : null, // Yahoo chart API might not send mkt cap in meta for all queries, typically finding it in quoteSummary is better but check meta first
                ...meta // include all meta for potential use
            }
        };
    } catch (error) {
        console.error(`Error fetching history for ${symbol}:`, error);
        return null;
    }
}
